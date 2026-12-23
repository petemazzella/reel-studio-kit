import { getPost, instagramStatus, postForFile, postTrialReel } from './instagram.ts';
import { createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { Hono, type MiddlewareHandler } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import { getDb, newId, now } from './db/index.ts';
import { env, paths } from './config.ts';
import { getJob, latestEdit, saveEdit, setStatus } from './jobs.ts';
import { enqueue, queueState } from './queue.ts';
import { getStorage, keys, localStoragePath, StorageNotConfigured } from './storage.ts';
import { STEPS, type Step } from './state.ts';
import { edlFromRemovals, remapWords, type Word } from './pipeline/edl.ts';
import { VIDEO_EXTS } from './pipeline/ingest.ts';
import { listStyles, loadStyle } from './styles.ts';
import { placeGraphics, placingNow } from './placements.ts';
import { decidePitch, jobPitches, lastPitchError, pitchingNow, requestPitches } from './pitches.ts';
import { exportToEditor } from './editorBridge.ts';
import { outToSrc } from './pipeline/editorFormat.ts';
import { anotherDirection, cleanMeta, directionsRunning, editorEffectFile, getPitch, lastDirectionsError, pickDirection, pitchDirections, rejectDirections, removeIdea, requestDirections, reviseDirection, saveStill } from './directions.ts';

const db = () => getDb();

// Auth hook: a no-op while the API only listens on 127.0.0.1.
const auth: MiddlewareHandler = async (_c, next) => next();

export const api = new Hono().basePath('/api');
api.use('*', auth);

api.onError((err, c) => {
  console.error('[api]', err);
  const status = err instanceof StorageNotConfigured ? 503 : (((err as { status?: number }).status ?? 500) as ContentfulStatusCode);
  return c.json({ error: err.message }, status);
});

api.get('/health', (c) => {
  let storage: { ok: boolean; kind?: string; error?: string };
  try {
    storage = { ok: true, kind: getStorage().kind };
  } catch (err) {
    storage = { ok: false, error: (err as Error).message };
  }
  return c.json({ storage, chrome: existsSync(env.chromePath), queue: queueState() });
});

api.get('/brands', (c) => c.json(db().prepare('SELECT id, slug, name, is_client FROM brands ORDER BY name').all()));

api.get('/styles', (c) => c.json(listStyles()));

// Change a video's style. If captions were already drawn, redraw them and re-render.
api.post('/jobs/:id/style', async (c) => {
  const job = getJob(c.req.param('id'));
  const { style } = await c.req.json<{ style: string | null }>();
  if (style) loadStyle(style); // throws on an unknown style
  db().prepare('UPDATE jobs SET style = ?, updated_at = ? WHERE id = ?').run(style, now(), job.id);
  const past = ['captioned', 'graded', 'rendered', 'qc_failed', 'qc_passed', 'in_review', 'changes_requested', 'done'];
  if (past.includes(job.status)) {
    if (job.status === 'in_review') setStatus(job, 'changes_requested', 'user', { style });
    enqueue(job.id, 'captions');
  }
  return c.json({ style });
});

const JOB_LIST_SQL = `
  SELECT j.id, j.title, j.status, j.error, j.format, j.style, j.aspect_in, j.duration_s, j.created_at, j.updated_at,
         b.slug AS brand_slug, b.name AS brand_name,
         (SELECT r.duration_s FROM renders r WHERE r.job_id = j.id AND r.kind LIKE 'draft_%' ORDER BY r.created_at DESC LIMIT 1) AS output_s,
         (SELECT COUNT(*) FROM review_notes n WHERE n.job_id = j.id AND n.resolved = 0) AS open_notes,
         (SELECT e.from_status FROM job_events e WHERE e.job_id = j.id ORDER BY e.at DESC LIMIT 1) AS last_from
  FROM jobs j JOIN brands b ON b.id = j.brand_id`;

api.get('/jobs', async (c) => {
  const brand = c.req.query('brand');
  const rows = (brand && brand !== 'all'
    ? db().prepare(`${JOB_LIST_SQL} WHERE b.slug = ? ORDER BY j.created_at DESC`).all(brand)
    : db().prepare(`${JOB_LIST_SQL} ORDER BY j.created_at DESC`).all()) as any[];
  const storage = safeStorage();
  for (const r of rows) {
    r.thumb_url = storage && r.output_s ? await storage.mediaUrl(keys.thumb(r.brand_slug, r.id)) : null;
  }
  return c.json(rows);
});

api.get('/jobs/:id', async (c) => {
  const job = getJob(c.req.param('id'));
  const d = db();
  const events = d.prepare('SELECT * FROM job_events WHERE job_id = ? ORDER BY at').all(job.id);
  const renders = d.prepare('SELECT * FROM renders WHERE job_id = ? ORDER BY created_at DESC').all(job.id) as any[];
  const draft = renders.find((r) => r.kind === 'draft_9x16');
  const qc = draft ? d.prepare('SELECT "check", pass, value, detail FROM qc_results WHERE render_id = ?').all(draft.id) : [];
  const notes = d.prepare('SELECT * FROM review_notes WHERE job_id = ? ORDER BY t_seconds').all(job.id);
  let edit = null;
  let words: Word[] = [];
  try {
    edit = latestEdit(job.id);
    const t = d.prepare('SELECT words_json FROM transcripts WHERE job_id = ?').get(job.id) as { words_json: string } | undefined;
    if (t) words = remapWords(JSON.parse(t.words_json), edit.edl);
  } catch {
    // not cut yet
  }
  const storage = safeStorage();
  const media: Record<string, string> = {};
  if (storage) for (const r of renders) media[r.id] = await storage.mediaUrl(r.r2_key);
  return c.json({
    job, events, renders, media, qc, notes, edit, words,
    pitches: jobPitches(job.id), pitching: pitchingNow(job.id), pitch_error: lastPitchError(job.id),
  });
});

// Pitches for the editor's Ideas panel, with their times also in source seconds (how the editor seeks).
api.get('/jobs/:id/pitches', (c) => {
  const job = getJob(c.req.param('id'));
  const edit = db().prepare('SELECT edl_json FROM edits WHERE job_id = ? ORDER BY version DESC LIMIT 1').get(job.id) as { edl_json: string } | undefined;
  const edl = edit ? JSON.parse(edit.edl_json) : null;
  const pitches = (jobPitches(job.id) as any[]).map((p) => ({
    ...p,
    src_start: edl ? outToSrc(edl, p.t_seconds) : null,
    src_end: edl ? outToSrc(edl, p.t_end ?? p.t_seconds + 2) : null,
    directions: pitchDirections(p.id).map((d) => ({ ...d, file: editorEffectFile(d), revising: d.revise_status === 'running' })),
    making: directionsRunning(p.id),
    directions_error: p.status === 'error' ? lastDirectionsError(p.id) : null,
  }));
  return c.json({ pitches, pitching: pitchingNow(job.id), error: lastPitchError(job.id), can_pitch: !!edl });
});

// Ask Claude for (more) ideas. Undecided pitches are replaced; decided ones are kept.
api.post('/jobs/:id/pitch', (c) => {
  const job = getJob(c.req.param('id'));
  if (pitchingNow(job.id)) return c.json({ queued: true });
  latestEdit(job.id); // needs a cut first
  db().prepare("DELETE FROM pitches WHERE job_id = ? AND status = 'pitched'").run(job.id);
  void requestPitches(job.id);
  return c.json({ queued: true });
});

// Auto-place the style's templates on the job's editor project. Replaces earlier
// auto layers; layers the user added himself are kept.
api.post('/jobs/:id/place', async (c) => {
  const job = getJob(c.req.param('id'));
  if (!job.style) return c.json({ error: 'This video has no style.' }, 400);
  const { project } = await exportToEditor(job);
  if (placingNow(project)) return c.json({ queued: true });
  void placeGraphics(project, { styleSlug: job.style, jobId: job.id, brandId: job.brand_id })
    .catch((err) => console.error(`[place ${job.id}]`, (err as Error).message));
  return c.json({ queued: true, project });
});

// Open a job in the editor. Jobs cut before the editor existed are exported here.
api.post('/jobs/:id/editor', async (c) => {
  const job = getJob(c.req.param('id'));
  const { project } = await exportToEditor(job);
  return c.json({ project, url: `http://localhost:${env.editorPort}/#/p/${project}` });
});

api.post('/pitches/:id/decide', async (c) => {
  const { action } = await c.req.json<{ action: 'approve' | 'pass' | 'undo' }>();
  if (!['approve', 'pass', 'undo'].includes(action)) return c.json({ error: 'Unknown action.' }, 400);
  const status = decidePitch(c.req.param('id'), action);
  // Approve starts the directions straight away.
  if (status === 'approved') void requestDirections(c.req.param('id'));
  return c.json({ status });
});

// "None of these": new directions, steered by the user's note. Retry after an error.
api.post('/pitches/:id/reject', async (c) => {
  const { note } = await c.req.json<{ note?: string }>();
  rejectDirections(c.req.param('id'), String(note ?? '').slice(0, 500));
  return c.json({ queued: true });
});
api.post('/pitches/:id/retry', (c) => {
  if (getPitch(c.req.param('id')).status !== 'error') return c.json({ error: 'Only a failed pitch can be retried.' }, 400);
  void requestDirections(c.req.param('id'));
  return c.json({ queued: true });
});

// On the video already: swap it for another take, or take it off (the editor removes the layer).
api.post('/pitches/:id/another', (c) => c.json({ layer: anotherDirection(c.req.param('id')) }));
api.post('/pitches/:id/remove', (c) => c.json({ layer: removeIdea(c.req.param('id')) }));

// Feedback on one direction: Claude changes just that one.
api.post('/directions/:id/revise', async (c) => {
  const { note } = await c.req.json<{ note?: string }>();
  const text = String(note ?? '').trim().slice(0, 500);
  if (!text) return c.json({ error: 'Say what to change.' }, 400);
  const id = c.req.param('id');
  const row = db().prepare('SELECT p.status FROM directions d JOIN pitches p ON p.id = d.pitch_id WHERE d.id = ?').get(id) as { status: string } | undefined;
  if (!row) return c.json({ error: 'Direction not found.' }, 404);
  if (row.status !== 'directions_ready') return c.json({ error: 'Only directions that are waiting for a pick can be revised.' }, 400);
  void reviseDirection(id, text);
  return c.json({ queued: true });
});

// The editor draws each still (a real frame with the effect on it) and uploads it here.
api.put('/directions/:id/still', async (c) => {
  const png = Buffer.from(await c.req.arrayBuffer());
  if (png.length < 100 || png.length > 15e6 || png.readUInt32BE(0) !== 0x89504e47) return c.json({ error: 'Expected a PNG.' }, 400);
  return c.json({ key: await saveStill(c.req.param('id'), png) });
});

// Pick a look. Returns the layer the editor adds to the video.
api.post('/directions/:id/pick', async (c) => {
  const { meta } = await c.req.json<{ meta?: unknown }>();
  return c.json(await pickDirection(c.req.param('id'), cleanMeta(meta)));
});

api.post('/jobs/:id/rerun', async (c) => {
  const { step } = await c.req.json<{ step: Step }>();
  if (!STEPS.includes(step)) return c.json({ error: `Unknown step ${step}` }, 400);
  const job = getJob(c.req.param('id'));
  enqueue(job.id, step === 'qc' ? 'render' : step);
  return c.json({ queued: true });
});

api.post('/jobs/:id/notes', async (c) => {
  const job = getJob(c.req.param('id'));
  const { t_seconds, body } = await c.req.json<{ t_seconds: number; body: string }>();
  if (!body?.trim()) return c.json({ error: 'A note needs some text.' }, 400);
  const draft = db().prepare("SELECT id FROM renders WHERE job_id = ? AND kind = 'draft_9x16' ORDER BY created_at DESC LIMIT 1").get(job.id) as { id: string } | undefined;
  const id = newId();
  db().prepare('INSERT INTO review_notes (id, job_id, render_id, t_seconds, body, resolved, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)')
    .run(id, job.id, draft?.id ?? null, Number(t_seconds), body.trim(), now());
  return c.json({ id });
});

api.delete('/notes/:id', (c) => {
  db().prepare('DELETE FROM review_notes WHERE id = ?').run(c.req.param('id'));
  return c.json({ ok: true });
});

// Put removed parts back: a new EDL version without those removals, then re-render from captions.
api.post('/jobs/:id/restore', async (c) => {
  const job = getJob(c.req.param('id'));
  const { indices } = await c.req.json<{ indices: number[] }>();
  const { edl } = latestEdit(job.id);
  const restored = edl.removed.filter((_, i) => indices.includes(i));
  if (!restored.length) return c.json({ error: 'Nothing to restore.' }, 400);
  const next = edlFromRemovals(edl.source_duration, edl.removed.filter((_, i) => !indices.includes(i)), 0);
  if (job.status === 'in_review') setStatus(job, 'changes_requested', 'user', { restored: restored.length });
  if (job.status !== 'changes_requested' && job.status !== 'qc_failed') {
    return c.json({ error: `Can't change the cut while the job is ${job.status}.` }, 409);
  }
  const { version } = saveEdit(job.id, next, `restored ${restored.length} cut(s)`);
  setStatus(job, 'cut', 'user', { edit_version: version, restored: restored.map((r) => `${r.reason} ${r.start}–${r.end}s`) });
  enqueue(job.id, 'captions');
  return c.json({ version });
});

api.post('/jobs/:id/request-changes', (c) => {
  const job = getJob(c.req.param('id'));
  setStatus(job, 'changes_requested', 'user');
  return c.json({ status: job.status });
});

api.post('/jobs/:id/reopen', (c) => {
  const job = getJob(c.req.param('id'));
  if (job.status !== 'changes_requested') return c.json({ error: 'Only a job with changes requested can go back to review.' }, 409);
  setStatus(job, 'in_review', 'user', { reopened: true }, { force: true });
  return c.json({ status: job.status });
});

// Approve: promote the latest drafts to finals (same file, final key) and mark the job done.
api.post('/jobs/:id/approve', async (c) => {
  const job = getJob(c.req.param('id'));
  setStatus(job, 'approved', 'user');
  const storage = getStorage();
  const drafts = db().prepare(
    "SELECT * FROM renders WHERE job_id = ? AND kind LIKE 'draft_%' AND created_at = (SELECT MAX(created_at) FROM renders r2 WHERE r2.job_id = renders.job_id AND r2.kind = renders.kind)",
  ).all(job.id) as any[];
  for (const d of drafts) {
    const id = newId();
    const key = d.r2_key.replace(/[^/]+\.mp4$/, `final_${d.kind.slice(6)}.mp4`);
    await storage.copy(d.r2_key, key);
    db().prepare('INSERT INTO renders (id, job_id, edit_id, kind, r2_key, duration_s, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, job.id, d.edit_id, d.kind.replace('draft_', 'final_'), key, d.duration_s, now());
  }
  setStatus(job, 'done', 'user', { finals: drafts.map((d) => d.kind.replace('draft_', 'final_')) });
  return c.json({ status: job.status });
});

// Instagram trial reels: only ever take a video the user exported in the editor and confirmed with
// "Post as trial reel". The editor reaches these through its /api/studio proxy, which sends no Origin
// header; a request straight from a browser page (any website) has one and is refused, so no page can post.
const exportFile = (project: string, file: string) => {
  if (!/^[\w-]+$/.test(project) || !/^exports\/[^/\\]+\.mp4$/.test(file) || file.includes('..')) throw Object.assign(new Error('Pick an exported .mp4 of this project.'), { status: 400 });
  return join(paths.editorData, 'projects', project, file);
};
const fromEditor: MiddlewareHandler = async (c, next) => {
  if (c.req.header('origin')) return c.json({ error: 'Posting only works from the editor.' }, 403);
  await next();
};
api.get('/instagram/status', fromEditor, async (c) => c.json(await instagramStatus()));
api.get('/instagram/post-for', fromEditor, async (c) => c.json({ post: await postForFile(exportFile(c.req.query('project') ?? '', c.req.query('file') ?? '')) }));
api.post('/instagram/posts', fromEditor, async (c) => {
  if (!c.req.header('content-type')?.startsWith('application/json')) return c.json({ error: 'Send JSON.' }, 415);
  const b = await c.req.json<{ project?: string; file?: string; caption?: string; jobId?: string; confirm?: boolean }>();
  if (b.confirm !== true) return c.json({ error: 'Posting needs a confirm.' }, 400);
  const post = await postTrialReel({ file: exportFile(b.project ?? '', b.file ?? ''), caption: String(b.caption ?? ''), jobId: b.jobId ?? null });
  return c.json({ post });
});
api.get('/instagram/posts/:id', fromEditor, (c) => {
  const post = getPost(c.req.param('id'));
  return post ? c.json({ post }) : c.json({ error: 'No such post.' }, 404);
});

// Upload from the editor's home page: stream straight into inbox/<brand>/, so the watcher handles it like any drop.
api.put('/upload', async (c) => {
  const brand = c.req.query('brand') ?? '';
  const name = basename(c.req.query('name') ?? '');
  const brands = (db().prepare('SELECT slug FROM brands').all() as { slug: string }[]).map((b) => b.slug);
  if (!brands.includes(brand)) return c.json({ error: `Unknown brand "${brand}".` }, 400);
  if (!name || !VIDEO_EXTS.some((e) => name.toLowerCase().endsWith(e))) {
    return c.json({ error: `Use a video file (${VIDEO_EXTS.join(', ')}).` }, 400);
  }
  const dir = join(paths.inbox, brand);
  mkdirSync(dir, { recursive: true });
  const dest = join(dir, name);
  if (existsSync(dest)) return c.json({ error: `inbox/${brand}/${name} already exists. Rename the file and try again.` }, 409);
  const style = c.req.query('style');
  if (style) {
    loadStyle(style);
    db().prepare('INSERT OR REPLACE INTO pending_styles (source_name, style) VALUES (?, ?)').run(`${brand}/${name}`, style);
  }
  const part = join(dir, `.${name}.part`);
  await pipeline(Readable.fromWeb(c.req.raw.body as any), createWriteStream(part));
  renameSync(part, dest);
  return c.json({ path: `inbox/${brand}/${name}` });
});

api.get('/pulse', async (c) => {
  const d = db();
  const inReview = d.prepare(`${JOB_LIST_SQL} WHERE j.status = 'in_review' ORDER BY j.updated_at`).all();
  const problems = d.prepare(`${JOB_LIST_SQL} WHERE j.status IN ('qc_failed', 'error') ORDER BY j.updated_at DESC`).all() as any[];
  for (const p of problems) {
    const ev = d.prepare('SELECT detail_json FROM job_events WHERE job_id = ? ORDER BY at DESC LIMIT 1').get(p.id) as { detail_json: string | null };
    p.detail = ev?.detail_json ? JSON.parse(ev.detail_json) : null;
  }
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const moved = d.prepare(
    `SELECT e.at, e.to_status, e.from_status, e.actor, e.detail_json, j.title, j.id AS job_id
     FROM job_events e JOIN jobs j ON j.id = e.job_id WHERE e.at >= ? ORDER BY e.at DESC LIMIT 40`,
  ).all(since);
  const waiting = (inReview as any[]).filter((j) => j.updated_at < since);
  const storage = safeStorage();
  for (const r of inReview as any[]) r.thumb_url = storage && r.output_s ? await storage.mediaUrl(keys.thumb(r.brand_slug, r.id)) : null;
  const pitches = d.prepare(
    `SELECT p.*, j.title AS job_title FROM pitches p JOIN jobs j ON j.id = p.job_id
     WHERE p.status IN ('pitched', 'approved') ORDER BY p.created_at DESC, p.t_seconds LIMIT 30`,
  ).all();
  return c.json({ inReview, problems, moved, waiting, pitches });
});

// Local storage driver only: serve media with Range support so the player can seek.
api.get('/local-media/*', (c) => {
  const key = decodeURIComponent(c.req.path.replace(/^\/api\/local-media\//, ''));
  const file = localStoragePath(key);
  if (!existsSync(file)) return c.notFound();
  const size = statSync(file).size;
  const type = file.endsWith('.mp4') ? 'video/mp4' : file.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream';
  const range = c.req.header('range')?.match(/bytes=(\d*)-(\d*)/);
  if (range) {
    const start = range[1] ? Number(range[1]) : 0;
    const end = range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    return new Response(Readable.toWeb(createReadStream(file, { start, end })) as any, {
      status: 206,
      headers: { 'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes' },
    });
  }
  return new Response(Readable.toWeb(createReadStream(file)) as any, {
    headers: { 'Content-Type': type, 'Content-Length': String(size), 'Accept-Ranges': 'bytes' },
  });
});

function safeStorage() {
  try {
    return getStorage();
  } catch {
    return null;
  }
}

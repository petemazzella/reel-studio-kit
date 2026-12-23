import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb, newId, now } from './db/index.ts';
import { paths } from './config.ts';
import { getJob, getTranscript, latestEdit, type JobRow } from './jobs.ts';
import { assertPitchTransition, type PitchStatus } from './state.ts';
import { loadTokens } from './brand.ts';
import { loadStyle, stylesDir } from './styles.ts';
import { approvedRules } from './lessons.ts';
import { remapWords } from './pipeline/edl.ts';
import { checkEffectCode, effectSlug, faceInFrame, outToSrc } from './pipeline/editorFormat.ts';
import { editorProjectDir } from './editorBridge.ts';
import { runClaude } from './claudeRunner.ts';
import { extractJson } from './text.ts';
import { decidePitch } from './pitches.ts';
import { getStorage } from './storage.ts';

// Module 3: directions for an approved pitch, written as editor
// effects. Claude writes the code; the editor draws each still from the real frame; the pick goes
// to the library (graphic) or stays with this video (B-roll). No paid calls anywhere in here.

export interface PitchRow {
  id: string; job_id: string; brand_id: string; kind: 'graphic' | 'broll'; t_seconds: number; t_end: number | null;
  exact_line: string; idea: string; why_library_falls_short: string; status: PitchStatus;
}
export interface DirectionRow {
  id: string; pitch_id: string; n: number; title: string | null; prompt: string | null; composition_path: string | null;
  still_r2_key: string | null; duration_s: number | null; key_time_s: number | null; chosen: number;
  revise_note: string | null; revise_status: 'running' | 'error' | null; revise_error: string | null; tags_json: string | null;
}
interface RawDirection { title: string; look: string; duration_s: number; key_time_s: number; code: string; tags?: string[] }

const inFlight = new Set<string>();
const db = () => getDb();

export function getPitch(id: string) {
  const p = db().prepare('SELECT * FROM pitches WHERE id = ?').get(id) as PitchRow | undefined;
  if (!p) throw new Error('Pitch not found.');
  return p;
}

export function setPitchStatus(p: PitchRow, to: PitchStatus) {
  assertPitchTransition(p.status, to, p.kind);
  db().prepare('UPDATE pitches SET status = ?, decided_at = ? WHERE id = ?').run(to, now(), p.id);
  p.status = to;
}

export function pitchDirections(pitchId: string) {
  return db().prepare('SELECT * FROM directions WHERE pitch_id = ? ORDER BY n').all(pitchId) as unknown as DirectionRow[];
}

export function directionsRunning(pitchId: string) {
  return inFlight.has(pitchId);
}

export function lastDirectionsError(pitchId: string) {
  const r = db().prepare("SELECT status, error FROM claude_runs WHERE skill = 'make-directions' AND target_id = ? ORDER BY created_at DESC LIMIT 1").get(pitchId) as any;
  return r?.status === 'error' ? r.error : null;
}

// File names inside the editor project, so the page can import the effect.
export const editorEffectFile = (d: { pitch_id: string; n: number }) => `effects/idea-${d.pitch_id.slice(-6).toLowerCase()}-${d.n}.js`;

// Approve ("Yes"), "Try another" or "none of these": make one direction in the background. The
// editor places it on the video as soon as it has drawn it.
const DIRECTIONS_PER_ASK = 1;
export async function requestDirections(pitchId: string, note?: string) {
  if (inFlight.has(pitchId)) return;
  const p = getPitch(pitchId);
  // Saved first, so a restart mid-run re-asks with the same note.
  db().prepare('UPDATE pitches SET redo_note = ? WHERE id = ?').run(note || null, pitchId);
  setPitchStatus(p, 'directions_generating');
  inFlight.add(pitchId);
  try {
    const reply = await runClaude('make-directions', pitchId, buildPrompt(p, note));
    const raw = extractJson<{ directions: RawDirection[] }>(reply).directions;
    saveDirections(p, raw);
    setPitchStatus(p, 'directions_ready');
  } catch (err) {
    console.error(`[directions ${pitchId}]`, (err as Error).message);
    setPitchStatus(getPitch(pitchId), 'error');
  } finally {
    inFlight.delete(pitchId);
  }
}

// Server restarts: carry on with approved pitches and finish interrupted runs.
export function resumeDirections() {
  const stuck = db().prepare("SELECT id, status, redo_note FROM pitches WHERE status IN ('approved', 'directions_generating')").all() as { id: string; status: PitchStatus; redo_note: string | null }[];
  for (const s of stuck) {
    if (s.status === 'directions_generating') db().prepare("UPDATE pitches SET status = 'error' WHERE id = ?").run(s.id);
    void requestDirections(s.id, s.redo_note ?? undefined);
  }
  const revising = db().prepare("SELECT id, revise_note FROM directions WHERE revise_status = 'running'").all() as { id: string; revise_note: string }[];
  for (const r of revising) void reviseDirection(r.id, r.revise_note, { resume: true });
  return stuck.length + revising.length;
}

// Feedback on one direction: Claude changes that effect and nothing else. The revised direction
// replaces it (same number, new id, so the editor redraws its still); the others are untouched.
export async function reviseDirection(directionId: string, note: string, opts: { resume?: boolean } = {}) {
  const dir = db().prepare('SELECT * FROM directions WHERE id = ?').get(directionId) as DirectionRow | undefined;
  if (!dir) throw new Error('Direction not found.');
  const p = getPitch(dir.pitch_id);
  if (p.status !== 'directions_ready') throw new Error('Only directions that are waiting for a pick can be revised.');
  if (dir.revise_status === 'running' && !opts.resume) return;
  db().prepare("UPDATE directions SET revise_status = 'running', revise_note = ?, revise_error = NULL WHERE id = ?").run(note, directionId);
  try {
    const code = readFileSync(join(paths.root, dir.composition_path!), 'utf8');
    const prompt = buildPrompt(p, undefined, { title: dir.title, look: dir.prompt, duration_s: dir.duration_s, key_time_s: dir.key_time_s, code, note });
    const reply = await runClaude('revise-direction', directionId, prompt);
    const [r] = extractJson<{ directions: RawDirection[] }>(reply).directions ?? [];
    const bad = r && typeof r.code === 'string' ? checkEffectCode(r.code) : 'no effect came back';
    if (bad) throw new Error(`The revised effect ${bad}.`);
    // Keep the version the user gave feedback on, next to the new one.
    writeFileSync(join(paths.root, 'graphics', p.id, String(dir.n), `effect.before-${Date.now()}.js`), code);
    const d = db();
    d.exec('BEGIN');
    try {
      d.prepare('DELETE FROM directions WHERE id = ?').run(directionId);
      writeDirection(p, dir.n, r);
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  } catch (err) {
    console.error(`[revise ${directionId}]`, (err as Error).message);
    db().prepare("UPDATE directions SET revise_status = 'error', revise_error = ? WHERE id = ?").run((err as Error).message.slice(0, 300), directionId);
  }
}

function buildPrompt(p: PitchRow, note?: string, revise?: Record<string, unknown>) {
  const job = getJob(p.job_id);
  const { edl } = latestEdit(job.id);
  const end = p.t_end ?? p.t_seconds + 2;
  const words = remapWords(getTranscript(job.id), edl).filter((w) => w.end > p.t_seconds - 0.5 && w.start < end + 0.5);
  const tokens = loadTokens(job.brand_slug);
  const editor = editorState(job);
  const guide = readFileSync(join(paths.editorApp, 'lib', 'agent-guide.md'), 'utf8');
  const effectApi = guide.slice(guide.indexOf('### Writing your own effect'), guide.indexOf('## Styles'));
  const context = {
    count: revise ? 1 : DIRECTIONS_PER_ASK,
    pitch: { kind: p.kind, t_start: p.t_seconds, t_end: end, exact_line: p.exact_line, idea: p.idea, why: p.why_library_falls_short },
    words: words.map((w) => [w.w, w.start, w.end]),
    note_from_user: note || null,
    previous_directions: note ? pitchDirections(p.id).map((d) => ({ title: d.title, look: d.prompt })) : [],
    revise: revise ?? null,
    frame: { width: 1080, height: 1920, aspect: '9:16' },
    layout: layoutFor(editor, tokens),
    look: lookFor(job, tokens, editor),
    effect_api: effectApi,
    example_effect: readFileSync(exampleEffect(job.style), 'utf8'),
  };
  const skill = readFileSync(join(paths.root, '.claude', 'skills', 'make-directions', 'SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
  return `${skill}\n\n## Context\n\n\`\`\`json\n${JSON.stringify(context, null, 1)}\n\`\`\`\n`;
}

// Where things can go, in 0–1 frame fractions. `keep_inside` is the safe zone with the caption band
// taken off the bottom: every word and key object of a graphic or B-roll goes in there.
function layoutFor(editor: ReturnType<typeof editorState>, tokens: ReturnType<typeof loadTokens>) {
  const capY = editor.captions?.y ?? 0.7;
  const safe = tokens.safe_zone_9x16 ?? { top_pct: 0.12, bottom_pct: 0.2, right_pct: 0.15 };
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return {
    face: editor.face,
    captions_y: capY,
    captions_band: [r2(capY - 0.08), r2(capY + 0.08)],
    safe_zone: safe,
    keep_inside: { x0: 0.05, y0: safe.top_pct, x1: r2(1 - safe.right_pct), y1: r2(Math.min(1 - safe.bottom_pct, capY - 0.08)) },
  };
}

// The video's style pack sets the look when one is picked; the brand tokens only when none is.
function lookFor(job: JobRow, tokens: ReturnType<typeof loadTokens>, editor: ReturnType<typeof editorState>) {
  const captions = {
    caption_font: editor.captions?.font ?? null,
    caption_colors: editor.captions ? { fill: editor.captions.color, highlight: editor.captions.highlight } : null,
  };
  if (job.style) {
    const s = loadStyle(job.style);
    return { style: s.name, summary: s.summary, palette: s.palette, fonts: Object.values(s.fonts).map((f) => f.family), rules: [...(s.rules ?? []), ...approvedRules(job.style)], ...captions };
  }
  return { brand: tokens.name, colors: tokens.colors, brand_fonts: Object.values(tokens.fonts ?? {}).map((f: any) => f.family), ...captions };
}

// Each style pack ships an example effect in its own look; the editor's stat card is the fallback.
function exampleEffect(style: string | null) {
  const own = style ? join(stylesDir, style, 'example-effect.js') : null;
  return own && existsSync(own) ? own : join(paths.editorApp, 'public', 'effects', 'stat-card.js');
}

// What the editor knows about this video: caption settings and roughly where the face sits.
function editorState(job: JobRow) {
  const dir = editorProjectDir(job);
  const read = (f: string) => { try { return JSON.parse(readFileSync(join(dir, f), 'utf8')); } catch { return null; } };
  const edit = read('edit.json');
  const analysis = read('analysis.json');
  return {
    captions: edit?.captions ?? null,
    face: faceInFrame(analysis?.faces ?? [], job.width && job.height ? job.width / job.height : 9 / 16, 9 / 16),
  };
}

// Valid directions go to graphics/<pitch_id>/<n>/effect.js and into the editor project, where the
// page imports them to draw the stills.
export function saveDirections(p: PitchRow, raw: RawDirection[]) {
  const job = getJob(p.job_id);
  const good = (Array.isArray(raw) ? raw : []).filter((d) => d && typeof d.code === 'string' && !checkEffectCode(d.code)).slice(0, Math.max(DIRECTIONS_PER_ASK, 1));
  if (!good.length) {
    const why = (raw || []).map((d) => d && checkEffectCode(String(d.code ?? ''))).filter(Boolean).join('; ');
    throw new Error(`Claude returned ${good.length} usable direction(s)${why ? `: ${why}` : ''}.`);
  }
  db().prepare('DELETE FROM directions WHERE pitch_id = ? AND chosen = 0').run(p.id);
  mkdirSync(join(editorProjectDir(job), 'effects'), { recursive: true });
  good.forEach((r, i) => writeDirection(p, i + 1, r));
}

function writeDirection(p: PitchRow, n: number, r: RawDirection) {
  const job = getJob(p.job_id);
  const dir = join(paths.root, 'graphics', p.id, String(n));
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'effect.js'), r.code);
  copyFileSync(join(dir, 'effect.js'), join(editorProjectDir(job), editorEffectFile({ pitch_id: p.id, n })));
  const duration = Math.min(10, Math.max(1.5, Number(r.duration_s) || 4));
  const key = Math.min(duration - 0.3, Math.max(0.2, Number(r.key_time_s) || duration / 2));
  const tags = Array.isArray(r.tags) ? r.tags.filter((t) => typeof t === 'string').map((t) => t.toLowerCase().slice(0, 30)).slice(0, 8) : [];
  db().prepare(
    `INSERT INTO directions (id, pitch_id, n, title, prompt, composition_path, image_provider, cost_usd, duration_s, key_time_s, tags_json, chosen, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'code', 0, ?, ?, ?, 0, ?)`,
  ).run(newId(), p.id, n, String(r.title || `Direction ${n}`).slice(0, 60), String(r.look || ''), join('graphics', p.id, String(n), 'effect.js'), duration, key, JSON.stringify(tags), now());
}

// The editor drew a still (a real frame with the effect on it) and sends it here for R2.
export async function saveStill(directionId: string, png: Buffer) {
  const dir = db().prepare('SELECT * FROM directions WHERE id = ?').get(directionId) as DirectionRow | undefined;
  if (!dir) throw new Error('Direction not found.');
  const local = join(paths.root, 'graphics', dir.pitch_id, String(dir.n), 'still.png');
  writeFileSync(local, png);
  const key = `directions/${dir.pitch_id}/${dir.n}.png`;
  await getStorage().put(key, local, 'image/png');
  db().prepare('UPDATE directions SET still_r2_key = ? WHERE id = ?').run(key, directionId);
  return key;
}

// Pick: a graphic is saved to the library (the editor's "My effects" + library_graphics); B-roll
// stays with this video as a broll_clips row. Either way a proposed placement is written, and the
// layer the editor should add is returned.
export async function pickDirection(directionId: string, meta: EffectMeta) {
  const d = db();
  const dir = d.prepare('SELECT * FROM directions WHERE id = ?').get(directionId) as DirectionRow | undefined;
  if (!dir) throw new Error('Direction not found.');
  const p = getPitch(dir.pitch_id);
  const job = getJob(p.job_id);
  const { edl } = latestEdit(job.id);
  setPitchStatus(p, 'direction_picked');
  d.prepare('UPDATE directions SET chosen = (id = ?) WHERE pitch_id = ?').run(directionId, p.id);

  const code = readFileSync(join(paths.root, dir.composition_path!), 'utf8');
  const duration = dir.duration_s ?? 4;
  const tStart = p.t_seconds;
  const tEnd = Math.min(edl.output_duration, tStart + duration);
  const layerId = `idea-${p.id.slice(-6).toLowerCase()}`;
  const placement = { id: newId(), job_id: job.id, t_start: tStart, t_end: tEnd, layer: layerId };
  let file: string;
  try {
    if (p.kind === 'graphic') {
      setPitchStatus(p, 'building');
      file = saveToLibrary(p, dir, code, meta, duration);
      d.prepare(`INSERT INTO placements (id, job_id, graphic_id, editor_layer_id, t_start, t_end, params_json, source, status)
                 VALUES (?, ?, (SELECT id FROM library_graphics WHERE source_pitch_id = ?), ?, ?, ?, '{}', 'auto', 'proposed')`)
        .run(placement.id, job.id, p.id, layerId, tStart, tEnd);
      setPitchStatus(p, 'in_library');
    } else {
      setPitchStatus(p, 'clip_generating');
      const clipId = newId();
      const key = `broll/${job.brand_slug}/${job.id}/${clipId}.js`;
      await getStorage().put(key, join(paths.root, dir.composition_path!), 'text/javascript');
      d.prepare(`INSERT INTO broll_clips (id, pitch_id, direction_id, job_id, r2_key, duration_s, prompt, video_provider, cost_usd, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'code', 0, ?)`).run(clipId, p.id, dir.id, job.id, key, duration, dir.prompt, now());
      d.prepare(`INSERT INTO placements (id, job_id, broll_clip_id, editor_layer_id, t_start, t_end, params_json, source, status)
                 VALUES (?, ?, ?, ?, ?, ?, '{}', 'auto', 'proposed')`).run(placement.id, job.id, clipId, layerId, tStart, tEnd);
      file = editorEffectFile(dir);
      setPitchStatus(p, 'clip_ready');
    }
  } catch (err) {
    if (p.status === 'building' || p.status === 'clip_generating') setPitchStatus(p, 'error');
    throw err;
  }
  return {
    status: p.status,
    layer: {
      type: 'custom', id: layerId, file, z: p.kind === 'broll' ? 90 : 60,
      start: outToSrc(edl, tStart), end: outToSrc(edl, tEnd), props: {}, fonts: meta.fonts,
    },
  };
}

// The editor's "My effects" folder holds the library's code, so every future video can use it.
function saveToLibrary(p: PitchRow, dir: DirectionRow, code: string, meta: EffectMeta, duration: number) {
  const name = meta.name || dir.title || 'Graphic';
  const slug = `${effectSlug(name)}-${p.id.slice(-4).toLowerCase()}`;
  const mine = join(paths.editorData, 'effects');
  mkdirSync(mine, { recursive: true });
  writeFileSync(join(mine, `${slug}.js`), code);
  writeFileSync(join(mine, `${slug}.json`), JSON.stringify({
    name, category: meta.category || 'Mine', description: meta.description || dir.prompt || '', props: meta.props, fonts: meta.fonts, duration,
  }, null, 2));
  const id = newId();
  const prefix = `library/${id}`;
  const storage = getStorage();
  void storage.put(`${prefix}/effect.js`, join(mine, `${slug}.js`), 'text/javascript').catch((e) => console.error('[library]', e.message));
  const still = join(paths.root, 'graphics', p.id, String(dir.n), 'still.png');
  if (existsSync(still)) void storage.put(`${prefix}/preview.png`, still, 'image/png').catch((e) => console.error('[library]', e.message));
  db().prepare(`INSERT INTO library_graphics (id, brand_id, name, description, tags_json, kind, aspect, duration_s, params_schema_json, r2_prefix, source_pitch_id, created_at)
                VALUES (?, ?, ?, ?, ?, 'overlay', '9:16', ?, ?, ?, ?, ?)`)
    .run(id, p.brand_id, name, meta.description || dir.prompt || p.idea, JSON.stringify(libraryTags(dir, meta, p.idea)),
      duration, JSON.stringify(meta.props), prefix, p.id, now());
  return `mine/${slug}.js`;
}

// An effect's `meta`, as read by the editor page when it imported the effect. The server never runs
// effect code, so it takes these fields from there (same as the editor's own "Save to my effects").
export interface EffectMeta { name: string | null; category: string | null; description: string | null; fonts: string[]; props: Record<string, unknown> }

export function cleanMeta(m: any): EffectMeta {
  const str = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : null);
  const props = m?.props && typeof m.props === 'object' && !Array.isArray(m.props) ? m.props : {};
  return {
    name: str(m?.name, 60), category: str(m?.category, 30), description: str(m?.description, 300),
    fonts: Array.isArray(m?.fonts) ? m.fonts.filter((f: unknown) => typeof f === 'string').slice(0, 6) : [],
    props: JSON.parse(JSON.stringify(props)),
  };
}

// Claude's tags for the direction; older directions without them fall back to words from the idea.
function libraryTags(dir: DirectionRow, meta: EffectMeta, idea: string) {
  const claude: string[] = dir.tags_json ? JSON.parse(dir.tags_json) : [];
  const fallback = claude.length ? [] : (idea.toLowerCase().match(/[a-z]{5,}/g) ?? []).slice(0, 6);
  return [...new Set([meta.category?.toLowerCase(), ...claude, ...fallback].filter(Boolean))];
}

// Take a placed idea back off the video: its placement goes, and for a graphic so does the library
// entry the pick made (with its My effects file), so a discarded take never turns up in later videos.
function unplace(p: PitchRow) {
  const d = db();
  const layer = `idea-${p.id.slice(-6).toLowerCase()}`;
  d.prepare('DELETE FROM placements WHERE job_id = ? AND editor_layer_id = ?').run(p.job_id, layer);
  const lib = d.prepare('SELECT id, name FROM library_graphics WHERE source_pitch_id = ?').all(p.id) as { id: string; name: string }[];
  for (const g of lib) {
    const slug = `${effectSlug(g.name)}-${p.id.slice(-4).toLowerCase()}`;
    for (const ext of ['js', 'json']) rmSync(join(paths.editorData, 'effects', `${slug}.${ext}`), { force: true });
    d.prepare('DELETE FROM library_graphics WHERE id = ?').run(g.id);
  }
  d.prepare('DELETE FROM broll_clips WHERE pitch_id = ?').run(p.id);
  return layer;
}

// "Try another": swap the placed take for a new one that's clearly different from it.
export function anotherDirection(pitchId: string) {
  const p = getPitch(pitchId);
  const was = db().prepare('SELECT title, prompt FROM directions WHERE pitch_id = ? ORDER BY chosen DESC, n LIMIT 1').get(p.id) as { title: string; prompt: string } | undefined;
  const layer = unplace(p);
  setPitchStatus(p, 'directions_rejected');
  db().prepare('DELETE FROM directions WHERE pitch_id = ?').run(p.id);
  void requestDirections(pitchId, was ? `the user wants a different take. Not like the last one, "${was.title}": ${was.prompt}` : 'the user wants a different take.');
  return layer;
}

// "Remove": off the video, and the idea counts as passed so it isn't pitched again.
export function removeIdea(pitchId: string) {
  const p = getPitch(pitchId);
  const layer = unplace(p);
  decidePitch(pitchId, 'pass');
  return layer;
}

// "None of these": new directions, with the user's note.
export function rejectDirections(pitchId: string, note: string) {
  const p = getPitch(pitchId);
  setPitchStatus(p, 'directions_rejected');
  void requestDirections(pitchId, note);
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb, newId, now } from './db/index.ts';
import { loadConfig, paths } from './config.ts';
import { getJob, getTranscript, latestEdit } from './jobs.ts';
import { assertPitchTransition, type PitchStatus } from './state.ts';
import { loadStyle } from './styles.ts';
import { approvedRules } from './lessons.ts';
import { remapWords } from './pipeline/edl.ts';
import { runClaude } from './claudeRunner.ts';
import { extractJson, fingerprint } from './text.ts';

// Module 3, step 1: pitch overlay and B-roll ideas for a video. Ideas only:
// this writes text rows and nothing else.

interface RawPitch { kind: 'overlay' | 'broll'; t_start: number; t_end: number; exact_line: string; idea: string; why: string }

const inFlight = new Set<string>();

export function pitchingNow(jobId: string) {
  return inFlight.has(jobId);
}

export async function requestPitches(jobId: string) {
  if (inFlight.has(jobId)) return;
  inFlight.add(jobId);
  try {
    const job = getJob(jobId);
    const prompt = buildPrompt(jobId);
    const reply = await runClaude('pitch-graphics', jobId, prompt);
    const raw = extractJson<RawPitch[]>(reply);
    savePitches(jobId, job.brand_id, job.style, raw);
  } catch (err) {
    console.error(`[pitches ${jobId}]`, (err as Error).message);
  } finally {
    inFlight.delete(jobId);
  }
}

function buildPrompt(jobId: string) {
  const job = getJob(jobId);
  const config = loadConfig();
  const { edl } = latestEdit(jobId);
  const words = remapWords(getTranscript(jobId), edl);
  const lines: { start: number; end: number; text: string }[] = [];
  let cur: typeof words = [];
  for (const w of words) {
    cur.push(w);
    if (/[.!?]$/.test(w.w)) { lines.push(line(cur)); cur = []; }
  }
  if (cur.length) lines.push(line(cur));

  const db = getDb();
  const style = job.style ? loadStyle(job.style) : null;
  const library = db.prepare('SELECT name, description, tags_json, kind FROM library_graphics WHERE brand_id IS NULL OR brand_id = ?').all(job.brand_id);
  const passed = db.prepare('SELECT exact_line FROM passed_ideas WHERE brand_id = ? ORDER BY passed_at DESC LIMIT 50').all(job.brand_id);
  const context = {
    video: { title: job.title, duration_s: edl.output_duration, format: '9:16 talking head' },
    style: style
      ? { name: style.name, summary: style.summary, rules: [...(style.rules ?? []), ...approvedRules(job.style)], palette: style.palette, fonts: Object.values(style.fonts).map((f) => f.family) }
      : { name: 'Brand default', summary: 'No style pack chosen. Keep graphics clean and minimal.' },
    transcript: lines,
    words: words.map((w) => [w.w, w.start, w.end]),
    library,
    passed: passed.map((p: any) => p.exact_line),
    limits: { max_overlays: config.pitches.max_per_job, max_broll: config.broll.max_per_job },
  };
  const skill = readFileSync(join(paths.root, '.claude', 'skills', 'pitch-graphics', 'SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
  return `${skill}\n\n## Context\n\n\`\`\`json\n${JSON.stringify(context, null, 1)}\n\`\`\`\n`;
}

const line = (ws: { w: string; start: number; end: number }[]) => ({
  start: ws[0].start, end: ws[ws.length - 1].end, text: ws.map((w) => w.w).join(' '),
});

// Validate and store. Drops anything out of range, overlapping, already passed, or over the limits.
export function savePitches(jobId: string, brandId: string, style: string | null, raw: RawPitch[]) {
  const config = loadConfig();
  const { edl } = latestEdit(jobId);
  const db = getDb();
  const passed = new Set((db.prepare('SELECT idea_fingerprint FROM passed_ideas WHERE brand_id = ?').all(brandId) as any[]).map((r) => r.idea_fingerprint));
  const counts = { overlay: 0, broll: 0 };
  const limits = { overlay: config.pitches.max_per_job, broll: config.broll.max_per_job };
  const kept: RawPitch[] = [];
  for (const p of [...raw].sort((a, b) => a.t_start - b.t_start)) {
    if (p.kind !== 'overlay' && p.kind !== 'broll') continue;
    if (!(p.t_start >= 0 && p.t_end > p.t_start && p.t_end <= edl.output_duration + 0.5)) continue;
    if (!p.exact_line || !p.idea || passed.has(fingerprint(p.exact_line))) continue;
    if (kept.some((k) => p.t_start < k.t_end && p.t_end > k.t_start)) continue;
    if (counts[p.kind] >= limits[p.kind]) continue;
    counts[p.kind]++;
    kept.push(p);
  }
  const insert = db.prepare(
    `INSERT INTO pitches (id, job_id, brand_id, kind, t_seconds, t_end, exact_line, idea, why_library_falls_short, style, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pitched', ?)`,
  );
  for (const p of kept) {
    insert.run(newId(), jobId, brandId, p.kind === 'broll' ? 'broll' : 'graphic', round(p.t_start), round(p.t_end), p.exact_line, p.idea, p.why ?? '', style, now());
  }
  return kept.length;
}

const round = (n: number) => Math.round(n * 100) / 100;

// Approve / Pass / Undo from the dashboard.
export function decidePitch(pitchId: string, action: 'approve' | 'pass' | 'undo') {
  const db = getDb();
  const p = db.prepare('SELECT * FROM pitches WHERE id = ?').get(pitchId) as any;
  if (!p) throw new Error('Pitch not found.');
  const to: PitchStatus = action === 'approve' ? 'approved' : action === 'pass' ? 'passed' : 'pitched';
  assertPitchTransition(p.status, to);
  db.prepare('UPDATE pitches SET status = ?, decided_at = ? WHERE id = ?').run(to, action === 'undo' ? null : now(), pitchId);
  if (action === 'pass') {
    db.prepare('INSERT INTO passed_ideas (id, brand_id, idea_fingerprint, exact_line, passed_at) VALUES (?, ?, ?, ?, ?)')
      .run(newId(), p.brand_id, fingerprint(p.exact_line), p.exact_line, now());
  }
  if (action === 'undo' && p.status === 'passed') {
    db.prepare('DELETE FROM passed_ideas WHERE brand_id = ? AND idea_fingerprint = ?').run(p.brand_id, fingerprint(p.exact_line));
  }
  return to;
}

export function jobPitches(jobId: string) {
  return getDb().prepare('SELECT * FROM pitches WHERE job_id = ? ORDER BY t_seconds').all(jobId);
}

export function lastPitchError(jobId: string) {
  const r = getDb().prepare("SELECT status, error, finished_at FROM claude_runs WHERE skill = 'pitch-graphics' AND target_id = ? ORDER BY created_at DESC LIMIT 1").get(jobId) as any;
  return r?.status === 'error' ? r.error : null;
}

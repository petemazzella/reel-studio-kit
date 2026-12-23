import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { getDb, newId, now } from './db/index.ts';
import { paths } from './config.ts';
import { assertJobTransition, type JobStatus } from './state.ts';
import { getStorage } from './storage.ts';
import type { Edl, Word } from './pipeline/edl.ts';

export interface JobRow {
  id: string;
  brand_id: string;
  brand_slug: string;
  brand_name: string;
  title: string;
  source_name: string;
  source_r2_key: string | null;
  aspect_in: string | null;
  width: number | null;
  height: number | null;
  fps: number | null;
  duration_s: number | null;
  format: 'short' | 'long' | null;
  style: string | null;
  status: JobStatus;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export type Actor = 'watcher' | 'claude' | 'user';

export function getJob(id: string): JobRow {
  const row = getDb()
    .prepare('SELECT j.*, b.slug AS brand_slug, b.name AS brand_name FROM jobs j JOIN brands b ON b.id = j.brand_id WHERE j.id = ?')
    .get(id) as JobRow | undefined;
  if (!row) throw new Error(`Job ${id} not found`);
  return row;
}

export function setStatus(job: JobRow, to: JobStatus, actor: Actor, detail?: unknown, opts: { force?: boolean } = {}) {
  if (!opts.force) assertJobTransition(job.status, to);
  const at = now();
  const db = getDb();
  db.prepare('UPDATE jobs SET status = ?, error = ?, updated_at = ? WHERE id = ?').run(
    to, to === 'error' ? String((detail as any)?.error ?? 'Unknown error') : null, at, job.id,
  );
  db.prepare('INSERT INTO job_events (id, job_id, from_status, to_status, actor, detail_json, at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    newId(), job.id, job.status, to, actor, detail === undefined ? null : JSON.stringify(detail), at,
  );
  job.status = to;
  job.updated_at = at;
}

export function workDir(jobId: string) {
  const dir = join(paths.work, jobId);
  mkdirSync(dir, { recursive: true });
  return dir;
}

export function sourcePath(job: JobRow) {
  return join(workDir(job.id), `source${extname(job.source_name).toLowerCase() || '.mp4'}`);
}

// work/ is only a cache: pull the source back from storage if it was cleared.
export async function ensureSource(job: JobRow) {
  const file = sourcePath(job);
  if (!existsSync(file)) {
    if (!job.source_r2_key) throw new Error('The source file is missing from work/ and was never uploaded.');
    await getStorage().download(job.source_r2_key, file);
  }
  return file;
}

export function getTranscript(jobId: string): Word[] {
  const row = getDb().prepare('SELECT words_json FROM transcripts WHERE job_id = ?').get(jobId) as { words_json: string } | undefined;
  if (!row) throw new Error('No transcript yet. Re-run from transcribe.');
  return JSON.parse(row.words_json);
}

export function latestEdit(jobId: string): { id: string; version: number; edl: Edl } {
  const row = getDb()
    .prepare('SELECT id, version, edl_json FROM edits WHERE job_id = ? ORDER BY version DESC LIMIT 1')
    .get(jobId) as { id: string; version: number; edl_json: string } | undefined;
  if (!row) throw new Error('No edit yet. Re-run from cut.');
  return { id: row.id, version: row.version, edl: JSON.parse(row.edl_json) };
}

export function saveEdit(jobId: string, edl: Edl, reason: string) {
  const db = getDb();
  const { v } = db.prepare('SELECT COALESCE(MAX(version), 0) AS v FROM edits WHERE job_id = ?').get(jobId) as { v: number };
  const id = newId();
  db.prepare('INSERT INTO edits (id, job_id, version, edl_json, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, jobId, v + 1, JSON.stringify(edl), reason, now(),
  );
  return { id, version: v + 1 };
}

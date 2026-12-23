import { copyFileSync, statSync } from 'node:fs';
import { basename, extname } from 'node:path';
import { getDb, newId, now } from '../db/index.ts';
import { loadConfig } from '../config.ts';
import { loadTokens } from '../brand.ts';
import { aspectLabel, probe } from '../media.ts';
import { getJob, sourcePath, type JobRow } from '../jobs.ts';

export const VIDEO_EXTS = ['.mp4', '.mov', '.m4v', '.mkv', '.webm'];

// Step 1: register a file from inbox/<brand>/ as a job. The inbox file is never
// moved or changed; a copy goes to work/<job>/ and the upload to storage happens at the start of the run.
export async function ingest(file: string, brandSlug: string): Promise<JobRow | null> {
  const db = getDb();
  const brand = db.prepare('SELECT id FROM brands WHERE slug = ?').get(brandSlug) as { id: string } | undefined;
  if (!brand) throw new Error(`Unknown brand folder inbox/${brandSlug}. Add brand/${brandSlug}/tokens.json first.`);

  const sourceName = `${brandSlug}/${basename(file)}`;
  const size = statSync(file).size;
  const existing = db.prepare('SELECT id FROM jobs WHERE source_name = ? AND source_size = ?').get(sourceName, size);
  if (existing) return null;

  const info = await probe(file);
  const config = loadConfig();
  const aspect = aspectLabel(info.width, info.height);
  const format = aspect === '16:9' && info.duration > config.long_form_min_s ? 'long' : 'short';
  const id = newId();
  const at = now();
  // Style picked at upload time, else the brand's default style, else the brand's own captions.
  const pending = db.prepare('SELECT style FROM pending_styles WHERE source_name = ?').get(sourceName) as { style: string } | undefined;
  const style = pending?.style ?? loadTokens(brandSlug).default_style ?? null;
  db.prepare('DELETE FROM pending_styles WHERE source_name = ?').run(sourceName);
  db.prepare(
    `INSERT INTO jobs (id, brand_id, title, source_name, source_size, aspect_in, width, height, fps, duration_s, format, style, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
  ).run(id, brand.id, titleFrom(file), sourceName, size, aspect, info.width, info.height, info.fps, info.duration, format, style, at, at);
  db.prepare('INSERT INTO job_events (id, job_id, from_status, to_status, actor, detail_json, at) VALUES (?, ?, NULL, ?, ?, ?, ?)').run(
    newId(), id, 'new', 'watcher', JSON.stringify({ file: sourceName, ...info }), at,
  );
  const job = getJob(id);
  copyFileSync(file, sourcePath(job));
  return job;
}

function titleFrom(file: string) {
  const stem = basename(file, extname(file)).replace(/[_-]+/g, ' ').trim();
  return stem.charAt(0).toUpperCase() + stem.slice(1);
}

import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { getDb } from '../db/index.ts';
import { env, loadConfig, paths } from '../config.ts';
import { ffmpeg, run } from '../media.ts';
import { ensureSource, workDir, type JobRow } from '../jobs.ts';
import { getStorage, keys } from '../storage.ts';

// Step 2: upload the raw file if it isn't in storage yet, then 16 kHz mono WAV → mlx-whisper word timestamps.
export async function transcribe(job: JobRow) {
  const src = await ensureSource(job);
  if (!job.source_r2_key) {
    const key = keys.raw(job.brand_slug, job.id, extname(src));
    await getStorage().put(key, src);
    getDb().prepare('UPDATE jobs SET source_r2_key = ? WHERE id = ?').run(key, job.id);
    job.source_r2_key = key;
  }

  const dir = workDir(job.id);
  const wav = join(dir, 'audio.wav');
  await ffmpeg(['-i', src, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]);

  const model = loadConfig().whisper_model;
  const out = join(dir, 'transcript.json');
  await run(env.python, [join(paths.scripts, 'transcribe.py'), wav, model, out]);
  const t = JSON.parse(readFileSync(out, 'utf8')) as { text: string; words: unknown[]; model: string };
  if (!t.words.length) throw new Error('No speech found in the recording.');

  getDb()
    .prepare('INSERT OR REPLACE INTO transcripts (job_id, words_json, text, model) VALUES (?, ?, ?, ?)')
    .run(job.id, JSON.stringify(t.words), t.text, t.model);
  return { words: t.words.length, model };
}

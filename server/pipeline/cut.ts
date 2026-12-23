import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb } from '../db/index.ts';
import { loadConfig } from '../config.ts';
import { ffmpeg } from '../media.ts';
import { ensureSource, getTranscript, saveEdit, workDir, type JobRow } from '../jobs.ts';
import { buildEdl, parseSilences, trimWordsToSpeech } from './edl.ts';

// Step 3: silencedetect + fillers + repeated starts → a new EDL version.
export async function cut(job: JobRow) {
  const config = loadConfig();
  const dir = workDir(job.id);
  let wav = join(dir, 'audio.wav');
  if (!existsSync(wav)) wav = await ensureSource(job);
  const { stderr } = await ffmpeg([
    '-i', wav, '-vn', '-af', `silencedetect=noise=${config.silence.noise_db}dB:d=${config.silence.min_s}`, '-f', 'null', '-',
  ]);
  const silences = parseSilences(stderr);

  // Store the trimmed word timings so captions light up when a word is actually spoken.
  const words = trimWordsToSpeech(getTranscript(job.id), silences);
  getDb().prepare('UPDATE transcripts SET words_json = ? WHERE job_id = ?').run(JSON.stringify(words), job.id);

  const edl = buildEdl(job.duration_s!, words, silences, {
    fillers: config.fillers,
    pad_ms: config.cut.pad_ms,
    merge_gap_ms: config.cut.merge_gap_ms,
    min_silence_s: config.silence.min_s,
    repeat_window_s: config.cut.repeat_window_s,
  });
  writeFileSync(join(dir, 'edl.json'), JSON.stringify(edl, null, 2));
  const { version } = saveEdit(job.id, edl, 'auto');
  return {
    version,
    cuts: edl.removed.length,
    removed_s: Math.round((edl.source_duration - edl.output_duration) * 10) / 10,
    output_s: edl.output_duration,
  };
}

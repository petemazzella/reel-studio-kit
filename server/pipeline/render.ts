import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb, newId, now } from '../db/index.ts';
import { loadConfig } from '../config.ts';
import { ffmpeg, probe } from '../media.ts';
import { ensureSource, latestEdit, workDir, type JobRow } from '../jobs.ts';
import { getStorage, keys } from '../storage.ts';
import { selectExpr, type Edl } from './edl.ts';
import { FRAME, type Aspect } from './captions.ts';

export interface RenderOut { id: string; kind: string; file: string; aspect: Aspect; edl: Edl }

// Step 6: one ffmpeg pass per aspect — keep EDL segments, crop/scale, grade, lay captions over,
// two-pass loudnorm. Uploads each draft and records a `renders` row.
export async function render(job: JobRow): Promise<{ renders: RenderOut[] }> {
  const config = loadConfig();
  const src = await ensureSource(job);
  const { id: editId, edl } = latestEdit(job.id);
  const dir = workDir(job.id);
  const gradeFilters: string[] = JSON.parse(readFileSync(join(dir, 'grade.json'), 'utf8')).filters;
  const sel = selectExpr(edl);
  const loud = await measureLoudness(src, sel, config.loudness_lufs);

  const aspects: Aspect[] = job.format === 'long' ? ['9x16', '16x9'] : ['9x16'];
  const out: RenderOut[] = [];
  for (const aspect of aspects) {
    const id = newId();
    const kind = `draft_${aspect}`;
    const file = join(dir, `${kind}.mp4`);
    await encode({ src, dir, aspect, sel, loud, gradeFilters, file });

    const key = keys.render(job.brand_slug, job.id, id);
    await getStorage().put(key, file, 'video/mp4');
    const duration = (await probe(file)).duration;
    getDb()
      .prepare('INSERT INTO renders (id, job_id, edit_id, kind, r2_key, duration_s, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(id, job.id, editId, kind, key, duration, now());
    out.push({ id, kind, file, aspect, edl });
  }

  const thumb = join(dir, 'thumb.jpg');
  await ffmpeg(['-ss', String(Math.min(1, edl.output_duration / 2)), '-i', out[0].file, '-frames:v', '1', '-vf', 'scale=270:-2', thumb]);
  await getStorage().put(keys.thumb(job.brand_slug, job.id), thumb, 'image/jpeg');
  return { renders: out };
}

// Full-frame cutaway laid over the edit (B-roll). Times are on the edited timeline.
export interface Cutaway { file: string; t: number; duration: number }

interface EncodeOpts {
  src: string; dir: string; aspect: Aspect; sel: string; loud: string; gradeFilters: string[]; file: string;
  cutaways?: Cutaway[];
}

// Layer order: graded footage → cutaways → captions (captions stay readable over B-roll).
async function encode({ src, dir, aspect, sel, loud, gradeFilters, file, cutaways = [] }: EncodeOpts) {
  const config = loadConfig();
  const capList = join(dir, `captions_${aspect}`, 'list.ffconcat');
  if (!existsSync(capList)) throw new Error(`Captions for ${aspect} are missing. Re-run from captions.`);
  const { w, h } = FRAME[aspect];
  const [aw, ah] = aspect === '9x16' ? [9, 16] : [16, 9];
  const fps = config.render.fps;
  const graph = [
    `[0:v]fps=${fps},select='${sel}',setpts=N/(${fps}*TB),` +
      `crop='min(iw,ih*${aw}/${ah})':'min(ih,iw*${ah}/${aw})',scale=${w}:${h}:flags=lanczos,setsar=1,` +
      `${gradeFilters.join(',')},format=yuv420p[l0]`,
  ];
  cutaways.forEach((c, i) => {
    graph.push(
      `[${i + 2}:v]fps=${fps},scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},setsar=1,format=yuv420p,` +
        `trim=duration=${c.duration},setpts=PTS-STARTPTS+${c.t}/TB[c${i}]`,
      `[l${i}][c${i}]overlay=0:0:eof_action=pass:enable='between(t,${c.t},${c.t + c.duration})'[l${i + 1}]`,
    );
  });
  graph.push(
    `[1:v]format=rgba[cap]`,
    `[l${cutaways.length}][cap]overlay=0:0:eof_action=pass:format=auto,format=yuv420p[v]`,
    `[0:a]aselect='${sel}',asetpts=N/SR/TB,${loud},aresample=48000[a]`,
  );
  const graphFile = join(dir, `render_${aspect}${cutaways.length ? '_cutaways' : ''}.filter`);
  writeFileSync(graphFile, graph.join(';\n'));

  await ffmpeg([
    '-i', src,
    '-f', 'concat', '-safe', '0', '-i', capList,
    ...cutaways.flatMap((c) => ['-i', c.file]),
    '-/filter_complex', graphFile,
    '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'medium', '-crf', String(config.render.crf), '-r', String(fps),
    '-c:a', 'aac', '-b:a', `${config.render.audio_kbps}k`,
    '-movflags', '+faststart', '-shortest', file,
  ]);
}

// One-off preview with cutaways (9:16 only). Not a pipeline step: it writes a local file and
// doesn't change the job, its renders or storage.
export async function renderPreview(job: JobRow, cutaways: Cutaway[], file: string) {
  const config = loadConfig();
  const src = await ensureSource(job);
  const { edl } = latestEdit(job.id);
  const dir = workDir(job.id);
  const gradeFilters: string[] = JSON.parse(readFileSync(join(dir, 'grade.json'), 'utf8')).filters;
  const sel = selectExpr(edl);
  const loud = await measureLoudness(src, sel, config.loudness_lufs);
  await encode({ src, dir, aspect: '9x16', sel, loud, gradeFilters, file, cutaways });
  return file;
}

// First loudnorm pass on the cut audio; the returned filter is the linear second pass.
async function measureLoudness(src: string, sel: string, target: number) {
  const base = `loudnorm=I=${target}:TP=-1.5:LRA=11`;
  const { stderr } = await ffmpeg([
    '-i', src, '-vn', '-af', `aselect='${sel}',asetpts=N/SR/TB,${base}:print_format=json`, '-f', 'null', '-',
  ]);
  const json = stderr.slice(stderr.lastIndexOf('{'), stderr.lastIndexOf('}') + 1);
  const m = JSON.parse(json);
  if (!Number.isFinite(Number(m.input_i))) return base; // silent audio: single pass is fine
  return `${base}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`;
}

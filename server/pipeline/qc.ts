import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb } from '../db/index.ts';
import { loadConfig } from '../config.ts';
import { ffmpeg, probe } from '../media.ts';
import { workDir, type JobRow } from '../jobs.ts';
import { FRAME } from './captions.ts';
import type { RenderOut } from './render.ts';

export interface QcCheck { check: string; pass: boolean; value: string; detail?: string }

// Automated checks on every render. One analysis pass per render.
export async function qc(job: JobRow, renders: RenderOut[]): Promise<{ pass: boolean; checks: QcCheck[] }> {
  const config = loadConfig();
  const q = config.qc;
  const plan = JSON.parse(readFileSync(join(workDir(job.id), 'captions_plan.json'), 'utf8')) as { driftMs: number };
  const all: QcCheck[] = [];

  for (const r of renders) {
    const info = await probe(r.file);
    const { stderr } = await ffmpeg([
      '-i', r.file,
      '-vf', `blackdetect=d=0.1:pix_th=0.10,freezedetect=n=-60dB:d=${q.freeze_max_s}`,
      '-af', 'ebur128=peak=true',
      '-f', 'null', '-',
    ]);
    const lufs = Number(lastMatch(stderr, /I:\s+(-?[\d.]+) LUFS/g));
    const peak = Number(lastMatch(stderr, /Peak:\s+(-?[\d.]+|-inf) dBFS/g));
    const blacks = [...stderr.matchAll(/black_duration:([\d.]+)/g)].map((m) => Number(m[1]));
    const freezes = [...stderr.matchAll(/freeze_duration: ([\d.]+)/g)].map((m) => Number(m[1]));
    const longestBlack = Math.max(0, ...blacks);
    const longestFreeze = Math.max(0, ...freezes);
    const { w, h } = FRAME[r.aspect];
    const durDiff = Math.abs(info.duration - r.edl.output_duration);

    const checks: QcCheck[] = [
      { check: 'duration', pass: durDiff <= q.duration_tolerance_s, value: `${info.duration.toFixed(2)}s`, detail: `edit is ${r.edl.output_duration.toFixed(2)}s (±${q.duration_tolerance_s}s)` },
      {
        check: 'loudness',
        pass: Math.abs(lufs - config.loudness_lufs) <= q.lufs_tolerance && peak <= q.true_peak_max,
        value: `${lufs.toFixed(1)} LUFS`,
        detail: `true peak ${Number.isFinite(peak) ? peak.toFixed(1) : '-inf'} dBTP; target ${config.loudness_lufs} ±${q.lufs_tolerance}, peak ≤ ${q.true_peak_max}`,
      },
      { check: 'black_frames', pass: longestBlack <= q.black_max_s, value: blacks.length ? `${longestBlack.toFixed(2)}s` : '0', detail: `longest black run (max ${q.black_max_s}s)` },
      { check: 'frozen_frames', pass: longestFreeze <= q.freeze_max_s, value: freezes.length ? `${longestFreeze.toFixed(2)}s` : '0', detail: `longest frozen run (max ${q.freeze_max_s}s)` },
      { check: 'caption_timing', pass: plan.driftMs <= q.caption_drift_ms, value: `±${plan.driftMs} ms`, detail: `max ${q.caption_drift_ms} ms` },
      {
        check: 'spec',
        pass: info.width === w && info.height === h && Math.round(info.fps) === config.render.fps && info.vcodec === 'h264',
        value: `${info.width}×${info.height} · ${Math.round(info.fps)}`,
        detail: `${info.vcodec}; expected ${w}×${h} h264 @ ${config.render.fps}`,
      },
    ];

    const db = getDb();
    const insert = db.prepare('INSERT OR REPLACE INTO qc_results (render_id, "check", pass, value, detail) VALUES (?, ?, ?, ?, ?)');
    for (const c of checks) insert.run(r.id, c.check, c.pass ? 1 : 0, c.value, c.detail ?? null);
    all.push(...checks.map((c) => ({ ...c, check: renders.length > 1 ? `${r.aspect}:${c.check}` : c.check })));
  }
  writeFileSync(join(workDir(job.id), 'qc.json'), JSON.stringify(all, null, 2));
  return { pass: all.every((c) => c.pass), checks: all };
}

function lastMatch(s: string, re: RegExp) {
  let last: string | undefined;
  for (const m of s.matchAll(re)) last = m[1];
  return last === '-inf' ? -Infinity : last ?? 'NaN';
}

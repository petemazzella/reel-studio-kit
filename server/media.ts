import { spawn } from 'node:child_process';

export interface RunResult { stdout: string; stderr: string }

export function run(cmd: string, args: string[], opts: { cwd?: string } = {}): Promise<RunResult> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stdout, stderr });
      else reject(new Error(`${cmd} exited ${code}: ${stderr.trim().split('\n').slice(-8).join('\n')}`));
    });
  });
}

export const ffmpeg = (args: string[]) => run('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args]);

export interface Probe {
  duration: number;
  width: number;   // display width, after rotation
  height: number;  // display height, after rotation
  fps: number;
  vcodec: string;
  hasAudio: boolean;
}

export async function probe(file: string): Promise<Probe> {
  const { stdout } = await run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]);
  const info = JSON.parse(stdout);
  const v = info.streams.find((s: any) => s.codec_type === 'video');
  if (!v) throw new Error('No video stream found in the file.');
  const rotation = Math.abs(
    Number(v.side_data_list?.find((d: any) => d.rotation !== undefined)?.rotation ?? v.tags?.rotate ?? 0),
  );
  const sideways = rotation === 90 || rotation === 270;
  const [num, den] = String(v.avg_frame_rate || v.r_frame_rate || '30/1').split('/').map(Number);
  return {
    duration: Number(info.format.duration ?? v.duration),
    width: sideways ? v.height : v.width,
    height: sideways ? v.width : v.height,
    fps: den ? num / den : num,
    vcodec: v.codec_name,
    hasAudio: info.streams.some((s: any) => s.codec_type === 'audio'),
  };
}

export function aspectLabel(w: number, h: number): string {
  const r = w / h;
  if (Math.abs(r - 9 / 16) < 0.03) return '9:16';
  if (Math.abs(r - 16 / 9) < 0.05) return '16:9';
  if (Math.abs(r - 1) < 0.03) return '1:1';
  if (Math.abs(r - 4 / 5) < 0.03) return '4:5';
  return `${w}:${h}`;
}

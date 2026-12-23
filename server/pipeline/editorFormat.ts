// Our job data in the editor's formats. Pure functions; the bridge writes the files.
import type { Edl, Word } from './edl.ts';

export function editorProjectId(job: { id: string; title: string }) {
  const slug = job.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'video';
  return `${slug}-${job.id.slice(-6).toLowerCase()}`;
}

export function editorTranscript(words: Word[], model: string) {
  return { language: 'english', model, words: words.map((w) => ({ w: w.w.trim(), s: w.start, e: w.end })) };
}

// A time on the edited timeline → source seconds, which is how the editor seeks and places layers.
export function outToSrc(edl: Edl, t: number) {
  const seg = edl.segments.find((s) => t <= s.out_end) ?? edl.segments[edl.segments.length - 1];
  if (!seg) return t;
  return Math.round((seg.src_start + Math.max(0, Math.min(t, seg.out_end) - seg.out_start)) * 1000) / 1000;
}

// Roughly where the face sits in the output frame (0–1 fractions, centre + size), from the editor's
// face samples in source-frame fractions. A wider source is cropped to the output aspect around the
// face, so the face lands near the horizontal centre and grows by the crop factor.
export function faceInFrame(faces: { x: number; y: number; w: number; h: number }[], srcAspect: number, outAspect: number) {
  const ok = faces.filter((f) => f && [f.x, f.y, f.w, f.h].every(Number.isFinite));
  if (!ok.length) return null;
  const avg = (k: 'x' | 'y' | 'w' | 'h') => ok.reduce((s, f) => s + f[k], 0) / ok.length;
  const k = srcAspect > outAspect ? outAspect / srcAspect : 1;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return { x: k < 1 ? 0.5 : r2(avg('x')), y: r2(avg('y')), w: r2(Math.min(1, avg('w') / k)), h: r2(avg('h')) };
}

// Effects run in the editor page and are exported frame by frame, so they must be self-contained
// and deterministic. Returns what's wrong, or null.
export function checkEffectCode(code: string) {
  if (!/export\s+default\s+function/.test(code)) return 'no `export default function draw(ctx, fx)`';
  const banned: [RegExp, string][] = [
    [/\bMath\.random\b/, 'Math.random'], [/\bDate\.now\b|\bnew Date\b/, 'the clock'], [/\b(setTimeout|setInterval|requestAnimationFrame)\b/, 'timers'],
    [/\b(fetch|XMLHttpRequest|WebSocket|importScripts)\b/, 'network'], [/\bimport\s*[(\s'"{*]/, 'imports'],
    [/\b(document|window|localStorage|globalThis)\b/, 'the page'], [/\beval\b|\bFunction\s*\(/, 'eval'],
  ];
  for (const [re, what] of banned) if (re.test(code)) return `uses ${what}`;
  return null;
}

export const effectSlug = (name: string) =>
  name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'graphic';

// The editor's applyLook() for a fresh project, with our EDL as the cuts. Silence cutting stays
// off because the EDL already removed the silences.
export function editorEdit(look: Record<string, any>, edl: Edl): Record<string, any> {
  return {
    ...look,
    cuts: {
      silence: { ...(look.cuts?.silence ?? {}), enabled: false },
      ranges: edl.removed.map((r) => ({ start: r.start, end: r.end, auto: true, reason: r.reason })),
      words: [],
      punchZoom: look.cuts?.punchZoom ?? 1,
    },
    layers: (look.layers ?? []).map((l: object) => ({ ...l, fromStyle: true })),
  };
}

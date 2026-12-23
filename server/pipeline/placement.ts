import { findIcon } from '../../scripts/icon.ts';
// @ts-expect-error plain browser JS, no types
import { buildTimeline } from '../../editor/public/js/render/timeline.js';

// Auto-placement's pure parts: the edited timeline, logo lookup and the checks on
// Claude's picks. The run itself (Claude, files, database) is server/placements.ts.

export interface Word { w: string; s: number; e: number }
export interface Template { file: string; name: string; description: string; props: Record<string, unknown>; fonts?: string[]; layout?: string }
export interface RawPlacement { template: string; start: number; end: number; props?: Record<string, unknown>; why?: string }
export interface Placement { template: Template; start: number; end: number; props: Record<string, unknown>; why: string }

// ---- The edited timeline: kept words on output time, and the way back to source seconds. ----

// The editor's own timeline (editor/public/js/render/timeline.js), so times match what the user sees:
// cut ranges, struck words, trims and, once the editor has measured the audio, its silence cuts.
export function keptTimeline(words: Word[], edit: { cuts?: any; trim?: any }, { duration, audio }: { duration?: number; audio?: unknown } = {}) {
  const D = duration || (words.length ? words[words.length - 1].e + 0.5 : 0.1);
  const c = edit.cuts ?? {};
  const spec = {
    trim: { start: +(edit.trim?.start ?? 0), end: edit.trim?.end ?? null },
    cuts: { ranges: c.ranges ?? [], words: c.words ?? [], silence: audio ? c.silence : { ...(c.silence ?? {}), enabled: false } },
  };
  const tl = buildTimeline({ duration: D, spec, words, audio });
  // Kept if a real part of it is: Whisper often stretches a word over the pause the editor trims after it.
  const kept = words.filter((w) => tl.segments.some((g: { s: number; e: number }) => Math.min(w.e, g.e) - Math.max(w.s, g.s) >= Math.min(0.08, (w.e - w.s) / 2)));
  return {
    words: kept.map((w) => ({ w: w.w, s: round(tl.toOut(w.s)), e: round(tl.toOut(w.e)) })),
    toSrc: (out: number) => tl.toSrc(out) as number,
    toOut: (src: number) => tl.toOut(src) as number,
    outDuration: round(tl.outDuration),
  };
}

// What Claude sees of a template's defaults: logos shortened to "icon:<name>", and the panel's own
// geometry left out (those props are the layout's, not the content's).
export const LAYOUT_PROPS = new Set(['top', 'bottom', 'paper', 'y', 'captionY', 'captionGap']);
export function promptProps(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(promptProps);
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.path === 'string') return `icon:${o.name ?? 'logo'}`;
    return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, promptProps(x)]));
  }
  return v;
}

// "icon:<brand>" → the real mark. Null if any logo isn't found: a graphic with a missing logo is
// dropped, never drawn with a stand-in.
export function resolveIcons(v: unknown): unknown | null {
  if (typeof v === 'string' && v.startsWith('icon:')) return findIcon(v.slice(5).trim());
  if (Array.isArray(v)) { const a = v.map(resolveIcons); return a.some((x, i) => x === null && v[i] !== null) ? null : a; }
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) { const r = resolveIcons(x); if (r === null && x !== null) return null; out[k] = r; }
    return out;
  }
  return v;
}

// ---- Checks on Claude's picks. ----

export function checkPlacements(raw: RawPlacement[], templates: Template[], { outDuration, max }: { outDuration: number; max: number }) {
  const byFile = new Map(templates.map((t) => [t.file, t]));
  const kept: Placement[] = [];
  const dropped: { template: string; reason: string }[] = [];
  const drop = (r: RawPlacement, reason: string) => dropped.push({ template: String(r?.template), reason });
  for (const r of [...(Array.isArray(raw) ? raw : [])].sort((a, b) => +a.start - +b.start)) {
    const t = byFile.get(String(r?.template));
    const start = round(+r.start), end = round(Math.min(+r.end, outDuration));
    if (!t) { drop(r, 'not a template of this style'); continue; }
    if (!(start >= 0 && end - start >= 1 && start < outDuration)) { drop(r, 'outside the video or under 1 s'); continue; }
    if (end - start > 10) { drop(r, 'longer than 10 s'); continue; }
    if (kept.some((k) => k.template.file === t.file)) { drop(r, 'template already used in this video'); continue; }
    if (kept.some((k) => start < k.end - 0.05 && end > k.start + 0.05)) { drop(r, 'overlaps another graphic'); continue; }
    if (kept.length >= max) { drop(r, 'over the limit'); continue; }
    // Only the template's own props; layout geometry stays the template's.
    const props: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r.props ?? {})) if (k in t.props && !LAYOUT_PROPS.has(k)) props[k] = v;
    const resolved = resolveIcons(props) as Record<string, unknown> | null;
    if (!resolved) { drop(r, 'a logo was not found'); continue; }
    kept.push({ template: t, start, end, props: resolved, why: String(r.why ?? '') });
  }
  // No empty board: a graphic holds its last frame up to the next one when the gap is short.
  for (let i = 0; i + 1 < kept.length; i++) {
    const gap = kept[i + 1].start - kept[i].end;
    if (gap > 0 && gap <= HOLD_GAP) kept[i].end = kept[i + 1].start;
  }
  return { kept, dropped };
}
export const HOLD_GAP = 1.5;


const round = (n: number) => Math.round(n * 100) / 100;

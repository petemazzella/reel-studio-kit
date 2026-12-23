// Cut planning. Pure functions: transcript words + detected silences → EDL.

export interface Word { w: string; start: number; end: number; conf?: number }
export interface Interval { start: number; end: number }
export type RemovalReason = 'silence' | 'pause' | 'filler' | 'repeated start' | 'manual';
export interface Removal extends Interval { reason: RemovalReason; text?: string }
export interface Segment { src_start: number; src_end: number; out_start: number; out_end: number }
export interface Edl {
  version: 1;
  source_duration: number;
  output_duration: number;
  segments: Segment[];
  removed: Removal[];
}

export interface CutOptions {
  fillers: string[];
  pad_ms: number;
  merge_gap_ms: number;
  min_silence_s: number;
  repeat_window_s: number;
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

export function parseSilences(stderr: string): Interval[] {
  const out: Interval[] = [];
  let start: number | null = null;
  for (const line of stderr.split('\n')) {
    const s = line.match(/silence_start: (-?[\d.]+)/);
    if (s) start = Math.max(0, Number(s[1]));
    const e = line.match(/silence_end: ([\d.]+)/);
    if (e && start !== null) {
      out.push({ start, end: Number(e[1]) });
      start = null;
    }
  }
  return out;
}

// Indices of words to drop: fillers (single and multi-word) and repeated starts.
export function findDroppedWords(words: Word[], opts: Pick<CutOptions, 'fillers' | 'repeat_window_s'>) {
  const dropped = new Map<number, Exclude<RemovalReason, 'silence' | 'pause' | 'manual'>>();
  const n = words.map((w) => norm(w.w));
  const phrases = opts.fillers.map((f) => f.toLowerCase().split(/\s+/).map(norm)).sort((a, b) => b.length - a.length);

  for (let i = 0; i < n.length; i++) {
    for (const p of phrases) {
      if (p.every((tok, k) => n[i + k] === tok)) {
        for (let k = 0; k < p.length; k++) dropped.set(i + k, 'filler');
        break;
      }
    }
    // "like," / "so," only count as filler when Whisper marks them off with a comma at a sentence edge.
    const raw = words[i].w.toLowerCase();
    const prevEndsSentence = i === 0 || /[.!?]$/.test(words[i - 1].w);
    if (raw === 'like,' && i > 0 && /,$/.test(words[i - 1].w)) dropped.set(i, 'filler');
    if (raw === 'so,' && prevEndsSentence) dropped.set(i, 'filler');
  }

  // Repeated start: the same 1–3 words said again within the window. Keep the last take.
  for (let len = 3; len >= 1; len--) {
    for (let i = 0; i + 2 * len <= n.length; i++) {
      if ([...Array(len).keys()].some((k) => dropped.has(i + k) || dropped.has(i + len + k))) continue;
      const same = [...Array(len).keys()].every((k) => n[i + k] && n[i + k] === n[i + len + k]);
      if (same && words[i + len].start - words[i].start <= opts.repeat_window_s) {
        for (let k = 0; k < len; k++) dropped.set(i + k, 'repeated start');
      }
    }
  }
  return dropped;
}

// Whisper often stretches a word across the silence before or after it (the first word of a
// recording is commonly stamped from 0.0). Trim words to the part silencedetect says is speech.
export function trimWordsToSpeech(words: Word[], silences: Interval[]): Word[] {
  return words.map((orig) => {
    const w = { ...orig };
    for (const s of silences) {
      if (Math.min(s.end, w.end) - Math.max(s.start, w.start) < 0.1) continue; // timing noise, not a stretched word
      if (s.start <= w.start + 0.02 && s.end < w.end - 0.1) w.start = r3(s.end);
      else if (s.end >= w.end - 0.02 && s.start > w.start + 0.1) w.end = r3(s.start);
    }
    return w;
  });
}

export function buildEdl(duration: number, words: Word[], silences: Interval[], opts: CutOptions): Edl {
  const pad = opts.pad_ms / 1000;
  const removals: Removal[] = [];
  const dropped = findDroppedWords(words, opts);
  const keptIdx = words.map((_, i) => i).filter((i) => !dropped.has(i));

  // Dropped words: remove each run, reaching into the gaps around it but leaving `pad` next to kept speech.
  for (let i = 0; i < words.length; i++) {
    if (!dropped.has(i)) continue;
    let j = i;
    while (j + 1 < words.length && dropped.get(j + 1) === dropped.get(i)) j++;
    const prevEnd = i > 0 ? words[i - 1].end : 0;
    const nextStart = j + 1 < words.length ? words[j + 1].start : duration;
    const start = Math.min(words[i].start, Math.max(prevEnd + pad, words[i].start - 0.15));
    const end = Math.max(words[j].end, Math.min(nextStart - pad, words[j].end + 0.15));
    removals.push({ start, end, reason: dropped.get(i)!, text: words.slice(i, j + 1).map((w) => w.w).join(' ') });
    i = j;
  }

  // Detected silences, never cutting into a word and leaving `pad` of air at each edge.
  const spans = words.map((w) => ({ start: w.start, end: w.end }));
  for (const s of silences) {
    for (const gap of subtract({ start: s.start, end: s.end }, spans)) {
      const atStart = gap.start <= 0.001;
      const atEnd = gap.end >= duration - 0.001;
      const start = atStart ? 0 : gap.start + pad;
      const end = atEnd ? duration : gap.end - pad;
      if (end - start >= Math.min(opts.min_silence_s, 0.2)) removals.push({ start, end, reason: 'silence' });
    }
  }

  // Long pauses between kept words that silencedetect missed (room noise, breaths).
  for (let k = 0; k + 1 < keptIdx.length; k++) {
    const a = words[keptIdx[k]];
    const b = words[keptIdx[k + 1]];
    if (b.start - a.end > opts.min_silence_s + 2 * pad) removals.push({ start: a.end + pad, end: b.start - pad, reason: 'pause' });
  }
  if (keptIdx.length) {
    const first = words[keptIdx[0]];
    const last = words[keptIdx[keptIdx.length - 1]];
    if (first.start - pad > opts.min_silence_s) removals.push({ start: 0, end: first.start - pad, reason: 'pause' });
    if (duration - last.end - pad > opts.min_silence_s) removals.push({ start: last.end + pad, end: duration, reason: 'pause' });
  }

  return edlFromRemovals(duration, removals, opts.merge_gap_ms / 1000);
}

// Turn a set of removals into keep-segments with output times. Also used when the user restores a cut.
export function edlFromRemovals(duration: number, removals: Removal[], minRemoval = 0.12): Edl {
  const merged = mergeRemovals(
    removals
      .map((r) => ({ ...r, start: Math.max(0, r.start), end: Math.min(duration, r.end) }))
      .filter((r) => r.end - r.start > 0),
  ).filter((r) => r.reason === 'filler' || r.reason === 'repeated start' || r.reason === 'manual' || r.end - r.start >= minRemoval);

  const segments: Segment[] = [];
  let cursor = 0;
  let out = 0;
  for (const r of merged) {
    if (r.start - cursor > 0.04) {
      segments.push({ src_start: r3(cursor), src_end: r3(r.start), out_start: r3(out), out_end: r3(out + r.start - cursor) });
      out += r.start - cursor;
    }
    cursor = Math.max(cursor, r.end);
  }
  if (duration - cursor > 0.04) {
    segments.push({ src_start: r3(cursor), src_end: r3(duration), out_start: r3(out), out_end: r3(out + duration - cursor) });
    out += duration - cursor;
  }
  return {
    version: 1,
    source_duration: r3(duration),
    output_duration: r3(out),
    segments,
    removed: merged.map((r) => ({ ...r, start: r3(r.start), end: r3(r.end) })),
  };
}

function mergeRemovals(list: Removal[]): Removal[] {
  const sorted = [...list].sort((a, b) => a.start - b.start);
  const out: Removal[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end + 0.001) {
      last.end = Math.max(last.end, r.end);
      if (rank(r.reason) > rank(last.reason)) last.reason = r.reason;
      if (r.text) last.text = last.text ? `${last.text} ${r.text}` : r.text;
    } else {
      out.push({ ...r });
    }
  }
  return out;
}

// When removals merge, keep the most telling reason for the review timeline.
function rank(r: RemovalReason) {
  return { silence: 0, pause: 1, filler: 2, 'repeated start': 3, manual: 4 }[r];
}

function subtract(span: Interval, holes: Interval[]): Interval[] {
  let pieces: Interval[] = [span];
  for (const h of holes) {
    if (h.end <= span.start || h.start >= span.end) continue;
    pieces = pieces.flatMap((p) => {
      if (h.end <= p.start || h.start >= p.end) return [p];
      const res: Interval[] = [];
      if (h.start > p.start) res.push({ start: p.start, end: h.start });
      if (h.end < p.end) res.push({ start: h.end, end: p.end });
      return res;
    });
  }
  return pieces;
}

// Map kept words onto the edited timeline (for captions and review).
export function remapWords(words: Word[], edl: Edl): Word[] {
  const out: Word[] = [];
  for (const w of words) {
    const mid = (w.start + w.end) / 2;
    const seg = edl.segments.find((s) => mid >= s.src_start && mid <= s.src_end);
    if (!seg) continue;
    const offset = seg.out_start - seg.src_start;
    out.push({
      ...w,
      start: r3(Math.max(seg.out_start, w.start + offset)),
      end: r3(Math.min(seg.out_end, w.end + offset)),
    });
  }
  return out;
}

// ffmpeg select/aselect expression that keeps only the EDL segments.
export function selectExpr(edl: Edl): string {
  return edl.segments.map((s) => `between(t,${s.src_start},${s.src_end})`).join('+');
}

// Word-by-word pop captions. Pure planning; rendering lives in captions.ts.
import type { Word } from './edl.ts';

export interface CaptionGroup { words: Word[]; start: number; end: number }
export interface CaptionState {
  start: number;
  end: number;
  group: number;       // index into groups, -1 = nothing on screen
  active: number;      // index of the highlighted word within the group
  pop: boolean;        // first few ms of a word, drawn at pop scale
}

export function groupWords(words: Word[], opts: { min: number; max: number; pauseBreakMs: number }): CaptionGroup[] {
  const groups: CaptionGroup[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) groups.push({ words: cur, start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    if (prev && (w.start - prev.end) * 1000 > opts.pauseBreakMs && cur.length >= opts.min) flush();
    cur.push(w);
    if (cur.length >= opts.max || /[.,!?;:]$/.test(w.w)) flush();
  }
  flush();
  return groups;
}

// Timeline of what is on screen. Each word shows from its start until the next word starts;
// the group lingers up to `holdS` after its last word unless the next group begins sooner.
export function planStates(groups: CaptionGroup[], opts: { popMs: number; holdS?: number }): CaptionState[] {
  const hold = opts.holdS ?? 0.25;
  const states: CaptionState[] = [];
  let t = 0;
  const push = (start: number, end: number, group: number, active: number, pop: boolean) => {
    if (end - start < 0.001) return;
    states.push({ start, end, group, active, pop });
  };
  groups.forEach((g, gi) => {
    const nextStart = groups[gi + 1]?.start ?? g.end + hold;
    const groupEnd = Math.min(g.end + hold, nextStart);
    if (g.start > t) push(t, g.start, -1, 0, false);
    g.words.forEach((w, wi) => {
      const start = wi === 0 ? g.start : Math.max(w.start, t);
      const end = wi + 1 < g.words.length ? g.words[wi + 1].start : groupEnd;
      const popEnd = Math.min(end, start + opts.popMs / 1000);
      push(start, popEnd, gi, wi, true);
      push(popEnd, end, gi, wi, false);
      t = Math.max(t, end);
    });
  });
  return states;
}

export function stateKey(s: CaptionState) {
  return s.group < 0 ? 'blank' : `${s.group}-${s.active}-${s.pop ? 'p' : 'n'}`;
}

// Largest gap between a word's start and the moment it lights up on screen, after the
// overlay is snapped to the output frame rate (QC "caption drift").
export function captionDriftMs(groups: CaptionGroup[], states: CaptionState[], fps: number): number {
  const snap = (t: number) => Math.round(t * fps) / fps;
  let worst = 0;
  groups.forEach((g, gi) =>
    g.words.forEach((w, wi) => {
      const s = states.find((st) => st.group === gi && st.active === wi);
      if (s) worst = Math.max(worst, Math.abs(snap(s.start) - w.start) * 1000);
    }),
  );
  return Math.round(worst);
}

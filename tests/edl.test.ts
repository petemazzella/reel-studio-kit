import { describe, expect, it } from 'vitest';
import { buildEdl, edlFromRemovals, findDroppedWords, parseSilences, remapWords, selectExpr, trimWordsToSpeech, type Word } from '../server/pipeline/edl.ts';

const opts = { fillers: ['um', 'uh', 'you know', 'i mean'], pad_ms: 80, merge_gap_ms: 120, min_silence_s: 0.45, repeat_window_s: 2 };
const w = (text: string, start: number, end: number): Word => ({ w: text, start, end });

describe('parseSilences', () => {
  it('pairs silence_start and silence_end lines', () => {
    const stderr = [
      '[silencedetect @ 0x1] silence_start: 0',
      '[silencedetect @ 0x1] silence_end: 0.82 | silence_duration: 0.82',
      '[silencedetect @ 0x1] silence_start: 4.1',
      '[silencedetect @ 0x1] silence_end: 5.3 | silence_duration: 1.2',
    ].join('\n');
    expect(parseSilences(stderr)).toEqual([{ start: 0, end: 0.82 }, { start: 4.1, end: 5.3 }]);
  });
});

describe('trimWordsToSpeech', () => {
  it('pulls a word start past the silence Whisper stretched it over', () => {
    const [first] = trimWordsToSpeech([w('If', 0, 1.05)], [{ start: 0, end: 0.9 }]);
    expect(first.start).toBe(0.9);
    expect(first.end).toBe(1.05);
  });
  it('trims a word tail that runs into silence', () => {
    const [x] = trimWordsToSpeech([w('deal.', 9.5, 11.4)], [{ start: 10.0, end: 11.5 }]);
    expect(x).toMatchObject({ start: 9.5, end: 10 });
  });
  it('leaves words alone when the silence is only a sliver', () => {
    const [x] = trimWordsToSpeech([w('call', 1.0, 1.3)], [{ start: 1.25, end: 2 }]);
    expect(x).toMatchObject({ start: 1.0, end: 1.3 });
  });
});

describe('findDroppedWords', () => {
  it('drops single and multi-word fillers', () => {
    const words = [w('So', 0, .2), w('um,', .3, .5), w('you', .6, .7), w('know,', .7, .9), w('leads', 1, 1.3)];
    const d = findDroppedWords(words, opts);
    expect([...d.keys()].sort()).toEqual([1, 2, 3]);
    expect(d.get(1)).toBe('filler');
  });

  it('keeps the last take of a repeated start', () => {
    const words = [w('The', 0, .2), w('first', .2, .5), w('The', .9, 1.1), w('first', 1.1, 1.4), w('person', 1.4, 1.8)];
    const d = findDroppedWords(words, opts);
    expect([...d.entries()]).toEqual([[0, 'repeated start'], [1, 'repeated start']]);
  });

  it('ignores repeats that are far apart', () => {
    const words = [w('call', 0, .3), w('them', .3, .5), w('call', 3, 3.3), w('back', 3.3, 3.6)];
    expect(findDroppedWords([words[0], w('call', 2.5, 2.8)], opts).size).toBe(0);
    expect(findDroppedWords(words, opts).size).toBe(0);
  });

  it('treats "so," as filler only at a sentence start', () => {
    const words = [w('Great.', 0, .4), w('So,', .5, .7), w('next', .8, 1), w('and', 1.1, 1.2), w('so,', 1.2, 1.4)];
    expect([...findDroppedWords(words, opts).keys()]).toEqual([1]);
  });
});

describe('buildEdl', () => {
  const words = [
    w('If', 1.0, 1.2), w('you', 1.2, 1.4), w('call', 1.4, 1.7), w('um', 2.0, 2.3), w('back', 2.4, 2.7),
    w('fast', 4.5, 4.9), w('you', 4.9, 5.1), w('win.', 5.1, 5.5),
  ];
  const silences = [{ start: 0, end: 0.95 }, { start: 2.75, end: 4.45 }, { start: 5.6, end: 7 }];
  const edl = buildEdl(7, words, silences, opts);

  it('removes leading/trailing silence, the long pause and the filler', () => {
    const reasons = edl.removed.map((r) => r.reason);
    expect(reasons).toContain('filler');
    expect(edl.removed[0].start).toBe(0);
    expect(edl.removed[edl.removed.length - 1].end).toBe(7);
    expect(edl.output_duration).toBeLessThan(4);
  });

  it('never cuts inside a kept word', () => {
    const kept = words.filter((x) => x.w !== 'um');
    for (const r of edl.removed) {
      for (const k of kept) expect(r.end <= k.start + 1e-6 || r.start >= k.end - 1e-6).toBe(true);
    }
  });

  it('leaves padding around speech', () => {
    const lastKeep = edl.segments[edl.segments.length - 1];
    expect(lastKeep.src_end).toBeGreaterThanOrEqual(5.5 + 0.079);
  });

  it('builds contiguous output times', () => {
    edl.segments.forEach((s, i) => {
      expect(s.out_end - s.out_start).toBeCloseTo(s.src_end - s.src_start, 3);
      if (i) expect(s.out_start).toBeCloseTo(edl.segments[i - 1].out_end, 3);
    });
    expect(edl.output_duration).toBeCloseTo(edl.segments[edl.segments.length - 1].out_end, 3);
  });

  it('maps kept words onto the edited timeline and drops removed ones', () => {
    const mapped = remapWords(words, edl);
    expect(mapped.map((m) => m.w)).toEqual(['If', 'you', 'call', 'back', 'fast', 'you', 'win.']);
    for (let i = 1; i < mapped.length; i++) expect(mapped[i].start).toBeGreaterThanOrEqual(mapped[i - 1].start);
    expect(mapped[0].start).toBeLessThan(0.2);
  });

  it('restoring a removal grows the output by its length', () => {
    const filler = edl.removed.findIndex((r) => r.reason === 'filler');
    const restored = edlFromRemovals(edl.source_duration, edl.removed.filter((_, i) => i !== filler), 0);
    const len = edl.removed[filler].end - edl.removed[filler].start;
    expect(restored.output_duration).toBeCloseTo(edl.output_duration + len, 2);
  });

  it('produces an ffmpeg select expression with one clause per segment', () => {
    expect(selectExpr(edl).split('+')).toHaveLength(edl.segments.length);
  });
});

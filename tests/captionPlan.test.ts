import { describe, expect, it } from 'vitest';
import { captionDriftMs, groupWords, planStates, stateKey } from '../server/pipeline/captionPlan.ts';
import type { Word } from '../server/pipeline/edl.ts';

const w = (text: string, start: number, end: number): Word => ({ w: text, start, end });
const words = [
  w('The', 0.1, 0.3), w('first', 0.3, 0.6), w('person', 0.6, 1.0), w('to', 1.0, 1.1),
  w('call', 1.1, 1.4), w('back,', 1.4, 1.8), w('wins.', 2.4, 2.9),
];

describe('groupWords', () => {
  const groups = groupWords(words, { min: 1, max: 3, pauseBreakMs: 250 });
  it('caps groups at three words and breaks on punctuation', () => {
    expect(groups.map((g) => g.words.map((x) => x.w).join(' '))).toEqual(['The first person', 'to call back,', 'wins.']);
  });
  it('breaks on long pauses', () => {
    const g = groupWords([w('one', 0, .2), w('two', 0.8, 1)], { min: 1, max: 3, pauseBreakMs: 250 });
    expect(g).toHaveLength(2);
  });
});

describe('planStates', () => {
  const groups = groupWords(words, { min: 1, max: 3, pauseBreakMs: 250 });
  const states = planStates(groups, { popMs: 80 });

  it('starts with a blank until the first word and has no gaps or overlaps', () => {
    expect(states[0]).toMatchObject({ group: -1, start: 0 });
    for (let i = 1; i < states.length; i++) expect(states[i].start).toBeCloseTo(states[i - 1].end, 6);
  });

  it('pops each word for 80 ms, then holds it highlighted', () => {
    const forFirst = states.filter((s) => s.group === 0 && s.active === 0);
    expect(forFirst[0].pop).toBe(true);
    expect(forFirst[0].end - forFirst[0].start).toBeCloseTo(0.08, 6);
    expect(forFirst[1].pop).toBe(false);
  });

  it('lights each word up when it is spoken', () => {
    expect(captionDriftMs(groups, states, 30)).toBeLessThanOrEqual(17);
  });

  it('dedupes identical frames by key', () => {
    const keys = new Set(states.map(stateKey));
    expect(keys.size).toBeLessThan(states.length);
    expect(keys.has('blank')).toBe(true);
  });
});

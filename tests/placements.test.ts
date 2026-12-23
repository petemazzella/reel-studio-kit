// Auto-placement (server/placements.ts): the edited timeline, logo lookup and the checks on Claude's picks.
import { describe, expect, it } from 'vitest';
import { checkPlacements, keptTimeline, promptProps, resolveIcons, type Template } from '../server/pipeline/placement.ts';

const words = [
  { w: 'WordPress', s: 0, e: 0.3 }, { w: 'just', s: 0.3, e: 0.6 }, { w: 'um', s: 1, e: 1.4 },
  { w: 'got', s: 2, e: 2.3 }, { w: 'hacked.', s: 2.3, e: 2.9 },
];

describe('keptTimeline', () => {
  it('drops cut words and maps output time back to source', () => {
    const tl = keptTimeline(words, { cuts: { ranges: [{ start: 0.6, end: 2 }] } }, { duration: 3.4 });
    expect(tl.words.map((w) => w.w)).toEqual(['WordPress', 'just', 'got', 'hacked.']);
    expect(tl.words[2].s).toBeCloseTo(0.6, 5); // "got" lands right after "just"
    expect(tl.toSrc(0.7)).toBeCloseTo(2.1, 5);
    expect(tl.toOut(2.1)).toBeCloseTo(0.7, 5);
    expect(tl.outDuration).toBeCloseTo(3.4 - 1.4, 5);
  });
  it('honours word-level cuts', () => {
    const tl = keptTimeline(words, { cuts: { words: [2] } }, { duration: 3.4 });
    expect(tl.words.map((w) => w.w)).not.toContain('um');
  });
});

describe('logos', () => {
  it('shortens defaults for the prompt and resolves real brands', () => {
    expect(promptProps({ a: { name: 'Claude', path: 'M0' }, list: [{ icon: { name: 'X', path: 'M' } }] })).toEqual({ a: 'icon:Claude', list: [{ icon: 'icon:X' }] });
    const r = resolveIcons({ logo: 'icon:wordpress', text: 'hi' }) as any;
    expect(r.logo.name).toBe('WordPress');
    expect(r.text).toBe('hi');
    expect(resolveIcons({ logo: 'icon:not-a-real-brand-xyz' })).toBeNull();
  });
});

describe('checkPlacements', () => {
  const T = (file: string, props: Record<string, unknown> = { text: '' }): Template => ({ file, name: file, description: '', props: { ...props, top: 0.05 } });
  const templates = [T('hook-pill.js', { text: '', accentAt: 0.3, logo: null }), T('migrate.js', { from: null, prompt: '' }), T('accent-word.js')];
  it('keeps good picks and drops bad ones with a reason', () => {
    const { kept, dropped } = checkPlacements([
      { template: 'hook-pill.js', start: 0, end: 2, props: { text: 'A *b*', logo: 'icon:wordpress', top: 0.5, junk: 1 } },
      { template: 'accent-word.js', start: 1.5, end: 4 }, // overlaps the hook
      { template: 'nope.js', start: 5, end: 7 },
      { template: 'migrate.js', start: 8, end: 12, props: { from: 'icon:not-a-real-brand-xyz' } },
      { template: 'accent-word.js', start: 13, end: 16 },
      { template: 'accent-word.js', start: 17, end: 19 }, // used already
      { template: 'migrate.js', start: 40, end: 44 }, // past the end
    ], templates, { outDuration: 30, max: 5 });
    expect(kept.map((k) => k.template.file)).toEqual(['hook-pill.js', 'accent-word.js']);
    expect(kept[0].props).toMatchObject({ text: 'A *b*' });
    expect(kept[0].props).not.toHaveProperty('top'); // layout props stay the template's
    expect(kept[0].props).not.toHaveProperty('junk');
    expect((kept[0].props.logo as any).name).toBe('WordPress');
    expect(dropped.map((d) => d.reason)).toEqual([
      'overlaps another graphic', 'not a template of this style', 'a logo was not found', 'template already used in this video', 'outside the video or under 1 s',
    ]);
  });
  it('holds a graphic up to the next one across a short gap, not a long one', () => {
    const { kept } = checkPlacements([{ template: 'hook-pill.js', start: 0, end: 2 }, { template: 'accent-word.js', start: 3, end: 6 }, { template: 'migrate.js', start: 10, end: 14 }], templates, { outDuration: 30, max: 5 });
    expect(kept.map((k) => [k.start, k.end])).toEqual([[0, 3], [3, 6], [10, 14]]);
  });

  it('stops at the limit', () => {
    const { kept } = checkPlacements([{ template: 'hook-pill.js', start: 0, end: 2 }, { template: 'accent-word.js', start: 3, end: 5 }], templates, { outDuration: 30, max: 1 });
    expect(kept).toHaveLength(1);
  });
});

import { describe, expect, it } from 'vitest';
import { extractJson, fingerprint } from '../server/text.ts';

describe('extractJson', () => {
  it('reads a bare array', () => expect(extractJson<number[]>('[1,2]')).toEqual([1, 2]));
  it('reads a fenced block with prose around it', () => {
    expect(extractJson<{ a: number }[]>('Here you go:\n```json\n[{"a":1}]\n```\nDone.')).toEqual([{ a: 1 }]);
  });
  it('throws when there is no JSON', () => expect(() => extractJson('no ideas today')).toThrow(/No JSON/));
});

describe('fingerprint', () => {
  it('ignores case and punctuation so a passed line stays passed', () => {
    expect(fingerprint('WordPress just got hacked!')).toBe(fingerprint('wordpress  just got hacked'));
  });
});

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { closeDb, getDb } from '../server/db/index.ts';
import { approvedRules, decideLesson, listLessons, proposeLesson } from '../server/lessons.ts';

const proof = [{ video: 'First video', what: 'the user picked 1.2x' }];
beforeEach(() => { getDb(':memory:'); });
afterEach(() => closeDb());

describe('lessons', () => {
  it('is only a rule once approved', () => {
    const l = proposeLesson('Speed it up', proof);
    expect(approvedRules('split-board')).toEqual([]);
    decideLesson(l.id, 'approved');
    expect(approvedRules('split-board')).toEqual(['Speed it up']);
    expect(() => decideLesson(l.id, 'rejected')).toThrow(/No lesson waiting/);
  });
  it('keeps a style lesson to its style', () => {
    decideLesson(proposeLesson('Cream paper only', proof, 'screenprint').id, 'approved');
    expect(approvedRules('screenprint')).toEqual(['Cream paper only']);
    expect(approvedRules('split-board')).toEqual([]);
    expect(approvedRules(null)).toEqual([]);
  });
  it('needs evidence and a real style', () => {
    expect(() => proposeLesson('No proof', [])).toThrow(/evidence/);
    expect(() => proposeLesson('Half proof', [{ video: 'x', what: '' }])).toThrow(/evidence/);
    expect(() => proposeLesson('Bad style', proof, 'nope')).toThrow(/Unknown style/);
  });
  it('does not suggest a rejected rule again', () => {
    decideLesson(proposeLesson('Add more sounds', proof).id, 'rejected');
    expect(() => proposeLesson('add more sounds.', proof)).toThrow(/Already rejected/);
    expect(listLessons('proposed')).toEqual([]);
  });
});

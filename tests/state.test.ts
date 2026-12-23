import { describe, expect, it } from 'vitest';
import { assertJobTransition, assertPitchTransition, canTransitionJob } from '../server/state.ts';

describe('job status machine', () => {
  it('walks the happy path', () => {
    const path = ['new', 'transcribed', 'cut', 'captioned', 'graded', 'rendered', 'qc_passed', 'in_review', 'approved', 'done'] as const;
    for (let i = 1; i < path.length; i++) expect(() => assertJobTransition(path[i - 1], path[i])).not.toThrow();
  });

  it('loops back after changes are requested or QC fails', () => {
    expect(canTransitionJob('in_review', 'changes_requested')).toBe(true);
    expect(canTransitionJob('changes_requested', 'cut')).toBe(true);
    expect(canTransitionJob('qc_failed', 'captioned')).toBe(true);
  });

  it('rejects skipping steps or approving unreviewed work', () => {
    expect(() => assertJobTransition('new', 'rendered')).toThrow(/Illegal/);
    expect(() => assertJobTransition('rendered', 'approved')).toThrow(/Illegal/);
    expect(() => assertJobTransition('done', 'error')).toThrow(/Illegal/);
  });

  it('lets any running step fail into error and re-run from an early step', () => {
    expect(canTransitionJob('captioned', 'error')).toBe(true);
    expect(canTransitionJob('error', 'cut')).toBe(true);
    expect(canTransitionJob('error', 'in_review')).toBe(false);
  });
});

describe('pitch status machine', () => {
  it('never builds before a direction is picked', () => {
    expect(() => assertPitchTransition('approved', 'building')).toThrow(/Illegal/);
    expect(() => assertPitchTransition('directions_ready', 'building')).toThrow(/Illegal/);
    expect(() => assertPitchTransition('direction_picked', 'building')).not.toThrow();
  });

  it('builds graphics and makes clips for B-roll, never the other way round', () => {
    expect(() => assertPitchTransition('direction_picked', 'building', 'graphic')).not.toThrow();
    expect(() => assertPitchTransition('direction_picked', 'clip_generating', 'broll')).not.toThrow();
    expect(() => assertPitchTransition('direction_picked', 'building', 'broll')).toThrow(/broll/);
    expect(() => assertPitchTransition('direction_picked', 'clip_generating', 'graphic')).toThrow(/graphic/);
  });

  it('lets failed directions be retried', () => {
    expect(() => assertPitchTransition('directions_generating', 'error')).not.toThrow();
    expect(() => assertPitchTransition('error', 'directions_generating')).not.toThrow();
    expect(() => assertPitchTransition('error', 'building')).toThrow(/Illegal/);
  });

  it('lets a placed idea be swapped for another take or removed', () => {
    for (const from of ['in_library', 'clip_ready', 'placed'] as const) {
      expect(() => assertPitchTransition(from, 'directions_rejected')).not.toThrow();
      expect(() => assertPitchTransition(from, 'passed')).not.toThrow();
    }
    expect(() => assertPitchTransition('in_library', 'building')).toThrow(/Illegal/);
  });
});

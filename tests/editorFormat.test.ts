import { describe, expect, it } from 'vitest';
import { checkEffectCode, editorEdit, editorProjectId, editorTranscript, effectSlug, faceInFrame, outToSrc } from '../server/pipeline/editorFormat.ts';
import type { Edl } from '../server/pipeline/edl.ts';

const edl: Edl = {
  version: 1, source_duration: 10, output_duration: 8.5,
  segments: [{ src_start: 0.2, src_end: 4, out_start: 0, out_end: 3.8 }, { src_start: 5.3, src_end: 10, out_start: 3.8, out_end: 8.5 }],
  removed: [{ start: 0, end: 0.2, reason: 'silence' }, { start: 4, end: 5.3, reason: 'filler', text: 'um' }],
};

describe('editorProjectId', () => {
  it('is a lowercase slug the editor accepts, unique per job', () => {
    const id = editorProjectId({ id: '01M5FWQ1GQG2HPN6Y5H6DSSWPH', title: 'IMG 6218 — Café take!' });
    expect(id).toBe('img-6218-cafe-take-dsswph');
    expect(id).toMatch(/^[a-z0-9-]{1,80}$/);
  });
});

describe('editorTranscript', () => {
  it('converts our words to the editor format', () => {
    expect(editorTranscript([{ w: ' Hello', start: 0.2, end: 0.5, conf: 0.9 }], 'm').words).toEqual([{ w: 'Hello', s: 0.2, e: 0.5 }]);
  });
});

describe('editorEdit', () => {
  const look = { captions: { font: 'Montserrat' }, cuts: { silence: { enabled: true, minGap: 0.4 }, punchZoom: 1.1 }, layers: [{ type: 'progress' }] };
  const edit = editorEdit(look, edl);
  it('uses the EDL removals as cut ranges', () => {
    expect(edit.cuts.ranges).toEqual([
      { start: 0, end: 0.2, auto: true, reason: 'silence' },
      { start: 4, end: 5.3, auto: true, reason: 'filler' },
    ]);
  });
  it('turns the editor silence cutting off, since the EDL already cut silences', () => {
    expect(edit.cuts.silence).toEqual({ enabled: false, minGap: 0.4 });
    expect(edit.cuts.punchZoom).toBe(1.1);
  });
  it('keeps the style look and marks its layers as style layers', () => {
    expect(edit.captions).toEqual({ font: 'Montserrat' });
    expect(edit.layers).toEqual([{ type: 'progress', fromStyle: true }]);
  });
});

describe('outToSrc', () => {
  it('maps edited-timeline times back to source seconds', () => {
    expect(outToSrc(edl, 0)).toBe(0.2);
    expect(outToSrc(edl, 3.8)).toBe(4);
    expect(outToSrc(edl, 4.8)).toBe(6.3);
  });
  it('clamps past the end', () => {
    expect(outToSrc(edl, 99)).toBe(10);
  });
});

describe('faceInFrame', () => {
  it('centres the face and scales its width when a 16:9 source is cropped to 9:16', () => {
    const f = faceInFrame([{ x: 0.48, y: 0.26, w: 0.13, h: 0.23 }, { x: 0.5, y: 0.26, w: 0.13, h: 0.23 }], 16 / 9, 9 / 16);
    expect(f).toEqual({ x: 0.5, y: 0.26, w: 0.41, h: 0.23 });
  });
  it('keeps a vertical source as is, and is null without samples', () => {
    expect(faceInFrame([{ x: 0.4, y: 0.3, w: 0.3, h: 0.2 }], 9 / 16, 9 / 16)).toEqual({ x: 0.4, y: 0.3, w: 0.3, h: 0.2 });
    expect(faceInFrame([], 16 / 9, 9 / 16)).toBeNull();
  });
});

describe('checkEffectCode', () => {
  const ok = "export const meta = { name: 'X' };\nexport default function draw(ctx, fx) { ctx.fillRect(0, 0, fx.width * fx.random(1), 10); }";
  it('accepts a self-contained effect', () => expect(checkEffectCode(ok)).toBeNull());
  it('rejects non-deterministic or networked code', () => {
    expect(checkEffectCode(ok.replace('fx.random(1)', 'Math.random()'))).toMatch(/Math.random/);
    expect(checkEffectCode(ok.replace('ctx.fillRect', 'fetch("x"); ctx.fillRect'))).toMatch(/network/);
    expect(checkEffectCode("import x from 'y';\n" + ok)).toMatch(/imports/);
    expect(checkEffectCode('function draw() {}')).toMatch(/export default/);
  });
});

describe('effectSlug', () => {
  it('makes a file-safe name', () => expect(effectSlug('Solar Wind — Label!')).toBe('solar-wind-label'));
});

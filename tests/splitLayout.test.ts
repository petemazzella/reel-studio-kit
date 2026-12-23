// The editor's split-board layout (editor/public/js: spec.layout, Engine.isSplit, computeView faceY).
import { beforeAll, describe, expect, it } from 'vitest';
// @ts-expect-error plain browser JS
import { normalize, applyLook, extractLook } from '../editor/public/js/spec.js';
// @ts-expect-error plain browser JS
import { computeView, eyeFrame, buildFaceTrack } from '../editor/public/js/render/camera.js';

let Engine: any;
beforeAll(async () => {
  // lib.js reads a meta tag at load; the engine never needs the DOM for what is tested here.
  (globalThis as any).document ??= { querySelector: () => null, createElement: () => ({ getContext: () => ({}) }) };
  ({ Engine } = await import('../editor/public/js/render/engine.js' as string));
});

function engineWith(layers: any[], layout: any = {}) {
  const e = new Engine({});
  e.configure({ spec: { layout: { mode: 'split', ...layout }, layers }, transcript: { words: [] }, analysis: {}, meta: { duration: 60 } });
  // Effects' metas normally come from loading their modules in prepare().
  for (const l of e.layers) e.modules.set(l._key, { meta: { layout: l.file.includes('split') ? 'split' : undefined } });
  e.splitRanges = null;
  return e;
}
const fx = (file: string, start: number, end: number) => ({ type: 'custom', file, start, end });

describe('split layout', () => {
  it('defaults to full, keeps upstream behaviour', () => {
    const { spec } = normalize({});
    expect(spec.layout.mode).toBe('full');
    const e = new Engine({});
    e.configure({ spec: { layers: [fx('split.js', 0, 5)] }, transcript: { words: [] }, analysis: {}, meta: { duration: 10 } });
    expect(e.isSplit(1)).toBe(false);
  });

  it('rejects unknown modes and bad ranges', () => {
    const { spec, warnings } = normalize({ layout: { mode: 'weird', ranges: [{ start: 3, end: 1, mode: 'split' }, { start: 1, end: 2, mode: 'x' }] } });
    expect(spec.layout.mode).toBe('full');
    expect(spec.layout.ranges).toEqual([]);
    expect(warnings.length).toBe(1);
  });

  it('splits while a split graphic is on screen, bridges short gaps, goes full face on long ones', () => {
    const e = engineWith([fx('split-a.js', 2, 5), fx('split-b.js', 7, 9), fx('split-c.js', 20, 24), fx('full-page.js', 30, 34)], { bridge: 3 });
    expect(e.isSplit(1)).toBe(false); // before the first graphic
    expect(e.isSplit(3)).toBe(true);
    expect(e.isSplit(6)).toBe(true); // 2 s gap: stays split
    expect(e.isSplit(12)).toBe(false); // 11 s gap: full face
    expect(e.isSplit(21)).toBe(true);
    expect(e.isSplit(31)).toBe(false); // a full-page graphic doesn't split
  });

  it('eases the card in and out at the ends of a split stretch, not at the start or end of the video', () => {
    const e = engineWith([fx('split-a.js', 0, 4), fx('split-b.js', 20, 30), fx('split-c.js', 50, 60)], { transition: 0.4 });
    expect(e.splitAmount(0)).toBe(1); // the hook is split on frame 0
    expect(e.splitAmount(2)).toBe(1);
    expect(e.splitAmount(3.8)).toBeGreaterThan(0); // growing back to full face
    expect(e.splitAmount(3.8)).toBeLessThan(1);
    expect(e.splitAmount(10)).toBe(0);
    expect(e.splitAmount(20.2)).toBeCloseTo(0.5, 5); // halfway in (eased)
    expect(e.splitAmount(25)).toBe(1);
    expect(e.splitAmount(59.9)).toBe(1); // runs to the end of the video: no exit
    const box = e.cardBox(0.5), full = e.cardBox(1);
    expect(box.y).toBeCloseTo(full.y / 2, 5);
    expect(e.cardBox(0)).toMatchObject({ x: 0, y: 0, r: 0 });
    const none = engineWith([fx('split-a.js', 5, 8)], { transition: 0 });
    expect(none.splitAmount(5.01)).toBe(1);
  });

  it('a graphic\'s captionY moves the caption in full face too (the CTA), and the split line glides', () => {
    const e = engineWith([fx('cta.js', 30, 34)], { captionY: 0.46 });
    e.modules.set(e.layers[0]._key, { meta: { props: { captionY: 0.685 } } });
    expect(e.captionYAt(e.layers, 0)).toBe(0.685);
    expect(e.captionYAt([], 0)).toBe(null);
    const y = e.spec.captions.y;
    expect(e.captionYAt([], 0.5)).toBeCloseTo(y + (0.46 - y) / 2, 5);
    expect(e.captionYAt([], 1)).toBeCloseTo(0.46, 5);
  });

  it('manual ranges override the automatic choice', () => {
    const e = engineWith([fx('split-a.js', 2, 5)], { ranges: [{ start: 3, end: 4, mode: 'full' }, { start: 10, end: 12, mode: 'split' }] });
    expect(e.isSplit(2.5)).toBe(true);
    expect(e.isSplit(3.5)).toBe(false);
    expect(e.isSplit(11)).toBe(true);
  });

  it('switching style keeps the video\'s ranges and resets the layout for styles without one', () => {
    const ranges = [{ start: 1, end: 2, mode: 'full' }];
    const split = applyLook({ layout: { mode: 'split', ranges } }, { layout: { mode: 'split', bridge: 5 }, captions: {} });
    expect(split.layout).toMatchObject({ mode: 'split', bridge: 5, ranges });
    const bold = applyLook(split, { captions: { font: 'Montserrat' } });
    expect(bold.layout).toMatchObject({ mode: 'full', ranges });
    expect(extractLook(split).layout.ranges).toBeUndefined();
  });

  it('faceY moves where the face sits in the view', () => {
    const base = { srcW: 1080, srcH: 3840, W: 900, H: 1000, face: { x: 0.5, y: 0.5, h: 0.3 }, zoom: { z: 1 } };
    const a = computeView({ ...base, frame: { fit: 'fill', track: 'face' } });
    const b = computeView({ ...base, frame: { fit: 'fill', track: 'face', faceY: 0.6 } });
    expect(b.sy).toBeLessThan(a.sy); // lower in the view = the view starts higher up the source
    expect((1920 - b.sy) / b.sh).toBeCloseTo(0.6, 2);
  });
});

describe('eyeline framing', () => {
  const dims = { srcW: 2160, srcH: 3840, W: 1080, H: 1920 };
  const land = (box: any, eyeY: number, faceW: number, medianH: number, face: any) => {
    const frame = eyeFrame({ frame: { fit: 'fill', track: 'face', scale: 1 }, eyeY, faceW, medianH, faceH: face.h, box, ...dims });
    const v = computeView({ srcW: 2160, srcH: 3840, W: box.w, H: box.h, frame, face, zoom: null });
    const k = v.dw / v.sw;
    return { eye: ((face.y - 0.225 * face.h) * 3840 - v.sy) * k / 1920 + box.y / 1920, w: (face.h * 3840 * k) / 1080 };
  };
  const full = { x: 0, y: 0, w: 1080, h: 1920 }, card = { x: 90, y: 954, w: 900, h: 996 };

  it('puts the eyes and face size on target from different filming distances', () => {
    for (const h of [0.1, 0.13]) {
      const face = { x: 0.5, y: 0.48, h };
      const a = land(full, 0.34, 0.4, h, face), b = land(card, 0.625, 0.33, h, face);
      expect(a.eye).toBeCloseTo(0.34, 2); expect(a.w).toBeCloseTo(0.4, 2);
      expect(b.eye).toBeCloseTo(0.625, 2); expect(b.w).toBeCloseTo(0.33, 2);
    }
  });

  it('pulls back when the face gets far bigger than usual', () => {
    expect(land(full, 0.34, 0.4, 0.11, { x: 0.5, y: 0.48, h: 0.25 }).w).toBeLessThan(0.65);
  });

  it('leaves framing alone when it is off', () => {
    const frame = { fit: 'fill', track: 'face', scale: 1.3 };
    expect(eyeFrame({ frame, eyeY: null, faceW: null, medianH: 0.1, box: full, ...dims })).toBe(frame);
  });

  it('recentres on the face inside the dead zone', () => {
    const faces = Array.from({ length: 40 }, (_, i) => ({ t: i / 4, x: 0.5, y: i ? 0.48 : 0.46, h: 0.1 }));
    expect(buildFaceTrack(faces, 10, { recentre: true }).at(9).y).toBeCloseTo(0.48, 2);
  });
});

// Ideas: graphic and B-roll pitches for this video from the studio
// server. Each new idea is a card with the video frame at its line and Yes / No. Yes makes one
// version, and this panel places it on the video as soon as it's drawn; Try another swaps it, Remove
// takes it off. Ideas from before that (2–3 directions waiting) still get the old pick-a-look row.
import { api, h, add, toast, fmtTime } from '../lib.js';
import { Engine } from '../render/engine.js';
import { clone } from '../spec.js';
import { openInput } from '../analyze.js';
import { loadMediabunny } from '../cdn.js';

const PREVIEW = 'idea-preview';
const withoutPreview = (spec) => { const s = clone(spec || {}); s.layers = (s.layers || []).filter((l) => l.id !== PREVIEW); return s; };
const WORKING = new Set(['approved', 'directions_generating', 'directions_rejected', 'building', 'clip_generating']);

export class IdeasPanel {
  constructor(ed) {
    this.ed = ed;
    this.el = h('div', { class: 'panel' });
    this.jobId = ed.project.studio?.jobId || null;
    this.data = null;
    this.timer = null;
    this.stills = new Map(); // direction id → { url, meta, error } once drawn
    this.drawing = new Set();
    this.fileOwner = new Map(); // effect file → direction id last drawn from it
    this.previewToken = 0;
    this.notes = new Map(); // pitch id → "none of these" note being typed
    this.thumbs = new Map(); // pitch id → frame thumbnail (data URL)
    this.placing = new Set(); // pitch ids being put on the video
    this.showPassed = false;
    this.sinkQueue = Promise.resolve();
  }

  async show() {
    if (!this.jobId) return this.draw();
    try {
      this.data = await api.get(`/api/studio/jobs/${this.jobId}/pitches`);
      this.error = null;
    } catch (e) {
      this.error = e.message;
    }
    // After asking, keep checking even if the server hasn't reported the run yet (for up to 4 min).
    const count = this.data?.pitches?.length ?? 0;
    if (this.askedAt && (count !== this.askedCount || Date.now() - this.askedAt > 240000)) this.askedAt = null;
    this.draw();
    this.drawStills();
    clearTimeout(this.timer);
    if (this.busy()) this.timer = setTimeout(() => { if (!this.ed.destroyed) this.show(); }, 4000);
    this.drawThumbs();
  }

  pitchingNow() { return !!(this.data?.pitching || this.askedAt); }
  busy() {
    return this.pitchingNow() || (this.data?.pitches || []).some((p) => p.making || WORKING.has(p.status) || (p.directions || []).some((d) => d.revising));
  }

  refresh() { if (this.el.isConnected) this.show(); }

  async suggest() {
    try {
      await api.post(`/api/studio/jobs/${this.jobId}/pitch`);
      // Undecided ideas are replaced, so the count to watch for is the decided ones that stay.
      this.askedCount = (this.data?.pitches || []).filter((p) => p.status !== 'pitched').length;
      this.askedAt = Date.now();
      toast('Asking Claude for ideas. This takes about a minute and a half.', 'info');
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  async decide(p, action) {
    try {
      await api.post(`/api/studio/pitches/${p.id}/decide`, { action });
      if (action === 'approve') toast('Making it. It goes on the video by itself in about 2 minutes.', 'info');
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  async reject(p) {
    const note = (this.notes.get(p.id) || '').trim();
    try {
      await api.post(`/api/studio/pitches/${p.id}/reject`, { note });
      this.notes.delete(p.id);
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  // Feedback on one direction: Claude changes just that one; the others stay as they are.
  async revise(d) {
    const note = (this.notes.get(d.id) || '').trim();
    if (!note) return toast('Say what to change first.', 'info');
    try {
      await api.post(`/api/studio/directions/${d.id}/revise`, { note });
      this.notes.delete(d.id);
      this.reviseOpen = null;
      toast('Revising that one. The new still shows up here in a few minutes.', 'info');
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  // Off the video: the server forgets the placement, this removes the layer (undoable like any edit).
  async takeOff(p, action) {
    try {
      const { layer } = await api.post(`/api/studio/pitches/${p.id}/${action}`);
      await this.ed.patchSpec((s) => { s.layers = (s.layers || []).filter((l) => l.id !== layer); }, action === 'another' ? 'swap idea' : 'remove idea');
      toast(action === 'another' ? 'Making a different take. It replaces this one in about 2 minutes.' : 'Removed. It won\'t be suggested again.', 'info');
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  async retry(p) {
    try { await api.post(`/api/studio/pitches/${p.id}/retry`); this.show(); } catch (e) { toast(e.message, 'error'); }
  }

  // Play the line the idea is for, with a little air either side.
  hear(p, secs) {
    const ed = this.ed;
    if (p.src_start == null) return;
    clearTimeout(this.stopTimer);
    ed.seekSrc(Math.max(0, p.src_start - 0.3));
    ed.play();
    const len = secs ?? (p.t_end ?? p.t_seconds + 2) - p.t_seconds;
    return new Promise((resolve) => { this.stopTimer = setTimeout(() => { ed.pause(); resolve(); }, (len + 0.6) * 1000); });
  }

  // The layer a direction would add: its effect, from the pitch's moment, for the direction's length.
  layerFor(p, d, id = PREVIEW) {
    const tl = this.ed.engine.timeline;
    const end = tl.toSrc(Math.min(tl.outDuration, tl.toOut(p.src_start) + (d.duration_s || 4)));
    return { type: 'custom', id, file: d.file, start: +p.src_start.toFixed(3), end: +end.toFixed(3), z: p.kind === 'broll' ? 90 : 60, props: {} };
  }

  // Watch it in the player: the direction goes on for one play of the line, then comes off again.
  // Only one preview is ever on: clicking another direction swaps it. Picking is what keeps one.
  async preview(p, d) {
    const ed = this.ed;
    const token = ++this.previewToken;
    const next = withoutPreview(ed.spec);
    next.layers.push(this.layerFor(p, d));
    await ed.setSpec(next, { save: false });
    await this.hear(p, d.duration_s);
    if (token === this.previewToken) await this.endPreview();
  }

  async endPreview() {
    const ed = this.ed;
    if ((ed.spec?.layers || []).some((l) => l.id === PREVIEW)) await ed.setSpec(withoutPreview(ed.spec), { save: false });
  }

  async pick(p, d, auto = false) {
    const ed = this.ed;
    try {
      const { layer } = await api.post(`/api/studio/directions/${d.id}/pick`, { meta: this.stills.get(d.id)?.meta || {} });
      if (layer.file.startsWith('mine/')) ed.assets.bust();
      this.previewToken++;
      clearTimeout(this.stopTimer);
      await ed.patchSpec((s) => {
        s.layers = (s.layers || []).filter((l) => l.id !== layer.id && l.id !== PREVIEW);
        s.layers.push(layer);
      }, `add ${d.title}`);
      if (!auto || this.el.isConnected) {
        ed.select?.(layer.id);
        ed.seekSrc(layer.start + Math.min(d.key_time_s || 1, (layer.end - layer.start) * 0.6));
      }
      toast(auto
        ? `Added “${d.title}” at ${fmtTime(p.t_seconds).replace(/\.\d$/, '')}.`
        : p.kind === 'broll'
          ? `“${d.title}” is on the video. Drag it on the timeline, or ask the AI to adjust it.`
          : `“${d.title}” is on the video and saved to My effects for future videos.`, 'ok', 6000);
      this.show();
    } catch (e) { toast(e.message, 'error'); }
  }

  // ---- stills ----
  // Each still is the editor's own render: the source frame at the direction's key moment, this
  // video's edit (captions included), and the direction's effect on top. Uploaded once for the Pulse.
  async drawStills() {
    for (const p of this.data?.pitches || []) {
      if (p.status !== 'directions_ready' || p.src_start == null) continue;
      for (const d of p.directions) {
        if (this.stills.has(d.id) || this.drawing.has(d.id)) continue;
        // New directions reuse the file names, so reload effect code the cache already holds.
        if (this.fileOwner.has(d.file) && this.fileOwner.get(d.file) !== d.id) this.ed.assets.bust();
        this.fileOwner.set(d.file, d.id);
        this.drawing.add(d.id);
        try {
          this.stills.set(d.id, await this.renderStill(p, d));
        } catch (e) {
          this.stills.set(d.id, { error: e.message });
        }
        this.drawing.delete(d.id);
        if (this.el.isConnected) this.draw();
      }
      // Yes made exactly one: put it on the video straight away.
      const only = p.directions.length === 1 ? p.directions[0] : null;
      if (only && this.stills.get(only.id)?.url && !this.placing.has(p.id)) {
        this.placing.add(p.id);
        await this.pick(p, only, true);
        this.placing.delete(p.id);
      }
    }
  }

  // The source frame at a moment, through one shared reader (it can't serve two requests at once).
  async frameAt(t) {
    const run = this.sinkQueue.then(async () => {
      if (!this.sink) {
        const MB = await loadMediabunny();
        const { input } = await openInput(`/files/projects/${this.ed.id}/${encodeURIComponent(this.ed.project.source)}`);
        const track = await input.getPrimaryVideoTrack();
        this.sink = new MB.CanvasSink(track, track.displayWidth >= track.displayHeight ? { width: 1920 } : { height: 1920 });
      }
      let frame = null;
      for await (const wc of this.sink.canvasesAtTimestamps([t])) frame = wc;
      return frame;
    });
    this.sinkQueue = run.catch(() => {});
    return run;
  }

  // A small 9:16 picture of the moment each idea is for, cropped from the middle like the video.
  async drawThumbs() {
    for (const p of this.data?.pitches || []) {
      if (this.thumbs.has(p.id) || p.src_start == null || p.status === 'passed') continue;
      this.thumbs.set(p.id, null);
      try {
        const frame = await this.frameAt(p.src_start + 0.4);
        if (!frame) continue;
        const src = frame.canvas, c = document.createElement('canvas');
        c.width = 144; c.height = 256;
        const sw = Math.min(src.width, (src.height * 9) / 16), sh = Math.min(src.height, (src.width * 16) / 9);
        c.getContext('2d').drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
        this.thumbs.set(p.id, c.toDataURL('image/jpeg', 0.8));
        if (this.el.isConnected) this.draw();
      } catch (e) { console.warn('Idea frame failed', e); }
    }
  }

  async renderStill(p, d) {
    const ed = this.ed;
    const eng = new Engine(ed.assets);
    const spec = clone(ed.spec);
    spec.layers = [...(spec.layers || []).filter((l) => l.id !== `idea-${p.id.slice(-6).toLowerCase()}`), this.layerFor(p, d)];
    eng.configure({ spec, transcript: ed.transcript, analysis: ed.analysis, meta: ed.project.meta, resolution: 1080 });
    await eng.prepare({ resolveGif: ed.resolveGif, resolveWeb: ed.resolveWeb });
    const err = eng.errors.get(PREVIEW);
    if (err) throw new Error(err);
    const tl = eng.timeline;
    const t = tl.toSrc(tl.toOut(p.src_start) + (d.key_time_s ?? 1));
    const frame = await this.frameAt(t);
    if (!frame) throw new Error('Could not read that frame of the video.');
    const c = document.createElement('canvas');
    c.width = eng.W; c.height = eng.H;
    eng.draw(c.getContext('2d'), t, { main: frame.canvas, mainW: frame.canvas.width, mainH: frame.canvas.height, videos: {} });
    if (eng.errors.get(PREVIEW)) throw new Error(eng.errors.get(PREVIEW));
    const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
    if (!d.still_r2_key) api.put(`/api/studio/directions/${d.id}/still`, blob, 'image/png').catch((e) => console.warn('Still upload failed', e));
    const meta = eng.modules.get(PREVIEW)?.meta || {};
    return { url: URL.createObjectURL(blob), meta: JSON.parse(JSON.stringify(meta)) };
  }

  // ---- drawing ----
  directions(p) {
    const chosen = p.directions.find((d) => d.chosen);
    if (chosen && p.status !== 'directions_ready') {
      return h('div', { class: 'dir-picked' }, h('b', {}, chosen.title), h('span', { class: 'faint' }, ` · ${chosen.prompt}`));
    }
    if (p.status !== 'directions_ready') return null;
    // One direction per row: the panel is narrow, so the still sits left and everything else stacks
    // beside it. Revise opens inside its own row.
    const input = (key, placeholder, send) => h('input', {
      class: 'input', placeholder, value: this.notes.get(key) || '',
      oninput: (e) => this.notes.set(key, e.target.value),
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); send(); } },
    });
    return h('div', { class: 'dirs' },
      p.directions.map((d, i) => {
        const s = this.stills.get(d.id);
        const revising = d.id === this.reviseOpen;
        return h('div', { class: `dir${revising ? ' on' : ''}` },
          d.revising ? h('div', { class: 'dir-still dir-wait working' }, 'Revising…')
            : s?.url ? h('img', { class: 'dir-still', src: s.url, alt: d.title, title: 'Watch it on the video', onclick: () => this.preview(p, d) })
              : h('div', { class: 'dir-still dir-wait' }, s?.error ? `Couldn't draw this one: ${s.error}` : 'Drawing…'),
          h('div', { class: 'dir-body' },
            h('div', { class: 't' }, h('span', { class: 'faint' }, `${i + 1} · `), d.title),
            h('div', { class: 'd' }, d.prompt),
            d.revise_error ? h('div', { class: 'd err' }, `Revision failed: ${d.revise_error}`) : null,
            h('div', { class: 'dir-actions' },
              h('button', { class: 'btn small primary', disabled: !s?.url || d.revising, onclick: () => this.pick(p, d) }, 'Pick this'),
              h('button', { class: 'btn small', disabled: !s?.url, title: 'Watch it on the video', onclick: () => this.preview(p, d) }, '▶ Watch'),
              h('button', { class: `btn small${revising ? ' on' : ''}`, disabled: d.revising, title: 'Change just this one', onclick: () => { this.reviseOpen = revising ? null : d.id; this.draw(); } }, 'Revise')),
            revising ? h('div', { class: 'dir-revise' },
              input(d.id, 'What should change? Enter to send', () => this.revise(d)),
              h('button', { class: 'btn small primary', onclick: () => this.revise(d) }, 'Send')) : null));
      }),
      h('div', { class: 'dir-redo' },
        h('div', { class: 'hint' }, 'None of these? Replace all of them:'),
        h('div', { class: 'dir-revise' },
          input(p.id, 'What should be different? Enter to send', () => this.reject(p)),
          h('button', { class: 'btn small', title: 'Replace these with 2–3 new directions, using your note', onclick: () => this.reject(p) }, 'Redo all'))));
  }

  thumb(p) {
    const url = this.thumbs.get(p.id);
    return url ? h('img', { class: 'idea-frame', src: url, alt: '', title: 'Play this line', onclick: () => this.hear(p) })
      : h('div', { class: 'idea-frame' });
  }

  when(p) {
    return h('button', { class: 'chip', title: 'Play this line', onclick: () => this.hear(p) }, `▶ ${fmtTime(p.t_seconds).replace(/\.\d$/, '')}`);
  }

  // A new idea: the frame, the line, the idea in one line, Yes / No.
  card(p) {
    return h('div', { class: 'idea idea-new' },
      this.thumb(p),
      h('div', { class: 'idea-body' },
        h('div', { class: 'idea-top' }, this.when(p), h('span', { class: 'tag' }, p.kind === 'broll' ? 'B-roll' : 'Graphic')),
        h('div', { class: 'quote' }, `“${p.exact_line}”`),
        h('div', { class: 't' }, p.idea),
        h('div', { class: 'row' },
          h('button', { class: 'btn small primary', onclick: () => this.decide(p, 'approve') }, 'Yes'),
          h('button', { class: 'btn small ghost', onclick: () => this.decide(p, 'pass') }, 'No'))));
  }

  // Being made, on the video, or failed: one compact row each.
  row(p) {
    const chosen = p.directions.find((d) => d.chosen) || p.directions[0];
    const placed = ['in_library', 'clip_ready', 'placed'].includes(p.status);
    const failed = p.status === 'error';
    return h('div', { class: 'idea idea-row' },
      this.thumb(p),
      h('div', { class: 'idea-body' },
        h('div', { class: 'idea-top' }, this.when(p), h('span', { class: 'tag' }, p.kind === 'broll' ? 'B-roll' : 'Graphic')),
        h('div', { class: 't' }, placed && chosen ? chosen.title : p.idea),
        failed ? h('div', { class: 'idea-error' }, p.directions_error || 'Making it failed.')
          : placed ? null : h('div', { class: 'working' }, 'Making it… about 2 minutes'),
        h('div', { class: 'row' },
          placed ? h('button', { class: 'btn small', onclick: () => this.takeOff(p, 'another') }, 'Try another') : null,
          placed ? h('button', { class: 'btn small ghost', onclick: () => this.takeOff(p, 'remove') }, 'Remove') : null,
          failed ? h('button', { class: 'btn small', onclick: () => this.retry(p) }, 'Try again') : null,
          failed ? h('button', { class: 'btn small ghost', onclick: () => this.decide(p, 'pass') }, 'No') : null)));
  }

  // Ideas from before Yes-places-one: 2–3 directions waiting for a pick.
  legacy(p) {
    return h('div', { class: 'idea' },
      h('div', { class: 'idea-top' }, this.when(p), h('span', { class: 'tag' }, p.kind === 'broll' ? 'B-roll' : 'Graphic'), h('div', { class: 'spacer' }), h('span', { class: 'faint' }, 'Pick a look')),
      h('div', { class: 't' }, p.idea),
      this.directions(p));
  }

  draw() {
    // Keep a half-typed note when the panel redraws.
    const focused = document.activeElement?.closest?.('.panel') === this.el ? document.activeElement : null;
    if (focused?.tagName === 'INPUT') return;
    this.el.innerHTML = '';
    if (!this.jobId) {
      this.el.append(h('div', { class: 'hint' }, 'Ideas come from the studio. Drop the video on the Reel Room home screen and it opens here with them.'));
      return;
    }
    if (this.error) {
      this.el.append(h('div', { class: 'hint' }, this.error));
      return;
    }
    const d = this.data;
    if (!d) return;
    const pitches = d.pitches || [];
    const picking = (p) => p.status === 'directions_ready' && p.directions.length > 1;
    const fresh = pitches.filter((p) => p.status === 'pitched');
    const older = pitches.filter(picking);
    const rest = pitches.filter((p) => !['pitched', 'passed'].includes(p.status) && !picking(p));
    const passed = pitches.filter((p) => p.status === 'passed');
    const pitching = this.pitchingNow();
    const section = (title, list, draw) => list.length ? [h('div', { class: 'fx-cat' }, title), h('div', { class: 'ideas' }, list.map(draw))] : [];
    add(this.el,
      h('div', { class: 'row', style: { marginBottom: '6px' } },
        h('b', {}, 'Ideas'),
        h('div', { class: 'spacer' }),
        d.can_pitch ? h('button', { class: 'btn small', disabled: pitching, onclick: () => this.suggest() }, pitching ? 'Thinking…' : pitches.length ? 'More ideas' : 'Suggest ideas') : null),
      h('div', { class: 'hint', style: { marginBottom: '8px' } }, 'Yes puts it on the video at that line. No hides it for good.'),
      d.error && !pitching ? h('div', { class: 'idea-error' }, `Last try failed: ${d.error}`) : null,
      pitching ? h('div', { class: 'hint working' }, 'Claude is reading the transcript. About a minute and a half.') : null,
      !pitching && !fresh.length && !rest.length && !older.length
        ? h('div', { class: 'hint' }, d.can_pitch ? 'No new ideas. Press More ideas for another round.' : 'Ideas can be suggested once the video has been cut.') : null,
      section(`New · ${fresh.length}`, fresh, (p) => this.card(p)),
      section('Pick a look', older, (p) => this.legacy(p)),
      section('On the video', rest, (p) => this.row(p)),
      passed.length ? h('button', { class: 'btn small ghost', style: { marginTop: '10px' }, onclick: () => { this.showPassed = !this.showPassed; this.draw(); } }, `${this.showPassed ? 'Hide' : 'Show'} ${passed.length} passed`) : null,
      this.showPassed ? h('div', { class: 'ideas', style: { marginTop: '8px' } }, passed.map((p) => h('div', { class: 'idea idea-row dim' },
        h('div', { class: 'idea-body' }, h('div', { class: 'idea-top' }, this.when(p)), h('div', { class: 't' }, p.idea),
          h('div', { class: 'row' }, h('button', { class: 'btn small ghost', onclick: () => this.decide(p, 'undo') }, 'Undo')))))) : null);
  }
}

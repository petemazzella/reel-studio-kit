// Effects: yours on top, Reel Room's built-ins folded under "More effects". One line each; a
// built-in's presets show when it's opened. Add one at the playhead, or ask the AI to place it.
// (Fork: the "Made for this video" list is gone; Ideas covers those.)
import { api, h, add, toast } from '../lib.js';
import { deleteMyEffect } from './my-effects.js';

const ORDER = ['Person', 'Text', 'Explainer', 'UI', 'Brand', 'Transition', 'Look', 'Overlay', 'Particles'];

export class EffectsPanel {
  constructor(ed) {
    this.ed = ed;
    this.el = h('div', { class: 'panel' });
    this.list = null;
    this.mine = [];
    this.filter = '';
    this.open = null; // built-in effect showing its presets
    this.more = false; // built-ins unfolded
  }

  async show() {
    if (!this.list) this.list = (await api.get('/api/effects')).filter((e) => !e.error);
    this.mine = await api.get('/api/my-effects').catch(() => []);
    this.draw();
  }

  refresh() { if (this.el.isConnected) this.show(); }

  add(e, presetName) {
    const ed = this.ed;
    const tl = ed.engine.timeline;
    const start = ed.currentSrc();
    const end = tl.toSrc(Math.min(tl.outDuration, tl.toOut(start) + (e.duration || 3)));
    const props = presetName ? { ...(e.presets?.[presetName] || {}) } : {};
    let key;
    ed.patchSpec((s) => {
      s.layers ||= [];
      key = `fx-${e.file.split('/').pop().replace('.js', '')}-${Math.random().toString(36).slice(2, 5)}`;
      s.layers.push({ type: 'custom', id: key, file: e.file, start: +start.toFixed(2), end: +Math.max(start + 0.5, end).toFixed(2), props });
    }, `add ${e.name}`).then(() => { ed.select(key); toast(`Added ${e.name}. Drag it on the timeline or ask the AI to adjust it.`, 'ok'); });
  }

  ask(e) {
    const ed = this.ed;
    ed.chatPanel.input.value = `Use the "${e.name}" effect (${e.file}) where it fits this video best. Adapt its props (text, colours, position, timing) to what I'm saying.`;
    ed.chatPanel.onInput();
    ed.showTab('ai');
    ed.chatPanel.input.focus();
  }

  item(e, { mine = false } = {}) {
    const presets = Object.keys(e.presets || {});
    const open = this.open === e.file;
    const line = String(e.description || '').split(/(?<=\.)\s/)[0];
    return h('div', { class: 'fx-item' },
      h('div', { class: 't' }, e.name, (e.needs || []).includes('person') ? h('span', { class: 'faint', title: 'Uses AI person cut-out' }, ' ✂︎') : null),
      line ? h('div', { class: 'd fx-line', title: e.description }, line) : null,
      open && presets.length ? h('div', { class: 'chips' }, presets.map((p) => h('button', { class: 'chip', onclick: () => this.add(e, p) }, p))) : null,
      h('div', { class: 'row' },
        presets.length ? h('button', { class: 'btn small ghost', onclick: () => { this.open = open ? null : e.file; this.draw(); } }, open ? 'Hide looks' : `${presets.length} looks`) : null,
        h('button', { class: 'btn small', onclick: () => this.add(e) }, 'Add here'),
        h('button', { class: 'btn small ghost', onclick: () => this.ask(e) }, 'Ask AI'),
        mine ? h('button', { class: 'icon-btn', title: 'Delete from my effects', onclick: async () => { if (await deleteMyEffect(e)) this.show(); } }, '✕') : null));
  }

  draw() {
    const q = this.filter.toLowerCase();
    const match = (e) => !q || `${e.name} ${e.description} ${e.category}`.toLowerCase().includes(q);
    const groups = new Map();
    for (const e of this.list.filter(match)) {
      const c = e.category || 'Other';
      if (!groups.has(c)) groups.set(c, []);
      groups.get(c).push(e);
    }
    const cats = [...groups.keys()].sort((a, b) => (ORDER.indexOf(a) + 99) % 99 - (ORDER.indexOf(b) + 99) % 99);
    const search = h('input', { class: 'input', placeholder: `Search ${this.list.length + this.mine.length} effects…`, value: this.filter, oninput: (ev) => { this.filter = ev.target.value; this.draw(); search.focus(); } });

    this.el.innerHTML = '';
    const searching = !!q;
    const builtins = cats.reduce((n, c) => n + groups.get(c).length, 0);
    add(this.el,
      search,
      h('div', { class: 'fx-cat' }, 'My effects'),
      this.mine.filter(match).length
        ? h('div', { class: 'fx-grid' }, this.mine.filter(match).map((e) => this.item(e, { mine: true })))
        : h('p', { class: 'hint' }, q ? 'None of yours match.' : 'Effects you keep show up here and in every video.'),
      builtins && !searching ? h('button', { class: 'btn small ghost fx-more', onclick: () => { this.more = !this.more; this.draw(); } },
        this.more ? 'Hide more effects' : `More effects · ${builtins}`) : null,
      this.more || searching ? cats.map((c) => [
        h('div', { class: 'fx-cat' }, c),
        h('div', { class: 'fx-grid' }, groups.get(c).map((e) => this.item(e))),
      ]) : null);
  }
}

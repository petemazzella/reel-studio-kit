// Home: drop a video, reopen projects, manage styles and the shared asset library.
import { api, h, add, toast, confirmBox, prompt, modal, fmtTime } from './lib.js';
import { aiPill, setupCard, openSettings } from './ui/settings.js';
import { deleteMyEffect } from './ui/my-effects.js';

const VIDEO_TYPES = '.mp4,.mov,.m4v,.webm,.mkv,video/*';

export async function createProject(file, onProgress) {
  const { id } = await api.post('/api/projects', { filename: file.name });
  await api.upload(`/api/projects/${id}/source`, file, onProgress);
  return id;
}

// Studio upload: the recording goes to the studio's inbox, which cuts it, captions
// it in the video's style and pitches ideas. It lands under "Your videos" once the first cut is ready.
const STATUS = { new: 'Queued', transcribed: 'Transcribed', cut: 'Cut', captioned: 'Captioned', graded: 'Graded', rendered: 'Rendered', qc_failed: 'Needs a fix', error: 'Error' };

async function studioState() {
  try {
    const [brands, packs, jobs] = await Promise.all([api.get('/api/studio/brands'), api.get('/api/studio/styles'), api.get('/api/studio/jobs')]);
    return { brands, packs, jobs };
  } catch { return null; }
}

function remembered(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem(key, value); } catch { /* private window */ }
}

// Jobs the studio is still working on: not yet in the editor, from the last two days.
function processingJobs(jobs, projects) {
  const inEditor = new Set(projects.map((p) => p.studio?.jobId).filter(Boolean));
  const since = Date.now() - 2 * 24 * 3600 * 1000;
  return jobs.filter((j) => !inEditor.has(j.id) && j.status !== 'done' && Date.parse(j.created_at) > since);
}

export async function renderHome(root, state) {
  const page = h('div');
  root.append(page);
  let timer = null;

  async function draw() {
    clearTimeout(timer);
    const [projects, styles, library, mine, studio] = await Promise.all([api.get('/api/projects'), api.get('/api/styles'), api.get('/api/library'), api.get('/api/my-effects').catch(() => []), studioState()]);
    page.innerHTML = '';

    const fileInput = h('input', { type: 'file', accept: VIDEO_TYPES, style: { display: 'none' }, onchange: () => fileInput.files[0] && upload(fileInput.files[0]) });
    const bar = h('div', { class: 'progress', style: { display: 'none', marginTop: '16px' } }, h('div'));
    const dropText = h('p', {}, studio
      ? 'The studio cuts it, captions it in the style below and pitches ideas. It shows up here when the first cut is ready.'
      : 'MP4 or MOV straight from your phone or camera. It never leaves your computer.');
    const drop = h('div', { class: 'drop', onclick: () => fileInput.click() },
      h('h1', {}, studio ? 'Drop a recording' : 'Drop a video to start editing'),
      dropText, bar, fileInput);

    // Brand and style for studio uploads. With the studio off, the drop opens a plain editor project.
    let direct = !studio;
    const brandSel = studio ? h('select', { class: 'input', id: 'studio-brand', onchange: () => remember('studio.brand', brandSel.value) },
      studio.brands.map((b) => h('option', { value: b.slug }, b.name))) : null;
    const styleSel = studio ? h('select', { class: 'input', id: 'studio-style' },
      h('option', { value: '' }, 'Brand default'), studio.packs.map((p) => h('option', { value: p.slug }, p.name))) : null;
    if (brandSel) brandSel.value = remembered('studio.brand', studio.brands[0]?.slug);
    const options = studio ? h('div', { class: 'studio-opts' },
      h('div', { class: 'field' }, h('label', { for: 'studio-brand' }, 'Brand'), brandSel),
      h('div', { class: 'field' }, h('label', { for: 'studio-style' }, 'Style'), styleSel),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => { direct = true; fileInput.click(); } }, 'Edit without the studio')) : null;

    const processing = studio ? processingJobs(studio.jobs, projects) : [];
    const procSection = processing.length ? h('div', {},
      h('div', { class: 'section-head' }, h('h2', {}, 'In the studio'), h('span', { class: 'muted' }, processing.length)),
      h('div', { class: 'proc-list' }, processing.map((j) => h('div', { class: 'proc-row' },
        h('div', { class: 'name' }, j.title),
        h('div', { class: 'muted' }, [j.brand_name, j.style ? studio.packs.find((p) => p.slug === j.style)?.name ?? j.style : 'Brand captions'].join(' · ')),
        h('span', { class: `pill ${['error', 'qc_failed'].includes(j.status) ? 'bad' : ''}` }, STATUS[j.status] ?? j.status.replace(/_/g, ' ')))))) : null;
    if (processing.length) timer = setTimeout(draw, 5000);
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) upload(f); });

    async function upload(file) {
      const toStudio = !direct;
      direct = !studio; // "Edit without the studio" applies to one file
      bar.style.display = '';
      if (toStudio) {
        dropText.textContent = `Sending ${file.name} to the studio…`;
        const q = new URLSearchParams({ brand: brandSel.value, name: file.name, ...(styleSel.value ? { style: styleSel.value } : {}) });
        try {
          await api.upload(`/api/studio/upload?${q}`, file, (p) => { bar.firstChild.style.width = `${Math.round(p * 100)}%`; });
          toast(`Sent. ${file.name} shows under "In the studio" in a few seconds.`);
          setTimeout(draw, 3000);
        } catch (e) {
          let msg = e.message;
          try { msg = JSON.parse(msg).error ?? msg; } catch { /* plain text */ }
          toast(msg, 'error', 6000);
          bar.style.display = 'none';
          dropText.textContent = 'Something went wrong. Try again.';
        }
        return;
      }
      dropText.textContent = `Copying ${file.name} into Reel Room…`;
      try {
        const id = await createProject(file, (p) => { bar.firstChild.style.width = `${Math.round(p * 100)}%`; });
        location.hash = `#/p/${id}`;
      } catch (e) { toast(e.message, 'error', 6000); dropText.textContent = 'Something went wrong. Try again.'; }
    }

    add(page,
      h('div', { class: 'topbar' },
        h('a', { class: 'brand', href: '#/' }, h('span', { class: 'brand-mark' }, '▶'), 'Reel Room'),
        h('div', { class: 'spacer' }),
        aiPill(state, draw),
        h('button', { class: 'btn ghost', onclick: () => openSettings(state, draw) }, 'Settings')),
      h('div', { class: 'home' },
        options,
        drop,
        procSection,
        !state.info?.provider ? setupCard(state, draw) : null,
        projects.length ? h('div', { class: 'section-head' }, h('h2', {}, 'Your videos'), h('span', { class: 'muted' }, projects.length)) : null,
        projects.length ? h('div', { class: 'grid' }, projects.map((p) => projectCard(p, draw))) : null,
        stylesSection(styles, draw),
        myEffectsSection(mine, draw),
        librarySection(library, draw)));
  }

  await draw();
  return { destroy() { clearTimeout(timer); } };
}

function projectCard(p, refresh) {
  const thumb = h('div', { class: 'thumb', style: p.hasThumb ? { backgroundImage: `url("/files/projects/${p.id}/thumb.jpg?v=${p.updated}")` } : {} }, p.hasThumb ? '' : '🎬');
  const menu = h('button', { class: 'icon-btn menu', title: 'More', onclick: (e) => {
    e.stopPropagation();
    modal({ title: p.name, body: h('div', { style: { display: 'grid', gap: '8px' } },
      h('button', { class: 'btn', onclick: async () => { const n = await prompt('Rename video', p.name); if (n) { await api.patch(`/api/projects/${p.id}`, { name: n }); document.querySelector('.modal-wrap')?.remove(); refresh(); } } }, 'Rename'),
      h('button', { class: 'btn', onclick: () => api.post(`/api/projects/${p.id}/reveal`) }, 'Show in folder'),
      h('button', { class: 'btn danger', onclick: async () => {
        if (await confirmBox('Delete this video?', `"${p.name}" and its exports will be removed from Reel Room. Your original file elsewhere is not touched.`, 'Delete')) {
          await api.del(`/api/projects/${p.id}`);
          document.querySelector('.modal-wrap')?.remove();
          refresh();
        }
      } }, 'Delete')) });
  } }, '⋯');
  return h('div', { class: 'card', onclick: () => { location.hash = `#/p/${p.id}`; } },
    thumb, menu,
    h('div', { class: 'meta' },
      h('div', { class: 'name' }, p.name),
      h('div', { class: 'sub' }, [p.meta?.duration ? fmtTime(p.meta.duration).replace(/\.\d$/, '') : null, p.styleName, new Date(p.updated).toLocaleDateString()].filter(Boolean).join(' · '))));
}

function stylesSection(styles, refresh) {
  const importInput = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, onchange: async () => {
    const f = importInput.files[0];
    if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (!s.name || !s.look) throw new Error('That file isn\'t a Reel Room style.');
      const hasCode = s.effects && Object.keys(s.effects).length;
      if (hasCode && !(await confirmBox('This style contains code', `It includes ${Object.keys(s.effects).length} custom effect${Object.keys(s.effects).length === 1 ? '' : 's'} (JavaScript: ${Object.keys(s.effects).join(', ')}) that run inside Reel Room while you preview and export. Reel Room stops that code from sending anything to the internet, but it can still see and change the video you use it on. Only import styles from people you trust.`, 'Import anyway'))) return;
      const id = `${(s.name || 'style').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Math.random().toString(36).slice(2, 6)}`;
      await api.put(`/api/styles/${id}`, s);
      toast(`Imported "${s.name}".`, 'ok');
      refresh();
    } catch (e) { toast(e.message, 'error'); }
  } });
  return h('div', {},
    h('div', { class: 'section-head' }, h('h2', {}, 'Styles'), h('span', { class: 'muted' }, 'Starting points. Every one can be changed, and you can save your own from the editor.'),
      h('div', { class: 'spacer' }), h('button', { class: 'btn small', onclick: () => importInput.click() }, 'Import style'), importInput),
    h('div', { class: 'grid' }, styles.map((s) => h('div', { class: 'card style-card' },
      h('div', { class: 'em' }, s.emoji || '🎨'),
      h('div', { class: 'name' }, s.name, s.builtin ? '' : h('span', { class: 'faint' }, ' · yours')),
      h('div', { class: 'sub' }, s.description || ''),
      h('div', { class: 'row', style: { marginTop: '6px' } },
        h('button', { class: 'btn small', onclick: () => downloadStyle(s) }, 'Export'),
        !s.builtin ? h('button', { class: 'btn small danger', onclick: async () => {
          if (await confirmBox('Delete style?', `"${s.name}" will be removed.`, 'Delete')) { await api.del(`/api/styles/${s.id}`); refresh(); }
        } }, 'Delete') : null)))));
}

export function downloadStyle(s) {
  const { id, builtin, updated, ...clean } = s;
  const blob = new Blob([JSON.stringify(clean, null, 2)], { type: 'application/json' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `${(s.name || 'style').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.reelroom-style.json` });
  document.body.append(a); a.click(); a.remove();
}

function myEffectsSection(list, refresh) {
  return h('div', {},
    h('div', { class: 'section-head' }, h('h2', {}, 'My effects'), h('span', { class: 'muted' }, 'Effects you kept from your edits. The AI reaches for these first.')),
    list.length
      ? h('div', { class: 'grid' }, list.map((e) => h('div', { class: 'card style-card' },
        h('div', { class: 'name' }, `✨ ${e.name}`),
        h('div', { class: 'sub' }, e.description || (e.savedFrom ? `From "${e.savedFrom}"` : '')),
        h('div', { class: 'row', style: { marginTop: '6px' } }, h('button', { class: 'btn small danger', onclick: async () => { if (await deleteMyEffect(e)) refresh(); } }, 'Delete')))))
      : h('div', { class: 'hint' }, 'None yet. In any video, ask the AI for an effect that doesn\'t exist ("a neon ring around me that pulses"), then press "Save to my effects" under its reply.'));
}

function librarySection(files, refresh) {
  const input = h('input', { type: 'file', multiple: true, style: { display: 'none' }, onchange: async () => {
    for (const f of input.files) {
      const folder = /^audio\//.test(f.type) ? 'music' : /^video\//.test(f.type) ? 'clips' : 'images';
      await api.upload(`/api/library/${folder}/${encodeURIComponent(f.name)}`, f).catch((e) => toast(e.message, 'error'));
    }
    toast('Added to your library.', 'ok');
    refresh();
  } });
  return h('div', {},
    h('div', { class: 'section-head' }, h('h2', {}, 'Library'),
      h('span', { class: 'muted' }, 'Logos, music, sounds and clips every video can use. The AI sees what\'s here.'),
      h('div', { class: 'spacer' }),
      h('button', { class: 'btn small', onclick: () => input.click() }, 'Add files'), input,
      h('button', { class: 'btn small ghost', onclick: () => api.post('/api/library/reveal') }, 'Open folder')),
    files.length ? h('div', { class: 'hint' }, files.map((f) => f.path).join(' · ')) : h('div', { class: 'hint' }, 'Empty for now.'));
}

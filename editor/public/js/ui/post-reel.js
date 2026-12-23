// "Post as trial reel" : posts one exported video to the user's own Instagram as a
// trial reel, after they see the exact video and caption here and click Post. The studio API does the
// upload and publish; this dialog only asks, then shows progress and the link.
import { api, h, modal, toast } from '../lib.js';

// Adds the button (or "already posted" link) for one exported file into `slot`.
export async function postButton(ed, file, caption = '') {
  const slot = h('span');
  const show = (post) => {
    slot.innerHTML = '';
    if (post && post.status === 'published') slot.append(h('a', { class: 'btn', href: post.permalink || '#', target: '_blank', rel: 'noopener' }, 'Posted ✓ open on Instagram'));
    else if (post && (post.status === 'uploading' || post.status === 'publishing')) slot.append(h('span', { class: 'hint' }, 'Posting…'));
    else slot.append(h('button', { class: 'btn', onclick: () => openPostReel(ed, file, caption, show) }, '📤 Post as trial reel'));
  };
  show(null);
  api.get(`/api/studio/instagram/post-for?project=${encodeURIComponent(ed.id)}&file=${encodeURIComponent(file)}`).then((r) => show(r.post)).catch(() => {});
  return slot;
}

export function openPostReel(ed, file, caption = '', onPosted) {
  const status = h('div', { class: 'hint' }, 'Checking the Instagram connection…');
  const text = h('textarea', { class: 'input', rows: 5, maxlength: 2200, placeholder: 'Caption (hashtags go here too)' }, caption);
  const count = h('div', { class: 'hint' });
  const updateCount = () => { count.textContent = `${text.value.length} / 2,200`; };
  text.addEventListener('input', updateCount); updateCount();
  let account = null;
  let busy = false;
  let done = false;

  const m = modal({
    title: '📤 Post as trial reel',
    body: h('div', {},
      h('video', { src: `/files/projects/${ed.id}/${file}`, controls: true, style: { width: '100%', maxHeight: '340px', borderRadius: '10px', background: '#000' } }),
      h('p', { class: 'hint' }, `File: ${file.slice(8)}`),
      h('div', { class: 'field' }, h('label', {}, 'Caption'), text, count),
      h('p', { class: 'muted' }, 'Goes up as a trial reel: only people who don\'t follow you see it. Nothing reaches your followers until you share it from the Instagram app.'),
      status),
    actions: [
      { label: 'Cancel', onClick: (close) => { if (!busy) close(); } },
      { label: 'Post trial reel', primary: true, onClick: () => post() },
    ],
  });
  const postBtn = m.el.querySelector('.modal-actions .btn.primary');
  postBtn.disabled = true;

  api.get('/api/studio/instagram/status').then((s) => {
    account = s;
    postBtn.textContent = `Post to @${s.username}`;
    postBtn.disabled = false;
    status.textContent = `Connected to @${s.username}. API posts in the last 24 h: ${s.used24h} of ${s.limit24h}.`;
  }).catch((e) => { status.textContent = `Can't post right now: ${e.message}`; });

  async function post() {
    if (busy || !account || done) return;
    busy = true;
    postBtn.disabled = true;
    text.disabled = true;
    status.textContent = 'Uploading…';
    try {
      let { post: p } = await api.post('/api/studio/instagram/posts', { project: ed.id, file, caption: text.value, jobId: ed.project.studio?.jobId || null, confirm: true });
      while (p.status === 'uploading' || (p.status === 'publishing' && !p.error)) {
        status.textContent = p.status === 'uploading' ? (p.container_id ? 'Instagram is processing the video…' : 'Uploading…') : 'Publishing…';
        await new Promise((r) => setTimeout(r, 3000));
        ({ post: p } = await api.get(`/api/studio/instagram/posts/${p.id}`));
      }
      if (p.status === 'published') {
        status.innerHTML = '';
        status.append('Posted as a trial reel. ', p.permalink ? h('a', { href: p.permalink, target: '_blank', rel: 'noopener' }, 'Open it on Instagram') : 'The link will show up in a minute.');
        toast('Trial reel posted.', 'ok');
        onPosted?.(p);
        done = true;
        postBtn.textContent = 'Close';
        postBtn.addEventListener('click', () => m.close());
        postBtn.disabled = false;
      } else {
        // A publish error may still have posted: say so instead of offering a retry.
        status.textContent = p.status === 'publishing'
          ? `Instagram returned an error after the publish step, so it may have posted anyway. Check @${account.username} before trying again. (${p.error})`
          : `Not posted: ${p.error}`;
        onPosted?.(p.status === 'failed' ? null : p);
      }
    } catch (e) {
      status.textContent = `Not posted: ${e.message}`;
      postBtn.disabled = false;
      text.disabled = false;
    } finally {
      busy = false;
    }
  }
  return m;
}

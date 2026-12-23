// Posts a video the user approved to their own Instagram as a trial reel. Setup: docs/instagram-setup.md.
// The Meta app uses Unified login, so the token is a system-user token (INSTAGRAM_ACCESS_TOKEN in .env):
// calls go to graph.facebook.com and the account is addressed by its Instagram ID.
// Trial reels use MANUAL graduation: only non-followers see one until it is shared from the app.
// Instagram downloads the video from a short-lived private R2 link. Meta also has a direct upload
// (upload_type=resumable), but its docs don't list trial_params there, so a video sent that way could
// go out as a normal reel. Don't switch to it without testing that.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { getDb, newId, now } from './db/index.ts';
import { getPostingStorage } from './storage.ts';

const BASE = 'https://graph.facebook.com/v23.0';
const db = () => getDb();

export interface PostRow {
  id: string; job_id: string | null; file: string; file_sha: string; caption: string; trial: string | null;
  status: 'uploading' | 'publishing' | 'published' | 'failed';
  container_id: string | null; media_id: string | null; permalink: string | null; error: string | null;
  created_at: string; updated_at: string;
}

function account() {
  const { INSTAGRAM_USER_ID: userId, INSTAGRAM_USERNAME: username } = process.env;
  if (!userId || !username) throw new Error('Instagram is not set up yet. Run npm run instagram -- connect (see docs/instagram-setup.md).');
  return { userId, username: username.replace(/^@/, '') };
}

async function call(path: string, params: Record<string, string> = {}, method: 'GET' | 'POST' = 'GET'): Promise<any> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) throw new Error('INSTAGRAM_ACCESS_TOKEN is not in .env. See docs/instagram-setup.md, then restart the studio.');
  const q = new URLSearchParams(params);
  const res = await fetch(`${BASE}/${path}${method === 'GET' && q.size ? `?${q}` : ''}`, {
    method, headers: { Authorization: `Bearer ${token}` }, body: method === 'GET' ? undefined : q,
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok || body.error) throw new Error(`Instagram said: ${body.error?.error_user_msg || body.error?.message || res.status}`);
  return body;
}

// The Instagram accounts this token can reach (used once, by `npm run instagram -- connect`).
export async function reachableAccounts() {
  const r = await call('me/assigned_instagram_accounts', { fields: 'id,username' });
  return (r.data ?? []) as { id: string; username: string }[];
}

// Connected account and how many of the 100 daily API posts are used. Also proves the token works.
export async function instagramStatus() {
  const { userId, username } = account();
  const me = await call(userId, { fields: 'username,media_count' });
  if (me.username !== username) throw new Error(`The token reaches @${me.username}, not @${username}. Nothing will be posted.`);
  const lim = await call(`${userId}/content_publishing_limit`, { fields: 'quota_usage,config' });
  return { username: me.username as string, posts: me.media_count as number, used24h: lim.data?.[0]?.quota_usage ?? 0, limit24h: lim.data?.[0]?.config?.quota_total ?? 100 };
}

// Instagram's reel rules, checked before anything is uploaded.
export function checkVideo(file: string) {
  const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8' }));
  const v = p.streams.find((s: any) => s.codec_type === 'video'), a = p.streams.find((s: any) => s.codec_type === 'audio');
  const [n, d] = String(v?.r_frame_rate ?? '0/1').split('/').map(Number), fps = n / d, dur = +p.format.duration, size = statSync(file).size;
  const bad = [
    !['h264', 'hevc'].includes(v?.codec_name) && 'video is not H.264 or HEVC', a && a.codec_name !== 'aac' && 'audio is not AAC',
    (fps < 23 || fps > 60) && 'frame rate is outside 23-60', (dur < 3 || dur > 900) && 'length is outside 3 s to 15 min',
    size > 300e6 && 'file is over 300 MB', +p.format.bit_rate > 25e6 && 'bitrate is over 25 Mbps',
  ].filter(Boolean);
  if (bad.length) throw new Error(`Instagram won't take this file: ${bad.join(', ')}.`);
  return { width: v.width as number, height: v.height as number, duration_s: dur, mb: size / 1e6 };
}

function sha256(file: string) {
  return new Promise<string>((resolve, reject) => {
    const h = createHash('sha256');
    createReadStream(file).on('data', (c) => h.update(c)).on('end', () => resolve(h.digest('hex'))).on('error', reject);
  });
}

export function getPost(id: string) {
  return db().prepare('SELECT * FROM posts WHERE id = ?').get(id) as PostRow | undefined;
}

// The newest post of this exact file, so the editor can show "already posted" instead of the button.
export async function postForFile(file: string) {
  if (!existsSync(file)) return null;
  return (db().prepare('SELECT * FROM posts WHERE file_sha = ? ORDER BY created_at DESC LIMIT 1').get(await sha256(file)) as PostRow | undefined) ?? null;
}

// Checks everything, writes the posts row and returns it; the upload and publish run in the background
// (poll getPost). The same video is never sent twice: a failure after publish was called may still have posted.
export async function postTrialReel(input: { file: string; caption: string; jobId?: string | null }) {
  const caption = input.caption.trim();
  if (!existsSync(input.file)) throw new Error('That video file is gone. Export it again.');
  if (caption.length > 2200) throw new Error('The caption is over 2,200 characters.');
  checkVideo(input.file);
  const sha = await sha256(input.file);
  const dup = db().prepare("SELECT status, permalink FROM posts WHERE file_sha = ? AND status IN ('uploading', 'publishing', 'published')").get(sha) as Pick<PostRow, 'status' | 'permalink'> | undefined;
  if (dup) throw new Error(dup.status === 'uploading' ? 'This video is already being posted.' : `This exact video was already sent${dup.permalink ? ` (${dup.permalink})` : ''}. Check Instagram before trying again.`);
  const storage = getPostingStorage();
  const { userId, username } = account();
  await instagramStatus(); // right account, token alive, before anything leaves this computer

  const id = newId();
  db().prepare("INSERT INTO posts (id, job_id, file, file_sha, caption, trial, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'MANUAL', 'uploading', ?, ?)")
    .run(id, input.jobId ?? null, input.file, sha, caption, now(), now());
  const set = (f: Partial<PostRow>) => db().prepare(`UPDATE posts SET ${Object.keys(f).map((k) => `${k} = ?`).join(', ')}, updated_at = ? WHERE id = ?`).run(...(Object.values(f) as any[]), now(), id);

  void (async () => {
    let sent = false;
    try {
      const key = `posts/${id}.mp4`;
      await storage.put(key, input.file, 'video/mp4');
      const c = await call(`${userId}/media`, {
        media_type: 'REELS', video_url: await storage.mediaUrl(key), caption,
        trial_params: JSON.stringify({ graduation_strategy: 'MANUAL' }),
      }, 'POST');
      set({ container_id: c.id });
      for (let i = 0; ; i++) {
        const s = await call(c.id, { fields: 'status_code,status' });
        if (s.status_code === 'FINISHED') break;
        if (s.status_code !== 'IN_PROGRESS' || i > 60) throw new Error(`Instagram could not process the video: ${s.status ?? s.status_code}`);
        await new Promise((r) => setTimeout(r, 5000));
      }
      set({ status: 'publishing' }); sent = true;
      const m = await call(`${userId}/media_publish`, { creation_id: c.id }, 'POST');
      set({ status: 'published', media_id: m.id });
      const { permalink } = await call(m.id, { fields: 'permalink' });
      set({ permalink });
      console.log(`[instagram] trial reel posted to @${username}: ${permalink}`);
    } catch (e) {
      console.error('[instagram]', e);
      set(sent ? { error: String((e as Error).message ?? e) } : { status: 'failed', error: String((e as Error).message ?? e) });
    }
  })();
  return getPost(id)!;
}

// Insights for recent posts, one metric per call so one that trial reels lack can't hide the rest.
export async function postStats(limit = 20) {
  const rows = db().prepare("SELECT * FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT ?").all(limit) as unknown as PostRow[];
  const out = [];
  for (const r of rows) {
    const metrics: Record<string, string | number> = {};
    for (const m of ['views', 'reach', 'ig_reels_avg_watch_time', 'reels_skip_rate', 'likes', 'comments', 'shares', 'saved']) {
      try { const d = await call(`${r.media_id}/insights`, { metric: m }); metrics[m] = d.data?.[0]?.values?.[0]?.value ?? 'no data yet'; }
      catch (e) { metrics[m] = (e as Error).message; }
    }
    out.push({ ...r, metrics });
  }
  return out;
}

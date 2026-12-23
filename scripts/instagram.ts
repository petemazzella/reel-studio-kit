// Command-line side of server/instagram.ts. The editor's Export dialog has the same "Post as trial reel".
// Only for a video and caption the user approved; without --yes, post checks everything and posts nothing.
//   npm run instagram -- connect [username]   finds the account ID and saves it in .env
//   npm run instagram -- check
//   npm run instagram -- post <video.mp4> <caption.txt> [--job <id>] [--yes]
//   npm run instagram -- stats
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { ROOT } from '../server/config.ts';
import { checkVideo, getPost, instagramStatus, postStats, postTrialReel, reachableAccounts } from '../server/instagram.ts';

const [cmd, ...rest] = process.argv.slice(2);
const jobAt = rest.indexOf('--job');
const jobId = jobAt >= 0 ? rest[jobAt + 1] : null;
const files = rest.filter((a, i) => !a.startsWith('--') && !(jobAt >= 0 && i === jobAt + 1));

async function connect() {
  const accounts = await reachableAccounts();
  if (!accounts.length) throw new Error('The token works but reaches no Instagram account. Generate it again and pick your account when Meta asks.');
  const want = files[0]?.replace(/^@/, '');
  const a = want ? accounts.find((x) => x.username === want) : accounts.length === 1 ? accounts[0] : null;
  if (!a) throw new Error(`This token reaches ${accounts.map((x) => `@${x.username}`).join(', ')}. Run it again with the one to post to: npm run instagram -- connect <username>`);
  const file = join(ROOT, '.env');
  let text = existsSync(file) ? readFileSync(file, 'utf8') : '';
  for (const [k, v] of [['INSTAGRAM_USER_ID', a.id], ['INSTAGRAM_USERNAME', a.username]]) {
    const line = new RegExp(`^${k}=.*$`, 'm');
    text = line.test(text) ? text.replace(line, `${k}=${v}`) : `${text.replace(/\n*$/, '\n')}${k}=${v}\n`;
    process.env[k] = v;
  }
  writeFileSync(file, text);
  console.log(`Saved @${a.username} in .env. Nothing was posted. Restart the studio so the editor sees it.`);
}

async function post() {
  const [file, captionFile] = files;
  if (!file || !captionFile || !existsSync(file) || !existsSync(captionFile)) throw new Error('Usage: post <video.mp4> <caption.txt> [--job <id>] [--yes]');
  const caption = readFileSync(captionFile, 'utf8').trim();
  const v = checkVideo(file);
  console.log(`Video: ${basename(file)} (${v.width}x${v.height}, ${v.duration_s.toFixed(1)} s, ${v.mb.toFixed(1)} MB)\nTrial reel: yes, only non-followers see it until you share it\nCaption:\n${caption}\n`);
  if (!rest.includes('--yes')) return console.log('Nothing posted. Add --yes once the user approves this video and caption.');
  let row = await postTrialReel({ file, caption, jobId });
  while (row.status === 'uploading' || (row.status === 'publishing' && !row.error)) {
    await new Promise((r) => setTimeout(r, 3000));
    row = getPost(row.id)!;
  }
  if (row.status === 'published') console.log(`Posted: ${row.permalink ?? '(link not ready yet)'}`);
  else throw new Error(row.error ?? 'Posting failed.');
}

try {
  if (cmd === 'connect') await connect();
  else if (cmd === 'post') await post();
  else if (cmd === 'check') {
    const s = await instagramStatus();
    console.log(`Connected to @${s.username} (${s.posts} posts). API posts used in the last 24 h: ${s.used24h} of ${s.limit24h}.`);
  } else if (cmd === 'stats') {
    const rows = await postStats();
    if (!rows.length) console.log('Nothing posted yet.');
    for (const r of rows) console.log(`${basename(r.file)} (${r.created_at.slice(0, 10)}) ${r.permalink ?? ''}\n  ${Object.entries(r.metrics).map(([k, v]) => `${k}: ${v}`).join('\n  ')}`);
  } else console.log('Commands: connect, check, post, stats');
} catch (e) { console.error((e as Error).message); process.exitCode = 1; }

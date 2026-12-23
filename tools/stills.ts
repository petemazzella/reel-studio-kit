// Draws graphics over a frame with the editor's own renderer, so a still is exactly what the video
// will show. Use it to judge a new style before animating anything.
//   npm run stills -- <effect.js …> --style <slug> [--at 2.5] [--props '{"title":"…"}'] [--images a.png,b.png]
//                     [--video clip.mp4 --from 12] [--out stills]   (--video takes a photo too)
// --at     seconds into the graphic (comma list for several moments)
// --video  your own footage; --from is where in it to take the frame. Without it: a stand-in speaker.
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { basename, extname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright-core';
import { env, ROOT } from '../server/config.ts';
import { checkEffectCode } from '../server/pipeline/editorFormat.ts';

const { values: o, positionals: files } = parseArgs({ allowPositionals: true, options: {
  style: { type: 'string', default: 'split-board' }, at: { type: 'string', default: '2.5' }, props: { type: 'string', default: '{}' },
  images: { type: 'string', default: '' }, video: { type: 'string' }, from: { type: 'string', default: '1' }, out: { type: 'string', default: 'stills' },
} });
if (!files.length) { console.error('Usage: npm run stills -- <effect.js …> --style <slug> [--at 2.5] [--video clip.mp4 --from 12] [--out stills]'); process.exit(1); }
const look = JSON.parse(readFileSync(join(ROOT, 'styles', o.style!, 'editor-style.json'), 'utf8')).look;
const times = o.at!.split(',').map(Number), from = +o.from!;
for (const f of files) { const bad = checkEffectCode(readFileSync(f, 'utf8')); if (bad) throw new Error(`${f}: ${bad}`); }

const tmp = mkdtempSync(join(tmpdir(), 'stills-'));
const served = new Map<string, string>(); // url -> file: only these and the editor's own code are served
const serve = (file: string) => { const url = `/__f/${served.size}${extname(file)}`; served.set(url, resolve(file)); return url; };
let frame: string | null = null;
if (o.video && /\.(jpe?g|png|webp)$/i.test(o.video)) frame = serve(o.video);
else if (o.video) {
  const jpg = join(tmp, 'frame.jpg');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(from), '-i', o.video, '-frames:v', '1', '-vf', 'scale=1080:-2', '-q:v', '3', jpg]);
  if (!existsSync(jpg)) throw new Error(`No frame at ${from} s in ${o.video}.`);
  frame = serve(jpg);
}
const images = o.images ? o.images.split(',').map(serve) : [];
const shots = files.flatMap((f) => { const file = serve(f); return times.map((t) => ({ file, t, name: `${basename(f, '.js')}${times.length > 1 ? `-${t}s` : ''}.jpg` })); });

const types: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent((q.url ?? '/').split('?')[0]), pub = join(ROOT, 'editor', 'public');
  const f = served.get(u) ?? (u === '/stills.html' ? join(ROOT, 'tools', 'engine.html') : resolve(join(pub, u)));
  if ((!served.has(u) && u !== '/stills.html' && !f.startsWith(`${pub}/`)) || !existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return void r.end(); }
  r.writeHead(200, { 'content-type': types[extname(f).toLowerCase()] ?? 'application/octet-stream' }); createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise((ok) => srv.once('listening', ok));
const browser = await chromium.launch({ executablePath: env.chromePath, headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${(srv.address() as any).port}/stills.html`);
  await page.waitForFunction('window.ready', null, { timeout: 30_000 });
  const res: any = await page.evaluate((a) => (globalThis as any).renderShots(a), { look, shots, frame, images, props: JSON.parse(o.props!) } as any);
  mkdirSync(o.out!, { recursive: true });
  for (const s of res.out) { const f = join(o.out!, s.name); writeFileSync(f, Buffer.from(s.data.split(',')[1], 'base64')); console.log(f); }
  const bad = [...res.warnings, ...res.errors, ...errors];
  if (bad.length) { console.error(`Problems:\n  ${bad.join('\n  ')}`); process.exitCode = 1; }
} finally {
  await browser.close(); srv.close(); rmSync(tmp, { recursive: true, force: true });
}

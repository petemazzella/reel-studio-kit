// Checks one of our effects against a clip whose motion it rebuilds, with the reanimate skill's own
// frame-by-frame comparison. reanimate films web pages; our effects are canvas code, so this draws
// them at the clip's frame rate and size instead.
//   npm run reanimate:compare -- <clip> <effect.js> <outDir> [--start s] [--end s] [--crop x,y,w,h] [--props '{…}'] [--fps 30]
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { paths } from '../server/config.ts';
import { checkEffectCode } from '../server/pipeline/editorFormat.ts';

const args = process.argv.slice(2);
const opt = (k: string) => { const i = args.indexOf(`--${k}`); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const [start, end, crop, props = '{}', fps = '30'] = ['start', 'end', 'crop', 'props', 'fps'].map(opt);
const [clip, effect, out] = args;

async function main() {
  if (!clip || !effect || !out) throw new Error('Usage: npm run reanimate:compare -- <clip> <effect.js> <outDir> [--start s] [--end s] [--crop x,y,w,h] [--props json] [--fps 30]');
  const code = readFileSync(effect, 'utf8');
  const bad = checkEffectCode(code);
  if (bad) throw new Error(`${effect}: ${bad}`);
  const skill = join(paths.root, '.claude', 'skills', 'reanimate', 'scripts');
  const ref = resolve(out, 'ref'), clone = resolve(out, 'clone');
  for (const d of [ref, clone]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }
  const bun = (script: string, ...a: string[]) => execFileSync('bun', [join(skill, script), ...a], { stdio: 'inherit' });
  bun('frames.ts', '--in', resolve(clip), '--out', ref, '--fps', fps, ...(start ? ['--start', start] : []), ...(end ? ['--end', end] : []), ...(crop ? ['--crop', crop] : []));
  const { count } = JSON.parse(readFileSync(join(ref, 'frames.json'), 'utf8'));
  const png = readFileSync(join(ref, '0001.png'));
  const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    await page.route('http://studio.test/**', (r) => {
      const p = new URL(r.request().url()).pathname;
      if (p === '/') return r.fulfill({ contentType: 'text/html', body: '<canvas id="c"></canvas>' });
      if (p === '/effect.js') return r.fulfill({ contentType: 'text/javascript', body: code });
      if (/^\/render\/[\w-]+\.js$/.test(p)) return r.fulfill({ contentType: 'text/javascript', body: readFileSync(join(paths.root, 'editor/public/js', p), 'utf8') });
      return r.fulfill({ status: 404, body: '' });
    });
    await page.goto('http://studio.test/');
    const frames = await page.evaluate(`(async () => {
      const { default: draw, meta } = await import('/effect.js');
      const { ease, random, clamp } = await import('/render/anim.js');
      for (const f of meta.fonts || []) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f) + ':wght@400;500;600;700;800;900&display=block'; await new Promise((ok) => { l.onload = l.onerror = ok; document.head.append(l); }); await Promise.all([400, 500, 600, 700, 800].map((n) => document.fonts.load(n + ' 40px "' + f + '"').catch(() => {}))); }
      const W = ${w}, H = ${h}, u = W / 1080, fps = ${+fps}, dur = ${count} / fps, c = document.getElementById('c'), ctx = c.getContext('2d'), bufs = {}, out = [];
      c.width = W; c.height = H;
      for (let i = 0; i < ${count}; i++) {
        const t = i / fps;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.save();
        draw(ctx, { t, duration: dur, progress: clamp(t / dur), width: W, height: H, u, fps, frame: i, props: { ...meta.props, ...${props} }, images: [], words: [], cuts: [], face: null, ease, random, clamp, lerp: (a, b, k) => a + (b - a) * k,
          canvas: (n, w = W, h = H) => { const b = (bufs[n] ||= document.createElement('canvas')); if (b.width !== w || b.height !== h) { b.width = w; b.height = h; } return b; } });
        ctx.restore(); out.push(c.toDataURL('image/png').split(',')[1]);
      }
      return out;
    })()`) as string[];
    frames.forEach((f, i) => writeFileSync(join(clone, `${String(i + 1).padStart(4, '0')}.png`), Buffer.from(f, 'base64')));
  } finally { await browser.close(); }
  writeFileSync(join(clone, 'frames.json'), JSON.stringify({ fps: +fps, count, start: 0 }));
  const cmp = resolve(out, 'compare');
  try { bun('compare.ts', '--ref', ref, '--clone', clone, '--out', cmp, '--fps', fps); } catch { /* it exits non-zero when the match fails; the report says why */ }
  bun('sheet.ts', 'compare', '--ref', ref, '--clone', clone, '--diff', join(cmp, 'diff'), '--out', join(cmp, 'sheets'), '--every', '3');
  console.log(`Report: ${join(cmp, 'report.md')}`);
}
main().catch((e) => { console.error(e.message); process.exit(1); });

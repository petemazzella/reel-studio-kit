// First-time setup, safe to run again: checks the tools, writes .env, and fills the editor's
// folder with the kit's graphics, looks and music. Never overwrites your own changes to those.
//   npm run setup            npm run setup -- --update   (replace the kit's graphics and looks with this version)
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { env, paths, ROOT } from '../server/config.ts';
import { getDb } from '../server/db/index.ts';
import { addEffect } from '../server/library.ts';
import { stylesDir } from '../server/styles.ts';

const update = process.argv.includes('--update');
const works = (cmd: string, args: string[]) => { try { execFileSync(cmd, args, { stdio: 'ignore', timeout: 60_000 }); return true; } catch { return false; } };
const [major, minor] = process.versions.node.split('.').map(Number);
const checks: [boolean, string, string, boolean][] = [
  [major > 22 || (major === 22 && minor >= 18), 'Node 22.18 or newer', 'brew install node', true],
  [works('ffmpeg', ['-version']) && works('ffprobe', ['-version']), 'ffmpeg', 'brew install ffmpeg', true],
  [existsSync(env.chromePath), 'Google Chrome', 'install it from google.com/chrome, or set CHROME_PATH in .env', true],
  [process.platform === 'darwin' && process.arch === 'arm64', 'Mac with an Apple chip', 'transcribing in the studio needs one (see the README)', true],
  [works(env.python, ['-c', 'import mlx_whisper']), 'mlx-whisper (transcribing)', 'python3 -m venv .venv && .venv/bin/pip install mlx-whisper', true],
  [works('claude', ['--version']), 'Claude Code, for ideas, graphics and chat', 'npm install -g @anthropic-ai/claude-code, then run claude once to log in', true],
  [works('yt-dlp', ['--version']), 'yt-dlp, for saving reference reels', 'brew install yt-dlp', false],
  [works('bun', ['--version']), 'bun, for the reanimate skill', 'brew install oven-sh/bun/bun', false],
];
let missing = 0;
for (const [ok, name, fix, needed] of checks) {
  console.log(`${ok ? '✓' : needed ? '✗' : '–'} ${name}${ok ? '' : `${needed ? '' : ' (optional)'}: ${fix}`}`);
  if (!ok && needed) missing++;
}

const envFile = join(ROOT, '.env');
if (!existsSync(envFile)) { copyFileSync(join(ROOT, '.env.example'), envFile); console.log('✓ wrote .env (no keys needed until you post)'); }

getDb();
const count: Record<string, number> = {};
for (const slug of readdirSync(stylesDir)) {
  const dir = join(stylesDir, slug);
  if (!existsSync(join(dir, 'style.json'))) continue;
  const files = existsSync(join(dir, 'effects')) ? readdirSync(join(dir, 'effects')).filter((f) => f.endsWith('.js')).map((f) => join(dir, 'effects', f)) : [];
  if (existsSync(join(dir, 'example-effect.js'))) files.push(join(dir, 'example-effect.js'));
  for (const f of files) { const r = await addEffect(f, null, [slug], update); const k = r.result.split(' ')[0]; count[k] = (count[k] ?? 0) + 1; }
  // The look shows up in the editor's style list.
  const look = join(dir, 'editor-style.json'), to = join(paths.editorData, 'styles', `${slug}.json`);
  if (existsSync(look) && (update || !existsSync(to))) { mkdirSync(join(paths.editorData, 'styles'), { recursive: true }); writeFileSync(to, readFileSync(look)); }
}
console.log(`✓ graphics: ${Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ')}`);

const music = join(ROOT, 'library', 'music'), dest = join(paths.editorData, 'library', 'music');
mkdirSync(dest, { recursive: true });
for (const f of readdirSync(music).filter((f) => f.endsWith('.mp3'))) if (!existsSync(join(dest, f))) copyFileSync(join(music, f), join(dest, f));
console.log(`✓ music and looks are in ${paths.editorData}`);
console.log(missing ? `\n${missing} thing${missing > 1 ? 's' : ''} still to install (✗ above). Then run npm run setup again.` : '\nReady. Start with: npm run studio');

import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export const ROOT = resolve(import.meta.dirname, '..');

// Where the editor keeps projects, effects and music. Must match defaultDataDir() in editor/server.js.
function defaultEditorData() {
  const base = join(homedir(), process.platform === 'darwin' ? 'Movies' : 'Videos');
  return join(existsSync(base) ? base : homedir(), 'Reel Studio');
}
const venvPython = join(ROOT, '.venv', 'bin', 'python3');

export const paths = {
  root: ROOT,
  inbox: join(ROOT, 'inbox'),
  work: join(ROOT, 'work'),
  brand: join(ROOT, 'brand'),
  data: join(ROOT, 'data'),
  db: process.env.STUDIO_DB ?? join(ROOT, 'data', 'studio.db'),
  migrations: join(ROOT, 'server', 'db', 'migrations'),
  localStorage: join(ROOT, 'storage-local'),
  scripts: join(ROOT, 'scripts'),
  // The editor. Its data stays outside the repo.
  editorApp: join(ROOT, 'editor'),
  editorData: process.env.EDITOR_DATA ? resolve(process.env.EDITOR_DATA) : defaultEditorData(),
};

export interface Config {
  whisper_model: string;
  silence: { noise_db: number; min_s: number };
  cut: { pad_ms: number; merge_gap_ms: number; repeat_window_s: number };
  fillers: string[];
  long_form_min_s: number;
  loudness_lufs: number;
  render: { fps: number; crf: number; audio_kbps: number };
  captions: { pause_break_ms: number; pop_ms: number };
  qc: {
    duration_tolerance_s: number;
    lufs_tolerance: number;
    true_peak_max: number;
    black_max_s: number;
    freeze_max_s: number;
    caption_drift_ms: number;
  };
  pitches: { max_per_job: number };
  placements: { max_per_minute: number };
  broll: { max_per_job: number; max_cost_usd_per_clip: number };
  claude: { concurrency: number; timeout_s: number };
}

// Read on every call so threshold edits in config.json apply to the next job without a restart.
export function loadConfig(): Config {
  return JSON.parse(readFileSync(join(ROOT, 'config.json'), 'utf8'));
}

export const env = {
  // 8787 is Wrangler's default, which is often already running on this Mac.
  port: Number(process.env.PORT ?? 8790),
  editorPort: Number(process.env.EDITOR_PORT ?? 3741),
  python: process.env.PYTHON ?? (existsSync(venvPython) ? venvPython : 'python3'),
  chromePath: process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
};

import { mkdirSync, readdirSync } from 'node:fs';
import { basename, dirname, extname, join, relative } from 'node:path';
import chokidar from 'chokidar';
import { paths } from './config.ts';
import { getDb } from './db/index.ts';
import { ingest, VIDEO_EXTS } from './pipeline/ingest.ts';
import { enqueue } from './queue.ts';

// Watches inbox/<brand>/ for new recordings. Files that were dropped while the app was off are
// picked up at start; files already turned into jobs are skipped (matched by name + size).
export function startWatcher() {
  const brands = getDb().prepare('SELECT slug FROM brands').all() as { slug: string }[];
  for (const b of brands) mkdirSync(join(paths.inbox, b.slug), { recursive: true });

  const watcher = chokidar.watch(paths.inbox, {
    depth: 1,
    ignored: (p) => basename(p).startsWith('.'),
    awaitWriteFinish: { stabilityThreshold: 2000, pollInterval: 250 },
  });
  watcher.on('add', async (file) => {
    if (!VIDEO_EXTS.includes(extname(file).toLowerCase())) return;
    const rel = relative(paths.inbox, file);
    if (rel.split('/').length !== 2) return;
    const brand = basename(dirname(file));
    try {
      const job = await ingest(file, brand);
      if (job) {
        console.log(`[watcher] new job ${job.id} from inbox/${rel}`);
        enqueue(job.id);
      }
    } catch (err) {
      console.error(`[watcher] could not ingest inbox/${rel}:`, err instanceof Error ? err.message : err);
    }
  });
  return watcher;
}

// Jobs that were mid-run when the app stopped get picked up again.
export function resumeInterrupted() {
  const rows = getDb()
    .prepare("SELECT id, status FROM jobs WHERE status IN ('new', 'transcribed', 'cut', 'captioned', 'graded', 'rendered')")
    .all() as { id: string; status: string }[];
  // `rendered` re-renders rather than re-checking, because the render list lives in memory.
  const next: Record<string, 'transcribe' | 'cut' | 'captions' | 'grade' | 'render'> = {
    new: 'transcribe', transcribed: 'cut', cut: 'captions', captioned: 'grade', graded: 'render', rendered: 'render',
  };
  for (const r of rows) enqueue(r.id, next[r.status]);
  return rows.length;
}

export function listBrandFolders() {
  return readdirSync(paths.brand, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
}

import { constants, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { loadConfig, paths } from './config.ts';
import { ensureSource, getTranscript, latestEdit, type JobRow } from './jobs.ts';
import { editorEdit, editorProjectId, editorTranscript } from './pipeline/editorFormat.ts';
import { stylesDir } from './styles.ts';

// Hands a job to the editor as a project folder it can open: a copy of the source,
// our transcript in its word format, and an edit.json whose cuts are our EDL. The browser then
// skips its own Whisper and clean-up, and only measures audio, finds the face and grabs stills.

// A style pack with an editor-style.json (styles/<slug>/) gives the editor its look and the chat its
// vibe. Packs without one, and videos with no style, get Reel Room's Bold: groups of up to 3, pop, highlight.
const DEFAULT_STYLE = 'bold';

function editorStyle(job: JobRow) {
  const own = job.style ? join(stylesDir, job.style, 'editor-style.json') : null;
  if (own && existsSync(own)) return { id: job.style!, ...JSON.parse(readFileSync(own, 'utf8')) };
  return { id: DEFAULT_STYLE, ...JSON.parse(readFileSync(join(paths.editorApp, 'styles', `${DEFAULT_STYLE}.json`), 'utf8')) };
}

export function editorProjectDir(job: JobRow) {
  return join(paths.editorData, 'projects', editorProjectId(job));
}

// Writes the project once. An existing edit.json is the user's work in the editor, so it's never replaced.
export async function exportToEditor(job: JobRow) {
  const id = editorProjectId(job);
  const dir = editorProjectDir(job);
  if (existsSync(join(dir, 'edit.json'))) return { project: id, skipped: 'already in the editor' };

  const source = await ensureSource(job);
  const ext = extname(source).toLowerCase();
  mkdirSync(join(dir, 'assets'), { recursive: true });
  // A clone on APFS: instant and takes no extra space. The editor never touches work/.
  copyFileSync(source, join(dir, `source${ext}`), constants.COPYFILE_FICLONE);

  const style = editorStyle(job);
  const write = (name: string, value: unknown) => writeFileSync(join(dir, name), JSON.stringify(value, null, 2));
  const created = Date.now();
  write('project.json', {
    name: job.title, source: `source${ext}`, originalName: job.source_name, created, updated: created,
    status: 'analyzing', analysis: { transcript: true }, styleId: style.id, styleName: style.name,
    studio: { jobId: job.id, brand: job.brand_slug },
  });
  write('transcript.json', editorTranscript(getTranscript(job.id), loadConfig().whisper_model));
  write('style.json', style);
  write('edit.json', editorEdit(style.look ?? {}, latestEdit(job.id).edl));
  return { project: id };
}

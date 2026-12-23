import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { getDb, newId } from './db/index.ts';
import { loadConfig, paths } from './config.ts';
import { loadStyle, stylesDir } from './styles.ts';
import { approvedRules } from './lessons.ts';
import { runClaude } from './claudeRunner.ts';
import { extractJson } from './text.ts';
import { checkPlacements, keptTimeline, LAYOUT_PROPS, promptProps, type Placement, type RawPlacement, type Template, type Word } from './pipeline/placement.ts';

// Auto-placement: Claude places the style's library templates on a video, fills
// their props from the user's words, and the server checks every pick and adds the survivors to the
// editor project as layers (source seconds) plus `placements` rows (source auto, status proposed).
// The input is the editor project itself (its transcript and cuts), so it works on any project.

const AUTO = 'auto-'; // layer ids this step owns; anything else in edit.json is the user's

// ---- Templates: the style's effects in the editor's My effects folder. ----

export function loadTemplates(category: string): Template[] {
  const dir = join(paths.editorData, 'effects');
  if (!existsSync(dir)) return [];
  const out: Template[] = [];
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.json') || !existsSync(join(dir, f.replace(/\.json$/, '.js')))) continue;
    try {
      const m = JSON.parse(readFileSync(join(dir, f), 'utf8'));
      if (m.category === category) out.push({ file: f.replace(/\.json$/, '.js'), name: m.name, description: m.description, props: m.props ?? {}, fonts: m.fonts, layout: m.layout });
    } catch { /* a broken sidecar isn't a template */ }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

// ---- The run. ----

const inFlight = new Set<string>();
export const placingNow = (projectId: string) => inFlight.has(projectId);

interface PlaceOpts { styleSlug: string; jobId?: string | null; brandId?: string | null }

export function projectDir(projectId: string) {
  if (!/^[\w-]+$/.test(projectId)) throw new Error(`Bad project id: ${projectId}`);
  return join(paths.editorData, 'projects', projectId);
}

export function buildPlacementPrompt(projectId: string, styleSlug: string) {
  const dir = projectDir(projectId);
  const style = loadStyle(styleSlug) as any;
  const cfg = style.placement ?? {};
  const templates = loadTemplates(cfg.category ?? style.name);
  if (!templates.length) throw new Error(`No templates for style "${style.name}" in My effects.`);
  const transcript = JSON.parse(readFileSync(join(dir, 'transcript.json'), 'utf8'));
  const edit = JSON.parse(readFileSync(join(dir, 'edit.json'), 'utf8'));
  const project = JSON.parse(readFileSync(join(dir, 'project.json'), 'utf8'));
  const analysis = existsSync(join(dir, 'analysis.json')) ? JSON.parse(readFileSync(join(dir, 'analysis.json'), 'utf8')) : {};
  const tl = keptTimeline(transcript.words ?? [], edit, { duration: project.meta?.duration, audio: analysis.audio });
  const perMin = +(cfg.max_per_minute ?? loadConfig().placements.max_per_minute);
  const max = Math.max(1, Math.ceil((tl.outDuration / 60) * perMin));

  const sentences: { start: number; end: number; text: string }[] = [];
  let cur: Word[] = [];
  for (const w of tl.words) { cur.push(w); if (/[.!?]$/.test(w.w)) { sentences.push(sent(cur)); cur = []; } }
  if (cur.length) sentences.push(sent(cur));
  const rulesFile = join(stylesDir, styleSlug, 'rules.md');
  const context = {
    video: { duration_s: tl.outDuration, format: '9:16 talking head' },
    style: { name: style.name, summary: style.summary, rules: [...(style.rules ?? []), ...approvedRules(styleSlug)] },
    templates: templates.map((t) => ({ template: t.file, name: t.name, description: t.description, splits_frame: t.layout === 'split', props: promptProps(Object.fromEntries(Object.entries(t.props).filter(([k]) => !LAYOUT_PROPS.has(k)))) })),
    transcript: sentences,
    words: tl.words.map((w) => [w.w, w.s, w.e]),
    limits: { max_graphics: max, each_template_once: true, hook_template: cfg.hook ?? null },
  };
  const skill = readFileSync(join(paths.root, '.claude', 'skills', 'place-graphics', 'SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\s*/, '');
  const rules = existsSync(rulesFile) ? readFileSync(rulesFile, 'utf8').replace(/\n## Scores[\s\S]*$/, '') : '';
  const prompt = `${skill}\n\n## The style's rules (learned from the user's ratings)\n\n${rules}\n\n## Context\n\n\`\`\`json\n${JSON.stringify(context, null, 1)}\n\`\`\`\n`;
  return { prompt, templates, tl, max };
}

const sent = (ws: Word[]) => ({ start: ws[0].s, end: ws[ws.length - 1].e, text: ws.map((w) => w.w).join(' ') });

// Runs Claude and writes the result. Earlier auto layers are replaced; the user's own layers are kept.
export async function placeGraphics(projectId: string, opts: PlaceOpts) {
  if (inFlight.has(projectId)) return { queued: true };
  inFlight.add(projectId);
  try {
    const { prompt, templates, tl, max } = buildPlacementPrompt(projectId, opts.styleSlug);
    const reply = await runClaude('place-graphics', opts.jobId ?? projectId, prompt);
    const { kept, dropped } = checkPlacements(extractJson<RawPlacement[]>(reply), templates, { outDuration: tl.outDuration, max });
    const layers = writeLayers(projectId, kept, tl.toSrc);
    if (opts.jobId) recordPlacements(opts.jobId, opts.brandId ?? null, kept, layers);
    if (dropped.length) console.warn(`[place ${projectId}] dropped:`, dropped);
    return { placed: kept.length, dropped, layers };
  } finally {
    inFlight.delete(projectId);
  }
}

// Read-modify-write of the latest edit.json, so anything the user changed meanwhile is kept.
export function writeLayers(projectId: string, kept: Placement[], toSrc: (out: number) => number) {
  const file = join(projectDir(projectId), 'edit.json');
  const edit = JSON.parse(readFileSync(file, 'utf8'));
  const layers = kept.map((p, i) => ({
    type: 'custom', id: `${AUTO}${i + 1}-${p.template.file.replace(/\.js$/, '')}`, file: `mine/${p.template.file}`,
    start: round(toSrc(p.start)), end: round(toSrc(p.end)), z: 60, props: p.props, auto: { why: p.why },
  }));
  edit.layers = [...(edit.layers ?? []).filter((l: any) => !String(l.id ?? '').startsWith(AUTO)), ...layers];
  writeFileSync(file, JSON.stringify(edit, null, 2));
  return layers;
}

function recordPlacements(jobId: string, brandId: string | null, kept: Placement[], layers: { id: string }[]) {
  const db = getDb();
  db.prepare("DELETE FROM placements WHERE job_id = ? AND source = 'auto' AND status = 'proposed' AND editor_layer_id LIKE 'auto-%'").run(jobId);
  const graphic = db.prepare('SELECT id FROM library_graphics WHERE name = ? AND (brand_id = ? OR brand_id IS NULL) LIMIT 1');
  const insert = db.prepare(`INSERT INTO placements (id, job_id, graphic_id, editor_layer_id, t_start, t_end, params_json, source, status)
                             VALUES (?, ?, ?, ?, ?, ?, ?, 'auto', 'proposed')`);
  kept.forEach((p, i) => {
    const g = graphic.get(p.template.name, brandId) as { id: string } | undefined;
    if (!g) return; // not in the library table (e.g. a My effects file added by hand)
    insert.run(newId(), jobId, g.id, layers[i].id, p.start, p.end, JSON.stringify(p.props));
  });
}

// Styles that know how to place themselves (style.json has a `placement` block).
export function styleAutoPlaces(styleSlug: string | null) {
  if (!styleSlug) return false;
  try { return !!(loadStyle(styleSlug) as any).placement; } catch { return false; }
}

const round = (n: number) => Math.round(n * 100) / 100;

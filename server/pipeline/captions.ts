import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { env, loadConfig } from '../config.ts';
import { captionLook } from '../styles.ts';
import { getTranscript, latestEdit, workDir, type JobRow } from '../jobs.ts';
import { remapWords } from './edl.ts';
import { captionDriftMs, groupWords, planStates, stateKey, type CaptionGroup, type CaptionState } from './captionPlan.ts';

export type Aspect = '9x16' | '16x9';
export const FRAME: Record<Aspect, { w: number; h: number }> = { '9x16': { w: 1080, h: 1920 }, '16x9': { w: 1920, h: 1080 } };

// Step 4: captions are drawn as transparent PNGs in headless Chrome (real CSS glow, strokes and
// brand fonts; the installed ffmpeg has no libass), then listed in an ffconcat file that the
// render step lays over the video.
export async function captions(job: JobRow) {
  const config = loadConfig();
  const look = captionLook(job.brand_slug, job.style);
  const { edl } = latestEdit(job.id);
  const words = remapWords(getTranscript(job.id), edl);
  const [min, max] = look.captions.words_per_group;
  const groups = groupWords(words, { min, max, pauseBreakMs: config.captions.pause_break_ms });
  const states = planStates(groups, { popMs: config.captions.pop_ms });
  const last = states[states.length - 1];
  if (!last || last.end < edl.output_duration) {
    states.push({ start: last?.end ?? 0, end: edl.output_duration, group: -1, active: 0, pop: false });
  }

  const aspects: Aspect[] = job.format === 'long' ? ['9x16', '16x9'] : ['9x16'];
  const dir = workDir(job.id);
  for (const aspect of aspects) {
    await renderOverlay(join(dir, `captions_${aspect}`), groups, states, look, aspect);
  }
  const driftMs = captionDriftMs(groups, states, config.render.fps);
  writeFileSync(join(dir, 'captions_plan.json'), JSON.stringify({ groups, states, driftMs }, null, 2));
  return { style: job.style ?? 'brand', groups: groups.length, states: states.length, aspects, drift_ms: driftMs };
}

type Look = ReturnType<typeof captionLook>;

async function renderOverlay(outDir: string, groups: CaptionGroup[], states: CaptionState[], look: Look, aspect: Aspect) {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const { w, h } = FRAME[aspect];
  const browser = await chromium.launch({ executablePath: env.chromePath });
  try {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.setContent(pageHtml(look, aspect));
    await page.evaluate(() => document.fonts.ready);

    const rendered = new Set<string>();
    for (const s of states) {
      const key = stateKey(s);
      if (rendered.has(key)) continue;
      const words = s.group < 0 ? '' : groups[s.group].words
        .map((wd, i) => `<span class="${i === s.active ? (s.pop ? 'on pop' : 'on') : ''}">${escapeHtml(wd.w)}</span>`)
        .join(' ');
      const html = words && look.captions.box ? `<span class="slip">${words}</span>` : words;
      await page.evaluate((inner) => { document.getElementById('cap')!.innerHTML = inner; }, html);
      await page.screenshot({ path: join(outDir, `${key}.png`), omitBackground: true });
      rendered.add(key);
    }
  } finally {
    await browser.close();
  }

  // ffconcat: each image shows for its duration; the last entry is repeated without one (ffmpeg quirk).
  const lines = ['ffconcat version 1.0'];
  for (const s of states) lines.push(`file '${stateKey(s)}.png'`, `duration ${(s.end - s.start).toFixed(4)}`);
  lines.push(`file '${stateKey(states[states.length - 1])}.png'`);
  writeFileSync(join(outDir, 'list.ffconcat'), lines.join('\n') + '\n');
}

export function pageHtml(look: Look, aspect: Aspect) {
  const c = look.captions;
  const { w, h } = FRAME[aspect];
  const size = Math.round((c.size_pct_of_height / 100) * h * (aspect === '16x9' ? 1.35 : 1));
  const left = aspect === '9x16' ? 0.08 * w : 0.1 * w;
  const right = aspect === '9x16' ? Math.max(look.safeRight, 0.08) * w : 0.1 * w;
  const top = (aspect === '9x16' ? c.y_pct : 0.82) * h;
  const glow = c.glow ? `0 0 ${Math.round(size * 0.35)}px ${c.glow}, 0 0 ${Math.round(size * 0.15)}px ${c.glow}` : 'none';
  const hiGlow = c.highlight_glow ? `0 0 ${Math.round(size * 0.4)}px ${c.highlight_glow}, 0 0 ${Math.round(size * 0.12)}px ${c.highlight_glow}` : glow;
  const box = c.box;
  return `<!doctype html><html><head><style>
${look.fontFile ? `@font-face { font-family: "CaptionFace"; src: url("data:font/ttf;base64,${readFileSync(look.fontFile).toString('base64')}"); }` : ''}
html, body { margin: 0; background: transparent; width: ${w}px; height: ${h}px; overflow: hidden; }
#cap {
  position: absolute; left: ${left}px; right: ${right}px; top: ${top}px; transform: translateY(-50%);
  text-align: center; font-family: ${look.fontFile ? '"CaptionFace", ' : ''}"${look.fontFamily}", "Arial Black", sans-serif;
  font-weight: ${c.weight ?? 900}; font-size: ${size}px; line-height: 1.15; color: ${c.fill};
  letter-spacing: ${c.letter_spacing ?? 'normal'};
  ${c.uppercase ? 'text-transform: uppercase;' : ''}
  ${c.stroke && c.stroke_px ? `-webkit-text-stroke: ${c.stroke_px * 2}px ${c.stroke}; paint-order: stroke fill;` : ''}
  text-shadow: ${glow};
  ${box ? 'filter: drop-shadow(0 6px 8px rgba(0,0,0,.35));' : ''}
}
#cap span { display: inline-block; transform-origin: 50% 60%; }
#cap span.on { color: ${c.highlight}; text-shadow: ${hiGlow}; }
#cap span.pop { transform: scale(${c.pop_scale}); }
${box ? `#cap span.slip {
  padding: 0.16em 0.55em 0.24em; transform: rotate(${box.rotate_deg ?? 0}deg); max-width: 100%;
  background: radial-gradient(rgba(90,60,30,.10) 1px, transparent 1.6px) 0 0 / 7px 7px,
              radial-gradient(rgba(90,60,30,.06) 1px, transparent 1.4px) 3px 4px / 11px 11px,
              linear-gradient(180deg, ${box.bg} 70%, ${box.edge});
  clip-path: polygon(0% 6%, 4% 0%, 11% 5%, 19% 1%, 27% 4%, 36% 0%, 45% 5%, 53% 1%, 62% 4%, 71% 0%, 79% 5%, 88% 1%, 95% 4%, 100% 0%,
    99% 30%, 100% 62%, 98% 100%, 91% 95%, 83% 100%, 74% 96%, 66% 100%, 57% 95%, 48% 100%, 39% 96%, 30% 100%, 21% 95%, 12% 100%, 4% 96%, 0% 100%, 1% 66%, 0% 34%);
}
#cap span.slip span.pop { transform: scale(${c.pop_scale}); }` : ''}
</style></head><body><div id="cap"></div></body></html>`;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
}

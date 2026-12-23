// Auto-place a style's templates on an editor project, e.g. one that isn't a job.
//   npm run place -- <editor project id> [style slug]      (style defaults to the project's styleId)
// Replaces earlier auto layers (ids auto-…); the user's own layers are kept.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { placeGraphics, projectDir } from '../server/placements.ts';
import { getDb } from '../server/db/index.ts';

const [projectId, styleArg] = process.argv.slice(2);
if (!projectId) { console.error('Usage: npm run place -- <editor project id> [style slug]'); process.exit(1); }
const project = JSON.parse(readFileSync(join(projectDir(projectId), 'project.json'), 'utf8'));
const styleSlug = styleArg ?? project.styleId;
const jobId = project.studio?.jobId ?? null;
const brandId = jobId ? (getDb().prepare('SELECT brand_id FROM jobs WHERE id = ?').get(jobId) as any)?.brand_id ?? null : null;
const res = await placeGraphics(projectId, { styleSlug, jobId, brandId });
console.log(JSON.stringify(res, (k, v) => (k === 'path' ? '…' : v), 2));

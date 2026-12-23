import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brandFile, loadTokens } from '../brand.ts';
import { workDir, type JobRow } from '../jobs.ts';

// Step 5: the color chain the render applies. Brand LUT when the brand has one, then a gentle lift.
export async function grade(job: JobRow) {
  const tokens = loadTokens(job.brand_slug);
  const filters: string[] = [];
  let lut: string | null = null;
  if (tokens.grade) {
    lut = brandFile(job.brand_slug, tokens.grade);
    if (!existsSync(lut)) throw new Error(`Brand LUT not found: brand/${job.brand_slug}/${tokens.grade}`);
    filters.push(`lut3d=file='${lut.replace(/'/g, "\\'")}'`);
  }
  filters.push('eq=contrast=1.03:saturation=1.05');
  writeFileSync(join(workDir(job.id), 'grade.json'), JSON.stringify({ filters, lut }, null, 2));
  return { lut: lut ? tokens.grade : null, filters: filters.length };
}

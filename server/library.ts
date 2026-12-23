import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { getDb, newId, now } from './db/index.ts';
import { paths } from './config.ts';
import { getStorage } from './storage.ts';
import { checkEffectCode, effectSlug } from './pipeline/editorFormat.ts';

// Puts one effect file in the library: the editor's "My effects" (code + a JSON card) and a
// library_graphics row with the code in storage. brandSlug null = shared by every brand.
export async function addEffect(file: string, brandSlug: string | null, tags: string[] = [], update = false) {
  const code = readFileSync(file, 'utf8');
  const bad = checkEffectCode(code);
  if (bad) throw new Error(`${file}: ${bad}`);
  const { meta } = await import(pathToFileURL(resolve(file)).href);
  if (!meta?.name) throw new Error(`${file}: no meta.name`);

  const db = getDb();
  const brand = brandSlug ? (db.prepare('SELECT id FROM brands WHERE slug = ?').get(brandSlug) as { id: string } | undefined) : null;
  if (brandSlug && !brand) throw new Error(`Unknown brand "${brandSlug}".`);
  const existing = db.prepare('SELECT id, r2_prefix FROM library_graphics WHERE name = ? AND brand_id IS ?').get(meta.name, brand?.id ?? null) as { id: string; r2_prefix: string } | undefined;
  if (existing && !update) return { name: meta.name as string, result: 'already in the library' };

  const slug = effectSlug(meta.name), mine = join(paths.editorData, 'effects'), js = join(mine, `${slug}.js`);
  mkdirSync(mine, { recursive: true });
  writeFileSync(js, code);
  writeFileSync(join(mine, `${slug}.json`), JSON.stringify({
    name: meta.name, category: meta.category || 'Mine', description: meta.description || '', props: meta.props ?? {},
    fonts: meta.fonts ?? [], duration: meta.duration, layout: meta.layout,
  }, null, 2));

  const id = existing?.id ?? newId(), prefix = existing?.r2_prefix ?? `library/${id}`, props = JSON.stringify(meta.props ?? {});
  await getStorage().put(`${prefix}/effect.js`, js, 'text/javascript');
  if (existing) {
    db.prepare('UPDATE library_graphics SET description = ?, duration_s = ?, params_schema_json = ? WHERE id = ?').run(meta.description || '', meta.duration ?? null, props, id);
    return { name: meta.name as string, result: 'updated' };
  }
  const kind = meta.category === 'B-roll' ? 'fullframe' : 'overlay';
  const all = [...new Set([meta.category, ...tags].filter(Boolean).map((t: string) => t.trim().toLowerCase()).filter(Boolean))];
  db.prepare(`INSERT INTO library_graphics (id, brand_id, name, description, tags_json, kind, aspect, duration_s, params_schema_json, r2_prefix, source_pitch_id, created_at)
              VALUES (?, ?, ?, ?, ?, ?, '9:16', ?, ?, ?, NULL, ?)`)
    .run(id, brand?.id ?? null, meta.name, meta.description || '', JSON.stringify(all), kind, meta.duration ?? null, props, prefix, now());
  return { name: meta.name as string, result: `added (${kind})` };
}

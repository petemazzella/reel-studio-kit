import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ulid } from 'ulid';
import { paths } from '../config.ts';

// node:sqlite (built into Node 22.5+) instead of better-sqlite3: same synchronous API shape,
// no native build step on new Node versions.
let db: DatabaseSync | null = null;

export function getDb(file = paths.db): DatabaseSync {
  if (db) return db;
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  migrate(db);
  return db;
}

export function closeDb() {
  db?.close();
  db = null;
}

function migrate(d: DatabaseSync) {
  d.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');
  const done = new Set((d.prepare('SELECT name FROM _migrations').all() as { name: string }[]).map((r) => r.name));
  for (const name of readdirSync(paths.migrations).filter((f) => f.endsWith('.sql')).sort()) {
    if (done.has(name)) continue;
    d.exec('BEGIN');
    try {
      d.exec(readFileSync(join(paths.migrations, name), 'utf8'));
      d.prepare('INSERT INTO _migrations (name, applied_at) VALUES (?, ?)').run(name, now());
      d.exec('COMMIT');
    } catch (err) {
      d.exec('ROLLBACK');
      throw err;
    }
  }
}

export const now = () => new Date().toISOString();
export const newId = () => ulid();

export function seedBrands(d: DatabaseSync, slugs: { slug: string; name: string }[]) {
  const insert = d.prepare(
    'INSERT OR IGNORE INTO brands (id, slug, name, tokens_path, is_client) VALUES (?, ?, ?, ?, 0)',
  );
  for (const b of slugs) insert.run(newId(), b.slug, b.name, `brand/${b.slug}/tokens.json`);
}

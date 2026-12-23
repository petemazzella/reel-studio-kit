import { getDb, newId, now } from './db/index.ts';
import { loadStyle } from './styles.ts';
import { fingerprint } from './text.ts';

// Lessons: rules learned from finished videos. Claude proposes them with evidence, the user decides, and
// only approved ones reach the pitch, placement and direction prompts.

export interface Evidence { video: string; what: string }
export interface Lesson { id: string; style: string | null; rule: string; evidence: Evidence[]; status: 'proposed' | 'approved' | 'rejected'; created_at: string; decided_at: string | null }

const toLesson = ({ evidence_json, ...r }: any): Lesson => ({ ...r, evidence: JSON.parse(evidence_json) });

export function listLessons(status?: Lesson['status']): Lesson[] {
  const db = getDb();
  const rows = status ? db.prepare('SELECT * FROM lessons WHERE status = ? ORDER BY created_at').all(status) : db.prepare('SELECT * FROM lessons ORDER BY created_at').all();
  return rows.map(toLesson);
}

// No evidence, no lesson. A rule the user already decided on (either way) isn't suggested again.
export function proposeLesson(rule: string, evidence: Evidence[], style: string | null = null): Lesson {
  if (!rule.trim()) throw new Error('A lesson needs a rule.');
  if (!evidence.length || evidence.some((e) => !e.video?.trim() || !e.what?.trim())) throw new Error('A lesson needs evidence: which video, and what happened.');
  if (style) loadStyle(style); // throws if unknown
  const same = listLessons().find((l) => l.style === style && fingerprint(l.rule) === fingerprint(rule));
  if (same) throw new Error(`Already ${same.status}: "${same.rule}" (${same.id})`);
  const id = newId();
  getDb().prepare('INSERT INTO lessons (id, style, rule, evidence_json, created_at) VALUES (?, ?, ?, ?, ?)').run(id, style, rule.trim(), JSON.stringify(evidence), now());
  return listLessons().find((l) => l.id === id)!;
}

export function decideLesson(id: string, decision: 'approved' | 'rejected'): void {
  const r = getDb().prepare("UPDATE lessons SET status = ?, decided_at = ? WHERE id = ? AND status = 'proposed'").run(decision, now(), id);
  if (!r.changes) throw new Error(`No lesson waiting for a decision with id ${id}.`);
}

export function approvedRules(style: string | null): string[] {
  return listLessons('approved').filter((l) => l.style === null || l.style === style).map((l) => l.rule);
}

-- Pitches cover both overlays (kind=graphic) and B-roll (kind=broll), each with a time range
-- on the edited timeline and the style pack they were pitched for.
ALTER TABLE pitches ADD COLUMN kind TEXT NOT NULL DEFAULT 'graphic';
ALTER TABLE pitches ADD COLUMN t_end REAL;
ALTER TABLE pitches ADD COLUMN style TEXT;
CREATE INDEX pitches_job ON pitches(job_id, status);

-- Every headless Claude run, so failures show up in the dashboard instead of failing silently.
CREATE TABLE claude_runs (
  id TEXT PRIMARY KEY,
  skill TEXT NOT NULL,
  target_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued', 'running', 'done', 'error')),
  error TEXT,
  cost_usd REAL,
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX claude_runs_target ON claude_runs(target_id, created_at);

-- Lessons: a rule suggested after a video, with the evidence for it. It only
-- becomes a rule when the user approves it. style NULL = every style.
CREATE TABLE lessons (
  id TEXT PRIMARY KEY,
  style TEXT,
  rule TEXT NOT NULL,
  evidence_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'approved', 'rejected')),
  created_at TEXT NOT NULL,
  decided_at TEXT
);

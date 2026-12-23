-- Initial schema. Plain SQL, D1-compatible.

CREATE TABLE brands (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  tokens_path TEXT NOT NULL,
  is_client INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE jobs (
  id TEXT PRIMARY KEY,
  brand_id TEXT NOT NULL REFERENCES brands(id),
  title TEXT NOT NULL,
  source_name TEXT NOT NULL,
  source_r2_key TEXT,
  aspect_in TEXT,
  width INTEGER,
  height INTEGER,
  fps REAL,
  duration_s REAL,
  format TEXT CHECK (format IN ('short', 'long')),
  status TEXT NOT NULL,
  error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX jobs_status ON jobs(status);

CREATE TABLE job_events (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  from_status TEXT,
  to_status TEXT NOT NULL,
  actor TEXT NOT NULL CHECK (actor IN ('watcher', 'claude', 'user')),
  detail_json TEXT,
  at TEXT NOT NULL
);
CREATE INDEX job_events_job ON job_events(job_id, at);

CREATE TABLE transcripts (
  job_id TEXT PRIMARY KEY REFERENCES jobs(id),
  words_json TEXT NOT NULL,
  text TEXT NOT NULL,
  model TEXT NOT NULL
);

CREATE TABLE edits (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  version INTEGER NOT NULL,
  edl_json TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL,
  UNIQUE (job_id, version)
);

CREATE TABLE renders (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  edit_id TEXT REFERENCES edits(id),
  kind TEXT NOT NULL CHECK (kind IN ('draft_9x16', 'draft_16x9', 'final_9x16', 'final_16x9')),
  r2_key TEXT NOT NULL,
  duration_s REAL,
  created_at TEXT NOT NULL
);

CREATE TABLE qc_results (
  render_id TEXT NOT NULL REFERENCES renders(id),
  "check" TEXT NOT NULL,
  pass INTEGER NOT NULL,
  value TEXT,
  detail TEXT,
  PRIMARY KEY (render_id, "check")
);

CREATE TABLE review_notes (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  render_id TEXT REFERENCES renders(id),
  t_seconds REAL NOT NULL,
  body TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE pitches (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  brand_id TEXT NOT NULL REFERENCES brands(id),
  t_seconds REAL NOT NULL,
  exact_line TEXT NOT NULL,
  idea TEXT NOT NULL,
  why_library_falls_short TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  decided_at TEXT
);

CREATE TABLE directions (
  id TEXT PRIMARY KEY,
  pitch_id TEXT NOT NULL REFERENCES pitches(id),
  n INTEGER NOT NULL,
  still_r2_key TEXT,
  composition_path TEXT,
  prompt TEXT,
  image_provider TEXT,
  cost_usd REAL,
  chosen INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE library_graphics (
  id TEXT PRIMARY KEY,
  brand_id TEXT REFERENCES brands(id),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  tags_json TEXT NOT NULL,
  kind TEXT NOT NULL,
  aspect TEXT,
  duration_s REAL,
  params_schema_json TEXT,
  requires_json TEXT,
  media_slots_json TEXT,
  r2_prefix TEXT,
  source_pitch_id TEXT REFERENCES pitches(id),
  created_at TEXT NOT NULL
);

CREATE TABLE placements (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  graphic_id TEXT NOT NULL REFERENCES library_graphics(id),
  t_start REAL NOT NULL,
  t_end REAL NOT NULL,
  params_json TEXT,
  source TEXT NOT NULL CHECK (source IN ('auto', 'user')),
  status TEXT NOT NULL CHECK (status IN ('proposed', 'kept', 'removed'))
);

CREATE TABLE passed_ideas (
  id TEXT PRIMARY KEY,
  brand_id TEXT NOT NULL REFERENCES brands(id),
  idea_fingerprint TEXT NOT NULL,
  exact_line TEXT,
  passed_at TEXT NOT NULL
);

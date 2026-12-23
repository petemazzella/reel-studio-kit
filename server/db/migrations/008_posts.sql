-- One row per Instagram publish attempt. file_sha stops the same video going up twice.
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  job_id TEXT REFERENCES jobs(id),
  file TEXT NOT NULL,
  file_sha TEXT NOT NULL,
  caption TEXT NOT NULL,
  trial TEXT,
  status TEXT NOT NULL CHECK (status IN ('uploading', 'publishing', 'published', 'failed')),
  container_id TEXT,
  media_id TEXT,
  permalink TEXT,
  error TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

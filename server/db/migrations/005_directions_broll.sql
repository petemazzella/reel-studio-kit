-- Directions are editor effects: a title, the effect's length and the moment
-- its still is taken.
ALTER TABLE directions ADD COLUMN title TEXT;
ALTER TABLE directions ADD COLUMN duration_s REAL;
ALTER TABLE directions ADD COLUMN key_time_s REAL;
ALTER TABLE directions ADD COLUMN created_at TEXT;

-- One-off B-roll. video_provider = 'code' for scenes the editor draws itself.
CREATE TABLE broll_clips (
  id TEXT PRIMARY KEY,
  pitch_id TEXT NOT NULL REFERENCES pitches(id),
  direction_id TEXT NOT NULL REFERENCES directions(id),
  job_id TEXT NOT NULL REFERENCES jobs(id),
  r2_key TEXT,
  duration_s REAL,
  prompt TEXT,
  video_provider TEXT NOT NULL,
  cost_usd REAL,
  created_at TEXT NOT NULL
);

-- A placement is a library graphic or a B-roll clip (exactly one), and points at its layer in the
-- editor's edit.json. Rebuilt because graphic_id was NOT NULL.
CREATE TABLE placements_new (
  id TEXT PRIMARY KEY,
  job_id TEXT NOT NULL REFERENCES jobs(id),
  graphic_id TEXT REFERENCES library_graphics(id),
  broll_clip_id TEXT REFERENCES broll_clips(id),
  editor_layer_id TEXT,
  t_start REAL NOT NULL,
  t_end REAL NOT NULL,
  params_json TEXT,
  source TEXT NOT NULL CHECK (source IN ('auto', 'user')),
  status TEXT NOT NULL CHECK (status IN ('proposed', 'kept', 'removed')),
  CHECK ((graphic_id IS NULL) <> (broll_clip_id IS NULL))
);
INSERT INTO placements_new (id, job_id, graphic_id, t_start, t_end, params_json, source, status)
  SELECT id, job_id, graphic_id, t_start, t_end, params_json, source, status FROM placements;
DROP TABLE placements;
ALTER TABLE placements_new RENAME TO placements;
CREATE INDEX placements_job ON placements(job_id);

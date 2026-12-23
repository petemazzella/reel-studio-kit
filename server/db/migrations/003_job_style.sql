-- Style pack per video (styles/<slug>/style.json). NULL = the brand's own caption tokens.
ALTER TABLE jobs ADD COLUMN style TEXT;

-- Style chosen in the dashboard upload, picked up when the watcher ingests that inbox file.
CREATE TABLE pending_styles (
  source_name TEXT PRIMARY KEY,
  style TEXT NOT NULL
);

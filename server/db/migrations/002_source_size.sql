-- Lets the watcher skip inbox files it has already turned into jobs (inbox files are never moved).
ALTER TABLE jobs ADD COLUMN source_size INTEGER;
CREATE INDEX jobs_source ON jobs(source_name, source_size);

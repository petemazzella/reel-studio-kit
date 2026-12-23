-- The user's notes are saved before Claude runs, so a server restart picks the request back up instead
-- of losing it. redo_note: "none of these"; revise_*: feedback on one direction.
ALTER TABLE pitches ADD COLUMN redo_note TEXT;
ALTER TABLE directions ADD COLUMN revise_note TEXT;
ALTER TABLE directions ADD COLUMN revise_status TEXT CHECK (revise_status IN ('running', 'error'));
ALTER TABLE directions ADD COLUMN revise_error TEXT;
-- Tags Claude writes for the library, so future pitches can match against them.
ALTER TABLE directions ADD COLUMN tags_json TEXT;

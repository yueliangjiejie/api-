-- The shipsite_events table in the contract's shape: one row per visitor
-- event the site's event kit (components/SiteEvents.tsx) POSTs to
-- /api/_site/events. Shipsite's own copy reads this table from the Worker's
-- DB binding, so the columns and types below are the contract, not a choice:
--   id TEXT primary key, name, path, props (JSON text), occurred_at (ISO),
--   sid (the visitor's session id).
-- IF NOT EXISTS keeps any rows a table already in this shape holds.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '',
  props TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS shipsite_events_occurred_at
  ON shipsite_events (occurred_at);

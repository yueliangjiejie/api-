-- Contact messages in the contract's shape: one row per visitor message the
-- contact form posts, so Shipsite's copy (and the owner's inbox read) finds
-- every letter. IF NOT EXISTS keeps any rows already stored.
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '',
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_shipsite_contact_messages_created_at
  ON shipsite_contact_messages (created_at);

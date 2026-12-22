-- Google sign-in states: one row per /api/auth/google/start, each bound to
-- its own browser proof (HMAC of the browser cookie with the state). Rows are
-- swept on insert and consumed atomically (DELETE ... RETURNING) before the
-- token exchange, so a replayed or duplicate callback finds nothing.
CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  proof_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS oauth_states_expires_idx ON oauth_states (expires_at);

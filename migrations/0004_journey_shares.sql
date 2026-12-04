CREATE TABLE journey_shares (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  recipient_id TEXT REFERENCES accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  document TEXT NOT NULL CHECK (json_valid(document)),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  opened_at INTEGER
);

CREATE INDEX journey_shares_owner ON journey_shares(owner_id, expires_at);
CREATE INDEX journey_shares_recipient ON journey_shares(recipient_id, expires_at);
CREATE INDEX journey_shares_expiry ON journey_shares(expires_at);

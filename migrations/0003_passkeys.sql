ALTER TABLE passkeys ADD COLUMN label TEXT NOT NULL DEFAULT 'Chave original';
ALTER TABLE passkeys ADD COLUMN created_at INTEGER;
CREATE INDEX passkeys_account ON passkeys(account_id);

CREATE TABLE passkey_actions (
  id TEXT PRIMARY KEY,
  session_hash TEXT NOT NULL REFERENCES sessions(token_hash) ON DELETE CASCADE,
  operation TEXT NOT NULL CHECK (operation IN ('add', 'remove', 'register')),
  challenge TEXT NOT NULL,
  label TEXT,
  target TEXT,
  expires INTEGER NOT NULL
);
CREATE INDEX passkey_actions_expiry ON passkey_actions(expires);

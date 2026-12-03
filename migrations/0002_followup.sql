CREATE TABLE followups (
  owner_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  document TEXT NOT NULL CHECK (json_valid(document)),
  revision INTEGER NOT NULL CHECK (revision > 0),
  updated_at INTEGER NOT NULL,
  editor_name TEXT NOT NULL,
  editor_role TEXT NOT NULL CHECK (editor_role IN ('owner', 'delegate'))
);

CREATE TABLE followup_access (
  owner_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  delegate_id TEXT REFERENCES accounts(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX followup_access_delegate ON followup_access(delegate_id);

-- Personal overlays: publication is an immutable rendering snapshot until the next explicit publish.
CREATE TABLE streamer_overlays (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  revision INTEGER NOT NULL DEFAULT 0,
  visible INTEGER NOT NULL DEFAULT 0 CHECK (visible IN (0, 1)),
  config_json TEXT,
  snapshot_json TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Cross-isolate refresh lease/backoff for the existing shared api_cache.
CREATE TABLE api_cache_refresh (
  cache_key TEXT PRIMARY KEY,
  lease_until INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0
);

-- Resgate diário: um registro por pessoa. O dia vira à meia-noite de Brasília (last_day = AAAA-MM-DD nesse fuso).
-- streak = dias seguidos até last_day; best = recorde; cycles = ciclos de prêmios completos.
CREATE TABLE daily_streaks (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  last_day TEXT NOT NULL,
  streak INTEGER NOT NULL,
  best INTEGER NOT NULL,
  cycles INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

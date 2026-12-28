-- Cards Game: o link do widget para o OBS. A chave é secreta, só dá leitura e muda quando a pessoa pede um link novo.
-- live_json guarda só a última foto da run (src/lib/idle/live.ts), e o widget continua a luta a partir dela.
CREATE TABLE idle_widgets (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  key TEXT NOT NULL UNIQUE,
  live_json TEXT,
  updated_at INTEGER NOT NULL
);

-- Cards Game: ranking da semana. A maior onda de cada pessoa por semana; `at` (ms) desempata a favor de quem chegou antes.
-- Vem do save já conferido (src/idle.ts). A semana é contada em src/lib/idle/goals.ts (weekOf).
CREATE TABLE idle_weeks (
  week INTEGER NOT NULL,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  wave INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (week, user_id)
);
CREATE INDEX idle_weeks_rank ON idle_weeks (week, wave DESC, at);

-- Cards Game: builds passadas adiante por um código curto, como K7QF-2M9X. O mesmo plano da mesma pessoa tem sempre o mesmo código.
-- build_json segue src/lib/idle/guides.ts; nada aqui dá item ou poder, é só um guia.
CREATE TABLE idle_builds (
  code TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  build_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_idle_builds_user ON idle_builds(user_id, created_at);

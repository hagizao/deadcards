-- Cards Game: o progresso de cada pessoa, inteiro num JSON validado pelo worker (src/idle.ts).
-- rev muda a cada gravação: quem grava em cima de um rev antigo (outra aba ou aparelho) é recusado.
-- updated_at (ms) diz quanto tempo passou, para recusar ganho que não cabe nele.
CREATE TABLE idle_saves (
  user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  save_json TEXT NOT NULL,
  rev TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

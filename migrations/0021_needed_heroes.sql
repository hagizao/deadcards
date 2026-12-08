-- Cartas necessárias: heróis que precisam de arte, com prioridade (1 normal, 2 precisando, 3 urgente).
-- Herói sem linha não tem pedido. Só admin altera; a lista é pública.
CREATE TABLE needed_heroes (
  hero TEXT PRIMARY KEY,
  priority INTEGER NOT NULL CHECK (priority IN (1, 2, 3)),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_by TEXT REFERENCES "user"(id) ON DELETE SET NULL
);

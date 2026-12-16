-- Ranking profissional dos times (Elo, src/lib/rank.ts). Só tabelas novas: nada em teams, players, tournaments
-- ou tournament_dates muda. Guarda só o que o admin digita; os pontos saem do recálculo, e o retrato diário guarda o resultado.

-- Times do ranking, separados dos times das cartas. team_id liga (opcional) ao time das cartas; apagar o time
-- das cartas só desfaz a ligação.
CREATE TABLE rank_teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL,
  logo_key TEXT,
  start_rating INTEGER NOT NULL DEFAULT 1500,
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  team_id TEXT REFERENCES teams(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Torneios com peso (×1 normal, ×1,5 grande, ×2 major). tournament_id liga (opcional) ao campeonato do calendário.
CREATE TABLE rank_tournaments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  weight REAL NOT NULL CHECK (weight > 0),
  tournament_id TEXT REFERENCES tournaments(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Séries lançadas à mão. played_at em segundos UTC. Num W.O., wo_winner é quem compareceu e o placar fica 0–0.
-- Time ou torneio com séries não pode ser apagado (RESTRICT): o Editor oferece desativar.
CREATE TABLE rank_series (
  id TEXT PRIMARY KEY,
  tournament_id TEXT NOT NULL REFERENCES rank_tournaments(id) ON DELETE RESTRICT,
  played_at INTEGER NOT NULL,
  best_of INTEGER NOT NULL CHECK (best_of IN (1, 2, 3, 5)),
  team_a TEXT NOT NULL REFERENCES rank_teams(id) ON DELETE RESTRICT,
  team_b TEXT NOT NULL REFERENCES rank_teams(id) ON DELETE RESTRICT,
  score_a INTEGER NOT NULL DEFAULT 0,
  score_b INTEGER NOT NULL DEFAULT 0,
  wo_winner TEXT REFERENCES rank_teams(id) ON DELETE RESTRICT,
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  created_by TEXT REFERENCES "user"(id) ON DELETE SET NULL,
  CHECK (team_a <> team_b)
);
CREATE INDEX rank_series_played_at ON rank_series(played_at);
CREATE INDEX rank_series_team_a ON rank_series(team_a);
CREATE INDEX rank_series_team_b ON rank_series(team_b);

-- A partir de effective_at o time passa a ter `rating` pontos (troca de elenco, correção).
CREATE TABLE rank_adjustments (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL REFERENCES rank_teams(id) ON DELETE CASCADE,
  effective_at INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  created_by TEXT REFERENCES "user"(id) ON DELETE SET NULL
);
CREATE INDEX rank_adjustments_team ON rank_adjustments(team_id);

-- Retrato do ranking, um por dia (AAAA-MM-DD no fuso de Brasília), gerado às 00:00 ou pelo "Atualizar agora".
CREATE TABLE rank_snapshots (
  day TEXT PRIMARY KEY,
  body_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

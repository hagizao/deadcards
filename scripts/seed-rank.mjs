// Ranking simulado (times, torneios, séries, um ajuste e os retratos de ontem e de hoje), só no D1 LOCAL,
// para testar o Editor › Ranking e a tela /ranking no `npm run dev`.
// Uso: npm run db:seed-rank   (rode de novo para recriar; só mexe nas linhas com id "seed-")
// Precisa de Node 22.18+ (importa src/lib/rank.ts direto, sem build).
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { brtDay, buildSnapshot } = await import(pathToFileURL(join(root, "src", "lib", "rank.ts")).href);
const WRANGLER = join(root, "node_modules", "wrangler", "bin", "wrangler.js");

// gerador com semente fixa: rodar de novo gera os mesmos resultados
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];

const DAY = 86_400;
const now = Math.floor(Date.now() / 1000);

// [id, nome, tag, região, pontos iniciais, força escondida (quem tende a vencer), time das cartas (mock), ativo]
const TEAMS = [
  ["seed-nocturne", "Nocturne", "NOC", "Europa", 1500, 92, "mock-nocturne", true],
  ["seed-ironveil", "Ironveil", "IRV", "Europa", 1500, 84, "mock-ironveil", true],
  ["seed-ashfall", "Ashfall", "ASH", "Europa", 1500, 78, "mock-ashfall", true],
  ["seed-glasshouse", "Glasshouse", "GLH", "Europa", 1450, 70, "mock-glasshouse", true],
  ["seed-redline", "Redline", "RDL", "América do Norte", 1500, 88, "mock-redline", true],
  ["seed-coldharbor", "Cold Harbor", "CHB", "América do Norte", 1500, 76, "mock-coldharbor", true],
  ["seed-mesa", "Mesa Union", "MSU", "América do Norte", 1500, 68, null, true],
  ["seed-capivara", "Capivara Club", "CPV", "América do Sul", 1500, 86, "mock-capivara", true],
  ["seed-garoa", "Garoa", "GAR", "América do Sul", 1500, 74, "mock-garoa", true],
  ["seed-sertao", "Sertão Five", "STF", "América do Sul", 1500, 66, null, true],
  ["seed-lantern", "Lantern", "LTN", "Ásia", 1500, 85, "mock-lantern", true],
  ["seed-tidewater", "Tidewater", "TDW", "Ásia", 1500, 72, "mock-tidewater", true],
  ["seed-kumo", "Kumo", "KMO", "Ásia", 1500, 64, null, true],
  ["seed-mercenarios", "Mercenários", "", "Sem Time", 1500, 75, null, true],
  ["seed-extinto", "Extinto Gaming", "EXT", "Europa", 1500, 60, null, false],
];
const TOURNAMENTS = [
  ["seed-weekly", "Night Shift (semanal)", 1],
  ["seed-cup", "Copa Regional", 1.5],
  ["seed-major", "Major de Inverno", 2],
];
const byRegion = (regions) => TEAMS.filter((t) => t[7] && regions.includes(t[3]));
const POOLS = [byRegion(["Europa"]), byRegion(["América do Norte", "América do Sul"]), byRegion(["Ásia"])];

const series = [];
let n = 0;
function play(a, b, tournamentId, at, bestOf) {
  n += 1;
  const id = `seed-s${String(n).padStart(3, "0")}`;
  const createdAt = at + 3600;
  const pA = a[5] ** 3 / (a[5] ** 3 + b[5] ** 3);
  if (n === 17) return series.push({ id, tournamentId, playedAt: at, bestOf, teamA: a[0], teamB: b[0], scoreA: 0, scoreB: 0, woWinner: a[0], note: "W.O.: adversário não compareceu", createdAt });
  if (bestOf === 2 && rnd() < 0.3) return series.push({ id, tournamentId, playedAt: at, bestOf, teamA: a[0], teamB: b[0], scoreA: 1, scoreB: 1, createdAt });
  const need = { 1: 1, 2: 2, 3: 2, 5: 3 }[bestOf];
  let sa = 0, sb = 0;
  while (sa < need && sb < need) {
    if (rnd() < pA) sa++;
    else sb++;
  }
  series.push({ id, tournamentId, playedAt: at, bestOf, teamA: a[0], teamB: b[0], scoreA: sa, scoreB: sb, createdAt });
}

// 8 semanas de semanais por divisão, uma copa a cada 3 semanas e um major com todo mundo há 10 dias
for (let week = 8; week >= 1; week--) {
  for (const pool of POOLS) {
    const start = now - week * 7 * DAY + POOLS.indexOf(pool) * DAY;
    for (let i = 0; i < 3; i++) {
      const a = pick(pool);
      const b = pick(pool.filter((t) => t !== a));
      play(a, b, week % 3 === 0 ? "seed-cup" : "seed-weekly", start + i * 3 * 3600, week % 3 === 0 ? 5 : pick([1, 2, 3, 3]));
    }
  }
}
const majorTeams = TEAMS.filter((t) => t[7] && t[0] !== "seed-kumo");
for (let i = 0; i < 6; i++) {
  const a = pick(majorTeams);
  const b = pick(majorTeams.filter((t) => t !== a));
  play(a, b, "seed-major", now - 10 * DAY + i * 4 * 3600, 3);
}
// o time extinto jogou há muito tempo; Kumo para de jogar há 20 dias (aviso de inatividade)
play(TEAMS.at(-1), TEAMS[3], "seed-weekly", now - 60 * DAY, 3);
const lastKumo = series.filter((s) => s.teamA === "seed-kumo" || s.teamB === "seed-kumo");
for (const s of lastKumo) if (s.playedAt > now - 20 * DAY) s.playedAt = now - 20 * DAY - (series.indexOf(s) % 5) * 3600;

const adjustments = [{ id: "seed-adj-1", teamId: "seed-garoa", effectiveAt: now - 21 * DAY, rating: 1450, reason: "Troca de elenco: três jogadores novos", createdAt: now - 21 * DAY }];

const teams = TEAMS.map(([id, name, tag, region, startRating, , , active]) => ({ id, name, tag: tag || undefined, region, startRating, active }));
const tournaments = TOURNAMENTS.map(([id, name, weight]) => ({ id, name, weight }));
const data = (until) => ({
  teams,
  tournaments,
  series: series.filter((s) => s.playedAt < until),
  adjustments: adjustments.filter((a) => a.effectiveAt < until),
});
const yesterday = now - DAY;
const snapYesterday = buildSnapshot(data(yesterday - 2 * DAY), yesterday, null);
const snapToday = buildSnapshot(data(Infinity), now, snapYesterday);

const q = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const sql = [
  "DELETE FROM rank_series WHERE id LIKE 'seed-%';",
  "DELETE FROM rank_adjustments WHERE id LIKE 'seed-%';",
  "DELETE FROM rank_teams WHERE id LIKE 'seed-%';",
  "DELETE FROM rank_tournaments WHERE id LIKE 'seed-%';",
  `DELETE FROM rank_snapshots WHERE day IN (${q(brtDay(yesterday))}, ${q(brtDay(now))});`,
  ...TEAMS.map(([id, name, tag, region, rating, , link, active]) =>
    `INSERT INTO rank_teams (id, name, tag, region, start_rating, active, team_id) VALUES (${q(id)}, ${q(name)}, ${q(tag)}, ${q(region)}, ${rating}, ${active ? 1 : 0}, ${link ? `(SELECT id FROM teams WHERE id = ${q(link)})` : "NULL"});`),
  ...TOURNAMENTS.map(([id, name, weight]) => `INSERT INTO rank_tournaments (id, name, weight) VALUES (${q(id)}, ${q(name)}, ${weight});`),
  ...series.map((s) =>
    `INSERT INTO rank_series (id, tournament_id, played_at, best_of, team_a, team_b, score_a, score_b, wo_winner, note, created_at) VALUES (${[s.id, s.tournamentId, s.playedAt, s.bestOf, s.teamA, s.teamB, s.scoreA, s.scoreB, s.woWinner, s.note ?? "", s.createdAt].map(q).join(", ")});`),
  ...adjustments.map((a) => `INSERT INTO rank_adjustments (id, team_id, effective_at, rating, reason, created_at) VALUES (${[a.id, a.teamId, a.effectiveAt, a.rating, a.reason, a.createdAt].map(q).join(", ")});`),
  ...[snapYesterday, snapToday].map((s) => `INSERT INTO rank_snapshots (day, body_json, created_at) VALUES (${q(s.day)}, ${q(JSON.stringify(s))}, ${s.at});`),
];

const dir = mkdtempSync(join(tmpdir(), "seed-rank-"));
const file = join(dir, "seed.sql");
writeFileSync(file, sql.join("\n"));
try {
  execFileSync(process.execPath, [WRANGLER, "d1", "execute", "deadcards", "--local", "--file", file], { cwd: root, stdio: ["ignore", "ignore", "inherit"] });
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`${teams.length} times, ${tournaments.length} torneios, ${series.length} séries, ${adjustments.length} ajuste e 2 retratos (${snapYesterday.day} e ${snapToday.day}) no D1 local.`);

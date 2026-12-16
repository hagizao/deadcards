/**
 * Ranking de times: Elo com pontos iniciais editáveis, multiplicador de placar e peso do torneio.
 * Sem React: o worker (retrato diário e validação), o Editor (prévia) e os testes usam as mesmas regras.
 */

export const DEFAULT_RATING = 1500;
export const K_FACTOR = 50;
export const INACTIVE_DAYS = 15;
export const RATING_MIN = 100;
export const RATING_MAX = 4000;
export const TOURNAMENT_WEIGHT_MIN = 0.1;
export const TOURNAMENT_WEIGHT_MAX = 5;
export const RANK_NAME_MAX = 60;
export const RANK_TAG_MAX = 8;
export const RANK_NOTE_MAX = 120;
const DAY = 86_400;

/** As mesmas chaves de `REGIONS` (src/lib/cards.ts); repetidas aqui para o worker não carregar o i18n. Um teste garante que batem. */
export const RANK_REGIONS = ["Europa", "América do Norte", "América do Sul", "Ásia", "Sem Time"] as const;

/** Divisões do ranking: América do Norte e do Sul jogam os mesmos torneios, então ficam juntas. `Sem Time` só aparece no global. */
export const DIVISIONS = ["europa", "americas", "asia"] as const;
export type Division = (typeof DIVISIONS)[number];
export type RankView = Division | "global";
const REGION_DIVISION: Record<string, Division> = {
  Europa: "europa",
  "América do Norte": "americas",
  "América do Sul": "americas",
  Ásia: "asia",
};
export const divisionOf = (region: string): Division | null => REGION_DIVISION[region] ?? null;

export const BEST_OF = [1, 2, 3, 5] as const;
export type BestOf = (typeof BEST_OF)[number];

/** Placares possíveis por formato, do vencedor para o perdedor. Em MD2, 1–1 é empate. */
const VALID_SCORES: Record<BestOf, [number, number][]> = {
  1: [[1, 0]],
  2: [[2, 0], [1, 1]],
  3: [[2, 0], [2, 1]],
  5: [[3, 0], [3, 1], [3, 2]],
};
export const scoresFor = (bestOf: BestOf): [number, number][] => VALID_SCORES[bestOf];

/** Vencer sem perder mapa vale mais. Empate, W.O. e placares apertados valem ×1. */
const MARGIN: Record<string, number> = { "3-0": 1.35, "2-0": 1.25, "3-1": 1.1 };
export const marginMultiplier = (winnerMaps: number, loserMaps: number) => MARGIN[`${winnerMaps}-${loserMaps}`] ?? 1;

export type RankTeam = {
  id: string;
  name: string;
  tag?: string;
  region: string;
  logo?: string;
  startRating: number;
  /** Ligação opcional com o time das cartas (`teams.id`). */
  teamId?: string;
  active: boolean;
};

export type RankTournament = {
  id: string;
  name: string;
  weight: number;
  /** Ligação opcional com o campeonato do calendário (`tournaments.id`). */
  tournamentId?: string;
};

/** Uma série. `playedAt` e `createdAt` em segundos UTC. Num W.O., `woWinner` é o time que compareceu e o placar fica 0–0. */
export type RankSeries = {
  id: string;
  tournamentId: string;
  playedAt: number;
  bestOf: BestOf;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  woWinner?: string;
  note?: string;
  createdAt: number;
};

/** A partir de `effectiveAt`, o time passa a ter `rating` pontos (troca de elenco, correção). */
export type RankAdjustment = {
  id: string;
  teamId: string;
  effectiveAt: number;
  rating: number;
  reason: string;
  createdAt: number;
};

export type RankData = {
  teams: RankTeam[];
  tournaments: RankTournament[];
  series: RankSeries[];
  adjustments: RankAdjustment[];
};

export type SeriesResult = "win" | "loss" | "draw";

export type RankHistoryEntry =
  | {
      kind: "series";
      seriesId: string;
      at: number;
      tournamentId: string;
      weight: number;
      opponentId: string;
      opponentRating: number;
      result: SeriesResult;
      wo: boolean;
      /** Mapas deste time e do adversário. */
      score: [number, number];
      delta: number;
      rating: number;
    }
  | { kind: "adjustment"; adjustmentId: string; at: number; reason: string; delta: number; rating: number };

export type RankStanding = {
  teamId: string;
  name: string;
  tag?: string;
  region: string;
  division: Division | null;
  logo?: string;
  linkedTeamId?: string;
  active: boolean;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  played: number;
  lastPlayedAt: number | null;
  /** Dias sem jogar, só quando passa de INACTIVE_DAYS. Time que nunca jogou fica sem aviso. */
  idleDays: number | null;
  history: RankHistoryEntry[];
};

/** Chance de um time com `rating` vencer um com `opponent` pontos. */
export const expectedScore = (rating: number, opponent: number) => 1 / (1 + 10 ** ((opponent - rating) / 400));

/** Resultado do ponto de vista do time A. */
export function resultForA(s: Pick<RankSeries, "teamA" | "scoreA" | "scoreB" | "woWinner">): SeriesResult {
  if (s.woWinner) return s.woWinner === s.teamA ? "win" : "loss";
  if (s.scoreA === s.scoreB) return "draw";
  return s.scoreA > s.scoreB ? "win" : "loss";
}

/** Quantos pontos o time A ganha (ou perde, se negativo). O time B recebe o oposto: o ranking é de soma zero. */
export function seriesDelta(s: Pick<RankSeries, "teamA" | "scoreA" | "scoreB" | "woWinner">, ratingA: number, ratingB: number, weight: number): number {
  const result = resultForA(s);
  const actual = result === "win" ? 1 : result === "loss" ? 0 : 0.5;
  const margin = s.woWinner || result === "draw" ? 1 : marginMultiplier(Math.max(s.scoreA, s.scoreB), Math.min(s.scoreA, s.scoreB));
  return K_FACTOR * (actual - expectedScore(ratingA, ratingB)) * margin * weight;
}

type Event = { at: number; order: 0 | 1; createdAt: number; id: string } & (
  | { type: "adjustment"; adjustment: RankAdjustment }
  | { type: "series"; series: RankSeries }
);

/** Ordem fixa: data; no mesmo instante, ajuste antes de série; depois ordem de lançamento; por fim o id. */
function timeline(data: RankData): Event[] {
  const events: Event[] = [
    ...data.adjustments.map((a) => ({ type: "adjustment" as const, adjustment: a, at: a.effectiveAt, order: 0 as const, createdAt: a.createdAt, id: a.id })),
    ...data.series.map((s) => ({ type: "series" as const, series: s, at: s.playedAt, order: 1 as const, createdAt: s.createdAt, id: s.id })),
  ];
  return events.sort((a, b) => a.at - b.at || a.order - b.order || a.createdAt - b.createdAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Recalcula o ranking inteiro do zero. `now` (segundos UTC) só serve para o aviso de inatividade. */
export function computeRanking(data: RankData, now: number): RankStanding[] {
  const weights = new Map(data.tournaments.map((t) => [t.id, t.weight]));
  const table = new Map<string, RankStanding>(
    data.teams.map((t) => [
      t.id,
      {
        teamId: t.id, name: t.name, tag: t.tag, region: t.region, division: divisionOf(t.region), logo: t.logo, linkedTeamId: t.teamId, active: t.active,
        rating: t.startRating, wins: 0, losses: 0, draws: 0, played: 0, lastPlayedAt: null, idleDays: null, history: [],
      },
    ]),
  );

  for (const e of timeline(data)) {
    if (e.type === "adjustment") {
      const team = table.get(e.adjustment.teamId);
      if (!team) continue;
      const delta = e.adjustment.rating - team.rating;
      team.rating = e.adjustment.rating;
      team.history.push({ kind: "adjustment", adjustmentId: e.adjustment.id, at: e.at, reason: e.adjustment.reason, delta, rating: team.rating });
      continue;
    }
    const s = e.series;
    const a = table.get(s.teamA);
    const b = table.get(s.teamB);
    const weight = weights.get(s.tournamentId);
    if (!a || !b || a === b || weight === undefined) continue;
    const before = { a: a.rating, b: b.rating };
    const delta = seriesDelta(s, before.a, before.b, weight);
    const result = resultForA(s);
    a.rating += delta;
    b.rating -= delta;
    const wo = Boolean(s.woWinner);
    const record = (team: RankStanding, r: SeriesResult, opponent: RankStanding, opponentRating: number, score: [number, number], d: number) => {
      team.played += 1;
      if (r === "win") team.wins += 1;
      else if (r === "loss") team.losses += 1;
      else team.draws += 1;
      team.lastPlayedAt = Math.max(team.lastPlayedAt ?? 0, s.playedAt);
      team.history.push({
        kind: "series", seriesId: s.id, at: s.playedAt, tournamentId: s.tournamentId, weight, opponentId: opponent.teamId, opponentRating,
        result: r, wo, score, delta: d, rating: team.rating,
      });
    };
    const flip: Record<SeriesResult, SeriesResult> = { win: "loss", loss: "win", draw: "draw" };
    record(a, result, b, before.b, [s.scoreA, s.scoreB], delta);
    record(b, flip[result], a, before.a, [s.scoreB, s.scoreA], -delta);
  }

  for (const team of table.values()) {
    const idle = team.lastPlayedAt === null ? 0 : Math.floor((now - team.lastPlayedAt) / DAY);
    team.idleDays = idle > INACTIVE_DAYS ? idle : null;
  }
  return [...table.values()].sort((x, y) => y.rating - x.rating || y.played - x.played || x.name.localeCompare(y.name));
}

/** Os times de uma divisão (ou todos, no global), só os ativos, já na ordem do ranking. */
export function standingsFor(standings: RankStanding[], view: RankView): RankStanding[] {
  return standings.filter((s) => s.active && (view === "global" || s.division === view));
}

/** Prévia do Editor: os pontos que a série daria a cada time, com ela encaixada na data dela. Editar uma série existente usa o mesmo id. */
export function previewSeries(data: RankData, series: RankSeries): { deltaA: number; deltaB: number; ratingA: number; ratingB: number } | null {
  const standings = computeRanking({ ...data, series: [...data.series.filter((s) => s.id !== series.id), series] }, series.playedAt);
  const find = (teamId: string) => standings.find((t) => t.teamId === teamId)?.history.find((h) => h.kind === "series" && h.seriesId === series.id);
  const a = find(series.teamA);
  const b = find(series.teamB);
  if (!a || !b) return null;
  return { deltaA: a.delta, deltaB: b.delta, ratingA: a.rating, ratingB: b.rating };
}

/** Quantas séries têm os pontos mudados por uma alteração que vale a partir de `at` (a própria série incluída). */
export const seriesAffectedFrom = (data: RankData, at: number) => data.series.filter((s) => s.playedAt >= at).length;

export const RANK_PATH = "/api/rank";
/** 03:00 UTC = 00:00 em Brasília. Tem que bater com `triggers.crons` no wrangler.jsonc. */
export const RANK_CRON = "0 3 * * *";
export const RANK_VIEWS: RankView[] = ["global", ...DIVISIONS];
/** Quantas entradas de histórico por time vão no retrato (as mais recentes). */
export const SNAPSHOT_HISTORY = 30;
const BRT_OFFSET = 3 * 3600;

/** O dia (AAAA-MM-DD) no fuso de Brasília. O retrato das 00:00 de Brasília é o do dia que começa. */
export const brtDay = (at: number) => new Date((at - BRT_OFFSET) * 1000).toISOString().slice(0, 10);

/** Posição (1, 2, 3...) de cada time ativo em cada visão. */
export function positions(standings: RankStanding[]): Record<string, Partial<Record<RankView, number>>> {
  const out: Record<string, Partial<Record<RankView, number>>> = {};
  for (const view of RANK_VIEWS) {
    standingsFor(standings, view).forEach((s, i) => {
      (out[s.teamId] ??= {})[view] = i + 1;
    });
  }
  return out;
}

export type RankSnapshot = {
  day: string;
  /** Quando o retrato foi gerado (segundos UTC). */
  at: number;
  /** Todos os times, inclusive inativos (para os nomes no histórico), com as últimas SNAPSHOT_HISTORY entradas. */
  standings: RankStanding[];
  tournaments: { id: string; name: string; weight: number }[];
  /** Pontos e posições no retrato anterior, para as setas. Time novo não aparece. */
  previous: Record<string, { rating: number; ranks: Partial<Record<RankView, number>> }>;
  previousDay: string | null;
};

export function buildSnapshot(data: RankData, now: number, previous: RankSnapshot | null): RankSnapshot {
  const standings = computeRanking(data, now).map((s) => ({ ...s, history: s.history.slice(-SNAPSHOT_HISTORY) }));
  const prev: RankSnapshot["previous"] = {};
  if (previous) {
    const ranks = positions(previous.standings);
    for (const s of previous.standings) prev[s.teamId] = { rating: s.rating, ranks: ranks[s.teamId] ?? {} };
  }
  return {
    day: brtDay(now),
    at: now,
    standings,
    tournaments: data.tournaments.map(({ id, name, weight }) => ({ id, name, weight })),
    previous: prev,
    previousDay: previous?.day ?? null,
  };
}

/** Quanto o time subiu (positivo) ou caiu na visão desde o retrato anterior. null: time novo na visão ou sem retrato anterior. */
export function movement(snapshot: RankSnapshot, teamId: string, view: RankView, position: number): number | null {
  const before = snapshot.previous[teamId]?.ranks[view];
  return before === undefined ? null : before - position;
}

/** O que o Editor recebe de GET /api/rank/admin (e de toda escrita): o que foi digitado, as opções de ligação e o último retrato. */
export type RankAdminPayload = {
  data: RankData;
  links: { teams: { id: string; name: string; tag: string; region: string }[]; tournaments: { id: string; name: string }[] };
  snapshot: { day: string; at: number } | null;
};

export type RankError =
  | "name" | "tag" | "region" | "rating" | "weight" | "reason"
  | "same-team" | "team" | "tournament" | "best-of" | "score" | "wo" | "date" | "note";

const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.trim().length > 0 && v.trim().length <= max;
const isRating = (v: unknown) => Number.isInteger(v) && (v as number) >= RATING_MIN && (v as number) <= RATING_MAX;
/** Uma hora de folga para relógio adiantado de quem lança. */
const notFuture = (at: unknown, now: number) => Number.isInteger(at) && (at as number) > 0 && (at as number) <= now + 3600;

export function validateTeam(t: Partial<RankTeam>): RankError | null {
  if (!isText(t.name, RANK_NAME_MAX)) return "name";
  if (t.tag !== undefined && t.tag !== "" && !isText(t.tag, RANK_TAG_MAX)) return "tag";
  if (!RANK_REGIONS.includes(t.region as (typeof RANK_REGIONS)[number])) return "region";
  if (!isRating(t.startRating)) return "rating";
  return null;
}

export function validateTournament(t: Partial<RankTournament>): RankError | null {
  if (!isText(t.name, RANK_NAME_MAX)) return "name";
  const w = t.weight;
  if (typeof w !== "number" || !Number.isFinite(w) || w < TOURNAMENT_WEIGHT_MIN || w > TOURNAMENT_WEIGHT_MAX) return "weight";
  return null;
}

export function validateAdjustment(a: Partial<RankAdjustment>, teamIds: Set<string>, now: number): RankError | null {
  if (!a.teamId || !teamIds.has(a.teamId)) return "team";
  if (!isRating(a.rating)) return "rating";
  if (!isText(a.reason, RANK_NOTE_MAX)) return "reason";
  if (!notFuture(a.effectiveAt, now)) return "date";
  return null;
}

export function validateSeries(s: Partial<RankSeries>, ids: { teams: Set<string>; tournaments: Set<string> }, now: number): RankError | null {
  if (!s.tournamentId || !ids.tournaments.has(s.tournamentId)) return "tournament";
  if (!s.teamA || !s.teamB || !ids.teams.has(s.teamA) || !ids.teams.has(s.teamB)) return "team";
  if (s.teamA === s.teamB) return "same-team";
  if (!BEST_OF.includes(s.bestOf as BestOf)) return "best-of";
  if (!notFuture(s.playedAt, now)) return "date";
  if (s.note !== undefined && s.note !== "" && !isText(s.note, RANK_NOTE_MAX)) return "note";
  if (s.woWinner !== undefined) {
    if (s.woWinner !== s.teamA && s.woWinner !== s.teamB) return "wo";
    return s.scoreA === 0 && s.scoreB === 0 ? null : "score";
  }
  const a = s.scoreA;
  const b = s.scoreB;
  if (!Number.isInteger(a) || !Number.isInteger(b)) return "score";
  const ok = scoresFor(s.bestOf as BestOf).some(([w, l]) => Math.max(a!, b!) === w && Math.min(a!, b!) === l);
  return ok ? null : "score";
}

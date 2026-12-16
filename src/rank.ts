import { currentUser } from "./auth";
import { imgUrl } from "./rows";
import {
  DEFAULT_RATING, brtDay, buildSnapshot, validateAdjustment, validateSeries, validateTeam, validateTournament,
  type BestOf, type RankAdjustment, type RankData, type RankSeries, type RankSnapshot, type RankTeam, type RankTournament,
} from "./lib/rank";
import type { Env } from "./worker";

const json = (body: unknown, status = 200, cache = "no-store") => Response.json(body, { status, headers: { "cache-control": cache } });
const ID_RE = /^[\w-]{1,64}$/;
const LOGO_RE = /^\/img\/[a-z0-9/_.-]+$/i;
/** Retratos mais antigos que isso são apagados a cada atualização. */
const KEEP_SNAPSHOT_DAYS = 60;

type TeamRow = { id: string; name: string; tag: string; region: string; logo_key: string | null; start_rating: number; active: number; team_id: string | null; created_at: number };
type TournamentRow = { id: string; name: string; weight: number; tournament_id: string | null };
type SeriesRow = {
  id: string; tournament_id: string; played_at: number; best_of: number; team_a: string; team_b: string;
  score_a: number; score_b: number; wo_winner: string | null; note: string; created_at: number;
};
type AdjustmentRow = { id: string; team_id: string; effective_at: number; rating: number; reason: string; created_at: number };

/** Tudo o que o admin digitou, no formato do motor (src/lib/rank.ts). */
export async function loadRankData(env: Env): Promise<RankData> {
  const [teams, tournaments, series, adjustments] = await env.DB.batch([
    env.DB.prepare("SELECT * FROM rank_teams ORDER BY created_at, id"),
    env.DB.prepare("SELECT id, name, weight, tournament_id FROM rank_tournaments ORDER BY created_at, id"),
    env.DB.prepare("SELECT * FROM rank_series ORDER BY played_at, created_at, id"),
    env.DB.prepare("SELECT * FROM rank_adjustments ORDER BY effective_at, created_at, id"),
  ]);
  return {
    teams: (teams.results as TeamRow[]).map((t) => ({
      id: t.id, name: t.name, tag: t.tag || undefined, region: t.region, logo: imgUrl(t.logo_key),
      startRating: t.start_rating, teamId: t.team_id ?? undefined, active: t.active === 1,
    })),
    tournaments: (tournaments.results as TournamentRow[]).map((t) => ({ id: t.id, name: t.name, weight: t.weight, tournamentId: t.tournament_id ?? undefined })),
    series: (series.results as SeriesRow[]).map((s) => ({
      id: s.id, tournamentId: s.tournament_id, playedAt: s.played_at, bestOf: s.best_of as BestOf, teamA: s.team_a, teamB: s.team_b,
      scoreA: s.score_a, scoreB: s.score_b, woWinner: s.wo_winner ?? undefined, note: s.note || undefined, createdAt: s.created_at,
    })),
    adjustments: (adjustments.results as AdjustmentRow[]).map((a) => ({
      id: a.id, teamId: a.team_id, effectiveAt: a.effective_at, rating: a.rating, reason: a.reason, createdAt: a.created_at,
    })),
  };
}

async function latestSnapshot(env: Env, before?: string): Promise<RankSnapshot | null> {
  const row = before
    ? await env.DB.prepare("SELECT body_json FROM rank_snapshots WHERE day < ? ORDER BY day DESC LIMIT 1").bind(before).first<string>("body_json")
    : await env.DB.prepare("SELECT body_json FROM rank_snapshots ORDER BY day DESC LIMIT 1").first<string>("body_json");
  return row ? (JSON.parse(row) as RankSnapshot) : null;
}

/** Recalcula o ranking do zero e grava o retrato do dia (Brasília). Usado pelo cron das 00:00 e pelo "Atualizar agora". */
export async function refreshRankSnapshot(env: Env, now = Math.floor(Date.now() / 1000)): Promise<RankSnapshot> {
  const day = brtDay(now);
  const [data, previous] = await Promise.all([loadRankData(env), latestSnapshot(env, day)]);
  const snapshot = buildSnapshot(data, now, previous);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO rank_snapshots (day, body_json, created_at) VALUES (?, ?, ?) ON CONFLICT(day) DO UPDATE SET body_json = excluded.body_json, created_at = excluded.created_at")
      .bind(day, JSON.stringify(snapshot), now),
    env.DB.prepare("DELETE FROM rank_snapshots WHERE day < ?").bind(brtDay(now - KEEP_SNAPSHOT_DAYS * 86_400)),
  ]);
  return snapshot;
}

/** Dados do Editor: o que foi digitado, as opções de ligação e o dia do último retrato. */
async function adminPayload(env: Env) {
  const [data, teams, tournaments, snapshot] = await Promise.all([
    loadRankData(env),
    env.DB.prepare("SELECT id, name, tag, region FROM teams ORDER BY name").all<{ id: string; name: string; tag: string; region: string }>(),
    env.DB.prepare("SELECT id, name FROM tournaments ORDER BY name").all<{ id: string; name: string }>(),
    env.DB.prepare("SELECT day, created_at FROM rank_snapshots ORDER BY day DESC LIMIT 1").first<{ day: string; created_at: number }>(),
  ]);
  return {
    data,
    links: { teams: teams.results, tournaments: tournaments.results },
    snapshot: snapshot ? { day: snapshot.day, at: snapshot.created_at } : null,
  };
}
export type RankAdminPayload = Awaited<ReturnType<typeof adminPayload>>;

const str = (v: unknown) => (typeof v === "string" ? v.trim() : undefined);
const optional = (v: unknown) => (v === null || v === undefined || v === "" ? undefined : v);

async function exists(env: Env, table: "teams" | "tournaments", id: string) {
  return !!(await env.DB.prepare(`SELECT 1 FROM ${table} WHERE id = ?`).bind(id).first());
}

async function putTeam(env: Env, id: string, body: Record<string, unknown>): Promise<Response | null> {
  const logo = optional(body.logo);
  if (logo !== undefined && (typeof logo !== "string" || !LOGO_RE.test(logo) || logo.includes(".."))) return json({ code: "logo" }, 400);
  const teamId = optional(body.teamId);
  if (teamId !== undefined && (typeof teamId !== "string" || !(await exists(env, "teams", teamId)))) return json({ code: "link" }, 400);
  const team: Partial<RankTeam> = {
    name: str(body.name), tag: str(body.tag) ?? "", region: body.region as string,
    startRating: body.startRating === undefined ? DEFAULT_RATING : (body.startRating as number), active: body.active !== false,
  };
  const error = validateTeam(team);
  if (error) return json({ code: error }, 400);
  await env.DB.prepare(`INSERT INTO rank_teams (id, name, tag, region, logo_key, start_rating, active, team_id) VALUES (?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, tag=excluded.tag, region=excluded.region, logo_key=excluded.logo_key,
    start_rating=excluded.start_rating, active=excluded.active, team_id=excluded.team_id`)
    .bind(id, team.name, team.tag, team.region, logo ? (logo as string).slice(5) : null, team.startRating, team.active ? 1 : 0, teamId ?? null).run();
  return null;
}

async function putTournament(env: Env, id: string, body: Record<string, unknown>): Promise<Response | null> {
  const tournamentId = optional(body.tournamentId);
  if (tournamentId !== undefined && (typeof tournamentId !== "string" || !(await exists(env, "tournaments", tournamentId)))) return json({ code: "link" }, 400);
  const t: Partial<RankTournament> = { name: str(body.name), weight: body.weight as number };
  const error = validateTournament(t);
  if (error) return json({ code: error }, 400);
  await env.DB.prepare(`INSERT INTO rank_tournaments (id, name, weight, tournament_id) VALUES (?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET name=excluded.name, weight=excluded.weight, tournament_id=excluded.tournament_id`)
    .bind(id, t.name, t.weight, tournamentId ?? null).run();
  return null;
}

async function ids(env: Env) {
  const [teams, tournaments] = await env.DB.batch([env.DB.prepare("SELECT id FROM rank_teams"), env.DB.prepare("SELECT id FROM rank_tournaments")]);
  return {
    teams: new Set((teams.results as { id: string }[]).map((r) => r.id)),
    tournaments: new Set((tournaments.results as { id: string }[]).map((r) => r.id)),
  };
}

async function putSeries(env: Env, id: string, body: Record<string, unknown>, userId: string, now: number): Promise<Response | null> {
  const woWinner = optional(body.woWinner);
  const s: Partial<RankSeries> = {
    tournamentId: body.tournamentId as string, playedAt: body.playedAt as number, bestOf: body.bestOf as BestOf,
    teamA: body.teamA as string, teamB: body.teamB as string, scoreA: body.scoreA as number, scoreB: body.scoreB as number,
    woWinner: woWinner as string | undefined, note: str(body.note) ?? "",
  };
  if (s.woWinner !== undefined && body.scoreA === undefined && body.scoreB === undefined) { s.scoreA = 0; s.scoreB = 0; }
  const error = validateSeries(s, await ids(env), now);
  if (error) return json({ code: error }, 400);
  await env.DB.prepare(`INSERT INTO rank_series (id, tournament_id, played_at, best_of, team_a, team_b, score_a, score_b, wo_winner, note, created_at, created_by)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET tournament_id=excluded.tournament_id, played_at=excluded.played_at, best_of=excluded.best_of, team_a=excluded.team_a,
    team_b=excluded.team_b, score_a=excluded.score_a, score_b=excluded.score_b, wo_winner=excluded.wo_winner, note=excluded.note`)
    .bind(id, s.tournamentId, s.playedAt, s.bestOf, s.teamA, s.teamB, s.scoreA, s.scoreB, s.woWinner ?? null, s.note ?? "", now, userId).run();
  return null;
}

async function putAdjustment(env: Env, id: string, body: Record<string, unknown>, userId: string, now: number): Promise<Response | null> {
  const a: Partial<RankAdjustment> = { teamId: body.teamId as string, effectiveAt: body.effectiveAt as number, rating: body.rating as number, reason: str(body.reason) };
  const error = validateAdjustment(a, (await ids(env)).teams, now);
  if (error) return json({ code: error }, 400);
  await env.DB.prepare(`INSERT INTO rank_adjustments (id, team_id, effective_at, rating, reason, created_at, created_by) VALUES (?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET team_id=excluded.team_id, effective_at=excluded.effective_at, rating=excluded.rating, reason=excluded.reason`)
    .bind(id, a.teamId, a.effectiveAt, a.rating, a.reason, now, userId).run();
  return null;
}

/** Time ou torneio com séries não sai (RESTRICT na migration): o Editor oferece desativar. */
async function remove(env: Env, kind: string, id: string): Promise<Response | null> {
  if (kind === "teams") {
    const used = await env.DB.prepare("SELECT 1 FROM rank_series WHERE team_a = ?1 OR team_b = ?1 OR wo_winner = ?1 LIMIT 1").bind(id).first();
    if (used) return json({ code: "in-use" }, 409);
    await env.DB.prepare("DELETE FROM rank_teams WHERE id = ?").bind(id).run();
  } else if (kind === "tournaments") {
    if (await env.DB.prepare("SELECT 1 FROM rank_series WHERE tournament_id = ? LIMIT 1").bind(id).first()) return json({ code: "in-use" }, 409);
    await env.DB.prepare("DELETE FROM rank_tournaments WHERE id = ?").bind(id).run();
  } else if (kind === "series") {
    await env.DB.prepare("DELETE FROM rank_series WHERE id = ?").bind(id).run();
  } else {
    await env.DB.prepare("DELETE FROM rank_adjustments WHERE id = ?").bind(id).run();
  }
  return null;
}

const KINDS = ["teams", "tournaments", "series", "adjustments"];

/**
 * Ranking dos times. `rest` é o caminho depois de /api/rank.
 * Público: GET "" (último retrato, sem histórico) e GET teams/<id> (um time com histórico).
 * Admin: GET admin, POST refresh, PUT/DELETE <teams|tournaments|series|adjustments>/<id>. Escritas devolvem o GET admin atualizado.
 */
export async function rank(env: Env, request: Request, rest: string): Promise<Response> {
  const [kind, rawId, extra] = rest.split("/");
  let id = "";
  try { id = decodeURIComponent(rawId ?? ""); } catch { return json({ code: "id" }, 400); }
  if (extra !== undefined) return json({ code: "not-found" }, 404);

  if (request.method === "GET" && kind === "") {
    const snapshot = await latestSnapshot(env);
    if (!snapshot) return json(null, 200, "public, max-age=60");
    return json({ ...snapshot, standings: snapshot.standings.map((s) => ({ ...s, history: [] })) }, 200, "public, max-age=60");
  }
  if (request.method === "GET" && kind === "teams" && id) {
    const snapshot = await latestSnapshot(env);
    const team = snapshot?.standings.find((s) => s.teamId === id);
    return team ? json({ day: snapshot!.day, team }, 200, "public, max-age=60") : json({ code: "not-found" }, 404);
  }

  const isAdminRoute = (kind === "admin" && !id) || (kind === "refresh" && !id) || (KINDS.includes(kind) && id);
  if (!isAdminRoute) return json({ code: "not-found" }, 404);
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (!user.admin) return json({ code: "forbidden" }, 403);

  if (kind === "admin") return request.method === "GET" ? json(await adminPayload(env)) : json({ code: "method" }, 405);
  if (kind === "refresh") {
    if (request.method !== "POST") return json({ code: "method" }, 405);
    await refreshRankSnapshot(env);
    return json(await adminPayload(env));
  }
  if (!ID_RE.test(id)) return json({ code: "id" }, 400);

  let failed: Response | null;
  if (request.method === "DELETE") {
    failed = await remove(env, kind, id);
  } else if (request.method === "PUT") {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return json({ code: "body" }, 400);
    const b = body as Record<string, unknown>;
    const now = Math.floor(Date.now() / 1000);
    if (kind === "teams") failed = await putTeam(env, id, b);
    else if (kind === "tournaments") failed = await putTournament(env, id, b);
    else if (kind === "series") failed = await putSeries(env, id, b, user.id, now);
    else failed = await putAdjustment(env, id, b, user.id, now);
  } else {
    return json({ code: "method" }, 405);
  }
  return failed ?? json(await adminPayload(env));
}

import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { RANK_PATH, type RankSnapshot } from "../../src/lib/rank";
import type { RankAdminPayload } from "../../src/rank";

const ADMIN_TWITCH = "190835130";
const NOW = () => Math.floor(Date.now() / 1000);

function call(method: string, path: string, cookie?: string, body?: unknown) {
  const headers = new Headers({ origin: "http://test" });
  if (cookie) headers.set("cookie", cookie);
  if (body !== undefined) headers.set("content-type", "application/json");
  return SELF.fetch(`http://test${RANK_PATH}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}
const admin = async () => (await login("adm", ["twitch"], ADMIN_TWITCH)).cookie;

async function seed(cookie: string) {
  await call("PUT", "/teams/a", cookie, { name: "Alpha", tag: "ALP", region: "Europa" });
  await call("PUT", "/teams/b", cookie, { name: "Bravo", region: "América do Sul", startRating: 1600 });
  await call("PUT", "/tournaments/weekly", cookie, { name: "Semanal", weight: 1 });
}

describe("Ranking: API", () => {
  beforeEach(async () => {
    await env.DB.batch(["rank_series", "rank_adjustments", "rank_teams", "rank_tournaments", "rank_snapshots", "tournament_dates", "tournaments"]
      .map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
  });

  it("o ranking público começa vazio", async () => {
    const r = await call("GET", "");
    expect(r.status).toBe(200);
    expect(await r.json()).toBeNull();
  });

  it("escrita e dados do Editor só para admin; origem de fora é recusada", async () => {
    expect((await call("GET", "/admin")).status).toBe(401);
    expect((await call("PUT", "/teams/a", undefined, { name: "A", region: "Europa" })).status).toBe(401);
    const { cookie } = await login("fan");
    expect((await call("GET", "/admin", cookie)).status).toBe(403);
    expect((await call("POST", "/refresh", cookie)).status).toBe(403);
    expect((await call("DELETE", "/series/x", cookie)).status).toBe(403);
    const adm = await admin();
    const evil = await SELF.fetch(`http://test${RANK_PATH}/teams/a`, {
      method: "PUT", headers: { cookie: adm, origin: "https://evil.example", "content-type": "application/json" }, body: JSON.stringify({ name: "A", region: "Europa" }),
    });
    expect(evil.status).toBe(403);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rank_teams").first("n")).toBe(0);
  });

  it("cadastra time sem jogadores, com 1500 por padrão ou pontos editados", async () => {
    const cookie = await admin();
    await seed(cookie);
    const body = (await (await call("GET", "/admin", cookie)).json()) as RankAdminPayload;
    expect(body.data.teams).toEqual([
      { id: "a", name: "Alpha", tag: "ALP", region: "Europa", startRating: 1500, active: true },
      { id: "b", name: "Bravo", region: "América do Sul", startRating: 1600, active: true },
    ]);
    expect(body.data.tournaments).toEqual([{ id: "weekly", name: "Semanal", weight: 1 }]);
    expect(body.snapshot).toBeNull();
  });

  it("valida a entrada", async () => {
    const cookie = await admin();
    await seed(cookie);
    const codeOf = async (r: Response) => ({ status: r.status, code: ((await r.json()) as { code: string }).code });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, { name: "", region: "Europa" }))).toEqual({ status: 400, code: "name" });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, { name: "X", region: "Marte" }))).toEqual({ status: 400, code: "region" });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, { name: "X", region: "Europa", startRating: 99 }))).toEqual({ status: 400, code: "rating" });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, { name: "X", region: "Europa", logo: "https://evil/x.png" }))).toEqual({ status: 400, code: "logo" });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, { name: "X", region: "Europa", teamId: "nao-existe" }))).toEqual({ status: 400, code: "link" });
    expect(await codeOf(await call("PUT", "/tournaments/x", cookie, { name: "X", weight: 0 }))).toEqual({ status: 400, code: "weight" });
    const s = { tournamentId: "weekly", playedAt: NOW() - 60, bestOf: 3, teamA: "a", teamB: "b", scoreA: 2, scoreB: 1 };
    expect(await codeOf(await call("PUT", "/series/s1", cookie, { ...s, scoreA: 3 }))).toEqual({ status: 400, code: "score" });
    expect(await codeOf(await call("PUT", "/series/s1", cookie, { ...s, teamB: "a" }))).toEqual({ status: 400, code: "same-team" });
    expect(await codeOf(await call("PUT", "/series/s1", cookie, { ...s, playedAt: NOW() + 86_400 }))).toEqual({ status: 400, code: "date" });
    expect(await codeOf(await call("PUT", "/series/s1", cookie, { ...s, tournamentId: "nada" }))).toEqual({ status: 400, code: "tournament" });
    expect(await codeOf(await call("PUT", "/series/bad id", cookie, s))).toEqual({ status: 400, code: "id" });
    expect(await codeOf(await call("PUT", "/teams/x", cookie, "texto"))).toEqual({ status: 400, code: "body" });
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rank_series").first("n")).toBe(0);
  });

  it("lança, corrige e apaga série; W.O. grava placar 0–0", async () => {
    const cookie = await admin();
    await seed(cookie);
    const s = { tournamentId: "weekly", playedAt: NOW() - 3600, bestOf: 3, teamA: "a", teamB: "b", scoreA: 2, scoreB: 1, note: "final" };
    expect((await call("PUT", "/series/s1", cookie, s)).status).toBe(200);
    expect((await call("PUT", "/series/s1", cookie, { ...s, scoreA: 0, scoreB: 2 })).status).toBe(200);
    expect((await call("PUT", "/series/s2", cookie, { ...s, woWinner: "b", scoreA: undefined, scoreB: undefined })).status).toBe(200);
    const body = (await (await call("GET", "/admin", cookie)).json()) as RankAdminPayload;
    expect(body.data.series.map((x) => [x.id, x.scoreA, x.scoreB, x.woWinner ?? null])).toEqual([["s1", 0, 2, null], ["s2", 0, 0, "b"]]);
    expect((await call("DELETE", "/series/s2", cookie)).status).toBe(200);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rank_series").first("n")).toBe(1);
  });

  it("time ou torneio com série não é apagado (409); sem série é apagado com seus ajustes", async () => {
    const cookie = await admin();
    await seed(cookie);
    await call("PUT", "/teams/c", cookie, { name: "Charlie", region: "Ásia" });
    await call("PUT", "/adjustments/j1", cookie, { teamId: "c", effectiveAt: NOW() - 60, rating: 1400, reason: "troca de elenco" });
    await call("PUT", "/series/s1", cookie, { tournamentId: "weekly", playedAt: NOW() - 60, bestOf: 1, teamA: "a", teamB: "b", scoreA: 1, scoreB: 0 });
    expect((await call("DELETE", "/teams/a", cookie)).status).toBe(409);
    expect((await call("DELETE", "/tournaments/weekly", cookie)).status).toBe(409);
    expect((await call("DELETE", "/teams/c", cookie)).status).toBe(200);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rank_adjustments").first("n")).toBe(0);
    // desativar continua possível
    expect((await call("PUT", "/teams/a", cookie, { name: "Alpha", region: "Europa", active: false })).status).toBe(200);
  });

  it("atualizar agora grava o retrato; o público vê sem histórico e o time com histórico", async () => {
    const cookie = await admin();
    await seed(cookie);
    await call("PUT", "/series/s1", cookie, { tournamentId: "weekly", playedAt: NOW() - 60, bestOf: 3, teamA: "a", teamB: "b", scoreA: 2, scoreB: 0 });
    // antes do retrato, o público ainda não vê nada
    expect(await (await call("GET", "")).json()).toBeNull();
    const refreshed = (await (await call("POST", "/refresh", cookie)).json()) as RankAdminPayload;
    expect(refreshed.snapshot?.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);

    const snap = (await (await call("GET", "")).json()) as RankSnapshot;
    expect(snap.standings.map((s) => s.teamId)).toEqual(["b", "a"]);
    expect(snap.standings.every((s) => s.history.length === 0)).toBe(true);
    expect(snap.standings[1].wins).toBe(1);

    const one = (await (await call("GET", "/teams/a")).json()) as { team: RankSnapshot["standings"][number] };
    expect(one.team.history).toHaveLength(1);
    expect(one.team.history[0]).toMatchObject({ kind: "series", result: "win", score: [2, 0] });
    expect((await call("GET", "/teams/nada")).status).toBe(404);
  });
});

describe("Ranking: não mexe no que já existe", () => {
  beforeEach(async () => {
    await env.DB.batch(["rank_series", "rank_adjustments", "rank_teams", "rank_tournaments", "rank_snapshots", "tournament_dates", "tournaments"]
      .map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
  });

  it("apagar o time das cartas ligado só desfaz a ligação", async () => {
    const cookie = await admin();
    await env.DB.prepare("INSERT INTO teams (id, name, tag, region) VALUES ('t1', 'Team', 'TM', 'Europa')").run();
    expect((await call("PUT", "/teams/a", cookie, { name: "Alpha", region: "Europa", teamId: "t1" })).status).toBe(200);
    const del = await SELF.fetch("http://test/api/teams/t1", { method: "DELETE", headers: { cookie, origin: "http://test" } });
    expect(del.status).toBe(200);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM teams").first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT team_id FROM rank_teams WHERE id = 'a'").first("team_id")).toBeNull();
  });

  it("apagar o campeonato do calendário ligado só desfaz a ligação", async () => {
    const cookie = await admin();
    await env.DB.prepare("INSERT INTO tournaments (id, name) VALUES ('cal', 'Calendário')").run();
    expect((await call("PUT", "/tournaments/w", cookie, { name: "Semanal", weight: 1.5, tournamentId: "cal" })).status).toBe(200);
    const del = await SELF.fetch("http://test/api/tournaments/cal", { method: "DELETE", headers: { cookie, origin: "http://test" } });
    expect(del.status).toBe(200);
    expect(await env.DB.prepare("SELECT tournament_id FROM rank_tournaments WHERE id = 'w'").first("tournament_id")).toBeNull();
  });

  it("/api/data não ganha nem perde campos com o ranking cadastrado", async () => {
    const before = Object.keys((await (await SELF.fetch("http://test/api/data")).json()) as object).sort();
    const cookie = await admin();
    await seed(cookie);
    const after = Object.keys((await (await SELF.fetch("http://test/api/data")).json()) as object).sort();
    expect(after).toEqual(before);
  });
});

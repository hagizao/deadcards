import { env, SELF } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { login, seedPlayer } from "../helpers/fixtures";
import { defaultStreamConfig, type StreamOwner, type StreamPublic } from "../../src/lib/streamer";
import { streamerCachedApi, retryAfterSeconds } from "../../src/streamerApi";

const config = () => ({ ...defaultStreamConfig(), cards: ["p1", null] });
const call = (path: string, cookie?: string, body?: unknown, method = body === undefined ? "GET" : "POST") => SELF.fetch(`http://test/api/streamer${path}`, {
  method, headers: { ...(cookie ? { cookie } : {}), ...(body !== undefined ? { "content-type": "application/json" } : {}) }, body: body === undefined ? undefined : JSON.stringify(body),
});
const init = async (cookie: string) => (await call("/init", cookie, {})).json<StreamOwner>();
afterEach(() => vi.unstubAllGlobals());

describe("Streamer personal API", () => {
  it("requires login, scopes mutations to the session, rejects public writes and CSRF", async () => {
    expect((await call("/init", undefined, {})).status).toBe(401);
    expect((await call("/matches")).status).toBe(401);
    const a = await login("a"), b = await login("b");
    const one = await init(a.cookie), two = await init(b.cookie);
    expect(one.token).toMatch(/^[a-f0-9]{64}$/);
    expect(one.token).not.toBe(two.token);
    await seedPlayer();
    expect((await call("/publish", a.cookie, { revision: 0, config: config(), userId: b.userId, token: two.token })).status).toBe(200);
    expect(await (await call("", b.cookie)).json()).toMatchObject({ visible: false, revision: 0, snapshot: null });
    expect((await call(`/${b.userId}/publish`, a.cookie, { revision: 0, config: config() })).status).toBe(404);
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) expect((await call(`/public/${one.token}`, undefined, {}, method)).status).toBe(405);
    expect((await call("/publish", undefined, { revision: 1, config: config(), token: one.token })).status).toBe(401);
    expect((await SELF.fetch("http://test/api/streamer/hide", { method: "POST", headers: { cookie: a.cookie, origin: "https://evil.example" } })).status).toBe(403);
  });
  it("keeps preview/draft separate, freezes card values, persists hide/restore and rejects lost updates", async () => {
    const { cookie } = await login("owner");
    const owner = await init(cookie);
    await seedPlayer(); await seedPlayer("p2");
    const publicRead = () => call(`/public/${owner.token}`);
    const first = await (await call("/publish", cookie, { revision: 0, config: config() })).json<StreamOwner>();
    expect(first.visible).toBe(true);
    expect(first.snapshot?.players.map((p) => p.id)).toEqual(["p1"]);
    await call("/preview", cookie, { config: { ...config(), cards: ["p2", null] } });
    expect((await (await publicRead()).json<StreamPublic>()).snapshot?.players[0].id).toBe("p1");
    await env.DB.prepare("UPDATE players SET ovr = 99 WHERE id = 'p1'").run();
    expect((await (await publicRead()).json<StreamPublic>()).snapshot?.players[0].ovr).toBeUndefined();
    const hidden = await (await call("/hide", cookie, { revision: first.revision })).json<StreamOwner>();
    expect(hidden.visible).toBe(false);
    expect(await init(cookie)).toEqual(hidden);
    expect((await (await publicRead()).json<StreamPublic>()).visible).toBe(false);
    const restored = await (await call("/restore", cookie, { revision: hidden.revision })).json<StreamOwner>();
    expect(restored.snapshot).toEqual(first.snapshot);
    const changed = await (await call("/publish", cookie, { revision: restored.revision, config: { ...config(), cards: ["p2", null] } })).json<StreamOwner>();
    expect(changed.snapshot?.players[0].id).toBe("p2");
    expect((await call("/hide", cookie, { revision: first.revision })).status).toBe(409);
  });
  it("rotates without losing visibility and checks revocation before ETag", async () => {
    const { cookie } = await login("owner");
    const old = await init(cookie);
    const initial = await call(`/public/${old.token}`);
    expect(initial.headers.get("cache-control")).toContain("no-store");
    const etag = initial.headers.get("etag")!;
    expect((await SELF.fetch(`http://test/api/streamer/public/${old.token}`, { headers: { "if-none-match": etag } })).status).toBe(304);
    const next = await (await call("/rotate", cookie, { revision: 0 })).json<StreamOwner>();
    expect(next.visible).toBe(false);
    expect((await SELF.fetch(`http://test/api/streamer/public/${old.token}`, { headers: { "if-none-match": etag } })).status).toBe(404);
    const publicResponse = await (await call(`/public/${next.token}`)).json<Record<string, unknown>>();
    expect(Object.keys(publicResponse).sort()).toEqual(["revision", "snapshot", "visible"]);
    expect((await call("/public/bad")).status).toBe(404);
  });
  it("rejects invalid configurations, unknown and retired cards and oversized bodies", async () => {
    const { cookie } = await login("owner");
    await init(cookie); await seedPlayer();
    for (const patch of [{ scale: 999 }, { mode: "bad" }, { cards: ["missing", null] }, { mode: "match", participants: [] }, { cards: ["p1"] }, { x: null }]) {
      expect((await call("/publish", cookie, { revision: 0, config: { ...config(), ...patch } })).status).toBe(400);
    }
    await env.DB.prepare("UPDATE players SET extra_json = ? WHERE id = 'p1'").bind(JSON.stringify({ altHero: true, inactive: true, variantOf: "main" })).run();
    expect((await call("/publish", cookie, { revision: 0, config: config() })).status).toBe(400);
    expect((await call("/publish", cookie, { revision: 0, config: config(), padding: "x".repeat(70000) })).status).toBe(400);
    expect(await (await call("", cookie)).json()).toMatchObject({ revision: 0, visible: false });
  });
  it("publishes manual corrections and neutral slots without mutating player identities", async () => {
    const { cookie } = await login("owner");
    await init(cookie); await seedPlayer();
    const participants = Array.from({ length: 12 }, (_, i) => ({ id: `p${i}`, team: i < 6 ? 0 : 1, name: `Guest ${i}`, hero: "Haze", heroId: 2, accountId: null,
      cardId: i === 0 ? "p1" : null, binding: i === 0 ? "manual" : "pending", mismatch: i === 0, candidates: [] }));
    const response = await call("/publish", cookie, { revision: 0, config: { ...defaultStreamConfig(), mode: "match", participants } });
    expect(response.status).toBe(200);
    const owner = await response.json<StreamOwner>();
    expect(owner.snapshot?.config.participants).toHaveLength(12);
    expect(owner.snapshot?.players).toHaveLength(1);
    expect(await env.DB.prepare("SELECT name, extra_json FROM players WHERE id = 'p1'").first()).toEqual({ name: "Player", extra_json: "{}" });
  });
  it("reuses trusted account links and cached match sides, including an unavailable match", async () => {
    const { cookie } = await login("owner");
    await init(cookie); await seedPlayer();
    await env.DB.prepare("UPDATE players SET extra_json = ? WHERE id = 'p1'").bind('{"accountId":"76561197960265770"}').run();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO api_cache VALUES (?, ?, unixepoch())").bind("/v1/matches/active", JSON.stringify([{ match_id: 777, players: [{ account_id: 42, hero_id: 1, team_parsed: "Team1" }, { account_id: 100, hero_id: 2, team_parsed: "Team0" }] }])),
      env.DB.prepare("INSERT INTO api_cache VALUES (?, ?, unixepoch())").bind("/v1/assets/heroes", JSON.stringify([{ id: 1, name: "Abrams" }, { id: 2, name: "Haze" }])),
    ]);
    const list = await (await call("/matches", cookie)).json<{ matches: { matchId: string; participants: unknown[] }[] }>();
    expect(list.matches[0].participants).toMatchObject([{ team: 1, cardId: "p1", binding: "automatic" }, { team: 0, cardId: null, binding: "pending" }]);
    expect(list.matches.find((m) => m.matchId === "999")).toBeUndefined();
    expect(await (await call("", cookie)).json()).toMatchObject({ revision: 0, snapshot: null });
  });
  it("validates Steam identity at the admin write boundary", async () => {
    const { cookie } = await login("admin", ["twitch"], "190835130");
    const put = (accountId: unknown) => SELF.fetch("http://test/api/players/p1", { method: "PUT", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify({ name: "Player", teamId: "t1", stats: {}, accountId }) });
    expect((await put("nickname")).status).toBe(400);
    expect((await put("76561197960265770")).status).toBe(200);
    expect(JSON.parse((await env.DB.prepare("SELECT extra_json FROM players WHERE id = 'p1'").first<{ extra_json: string }>())!.extra_json).accountId).toBe("42");
  });
});

describe("Streamer external API cache", () => {
  it("shares fresh data and honors Retry-After while retaining stale data on errors", async () => {
    const fetcher = vi.fn(async () => Response.json([{ match_id: 777, players: [] }]));
    vi.stubGlobal("fetch", fetcher);
    expect((await streamerCachedApi(env, "/v1/matches/active")).stale).toBe(false);
    await streamerCachedApi(env, "/v1/matches/active");
    expect(fetcher).toHaveBeenCalledTimes(1);
    await env.DB.prepare("UPDATE api_cache SET fetched_at = 0").run();
    await env.DB.prepare("UPDATE api_cache_refresh SET next_attempt_at = 0").run();
    fetcher.mockImplementation(async () => new Response(null, { status: 429, headers: { "retry-after": "120" } }));
    const stale = await streamerCachedApi(env, "/v1/matches/active");
    expect(stale).toMatchObject({ stale: true, retryAfter: 120, data: [{ match_id: 777, players: [] }] });
    await streamerCachedApi(env, "/v1/matches/active");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(retryAfterSeconds(new Date(125000).toUTCString(), 5000)).toBe(120);
  });
  it("does not delete a publication when the API fails or the match disappears", async () => {
    const { cookie } = await login("owner");
    const owner = await init(cookie); await seedPlayer();
    await call("/publish", cookie, { revision: 0, config: config() });
    const before = await (await call(`/public/${owner.token}`)).json();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const failed = await streamerCachedApi(env, "/v1/matches/active");
    expect(failed).toMatchObject({ data: null, stale: true });
    expect(await (await call(`/public/${owner.token}`)).json()).toEqual(before);
  });
});

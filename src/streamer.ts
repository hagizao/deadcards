import { currentUser } from "./auth";
import type { Env } from "./worker";
import { imgUrl, parse, playerFromRow } from "./rows";
import { apiHeroes, streamerCachedApi } from "./streamerApi";
import { makeStreamSnapshot, normalizeMatches, streamCardIds, validateStreamConfig, type StreamConfig, type StreamOwner, type StreamSnapshot } from "./lib/streamer";
import { isRetired } from "./lib/cardKinds";
import type { HeroArt, Settings, Team } from "./lib/types";

type OverlayRow = { token: string; revision: number; visible: number; config_json: string | null; snapshot_json: string | null };
const noStore = { "cache-control": "no-store, private", "referrer-policy": "no-referrer", "x-content-type-options": "nosniff" };
const reply = (body: unknown, status = 200, headers = {}) => Response.json(body, { status, headers: { ...noStore, ...headers } });
const fail = (code: string, status = 400) => reply({ code }, status);
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, "0")).join("");
const ownerView = (r: OverlayRow): StreamOwner => ({ token: r.token, revision: r.revision, visible: !!r.visible,
  config: parse<StreamConfig | null>(r.config_json, null), snapshot: parse<StreamSnapshot | null>(r.snapshot_json, null) });

/** Enforce a real byte limit even for chunked requests. */
async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.startsWith("application/json") || !request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > 65536) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    const bytes = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const v: unknown = JSON.parse(new TextDecoder().decode(bytes));
    return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null;
  } catch { return null; }
}

async function snapshot(env: Env, config: StreamConfig): Promise<StreamSnapshot | null> {
  const ids = streamCardIds(config);
  const [cards, teams, heroes, tiers, cachedHeroes] = await env.DB.batch<Record<string, string | number | null>>([
    env.DB.prepare("SELECT * FROM players WHERE id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(ids)),
    env.DB.prepare("SELECT * FROM teams WHERE id IN (SELECT team_id FROM players WHERE id IN (SELECT value FROM json_each(?)))").bind(JSON.stringify(ids)),
    env.DB.prepare("SELECT * FROM heroes"),
    env.DB.prepare("SELECT value_json FROM settings WHERE key = 'tierConfig'"),
    env.DB.prepare("SELECT body FROM api_cache WHERE cache_key = '/v1/assets/heroes'"),
  ]);
  const players = (cards.results as Record<string, string | number | null>[]).map(playerFromRow);
  if (players.length !== ids.length || players.some(isRetired)) return null;
  const art: Record<string, HeroArt> = {};
  // Use the same cached fallback art as the site; publication never depends on the external API being up.
  for (const h of apiHeroes(parse(cachedHeroes.results[0]?.body as string | null, []))) {
    const url = h.images?.icon_hero_card_webp;
    if (typeof url === "string") art[h.name] = { name: h.name, url, zoom: 100, x: 50, y: 20 };
  }
  for (const row of heroes.results) {
    const h = row as { name: string; image_key: string; zoom: number; x: number; y: number };
    art[h.name] = { name: h.name, url: imgUrl(h.image_key) ?? "", zoom: h.zoom, x: h.x, y: h.y };
  }
  const teamList = teams.results.map((t) => ({ id: t.id, name: t.name, tag: t.tag, region: t.region, logo: imgUrl(t.logo_key as string | null) })) as Team[];
  return makeStreamSnapshot(config, { players, teams: teamList, heroes: art, settings: { tierConfig: parse<Settings["tierConfig"]>(tiers.results[0]?.value_json as string | null, undefined) } });
}

/** Personal feature: like favorites/profile cards, authentication (not admin) scopes every write to user.id. */
export async function streamer(env: Env, request: Request, path: string): Promise<Response> {
  const publicMatch = /^\/public\/([a-f0-9]{64})$/.exec(path);
  if (path.startsWith("/public/")) {
    if (request.method !== "GET") return fail("method", 405);
    if (!publicMatch) return fail("revoked", 404);
    // Authorization precedes ETag handling; cached/revoked tokens can never get a 304.
    const row = await env.DB.prepare("SELECT revision, visible, snapshot_json FROM streamer_overlays WHERE token = ?").bind(publicMatch[1]).first<Pick<OverlayRow, "revision" | "visible" | "snapshot_json">>();
    if (!row) return fail("revoked", 404);
    const etag = `"stream-${row.revision}"`;
    if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { ...noStore, etag } });
    return reply({ revision: row.revision, visible: !!row.visible, snapshot: parse(row.snapshot_json, null) }, 200, { etag });
  }
  if (!["", "/init", "/publish", "/hide", "/restore", "/rotate", "/matches", "/preview"].includes(path)) return fail("not_found", 404);
  const method = path === "" || path === "/matches" ? "GET" : "POST";
  if (request.method !== method) return fail("method", 405);
  const user = await currentUser(env, request);
  if (!user) return fail("auth", 401);
  if (path === "/matches") {
    const [matches, heroes, rows] = await Promise.all([
      streamerCachedApi(env, "/v1/matches/active"), streamerCachedApi(env, "/v1/assets/heroes"),
      env.DB.prepare("SELECT * FROM players").all<Record<string, string | number | null>>(),
    ]);
    const list = apiHeroes(heroes.data);
    return reply({ matches: normalizeMatches(matches.data ?? [], list, rows.results.map(playerFromRow)), stale: matches.stale,
      retryAfter: matches.retryAfter, fetchedAt: matches.fetchedAt, heroesAvailable: list.length > 0 }, 200, { "retry-after": String(matches.retryAfter) });
  }
  if (path === "/init") {
    await env.DB.prepare("INSERT INTO streamer_overlays (user_id, token) VALUES (?, ?) ON CONFLICT(user_id) DO NOTHING").bind(user.id, newToken()).run();
  }
  const row = await env.DB.prepare("SELECT token, revision, visible, config_json, snapshot_json FROM streamer_overlays WHERE user_id = ?").bind(user.id).first<OverlayRow>();
  if (!row) return fail("not_initialized", 404);
  if (path === "" || path === "/init") return reply(ownerView(row));
  const body = await readBody(request);
  if (!body) return fail("invalid");
  if (path === "/preview") {
    const config = validateStreamConfig(body.config);
    if (!config) return fail("invalid");
    const preview = await snapshot(env, config);
    return preview ? reply(preview) : fail("card_missing");
  }
  if (!Number.isSafeInteger(body.revision) || body.revision !== row.revision) return fail("conflict", 409);
  let statement: D1PreparedStatement;
  if (path === "/publish") {
    const config = validateStreamConfig(body.config);
    if (!config) return fail("invalid");
    const published = await snapshot(env, config);
    if (!published) return fail("card_missing");
    statement = env.DB.prepare("UPDATE streamer_overlays SET config_json = ?, snapshot_json = ?, visible = 1, revision = revision + 1, updated_at = unixepoch() WHERE user_id = ? AND revision = ? RETURNING *")
      .bind(JSON.stringify(config), JSON.stringify(published), user.id, row.revision);
  } else if (path === "/rotate") {
    statement = env.DB.prepare("UPDATE streamer_overlays SET token = ?, revision = revision + 1, updated_at = unixepoch() WHERE user_id = ? AND revision = ? RETURNING *").bind(newToken(), user.id, row.revision);
  } else {
    if (path === "/restore" && !row.snapshot_json) return fail("empty");
    statement = env.DB.prepare("UPDATE streamer_overlays SET visible = ?, revision = revision + 1, updated_at = unixepoch() WHERE user_id = ? AND revision = ? RETURNING *").bind(path === "/restore" ? 1 : 0, user.id, row.revision);
  }
  const updated = await statement.first<OverlayRow>();
  return updated ? reply(ownerView(updated)) : fail("conflict", 409);
}

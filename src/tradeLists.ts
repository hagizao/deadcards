import { currentUser } from "./auth";
import type { TradeLists, TradeMatch } from "./lib/trades";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
const bad = (code: string, status = 400) => json({ code }, status);

async function readLists(env: Env, userId: string): Promise<TradeLists> {
  const rows = await env.DB.prepare(`SELECT l.player_id, l.kind FROM user_trade_lists l
    JOIN players p ON p.id = l.player_id
    WHERE l.user_id = ?1 AND COALESCE(json_extract(p.extra_json, '$.inactive'), 0) <> 1
      AND ((l.kind = 'offered' AND EXISTS (SELECT 1 FROM user_cards WHERE user_id = ?1 AND player_id = l.player_id))
        OR (l.kind = 'wanted' AND NOT EXISTS (SELECT 1 FROM user_cards WHERE user_id = ?1 AND player_id = l.player_id)))
    ORDER BY l.created_at DESC, l.player_id`).bind(userId).all<{ player_id: string; kind: keyof TradeLists }>();
  const lists: TradeLists = { wanted: [], offered: [] };
  rows.results.forEach((row) => lists[row.kind].push(row.player_id));
  return lists;
}

async function matches(env: Env, userId: string, request: Request) {
  const before = new URL(request.url).searchParams.get("after") ?? "";
  if (before.length > 512) return bad("invalid");
  const rows = await env.DB.prepare(`WITH matches AS (
    SELECT other.id || ':' || mine.player_id || ':' || theirs.player_id AS key, other.name, h.handle,
      mine.player_id AS give, theirs.player_id AS receive
    FROM user_trade_lists want
    JOIN user_trade_lists theirs ON theirs.player_id = want.player_id AND theirs.kind = 'offered' AND theirs.user_id <> ?1
    JOIN user_trade_lists other_wants ON other_wants.user_id = theirs.user_id AND other_wants.kind = 'wanted'
    JOIN user_trade_lists mine ON mine.user_id = ?1 AND mine.kind = 'offered' AND mine.player_id = other_wants.player_id
    JOIN user_cards own_mine ON own_mine.user_id = ?1 AND own_mine.player_id = mine.player_id
    JOIN user_cards own_theirs ON own_theirs.user_id = theirs.user_id AND own_theirs.player_id = theirs.player_id
    JOIN players give ON give.id = mine.player_id
    JOIN players receive ON receive.id = theirs.player_id
    JOIN "user" other ON other.id = theirs.user_id
    JOIN profile_handles h ON h.user_id = other.id
    WHERE want.user_id = ?1 AND want.kind = 'wanted'
      AND COALESCE(json_extract(give.extra_json, '$.inactive'), 0) <> 1
      AND COALESCE(json_extract(receive.extra_json, '$.inactive'), 0) <> 1
      AND NOT EXISTS (SELECT 1 FROM user_cards WHERE user_id = ?1 AND player_id = theirs.player_id)
      AND NOT EXISTS (SELECT 1 FROM user_cards WHERE user_id = theirs.user_id AND player_id = mine.player_id)
  ) SELECT * FROM matches WHERE key > ?2 ORDER BY key LIMIT 21`).bind(userId, before).all<TradeMatch>();
  const list = rows.results.slice(0, 20);
  return json({ matches: list, next: rows.results.length > 20 ? list[19].key : null });
}

/** Listas são públicas por perfil; só a própria sessão pode alterá-las ou consultar suas sugestões. */
export async function tradeLists(env: Env, request: Request, rest: string) {
  if (request.method === "GET" && rest && rest !== "matches") {
    let key: string;
    try { key = decodeURIComponent(rest).replace(/^@/, ""); } catch { return bad("invalid"); }
    if (!/^[a-z0-9._-]{1,64}$/i.test(key)) return bad("invalid");
    const row = await env.DB.prepare('SELECT u.id FROM "user" u LEFT JOIN profile_handles h ON h.user_id = u.id WHERE u.id = ?1 OR h.handle = ?2').bind(key, key.toLowerCase()).first<{ id: string }>();
    return row ? json(await readLists(env, row.id)) : bad("not_found", 404);
  }
  const user = await currentUser(env, request);
  if (!user) return bad("login", 401);
  if (rest === "matches" && request.method === "GET") return matches(env, user.id, request);
  if (rest) return bad("not_found", 404);
  if (request.method === "GET") return json(await readLists(env, user.id));
  if (request.method !== "PUT") return bad("method", 405);
  const input = await request.json<{ playerId?: unknown; kind?: unknown; enabled?: unknown }>().catch(() => null);
  if (!input || typeof input.playerId !== "string" || !/^[\w-]{1,64}$/.test(input.playerId)
    || (input.kind !== "wanted" && input.kind !== "offered") || typeof input.enabled !== "boolean") return bad("invalid");
  if (!input.enabled) {
    await env.DB.prepare("DELETE FROM user_trade_lists WHERE user_id = ? AND player_id = ? AND kind = ?").bind(user.id, input.playerId, input.kind).run();
  } else {
    const result = await env.DB.prepare(`INSERT INTO user_trade_lists (user_id, player_id, kind)
      SELECT ?1, p.id, ?3 FROM players p WHERE p.id = ?2 AND COALESCE(json_extract(p.extra_json, '$.inactive'), 0) <> 1
      AND CASE WHEN ?3 = 'offered' THEN EXISTS (SELECT 1 FROM user_cards WHERE user_id = ?1 AND player_id = p.id)
        ELSE NOT EXISTS (SELECT 1 FROM user_cards WHERE user_id = ?1 AND player_id = p.id) END
      ON CONFLICT(user_id, player_id, kind) DO UPDATE SET kind = excluded.kind`).bind(user.id, input.playerId, input.kind).run();
    if (!result.meta.changes) return bad("unavailable", 409);
  }
  return json(await readLists(env, user.id));
}

import { currentUser } from "./auth";
import { handleOf } from "./handles";
import { RESTART, xpAt } from "./lib/idle/level";
import { ERA } from "./lib/idle/save";
import type { Env } from "./worker";

export const LINK_PROVIDERS = ["twitch", "google"] as const;
type Provider = (typeof LINK_PROVIDERS)[number];

const COOKIE = "dc_link";
const TTL_MS = 10 * 60 * 1000;
const SESSION_COOKIES = ["better-auth.session_token", "better-auth.session_data", "__Secure-better-auth.session_token", "__Secure-better-auth.session_data"];

const macKey = (env: Env) =>
  crypto.subtle.importKey("raw", new TextEncoder().encode(env.BETTER_AUTH_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

async function sign(env: Env, value: string) {
  const mac = await crypto.subtle.sign("HMAC", await macKey(env), new TextEncoder().encode(`link:${value}`));
  return btoa(String.fromCharCode(...new Uint8Array(mac))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c]!);
}

// verify compara em tempo constante, ao contrário de !== entre strings
async function verify(env: Env, value: string, mac: string) {
  let bytes: Uint8Array<ArrayBuffer>;
  try { bytes = Uint8Array.from(atob(mac.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)); } catch { return false; }
  return crypto.subtle.verify("HMAC", await macKey(env), bytes, new TextEncoder().encode(`link:${value}`));
}

function cookie(request: Request, name: string, value: string, maxAge: number) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function readCookie(request: Request, name: string) {
  return request.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
}

async function readLink(env: Env, request: Request) {
  const [userId, provider, exp, mac] = readCookie(request, COOKIE)?.split(".") ?? [];
  if (!userId || !provider || !exp || !mac || Number(exp) < Date.now()) return null;
  if (!await verify(env, `${userId}.${provider}.${exp}`, mac)) return null;
  return { userId, provider, startedAt: Number(exp) - TTL_MS };
}

const json = (body: unknown, status = 200, cookies: string[] = []) => {
  const headers = new Headers({ "cache-control": "no-store" });
  cookies.forEach((c) => headers.append("set-cookie", c));
  return Response.json(body, { status, headers });
};

// Joining needs proof of both sides: the signed cookie is issued to the logged-in user A, and the
// finish call runs after the same browser signed in with the other provider as user B.
export async function accountLink(env: Env, request: Request, step: string): Promise<Response> {
  if (request.method !== "POST") return json({ code: "method" }, 405);
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);

  if (step === "start") {
    const body = await request.json<{ provider?: unknown }>().catch(() => null);
    const provider = body?.provider;
    if (!LINK_PROVIDERS.includes(provider as Provider)) return json({ code: "invalid_provider" }, 400);
    const value = `${user.id}.${provider}.${Date.now() + TTL_MS}`;
    return json({ ok: true }, 200, [cookie(request, COOKIE, `${value}.${await sign(env, value)}`, TTL_MS / 1000)]);
  }
  if (step !== "finish") return json({ code: "not_found" }, 404);

  const link = await readLink(env, request);
  const clear = cookie(request, COOKIE, "", 0);
  if (!link) return json({ code: "expired" }, 400, [clear]);
  const target = link.userId;
  const source = user.id;
  if (source === target) return json({ merged: false, profile: await handleOf(env, target) ?? target }, 200, [clear]);
  if (!await env.DB.prepare(`SELECT 1 FROM "user" WHERE id = ?`).bind(target).first()) return json({ code: "expired" }, 400, [clear]);

  const [created, logins, cards] = await env.DB.batch<{ v: string | number }>([
    env.DB.prepare(`SELECT "createdAt" AS v FROM "user" WHERE id = ?`).bind(source),
    env.DB.prepare(`SELECT COUNT(DISTINCT "providerId") AS v FROM "account" WHERE "userId" = ?`).bind(source),
    env.DB.prepare("SELECT COUNT(*) AS v FROM user_cards WHERE user_id = ?").bind(source),
  ]);
  if (Number(logins.results[0]?.v) > 1) return json({ code: "already_linked" }, 409, [clear]);
  // The provider can skip its login screen, so an account that existed before this link started may belong to
  // someone else signed in on the same browser: it only joins after the user confirms.
  const fresh = Date.parse(String(created.results[0]?.v)) >= link.startedAt;
  const body = await request.json<{ confirm?: unknown }>().catch(() => null);
  if (!fresh && body?.confirm !== true) return json({ code: "confirm", name: user.name, cards: Number(cards.results[0]?.v) }, 409);

  const now = new Date().toISOString();
  const noCard = "NOT EXISTS (SELECT 1 FROM profile_cards WHERE user_id = ?1)";
  // recomeçar zera o xp da carta: cada recomeço conta o mínimo que ele pede, como em fair.ts
  const fought = (save: "s" | "t") => `(SELECT TOTAL(IFNULL(json_extract(value, '$.xp'), 0) + IFNULL(json_extract(value, '$.again'), 0) * ?3) FROM json_each(${save}.save_json, '$.cards') WHERE json_extract(${save}.save_json, '$.era') = ${ERA})`;
  await env.DB.batch([
    env.DB.prepare("PRAGMA defer_foreign_keys = on"),
    // Moved logins get a fresh createdAt so the target's original first login still decides admin.
    env.DB.prepare(`UPDATE "account" SET "userId" = ?1, "createdAt" = ?3, "updatedAt" = ?3 WHERE "userId" = ?2`).bind(target, source, now),
    env.DB.prepare("INSERT OR IGNORE INTO user_cards (user_id, player_id, redeemed_at) SELECT ?1, player_id, redeemed_at FROM user_cards WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("DELETE FROM user_cards WHERE user_id = ?").bind(source),
    env.DB.prepare("INSERT OR IGNORE INTO user_favorites (user_id, player_id, created_at) SELECT ?1, player_id, created_at FROM user_favorites WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("DELETE FROM user_favorites WHERE user_id = ?").bind(source),
    env.DB.prepare(`UPDATE profile_card_history SET user_id = ?1 WHERE user_id = ?2 AND ${noCard}`).bind(target, source),
    env.DB.prepare(`UPDATE profile_cards SET user_id = ?1 WHERE user_id = ?2 AND ${noCard}`).bind(target, source),
    env.DB.prepare("UPDATE profile_handles SET user_id = ?1 WHERE user_id = ?2 AND NOT EXISTS (SELECT 1 FROM profile_handles WHERE user_id = ?1)").bind(target, source),
    // um pack por código por pessoa: o repetido fica na conta apagada e some com ela
    env.DB.prepare("UPDATE OR IGNORE user_packs SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE pack_openings SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    // resgate diário: as duas com sequência viram uma (vale a maior, o maior recorde e a soma dos ciclos); senão a da outra vem inteira
    env.DB.prepare(`UPDATE daily_streaks AS t SET
        streak = MAX(t.streak, s.streak),
        last_day = MAX(t.last_day, s.last_day), best = MAX(t.best, s.best), cycles = t.cycles + s.cycles, updated_at = unixepoch()
      FROM daily_streaks AS s WHERE t.user_id = ?1 AND s.user_id = ?2`).bind(target, source),
    env.DB.prepare("UPDATE OR IGNORE daily_streaks SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    // Cards Game: fica o save de quem lutou mais
    env.DB.prepare(`DELETE FROM idle_saves AS t WHERE t.user_id = ?1 AND EXISTS (SELECT 1 FROM idle_saves s WHERE s.user_id = ?2
      AND ${fought("s")} > ${fought("t")})`).bind(target, source, xpAt(RESTART.early)),
    env.DB.prepare("UPDATE OR IGNORE idle_saves SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE OR IGNORE idle_widgets SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    // ranking do Cards Game: em cada semana fica a maior onda das duas
    env.DB.prepare(`INSERT INTO idle_weeks (week, user_id, wave, at) SELECT week, ?1, wave, at FROM idle_weeks WHERE user_id = ?2
      ON CONFLICT(week, user_id) DO UPDATE SET wave = excluded.wave, at = excluded.at WHERE excluded.wave > wave`).bind(target, source),
    // artista: o selo, as cartas com a arte e as curtidas dadas e recebidas vêm junto (o que repete fica e some com a conta apagada)
    env.DB.prepare("INSERT OR IGNORE INTO artists (user_id, created_at) SELECT ?1, created_at FROM artists WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE card_artists SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE OR IGNORE card_likes SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE OR IGNORE profile_likes SET user_id = ?1 WHERE user_id = ?2").bind(target, source),
    env.DB.prepare("UPDATE OR IGNORE profile_likes SET artist_id = ?1 WHERE artist_id = ?2").bind(target, source),
    // juntas, a conta pode ter curtido a si mesma: essas saem
    env.DB.prepare("DELETE FROM profile_likes WHERE user_id = ?1 AND artist_id = ?1").bind(target),
    env.DB.prepare("DELETE FROM card_likes WHERE user_id = ?1 AND player_id IN (SELECT player_id FROM card_artists WHERE user_id = ?1)").bind(target),
    env.DB.prepare(`DELETE FROM "user" WHERE id = ?`).bind(source),
  ]);
  return json(
    { merged: true, provider: link.provider, profile: await handleOf(env, target) ?? target },
    200,
    [clear, ...SESSION_COOKIES.map((name) => cookie(request, name, "", 0))],
  );
}

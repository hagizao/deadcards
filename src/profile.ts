import { artistInfo } from "./artists";
import { profileStreak } from "./daily";
import { currentUser } from "./auth";
import type { Env } from "./worker";
import { sniffImage } from "./artSubmissions";
import { showcaseOf } from "./lib/idle/front";
import { parseSave } from "./lib/idle/save";
import { MAX_FAVORITES, PROFILE_ART_MAX_BYTES, parseProfileCard, profileArtPrefix, type ProfileCard, type ProfileCardState, type PublicProfile } from "./lib/profile";

const HISTORY_LIMIT = 20;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

async function readProfile(env: Env, userId: string): Promise<ProfileCardState> {
  const { results } = await env.DB.prepare("SELECT id, snapshot, updated_at FROM profile_card_history WHERE user_id = ? ORDER BY id DESC LIMIT ?")
    .bind(userId, HISTORY_LIMIT).all<{ id: number; snapshot: string; updated_at: number }>();
  return { history: results.map((row) => ({ id: row.id, card: JSON.parse(row.snapshot) as ProfileCard, updatedAt: row.updated_at })) };
}

export async function profileCard(env: Env, request: Request): Promise<Response> {
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (request.method === "GET") return json(await readProfile(env, user.id));
  if (request.method !== "PUT") return json({ code: "method" }, 405);

  const card = parseProfileCard(await request.json().catch(() => null));
  if (!card) return json({ code: "invalid_card" }, 400);
  if (card.art || card.frame) {
    // arte própria e moldura são só de artista (a arte, só a que a própria conta enviou);
    // quem deixou de ser artista pode manter a arte e a moldura que já tinha, sem trocar.
    // A arte que já está na carta pode ter vindo de uma conta mesclada nesta (outro prefixo): ela pode ficar
    const kept = await env.DB.prepare("SELECT json_extract(snapshot, '$.art.url') AS url, json_extract(snapshot, '$.frame') AS frame FROM profile_cards WHERE user_id = ?")
      .bind(user.id).first<{ url: string | null; frame: string | null }>();
    if (card.art && card.art.url !== kept?.url && !card.art.url.startsWith(profileArtPrefix(user.id))) return json({ code: "invalid_card" }, 400);
    const changed = (card.art && kept?.url !== card.art.url) || (card.frame && kept?.frame !== JSON.stringify(card.frame));
    if (changed && !(await isArtist(env, user.id))) return json({ code: "not_artist" }, 403);
  }
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO profile_cards (user_id, snapshot, updated_at) VALUES (?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET snapshot = excluded.snapshot, updated_at = excluded.updated_at
      WHERE profile_cards.snapshot <> excluded.snapshot`).bind(user.id, JSON.stringify(card), Date.now()),
    // o histórico só mostra as últimas HISTORY_LIMIT; o resto não fica crescendo no D1
    env.DB.prepare(`DELETE FROM profile_card_history WHERE user_id = ?1
      AND id NOT IN (SELECT id FROM profile_card_history WHERE user_id = ?1 ORDER BY id DESC LIMIT ?2)`).bind(user.id, HISTORY_LIMIT),
  ]);
  return json(await readProfile(env, user.id));
}

export async function publicProfile(env: Env, key: string): Promise<Response> {
  if (!/^@?[A-Za-z0-9._-]{1,64}$/.test(key)) return json({ code: "not_found" }, 404);
  const handle = key.replace(/^@/, "");
  const userId = await env.DB.prepare("SELECT user_id FROM profile_handles WHERE handle = ?").bind(handle).first<string>("user_id") ?? handle;
  const [user, card, cards, favorites, game] = await env.DB.batch<{ save_json?: string; name?: string; image?: string | null; handle?: string | null; snapshot?: string; player_id?: string }>([
    env.DB.prepare(`SELECT u.name, u.image, h.handle FROM "user" u LEFT JOIN profile_handles h ON h.user_id = u.id WHERE u.id = ?`).bind(userId),
    env.DB.prepare("SELECT snapshot FROM profile_cards WHERE user_id = ?").bind(userId),
    env.DB.prepare("SELECT player_id FROM user_cards WHERE user_id = ? ORDER BY redeemed_at DESC").bind(userId),
    favoritesQuery(env, userId),
    env.DB.prepare("SELECT save_json FROM idle_saves WHERE user_id = ?").bind(userId),
  ]);
  const row = user.results[0];
  if (!row) return json({ code: "not_found" }, 404);
  const result: PublicProfile = {
    id: userId,
    handle: row.handle ?? null,
    name: row.name!,
    image: row.image ?? null,
    card: card.results[0] ? JSON.parse(card.results[0].snapshot!) as ProfileCard : null,
    cards: cards.results.map((r) => r.player_id!),
    favorites: favorites.results.map((r) => r.player_id!),
    artist: await artistInfo(env, userId),
    streak: await profileStreak(env, userId),
    idle: game.results[0] ? showcaseOf(parseSave(game.results[0].save_json!)) : null,
  };
  return Response.json(result, { headers: { "cache-control": "no-store" } });
}

const favoritesQuery = (env: Env, userId: string) =>
  // quem já tinha mais que o limite mostra só as mais recentes; tirar uma libera a próxima
  env.DB.prepare("SELECT player_id FROM user_favorites WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ?").bind(userId, MAX_FAVORITES);

export async function favorite(env: Env, request: Request, playerId: string): Promise<Response> {
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (request.method !== "PUT" && request.method !== "DELETE") return json({ code: "method" }, 405);

  if (request.method === "DELETE") {
    await env.DB.prepare("DELETE FROM user_favorites WHERE user_id = ? AND player_id = ?").bind(user.id, playerId).run();
  } else {
    // o limite vai na mesma instrução do insert: dois cliques ao mesmo tempo não passam de MAX_FAVORITES
    const { meta } = await env.DB.prepare(`INSERT OR IGNORE INTO user_favorites (user_id, player_id)
      SELECT user_id, player_id FROM user_cards WHERE user_id = ? AND player_id = ?
      AND (SELECT COUNT(*) FROM user_favorites WHERE user_id = ?) < ?`)
      .bind(user.id, playerId, user.id, MAX_FAVORITES).run();
    if (!meta.changes && !(await env.DB.prepare("SELECT 1 FROM user_favorites WHERE user_id = ? AND player_id = ?").bind(user.id, playerId).first())) {
      const owned = await env.DB.prepare("SELECT 1 FROM user_cards WHERE user_id = ? AND player_id = ?").bind(user.id, playerId).first();
      return owned ? json({ code: "limit" }, 409) : json({ code: "not_owned" }, 404);
    }
  }
  const { results } = await favoritesQuery(env, user.id).all<{ player_id: string }>();
  return json({ favorites: results.map((r) => r.player_id) });
}

const isArtist = async (env: Env, userId: string) => !!(await env.DB.prepare("SELECT 1 FROM artists WHERE user_id = ?").bind(userId).first());

/** POST com a imagem no campo `image`: guarda a arte da carta de perfil no R2 e devolve o endereço. Só artistas. */
export async function profileArt(env: Env, request: Request): Promise<Response> {
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (request.method !== "POST") return json({ code: "method" }, 405);
  if (!(await isArtist(env, user.id))) return json({ code: "not_artist" }, 403);
  // o tamanho vem antes de ler o corpo: um envio enorme não chega a ser lido
  const length = Number(request.headers.get("content-length"));
  if (!length || length > PROFILE_ART_MAX_BYTES + 64 * 1024) return json({ code: "invalid_image" }, 413);
  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!file || typeof file === "string") return json({ code: "invalid_image" }, 400);
  const buf = await file.arrayBuffer();
  const kind = buf.byteLength && buf.byteLength <= PROFILE_ART_MAX_BYTES ? sniffImage(buf) : null;
  if (!kind) return json({ code: "invalid_image" }, 400);
  const key = `profile-art/${user.id}/${crypto.randomUUID()}.${kind.ext}`;
  await env.ASSETS_BUCKET.put(key, buf, { httpMetadata: { contentType: kind.type } });
  await dropUnusedArt(env, user.id, key);
  return json({ url: `/img/${key}` });
}

/** Apaga do R2 as artes de perfil da conta que nem a carta nem o histórico usam (enviadas e trocadas antes de salvar). */
async function dropUnusedArt(env: Env, userId: string, keep: string) {
  const { results } = await env.DB.prepare(`SELECT json_extract(snapshot, '$.art.url') AS url FROM profile_cards WHERE user_id = ?1
    UNION SELECT json_extract(snapshot, '$.art.url') FROM profile_card_history WHERE user_id = ?1`).bind(userId).all<{ url: string | null }>();
  const used = new Set(results.map((r) => r.url));
  const listed = await env.ASSETS_BUCKET.list({ prefix: `profile-art/${userId}/` });
  const unused = listed.objects.map((o) => o.key).filter((k) => k !== keep && !used.has(`/img/${k}`));
  if (unused.length) await env.ASSETS_BUCKET.delete(unused);
}

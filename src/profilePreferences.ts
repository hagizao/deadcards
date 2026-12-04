import { currentUser } from "./auth";
import type { ProfileCard, ProfilePreferences } from "./lib/profile";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function readProfilePreferences(env: Env, userId: string): Promise<ProfilePreferences> {
  const row = await env.DB.prepare(`SELECT p.snapshot, pref.card_avatar FROM "user" u
    LEFT JOIN profile_cards p ON p.user_id = u.id LEFT JOIN profile_preferences pref ON pref.user_id = u.id WHERE u.id = ?`)
    .bind(userId).first<{ snapshot: string | null; card_avatar: number | null }>();
  return { cardAvatar: !!row?.card_avatar && !!row.snapshot, card: row?.snapshot ? JSON.parse(row.snapshot) as ProfileCard : null };
}

/** A escolha aponta para a própria carta; o cliente não envia imagem, URL ou uma carta de outra conta. */
export async function profilePreferences(env: Env, request: Request) {
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (request.method === "GET") return json(await readProfilePreferences(env, user.id));
  if (request.method !== "PUT") return json({ code: "method" }, 405);
  const input: unknown = await request.json().catch(() => null);
  if (!input || typeof input !== "object" || Object.keys(input).length !== 1 || !("cardAvatar" in input) || typeof input.cardAvatar !== "boolean") return json({ code: "invalid" }, 400);
  if (input.cardAvatar) {
    const result = await env.DB.prepare(`INSERT INTO profile_preferences (user_id, card_avatar)
      SELECT user_id, 1 FROM profile_cards WHERE user_id = ? ON CONFLICT(user_id) DO UPDATE SET card_avatar = 1`).bind(user.id).run();
    if (!result.meta.changes) return json({ code: "card_required" }, 409);
  } else {
    await env.DB.prepare("INSERT INTO profile_preferences (user_id, card_avatar) VALUES (?, 0) ON CONFLICT(user_id) DO UPDATE SET card_avatar = 0").bind(user.id).run();
  }
  return json(await readProfilePreferences(env, user.id));
}

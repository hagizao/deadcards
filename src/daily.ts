import { currentUser } from "./auth";
import type { Env } from "./worker";
import { parse } from "./rows";
import { short, typeFromRow, type TypeRow } from "./packs";
import { cycleDay, cycleLength, dailyMe, dayKey, parseRewards, previousDay, type DailyClaim, type DailyReward, type DailyStatus, type StreakRow } from "./lib/daily";
import type { InventoryPack } from "./lib/packs";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
const bad = (error: string, status = 400, code?: string) => json({ error, code }, status);
export const DAILY_SETTING = "dailyRewards";

export async function dailyRewards(env: Env): Promise<DailyReward[]> {
  const raw = await env.DB.prepare("SELECT value_json FROM settings WHERE key = ?").bind(DAILY_SETTING).first<string>("value_json");
  return parseRewards(parse(raw ?? "null", null)) ?? [];
}

const streakOf = (env: Env, userId: string) =>
  env.DB.prepare("SELECT last_day, streak, best, cycles FROM daily_streaks WHERE user_id = ?").bind(userId).first<StreakRow>();

/** Marcos com o pack de cada um (null se o pack foi apagado) e, com login, o estado da pessoa. */
async function status(env: Env, userId: string | null, rewards: DailyReward[], now: number): Promise<DailyStatus> {
  const ids = [...new Set(rewards.map((r) => r.packTypeId))];
  const types = ids.length
    ? (await env.DB.prepare(`SELECT * FROM pack_types WHERE id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all<TypeRow>()).results
    : [];
  const byId = new Map(types.map((r) => {
    const t = typeFromRow(r);
    return [r.id, { pack: short(t), odds: { special: t.odds.special, ...(t.rarity ? { eternus: t.rarity.eternus } : {}) } }];
  }));
  const length = cycleLength(rewards);
  const row = userId ? await streakOf(env, userId) : null;
  return {
    length,
    rewards: rewards.map((r) => {
      const found = byId.get(r.packTypeId);
      return { day: r.day, packTypeId: r.packTypeId, pack: found?.pack ?? null, ...(found ? { odds: found.odds } : {}) };
    }),
    me: userId ? dailyMe(row, length, now) : null,
  };
}

/**
 * POST /api/daily/claim: um resgate por dia. Ontem resgatado = a sequência sobe; senão volta ao dia 1.
 * A gravação só vale se o registro ainda estiver como foi lido (duas abas ao mesmo tempo: só uma passa).
 * Dia de marco: o pack entra no inventário com o código daily:<dia>, um por dia por pessoa.
 */
async function claim(env: Env, userId: string, now: number): Promise<Response> {
  const rewards = await dailyRewards(env);
  const length = cycleLength(rewards);
  if (!length) return bad("o resgate diário está desligado", 404, "off");
  const today = dayKey(now);
  const row = await streakOf(env, userId);
  if (row?.last_day === today) return bad("você já resgatou hoje", 409, "claimed");
  const streak = row?.last_day === previousDay(now) ? row.streak + 1 : 1;
  const day = cycleDay(streak, length);
  const done = day === length ? 1 : 0;
  const reward = rewards.find((r) => r.day === day);
  const code = `daily:${today}`;

  const write = row
    ? env.DB.prepare("UPDATE daily_streaks SET last_day = ?, streak = ?, best = MAX(best, ?), cycles = cycles + ?, updated_at = unixepoch() WHERE user_id = ? AND last_day = ?")
      .bind(today, streak, streak, done, userId, row.last_day)
    : env.DB.prepare("INSERT INTO daily_streaks (user_id, last_day, streak, best, cycles) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id) DO NOTHING")
      .bind(userId, today, streak, streak, done);
  const stmts = [write];
  // o pack só entra se a sequência de hoje foi gravada (por esta chamada ou por outra igual)
  if (reward) stmts.push(env.DB.prepare(`INSERT OR IGNORE INTO user_packs (id, user_id, pack_type_id, code)
    SELECT ?, ?, id, ? FROM pack_types WHERE id = ? AND EXISTS (SELECT 1 FROM daily_streaks WHERE user_id = ? AND last_day = ?)`)
    .bind(`pk-${crypto.randomUUID()}`, userId, code, reward.packTypeId, userId, today));
  const [written] = await env.DB.batch(stmts);
  if (!written.meta.changes) return bad("você já resgatou hoje", 409, "claimed");

  let pack: InventoryPack | null = null;
  if (reward) {
    const r = await env.DB.prepare(`SELECT up.id AS pack_id, up.created_at, pt.* FROM user_packs up JOIN pack_types pt ON pt.id = up.pack_type_id
      WHERE up.user_id = ? AND up.code = ? AND up.opened_at IS NULL`).bind(userId, code).first<TypeRow & { pack_id: string; created_at: number }>();
    if (r) pack = { id: r.pack_id, type: short(typeFromRow(r)), createdAt: r.created_at };
  }
  const body: DailyClaim = { status: await status(env, userId, rewards, now), day, pack };
  return json(body);
}

/** Admin: PUT /api/daily/rewards com { rewards: [{ day, packTypeId }] }. Lista vazia desliga o resgate. */
async function saveRewards(env: Env, request: Request): Promise<Response> {
  const b = (await request.json().catch(() => null)) as { rewards?: unknown } | null;
  const rewards = parseRewards(b?.rewards);
  if (!rewards) return bad("marcos inválidos: dias de 1 a 60, sem repetir, até 10 marcos");
  const ids = [...new Set(rewards.map((r) => r.packTypeId))];
  if (ids.length) {
    const found = await env.DB.prepare(`SELECT COUNT(*) AS n FROM pack_types WHERE id IN (${ids.map(() => "?").join(",")})`).bind(...ids).first<number>("n");
    if (found !== ids.length) return bad("algum pack não existe", 400, "pack");
  }
  await env.DB.prepare("INSERT INTO settings (key, value_json) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json")
    .bind(DAILY_SETTING, JSON.stringify(rewards)).run();
  return json(await status(env, null, rewards, Date.now()));
}

/** /api/daily (GET: marcos e estado), /api/daily/claim (POST), /api/daily/rewards (PUT, admin). */
export async function daily(env: Env, request: Request, rest: string): Promise<Response> {
  const user = await currentUser(env, request);
  const now = Date.now();
  if (!rest && request.method === "GET") return json(await status(env, user?.id ?? null, await dailyRewards(env), now));
  if (rest === "claim" && request.method === "POST") {
    if (!user) return bad("entre para resgatar", 401, "login");
    return claim(env, user.id, now);
  }
  if (rest === "rewards" && request.method === "PUT") {
    if (!user) return bad("entre para editar", 401, "login");
    if (!user.admin) return bad("sem permissão", 403);
    return saveRewards(env, request);
  }
  return bad("rota inválida", 404);
}

/** Sequência para o perfil público: atual (0 se quebrou), recorde e ciclos. */
export async function profileStreak(env: Env, userId: string, now = Date.now()) {
  const row = await streakOf(env, userId).catch(() => null);
  const me = dailyMe(row, 0, now);
  return { current: me.streak, best: me.best, cycles: me.cycles };
}

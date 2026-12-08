import { currentUser } from "./auth";
import { isDeadlockHero, type NeededHeroes } from "./lib/neededHeroes";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

async function list(env: Env): Promise<NeededHeroes> {
  const rows = await env.DB.prepare("SELECT hero, priority FROM needed_heroes").all<{ hero: string; priority: 1 | 2 | 3 }>();
  return Object.fromEntries(rows.results.map((r) => [r.hero, r.priority]));
}

/**
 * Cartas necessárias. GET (público): herói → prioridade, só os que têm pedido.
 * PUT /<herói> { priority: 1 | 2 | 3 | null } (admin): marca ou tira a marca. Devolve a lista inteira atualizada.
 */
export async function neededHeroes(env: Env, request: Request, hero: string): Promise<Response> {
  if (!hero) return request.method === "GET" ? json(await list(env)) : json({ code: "method" }, 405);
  if (request.method !== "PUT") return json({ code: "method" }, 405);
  const user = await currentUser(env, request);
  if (!user) return json({ code: "login" }, 401);
  if (!user.admin) return json({ code: "forbidden" }, 403);
  if (!isDeadlockHero(hero)) return json({ code: "hero" }, 404);

  const body = (await request.json().catch(() => null)) as { priority?: unknown } | null;
  const p = body?.priority;
  if (p === null) {
    await env.DB.prepare("DELETE FROM needed_heroes WHERE hero = ?").bind(hero).run();
  } else if (p === 1 || p === 2 || p === 3) {
    await env.DB.prepare(`INSERT INTO needed_heroes (hero, priority, updated_by) VALUES (?, ?, ?)
      ON CONFLICT (hero) DO UPDATE SET priority = excluded.priority, updated_at = unixepoch(), updated_by = excluded.updated_by`)
      .bind(hero, p, user.id).run();
  } else {
    return json({ code: "priority" }, 400);
  }
  return json(await list(env));
}

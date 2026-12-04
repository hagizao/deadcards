import type { Env } from "./worker";

type Cached = { body: string; fetched_at: number };
type Refresh = { next_attempt_at: number; lease_until: number; failures: number };
export type ApiHeroes = { id: number; name: string; images?: { icon_hero_card_webp?: string } }[];

export function retryAfterSeconds(header: string | null, now = Date.now()): number {
  if (!header) return 0;
  const seconds = /^\d+$/.test(header) ? Number(header) : (Date.parse(header) - now) / 1000;
  return Number.isFinite(seconds) ? Math.max(0, Math.ceil(seconds)) : 0;
}

/** D1 coordinates refreshes across isolates/users. OBS never calls this integration. */
export async function streamerCachedApi(env: Env, path: "/v1/matches/active" | "/v1/assets/heroes") {
  const now = Math.floor(Date.now() / 1000);
  const ttl = path === "/v1/matches/active" ? 30 : 21600;
  const row = await env.DB.prepare("SELECT body, fetched_at FROM api_cache WHERE cache_key = ?").bind(path).first<Cached>();
  if (row && now - row.fetched_at < ttl) return { data: JSON.parse(row.body) as unknown, stale: false, fetchedAt: row.fetched_at, retryAfter: ttl - (now - row.fetched_at) };
  const lease = await env.DB.prepare(
    "INSERT INTO api_cache_refresh (cache_key, lease_until) VALUES (?, ?) ON CONFLICT(cache_key) DO UPDATE SET lease_until = excluded.lease_until WHERE lease_until <= ? AND next_attempt_at <= ? RETURNING failures",
  ).bind(path, now + 15, now, now).first<{ failures: number }>();
  if (!lease) {
    const refresh = await env.DB.prepare("SELECT next_attempt_at, lease_until, failures FROM api_cache_refresh WHERE cache_key = ?").bind(path).first<Refresh>();
    return { data: row ? JSON.parse(row.body) as unknown : null, stale: true, fetchedAt: row?.fetched_at ?? null,
      retryAfter: Math.max(1, (refresh ? Math.max(refresh.next_attempt_at, refresh.lease_until) : now + 5) - now) };
  }
  let retry = 0;
  try {
    const res = await fetch(env.DEADLOCK_API_BASE + path, { signal: AbortSignal.timeout(8000), headers: { accept: "application/json" } });
    retry = retryAfterSeconds(res.headers.get("retry-after"));
    if (!res.ok) throw new Error("upstream unavailable");
    const body = await res.text();
    if (body.length > 8_000_000) throw new Error("oversized upstream");
    const data: unknown = JSON.parse(body);
    if (!Array.isArray(data) || (path === "/v1/matches/active" && data.length > 200)) throw new Error("invalid upstream");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO api_cache (cache_key, body, fetched_at) VALUES (?, ?, ?) ON CONFLICT(cache_key) DO UPDATE SET body = excluded.body, fetched_at = excluded.fetched_at").bind(path, body, now),
      env.DB.prepare("UPDATE api_cache_refresh SET lease_until = 0, next_attempt_at = ?, failures = 0 WHERE cache_key = ?").bind(now + Math.max(ttl, retry), path),
    ]);
    return { data, stale: false, fetchedAt: now, retryAfter: Math.max(ttl, retry) };
  } catch {
    retry = Math.max(retry, Math.min(300, 10 * 2 ** Math.min(lease.failures, 5)));
    await env.DB.prepare("UPDATE api_cache_refresh SET lease_until = 0, next_attempt_at = ?, failures = failures + 1 WHERE cache_key = ?").bind(now + retry, path).run();
    return { data: row ? JSON.parse(row.body) as unknown : null, stale: true, fetchedAt: row?.fetched_at ?? null, retryAfter: retry };
  }
}

export function apiHeroes(raw: unknown): ApiHeroes {
  return Array.isArray(raw) ? raw.filter((h): h is ApiHeroes[number] => !!h && typeof h === "object" && Number.isInteger(h.id) && typeof h.name === "string") : [];
}

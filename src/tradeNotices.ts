import type { TradeNotification } from "./lib/trades";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });

/** Todas as consultas e confirmações são limitadas à pessoa da sessão. */
export async function tradeNotices(env: Env, request: Request, userId: string, path: string) {
  if (path === "notifications/read" && request.method === "POST") {
    const input = await request.json<{ all?: unknown }>().catch(() => null);
    if (input?.all !== true) return json({ code: "invalid" }, 400);
    await env.DB.prepare("UPDATE trade_notifications SET read_at = unixepoch() WHERE user_id = ? AND read_at IS NULL").bind(userId).run();
    return json({ ok: true });
  }
  if (request.method !== "GET" || path === "notifications/read") return json({ code: "method" }, 405);
  if (path === "summary") {
    const result = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM card_trades WHERE recipient_id = ?1 AND status = 'pending') AS incoming,
      (SELECT COUNT(*) FROM trade_notifications WHERE user_id = ?1 AND read_at IS NULL) AS unread`).bind(userId).first();
    return json(result);
  }
  const raw = new URL(request.url).searchParams.get("before");
  const before = raw === null ? Number.MAX_SAFE_INTEGER : Number(raw);
  if (!Number.isSafeInteger(before) || before <= 0) return json({ code: "invalid" }, 400);
  const result = await env.DB.prepare(`SELECT n.id, n.trade_id, n.kind, n.created_at, n.read_at, t.status,
    u.id AS other_id, u.name, h.handle FROM trade_notifications n JOIN card_trades t ON t.id = n.trade_id
    JOIN "user" u ON u.id = CASE WHEN t.sender_id = ?1 THEN t.recipient_id ELSE t.sender_id END
    LEFT JOIN profile_handles h ON h.user_id = u.id WHERE n.user_id = ?1 AND n.id < ?2 ORDER BY n.id DESC LIMIT 21`)
    .bind(userId, before).all<{ id: number; trade_id: string; kind: TradeNotification["kind"]; created_at: number; read_at: number | null; status: TradeNotification["status"]; other_id: string; name: string; handle: string | null }>();
  const notifications: TradeNotification[] = result.results.slice(0, 20).map((row) => ({
    id: row.id, tradeId: row.trade_id, kind: row.kind, createdAt: row.created_at, read: row.read_at !== null,
    status: row.status, other: { id: row.other_id, name: row.name, handle: row.handle },
  }));
  return json({ notifications, next: result.results.length > 20 ? notifications[19].id : null });
}

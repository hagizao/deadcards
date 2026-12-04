import { currentUser } from "./auth";
import { DEFAULT_TRADE_DAYS, parseTrade, type TradeItem, type TradeOffer } from "./lib/trades";
import { playerFromRow } from "./rows";
import type { Env } from "./worker";
import { tradeNotices } from "./tradeNotices";

const PAGE_SIZE = 20;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
const bad = (code: string, status = 400) => json({ code }, status);

type TradeRow = {
  id: string; method: TradeOffer["method"]; status: TradeOffer["status"];
  sender_id: string; sender_name: string; sender_handle: string | null;
  recipient_id: string; recipient_name: string; recipient_handle: string | null;
  terms_json: string; created_at: number; expires_at: number; updated_at: number; cursor: number;
  counter_of: string | null; replaced_by: string | null;
};
type ItemRow = { trade_id: string; side: TradeItem["side"]; player_id: string | null; snapshot: string };

const SELECT_TRADES = `SELECT trade.*, trade.rowid AS cursor,
  sender.name AS sender_name, sender_handle.handle AS sender_handle,
  recipient.name AS recipient_name, recipient_handle.handle AS recipient_handle
  FROM card_trades trade
  JOIN "user" sender ON sender.id = trade.sender_id
  JOIN "user" recipient ON recipient.id = trade.recipient_id
  LEFT JOIN profile_handles sender_handle ON sender_handle.user_id = trade.sender_id
  LEFT JOIN profile_handles recipient_handle ON recipient_handle.user_id = trade.recipient_id`;

async function readOffers(env: Env, rows: TradeRow[]): Promise<TradeOffer[]> {
  if (!rows.length) return [];
  const items = await env.DB.prepare(`SELECT * FROM card_trade_items WHERE trade_id IN (${rows.map(() => "?").join(",")}) ORDER BY rowid`)
    .bind(...rows.map((row) => row.id)).all<ItemRow>();
  return rows.map((row) => ({
    id: row.id, method: row.method, status: row.status,
    sender: { id: row.sender_id, name: row.sender_name, handle: row.sender_handle },
    recipient: { id: row.recipient_id, name: row.recipient_name, handle: row.recipient_handle },
    items: items.results.filter((item) => item.trade_id === row.id).map((item) => ({
      side: item.side, playerId: item.player_id, player: JSON.parse(item.snapshot) as TradeItem["player"],
    })),
    createdAt: row.created_at, expiresAt: row.expires_at, updatedAt: row.updated_at,
    counterOf: row.counter_of, replacedBy: row.replaced_by,
  }));
}

async function readOne(env: Env, id: string, userId: string) {
  const row = await env.DB.prepare(`${SELECT_TRADES} WHERE trade.id = ?1 AND (trade.sender_id = ?2 OR trade.recipient_id = ?2)`)
    .bind(id, userId).first<TradeRow>();
  return row ? (await readOffers(env, [row]))[0] : null;
}

async function list(env: Env, userId: string, url: URL) {
  const folder = url.searchParams.get("folder") ?? "incoming";
  if (!["incoming", "outgoing", "history"].includes(folder)) return bad("invalid");
  const raw = url.searchParams.get("before");
  const before = raw === null ? Number.MAX_SAFE_INTEGER : Number(raw);
  if (!Number.isSafeInteger(before) || before <= 0) return bad("invalid");
  const condition = folder === "incoming" ? "trade.recipient_id = ?1 AND trade.status = 'pending'"
    : folder === "outgoing" ? "trade.sender_id = ?1 AND trade.status = 'pending'"
      : "(trade.sender_id = ?1 OR trade.recipient_id = ?1) AND trade.status <> 'pending'";
  const result = await env.DB.prepare(`${SELECT_TRADES} WHERE ${condition} AND trade.rowid < ?2 ORDER BY trade.rowid DESC LIMIT ?3`)
    .bind(userId, before, PAGE_SIZE + 1).all<TradeRow>();
  const rows = result.results.slice(0, PAGE_SIZE);
  return json({ offers: await readOffers(env, rows), next: result.results.length > PAGE_SIZE ? rows[rows.length - 1].cursor : null });
}

async function create(env: Env, request: Request, userId: string) {
  const input = parseTrade(await request.json().catch(() => null));
  if (!input) return bad("invalid");
  const terms = JSON.stringify(input);
  const existing = await env.DB.prepare("SELECT sender_id, terms_json FROM card_trades WHERE id = ?").bind(input.id).first<{ sender_id: string; terms_json: string }>();
  if (existing) {
    if (existing.sender_id !== userId || existing.terms_json !== terms) return bad("id_conflict", 409);
    return json({ offer: await readOne(env, input.id, userId) });
  }
  const parent = input.counterOf ? await readOne(env, input.counterOf, userId) : null;
  if (input.counterOf && (!parent || parent.recipient.id !== userId)) return bad("not_found", 404);
  if (parent && parent.status !== "pending") return bad(parent.status === "expired" ? "expired" : "closed", 409);
  const recipient = parent?.sender.id ?? await env.DB.prepare("SELECT user_id FROM profile_handles WHERE handle = ?").bind(input.recipient).first<string>("user_id");
  if (!recipient) return bad("not_found", 404);
  if (recipient === userId) return bad("self");
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = input.expiresAt ?? parent?.expiresAt ?? now + DEFAULT_TRADE_DAYS * 86_400;
  if (expiresAt <= now || expiresAt > 8_640_000_000_000) return bad("invalid");

  const ids = [...input.offered, ...input.requested];
  const [players, cards] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM players WHERE id IN (${ids.map(() => "?").join(",")})`).bind(...ids),
    env.DB.prepare("SELECT user_id, player_id FROM user_cards WHERE user_id IN (?, ?)").bind(userId, recipient),
  ]);
  const available = (players.results as Record<string, string | number | null>[]).map(playerFromRow);
  const owned = cards.results as { user_id: string; player_id: string }[];
  const items = [
    ...input.offered.map((id) => ({ id, side: "offered", owner: userId, receiver: recipient })),
    ...input.requested.map((id) => ({ id, side: "requested", owner: recipient, receiver: userId })),
  ];
  if (!items.every((item) => available.some((player) => player.id === item.id && !player.inactive)
    && owned.some((card) => card.user_id === item.owner && card.player_id === item.id)
    && !owned.some((card) => card.user_id === item.receiver && card.player_id === item.id))) return bad("unavailable", 409);

  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO card_trades (id, method, sender_id, recipient_id, terms_json, expires_at, counter_of) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .bind(input.id, input.method, userId, recipient, terms, expiresAt, input.counterOf ?? null),
      ...items.map((item) => env.DB.prepare("INSERT INTO card_trade_items (trade_id, side, player_id, snapshot) VALUES (?, ?, ?, ?)")
        .bind(input.id, item.side, item.id, JSON.stringify(available.find((player) => player.id === item.id)))),
    ]);
  } catch (error) {
    if (String(error).includes("trade_closed")) return bad("closed", 409);
    // Repetição concorrente do mesmo envio usa o mesmo id e devolve a proposta já criada.
    if (!/UNIQUE|PRIMARY KEY/.test(String(error))) throw error;
    const saved = await env.DB.prepare("SELECT sender_id, terms_json FROM card_trades WHERE id = ?").bind(input.id).first<{ sender_id: string; terms_json: string }>();
    if (saved?.sender_id !== userId || saved.terms_json !== terms) return bad("id_conflict", 409);
  }
  return json({ offer: await readOne(env, input.id, userId) }, 201);
}

async function act(env: Env, userId: string, id: string, action: string) {
  const offer = await readOne(env, id, userId);
  if (!offer || (action === "cancel" ? offer.sender.id : offer.recipient.id) !== userId) return bad("not_found", 404);
  if (offer.status !== "pending") return bad(offer.status === "expired" ? "expired" : "closed", 409);
  const status = action === "accept" ? "accepted" : action === "decline" ? "declined" : "cancelled";
  try {
    const result = await env.DB.prepare("UPDATE card_trades SET status = ?1, updated_at = unixepoch() WHERE id = ?2 AND status = 'pending' AND CASE WHEN ?3 = 'cancel' THEN sender_id ELSE recipient_id END = ?4")
      .bind(status, id, action, userId).run();
    if (!result.meta.changes) return bad("closed", 409);
  } catch (error) {
    const message = String(error);
    if (message.includes("trade_expired")) return bad("expired", 409);
    if (message.includes("trade_closed")) return bad("closed", 409);
    if (message.includes("trade_unavailable")) return bad("unavailable", 409);
    throw error;
  }
  return json({ offer: await readOne(env, id, userId) });
}

/** A sessão identifica o participante; permissões são conferidas para cada proposta. */
export async function trades(env: Env, request: Request, rest: string): Promise<Response> {
  const user = await currentUser(env, request);
  if (!user) return bad("login", 401);
  await env.DB.prepare("UPDATE card_trades SET status = 'expired', updated_at = unixepoch() WHERE status = 'pending' AND expires_at <= unixepoch() AND (sender_id = ?1 OR recipient_id = ?1)")
    .bind(user.id).run();
  if (rest === "summary" || rest === "notifications" || rest === "notifications/read") return tradeNotices(env, request, user.id, rest);
  if (!rest) {
    if (request.method === "GET") return list(env, user.id, new URL(request.url));
    if (request.method === "POST") return create(env, request, user.id);
    return bad("method", 405);
  }
  if (/^[0-9a-f-]{36}$/i.test(rest)) {
    if (request.method !== "GET") return bad("method", 405);
    const offer = await readOne(env, rest, user.id);
    return offer ? json({ offer }) : bad("not_found", 404);
  }
  const match = /^([0-9a-f-]{36})\/(accept|decline|cancel)$/i.exec(rest);
  if (!match) return bad("not_found", 404);
  if (request.method !== "POST") return bad("method", 405);
  return act(env, user.id, match[1], match[2].toLowerCase());
}

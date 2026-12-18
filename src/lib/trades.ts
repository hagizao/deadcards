import type { Player } from "./types";

export const TRADES_PATH = "/api/trades";
export const DEFAULT_TRADE_DAYS = 7;
export type TradeStatus = "pending" | "accepted" | "declined" | "cancelled" | "expired";
export type TradeMethod = "card-swap";
export type TradeFolder = "incoming" | "outgoing" | "history";
export type TradePage = { offers: TradeOffer[]; next: number | null };
export type TradeSide = "offered" | "requested";
export type TradeParty = { id: string; name: string; handle: string | null };
export type TradeItem = { side: TradeSide; playerId: string | null; player: Player };
export type TradeOffer = {
  id: string;
  method: TradeMethod;
  status: TradeStatus;
  sender: TradeParty;
  recipient: TradeParty;
  items: TradeItem[];
  createdAt: number;
  expiresAt: number;
  updatedAt: number;
  counterOf: string | null;
  replacedBy: string | null;
};

export type CreateTrade = {
  id: string;
  method: TradeMethod;
  recipient: string;
  offered: string[];
  requested: string[];
  expiresAt: number | null;
  counterOf?: string;
};

export type TradeListKind = "wanted" | "offered";
export type TradeLists = { wanted: string[]; offered: string[] };
export type TradeSummary = { incoming: number; unread: number };
export type TradeNotification = {
  id: number; tradeId: string; kind: "offer" | "counter" | "accepted" | "declined" | "cancelled" | "expired";
  createdAt: number; read: boolean; status: TradeStatus; other: TradeParty;
};
export type TradeNotifications = { notifications: TradeNotification[]; next: number | null };
export type TradeMatch = { key: string; name: string; handle: string; give: string; receive: string };
export type TradeMatches = { matches: TradeMatch[]; next: string | null };

const ID = /^[\w-]{1,64}$/;

/** A regra de uma carta por lado fica no método; registro e transferência usam listas. */
export function parseTrade(input: unknown): CreateTrade | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Record<string, unknown>;
  if (typeof value.id !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.id)) return null;
  if (value.method !== "card-swap" || typeof value.recipient !== "string") return null;
  const recipient = value.recipient.trim().replace(/^@/, "").toLowerCase();
  if (!/^[a-z0-9._-]{1,64}$/.test(recipient)) return null;
  const { offered, requested } = value;
  if (!Array.isArray(offered) || !Array.isArray(requested) || offered.length !== 1 || requested.length !== 1) return null;
  if (![...offered, ...requested].every((id) => typeof id === "string" && ID.test(id)) || offered[0] === requested[0]) return null;
  const expiresAt = value.expiresAt ?? null;
  if (expiresAt !== null && (typeof expiresAt !== "number" || !Number.isSafeInteger(expiresAt))) return null;
  if (value.counterOf !== undefined && (typeof value.counterOf !== "string" || !/^[0-9a-f-]{36}$/i.test(value.counterOf) || value.counterOf === value.id)) return null;
  return { id: value.id, method: value.method, recipient, offered, requested, expiresAt, ...(value.counterOf ? { counterOf: value.counterOf as string } : {}) };
}

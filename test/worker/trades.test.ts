import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login, seedPlayer } from "../helpers/fixtures";
import type { CreateTrade, TradeOffer } from "../../src/lib/trades";

function request(cookie: string | undefined, path = "", method = "GET", body?: unknown, origin?: string) {
  const headers = new Headers({ "content-type": "application/json" });
  if (cookie) headers.set("cookie", cookie);
  if (origin) headers.set("origin", origin);
  return SELF.fetch(`http://test/api/trades${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

async function setup() {
  const sender = await login("Alice");
  const recipient = await login("Bob");
  const third = await login("Carol");
  for (const [user, handle] of [[sender, "alice"], [recipient, "bob"], [third, "carol"]] as const) {
    await env.DB.prepare("INSERT INTO profile_handles (user_id, handle, provider) VALUES (?, ?, 'twitch')").bind(user.userId, handle).run();
  }
  for (const id of ["a", "b", "c"]) await seedPlayer(id);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'a')").bind(sender.userId),
    env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'b')").bind(recipient.userId),
    env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'c')").bind(third.userId),
  ]);
  const input: CreateTrade = { id: crypto.randomUUID(), method: "card-swap", recipient: "@Bob", offered: ["a"], requested: ["b"], expiresAt: null };
  return { sender, recipient, third, input };
}

async function owned(userId: string) {
  const rows = await env.DB.prepare("SELECT player_id FROM user_cards WHERE user_id = ? ORDER BY player_id").bind(userId).all<{ player_id: string }>();
  return rows.results.map((row) => row.player_id);
}

describe("Troca de cartas", () => {
  it("abre a proposta exata apenas para seus participantes, inclusive no histórico", async () => {
    const { sender, recipient, third, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    expect((await request(undefined, `/${input.id}`)).status).toBe(401);
    expect((await request(third.cookie, `/${input.id}`)).status).toBe(404);
    expect((await request(sender.cookie, `/${crypto.randomUUID()}`)).status).toBe(404);
    expect((await request(sender.cookie, `/${input.id}`, "POST", {})).status).toBe(405);
    for (const person of [sender, recipient]) {
      const response = await request(person.cookie, `/${input.id}`);
      expect(response.status).toBe(200);
      const { offer } = await response.json<{ offer: TradeOffer }>();
      expect(offer.id).toBe(input.id);
      expect(offer.items).toHaveLength(2);
    }
    await request(recipient.cookie, `/${input.id}/decline`, "POST");
    const { offer } = await (await request(sender.cookie, `/${input.id}`)).json<{ offer: TradeOffer }>();
    expect(offer.status).toBe("declined");
    expect((await request(third.cookie, `/${input.id}`)).status).toBe(404);
  });
  const lists = (cookie: string | undefined, body?: unknown, suffix = "") => SELF.fetch(`http://test/api/trade-lists${suffix}`, {
    method: body === undefined ? "GET" : "PUT", headers: { ...(cookie ? { cookie } : {}), "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
  });

  it("contraproposta encerra a anterior e só transfere depois da nova aceitação", async () => {
    const { sender, recipient, third, input } = await setup();
    await seedPlayer("d");
    await env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'd')").bind(sender.userId).run();
    await request(sender.cookie, "", "POST", input);
    const counter = { ...input, id: crypto.randomUUID(), recipient: "alice", offered: ["b"], requested: ["d"], counterOf: input.id };
    expect((await request(sender.cookie, "", "POST", counter)).status).toBe(404);
    expect((await request(third.cookie, "", "POST", counter)).status).toBe(404);
    const result = await request(recipient.cookie, "", "POST", counter);
    expect(result.status).toBe(201);
    const { offer } = await result.json<{ offer: TradeOffer }>();
    expect(offer.sender.id).toBe(recipient.userId);
    expect(offer.recipient.id).toBe(sender.userId);
    expect(offer.counterOf).toBe(input.id);
    expect(await owned(sender.userId)).toEqual(["a", "d"]);
    const parent = await env.DB.prepare("SELECT status, replaced_by FROM card_trades WHERE id = ?").bind(input.id).first();
    expect(parent).toEqual({ status: "cancelled", replaced_by: counter.id });
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(409);
    expect((await request(recipient.cookie, "", "POST", counter)).status).toBe(200);
    expect((await request(recipient.cookie, "", "POST", { ...counter, id: crypto.randomUUID() })).status).toBe(409);
    expect((await request(sender.cookie, `/${counter.id}/accept`, "POST")).status).toBe(200);
    expect(await owned(sender.userId)).toEqual(["a", "b"]);
    expect(await owned(recipient.userId)).toEqual(["d"]);
  });

  it("aceitação e contraproposta concorrentes não deixam duas propostas válidas", async () => {
    const { sender, recipient, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    const counter = { ...input, id: crypto.randomUUID(), recipient: "alice", offered: ["b"], requested: ["a"], counterOf: input.id };
    const results = await Promise.all([
      request(recipient.cookie, `/${input.id}/accept`, "POST"),
      request(recipient.cookie, "", "POST", counter),
    ]);
    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results.find((result) => !result.ok)?.status).toBe(409);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM user_cards").first("n")).toBe(3);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM card_trades WHERE status = 'pending'").first("n")).toBe(results[1].ok ? 1 : 0);
  });

  it("avisos privados contam propostas e resultados, sem duplicar no reenvio", async () => {
    const { sender, recipient, third, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    await request(sender.cookie, "", "POST", input);
    expect(await (await request(recipient.cookie, "/summary")).json()).toEqual({ incoming: 1, unread: 1 });
    expect(await (await request(third.cookie, "/summary")).json()).toEqual({ incoming: 0, unread: 0 });
    expect((await request(undefined, "/notifications")).status).toBe(401);
    expect((await request(recipient.cookie, "/notifications/read", "POST", {})).status).toBe(400);
    expect((await request(recipient.cookie, "/notifications/read", "POST", { all: true })).status).toBe(200);
    expect(await (await request(recipient.cookie, "/summary")).json()).toEqual({ incoming: 1, unread: 0 });
    await request(recipient.cookie, `/${input.id}/accept`, "POST");
    const notices = await (await request(sender.cookie, "/notifications")).json<{ notifications: { kind: string; read: boolean }[] }>();
    expect(notices.notifications).toEqual([expect.objectContaining({ kind: "accepted", read: false })]);
    expect((await request(sender.cookie, "/notifications?before=wrong")).status).toBe(400);
    expect((await request(sender.cookie, "/summary", "POST")).status).toBe(405);
  });

  it("contraproposta e vencimento geram avisos para as pessoas certas", async () => {
    const { sender, recipient, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    const counter = { ...input, id: crypto.randomUUID(), recipient: "alice", offered: ["b"], requested: ["a"], counterOf: input.id };
    await request(recipient.cookie, "", "POST", counter);
    const first = await (await request(sender.cookie, "/notifications")).json<{ notifications: { kind: string }[] }>();
    expect(first.notifications.map((notice) => notice.kind)).toEqual(["counter"]);
    await env.DB.prepare("UPDATE card_trades SET expires_at = unixepoch() - 1 WHERE id = ?").bind(counter.id).run();
    await request(sender.cookie, "/summary");
    const expired = await env.DB.prepare("SELECT COUNT(*) AS n FROM trade_notifications WHERE trade_id = ? AND kind = 'expired'").bind(counter.id).first("n");
    expect(expired).toBe(2);
    expect((await request(sender.cookie, "", "POST", { ...input, id: crypto.randomUUID(), counterOf: counter.id })).status).toBe(409);
  });

  it("listas públicas validam posse, dão sugestões recíprocas e acompanham a troca", async () => {
    const { sender, recipient, input } = await setup();
    expect((await lists(undefined, { playerId: "b", kind: "wanted", enabled: true })).status).toBe(401);
    for (const body of [{ playerId: "b", kind: "offered", enabled: true }, { playerId: "a", kind: "wanted", enabled: true }]) {
      expect((await lists(sender.cookie, body)).status).toBe(409);
    }
    for (const [cookie, playerId, kind] of [[sender.cookie, "a", "offered"], [sender.cookie, "b", "wanted"], [recipient.cookie, "a", "wanted"], [recipient.cookie, "b", "offered"]] as const) {
      expect((await lists(cookie, { playerId, kind, enabled: true })).status).toBe(200);
    }
    expect(await (await lists(undefined, undefined, "/alice")).json()).toEqual({ wanted: ["b"], offered: ["a"] });
    const found = await (await lists(sender.cookie, undefined, "/matches")).json<{ matches: unknown[] }>();
    expect(found.matches).toEqual([expect.objectContaining({ handle: "bob", give: "a", receive: "b" })]);
    await request(sender.cookie, "", "POST", input);
    await request(recipient.cookie, `/${input.id}/accept`, "POST");
    expect(await (await lists(sender.cookie)).json()).toEqual({ wanted: [], offered: [] });
    expect(await (await lists(recipient.cookie)).json()).toEqual({ wanted: [], offered: [] });
    expect(await (await lists(sender.cookie, undefined, "/matches")).json()).toEqual({ matches: [], next: null });
  });

  it("lista não anuncia carta inativa ou sem posse e remover marca é idempotente", async () => {
    const { sender } = await setup();
    expect((await lists(sender.cookie, { playerId: "a", kind: "offered", enabled: true })).status).toBe(200);
    await env.DB.prepare("UPDATE players SET extra_json = '{\"inactive\":true}' WHERE id = 'a'").run();
    expect(await (await lists(undefined, undefined, "/alice")).json()).toEqual({ wanted: [], offered: [] });
    expect((await lists(sender.cookie, { playerId: "a", kind: "offered", enabled: true })).status).toBe(409);
    expect((await lists(sender.cookie, { playerId: "a", kind: "offered", enabled: false })).status).toBe(200);
    expect((await lists(sender.cookie, { playerId: "a", kind: "offered", enabled: false })).status).toBe(200);
    expect((await lists(sender.cookie, { playerId: "a", kind: "unknown", enabled: false })).status).toBe(400);
    expect((await lists(undefined, undefined, "/missing")).status).toBe(404);
  });

  it("pagina avisos e sugestões sem repetir e aceita o id do perfil com letras maiúsculas", async () => {
    const { sender, recipient, input } = await setup();
    for (let i = 0; i < 21; i++) await request(sender.cookie, "", "POST", { ...input, id: crypto.randomUUID() });
    const first = await (await request(recipient.cookie, "/notifications")).json<{ notifications: { id: number }[]; next: number }>();
    const second = await (await request(recipient.cookie, `/notifications?before=${first.next}`)).json<{ notifications: { id: number }[]; next: number | null }>();
    expect(first.notifications).toHaveLength(20);
    expect(second.notifications).toHaveLength(1);
    expect(second.next).toBeNull();
    expect(new Set([...first.notifications, ...second.notifications].map((notice) => notice.id)).size).toBe(21);

    for (const [cookie, playerId, kind] of [[sender.cookie, "a", "offered"], [recipient.cookie, "a", "wanted"]] as const) {
      await lists(cookie, { playerId, kind, enabled: true });
    }
    for (let i = 0; i < 21; i++) {
      const id = `match-${i}`;
      await seedPlayer(id);
      await env.DB.batch([
        env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, ?)").bind(recipient.userId, id),
        env.DB.prepare("INSERT INTO user_trade_lists (user_id, player_id, kind) VALUES (?, ?, 'wanted')").bind(sender.userId, id),
        env.DB.prepare("INSERT INTO user_trade_lists (user_id, player_id, kind) VALUES (?, ?, 'offered')").bind(recipient.userId, id),
      ]);
    }
    const matches = await (await lists(sender.cookie, undefined, "/matches")).json<{ matches: { key: string }[]; next: string }>();
    const more = await (await lists(sender.cookie, undefined, `/matches?after=${encodeURIComponent(matches.next)}`)).json<{ matches: { key: string }[]; next: string | null }>();
    expect(matches.matches).toHaveLength(20);
    expect(more.matches).toHaveLength(1);
    expect(more.next).toBeNull();
    expect(new Set([...matches.matches, ...more.matches].map((match) => match.key)).size).toBe(21);
    await env.DB.prepare('INSERT INTO "user" (id, name, email, emailVerified, createdAt, updatedAt) SELECT ?, name, ?, emailVerified, createdAt, updatedAt FROM "user" WHERE id = ?').bind("MixedCase", "mixedcase@test.local", sender.userId).run();
    expect((await lists(undefined, undefined, "/MixedCase")).status).toBe(200);
  });

  it("pagina as propostas sem repetir registros e valida o cursor", async () => {
    const { sender, recipient, input } = await setup();
    for (let index = 0; index < 21; index++) {
      expect((await request(sender.cookie, "", "POST", { ...input, id: crypto.randomUUID() })).status).toBe(201);
    }
    const first = await (await request(recipient.cookie)).json<{ offers: TradeOffer[]; next: number }>();
    expect(first.offers).toHaveLength(20);
    const second = await (await request(recipient.cookie, `?before=${first.next}`)).json<{ offers: TradeOffer[]; next: number | null }>();
    expect(second.offers).toHaveLength(1);
    expect(second.next).toBeNull();
    expect(new Set([...first.offers, ...second.offers].map((offer) => offer.id)).size).toBe(21);
    expect((await request(recipient.cookie, "?before=invalid")).status).toBe(400);
  });

  it("exige sessão, valida método, origem, formato, destinatário e cartas", async () => {
    const { sender, input } = await setup();
    expect((await request(undefined)).status).toBe(401);
    expect((await request(sender.cookie, "", "DELETE")).status).toBe(405);
    expect((await request(sender.cookie, "", "POST", input, "https://evil.example")).status).toBe(403);
    for (const body of [null, {}, { ...input, method: "cash" }, { ...input, offered: [] }, { ...input, offered: ["a", "c"] }, { ...input, expiresAt: 1 }]) {
      expect((await request(sender.cookie, "", "POST", body)).status).toBe(400);
    }
    expect((await request(sender.cookie, "", "POST", { ...input, recipient: "alice" })).status).toBe(400);
    expect((await request(sender.cookie, "", "POST", { ...input, recipient: "missing" })).status).toBe(404);
    expect((await request(sender.cookie, "", "POST", { ...input, offered: ["c"] })).status).toBe(409);
  });

  it("cria pelo @, repete o envio sem duplicar e isola as propostas", async () => {
    const { sender, recipient, third, input } = await setup();
    const created = await request(sender.cookie, "", "POST", input);
    expect(created.status).toBe(201);
    const { offer } = await created.json<{ offer: TradeOffer }>();
    expect(offer.recipient.id).toBe(recipient.userId);
    expect(offer.items).toHaveLength(2);
    expect(offer.expiresAt - offer.createdAt).toBeGreaterThanOrEqual(7 * 86_400 - 2);
    expect((await request(sender.cookie, "", "POST", input)).status).toBe(200);
    expect((await request(sender.cookie, "", "POST", { ...input, requested: ["c"] })).status).toBe(409);
    expect((await (await request(sender.cookie, "?folder=outgoing")).json<{ offers: TradeOffer[] }>()).offers).toHaveLength(1);
    expect((await (await request(recipient.cookie)).json<{ offers: TradeOffer[] }>()).offers).toHaveLength(1);
    expect((await (await request(third.cookie)).json<{ offers: TradeOffer[] }>()).offers).toHaveLength(0);
    expect((await request(sender.cookie, `/${input.id}/accept`, "POST")).status).toBe(404);
    expect((await request(third.cookie, `/${input.id}/accept`, "POST")).status).toBe(404);
    expect((await request(recipient.cookie, `/${input.id}/cancel`, "POST")).status).toBe(404);
  });

  it("aceitar transfere as posses e remove favoritas; uma segunda aceitação não transfere de novo", async () => {
    const { sender, recipient, input } = await setup();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO user_favorites (user_id, player_id) VALUES (?, 'a')").bind(sender.userId),
      env.DB.prepare("INSERT INTO user_favorites (user_id, player_id) VALUES (?, 'b')").bind(recipient.userId),
      env.DB.prepare("UPDATE players SET extra_json = '{\"special\":true,\"exclusive\":true}' WHERE id = 'a'"),
    ]);
    expect((await request(sender.cookie, "", "POST", input)).status).toBe(201);
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(200);
    expect(await owned(sender.userId)).toEqual(["b"]);
    expect(await owned(recipient.userId)).toEqual(["a"]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM user_favorites").first("n")).toBe(0);
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(409);
    expect((await (await request(sender.cookie, "?folder=history")).json<{ offers: TradeOffer[] }>()).offers[0].status).toBe("accepted");
  });

  it("duas aceitações da mesma proposta só fazem uma transferência", async () => {
    const { sender, recipient, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    const responses = await Promise.all([
      request(recipient.cookie, `/${input.id}/accept`, "POST"),
      request(recipient.cookie, `/${input.id}/accept`, "POST"),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    expect(await owned(sender.userId)).toEqual(["b"]);
    expect(await owned(recipient.userId)).toEqual(["a"]);
  });

  it("uma carta entregue pode sair novamente em pack, mesmo com abertura anterior no histórico", async () => {
    const { sender, recipient, input } = await setup();
    await env.DB.batch([
      env.DB.prepare("UPDATE pack_types SET players_json = '[\"a\"]' WHERE id = 'pack-semanal'"),
      env.DB.prepare("INSERT INTO user_packs (id, user_id, pack_type_id, opened_at) VALUES ('previous', ?, 'pack-semanal', unixepoch())").bind(sender.userId),
      env.DB.prepare("INSERT INTO pack_openings (user_pack_id, slot, user_id, player_id, kind) VALUES ('previous', 0, ?, 'a', 'signature')").bind(sender.userId),
      env.DB.prepare("INSERT INTO user_packs (id, user_id, pack_type_id) VALUES ('next', ?, 'pack-semanal')").bind(sender.userId),
    ]);
    expect((await request(sender.cookie, "", "POST", input)).status).toBe(201);
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(200);
    expect(await owned(sender.userId)).toEqual(["b"]);

    const opened = await SELF.fetch("http://test/api/packs/next/open", { method: "POST", headers: { cookie: sender.cookie } });
    expect(opened.status).toBe(200);
    expect(await opened.json()).toEqual({ cards: [{ id: "a", kind: "signature" }] });
    expect(await owned(sender.userId)).toEqual(["a", "b"]);
    expect(await owned(recipient.userId)).toEqual(["a"]);
  });

  it("propostas concorrentes não gastam a mesma carta nem transferem metade da troca", async () => {
    const { sender, recipient, third, input } = await setup();
    const second = { ...input, id: crypto.randomUUID(), recipient: "carol", requested: ["c"] };
    await request(sender.cookie, "", "POST", input);
    await request(sender.cookie, "", "POST", second);
    const responses = await Promise.all([
      request(recipient.cookie, `/${input.id}/accept`, "POST"),
      request(third.cookie, `/${second.id}/accept`, "POST"),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM user_cards").first("n")).toBe(3);
    expect((await owned(sender.userId))).toHaveLength(1);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM card_trades WHERE status = 'accepted'").first("n"))).toBe(1);
  });

  it("revalida cartas inativas, duplicadas e removidas ao aceitar", async () => {
    const { sender, recipient, input } = await setup();
    await request(sender.cookie, "", "POST", input);
    await env.DB.prepare("UPDATE players SET extra_json = '{\"inactive\":true}' WHERE id = 'a'").run();
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(409);
    await env.DB.prepare("UPDATE players SET extra_json = '{}' WHERE id = 'a'").run();
    await env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'a')").bind(recipient.userId).run();
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(409);
    await env.DB.prepare("DELETE FROM user_cards WHERE user_id = ? AND player_id = 'a'").bind(recipient.userId).run();
    await env.DB.prepare("DELETE FROM players WHERE id = 'a'").run();
    expect((await request(recipient.cookie, `/${input.id}/accept`, "POST")).status).toBe(409);
    expect(await owned(recipient.userId)).toEqual(["b"]);
    const history = (await (await request(sender.cookie, "?folder=outgoing")).json<{ offers: TradeOffer[] }>()).offers[0];
    expect(history.items.find((item) => item.side === "offered")?.player.name).toBe("Player");
  });

  it("recusa, cancela e expira sem mover cartas; aceita prazo personalizado", async () => {
    const { sender, recipient, input } = await setup();
    const custom = { ...input, expiresAt: Math.floor(Date.now() / 1000) + 3600 };
    const created = await (await request(sender.cookie, "", "POST", custom)).json<{ offer: TradeOffer }>();
    expect(created.offer.expiresAt).toBe(custom.expiresAt);
    expect((await request(recipient.cookie, `/${custom.id}/decline`, "POST")).status).toBe(200);
    const cancelled = { ...input, id: crypto.randomUUID() };
    await request(sender.cookie, "", "POST", cancelled);
    expect((await request(sender.cookie, `/${cancelled.id}/cancel`, "POST")).status).toBe(200);
    const expired = { ...input, id: crypto.randomUUID() };
    await request(sender.cookie, "", "POST", expired);
    await env.DB.prepare("UPDATE card_trades SET expires_at = unixepoch() - 1 WHERE id = ?").bind(expired.id).run();
    expect((await request(recipient.cookie, `/${expired.id}/accept`, "POST")).status).toBe(409);
    expect(await owned(sender.userId)).toEqual(["a"]);
    expect(await owned(recipient.userId)).toEqual(["b"]);
    expect((await (await request(sender.cookie, "?folder=history")).json<{ offers: TradeOffer[] }>()).offers.map((offer) => offer.status).sort()).toEqual(["cancelled", "declined", "expired"]);
  });
});

import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login, seedPlayer } from "../helpers/fixtures";

const stats = { MIR: 60, MAC: 60, SUP: 60, MOV: 60, POL: 60, CON: 60 };

function post(path: string, cookie?: string, body?: unknown) {
  const headers = new Headers();
  if (cookie) headers.set("cookie", cookie);
  if (body !== undefined) headers.set("content-type", "application/json");
  return SELF.fetch(`http://test/api/account/link/${path}`, { method: "POST", headers, body: body === undefined ? undefined : JSON.stringify(body) });
}

async function start(cookie: string, provider = "google") {
  const res = await post("start", cookie, { provider });
  expect(res.status).toBe(200);
  return res.headers.getSetCookie().find((c) => c.startsWith("dc_link="))!.split(";")[0];
}

const saveCard = (cookie: string, name: string) => SELF.fetch("http://test/api/profile/card", {
  method: "PUT", headers: { cookie, "content-type": "application/json" }, body: JSON.stringify({ name, hero: "Abrams", stats }),
});

const ids = async (sql: string, ...binds: string[]) =>
  (await env.DB.prepare(sql).bind(...binds).all<{ v: string }>()).results.map((r) => r.v).sort();

describe("juntar contas", () => {
  it("preserva propostas e histórico ao unir contas e cancela trocas entre as próprias contas", async () => {
    const target = await login("target");
    const source = await login("source", ["google"]);
    const other = await login("other");
    await seedPlayer("trade-a");
    await seedPlayer("trade-b");
    await seedPlayer("trade-c");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO profile_handles (user_id, handle, provider) VALUES (?, 'trade-other', 'twitch')").bind(other.userId),
      env.DB.prepare("INSERT INTO profile_handles (user_id, handle, provider) VALUES (?, 'trade-target', 'twitch')").bind(target.userId),
      env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'trade-a')").bind(source.userId),
      env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'trade-b')").bind(other.userId),
      env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'trade-c')").bind(target.userId),
    ]);
    const offer = (id: string, offered: string, requested: string) => SELF.fetch("http://test/api/trades", {
      method: "POST", headers: { cookie: source.cookie, "content-type": "application/json" },
      body: JSON.stringify({ id, method: "card-swap", recipient: "trade-other", offered: [offered], requested: [requested] }),
    });
    const accepted = crypto.randomUUID();
    expect((await offer(accepted, "trade-a", "trade-b")).status).toBe(201);
    expect((await SELF.fetch(`http://test/api/trades/${accepted}/accept`, { method: "POST", headers: { cookie: other.cookie } })).status).toBe(200);
    const pending = crypto.randomUUID();
    expect((await offer(pending, "trade-b", "trade-a")).status).toBe(201);
    const own = crypto.randomUUID();
    expect((await SELF.fetch("http://test/api/trades", {
      method: "POST", headers: { cookie: source.cookie, "content-type": "application/json" },
      body: JSON.stringify({ id: own, method: "card-swap", recipient: "trade-target", offered: ["trade-b"], requested: ["trade-c"] }),
    })).status).toBe(201);

    await env.DB.batch([
      env.DB.prepare("INSERT INTO user_trade_lists (user_id, player_id, kind) VALUES (?, 'trade-b', 'offered')").bind(source.userId),
      env.DB.prepare("INSERT INTO user_trade_lists (user_id, player_id, kind) VALUES (?, 'trade-a', 'wanted')").bind(source.userId),
      env.DB.prepare("INSERT INTO user_trade_lists (user_id, player_id, kind) VALUES (?, 'trade-c', 'wanted')").bind(source.userId),
    ]);
    expect((await saveCard(source.cookie, "Minha carta")).status).toBe(200);
    expect((await SELF.fetch("http://test/api/profile/preferences", { method: "PUT", headers: { cookie: source.cookie, "content-type": "application/json" }, body: JSON.stringify({ cardAvatar: true }) })).status).toBe(200);
    const link = await start(target.cookie);
    expect((await post("finish", `${source.cookie}; ${link}`, { confirm: true })).status).toBe(200);
    const rows = await env.DB.prepare("SELECT id, sender_id, status FROM card_trades ORDER BY status").all<{ id: string; sender_id: string; status: string }>();
    expect(rows.results).toEqual([
      { id: accepted, sender_id: target.userId, status: "accepted" },
      { id: own, sender_id: target.userId, status: "cancelled" },
      { id: pending, sender_id: target.userId, status: "pending" },
    ]);
    expect(await ids("SELECT player_id AS v FROM user_cards WHERE user_id = ?", target.userId)).toEqual(["trade-b", "trade-c"]);
    expect(await ids("SELECT player_id AS v FROM user_trade_lists WHERE user_id = ?", target.userId)).toEqual(["trade-a", "trade-b"]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM trade_notifications WHERE user_id = ? AND kind = 'accepted'").bind(target.userId).first("n")).toBe(1);
    expect(await env.DB.prepare("SELECT card_avatar FROM profile_preferences WHERE user_id = ?").bind(target.userId).first("card_avatar")).toBe(1);
  });

  it("valida login, provedor e o cookie assinado", async () => {
    const { cookie } = await login("a");
    expect((await post("start", undefined, { provider: "google" })).status).toBe(401);
    expect((await post("start", cookie, { provider: "github" })).status).toBe(400);
    expect((await post("finish", cookie)).status).toBe(400);
    const link = await start(cookie);
    const [name, value] = link.split("=");
    const forged = `${name}=${value.replace(/^[^.]+/, "someone-else")}`;
    expect((await post("finish", `${cookie}; ${forged}`)).status).toBe(400);
    expect(await (await post("finish", `${cookie}; ${link}`)).json()).toMatchObject({ merged: false });
  });

  it("move logins, cartas e o @ da outra conta e mantém a carta de quem iniciou", async () => {
    const a = await login("Hagizao");
    const b = await login("Victor", ["google"]);
    await seedPlayer("p1");
    await seedPlayer("p2");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'p1')").bind(a.userId),
      env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'p1'), (?, 'p2')").bind(b.userId, b.userId),
      env.DB.prepare("INSERT INTO profile_handles (user_id, handle, provider) VALUES (?, 'victor', 'google')").bind(b.userId),
    ]);
    await saveCard(a.cookie, "Card A");
    await saveCard(b.cookie, "Card B");

    const link = await start(a.cookie);
    const res = await post("finish", `${b.cookie}; ${link}`, { confirm: true });
    expect(await res.json()).toEqual({ merged: true, provider: "google", profile: "victor" });
    expect(res.headers.getSetCookie().some((c) => c.startsWith("better-auth.session_token=;"))).toBe(true);

    expect(await env.DB.prepare(`SELECT 1 FROM "user" WHERE id = ?`).bind(b.userId).first()).toBeNull();
    expect(await ids(`SELECT "providerId" AS v FROM "account" WHERE "userId" = ?`, a.userId)).toEqual(["google", "twitch"]);
    expect(await ids("SELECT player_id AS v FROM user_cards WHERE user_id = ?", a.userId)).toEqual(["p1", "p2"]);
    expect(await ids("SELECT json_extract(snapshot, '$.name') AS v FROM profile_card_history WHERE user_id = ?", a.userId)).toEqual(["Card A"]);
    const profile = await SELF.fetch("http://test/api/users/victor").then((r) => r.json());
    expect(profile).toMatchObject({ id: a.userId, name: "Hagizao", card: { name: "Card A" }, cards: expect.arrayContaining(["p1", "p2"]) });
    const firstLogin = await env.DB.prepare(`SELECT "providerId" FROM "account" WHERE "userId" = ? ORDER BY "createdAt" LIMIT 1`).bind(a.userId).first<string>("providerId");
    expect(firstLogin).toBe("twitch");
  });

  it("leva os packs fechados da outra conta, sem duplicar o do mesmo código", async () => {
    const a = await login("a");
    const b = await login("b", ["google"]);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO user_packs (id, user_id, pack_type_id, code) VALUES ('pa', ?, 'pack-semanal', 'SAME-CODE')").bind(a.userId),
      env.DB.prepare("INSERT INTO user_packs (id, user_id, pack_type_id, code) VALUES ('pb1', ?, 'pack-semanal', 'SAME-CODE'), ('pb2', ?, 'pack-semanal', 'OTHER-CODE')").bind(b.userId, b.userId),
    ]);
    const link = await start(a.cookie);
    expect(await (await post("finish", `${b.cookie}; ${link}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await ids("SELECT id AS v FROM user_packs WHERE user_id = ?", a.userId)).toEqual(["pa", "pb2"]);
  });

  it("junta as sequências do resgate diário sem perder recorde nem ciclos", async () => {
    const a = await login("a");
    const b = await login("b", ["google"]);
    const c = await login("c");
    const d = await login("d", ["google"]);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO daily_streaks (user_id, last_day, streak, best, cycles) VALUES (?, '2026-01-10', 1, 4, 1)").bind(a.userId),
      env.DB.prepare("INSERT INTO daily_streaks (user_id, last_day, streak, best, cycles) VALUES (?, '2026-12-01', 30, 30, 2)").bind(b.userId),
      env.DB.prepare("INSERT INTO daily_streaks (user_id, last_day, streak, best, cycles) VALUES (?, '2026-12-01', 5, 9, 0)").bind(d.userId),
    ]);
    const streak = (id: string) => env.DB.prepare("SELECT last_day, streak, best, cycles FROM daily_streaks WHERE user_id = ?").bind(id).first();

    expect(await (await post("finish", `${b.cookie}; ${await start(a.cookie)}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await streak(a.userId)).toEqual({ last_day: "2026-12-01", streak: 30, best: 30, cycles: 3 });

    expect(await (await post("finish", `${d.cookie}; ${await start(c.cookie)}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await streak(c.userId)).toEqual({ last_day: "2026-12-01", streak: 5, best: 9, cycles: 0 });
  });

  it("leva o selo de artista, as cartas com a arte e as curtidas, sem deixar a conta curtir a si mesma", async () => {
    const a = await login("a");
    const b = await login("b", ["google"]);
    await seedPlayer("arte");
    await env.DB.batch([
      env.DB.prepare("INSERT INTO artists (user_id) VALUES (?)").bind(b.userId),
      env.DB.prepare("INSERT INTO card_artists (player_id, user_id) VALUES ('arte', ?)").bind(b.userId),
      env.DB.prepare("INSERT INTO card_likes (user_id, player_id) VALUES (?, 'arte')").bind(a.userId),
      env.DB.prepare("INSERT INTO profile_likes (user_id, artist_id) VALUES (?, ?)").bind(a.userId, b.userId),
    ]);
    const link = await start(a.cookie);
    expect(await (await post("finish", `${b.cookie}; ${link}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await ids("SELECT user_id AS v FROM artists")).toEqual([a.userId]);
    expect(await ids("SELECT user_id AS v FROM card_artists WHERE player_id = 'arte'")).toEqual([a.userId]);
    expect(await ids("SELECT user_id AS v FROM card_likes")).toEqual([]);
    expect(await ids("SELECT user_id AS v FROM profile_likes")).toEqual([]);
  });

  it("pede confirmação para juntar uma conta que já existia e recusa uma que já junta dois logins", async () => {
    const a = await login("a");
    const b = await login("Irmão", ["google"]);
    const both = await login("c", ["twitch", "google"]);
    await seedPlayer("p1");
    await env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'p1')").bind(b.userId).run();
    const link = await start(a.cookie);

    const ask = await post("finish", `${b.cookie}; ${link}`);
    expect(ask.status).toBe(409);
    expect(await ask.json()).toEqual({ code: "confirm", name: "Irmão", cards: 1 });
    expect(ask.headers.getSetCookie()).toEqual([]);
    expect(await env.DB.prepare(`SELECT 1 FROM "user" WHERE id = ?`).bind(b.userId).first()).not.toBeNull();

    const refused = await post("finish", `${both.cookie}; ${link}`, { confirm: true });
    expect(refused.status).toBe(409);
    expect(await refused.json()).toEqual({ code: "already_linked" });
    expect(await ids(`SELECT "providerId" AS v FROM "account" WHERE "userId" = ?`, a.userId)).toEqual(["twitch"]);
  });

  it("junta sem perguntar a conta criada no login da vinculação e traz a carta dela", async () => {
    const a = await login("a");
    const link = await start(a.cookie, "twitch");
    const b = await login("b", ["google"]);
    await saveCard(b.cookie, "Card B");
    expect(await (await post("finish", `${b.cookie}; ${link}`)).json()).toMatchObject({ merged: true, provider: "twitch" });
    expect(await SELF.fetch(`http://test/api/users/${a.userId}`).then((r) => r.json())).toMatchObject({ card: { name: "Card B" } });
    expect(await ids("SELECT json_extract(snapshot, '$.name') AS v FROM profile_card_history WHERE user_id = ?", a.userId)).toEqual(["Card B"]);
  });
});

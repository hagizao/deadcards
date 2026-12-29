import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login, seedPlayer } from "../helpers/fixtures";
import { ERA } from "../../src/lib/idle/save";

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

  it("juntar contas fica com o save do Cards Game de quem lutou mais", async () => {
    const a = await login("conta-a", ["twitch"]), b = await login("conta-b", ["google"]);
    const save = (xp: number) => JSON.stringify({ era: ERA, cards: { p1: { xp, tree: [] } } });
    const put = (id: string, xp: number) => env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'r', 1)").bind(id, save(xp)).run();
    await put(a.userId, 10); await put(b.userId, 900);
    const week = (id: string, n: number, wave: number) => env.DB.prepare("INSERT INTO idle_weeks (week, user_id, wave, at) VALUES (?, ?, ?, 1)").bind(n, id, wave).run();
    await week(a.userId, 1, 50); await week(b.userId, 1, 30); await week(a.userId, 2, 10); await week(b.userId, 2, 70); await week(b.userId, 3, 5);
    const link = await start(a.cookie);
    expect(await (await post("finish", `${b.cookie}; ${link}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await env.DB.prepare("SELECT save_json FROM idle_saves WHERE user_id = ?").bind(a.userId).first("save_json")).toBe(save(900));
    const { results } = await env.DB.prepare("SELECT week, wave FROM idle_weeks WHERE user_id = ? ORDER BY week").bind(a.userId).all();
    expect(results).toEqual([{ week: 1, wave: 50 }, { week: 2, wave: 70 }, { week: 3, wave: 5 }]);
  });

  it("progresso de antes de o jogo recomeçar não vence o de agora", async () => {
    const a = await login("a"), b = await login("b", ["google"]);
    const put = (id: string, save: object) => env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'r', 1)").bind(id, JSON.stringify(save)).run();
    const now = { era: ERA, cards: { p1: { xp: 5, tree: [] } } };
    await put(a.userId, { cards: { p1: { xp: 9000, tree: [] } } }); await put(b.userId, now);
    expect(await (await post("finish", `${b.cookie}; ${await start(a.cookie)}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await ids("SELECT save_json AS v FROM idle_saves")).toEqual([JSON.stringify(now)]);
  });

  it.each(["conta que fica", "conta que some"])("os recomeços contam como luta: vence o save com mais deles, na %s", async (where) => {
    const a = await login("a"), b = await login("b", ["google"]);
    const reborn = JSON.stringify({ era: ERA, cards: { p1: { xp: 100, tree: [], again: 2 } } }), plain = JSON.stringify({ era: ERA, cards: { p1: { xp: 900, tree: [] } } });
    const put = (id: string, save: string) => env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'r', 1)").bind(id, save).run();
    const stays = where === "conta que fica";
    await put(a.userId, stays ? reborn : plain); await put(b.userId, stays ? plain : reborn);
    expect(await (await post("finish", `${b.cookie}; ${await start(a.cookie)}`, { confirm: true })).json()).toMatchObject({ merged: true });
    expect(await ids("SELECT save_json AS v FROM idle_saves")).toEqual([reborn]);
  });
});

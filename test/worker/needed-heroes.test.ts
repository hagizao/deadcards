import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { NEEDED_HEROES_PATH, neededHeroPath } from "../../src/lib/neededHeroes";

const ADMIN_TWITCH = "190835130";

function put(hero: string, body: unknown, cookie?: string, origin = "http://test") {
  const headers = new Headers({ "content-type": "application/json", origin });
  if (cookie) headers.set("cookie", cookie);
  return SELF.fetch(`http://test${neededHeroPath(hero)}`, { method: "PUT", headers, body: JSON.stringify(body) });
}
const list = async () => (await SELF.fetch(`http://test${NEEDED_HEROES_PATH}`)).json();

describe("Cartas necessárias", () => {
  beforeEach(async () => { await env.DB.prepare("DELETE FROM needed_heroes").run(); });

  it("a lista é pública e começa vazia", async () => {
    expect(await list()).toEqual({});
  });

  it("só admin marca: sem login 401, conta comum 403, origem de fora 403", async () => {
    expect((await put("Abrams", { priority: 3 })).status).toBe(401);
    const { cookie } = await login("fan");
    expect((await put("Abrams", { priority: 3 }, cookie)).status).toBe(403);
    const { cookie: adm } = await login("adm", ["twitch"], ADMIN_TWITCH);
    expect((await put("Abrams", { priority: 3 }, adm, "https://evil.example")).status).toBe(403);
    expect(await list()).toEqual({});
  });

  it("admin marca, troca e tira a prioridade", async () => {
    const { cookie } = await login("adm", ["twitch"], ADMIN_TWITCH);
    expect(await (await put("Mo & Krill", { priority: 3 }, cookie)).json()).toEqual({ "Mo & Krill": 3 });
    expect(await (await put("Abrams", { priority: 1 }, cookie)).json()).toEqual({ "Mo & Krill": 3, Abrams: 1 });
    expect(await (await put("Abrams", { priority: 2 }, cookie)).json()).toEqual({ "Mo & Krill": 3, Abrams: 2 });
    expect(await (await put("Mo & Krill", { priority: null }, cookie)).json()).toEqual({ Abrams: 2 });
    expect(await list()).toEqual({ Abrams: 2 });
  });

  it("recusa herói fora da lista e prioridade inválida", async () => {
    const { cookie } = await login("adm", ["twitch"], ADMIN_TWITCH);
    expect((await put("Fathom", { priority: 1 }, cookie)).status).toBe(404);
    expect((await put("Abrams", { priority: 4 }, cookie)).status).toBe(400);
    expect((await put("Abrams", { priority: "3" }, cookie)).status).toBe(400);
    expect((await put("Abrams", {}, cookie)).status).toBe(400);
    expect(await list()).toEqual({});
  });
});

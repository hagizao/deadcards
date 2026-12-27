import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";

async function savePlayer(cookie: string, skin: unknown) {
  await env.DB.prepare("INSERT OR IGNORE INTO teams (id, name, tag) VALUES ('t1', 'Team', 'TM')").run();
  return SELF.fetch("http://test/api/players/p1", {
    method: "PUT",
    headers: { cookie, origin: "http://test", "content-type": "application/json" },
    body: JSON.stringify({ name: "P", teamId: "t1", stats: {}, skin }),
  });
}
const stored = async () => JSON.parse((await env.DB.prepare("SELECT extra_json FROM players WHERE id = 'p1'").first<{ extra_json: string }>())!.extra_json).skin;

describe("Armário da carta", () => {
  it("salva as roupas e volta ao original", async () => {
    const { cookie } = await login("admvicli", ["twitch"], "190835130");
    const skin = { colors: { top: "#1e1e26" }, hat: "cap", aura: "storm", auraColor: "#5ac8ff" };
    expect((await savePlayer(cookie, { ...skin, lixo: 1 })).status).toBe(200);
    expect(await stored()).toEqual(skin);
    expect((await savePlayer(cookie, undefined)).status).toBe(200);
    expect(await stored()).toBeUndefined();
  });

  it("recusa peça e cor que não existem", async () => {
    const { cookie } = await login("admvicli", ["twitch"], "190835130");
    expect((await savePlayer(cookie, { hat: "x" })).status).toBe(400);
    expect((await savePlayer(cookie, { colors: { top: "red" } })).status).toBe(400);
  });
});

import { SELF, env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { PROFILE_CARD_PATH, PROFILE_PREFERENCES_PATH } from "../../src/lib/profile";

const ownCard = { name: "Minha carta", hero: "Abrams", stats: { MIR: 70, MAC: 70, SUP: 70, MOV: 70, POL: 70, CON: 70 } };
const request = (path: string, cookie?: string, body?: unknown, method = body === undefined ? "GET" : "PUT", origin?: string) => SELF.fetch(`http://test${path}`, {
  method, headers: { ...(cookie ? { cookie } : {}), ...(origin ? { origin } : {}), "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
});

describe("Imagem da própria carta no perfil", () => {
  it("exige sessão, carta própria e aceita apenas a escolha, nunca imagem ou URL", async () => {
    const { cookie } = await login("Alice");
    const other = await login("Bob");
    await request(PROFILE_CARD_PATH, other.cookie, ownCard);
    expect((await request(PROFILE_PREFERENCES_PATH)).status).toBe(401);
    expect((await request(PROFILE_PREFERENCES_PATH, undefined, { cardAvatar: true })).status).toBe(401);
    expect((await request(PROFILE_PREFERENCES_PATH, cookie, { cardAvatar: true })).status).toBe(409);
    for (const body of [null, {}, { cardAvatar: "true" }, { cardAvatar: true, image: "https://example.com/photo.jpg" }, { cardAvatar: true, userId: other.userId }, { image: ownCard }]) {
      expect((await request(PROFILE_PREFERENCES_PATH, cookie, body)).status).toBe(400);
    }
    expect((await request(PROFILE_PREFERENCES_PATH, cookie, { cardAvatar: false }, "PUT", "https://evil.example")).status).toBe(403);
    expect((await request(PROFILE_PREFERENCES_PATH, cookie, { cardAvatar: false }, "PATCH")).status).toBe(405);
    expect(await (await request(PROFILE_PREFERENCES_PATH, cookie)).json()).toEqual({ cardAvatar: false, card: null });
  });

  it("publica a própria carta como avatar e acompanha as mudanças sem aceitar outra imagem", async () => {
    const { cookie, userId } = await login("Alice");
    await request(PROFILE_CARD_PATH, cookie, ownCard);
    expect((await request(PROFILE_PREFERENCES_PATH, cookie, { cardAvatar: true })).status).toBe(200);
    expect(await (await request("/api/me", cookie)).json()).toMatchObject({ avatarCard: ownCard });
    expect(await (await request(`/api/users/${userId}`)).json()).toMatchObject({ avatarCard: ownCard });
    const updated = { ...ownCard, hero: "Wraith", name: "Carta atualizada" };
    await request(PROFILE_CARD_PATH, cookie, updated);
    expect(await (await request("/api/me", cookie)).json()).toMatchObject({ avatarCard: updated });
    expect(await (await request(PROFILE_PREFERENCES_PATH, cookie, { cardAvatar: false })).json()).toEqual({ cardAvatar: false, card: updated });
    expect(await (await request("/api/me", cookie)).json()).not.toHaveProperty("avatarCard");
  });

  it("remover a carta desativa a opção e não afeta outra conta", async () => {
    const alice = await login("Alice");
    const bob = await login("Bob");
    for (const user of [alice, bob]) { await request(PROFILE_CARD_PATH, user.cookie, ownCard); await request(PROFILE_PREFERENCES_PATH, user.cookie, { cardAvatar: true }); }
    await env.DB.prepare("DELETE FROM profile_cards WHERE user_id = ?").bind(alice.userId).run();
    expect(await (await request(PROFILE_PREFERENCES_PATH, alice.cookie)).json()).toEqual({ cardAvatar: false, card: null });
    expect(await (await request(PROFILE_PREFERENCES_PATH, bob.cookie)).json()).toEqual({ cardAvatar: true, card: ownCard });
  });
});

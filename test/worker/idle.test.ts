import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login, seedPlayer } from "../helpers/fixtures";
import { IDLE_PATH, SPAN, cleanSave, unfair, type IdleGet } from "../../src/lib/idle/fair";
import { newSave, type Save } from "../../src/lib/idle/save";

const call = (cookie: string | undefined, method = "GET", body?: unknown) =>
  SELF.fetch(`http://test${IDLE_PATH}`, { method, headers: { ...(cookie ? { cookie } : {}), origin: "http://test", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
const get = async (cookie?: string) => (await (await call(cookie)).json()) as IdleGet;
const put = async (cookie: string | undefined, save: unknown, base: string | null, rev: string, fresh?: boolean) => {
  const res = await call(cookie, "PUT", { save, base, rev, fresh });
  return { status: res.status, code: ((await res.json()) as { code?: string }).code };
};
const card = (xp: number, tree: string[] = []) => ({ ...newSave(), team: ["p1"], cards: { p1: { xp, tree } } }) satisfies Save;
/** Faz de conta que a última gravação foi há tantos minutos. */
const age = (userId: string, minutes: number) => env.DB.prepare("UPDATE idle_saves SET updated_at = ? WHERE user_id = ?").bind(Date.now() - minutes * 60_000, userId).run();

describe("Cards Game: progresso na conta", () => {
  it("visitante lê sem erro e não grava", async () => {
    expect(await get()).toEqual({ user: null, save: null, rev: null });
    expect(await put(undefined, card(1), null, "rev-00000001")).toEqual({ status: 401, code: "login" });
  });

  it("guarda, devolve e só aceita quem gravou por último", async () => {
    const { userId, cookie } = await login("jogador");
    // progresso de visitante sobe inteiro no primeiro login
    expect((await put(cookie, card(500, ["MIR-root"]), null, "rev-00000001")).status).toBe(200);
    const got = await get(cookie);
    expect(got).toMatchObject({ user: userId, rev: "rev-00000001", save: { cards: { p1: { xp: 500, tree: ["MIR-root"] } } } });
    // resposta perdida: mandar de novo não dá erro
    expect((await put(cookie, card(500), null, "rev-00000001")).status).toBe(200);
    expect((await put(cookie, card(500, ["MIR-root"]), "rev-00000001", "rev-00000002")).status).toBe(200);
    expect(await put(cookie, card(500, ["MIR-root"]), "rev-00000001", "rev-00000003")).toEqual({ status: 409, code: "stale" });
    expect((await get(cookie)).rev).toBe("rev-00000002");
  });

  it("o jogo recomeçou para todos: progresso de antes volta zerado, não é aceito de novo, e a coleção fica", async () => {
    const { userId, cookie } = await login("veterano");
    const old = { ...card(900), era: undefined, best: 60, far: 60, souls: 500 };
    await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'rev-antiga1', 1)").bind(userId, JSON.stringify(old)).run();
    await seedPlayer();
    await env.DB.prepare("INSERT INTO user_cards (user_id, player_id) VALUES (?, 'p1')").bind(userId).run();
    expect(await get(cookie)).toEqual({ user: userId, save: newSave(), rev: "rev-antiga1" });
    // aba antiga ainda aberta: o que ela manda não entra
    expect(await put(cookie, old, "rev-antiga1", "rev-00000001")).toEqual({ status: 400, code: "invalid" });
    expect((await put(cookie, newSave(), "rev-antiga1", "rev-00000002")).status).toBe(200);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM user_cards WHERE user_id = ?").bind(userId).first("n")).toBe(1);
  });

  it("recusa ganho que não cabe no tempo, e aceita quando cabe", async () => {
    const { userId, cookie } = await login("apressado");
    await put(cookie, card(100), null, "rev-00000001");
    expect(await put(cookie, card(400), "rev-00000001", "rev-00000002")).toEqual({ status: 422, code: "xp" });
    expect(await put(cookie, { ...card(100), souls: 9e6 }, "rev-00000001", "rev-00000002")).toEqual({ status: 422, code: "souls" });
    await age(userId, 200);
    expect((await put(cookie, card(300), "rev-00000001", "rev-00000002")).status).toBe(200);
    // recomeçar do zero e trocar pelo save escolhido também valem
    expect((await put(cookie, newSave(), "rev-00000002", "rev-00000003")).status).toBe(200);
    expect((await put(cookie, card(500), "rev-00000003", "rev-00000004", true)).status).toBe(200);
  });

  it("progresso trazido de fora tem teto, e gravar muitas vezes seguidas não rende nada", async () => {
    const { userId, cookie } = await login("furão");
    expect(await put(cookie, card(SPAN * 2), null, "rev-00000001")).toEqual({ status: 422, code: "xp" });
    expect((await put(cookie, newSave(), null, "rev-00000001")).status).toBe(200);
    // a sorte de dois estilhaços cabe; depois dela, só com tempo
    let last = "rev-00000001"; const got: number[] = [];
    for (let i = 1; i <= 5; i++) { const rev = `rev-1000000${i}`, r = await put(cookie, { ...newSave(), shards: i }, last, rev); got.push(r.status); if (r.status === 200) last = rev; }
    expect(got).toEqual([200, 200, 422, 422, 422]);
    // sumir um ano também não dá um ano de ganhos
    await age(userId, 525_600);
    expect((await put(cookie, { ...card(SPAN * 2), shards: 2 }, last, "rev-20000001")).code).toBe("xp");
    expect((await put(cookie, { ...newSave(), shards: 2 }, last, "rev-20000001")).status).toBe(200);
  });

  it("recusa o que não é um save", async () => {
    const { cookie } = await login("curioso");
    for (const bad of [null, "x", {}, { ...newSave(), uid: "a" }, { ...newSave(), souls: -5 }, { ...newSave(), bag: [{ uid: 9, def: "relic:nada", rarity: "eternus", wave: 1, lvl: 0 }] }]) expect((await put(cookie, bad, null, "rev-00000001")).status).toBe(400);
    expect((await put(cookie, newSave(), null, "curto")).status).toBe(400);
    expect((await get(cookie)).save).toBeNull();
  });

  it("item não muda de raridade nem perde nível, árvore sem pontos volta vazia e campo estranho some", () => {
    const item = { uid: 1, def: "relic:cheatDeath", rarity: "archon", wave: 1, lvl: 2 } as Save["bag"][number], one = { ...newSave(), uid: 2, best: 5, bag: [item] };
    expect(unfair(one, one, 0)).toBeNull();
    expect(unfair(one, { ...one, bag: [{ ...item, rarity: "eternus" }] }, 1e6)).toBe("item");
    expect(unfair(one, { ...one, bag: [{ ...item, lvl: 1 }] }, 1e6)).toBe("item");
    expect(cleanSave({ ...card(0, ["MIR-root"]), extra: 1 })).toMatchObject({ cards: { p1: { tree: [] } } });
    expect(cleanSave({ ...card(0), extra: 1 })).not.toHaveProperty("extra");
  });
});

describe("perfil público: o que vem do Cards Game", () => {
  const profile = async (key: string) => (await (await SELF.fetch(`http://test/api/users/${key}`)).json()) as { idle: unknown };
  it("quem nunca lutou não tem vitrine; quem lutou mostra só o time, os números e as peças que são dele", async () => {
    const { userId, cookie } = await login("vitrine");
    expect((await profile(userId)).idle).toBeNull();
    const save: Save = { ...card(500), souls: 12, best: 60, far: 60, flair: ["fx:dust"], front: { fx: "dust", frame: "crown" } };
    expect((await put(cookie, save, null, "rev-00000001")).status).toBe(200);
    const { idle } = await profile(userId);
    expect(idle).toMatchObject({ far: 60, team: ["p1"], front: { fx: "dust" } });
    expect(Object.keys(idle as object).sort()).toEqual(["far", "feats", "front", "gear", "level", "marks", "team"]);
    expect((idle as { front: object }).front).not.toHaveProperty("frame");
  });
});

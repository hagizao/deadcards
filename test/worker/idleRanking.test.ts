import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { IDLE_PATH, RANK_PATH, type Ranking } from "../../src/lib/idle/fair";
import { weekOf } from "../../src/lib/idle/goals";
import { ENDLESS, FINISHED, curveAt, scoreOf } from "../../src/lib/idle/places";
import { newSave, type Save } from "../../src/lib/idle/save";

const headers = (cookie?: string) => ({ ...(cookie ? { cookie } : {}), origin: "http://test", "content-type": "application/json" });
const rank = async (cookie?: string) => (await (await SELF.fetch(`http://test${RANK_PATH}`, { headers: headers(cookie) })).json()) as Ranking;
/** A primeira onda do infinito com esta dificuldade. */
const ENDLESS_AT = (curve: number) => { let w = 1; while (curveAt(ENDLESS, w) < curve) w++; return w; };
const week = () => weekOf(Date.now());
/** Time de quem chegou longe de verdade: o servidor confere a força e as horas de luta. */
const strong = { team: ["a", "b", "c"], uid: 100, cards: Object.fromEntries(["a", "b", "c"].map((id) => [id, { xp: 3000, tree: [] }])) };
const put = (cookie: string, best: number, base: string | null, rev: string, id = week()) =>
  SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save: { ...newSave(), ...strong, best, week: { id, best } }, base, rev }) });
const wave = (userId: string) => env.DB.prepare("SELECT wave FROM idle_weeks WHERE user_id = ? AND week = ?").bind(userId, week()).first<number>("wave");

const gear = [0, 1, 2].map((i) => Object.fromEntries(["weapon", "head", "chest", "boots"].map((k, j) => [k, { uid: i * 9 + j + 1, def: `rats:${k}`, rarity: "ascendant", wave: 1000, lvl: 60 }])));

describe("Cards Game: ranking da semana", () => {
  beforeEach(async () => { await env.DB.prepare("DELETE FROM idle_weeks").run(); });

  it("gravar o jogo põe a onda da semana, que só sobe", async () => {
    const { userId, cookie } = await login("subindo");
    expect((await put(cookie, 40, null, "rev-00000001")).status).toBe(200);
    expect(await wave(userId)).toBe(40);
    expect((await put(cookie, 40, "rev-00000001", "rev-00000002", week() - 1)).status).toBe(200);
    expect(await wave(userId)).toBe(40);
  });

  it("save da 1.26.0, sem empréstimo, abre inteiro, continua gravando e segue no ranking e no perfil", async () => {
    const { userId, cookie } = await login("veterano");
    const old = { ...newSave(), ...strong, team: [], best: 60, far: 60, souls: 900, week: { id: week(), best: 60 } };
    await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'rev-00000001', ?)").bind(userId, JSON.stringify(old), Date.now() - 60_000).run();
    await env.DB.prepare("INSERT INTO idle_weeks (user_id, week, wave, at) VALUES (?, ?, 60, ?)").bind(userId, week(), Date.now()).run();
    const read = async () => ((await (await SELF.fetch(`http://test${IDLE_PATH}`, { headers: headers(cookie) })).json()) as { save: object }).save;
    expect(await read()).toMatchObject({ best: 60, far: 60, souls: 900, cards: strong.cards });
    expect((await rank(cookie)).me).toMatchObject({ wave: 60 });
    const res = await SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save: { ...old, loan: ["a", "b", "c"] }, base: "rev-00000001", rev: "rev-00000002" }) });
    expect(res.status).toBe(200);
    expect(await read()).toMatchObject({ souls: 900, cards: strong.cards, loan: ["a", "b", "c"] });
    expect(await wave(userId)).toBe(60);
    expect(((await (await SELF.fetch(`http://test/api/users/${userId}`)).json()) as { idle: unknown }).idle).toMatchObject({ far: 60 });
  });

  it("onda que não cabe no tempo entra só até onde dá", async () => {
    const { userId, cookie } = await login("pulando");
    await put(cookie, 150, null, "rev-00000001");
    await env.DB.prepare("UPDATE idle_weeks SET wave = 10 WHERE user_id = ?").bind(userId).run();
    await env.DB.prepare("UPDATE idle_saves SET updated_at = ? WHERE user_id = ?").bind(Date.now() - 60_000, userId).run();
    expect((await put(cookie, 150, "rev-00000001", "rev-00000002")).status).toBe(200);
    expect(await wave(userId)).toBeLessThan(80);
  });

  it("quem já abriu um local mais longe pode começar a semana por ele", async () => {
    const { userId, cookie } = await login("longe");
    const at = scoreOf(2, 20), save = { ...newSave(), ...strong, gear: gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { ...i, wave: 290, lvl: 10 }]))), best: 300, far: at };
    const send = (week: object | undefined, base: string | null, rev: string) => SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save: { ...save, week }, base, rev }) });
    expect((await send(undefined, null, "rev-00000001")).status).toBe(200);
    await env.DB.prepare("UPDATE idle_saves SET updated_at = ? WHERE user_id = ?").bind(Date.now() - 60_000, userId).run();
    expect((await send({ id: week(), best: at }, "rev-00000001", "rev-00000002")).status).toBe(200);
    expect(await wave(userId)).toBe(at);
  });

  it("o infinito entra acima da jornada, e só para quem já a venceu", async () => {
    const { userId, cookie } = await login("infinito");
    const save = { ...newSave(), ...strong, best: 1020, far: FINISHED };
    // chegou aqui antes desta gravação: uma conta nova não teria tempo para isso
    await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'rev-00000001', ?)").bind(userId, JSON.stringify({ ...save, gear, cards: Object.fromEntries(strong.team.map((id) => [id, { xp: 9000, tree: [] }])) }), Date.now()).run();
    const send = (more: object, base: string | null, rev: string) => SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save: { ...save, gear, cards: Object.fromEntries(strong.team.map((id) => [id, { xp: 9000, tree: [] }])), ...more }, base, rev }) });
    await env.DB.prepare("UPDATE idle_saves SET updated_at = ? WHERE user_id = ?").bind(Date.now() - 60_000, userId).run();
    expect((await send({ endless: 12, steep: true, week: { id: week(), best: FINISHED + 12 } }, "rev-00000001", "rev-00000002")).status).toBe(200);
    expect(await wave(userId)).toBe(FINISHED + 12);
  });

  it("na semana em que o infinito endureceu, quem já estava nele volta para a onda 1, e o save antigo não desfaz isso", async () => {
    const people = await Promise.all(["longe", "venceu", "jornada"].map((n) => login(n))), at = [FINISHED + 181, FINISHED, 1800];
    const put = (id: string, w: number, n: number) => env.DB.prepare("INSERT INTO idle_weeks (week, user_id, wave, at) VALUES (?, ?, ?, 1)").bind(w, id, n).run();
    for (const [i, p] of people.entries()) for (const w of [2973, 2974]) await put(p.userId, w, at[i]);
    for (const q of env.TEST_MIGRATIONS.find((m) => m.name.startsWith("0029"))!.queries) await env.DB.prepare(q).run();
    const read = (w: number) => Promise.all(people.map((p) => env.DB.prepare("SELECT wave FROM idle_weeks WHERE week = ? AND user_id = ?").bind(w, p.userId).first<number>("wave")));
    expect(await read(2974)).toEqual([FINISHED + 1, FINISHED, 1800]); expect(await read(2973)).toEqual(at);

    // aba aberta com o jogo de antes: manda a pontuação da régua antiga e continua na onda 1
    const { userId, cookie } = await login("aba-velha"), save = { ...newSave(), ...strong, gear, cards: Object.fromEntries(strong.team.map((id) => [id, { xp: 9000, tree: [] }])), best: 1040, far: FINISHED, endless: 181, week: { id: week(), best: FINISHED + 181 } };
    await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'rev-00000001', ?)").bind(userId, JSON.stringify(save), Date.now() - 3_600_000).run();
    expect((await SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save, base: "rev-00000001", rev: "rev-00000002" }) })).status).toBe(200);
    expect(await wave(userId)).toBe(FINISHED + 1);
  });

  it("recorde que o time não explica não trava a conta: o progresso entra e só o recorde é limitado", async () => {
    const { userId, cookie } = await login("recorde"), cards = (xp: number) => Object.fromEntries(strong.team.map((id) => [id, { xp, tree: [] }]));
    const old = { ...newSave(), ...strong, gear, cards: cards(9000), best: 1020, far: FINISHED };
    await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, 'rev-00000001', ?)").bind(userId, JSON.stringify(old), Date.now() - 6 * 3_600_000).run();
    // um item achado além de onde este time alcançaria
    const now = { ...old, cards: cards(9100), uid: 101, bag: [{ uid: 100, def: "rats:head", rarity: "archon", wave: 1100, lvl: 0 }], steep: true, week: { id: week(), best: FINISHED + ENDLESS_AT(1400) } };
    const send = (save: object, base: string, rev: string) => SELF.fetch(`http://test${IDLE_PATH}`, { method: "PUT", headers: headers(cookie), body: JSON.stringify({ save, base, rev }) });
    const read = async () => ((await (await SELF.fetch(`http://test${IDLE_PATH}`, { headers: headers(cookie) })).json()) as { save: Save }).save;
    await env.DB.prepare("UPDATE idle_saves SET updated_at = ? WHERE user_id = ?").bind(Date.now() - 20 * 3_600_000, userId).run();
    const res = await send({ ...now, best: 1400, endless: ENDLESS_AT(1400) }, "rev-00000001", "rev-00000002");
    expect([res.status, await res.text()]).toEqual([200, '{"ok":true}']);
    const kept = await read();
    expect(kept.cards!.a.xp).toBe(9100); expect(kept.bag).toHaveLength(1); expect(kept.claim).toBe(1400);
    expect(kept.endless).toBeGreaterThan(0); expect(kept.endless).toBeLessThan(ENDLESS_AT(1400)); expect(kept.best).toBe(curveAt(ENDLESS, kept.endless!));
    expect(await wave(userId)).toBeLessThanOrEqual(FINISHED + kept.endless!); expect(await wave(userId)).toBeGreaterThan(FINISHED);
    // continua gravando daqui e de outro aparelho, que abre o que a conta guardou
    expect((await send({ ...now, best: 1400, endless: ENDLESS_AT(1400), souls: 5 }, "rev-00000002", "rev-00000003")).status).toBe(200);
    expect((await send({ ...(await read()), souls: 9 }, "rev-00000003", "rev-00000004")).status).toBe(200);
    expect((await read()).souls).toBe(9);
  });

  it("mostra os dez primeiros e a posição de quem ficou de fora, sem sobrenome", async () => {
    const people = await Promise.all(Array.from({ length: 12 }, (_, i) => login(`rank${i}`)));
    for (const [i, p] of people.entries()) await env.DB.prepare("INSERT INTO idle_weeks (week, user_id, wave, at) VALUES (?, ?, ?, ?)").bind(week(), p.userId, i < 2 ? 100 : 100 - i, i).run();
    await env.DB.prepare('UPDATE "user" SET name = ? WHERE id = ?').bind("Maria Clara Souza", people[0].userId).run();
    const last = await rank(people[11].cookie);
    expect(last.top).toHaveLength(10);
    // empate: quem chegou antes fica na frente
    expect(last.top[0]).toMatchObject({ name: "Maria S.", wave: 100, me: false });
    expect(last.me).toMatchObject({ place: 12, wave: 89 });
    expect(JSON.stringify(last)).not.toContain(people[0].userId);
    const second = await rank(people[1].cookie);
    expect(second.me?.place).toBe(2);
    expect(second.top[1].me).toBe(true);
    expect((await rank()).me).toBeNull();
    expect((await rank((await login("parado")).cookie)).me).toBeNull();
  });
});

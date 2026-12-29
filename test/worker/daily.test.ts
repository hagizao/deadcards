import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { DAILY_CLAIM_PATH, DAILY_PATH, DAILY_REWARDS_PATH, dayKey, fuzzyChance, type DailyClaim, type DailyStatus } from "../../src/lib/daily";

const ADMIN = "190835130";
const req = (cookie: string | undefined, path: string, method = "GET", body?: unknown) =>
  SELF.fetch(`http://test${path}`, {
    method,
    headers: { ...(cookie ? { cookie } : {}), origin: "http://test", "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const setRewards = (rewards: { day: number; packTypeId: string }[]) =>
  env.DB.prepare("INSERT INTO settings (key, value_json) VALUES ('dailyRewards', ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json").bind(JSON.stringify(rewards)).run();
/** Volta o último resgate `days` dias no tempo (simula a virada do dia sem mexer no relógio). */
const rewind = (userId: string, days: number) =>
  env.DB.prepare("UPDATE daily_streaks SET last_day = ? WHERE user_id = ?").bind(dayKey(Date.now() - days * 86400_000), userId).run();
const claim = async (cookie: string) => {
  const res = await req(cookie, DAILY_CLAIM_PATH, "POST");
  return { status: res.status, body: (await res.json()) as DailyClaim & { code?: string } };
};

describe("Resgate diário", () => {
  beforeEach(async () => {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM settings WHERE key = 'dailyRewards'"),
      env.DB.prepare("DELETE FROM daily_streaks"),
      env.DB.prepare("DELETE FROM user_packs WHERE code LIKE 'daily:%'"),
    ]);
  });

  it("o dia vira à meia-noite de Brasília", () => {
    expect(dayKey(Date.UTC(2026, 0, 2, 2, 59))).toBe("2026-01-01");
    expect(dayKey(Date.UTC(2026, 0, 2, 3, 0))).toBe("2026-01-02");
  });

  it("chance em faixa: sempre verdade, sem o número exato", () => {
    const say = (p: number) => { const f = fuzzyChance(p); return f.n === 0 ? "nunca" : `${f.more ? ">" : "<"}${f.n}`; };
    expect([0, 1, 2, 3, 5, 8, 9.9, 10, 15, 20, 30, 51, 100].map(say)).toEqual(["nunca", "<2", "<5", "<5", "<10", "<10", "<10", ">5", ">10", ">10", ">20", ">50", ">50"]);
  });

  it("cada marco traz as chances de especial e de Eternus do pack", async () => {
    await setRewards([{ day: 3, packTypeId: "pack-semanal" }]);
    const s = (await (await req(undefined, DAILY_PATH)).json()) as DailyStatus;
    const t = await env.DB.prepare("SELECT odds_json, rarity_json FROM pack_types WHERE id = 'pack-semanal'").first<{ odds_json: string; rarity_json: string | null }>();
    const rarity = t!.rarity_json ? (JSON.parse(t!.rarity_json) as { eternus: number }) : null;
    expect(s.rewards[0].odds).toEqual({ special: (JSON.parse(t!.odds_json) as { special: number }).special, ...(rarity ? { eternus: rarity.eternus } : {}) });
  });

  it("sem marcos fica desligado", async () => {
    const { cookie } = await login("fan");
    const s = (await (await req(undefined, DAILY_PATH)).json()) as DailyStatus;
    expect(s).toEqual({ length: 0, rewards: [], me: null });
    expect((await claim(cookie)).status).toBe(404);
  });

  it("um resgate por dia; quem falta continua de onde parou e nunca volta a zero", async () => {
    await setRewards([{ day: 10, packTypeId: "pack-semanal" }]);
    const { cookie, userId } = await login("fan");
    expect((await req(undefined, DAILY_CLAIM_PATH, "POST")).status).toBe(401);

    const first = await claim(cookie);
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ day: 1, pack: null, status: { length: 10, me: { streak: 1, best: 1, claimedToday: true, nextDay: 2 } } });
    const again = await claim(cookie);
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("claimed");

    await rewind(userId, 1);
    expect((await claim(cookie)).body.status.me).toMatchObject({ streak: 2, best: 2 });

    for (const [i, gone] of [2, 7, 400].entries()) {
      await rewind(userId, gone);
      const before = (await (await req(cookie, DAILY_PATH)).json()) as DailyStatus;
      expect(before.me).toMatchObject({ streak: 2 + i, claimedToday: false, nextDay: 3 + i });
      expect((await claim(cookie)).body).toMatchObject({ day: 3 + i, status: { me: { streak: 3 + i, best: 3 + i } } });
      expect((await claim(cookie)).status).toBe(409);
    }
  });

  it("dia de marco dá o pack; depois do último marco o ciclo recomeça", async () => {
    await setRewards([{ day: 2, packTypeId: "pack-semanal" }]);
    const { cookie, userId } = await login("fan");
    expect((await claim(cookie)).body.pack).toBeNull();
    await rewind(userId, 1);
    const milestone = await claim(cookie);
    expect(milestone.body).toMatchObject({ day: 2, pack: { type: { id: "pack-semanal" } }, status: { me: { streak: 2, cycles: 1, nextDay: 1 } } });
    const inv = (await (await req(cookie, "/api/packs")).json()) as { packs: { id: string }[] };
    expect(inv.packs.map((p) => p.id)).toEqual([milestone.body.pack!.id]);
    await rewind(userId, 1);
    expect((await claim(cookie)).body).toMatchObject({ day: 1, pack: null, status: { me: { streak: 3, best: 3, cycles: 1 } } });
  });

  it("ciclo de um dia só: todo resgate é dia de pack e fecha o ciclo", async () => {
    await setRewards([{ day: 1, packTypeId: "pack-semanal" }]);
    const { cookie, userId } = await login("fan");
    expect((await claim(cookie)).body).toMatchObject({ day: 1, pack: { type: { id: "pack-semanal" } }, status: { me: { streak: 1, cycles: 1 } } });
    await rewind(userId, 1);
    expect((await claim(cookie)).body).toMatchObject({ day: 1, pack: { type: { id: "pack-semanal" } }, status: { me: { streak: 2, cycles: 2 } } });
  });

  it("marcos: só admin, validados, e pack em uso não pode ser apagado", async () => {
    const { cookie } = await login("admvicli", ["twitch"], ADMIN);
    const { cookie: fan } = await login("fan");
    const ok = { rewards: [{ day: 10, packTypeId: "pack-semanal" }, { day: 3, packTypeId: "pack-semanal" }] };
    expect((await req(fan, DAILY_REWARDS_PATH, "PUT", ok)).status).toBe(403);
    for (const rewards of [[{ day: 0, packTypeId: "pack-semanal" }], [{ day: 61, packTypeId: "pack-semanal" }], [{ day: 3, packTypeId: "pack-semanal" }, { day: 3, packTypeId: "pack-semanal" }],
      [{ day: 2.5, packTypeId: "pack-semanal" }], Array.from({ length: 11 }, (_, i) => ({ day: i + 1, packTypeId: "pack-semanal" })), "x"])
      expect((await req(cookie, DAILY_REWARDS_PATH, "PUT", { rewards })).status).toBe(400);
    expect((await req(cookie, DAILY_REWARDS_PATH, "PUT", { rewards: [{ day: 3, packTypeId: "nao-existe" }] })).status).toBe(400);
    const saved = await req(cookie, DAILY_REWARDS_PATH, "PUT", ok);
    expect(saved.status).toBe(200);
    expect(((await saved.json()) as DailyStatus).rewards.map((r) => r.day)).toEqual([3, 10]);
    await env.DB.prepare("INSERT OR IGNORE INTO pack_types (id, name, odds_json) VALUES ('so-premio', 'Prêmio', '{\"alt\":80,\"signature\":15,\"special\":5}')").run();
    expect((await req(cookie, DAILY_REWARDS_PATH, "PUT", { rewards: [{ day: 5, packTypeId: "so-premio" }] })).status).toBe(200);
    const del = await req(cookie, "/api/pack-types/so-premio", "DELETE");
    expect(del.status).toBe(409);
    expect(((await del.json()) as { code: string }).code).toBe("in_daily");
  });

  it("o perfil público mostra os dias resgatados, também de quem sumiu", async () => {
    await setRewards([{ day: 10, packTypeId: "pack-semanal" }]);
    const { cookie, userId } = await login("fan");
    await claim(cookie);
    await rewind(userId, 1);
    await claim(cookie);
    const p = (await (await req(undefined, `/api/users/${userId}`)).json()) as { streak: unknown };
    expect(p.streak).toEqual({ current: 2, best: 2, cycles: 0 });
    await rewind(userId, 3);
    expect(((await (await req(undefined, `/api/users/${userId}`)).json()) as { streak: unknown }).streak).toEqual({ current: 2, best: 2, cycles: 0 });
  });
});

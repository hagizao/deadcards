import { describe, expect, it } from "vitest";
import { cleanSave, judge, unfair, type Purse } from "../src/lib/idle/fair";
import { CHEST_EACH, CHEST_FULL, CHEST_ITEMS, CONTRACTS, CRATE, CRATE_MAX, cratePrice, chestSouls, contractPay, contractsOf, markPay, nextGoal, waiting, weekEnd, weekOf } from "../src/lib/idle/goals";
import { rareShare, rarityRank, type Item } from "../src/lib/idle/items";
import { ENDLESS, HUNTS, PARK } from "../src/lib/idle/places";
import { claimAll, claimContract, claimMark, openChest, settle, tally, today } from "../src/lib/idle/rewards";
import { applyPlan, addLoot, buildCost, equip, growCrate, newSave, planSwap, ruled, saveBuild, scrap, toggleLock, trainedOf, useBuild as applyBuild, type Save } from "../src/lib/idle/save";
import { dayOf } from "../src/lib/idle/shop";

const NOON = Date.UTC(2026, 11, 27, 15), MIN = 60_000, DAY = 86_400_000;
const item = (uid: number, set: string, rarity: Item["rarity"], wave = 10): Item => ({ uid, def: `${set}:weapon`, rarity, wave, lvl: 0 });
const SET = "rats";

describe("Baú de Aventura", () => {
  const ready: Save = { ...newSave(), best: 40, chest: { min: 0, at: NOON, n: 0 } };
  it("enche com o time parado, para em 10 itens e não anda durante a luta", () => {
    expect(settle(ready, NOON + 60 * MIN, false).chest?.min).toBe(60);
    expect(settle(ready, NOON + 60 * MIN, true).chest).toEqual({ min: 0, at: NOON + 60 * MIN, n: 0 });
    expect(settle(ready, NOON + 9 * DAY, false).chest?.min).toBe(CHEST_FULL);
    expect(settle(ready, NOON - DAY, false).chest?.min).toBe(0);
    expect(settle(newSave(), NOON, false).chest).toBeUndefined();
  });
  it("entrega o que juntou, guarda a sobra e não dá nada duas vezes", () => {
    const now = NOON + (CHEST_EACH * 2 + 10) * MIN, { save, haul } = openChest(ready, now);
    expect(haul?.items).toHaveLength(2);
    expect(save.bag).toHaveLength(2);
    expect(save.souls).toBe(haul!.souls);
    expect(save.chest).toEqual({ min: 10, at: now, n: 1 });
    expect(openChest(save, now).haul).toBeNull();
    // recarregar e abrir de novo dá o mesmo sorteio
    expect(openChest(ready, now).haul).toEqual(haul);
  });
  it("o servidor aceita o baú cheio logo depois de carregar, e recusa abrir de novo sem tempo", () => {
    const later = NOON + 9 * 60 * MIN, { save, haul } = openChest(ready, later);
    expect(haul?.items).toHaveLength(CHEST_ITEMS);
    expect(unfair(ready, save, 0.2, later)).toBeNull();
    // o navegador grava o baú já somado antes de abrir: também tem que passar
    const left = judge(settle(ready, later, false), save, 0.05, later) as Purse;
    expect(left.chest).toBe(0);
    const twice = openChest({ ...save, chest: { ...save.chest!, min: CHEST_FULL } }, later).save;
    expect(judge(save, twice, 0.5, later, false, { ...left, items: 0 })).toBe("items");
    // nem dizer que o baú já está cheio de novo
    expect(judge(save, { ...save, chest: { ...save.chest!, min: CHEST_FULL } }, 0.5, later, false, left)).toBe("chest");
  });
});

describe("contratos e conquistas", () => {
  it("são três diferentes por dia, todos os dias", () => {
    const seen = new Set<string>();
    for (let d = 20_000; d < 20_400; d++) { const list = contractsOf(d); expect(new Set(list.map((c) => c.key)).size).toBe(CONTRACTS); list.forEach((c) => seen.add(c.key)); }
    expect(seen.size).toBe(7);
  });
  it("contam, pagam uma vez só e o esquecido é pago na virada do dia", () => {
    const first = contractsOf(dayOf(NOON))[0], did = tally({ ...newSave(), best: 20 }, { [first.key]: first.goal + 5 }, NOON);
    expect(did.daily?.count[0]).toBe(first.goal);
    expect(waiting(did, NOON)).toBeGreaterThan(0);
    const paid = claimContract(did, 0, NOON), pay = contractPay(first, 20);
    expect(paid.souls).toBe(pay);
    expect(claimContract(paid, 0, NOON)).toBe(paid);
    expect(unfair(did, paid, 0.1, NOON)).toBeNull();
    const next = today(did, NOON + DAY);
    expect(next.souls).toBe(pay);
    expect(next.daily).toEqual({ day: dayOf(NOON) + 1, count: [0, 0, 0], paid: [] });
    expect(today(paid, NOON + DAY).souls).toBe(pay);
    expect(unfair(did, next, 0.1, NOON + DAY)).toBeNull();
  });
  it("conquista paga os degraus alcançados e o servidor recusa a que não foi", () => {
    const s: Save = { ...newSave(), best: 26, far: 26 }, got = claimMark(s, "wave");
    expect(got.marks?.wave).toBe(2);
    expect(got.souls).toBe(markPay("wave", 0) + markPay("wave", 1));
    expect(claimMark(got, "wave")).toBe(got);
    expect(unfair(s, got, 0.1, NOON)).toBeNull();
    expect(unfair(s, { ...got, marks: { wave: 5 } }, 0.1, NOON)).toBe("marks");
    expect(unfair(s, { ...s, life: { kills: 1e6 } }, 1, NOON)).toBe("life");
    expect(waiting(claimAll(s, NOON), NOON)).toBe(0);
  });
  it("a próxima meta é o recorde deste local e, passado ele, o próximo chefão marcado", () => {
    expect(nextGoal(40, 0, 35)).toEqual({ kind: "record", left: 6, at: 41 });
    expect(nextGoal(40, 0, 41)).toEqual({ kind: "boss", left: 9, at: 50 });
    expect(nextGoal(0, PARK, 120)).toEqual({ kind: "boss", left: 30, at: 150 });
    expect(nextGoal(0, 0, 200)).toEqual({ kind: "boss", left: 0, at: 200 });
    // a caçada só tem o chefão da última onda
    expect(nextGoal(0, HUNTS[0], 31)).toEqual({ kind: "boss", left: 69, at: 100 });
    // no infinito valem o recorde dele e o próximo chefão de passagem
    expect(nextGoal(140, ENDLESS, 120)).toEqual({ kind: "record", left: 21, at: 141 });
    expect(nextGoal(140, ENDLESS, 160)).toEqual({ kind: "boss", left: 40, at: 200 });
  });
  it("a semana vira na segunda-feira à meia-noite de Brasília", () => {
    const monday = Date.UTC(2026, 11, 28, 3);
    expect(weekOf(monday)).toBe(weekOf(monday - 1) + 1);
    expect(weekEnd(monday - 1)).toBe(monday);
    expect(weekEnd(monday)).toBe(monday + 7 * DAY);
  });
  it("campo estragado some sem levar o progresso", () => {
    const bad = { ...newSave(), souls: 50, daily: { day: 1, count: ["x"], paid: 3 }, chest: { min: -1 }, marks: { wave: 99, nada: 1 }, week: { id: 1, best: 9 }, rule: 77, plan: "x" };
    const s = cleanSave(bad);
    expect(s?.souls).toBe(50);
    for (const k of ["daily", "chest", "marks", "week", "rule", "plan"] as const) expect(s?.[k]).toBeUndefined();
  });
});

describe("mochila e builds", () => {
  const gear = [0, 1, 2].map((i) => ({ weapon: item(i + 1, SET, "oracle") }));
  const base: Save = { ...newSave(), best: 100, gear, uid: 10, bag: [item(5, SET, "eternus", 60), item(6, SET, "initiate", 1)] };
  it("item trancado não é desmanchado, nem pela mochila cheia", () => {
    const locked = toggleLock(base, 6);
    expect(scrap(locked, [6]).bag).toHaveLength(2);
    expect(cleanSave(locked)?.bag.find((i) => i.uid === 6)?.lock).toBe(true);
    expect(toggleLock(locked, 6)).toEqual(base);
    let full = locked;
    for (let i = 0; i < 60; i++) full = addLoot(full, item(0, SET, "arcanist", 20));
    expect(full.bag.some((i) => i.uid === 6)).toBe(true);
  });
  it("a regra desmancha só o que é fraco e abaixo da raridade", () => {
    const s = { ...base, rule: 2 };
    expect(ruled(s, item(0, SET, "initiate", 1))).toBe(true);
    expect(ruled(s, item(0, SET, "initiate", 900))).toBe(false);
    expect(ruled({ ...s, rule: undefined }, item(0, SET, "initiate", 1))).toBe(false);
    const after = addLoot(s, item(0, SET, "initiate", 1));
    expect(after.bag).toHaveLength(2);
    expect(after.souls).toBeGreaterThan(0);
  });
  it("a troca preparada acontece no fim, protege o item e vale para um herói só", () => {
    let s = planSwap(base, 0, "weapon", 5);
    expect(cleanSave(s)?.plan?.[0]).toEqual({ weapon: 5 });
    s = planSwap(s, 1, "weapon", 5);
    expect(s.plan?.[0]).toEqual({});
    const { save, done } = applyPlan(s);
    expect(done).toBe(1);
    expect(save.gear[1].weapon?.uid).toBe(5);
    expect(save.bag.some((i) => i.uid === 2)).toBe(true);
    expect(save.plan).toBeUndefined();
    expect(planSwap(s, 1, "weapon", 5).plan).toBeUndefined();
    expect(scrap(s, [5]).plan).toBeUndefined();
    // peça que está com outro herói: os dois trocam, nenhuma some
    const cross = applyPlan({ ...base, plan: [{ weapon: 2 }, {}, {}] }).save;
    expect([cross.gear[0].weapon?.uid, cross.gear[1].weapon?.uid]).toEqual([2, 1]);
    expect(equip(base, 0, 5).gear[0].weapon?.uid).toBe(5);
  });
  it("build guardada volta, cobra como refazer e nunca vale sem os pontos", () => {
    const own: Save = { ...newSave(), souls: 1e6, cards: { p1: { xp: 90_000, tree: ["MIR-root"] } } };
    const kept = saveBuild(own, "p1", 1);
    expect(cleanSave(kept)?.cards?.p1.builds).toEqual([null, ["MIR-root"], null]);
    const other: Save = { ...kept, cards: { p1: { ...kept.cards!.p1, tree: [] } } };
    expect(buildCost(trainedOf(other, "p1"), ["MIR-root"], 3)).toBe(0);
    // trocar por outra árvore é um reset: cobra e conta
    const swapped = applyBuild({ ...kept, resets: 1, cards: { p1: { ...kept.cards!.p1, tree: ["CON-root"] } } }, "p1", 1);
    expect(swapped).toMatchObject({ souls: 980_000, resets: 2 });
    expect(trainedOf(applyBuild(other, "p1", 1), "p1").tree).toEqual(["MIR-root"]);
    expect(applyBuild(other, "p1", 0)).toBe(other);
    expect(cleanSave({ ...kept, cards: { p1: { ...kept.cards!.p1, xp: 0, tree: [] } } })?.cards?.p1.builds).toBeUndefined();
  });
});

describe("níveis do baú", () => {
  it("cada nível custa muito mais, traz itens melhores e o último não tem próximo", () => {
    for (let i = 1; i <= CRATE_MAX; i++) { expect(cratePrice(i - 1)).toBeGreaterThan(CRATE[i - 1].price * 2); expect(rareShare(CRATE[i].luck, CRATE[i].min)).toBeGreaterThan(rareShare(CRATE[i - 1].luck, CRATE[i - 1].min)); }
    expect(cratePrice(CRATE_MAX)).toBeNull();
    const poor = { ...newSave(), souls: 149_999 }; expect(growCrate(poor)).toBe(poor);
    const s = { ...newSave(), souls: 150_000 }, up = growCrate(s);
    expect(up).toMatchObject({ souls: 0, crate: 1 }); expect(unfair(s, up, 0.1, NOON)).toBeNull();
    expect(unfair(s, { ...s, crate: 3 }, 0.1, NOON)).toBe("souls"); expect(unfair(up, { ...up, crate: undefined }, 0.1, NOON)).toBe("crate");
  });
  it("baú cheio no nível máximo passa no servidor e só traz de Archon para cima", () => {
    for (let n = 0; n < 40; n++) {
      const s = { ...newSave(), best: 900, far: 2100, crate: CRATE_MAX, chest: { min: CHEST_FULL, at: NOON, n } }, { save, haul } = openChest(s, NOON);
      expect(haul!.items.every((i) => rarityRank(i.rarity) >= 2)).toBe(true); expect(unfair(s, save, 0.1, NOON)).toBeNull();
    }
  });

  it("contrato e baú pagam pouco no começo e param de crescer no fim da jornada", () => {
    const pays = (best: number) => Array.from({ length: 60 }, (_, d) => contractsOf(20_000 + d)).flat().map((c) => contractPay(c, best));
    expect(Math.max(...pays(1))).toBeLessThanOrEqual(4000);
    expect(Math.max(...pays(1020))).toBeLessThan(2_400_000);
    for (const best of [1245, 1500, 9000]) { expect(pays(best)).toEqual(pays(1020)); expect(chestSouls(10, best)).toBe(chestSouls(10, 1020)); }
  });
});

import { describe, expect, it } from "vitest";
import { heroPower } from "../src/lib/idle/engine";
import { cleanSave, unfair } from "../src/lib/idle/fair";
import { FORGE, FORGEABLE, UNVEILS, forge, forgeStop, nextUnveil, openPieces, unveilOrder, unveiled } from "../src/lib/idle/forge";
import { LVL_MAX, gearPrice, rarityRank, scrapValue, sellValue, shardChance, smelt, upgradeCost, type Item, settledRelic } from "../src/lib/idle/items";
import { JEWELS, foundPrice } from "../src/lib/idle/jewels";
import { openChest } from "../src/lib/idle/rewards";
import { VAULT_MAX, addJewel, addLook, copiesOf, dropJewel, equip, equipBest, jewelSale, newSave, parseSave, repeats, scrap, sell, shelf, smeltAll, stash, storedOf, unequip, upgrade, type Save } from "../src/lib/idle/save";
import { PRICE, SHARD_PRICE, dayOf, jewelPrice, stockOf } from "../src/lib/idle/shop";
import { RARITY_KEYS } from "../src/lib/rarityBands";

const NOW = Date.UTC(2026, 11, 28, 15);
const item = (uid: number, def: string, rank = 0, wave = 10, more: Partial<Item> = {}): Item => ({ uid, def, rarity: RARITY_KEYS[5 - rank], wave, lvl: 0, ...more });
const uids = (s: Save) => [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))].map((i) => i.uid).sort((a, b) => a - b);

describe("vender e desmanchar", () => {
  it("vender paga metade do preço da loja, desmanchar um quarto e mais minério", () => {
    for (let rank = 0; rank < 6; rank++) {
      const i = item(1, "rats:head", rank, 200), price = gearPrice(rank, 200);
      expect(Math.abs(sellValue(i) - price / 2)).toBeLessThanOrEqual(1); expect(Math.abs(scrapValue(i) - price / 4)).toBeLessThanOrEqual(1);
      if (rank) expect(smelt(i).iron).toBeGreaterThan(smelt(item(1, "rats:head", rank - 1, 200)).iron);
    }
    const s: Save = { ...newSave(), bag: [item(1, "rats:head", 3)], vault: [item(2, "rats:chest", 3), item(3, "rats:boots", 3, 10, { lock: true })] };
    expect(sell(s, [1, 2, 3])).toMatchObject({ souls: sellValue(s.bag[0]) + sellValue(s.vault![0]), bag: [], vault: [{ uid: 3 }] });
    expect(sell(s, [1]).iron).toBeUndefined(); expect(scrap(s, [1, 2])).toMatchObject({ iron: smeltAll([s.bag[0], s.vault![0]]).iron }); expect(scrap(s, [3])).toBe(s);
  });
  it("melhorar e vender nunca dá lucro", () => {
    for (const rank of [0, 3, 5]) for (const lvl of [0, 5, 40]) { const i = item(1, "rats:head", rank, 90, { lvl }); expect(sellValue({ ...i, lvl: lvl + 1 }) - sellValue(i)).toBeLessThan(upgradeCost(i)); }
  });
  it("estilhaço nunca sai de Initiate e Arcanist, é raro nos outros, sobe com a melhoria e é certo no lendário", () => {
    expect([0, 1, 2, 3, 4, 5].map((r) => shardChance(r))).toEqual([0, 0, 1 / 50_000, 1 / 12_500, 1 / 2500, 1]);
    expect(shardChance(4, 25)).toBeCloseTo(2 / 2500, 6); expect(shardChance(0, 99)).toBe(0);
    const rate = (rank: number) => { let n = 0; for (let uid = 0; uid < 60_000; uid++) n += smelt(item(uid, "rats:head", rank, 1 + (uid % 300))).shards; return n / 60_000; };
    expect(rate(1)).toBe(0); expect(rate(5)).toBe(1); expect(rate(4)).toBeGreaterThan(1 / 4500); expect(rate(4)).toBeLessThan(1 / 1500); expect(rate(3)).toBeLessThan(rate(4));
    expect(smelt(item(7, "rats:head", 4))).toEqual(smelt(item(7, "rats:head", 4)));
  });
  it("equipamento para no nível 99, também em save antigo", () => {
    const s: Save = { ...newSave(), souls: 1e12, uid: 2, bag: [item(1, "rats:head", 3, 10, { lvl: LVL_MAX - 1 })] }, top = upgrade(s, 1);
    expect(top.bag[0].lvl).toBe(99); expect(upgrade(top, 1)).toBe(top);
    expect(parseSave(JSON.stringify({ ...s, bag: [{ ...s.bag[0], lvl: 140 }] })).bag[0].lvl).toBe(99);
  });
  it("joia: vender paga metade, desmanchar a lendária dá um estilhaço, e quem usava fica sem", () => {
    const gem = JEWELS.find((j) => j.rank === 5)!, s: Save = { ...newSave(), jewels: [gem.key], adorn: [{ [gem.slot]: gem.key }, {}, {}] };
    expect(dropJewel(s, gem.key, "sell")).toMatchObject({ souls: PRICE[5] / 2, jewels: [], adorn: [{}, {}, {}] }); expect(jewelSale(gem.key)).toBe(jewelPrice(gem.key) / 2);
    expect(dropJewel(s, gem.key, "scrap")).toMatchObject({ souls: PRICE[5] / 4, shards: 1 });
  });
});

describe("inventário", () => {
  const s: Save = { ...newSave(), uid: 50, bag: [item(1, "rats:head", 1), item(2, "rats:head", 3), item(3, "rats:head", 0, 10, { lock: true }), item(4, "relic:piano")], vault: [item(5, "rats:head", 2), item(6, "relic:piano", 5), item(7, "relic:piano", 5, 5)], gear: [{ head: item(8, "rats:head", 4) }, {}, {}] };
  it("repetidos: fica o mais forte de cada, e trancado e lendário nunca entram", () => {
    // a mesma peça em outra raridade não é repetida: sobra uma de cada
    expect(repeats(s)).toEqual([]);
    const more: Save = { ...s, bag: [...s.bag, item(9, "rats:head", 3, 5), item(10, "relic:piano", 0, 20)] };
    expect(repeats(more).map((i) => i.uid).sort()).toEqual([4, 9]);
    const done = stash(scrap(more, repeats(more).map((i) => i.uid)));
    expect(done.bag).toEqual([]); expect(uids(done)).toEqual([1, 10, 2, 3, 5, 6, 7, 8].sort((a, b) => a - b)); expect(repeats(done)).toEqual([]);
    expect(copiesOf(s, item(1, "rats:head", 0))).toEqual({ team: 0, bag: 1, vault: 0, all: 1 });
  });
  it("joia achada na luta: repetida vira poucas almas, e vender não paga o preço da loja", () => {
    const gem = JEWELS.find((j) => j.rank === 1)!, one = addJewel(newSave(), gem.key), two = addJewel(one, gem.key);
    expect(one).toMatchObject({ jewels: [gem.key], gems: [gem.key], souls: 0 }); expect(two.jewels).toEqual([gem.key]); expect(two.souls).toBe(foundPrice(1));
    expect(dropJewel(one, gem.key, "sell")).toMatchObject({ souls: foundPrice(1), jewels: [], gems: [] }); expect(foundPrice(1)).toBeLessThan(jewelSale(gem.key) / 100);
    expect(parseSave(JSON.stringify(one)).gems).toEqual([gem.key]);
  });
  it("cheio, o que não cabe continua na mochila", () => {
    const full: Save = { ...newSave(), bag: [item(900, "rats:head", 0), item(901, "rats:head", 4)], vault: Array.from({ length: VAULT_MAX - 1 }, (_, i) => item(i + 1, "rats:boots")) }, next = stash(full);
    expect(next.vault).toHaveLength(VAULT_MAX); expect(next.bag.map((i) => i.uid)).toEqual([900]); expect(stash(next)).toBe(next);
  });
  it("equipar, tirar e equipar os melhores enxergam os dois, sem perder item", () => {
    expect(equip(s, 1, 5).gear[1].head?.uid).toBe(5);
    const swapped = equip(s, 0, 5); expect(swapped.vault!.map((i) => i.uid)).toContain(8); expect(unequip(s, 0, "head").vault!.map((i) => i.uid)).toContain(8);
    const team = ["Abrams", "Haze", "Kelvin"].map((hero) => ({ id: hero, name: hero, hero, position: "Carry", stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } })), best = equipBest(s, team);
    expect(uids(best)).toEqual(uids(s)); expect(best.gear.every((g) => g.head)).toBe(true);
    // o primeiro herói fica com a que mais sobe o poder dele, contada a habilidade da peça
    const heads = [...storedOf(s), s.gear[0].head!].filter((i) => i.def.endsWith(":head")), at = (head: Item) => heroPower({ ...team[0], gear: { head } });
    expect(at(best.gear[0].head!)).toBe(Math.max(...heads.map(at)));
    expect(parseSave(JSON.stringify(best)).vault).toEqual(best.vault!.map(settledRelic));
  });
  it("o baú com a mochila cheia guarda no inventário", () => {
    const full: Save = { ...newSave(), best: 50, uid: 100, bag: Array.from({ length: 10 }, (_, i) => item(i + 1, "rats:head", 4, 50)), chest: { min: 480, at: NOW, n: 0 } }, { save } = openChest(full, NOW);
    expect(save.bag).toHaveLength(10); expect(save.vault).toHaveLength(10);
  });
});

describe("forja", () => {
  const rich: Save = { ...newSave(), best: 400, uid: 5, shards: 4, iron: FORGE.iron + 10 };
  it("cobra o minério e entrega a peça; joia e cosmético são um de cada", () => {
    expect(forge(rich, "rats:weapon")).toMatchObject({ shards: 1, iron: 10, vault: [{ def: "rats:weapon", rarity: "eternus", wave: 400, lvl: 0 }], uid: 6 });
    const gem = FORGEABLE.jewel[0], look = FORGEABLE.look[0], made = forge(rich, gem.id);
    expect(made.jewels).toEqual([gem.id]); expect(forge(rich, look.id).looks).toEqual([look.id]);
    expect(forgeStop({ ...made, shards: 3, iron: FORGE.iron }, gem)).toBe("owned"); expect(forge(made, "rats:weapon")).toBe(made); expect(forge(rich, "nada")).toBe(rich);
    for (const p of Object.values(FORGEABLE).flat()) expect(forgeStop(rich, p)).toBeNull();
  });
  it("as peças começam fechadas e o recorde abre uma a uma, na ordem da pessoa", () => {
    const at = (best: number, more: Partial<Save> = {}): Save => ({ ...rich, best, ...more }), all = Object.values(FORGEABLE).flat();
    expect([0, 9, 10, 29, 30, 90, 110, 130].map((n) => unveiled(at(n)).length)).toEqual([0, 0, 1, 1, 2, 5, 7, 9]);
    expect(UNVEILS).toHaveLength(all.length); expect(unveiled(at(UNVEILS.at(-1)!))).toHaveLength(all.length); expect(nextUnveil(rich)).toBeNull();
    for (const deck of [0, 1, 2, 777, 2 ** 31]) { const order = unveilOrder(deck).map((p) => p.id); expect(new Set(order).size).toBe(all.length); expect(unveilOrder(deck)[0].kind).toBe("gear"); expect(unveilOrder(deck).map((p) => p.id)).toEqual(order); }
    expect(unveilOrder(1)).not.toEqual(unveilOrder(2)); expect(nextUnveil(at(10))).toBe(30);
    // fechada não se forja; a que a pessoa já tem, ou já achou lendária, aparece mesmo sem o recorde
    const shut = unveilOrder().filter((p) => p.kind === "gear").at(-1)!, look = FORGEABLE.look[0];
    expect(forgeStop(at(10), shut)).toBe("closed"); expect(forge(at(10), shut.id)).toEqual(at(10));
    expect(openPieces(at(0, { bag: [{ uid: 1, def: shut.id, rarity: "eternus", wave: 1, lvl: 0 }] }))).toEqual(new Set([shut.id])); expect(openPieces(at(0, { bag: [{ uid: 1, def: shut.id, rarity: "ascendant", wave: 1, lvl: 0 }] })).size).toBe(0);
    expect(openPieces(at(0, { looks: [look.id as never] }))).toEqual(new Set([look.id]));
    expect(cleanSave(at(10, { deck: 777 }))?.deck).toBe(777); expect(cleanSave(at(10, { deck: -3 }))?.deck).toBeUndefined();
  });
  it("a loja vende o estilhaço no lugar da peça lendária", () => {
    let day = dayOf(NOW); while (!stockOf(day).some((o) => o.kind === "shard")) day++;
    expect(stockOf(day).find((o) => o.kind === "shard")).toMatchObject({ rank: 5, price: SHARD_PRICE }); expect(SHARD_PRICE).toBeLessThan(PRICE[5]);
    const gear = shelf({ ...newSave(), best: 200 }, NOW).find((o) => o.kind === "gear")!; expect(gear.price).toBe(gearPrice(gear.rank, 200));
  });
  it("cosmético lendário repetido também dá um estilhaço", () => { const k = FORGEABLE.look[0].id as never; expect(addLook(addLook(newSave(), k), k).shards).toBe(1); });
  it("o servidor aceita o que as regras dão e recusa minério e peça de graça", () => {
    const old = cleanSave({ ...rich, uid: 400, souls: 0, bag: [item(1, "rats:head", 5, 80), item(2, "rats:head", 4, 80)] })!;
    const ok = (next: Save) => unfair(old, cleanSave(next)!, 0.2, NOW);
    expect(ok(scrap(old, [1, 2]))).toBeNull(); expect(ok(forge(old, FORGEABLE.jewel[0].id))).toBeNull(); expect(ok(forge(old, "rats:weapon"))).toBeNull(); expect(ok(stash(old))).toBeNull();
    expect(ok({ ...old, shards: 12 })).toBe("shards"); expect(ok({ ...old, iron: 90_000 })).toBe("iron"); expect(ok({ ...old, jewels: [FORGEABLE.jewel[0].id as never, FORGEABLE.jewel[1].id as never] })).toBe("shards");
    expect(cleanSave({ ...old, bag: [{ ...old.bag[0], lvl: 100 }] })?.bag[0].lvl).toBe(99); expect(rarityRank(old.bag[0].rarity)).toBe(5);
  });
});

import { describe, expect, it } from "vitest";
import { createSim, heroPower, step, type HeroBuild, type Sim, type SimEvent } from "../src/lib/idle/engine";
import { activeSet, rand, rollBossLoot, rollRarity, rarityRank, type Gear, type Item } from "../src/lib/idle/items";
import { BAG_MAX, addLoot, equip, equipBest, newSave, parseSave, scrap, unequip, upgrade, type Save } from "../src/lib/idle/save";

const stats = { MIR: 85, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 };
const team = (gear: Gear[] = [{}, {}, {}]): HeroBuild[] =>
  ["Frontline", "Carry", "Suporte"].map((position, i) => ({ id: `p${i}`, name: position, position, stats, gear: gear[i] }));
const item = (uid: number, def: string, wave = 5, rarity: Item["rarity"] = "initiate"): Item => ({ uid, def, wave, rarity, lvl: 0 });

/** Joga até o time cair (ou até o limite) e devolve tudo o que aconteceu. */
function play(sim: Sim, max = 60_000): SimEvent[] {
  const log: SimEvent[] = [];
  for (let i = 0; i < max && sim.phase !== "dead"; i++) { step(sim); log.push(...sim.events.splice(0)); }
  return log;
}

describe("jogo idle: luta", () => {
  it("a mesma semente dá a mesma luta", () => {
    const a = createSim(42, team()), b = createSim(42, team()), c = createSim(43, team());
    const [la, lb, lc] = [play(a), play(b), play(c)];
    expect(la).toEqual(lb);
    expect(la).not.toEqual(lc);
  });

  it("o time sempre acaba caindo, mesmo muito forte", () => {
    const strong = item(1, "baxter:weapon", 25, "eternus");
    const sim = createSim(7, team([{}, { weapon: strong }, {}]));
    play(sim, 200_000);
    expect(sim.phase).toBe("dead");
  });

  it("o chefão vem entre 5 e 10 ondas depois do último, com sinal na onda anterior", () => {
    const gaps: number[] = [];
    for (let seed = 1; seed <= 60; seed++) gaps.push(createSim(seed, team(), { wave: 20, beaten: 2 }).bossAt - 20);
    expect(Math.min(...gaps)).toBe(5);
    expect(Math.max(...gaps)).toBe(10);

    const sim = createSim(3, team([{ weapon: item(1, "rats:weapon", 20), chest: item(2, "rats:chest", 20) }, { weapon: item(3, "baxter:weapon", 20) }, { chest: item(4, "coven:chest", 20) }]));
    const bossAt = sim.bossAt;
    let omen = 0, boss = 0;
    while (sim.beaten === 0 && sim.phase !== "dead") {
      step(sim);
      for (const e of sim.events.splice(0)) { if (e.t === "omen") omen = sim.wave; if (e.t === "boss") boss = sim.wave; }
    }
    expect([omen, boss]).toEqual([bossAt - 1, bossAt]);
  });

  it("a tentativa é longa: mesmo sem nenhum item, passa de 40 minutos na média", () => {
    let ticks = 0;
    for (let seed = 1; seed <= 6; seed++) { const sim = createSim(seed, team()); play(sim, 200_000); ticks += sim.tick; }
    expect(ticks / 6 / 600).toBeGreaterThan(40);
  });

  it("um especial de cada vez no time, sem ataque comum junto", () => {
    const sim = createSim(5, team());
    let last = -99, who = 0, gap = 999, mixed = 0;
    for (let i = 0; i < 6000 && sim.phase !== "dead"; i++) {
      step(sim);
      const events = sim.events.splice(0), cast = events.find((e) => e.t === "ability");
      if (cast?.t === "ability") { if (who !== cast.id) gap = Math.min(gap, sim.tick - last); last = sim.tick; who = cast.id; }
      // o ataque que vem na mesma lista é o golpe do próprio especial
      else if (sim.tick - last < 7 && events.some((e) => e.t === "attack" && e.from === who)) mixed++;
    }
    expect(gap).toBeGreaterThanOrEqual(13);
    expect(mixed).toBe(0);
  });

  it("Cheat Death e Rejuvenator valem uma vez por tentativa", () => {
    const log = play(createSim(11, team([{ relic: item(1, "relic:cheatDeath") }, { relic: item(2, "relic:rejuvenator") }, {}])));
    expect(log.filter((e) => e.t === "immortal")).toHaveLength(1);
    expect(log.filter((e) => e.t === "revive")).toHaveLength(1);
  });
});

describe("jogo idle: itens", () => {
  it("3 peças ativam o conjunto e aumentam o poder", () => {
    const three: Gear = { weapon: item(1, "coven:weapon"), head: item(2, "coven:head"), boots: item(3, "coven:boots") };
    expect(activeSet(three)).toBe("coven");
    expect(activeSet({ ...three, boots: item(3, "rats:boots") })).toBeNull();
    expect(heroPower({ ...team()[0], gear: three })).toBeGreaterThan(heroPower(team()[0]));
  });

  it("chefão solta pelo menos Archon, do conjunto dele", () => {
    const r = { s: 5 };
    for (let i = 0; i < 200; i++) {
      const loot = rollBossLoot(r, "midboss", 10);
      expect(loot[0].def).toMatch(/^rats:/);
      for (const l of loot) expect(rarityRank(l.rarity)).toBeGreaterThanOrEqual(2);
    }
    expect(rand({ s: 1 })).toBe(rand({ s: 1 }));
    const counts = Array.from({ length: 4000 }, () => rarityRank(rollRarity(r)));
    expect(counts.filter((c) => c === 0).length).toBeGreaterThan(counts.filter((c) => c === 5).length * 10);
  });

  it("equipar troca com a mochila e a relíquia não repete no time", () => {
    let s: Save = { ...newSave(), bag: [item(1, "rats:head"), item(2, "rats:head", 9), item(3, "relic:piano"), item(4, "relic:piano")] };
    s = equip(equip(s, 0, 1), 0, 2);
    expect(s.gear[0].head?.uid).toBe(2);
    expect(s.bag.map((i) => i.uid)).toContain(1);
    s = equip(equip(s, 0, 3), 1, 4);
    expect(s.gear[1].relic).toBeUndefined();
    s = unequip(s, 0, "relic");
    expect(equip(s, 1, 4).gear[1].relic?.uid).toBe(4);
  });

  it("mochila cheia desmancha o mais fraco; melhorar gasta almas", () => {
    let s = newSave();
    for (let i = 0; i < BAG_MAX; i++) s = addLoot(s, item(0, "rats:head", 10));
    s = addLoot(s, item(0, "rats:head", 2));
    expect(s.bag).toHaveLength(BAG_MAX);
    expect(s.bag.every((i) => i.wave === 10)).toBe(true);
    expect(s.souls).toBeGreaterThan(0);
    expect(upgrade({ ...s, souls: 0 }, s.bag[0].uid).bag[0].lvl).toBe(0);
    const rich = upgrade({ ...s, souls: 9999 }, s.bag[0].uid);
    expect(rich.bag[0].lvl).toBe(1);
    expect(rich.souls).toBeLessThan(9999);
    expect(scrap(s, [s.bag[0].uid]).bag).toHaveLength(BAG_MAX - 1);
  });

  it("equipar os melhores não perde nem duplica item e nunca piora o time", () => {
    const r = { s: 99 };
    let s = newSave();
    for (let i = 0; i < 30; i++) s = addLoot(s, rollBossLoot(r, i % 2 ? "midboss" : "troubadour", 1 + (i % 9))[0]);
    s = addLoot(addLoot(s, item(0, "relic:goose")), item(0, "relic:goose", 8));
    const uids = (x: Save) => [...x.bag, ...x.gear.flatMap((g) => Object.values(g) as Item[])].map((i) => i.uid).sort((a, b) => a - b);
    const best = equipBest(s, team());
    expect(uids(best)).toEqual(uids(s));
    expect(best.gear.filter((g) => g.relic)).toHaveLength(1);
    const total = (x: Save) => team(x.gear).reduce((a, b) => a + heroPower(b), 0);
    expect(total(best)).toBeGreaterThan(total(s));
    expect(total(equipBest(best, team()))).toBe(total(best));
  });

  it("save quebrado recomeça do zero", () => {
    const s = addLoot(newSave(), item(0, "rats:head"));
    expect(parseSave(JSON.stringify(s))).toEqual(s);
    for (const bad of [null, "", "{}", "[]", JSON.stringify({ ...s, bag: [{ ...s.bag[0], def: "x:y" }] })]) expect(parseSave(bad)).toEqual(newSave());
  });
});

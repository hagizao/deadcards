import { describe, expect, it } from "vitest";
import { CATALOG, CATS, defsOf, owns, rankOf } from "../src/lib/idle/catalog";
import { createSim, step, type HeroBuild, type Sim } from "../src/lib/idle/engine";
import { GEAR_TEXT } from "../src/lib/idle/gearText";
import { LEGEND_N, RELICS, RELIC_RANK, SET_KEYS, STACK_MAX, legendOf, rarityRank, relicsAt, rollBossLoot, rollItem, settledRelic, type Gear, type Item, type PieceKey } from "../src/lib/idle/items";
import { newSave, parseSave, type Save } from "../src/lib/idle/save";

const ORDER: Item["rarity"][] = ["initiate", "arcanist", "archon", "oracle", "ascendant", "eternus"];
const item = (uid: number, def: string, rank = 2, wave = 5): Item => ({ uid, def, rarity: ORDER[rank], wave, lvl: 0 });
const stats = { MIR: 85, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 };
const team = (gear: Gear): HeroBuild[] => ["Carry", "Frontline", "Suporte"].map((position, i) => ({ id: `p${i}`, name: position, position, stats, gear: i ? {} : gear }));
/** Luta com o time sempre de pé, para o efeito ter tempo de aparecer. */
const run = (gear: Gear, ticks: number, each?: (sim: Sim) => void) => {
  const sim = createSim(5, team(gear));
  for (let i = 0; i < ticks; i++) { for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; } step(sim); sim.events.length = 0; each?.(sim); }
  return sim;
};

describe("uma raridade para cada item", () => {
  it("toda raridade tem pelo menos cinco relíquias, e as cinco pedidas são só lendárias", () => {
    for (let r = 0; r < 6; r++) expect(relicsAt(r).length, `${r}`).toBeGreaterThanOrEqual(5);
    expect(relicsAt(5)).toEqual(expect.arrayContaining(["cheatDeath", "echoShard", "goose", "rejuvenator", "sacrifice"]));
  });
  it("nada cai com relíquia fora da raridade dela", () => {
    const rng = { s: 9 };
    for (let i = 0; i < 4000; i++) for (const it of [rollItem(rng, 60), ...rollBossLoot(rng, "big", "rats", 60)]) if (it?.def.startsWith("relic:")) expect(rarityRank(it.rarity)).toBe(RELIC_RANK[it.def.slice(6) as (typeof RELICS)[number]]);
  });
  it("save antigo: relíquia menor vira outra da mesma raridade, sempre a mesma, e nada some", () => {
    const old: Save = { ...newSave(), uid: 20, bag: [item(1, "relic:rejuvenator", 0), item(2, "relic:goose", 5), item(3, "rats:head", 5)], vault: [item(4, "relic:echoShard", 3)], gear: [{ relic: item(5, "relic:cheatDeath", 4) }, { relic: item(6, "relic:sacrifice", 4) }, { relic: item(7, "relic:goose", 4) }] };
    const now = parseSave(JSON.stringify(old)), all = [...now.bag, ...(now.vault ?? []), ...now.gear.flatMap((g) => Object.values(g))];
    expect(all.map((i) => i.uid).sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    for (const i of all) if (i.def.startsWith("relic:")) expect(rarityRank(i.rarity)).toBe(RELIC_RANK[i.def.slice(6) as (typeof RELICS)[number]]);
    expect(now.bag[1].def).toBe("relic:goose"); expect(now.bag[2].def).toBe("rats:head");
    const worn = now.gear.flatMap((g) => (g.relic ? [g.relic.def] : [])); expect(new Set(worn).size).toBe(worn.length);
    expect(parseSave(JSON.stringify(now))).toEqual(now); expect(settledRelic(old.bag[0])).toEqual(settledRelic(old.bag[0]));
  });
  it("o Jornal tem uma entrada por peça e raridade, com Lendário no fim", () => {
    expect(CATALOG.filter((e) => e.kind === "piece")).toHaveLength(72); expect(CATS.at(-1)).toBe("legend"); expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
    const s: Save = { ...newSave(), bag: [item(1, "rats:head", 2)] }, mine = CATALOG.filter((e) => owns(s, defsOf(s), e)); expect(mine.map((e) => e.id)).toEqual(["rats:head:2"]); expect(rankOf(mine[0])).toBe(2);
  });
  it("todo nome é único e todo lendário explica o poder, nas três línguas", () => {
    for (const t of Object.values(GEAR_TEXT)) {
      const names = SET_KEYS.flatMap((set) => Object.values(t.pieces[set]).flat()); expect(names).toHaveLength(72); expect(new Set(names).size).toBe(72);
      expect(Object.keys(t.legendText).sort()).toEqual(Object.keys(LEGEND_N).sort());
      for (const text of [...Object.values(t.legendText), ...Object.values(t.relicText), ...Object.values(t.gifts)]) { expect(text).not.toMatch(/NaN|undefined/); expect(text.split("*").length % 2, text).toBe(1); expect(text).toContain("*"); }
    }
  });
});

describe("poderes", () => {
  it("só a peça lendária de conjunto tem poder próprio", () => {
    expect(legendOf(item(1, "rats:head", 4))).toBeNull(); expect(legendOf(item(1, "rats:head", 5))).toBe("rats:head"); expect(legendOf(item(1, "relic:goose", 5))).toBeNull();
  });
  it("ovo e Sacrifice param de crescer no limite", () => {
    for (const [def, max] of [["goose", STACK_MAX.goose!], ["sacrifice", STACK_MAX.sacrifice!]] as const) {
      const a = createSim(5, team({ relic: item(1, `relic:${def}`, 5) })); let top = 0;
      for (let i = 0; i < 14_000 && a.wave < max + 12; i++) { for (const u of a.units) { if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; } else u.hp = Math.min(u.hp, 1); } step(a); a.events.length = 0; top = Math.max(top, a.units.find((u) => u.id === 0 || u.slot === 0)!.stack); }
      expect(a.wave, def).toBeGreaterThan(max); expect(top, def).toBe(max);
    }
  });
  it("nada atordoa quem tem Unstoppable", () => {
    let stunned = 0; const sim = run({ relic: item(1, "relic:unstoppable", 4) }, 600, (s) => { const u = s.units.find((x) => x.side === "hero" && x.slot === 0)!; stunned += u.stun > 0 && s.wave < 0 ? 1 : 0; u.stun = 5; });
    expect(stunned).toBe(0); expect(sim.wave).toBeGreaterThan(1);
  });
  it("cada peça lendária muda a luta", () => {
    const [set, slot] = ["weapon", "head", "chest", "boots"].flatMap((s) => SET_KEYS.map((k) => [k, s] as const))[0]; expect(`${set}:${slot}`).toBe("baxter:weapon");
    for (const key of Object.keys(LEGEND_N) as PieceKey[]) {
      const at = key.split(":")[1] as "weapon", low = createSim(5, team({ [at]: item(1, key, 4) })), top = createSim(5, team({ [at]: item(1, key, 5) }));
      expect(low.units.find((u) => u.slot === 0)!.legends ?? [], key).toEqual([]); expect(top.units.find((u) => u.slot === 0)!.legends, key).toEqual([key]);
    }
  });
});

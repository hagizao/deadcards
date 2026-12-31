import { describe, expect, it } from "vitest";
import { createSim, step } from "../src/lib/idle/engine";
import { PURSE, cleanSave, judge, needed, readPurse, soulsMax, type Purse } from "../src/lib/idle/fair";
import { FORGE } from "../src/lib/idle/forge";
import { CHEST_FULL, contractsOf, weekOf } from "../src/lib/idle/goals";
import type { Item } from "../src/lib/idle/items";
import { FINISHED, scoreOf, spotOf } from "../src/lib/idle/places";
import { claimAll, openChest, settle, tally, today } from "../src/lib/idle/rewards";
import { addJewel, addLook, addLoot, addXp, buildOf, equipBest, growPack, learn, newSave, scrap, storedOf, trainedOf, upgrade, type Save } from "../src/lib/idle/save";
import { dayOf } from "../src/lib/idle/shop";
import { TREE } from "../src/lib/idle/tree";

const NOW = Date.UTC(2026, 11, 28, 15), MIN = 60_000, ids = ["a", "b", "c"];
const team = [["Frontline", "Abrams"], ["Carry", "Haze"], ["Suporte", "Kelvin"]].map(([position, hero], i) => ({ id: ids[i], name: ids[i], position, hero, stats: { MIR: 95, MAC: 95, SUP: 95, MOV: 95, POL: 95, CON: 95 } }));

describe("servidor: quem joga limpo", () => {
  it("doze horas de luta, com tudo o que rende mais, passam em toda gravação", () => {
    let s: Save = { ...newSave(), team: ids }, sent = s, purse = readPurse(null), now = NOW, seed = 1, saves = 0;
    const push = (minutes: number) => {
      const clean = cleanSave(JSON.parse(JSON.stringify(s)));
      expect(clean, "save limpo").not.toBeNull();
      const got = judge(sent, clean!, minutes, now, false, purse);
      expect(typeof got === "string" ? `${got} na gravação ${saves}, onda ${s.best}` : "ok").toBe("ok");
      purse = got as Purse; sent = clean!; saves++;
    };
    const ends = NOW + 12 * 60 * MIN;
    while (now < ends) {
      const sim = createSim(seed++ * 7919, team.map((x, i) => buildOf(s, x, i)), { place: spotOf(s.far ?? 1).place });
      const down = () => sim.phase === "dead";
      while (!down() && now < ends) {
        // um minuto de luta, e grava
        for (let k = 0; k < 600 && !down(); k++) {
          step(sim);
          if (sim.wave) { const far = Math.max(s.far ?? 0, scoreOf(sim.place, sim.wave)); s = { ...s, best: Math.max(s.best, sim.curve), far, week: { id: weekOf(now), best: far } }; }
          const did = { kills: 0, bosses: 0, items: 0 };
          for (const e of sim.events.splice(0)) {
            if (e.t === "souls") s = { ...s, souls: s.souls + e.n };
            else if (e.t === "loot") { s = addLoot(s, e.item); did.items++; }
            else if (e.t === "cosmetic") s = addLook(s, e.key);
            else if (e.t === "jewel") s = addJewel(s, e.key);
            else if (e.t === "xp") s = addXp(s, ids, e.n, e.full);
            else if (e.t === "die") did.kills++;
            else if (e.t === "boss") did.bosses++;
          }
          s = tally(s, did, now);
        }
        now += MIN;
        s = settle(claimAll(s, now), now, false);
        push(1);
      }
      s = growPack(scrap(equipBest(s, team), storedOf(s).map((i) => i.uid)));
      for (let k = 0; k < 40; k++) for (const i of s.gear.flatMap((g) => Object.values(g) as Item[])) s = upgrade(s, i.uid);
      for (const id of ids) for (const n of TREE) if (!trainedOf(s, id).tree.includes(n.id)) s = learn(s, id, n.id);
      push(0.03);
    }
    // e o baú cheio, no dia seguinte
    s = settle(s, now, false); now += 9 * 60 * MIN; s = openChest(s, now).save;
    push(9 * 60);
    expect(s.best).toBeGreaterThan(250);
  }, 60_000);
});

describe("servidor: quem tenta trapacear", () => {
  /** Manda o mesmo tipo de ganho muitas vezes, sem o tempo passar. Diz quantas entraram e por que parou. */
  const spam = (start: Save, more: (s: Save, i: number) => Save, minutes = 0.02) => {
    let s = start, purse = readPurse(null), n = 0;
    for (; n < 200; n++) { const next = more(s, n), got = judge(s, next, minutes, NOW, false, purse); if (typeof got === "string") return { n, why: got }; s = next; purse = got; }
    return { n, why: null };
  };
  const base: Save = { ...newSave(), best: 100, far: 100, uid: 10, team: ids, chest: { min: 0, at: NOW, n: 0 } };
  it("repetir a gravação não cria estilhaço, ferro, experiência nem almas", () => {
    expect(spam(base, (s) => ({ ...s, shards: (s.shards ?? 0) + 1 }))).toEqual({ n: 2, why: "shards" });
    expect(spam(base, (s) => ({ ...s, iron: (s.iron ?? 0) + 100 }))).toMatchObject({ why: "iron" });
    expect(spam(base, (s) => ({ ...s, cards: { a: { xp: (s.cards?.a.xp ?? 0) + 5, tree: [] } } }))).toEqual({ n: 4, why: "xp" });
    expect(spam(base, (s) => ({ ...s, souls: s.souls + soulsMax(100) }))).toMatchObject({ why: "souls" });
    expect(spam(base, (s) => ({ ...s, life: { bosses: (s.life?.bosses ?? 0) + 10 } }))).toEqual({ n: 2, why: "life" });
  });
  it("o teto de experiência cresce com o local alcançado", () => {
    const gain = (s: Save, xp: number) => judge(s, { ...s, cards: { ...s.cards, a: { xp: (s.cards?.a?.xp ?? 0) + xp, tree: [] } } }, 60, NOW);
    expect(gain(base, 140)).toBe("xp");
    expect(typeof gain({ ...base, far: scoreOf(9, 1) }, 140)).toBe("object");
  });
  it("o baú não enche mais rápido que o relógio do servidor", () => {
    const open = (s: Save) => openChest({ ...s, chest: { min: CHEST_FULL, at: NOW, n: s.chest!.n } }, NOW).save;
    expect(spam(base, open).n).toBe(1);
  });
  it("contrato e conquista já pagos não são pagos de novo", () => {
    const day = Math.floor((NOW - 3 * 3_600_000) / 86_400_000);
    expect(spam(base, (s, i) => (i % 2 ? { ...s, daily: undefined } : { ...s, daily: { day, count: [0, 0, 0], paid: [0, 1, 2] } })).n).toBeLessThan(5);
    const marked = { ...base, marks: { wave: 3 } };
    expect(judge(marked, { ...marked, marks: {} }, 5, NOW)).toBe("marks");
  });
  it("os contratos de um dia e, virada a meia-noite, os do outro passam juntos, e o que sobra disso não", () => {
    const night = NOW + 12 * 60 * MIN - 5 * MIN, dawn = night + 10 * MIN;
    const done = (s: Save, now: number): Save => ({ ...s, daily: { day: dayOf(now), count: contractsOf(dayOf(now)).map((c) => c.goal), paid: [] } });
    expect(dayOf(dawn)).toBe(dayOf(night) + 1);
    const late = done(base, night), paid = claimAll(late, night), first = judge(late, paid, 1, night, false, readPurse(null));
    const early = done(today(paid, dawn), dawn), next = claimAll(early, dawn), second = judge(early, next, 10, dawn, false, first as Purse);
    expect(next.life?.contracts).toBe(6);
    expect([typeof first, typeof second]).toEqual(["object", "object"]);
    expect(judge(next, { ...next, life: { ...next.life, contracts: 8 } }, 1, dawn, false, second as Purse)).toBe("life");
  });
  it("item raro não aparece à vontade, e o da forja pede estilhaços e ferro", () => {
    const item = (uid: number, rarity: Item["rarity"]): Item => ({ uid, def: "rats:weapon", rarity, wave: 50, lvl: 0 });
    expect(spam(base, (s) => ({ ...s, uid: s.uid + 1, bag: [...s.bag, item(s.uid, "eternus")] }))).toEqual({ n: 2, why: "legend" });
    expect(spam(base, (s) => ({ ...s, uid: s.uid + 1, bag: [...s.bag, item(s.uid, "ascendant")] }))).toMatchObject({ n: 14, why: "rarity" });
    const rich = { ...base, shards: 6, iron: FORGE.iron * 2 }, two = { ...rich, uid: 12, bag: [item(10, "eternus"), item(11, "eternus")] };
    expect(typeof judge(rich, { ...two, shards: 0, iron: 0 }, 1, NOW)).toBe("object");
    expect(judge(rich, { ...two, shards: 0 }, 1, NOW)).toBe("iron");
  });
  it("time sem força nem horas de luta não declara onda alta", () => {
    expect(judge(base, { ...base, far: scoreOf(3, 1), best: 455 }, 600, NOW)).toBe("power");
    expect(judge({ ...base, far: FINISHED, best: 1020 }, { ...base, far: FINISHED, best: 1100, endless: 800 }, 600, NOW)).toBe("power");
  });
  it("a exigência de poder só afrouxa no infinito, e a de horas para de subir no fim da jornada", () => {
    const spare = (curve: number) => needed(curve).power - 0.013 * curve;
    for (const curve of [1, 500, 1020]) expect(spare(curve)).toBeCloseTo(1.3);
    for (const curve of [1021, 1300]) expect(spare(curve)).toBeCloseTo(0);
    expect(needed(1020).hours).toBeGreaterThan(needed(870).hours * 2); expect(needed(1400).hours).toBe(needed(1020).hours);
  });
  it("saldo estragado vale cheio, e nunca passa do teto", () => {
    expect(readPurse("nada")).toEqual(readPurse(null));
    expect(readPurse(JSON.stringify({ xp: 1e9, shards: -4, souls: "x" }))).toMatchObject({ xp: PURSE.xp[1], shards: PURSE.shards[1], souls: PURSE.souls[1] });
  });
});

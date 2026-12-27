import { describe, expect, it } from "vitest";
import { createSim, heroPower, step, type HeroBuild, type Sim, type SimEvent } from "../src/lib/idle/engine";
import { activeSet, rand, rollBossLoot, rollRarity, rarityRank, type Gear, type Item } from "../src/lib/idle/items";
import { ART_HEROES } from "../src/lib/idle/heroes";
import { SPECIALS } from "../src/lib/idle/specials";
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

/** Luta com o herói no meio até ele soltar o especial; devolve a luta e o que aconteceu naquele instante. */
function castOf(hero: string, position = "Carry", seed = 5, life = 0.6) {
  const builds = team();
  builds[1] = { ...builds[1], position, hero };
  const sim = createSim(seed, builds);
  for (let i = 0; i < 6000; i++) {
    for (const u of sim.units) if (u.side === "hero") u.hp = u.maxHp * life;
    step(sim);
    const events = sim.events.splice(0), cast = events.find((e) => e.t === "ability" && sim.units.find((u) => u.id === e.id)?.hero === hero);
    if (cast?.t === "ability") return { sim, events, main: sim.units.find((u) => u.id === cast.to)! };
  }
  throw new Error(`${hero} não soltou o especial`);
}

describe("jogo idle: especial de cada herói", () => {
  it("pelo menos 10 heróis ajudam o time de verdade, em qualquer função da carta", () => {
    const helpers = Object.keys(SPECIALS).filter((k) => SPECIALS[k].heal || SPECIALS[k].ward || SPECIALS[k].fury || (SPECIALS[k].weak && SPECIALS[k].all! < 1));
    expect(helpers.length).toBeGreaterThanOrEqual(10);
    for (const hero of helpers) for (const position of ["Frontline", "Carry", "Suporte"]) {
      const { sim } = castOf(hero, position), helped = sim.units.some((u) => (u.side === "hero" ? u.shield > 0 || u.fury > 0 : u.weak > 0));
      expect(helped || !!SPECIALS[hero].heal, `${hero} ${position}`).toBe(true);
    }
  });

  it("Kelvin cura mais que a Paige, e só ela fere os inimigos junto", () => {
    // todos feridos o tempo todo, para a cura não ser cortada pela vida cheia
    const healed = (hero: string) => castOf(hero, "Carry", 5, 0.3).events.reduce((n, e) => (e.t === "heal" ? n + e.n : n), 0);
    expect(healed("Paige")).toBeGreaterThan(0);
    expect(healed("Kelvin")).toBeGreaterThan(healed("Paige") * 1.5);
    expect(SPECIALS.Kelvin.all ?? SPECIALS.Kelvin.one).toBeUndefined();
    expect(castOf("Paige").events.some((e) => e.t === "damage" && e.side === "enemy")).toBe(true);
  });

  it("Vyper petrifica e Haze adormece: o alvo fica parado de 1 a 1,5 segundo", () => {
    for (const [hero, form] of [["Vyper", "stone"], ["Haze", "sleep"]] as const) {
      // procura uma luta em que o alvo sobrevive ao golpe
      const { sim, main } = Array.from({ length: 30 }, (_, i) => castOf(hero, "Suporte", i + 1)).find((c) => !c.main.dead && c.main.form === form)!;
      const x = main.x;
      let held = 0;
      while (main.form === form && !main.dead && held < 99) { step(sim); held++; expect(main.x).toBe(x); expect(sim.events.splice(0).some((e) => e.t === "attack" && e.from === main.id)).toBe(false); }
      expect(held).toBeLessThanOrEqual(15);
      if (!main.dead) expect(held).toBeGreaterThanOrEqual(10);
    }
  });

  it("Violet solta três golpes, um depois do outro", () => {
    const { sim } = castOf("Violet");
    expect(sim.due).toHaveLength(2);
    for (let i = 0; i < 7; i++) step(sim);
    expect(sim.due).toHaveLength(0);
  });

  it("todo herói tem números próprios, dentro dos limites do equilíbrio", () => {
    expect(ART_HEROES.filter((h) => !SPECIALS[h])).toEqual([]);
    for (const [hero, s] of Object.entries(SPECIALS)) {
      expect(s.every, hero).toBeGreaterThanOrEqual(65);
      expect(s.every, hero).toBeLessThanOrEqual(100);
      // em grupo segura menos que em um alvo só
      expect(s.stun ?? 0, hero).toBeLessThanOrEqual(s.one ? 15 : 12);
      // quem cura ou segura todos não tem também o dano dos ultimates
      if (s.heal || (s.stun && s.stun >= 8 && !s.one)) expect(s.all ?? 0, hero).toBeLessThanOrEqual(2.2);
      expect((s.heal ?? 0) / s.every!, hero).toBeLessThanOrEqual(SPECIALS.Kelvin.heal! / SPECIALS.Kelvin.every!);
    }
  });

  it("chefão nunca fica preso mais de 1 segundo", () => {
    for (const [hero, most] of [["Haze", 10], ["Mo & Krill", 10], ["Abrams", 4]] as const) {
      const builds = team();
      builds[1] = { ...builds[1], position: "Carry", hero };
      const sim = createSim(5, builds);
      let seen = 0;
      for (let i = 0; i < 20000 && sim.phase !== "dead"; i++) {
        step(sim);
        const boss = sim.units.find((u) => u.boss && !u.dead);
        if (boss && sim.events.some((e) => e.t === "ability" && e.id === sim.units.find((u) => u.hero === hero)?.id)) { seen = Math.max(seen, boss.stun); expect(boss.stun, hero).toBeLessThanOrEqual(most); }
        sim.events.length = 0;
      }
      expect(seen, hero).toBeGreaterThan(0);
    }
  });

  it("ninguém trava com o especial pela metade e segura a vez do time", () => {
    for (let seed = 1; seed <= 6; seed++) {
      const sim = createSim(seed, team());
      let late = 0;
      for (let i = 0; i < 20000 && sim.phase !== "dead"; i++) { step(sim); sim.events.length = 0; for (const u of sim.units) if (u.side === "hero" && !u.dead) late = Math.min(late, u.ability); }
      expect(late, `semente ${seed}`).toBeGreaterThan(-30);
    }
  });

  it("Victor recupera só a própria vida", () => {
    const { sim, events } = castOf("Victor", "Carry", 5, 0.3), healed = events.flatMap((e) => (e.t === "heal" ? [sim.units.find((u) => u.id === e.to)?.hero] : []));
    expect(healed).toEqual(["Victor"]);
  });

  it("luta salva antes dos especiais novos continua de onde parou", () => {
    const sim = createSim(5, team());
    for (let i = 0; i < 300; i++) step(sim);
    const old = JSON.parse(JSON.stringify(sim, (k, v) => (["hero", "fury", "weak", "form", "formFor", "due"].includes(k) ? undefined : v))) as Sim;
    for (let i = 0; i < 2000 && old.phase !== "dead"; i++) step(old);
    expect(old.units.every((u) => Number.isFinite(u.hp) && Number.isFinite(u.cd))).toBe(true);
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

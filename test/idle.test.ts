import { describe, expect, it } from "vitest";
import { RETURN, SEATS, createSim, focus, soothes, vanguard, heroPower, heroUnit, step, type HeroBuild, type Sim, type SimEvent } from "../src/lib/idle/engine";
import { CAPTAIN, FAMILIES, RARES, TIERS, camp, traitsOf } from "../src/lib/idle/foes";
import { BAR, BEAT, FORM, readTune, SCORE, scoreOf, TUNES } from "../src/lib/idle/music";
import { RUN_BAR, RUN_BEAT, RUN_FORM, RUN_TUNES } from "../src/lib/idle/runMusic";
import { parsePrefs } from "../src/lib/idle/prefs";
import { itemPower, itemStrength, upgradeCost, rand, rollBossLoot, rollRarity, rarityRank, type Gear, type Item } from "../src/lib/idle/items";
import { Game } from "../src/lib/idle/game";
import { ART_HEROES } from "../src/lib/idle/heroes";
import { akin, dressed, dyer, paletteOf, redye } from "../src/lib/idle/dye";
import { auraOf } from "../src/lib/idle/aura";
import { BACKS, COSMETICS, FACES, HATS, LOOK_ODDS, WORTH, cosmetic, lookPrice, rollCosmetic, type LookKey, type Perk } from "../src/lib/idle/cosmetics";
import { ENDLESS, HUNTS, PARK, PLACES, SCENES, curveAt, xpAtPlace } from "../src/lib/idle/places";
import { IDLE, bossName } from "../src/lib/idle/text";
import { cleanWardrobe } from "../src/lib/idle/wardrobe";
import { FRAME_PRESETS } from "../src/lib/rarity";
import { SPECIALS } from "../src/lib/idle/specials";
import { TOP_LEVEL, levelCost, levelOf, levelShare, pointsAt, strength, waveXp, xpAt } from "../src/lib/idle/level";
import { ARM_KEYS, ARM_WORTH, BIGS, FINALS, PER, TALENT_WORTH, TREE, TREE_COST, barrier, mastery, resetPrice, spent, talentsOf, treeNode, treePerks, validTree, type TreeNode } from "../src/lib/idle/tree";
import { iconOf, nodeSize, paintIcon } from "../src/lib/idle/treeArt";
import { INKS } from "../src/lib/idle/treeIcons";
import { JEWELS, JEWEL_SLOTS, type Worn } from "../src/lib/idle/jewels";
import { PRICE, dayOf, nextStock, stockOf, type Offer } from "../src/lib/idle/shop";
import { cleanSave, soulsMax, unfair } from "../src/lib/idle/fair";
import { VAULT_MAX, applyPlan, planBest, storedOf, unlockAll, buy, refusal, shelf, wearJewel, bagRoom, growCrate, growPack, packCost, forget, learn, trainedOf, addLook, addLoot, addXp, equip, equipBest, newSave, parseSave, scrap, unequip, upgrade, wearLook, type Save } from "../src/lib/idle/save";

const stats = { MIR: 85, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 };
const team = (gear: Gear[] = [{}, {}, {}]): HeroBuild[] =>
  ["Frontline", "Carry", "Suporte"].map((position, i) => ({ id: `p${i}`, name: position, position, stats, gear: gear[i] }));
const item = (uid: number, def: string, wave = 5, rarity: Item["rarity"] = "initiate"): Item => ({ uid, def, wave, rarity, lvl: 0 });

/** Segura o time de pé, para ver ondas que ele não alcançaria sem item. */
const keep = (sim: Sim) => { for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; } };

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

  it("o capitão vem entre 6 e 12 ondas depois do último, com sinal na onda anterior", () => {
    const gaps: number[] = [];
    for (let seed = 1; seed <= 60; seed++) gaps.push(createSim(seed, team(), { wave: 20 }).bossAt - 20);
    expect(Math.min(...gaps)).toBe(6);
    expect(Math.max(...gaps)).toBe(12);

    const sim = createSim(3, team([{ weapon: item(1, "rats:weapon", 20), chest: item(2, "rats:chest", 20) }, { weapon: item(3, "baxter:weapon", 20) }, { chest: item(4, "coven:chest", 20) }]));
    const bossAt = sim.bossAt;
    let omen = 0, boss = 0;
    while (sim.beaten === 0 && sim.phase !== "dead") {
      step(sim);
      for (const e of sim.events.splice(0)) { if (e.t === "omen") omen = sim.wave; if (e.t === "boss") boss = sim.wave; }
    }
    expect([omen, boss]).toEqual([bossAt - 1, bossAt]);
  });

  it("ninguém fica esperando: entre um acampamento e outro, e entre as ondas, quase não há tempo parado", () => {
    let quiet = 0, ticks = 0;
    for (let seed = 1; seed <= 6; seed++) {
      const sim = createSim(seed, team()); let last = 0;
      while (sim.wave < 25 && sim.phase !== "dead") { step(sim); ticks++; if (sim.events.splice(0).some((e) => e.t === "damage")) last = sim.tick; else if (sim.tick - last > 8) quiet++; }
    }
    expect(quiet / ticks).toBeLessThan(0.09);
  });

  it("a primeira tentativa, sem nenhum item, dura de 7 a 35 minutos na média: o time apanha desde o começo, mas dá para jogar", () => {
    let ticks = 0;
    for (let seed = 1; seed <= 6; seed++) { const sim = createSim(seed, team()); play(sim, 200_000); ticks += sim.tick; }
    expect(ticks / 6 / 600).toBeGreaterThan(7); expect(ticks / 6 / 600).toBeLessThan(35);
  });

  it("o inimigo menor já começa tirando 5 ou mais de quem está na frente, e os maiores batem bem mais", () => {
    const sim = createSim(3, team()), hits: number[] = [];
    while (sim.wave <= 1) { keep(sim); for (const u of sim.units) u.brace = 0; step(sim); let from = 0; for (const e of sim.events.splice(0)) { if (e.t === "attack") from = e.to; else if (e.t === "damage" && e.side === "hero" && e.to === from && sim.units.find((u) => u.id === from)?.role === "Frontline") hits.push(e.n); } }
    expect(hits.length).toBeGreaterThan(5); expect(Math.min(...hits)).toBeGreaterThanOrEqual(5);
    expect(TIERS[2].atk).toBeGreaterThan(TIERS[1].atk * 1.5); expect(TIERS[3].atk).toBeGreaterThanOrEqual(TIERS[1].atk * 3);
    expect(CAPTAIN.atk).toBeGreaterThan(TIERS[3].atk);
  });

  it("um especial de cada vez no time, sem ataque comum junto", () => {
    const sim = createSim(5, team());
    let last = -99, who = 0, gap = 999, mixed = 0;
    for (let i = 0; i < 6000 && sim.phase !== "dead"; i++) {
      step(sim);
      // o suporte que só cura fica fora da fila: não espera ninguém nem segura a vez dos outros
      const events = sim.events.splice(0), cast = events.find((e) => e.t === "ability" && !soothes(sim.units.find((u) => u.id === e.id)!));
      if (cast?.t === "ability") { if (who !== cast.id) gap = Math.min(gap, sim.tick - last); last = sim.tick; who = cast.id; }
      // o ataque que vem na mesma lista é o golpe do próprio especial
      else if (sim.tick - last < 7 && events.some((e) => e.t === "attack" && e.from === who)) mixed++;
    }
    expect(gap).toBeGreaterThanOrEqual(13);
    expect(mixed).toBe(0);
  });

  it("a ult pronta não fica guardada: o time quase nunca passa duas ondas seguidas sem nenhuma", () => {
    let dry = 0, waves = 0;
    for (const seed of [5, 6, 7]) {
      const sim = createSim(seed, team());
      let cast = false, off = 0;
      while (sim.phase !== "dead" && sim.wave < 25) {
        step(sim);
        for (const e of sim.events.splice(0)) { if (e.t === "ability") cast = true; if (e.t === "clear") { waves++; off = cast ? 0 : off + 1; if (off > 1) dry++; cast = false; } }
      }
    }
    expect(waves).toBeGreaterThan(20); expect(dry / waves).toBeLessThan(0.1);
  });

  it("no pulo até o inimigo o corpo aguenta metade do golpe", () => {
    const loss = (brace: number) => {
      const sim = createSim(3, [team().find((h) => h.position === "Frontline")!]);
      while (sim.phase !== "fight") step(sim);
      const h = sim.units.find((u) => u.side === "hero")!;
      for (let i = 0; i < 2000 && sim.phase === "fight"; i++) { h.brace = brace; step(sim); const hit = sim.events.splice(0).find((e) => e.t === "damage" && e.side === "hero"); if (hit?.t === "damage") return hit.n; }
      return 0;
    };
    expect(loss(5)).toBeGreaterThan(0); expect(Math.abs(loss(5) - loss(0) / 2)).toBeLessThanOrEqual(1);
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
        keep(sim);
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
      expect(late, `semente ${seed}`).toBeGreaterThan(-45);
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
  it("cada melhoria custa 8% a mais que a anterior", () => {
    const at = (lvl: number) => upgradeCost({ ...item(1, "baxter:weapon", 100), lvl });
    for (let l = 0; l < 40; l++) expect(at(l + 1) / at(l)).toBeCloseTo(1.08, 2);
  });
  it("vestir a mesma linha inteira não dá bônus: cada peça vale por si", () => {
    const power = (gear: Gear) => heroPower({ ...team()[0], gear }), three: Gear = { weapon: item(1, "coven:weapon"), head: item(2, "coven:head"), boots: item(3, "coven:boots") };
    expect(power(three)).toBeGreaterThan(heroPower(team()[0]));
    expect(heroUnit({ ...team()[0], gear: three })).not.toHaveProperty("set");
  });

  it("chefão solta pelo menos Archon, do conjunto dele", () => {
    const r = { s: 5 };
    for (let i = 0; i < 200; i++) {
      const loot = rollBossLoot(r, "big", "rats", 10);
      expect(loot[0].def).toMatch(/^rats:/);
      for (const l of loot) expect(rarityRank(l.rarity)).toBeGreaterThanOrEqual(2);
    }
    expect(rand({ s: 1 })).toBe(rand({ s: 1 }));
    const counts = Array.from({ length: 4000 }, () => rarityRank(rollRarity(r)));
    expect(counts.filter((c) => c === 0).length).toBeGreaterThan(counts.filter((c) => c === 5).length * 10);
  });

  it("item bom é achado: de Oracle para cima sai pouco nas ondas, e o capitão não garante Archon", () => {
    const r = { s: 11 }, share = (roll: () => { rarity: Item["rarity"] }) => Array.from({ length: 6000 }, roll).filter((i) => rarityRank(i.rarity) >= 3).length / 6000;
    expect(share(() => ({ rarity: rollRarity(r) }))).toBeLessThan(0.055);
    const ranks = Array.from({ length: 6000 }, () => rarityRank(rollBossLoot(r, "captain", "rats", 10)[0].rarity));
    expect(Math.min(...ranks)).toBe(1); expect(ranks.filter((k) => k >= 3).length / ranks.length).toBeLessThan(0.12);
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
    for (let i = 0; i < bagRoom(s); i++) s = addLoot(s, item(0, "rats:head", 10));
    s = addLoot(s, item(0, "rats:head", 2));
    expect(s.bag).toHaveLength(10);
    expect(s.bag.every((i) => i.wave === 10)).toBe(true);
    expect(s.souls).toBeGreaterThan(0);
    expect(upgrade({ ...s, souls: 0 }, s.bag[0].uid).bag[0].lvl).toBe(0);
    const rich = upgrade({ ...s, souls: 9999 }, s.bag[0].uid);
    expect(rich.bag[0].lvl).toBe(1);
    expect(rich.souls).toBeLessThan(9999);
    expect(scrap(s, [s.bag[0].uid]).bag).toHaveLength(9);
  });

  it("a mochila cresce de 10 em 10 até 100, paga com almas, e save antigo não perde item", () => {
    let s: Save = { ...newSave(), souls: 1e9 };
    const from = s, prices: number[] = [];
    while (packCost(s) !== null) { prices.push(packCost(s)!); s = growPack(s); }
    expect(bagRoom(newSave())).toBe(10); expect(bagRoom(s)).toBe(100); expect(prices).toEqual([...prices].sort((a, b) => a - b));
    expect(s.souls).toBe(1e9 - prices.reduce((a, b) => a + b, 0)); expect(growPack(s)).toBe(s); expect(growPack(newSave())).toEqual(newSave());
    // antes dos níveis cabiam 40: quem tinha 33 fica com espaço para 40, e o seguinte entra sem tirar nenhum
    const old: Save = { ...newSave(), pack: undefined, uid: 50, bag: Array.from({ length: 33 }, (_, i) => item(i + 1, "rats:chest")) }, back = parseSave(JSON.stringify(old));
    expect(back.bag).toHaveLength(33); expect(bagRoom(back)).toBe(40); expect(addLoot(back, item(0, "rats:head")).bag).toHaveLength(34);
    expect(parseSave(JSON.stringify({ ...newSave(), pack: 99 })).pack).toBe(10);
    // o servidor aceita a mochila paga e recusa a de graça
    expect(unfair(from, s, 1)).toBeNull(); expect(cleanSave(s)?.pack).toBe(10); expect(unfair(from, { ...s, souls: from.souls }, 1)).toBe("souls");
  });

  it("equipar os melhores não perde nem duplica item e nunca piora o time", () => {
    const r = { s: 99 };
    let s: Save = { ...newSave(), pack: 4 };
    for (let i = 0; i < 30; i++) s = addLoot(s, rollBossLoot(r, i % 2 ? "big" : "visitor", i % 2 ? "rats" : "coven", 1 + (i % 9))[0]);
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

describe("jogo idle: inimigos e atributos", () => {
  const waves = (wave: number) => { const r = { s: wave * 977 + 3 }; return Array.from({ length: 300 }, () => camp(r, SCENES[wave % SCENES.length], wave)); };
  const share = (wave: number, tier: number) => { const all = waves(wave).flat(); return all.filter((e) => e.tier === tier).length / all.length; };

  it("começa só com tier I, e os tiers II e III aparecem conforme as ondas passam", () => {
    expect(share(3, 1)).toBe(1);
    expect(share(18, 2)).toBeGreaterThan(0.1);
    expect(share(18, 3)).toBe(0);
    expect(share(60, 3)).toBeGreaterThan(share(33, 3));
  });

  it("cada acampamento tem uma espécie só, em tiers que ela tem na wiki", () => {
    for (const wave of [2, 15, 30, 45, 90]) for (const c of waves(wave)) {
      expect(new Set(c.map((e) => e.kind)).size).toBe(1);
      for (const e of c) expect(FAMILIES[e.kind].tiers as number[]).toContain(e.tier);
    }
  });

  it("os raros visitam pouco, cada um a partir da onda dele, e o zumbi levanta uma vez só", () => {
    const seen = new Map<string, number>(); let total = 0;
    for (let seed = 1; seed <= 24; seed++) {
      const sim = createSim(seed, team(), { place: seed % 4 }), up = new Map<number, number>();
      for (let i = 0; i < 12_000 && sim.phase !== "dead"; i++) {
        // ninguém cai, para a conta chegar aos raros que vêm mais adiante
        for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; }
        step(sim);
        for (const e of sim.events.splice(0)) {
          if (e.t === "rare") { seen.set(e.kind, (seen.get(e.kind) ?? 0) + 1); expect(sim.curve).toBeGreaterThanOrEqual(RARES[e.kind].from); }
          if (e.t === "rise") up.set(e.id, (up.get(e.id) ?? 0) + 1);
        }
      }
      total += sim.entered;
      expect(Math.max(0, ...up.values())).toBeLessThanOrEqual(1);
    }
    expect(seen.size).toBeGreaterThan(4);
    expect([...seen.values()].reduce((a, n) => a + n, 0) / total).toBeLessThan(0.2);
  }, 60_000);

  const unit = (position: string, change: Partial<typeof stats> = {}) => heroUnit({ id: "a", name: "a", position, stats: { ...stats, ...change }, gear: {} });

  it("cada atributo da carta muda a sua parte da luta", () => {
    const base = unit("Carry");
    expect(unit("Carry", { CON: 95 }).maxHp).toBeGreaterThan(base.maxHp);
    expect(unit("Carry", { CON: 95 }).atk).toBe(base.atk);
    expect(unit("Carry", { MIR: 95 }).atk).toBeGreaterThan(base.atk);
    expect(unit("Carry", { MIR: 95 }).maxHp).toBe(base.maxHp);
    expect(unit("Carry", { POL: 95 }).magic).toBeGreaterThan(base.magic);
    expect(unit("Carry", { SUP: 95 }).care).toBeGreaterThan(base.care);
    expect(unit("Carry", { MOV: 95 }).every).toBeLessThan(base.every);
    expect(unit("Carry", { MAC: 95 }).tempo).not.toBe(base.tempo);
  });

  it("o atributo da vaga pesa mais nela do que nas outras", () => {
    const gain = (position: string) => unit(position, { CON: 95 }).maxHp / unit(position).maxHp;
    expect(gain("Frontline")).toBeGreaterThan(gain("Carry") + 0.05);
  });

  it("todo herói bate no inimigo mais à frente, sem ficar trocando por diferença pequena", () => {
    const sim = createSim(4, team());
    while (sim.phase !== "fight") step(sim);
    const hs = sim.units.filter((u) => u.side === "hero"), foe = sim.units.find((u) => u.side === "enemy")!;
    const near = { ...foe, id: 901, x: 120, hp: 90, line: 0, lane: 0 }, weak = { ...foe, id: 902, x: 200, hp: 1, line: 2, lane: 0 }, beside = { ...foe, id: 903, x: 115, line: 1, lane: 0 };
    for (const h of hs) {
      h.aim = 0;
      expect(focus(h, [weak, near])?.id).toBe(near.id);
      h.aim = near.id;
      expect(focus(h, [weak, near, beside])?.id).toBe(near.id);
      expect(focus(h, [weak, near, { ...beside, x: 80 }])?.id).toBe(beside.id);
    }
  });

  it("ataque comum: a maioria bate na frente, o caçador vai na presa dele, e provocar puxa todos", () => {
    const wrong: string[] = [], seen = new Set<string>();
    for (let seed = 1; seed <= 3; seed++) {
      const sim = createSim(seed, team());
      for (let i = 0; i < 60_000 && sim.phase !== "dead"; i++) {
        step(sim);
        const events = sim.events.splice(0), alive = sim.units.filter((u) => u.side === "hero" && !u.dead).sort((a, b) => a.line - b.line);
        // no instante em que alguém cai, provoca ou deixa de provocar, o alvo muda no meio do passo
        if (!alive.length || events.some((e) => ["die", "taunt", "revive"].includes(e.t)) || alive.some((h) => h.bait > 23)) continue;
        for (const e of events) {
          const foe = e.t === "attack" ? sim.units.find((u) => u.id === e.from && u.side === "enemy") : undefined;
          if (e.t !== "attack" || !foe || foe.hunt === "weak") continue;
          const loud = alive.find((h) => h.bait > 0), prey = loud ?? (foe.hunt === "support" ? alive.find((h) => h.role === "Suporte") : undefined) ?? (foe.hunt ? alive.at(-1)! : alive[0]);
          seen.add(loud ? "provocado" : foe.hunt ?? "frente");
          if (e.to !== prey.id) wrong.push(`${seed}/${sim.wave} ${foe.kind}`);
        }
      }
    }
    expect(wrong).toEqual([]);
    expect([...seen].sort()).toEqual(["back", "frente", "provocado", "support"]);
  });

  it("alguns bandos têm curandeiro, a maioria não, e o lobisomem se cura ao morder", () => {
    let packs = 0, medics = 0, mended = 0, bites = 0;
    // o lobisomem é raro: segue sorteando até um morder
    for (let seed = 1; seed <= 30 || (!bites && seed <= 200); seed++) {
      const sim = createSim(seed, team(), { place: 2 });
      let bitten = 0, seen = -1;
      for (let i = 0; i < 6000 && sim.phase !== "dead"; i++) {
        for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; } else if (u.kind === "werewolf") { u.hp = Math.min(u.hp, u.maxHp * 0.5); bitten = u.id; }
        step(sim);
        if (sim.entered !== seen && sim.units.some((u) => u.side === "enemy")) { seen = sim.entered; packs += 3; medics += sim.units.filter((u) => u.medic).length; }
        for (const e of sim.events.splice(0)) {
          if (e.t === "skill" && e.skill === "patch") mended++;
          if (e.t === "heal" && e.to === bitten) bites++;
        }
      }
    }
    expect(medics).toBeGreaterThan(0); expect(medics / packs).toBeLessThan(0.3); expect(mended).toBeGreaterThan(0); expect(bites).toBeGreaterThan(0);
  }, 60_000);

  it("todo lugar tem quem cace a retaguarda", () => {
    for (const scene of SCENES) {
      const r = { s: 5 }, met = new Set(Array.from({ length: 200 }, () => camp(r, scene, 90)).flat().map((c) => traitsOf(c.kind, c.tier).hunt));
      expect(["back", "support", "weak"].some((h) => met.has(h as "back")), scene).toBe(true);
    }
  });

  it("um golpe tira só uma parte do Frontline e quase tudo do Carry, e a joia de mira muda o alvo", () => {
    // um inimigo muito além do que o time aguenta: sem o limite, qualquer um cairia de uma vez
    const worst = (role: string) => {
      const sim = createSim(3, [team().find((h) => h.position === role)!]);
      while (sim.phase !== "fight") step(sim);
      const h = sim.units.find((u) => u.side === "hero")!;
      for (const e of sim.units) if (e.side === "enemy") { e.atk = 1e9; e.skill = ""; }
      for (let i = 0; i < 2000 && sim.phase === "fight"; i++) { h.brace = 0; step(sim); const hit = sim.events.splice(0).find((e) => e.t === "damage" && e.side === "hero"); if (hit?.t === "damage") return hit.n / h.maxHp; }
      return 0;
    };
    expect(worst("Frontline")).toBeGreaterThan(0.1); expect(worst("Frontline")).toBeLessThan(0.2);
    expect(worst("Carry")).toBeGreaterThan(0.8);
    const sim = createSim(2, team());
    while (sim.phase !== "fight") step(sim);
    const u = sim.units[1], foe = sim.units.find((e) => e.side === "enemy")!, at = [{ ...foe, id: 901, x: 100, hp: 50, maxHp: 50 }, { ...foe, id: 902, x: 160, hp: 9, maxHp: 90 }, { ...foe, id: 903, x: 220, hp: 60, maxHp: 60 }];
    expect((["far", "strong", "weak"] as const).map((seek) => focus({ ...u, aim: 0, seek }, at)?.id)).toEqual([903, 902, 902]);
  });

  it("controle interrompe golpe em preparo, e o chefão chama ajuda e fica exposto sem escudo", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 4; seed++) {
      const sim = createSim(seed, [{ ...team()[0], hero: "Abrams" }, { ...team()[1], hero: "Haze" }, { ...team()[2], hero: "Kelvin" }]);
      for (let i = 0; i < 40_000; i++) { keep(sim); step(sim); for (const e of sim.events.splice(0)) seen.add(e.t); }
    }
    for (const t of ["windup", "skill", "interrupt", "stage", "exposed"]) expect(seen).toContain(t);
  });
});

describe("jogo idle: formações e volta de quem caiu", () => {
  const T3: HeroBuild[] = team();
  const line = (sim: Sim) => sim.units.filter((u) => u.side === "hero");

  it("cada formação põe os três nas linhas certas, na ordem escolhida", () => {
    for (const key of ["1-1-1", "2-1", "1-2"] as const) {
      const hs = line(createSim(1, T3, undefined, { key, order: [2, 0, 1] }));
      expect(hs.map((h) => h.slot)).toEqual([2, 0, 1]);
      expect(hs.map((h) => h.line)).toEqual(SEATS[key].map((s) => s.line));
      expect(Array.from(new Set(hs.map((h) => h.line)), (l) => hs.filter((h) => h.line === l).length).join("-")).toBe(key);
    }
  });

  it("dupla contra dupla: cada um pega o do seu lado; sozinho, divide entre os dois", () => {
    const sim = createSim(3, T3, undefined, { key: "2-1" });
    while (sim.phase !== "fight") step(sim);
    const foe = sim.units.find((u) => u.side === "enemy")!, hs = line(sim), pair = [-1, 1].map((lane) => ({ ...foe, id: 900 + lane, lane, line: 0, x: 200 }));
    for (const lane of [-1, 1]) {
      expect(vanguard(pair.find((p) => p.lane === lane)!, hs).lane).toBe(lane);
      expect(focus(hs.find((h) => h.lane === lane)!, pair)?.lane).toBe(lane);
    }
    const alone = { ...foe, lane: 0 };
    expect(new Set([0, 1].map((flip) => vanguard({ ...alone, flip }, hs).lane))).toEqual(new Set([-1, 1]));
  });

  it("quem avança para bater não puxa o inimigo de outra linha", () => {
    const sim = createSim(3, T3), hs = line(sim), foe = { ...hs[0], side: "enemy" as const };
    hs[2].x = 250;
    expect(vanguard(foe, hs).line).toBe(0);
  });

  it("quem caiu volta em 20 segundos com meia vida, também no meio da onda, demora mais a cada queda, e o chefão traz todos", () => {
    const sim = createSim(6, T3), hero = line(sim)[2];
    const drop = () => { hero.shield = 0; hero.dead = true; hero.hp = 0; };
    // vence cada onda na hora, para contar só a volta
    const win = () => { const w = sim.wave; while (sim.wave === w) step(sim); for (const u of sim.units) if (u.side === "enemy") u.dead = true; sim.events.length = 0; step(sim); };
    sim.bossAt = 99;
    expect(Array.from({ length: 8 }, (_, falls) => Math.min(RETURN.max, RETURN.first + RETURN.more * falls) / 10)).toEqual([20, 22, 24, 26, 28, 30, 30, 30]);
    win(); drop(); hero.back = 200;
    // a contagem anda na luta e no caminho, sem depender de onda vencida
    for (const u of sim.units) if (u !== hero) { u.hp = u.maxHp = 1e9; u.atk = 0; }
    for (let i = 0; i < 199; i++) step(sim);
    expect(hero.dead).toBe(true);
    step(sim);
    expect(hero.dead).toBe(false);
    // no mesmo décimo o Suporte já pode ter curado um pouco
    expect(hero.hp / hero.maxHp).toBeGreaterThanOrEqual(0.5); expect(hero.hp / hero.maxHp).toBeLessThan(0.55);
    drop(); hero.back = 9999; sim.bossAt = sim.wave + 1;
    win();
    expect(hero.dead).toBe(false);
  });
});

describe("jogo idle: relógio", () => {
  const down = () => {
    const game = new Game(newSave());
    game.setHeroes(team()); game.start();
    // horas de luta com a aba escondida: joga até o time cair
    for (let i = 0; i < 6 && game.getSim().phase !== "dead"; i++) game.catchUp(8 * 3600);
    return game;
  };

  it("o baú melhora com o time lutando, sem mexer na run", () => {
    const game = new Game({ ...newSave(), souls: 150_000 });
    game.setHeroes(team()); game.start();
    for (let i = 0; i < 100; i++) game.advance(0.1);
    const { phase, tick } = game.getSim(), { souls } = game.getView().save;
    expect(phase).not.toBe("dead");
    game.tidy(growCrate);
    expect(game.getView().save).toMatchObject({ crate: 1, souls: souls - 150_000 });
    expect(game.getSim()).toMatchObject({ phase, tick });
  });

  it("depois de cair, o time espera a pessoa mandar ele de volta", () => {
    const game = down();
    expect(game.getSim().phase).toBe("dead");
    for (let i = 0; i < 300; i++) game.advance(1);
    game.catchUp(3600);
    expect(game.getSim().phase).toBe("dead");
    game.start();
    expect(game.getSim().phase).toBe("walk");
  });

  it("o fim da run traz o placar de cada herói, os melhores achados e as almas ganhas", () => {
    const game = down(), view = game.getView();
    expect(view.tally).toHaveLength(3);
    expect(view.tally.every((h) => h.dealt > 0 && h.taken > 0)).toBe(true);
    const total = (k: "healed" | "kills") => view.tally.reduce((a, h) => a + h[k], 0);
    expect(total("healed")).toBeGreaterThan(0);
    expect(total("kills")).toBeGreaterThan(0);
    // save novo começa com zero almas: tudo o que tem veio desta run
    expect(view.run.souls).toBe(view.save.souls);
    const power = (view.run.finds ?? []).map(itemPower);
    expect(power.length).toBe(Math.min(4, view.run.items));
    expect(power).toEqual([...power].sort((a, b) => b - a));
    expect(view.run.record).toBe(true);
    game.start();
    expect(game.getView().tally).toEqual([]);
    expect(game.getView().run.finds).toEqual([]);
  });

  it("desistir custa metade das almas da run, guarda o resto, e só vale durante a luta", () => {
    const game = new Game({ ...newSave(), souls: 1000 });
    game.setHeroes(team()); game.start();
    for (let i = 0; i < 400; i++) game.advance(0.5);
    const { souls, bag, best } = game.save, earned = souls - 1000;
    expect(earned).toBeGreaterThan(1);
    game.giveUp();
    expect(game.getView()).toMatchObject({ phase: "dead", run: { quit: true, souls: earned, lost: Math.floor(earned / 2) } });
    // o que já era da pessoa antes da run não entra na conta
    expect(game.save).toMatchObject({ souls: 1000 + Math.ceil(earned / 2), best });
    expect(game.save.bag).toEqual(bag);
    game.start();
    expect(game.getView().run.quit).toBeUndefined();
    const lost = down();
    lost.giveUp();
    expect(lost.getView().run.quit).toBeUndefined();
    expect(lost.getView().run.lost).toBeUndefined();
  });

  it("a música fecha os compassos certos e repete sem emenda", () => {
    const bars = FORM.reduce((n, p) => n + p.bars.split(" ").length, 0);
    expect(SCORE.length).toBeCloseTo(bars * BAR * BEAT);
    expect(SCORE.length).toBeGreaterThan(150);
    expect(SCORE.notes.every((n) => Number.isFinite(n.at + n.midi) && n.len > 0 && n.at < SCORE.length)).toBe(true);
    for (const text of Object.values(TUNES)) for (const bar of text.split("|")) expect(readTune(bar).reduce((n, [, , len]) => n + len, 0)).toBe(BAR);
    const run = scoreOf("run");
    expect(run.length).toBeCloseTo(RUN_FORM.reduce((n, p) => n + p.bars.split(" ").length, 0) * RUN_BAR * RUN_BEAT); expect(run.length).toBeGreaterThan(150);
    expect(run.notes.every((n) => Number.isFinite(n.at + n.midi) && n.len > 0 && n.at < run.length)).toBe(true);
    for (const text of Object.values(RUN_TUNES)) for (const bar of text.split("|")) expect(readTune(bar).reduce((n, [, , len]) => n + len, 0)).toBe(RUN_BAR);
  });

  it("ajustes estragados voltam ao padrão, e o volume fica entre 0 e 10", () => {
    const base = { alert: true, taught: false, lent: false, sound: true, volume: 5, music: true, musicVolume: 5, runMusic: true, runVolume: 5, calm: false, folded: false };
    expect(parsePrefs(null)).toEqual(base);
    expect(parsePrefs("null")).toEqual(base);
    expect(parsePrefs('{"sound":false,"volume":99,"musicVolume":-3,"calm":true}')).toEqual({ ...base, sound: false, volume: 10, musicVolume: 0, runVolume: 0, calm: true });
    // o ajuste de quando havia uma música só vale para as duas
    expect(parsePrefs('{"music":false}')).toMatchObject({ music: false, runMusic: false }); expect(parsePrefs('{"music":false,"runMusic":true,"musicVolume":2,"runVolume":7}')).toMatchObject({ music: false, runMusic: true, musicVolume: 2, runVolume: 7 });
    expect(parsePrefs('{"volume":"x"}').volume).toBe(5);
  });

  it("todo local tem inimigos em qualquer onda, com nome nas três línguas", () => {
    for (const k of SCENES) for (const wave of [1, 20, 90, 400]) expect(camp({ s: wave }, k, wave).length).toBeGreaterThan(0);
    for (const t of [IDLE.pt, IDLE.en, IDLE.es]) {
      for (const p of PLACES) { expect(t.scenes[p.scene]).toBeTruthy(); expect(t.bosses[p.boss]).toBeTruthy(); }
      for (const k of Object.keys(FAMILIES)) expect(bossName(t, k)).toBeTruthy();
    }
  });
});

describe("jogo idle: armário", () => {
  const rig = { body: "#c03030", sleeve: "#c03030", hand: "#e0b090", pants: "#303a60", shoe: "#5a3a24", head: { colors: { h: "#201820", s: "#e0b090", k: "#ffffff" } } };

  it("troca só a peça escolhida", () => {
    const paint = dyer(paletteOf(rig), { wear: { colors: { top: "#1e1e26" } } });
    expect(paint(rig.body, false)).toBe("#1e1e26");
    expect(paint(rig.pants, false)).toBe(rig.pants);
    expect(paint(rig.hand, false)).toBe(rig.hand);
    expect(paint("#ffffff", true)).toBe("#ffffff");
  });

  it("guarda claro e escuro e reconhece tons do mesmo pano", () => {
    const value = (c: string) => [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16), 0);
    expect(akin("#c03030", "#a02828")).toBe(true);
    expect(akin("#c03030", "#3030c0")).toBe(false);
    expect(value(redye("#3060c0", "#c03030", "#e06060"))).toBeGreaterThan(value("#3060c0"));
    expect(value(redye("#3060c0", "#c03030", "#802020"))).toBeLessThan(value("#3060c0"));
  });

  it("sem armário a tabela de cores não muda", () => {
    const table = { coat: "#2050c0", hair: "#111111" };
    expect(dressed(table, { coat: "top" }, null)).toBe(table);
    expect(dressed(table, { coat: "top" }, { wear: { colors: { top: "#ff0000" } } })).toEqual({ coat: "#ff0000", hair: "#111111" });
  });

  it("a aura vem da borda, nas cores dela, e só em carta especial", () => {
    expect(auraOf({ special: false, frame: { style: "gelo" } })).toBeUndefined();
    for (const [style, own] of Object.entries(FRAME_PRESETS)) expect(auraOf({ special: true, frame: { style } })).toEqual({ style, c1: own.c1, c2: own.c2 });
    expect(auraOf({ special: true, frame: { style: "chamas", c1: "#00ff00", c2: "url(x)" } })).toEqual({ style: "chamas", c1: "#00ff00", c2: FRAME_PRESETS.chamas.c2 });
    // sem borda escolhida, e com nome estranho, vale a mesma borda que a carta mostra
    for (const frame of [undefined, { style: "constructor" }]) expect(auraOf({ special: true, frame })?.style).toBe("deco");
  });

  it("limpa o que vem de fora", () => {
    expect(cleanWardrobe(undefined)).toBeUndefined();
    expect(cleanWardrobe({ colors: {} })).toBeUndefined();
    // aura escolhida à mão, de cartas salvas antes, sai sem dar erro
    expect(cleanWardrobe({ hat: "cap", aura: "storm", lixo: 1 })).toEqual({ hat: "cap" });
    for (const bad of ["x", [], { hat: "bone" }, { colors: { top: "red" } }, { colors: { nada: "#ffffff" } }, { hatColor: "url(x)" }]) expect(cleanWardrobe(bad)).toBeNull();
  });
});

describe("jogo idle: cosméticos", () => {
  it("tem pelo menos 20 de cada lugar, em todas as raridades, com nome nas três línguas", () => {
    for (const list of [HATS, FACES, BACKS]) {
      expect(list.length).toBeGreaterThanOrEqual(20);
      expect(new Set(list.map((k) => cosmetic(k)!.rank)).size).toBe(6);
    }
    expect(new Set(COSMETICS.map((c) => c.key)).size).toBe(COSMETICS.length);
    for (const t of Object.values(IDLE)) for (const c of COSMETICS) expect(t.looks[c.key]).toBeTruthy();
  });

  it("quanto mais raro, mais forte e mais difícil", () => {
    for (let i = 1; i < 6; i++) { expect(WORTH[i]).toBeGreaterThan(WORTH[i - 1]); expect(LOOK_ODDS[i]).toBeGreaterThan(LOOK_ODDS[i - 1]); }
    expect(LOOK_ODDS[5]).toBe(10_000);
    const r = { s: 3 }, n = 400_000, got = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) { const k = rollCosmetic(r); if (k) got[cosmetic(k)!.rank]++; }
    for (let i = 0; i < 4; i++) expect(got[i] / (n / LOOK_ODDS[i])).toBeCloseTo(1, 0);
    expect(got[5]).toBeGreaterThan(15);
    expect(got[5]).toBeLessThan(75);
  });

  it("toda peça aumenta o poder ou as almas, e nenhuma passa de um conjunto de itens", () => {
    const [b] = team([{ weapon: item(1, "rats:weapon", 900), chest: item(2, "rats:chest", 900) }, {}, {}]), bare = heroPower(b);
    for (const c of COSMETICS) {
      const now = heroPower({ ...b, look: { [c.slot]: c.key } });
      if (c.perks.souls) expect(now).toBe(bare); else expect(now).toBeGreaterThan(bare);
      expect(now / bare).toBeLessThan(1.3);
    }
  });

  it("a luta sem cosmético é a mesma, e as habilidades agem", () => {
    const run = (look?: HeroBuild["look"], seed = 11) => { const sim = createSim(seed, team().map((b) => ({ ...b, look }))); play(sim, 400_000); return sim; };
    expect(run({}).tick).toBe(run().tick);
    // uma luta só depende demais do sorteio: soma várias
    const waves = (look?: HeroBuild["look"]) => Array.from({ length: 12 }, (_, i) => run(look, 11 + i).wave).reduce((x, y) => x + y, 0);
    expect(waves({ hat: "apple", face: "oni", back: "moon" })).toBeGreaterThan(waves());
    const sim = createSim(11, team().map((b) => ({ ...b, look: { back: "wings" as const } })));
    while (sim.phase === "walk") step(sim);
    expect(sim.units.filter((u) => u.side === "hero").every((u) => u.shield > 0)).toBe(true);
  });

  it("um de cada: repetido vira almas, e vestir em outro herói tira do primeiro", () => {
    let s = addLook(newSave(), "cap");
    s = addLook(s, "cap");
    expect(s.looks).toEqual(["cap"]);
    expect(s.souls).toBe(lookPrice(cosmetic("cap")!));
    s = wearLook(wearLook(s, 0, "hat", "cap"), 2, "hat", "cap");
    expect(s.worn).toEqual([{}, {}, { hat: "cap" }]);
    expect(wearLook(s, 0, "face", "oni")).toBe(s);
    expect(wearLook(s, 0, "face", "cap")).toBe(s);
    expect(wearLook(s, 2, "hat").worn).toEqual([{}, {}, {}]);
    expect(parseSave(JSON.stringify(s))).toEqual(s);
  });

  it("na cabeça e nas costas cabe uma coisa só: o cosmético guarda o equipamento, e o equipamento guarda o cosmético", () => {
    const head: Item = { uid: 1, def: "rats:head", rarity: "arcanist", wave: 1, lvl: 0 }, base = { ...newSave(), best: 100, uid: 2, gear: [{ head }, {}, {}], looks: ["cap", "oni"] as LookKey[] };
    const hat = wearLook(base, 0, "hat", "cap");
    expect([hat.gear[0], hat.vault, hat.worn?.[0]]).toEqual([{}, [head], { hat: "cap" }]);
    const back = equip(hat, 0, 1);
    expect([back.gear[0], back.vault, back.worn?.[0]]).toEqual([{ head }, [], {}]);
    expect(wearLook(base, 0, "face", "oni").gear[0]).toEqual({ head });
    // save de antes da regra: fica o equipamento, e o boné continua na coleção
    const old = parseSave(JSON.stringify({ ...base, worn: [{ hat: "cap", face: "oni" }, {}, {}] }));
    expect([old.gear[0].head, old.worn?.[0], old.looks]).toEqual([head, { face: "oni" }, ["cap", "oni"]]);
  });

  it("equipar os melhores vale também para chapéu, costas, rosto e joias, sem repetir peça, e dá para preparar na luta", () => {
    const s: Save = { ...newSave(), best: 200, uid: 3, gear: [{ head: { uid: 1, def: "rats:head", rarity: "initiate", wave: 1, lvl: 0 } }, {}, {}], looks: ["apple", "oni", "nose", "moon"], jewels: JEWELS.map((j) => j.key) };
    const best = equipBest(s, team()), looks = best.worn!.flatMap((w) => Object.values(w)), gems = best.adorn!.flatMap((w) => Object.values(w));
    expect([...looks].sort()).toEqual(["apple", "moon", "nose", "oni"]);
    expect([gems.length, new Set(gems).size]).toEqual([6, 6]);
    expect(storedOf(best).length + best.gear.flatMap((g) => Object.values(g)).length).toBe(1);
    const later = applyPlan(parseSave(JSON.stringify(planBest(s, team())))).save;
    expect([later.worn, later.adorn, later.outfit]).toEqual([best.worn, best.adorn, undefined]);
  });

  it("cosmético desconhecido no save sai sozinho, sem apagar o progresso", () => {
    const s = parseSave(JSON.stringify({ ...newSave(), souls: 500, looks: ["cap", "sumiu"], worn: [{ hat: "sumiu" }, { hat: "cap", face: "cap" }] }));
    expect(s).toMatchObject({ souls: 500, looks: ["cap"] satisfies LookKey[], worn: [{}, { hat: "cap" }, {}] });
  });
});

describe("jogo idle: níveis", () => {
  it("segue a tabela combinada: 3 h no 10, 12 no 25, 42 no 50, 99 no 80 e 150 no 100, que é o último", () => {
    const hours = (l: number) => xpAt(l) / 60;
    expect([10, 25, 50, 80, 100].map((l) => Math.round(hours(l)))).toEqual([3, 12, 42, 99, 150]);
    for (let l = 2; l <= TOP_LEVEL; l++) { expect(levelOf(xpAt(l))).toBe(l); expect(levelOf(xpAt(l) - 0.01)).toBe(l - 1); expect(levelCost(l)).toBeGreaterThanOrEqual(levelCost(l - 1)); }
    expect([levelOf(1e9), levelShare(1e9)]).toEqual([TOP_LEVEL, 1]);
    expect([pointsAt(1), pointsAt(2), pointsAt(10), pointsAt(80), pointsAt(100)]).toEqual([0, 1, 10, 87, 109]);
    expect(strength(1)).toBe(1); expect(strength(100)).toBeCloseTo(1.495);
  });
  it("um minuto de luta vale perto de um de experiência, e time forte não fura o relógio", () => {
    expect(waveXp(600, false)).toBeCloseTo(0.9);
    expect(waveXp(99999, false)).toBe(waveXp(900, false));
    expect(waveXp(600, true)).toBe(2 * waveXp(600, false));
    expect(waveXp(600, false, 1.5, 1.2)).toBeCloseTo(waveXp(600, false) * 1.8);
  });
  it("cada local rende mais experiência que o anterior, e o infinito mais que todos", () => {
    const worth = [...Array(PARK + 1).keys(), ENDLESS].map((p) => xpAtPlace(p, 1, curveAt(p, 1)).worth);
    for (let i = 1; i < worth.length; i++) expect(worth[i]).toBeGreaterThan(worth[i - 1]);
    // o chefão da semana não vira atalho: vale o local a que a pessoa já chegou
    expect(xpAtPlace(HUNTS[0], 1, 1)).toEqual(xpAtPlace(0, 1, 1));
  });
  it("herói forte demais para o local quase não ganha experiência nele, e continua ganhando mais adiante", () => {
    const { full } = xpAtPlace(0, 1, 1), got = (level: number, place: number) => addXp({ ...newSave(), cards: { a: { xp: xpAt(level), tree: [] } } }, ["a"], 10, xpAtPlace(place, 1, curveAt(place, 1)).full).cards!.a.xp - xpAt(level);
    expect([got(full, 0), got(full + 10, 0), got(80, 0), got(80, 6)].map((n) => Math.round(n))).toEqual([10, 5, 1, 10]);
  });
  it("na luta, a onda vencida diz até que nível o local rende por inteiro", () => {
    const first = (place: number) => { const sim = createSim(3, team(), { place }); for (let i = 0; i < 20_000; i++) { for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 2; } step(sim); const e = sim.events.splice(0).find((x) => x.t === "xp"); if (e) return e; } return null; };
    expect(first(0)).toMatchObject({ full: 30 });
  });
  it("as três cartas ganham igual, e a do nível alto vence a de OVR maior", () => {
    const game = new Game(newSave());
    game.setHeroes(["a", "b", "c"].map((id, i) => ({ id, name: id, position: ["Frontline", "Carry", "Suporte"][i], stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } }))); game.start();
    for (let i = 0; i < 400; i++) game.advance(5);
    const xp = ["a", "b", "c"].map((id) => trainedOf(game.save, id).xp);
    expect(xp[0]).toBeGreaterThan(5); expect(new Set(xp).size).toBe(1);
    const some = TREE.filter((n) => ["MIR", "CON"].includes(n.arm) && !n.talent).map((n) => n.id);
    const at = (v: number, level: number, tree: string[] = []) => heroPower({ id: "x", name: "x", position: "Carry", gear: {}, level, tree, stats: { MIR: v, MAC: v, SUP: v, MOV: v, POL: v, CON: v } });
    expect(at(80, 50, some)).toBeGreaterThan(at(90, 1));
  });
});

describe("jogo idle: joias e loja", () => {
  const NOW = Date.UTC(2026, 11, 28, 12), rich = (souls = 1e9): Save => ({ ...newSave(), souls, best: 40 });
  const team3 = (jewels?: Worn) => ["Abrams", "Haze", "Kelvin"].map((hero, i): HeroBuild => ({ id: hero, name: hero, hero, jewels, gear: {}, position: ["Frontline", "Carry", "Suporte"][i], stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } }));
  it("31 colares e 37 anéis, cada um com uma habilidade só dele e nome nas três línguas", () => {
    for (const slot of JEWEL_SLOTS) expect(JEWELS.filter((j) => j.slot === slot)).toHaveLength(slot === "ring" ? 37 : 31);
    expect(new Set(JEWELS.map((j) => `${j.on}:${j.does.map((d) => d.what).sort().join("+")}`)).size).toBe(JEWELS.length);
    for (const l of ["pt", "en", "es"] as const) expect(new Set(JEWELS.map((j) => IDLE[l].jewels[j.key])).size).toBe(JEWELS.length);
    for (const j of JEWELS) for (const { n } of j.does) expect(n, j.key).toBeGreaterThan(0);
  });
  it("toda joia muda a luta, e o poder na tela sobe com a raridade", () => {
    const tale = (jewels?: Worn) => { const sim = createSim(9, team3(jewels)); let sum = 0; while (sim.phase !== "dead" && sim.tick < 90000) { step(sim); for (const e of sim.events.splice(0)) sum += e.t === "damage" || e.t === "souls" ? e.n : 1; } return `${sim.tick}:${sum}`; };
    const plain = tale();
    for (const j of JEWELS) { expect(tale({ [j.slot]: j.key }), j.key).not.toBe(plain); expect(heroPower(team3({ [j.slot]: j.key })[0])).toBeGreaterThan(heroPower(team3()[0])); }
  }, 60_000);
  it("o estoque é o mesmo para todos no dia, sem repetir peça, e vira à meia-noite de Brasília", () => {
    expect(stockOf(dayOf(NOW))).toEqual(stockOf(dayOf(NOW)));
    expect(dayOf(Date.UTC(2026, 11, 28, 2, 59))).toBe(dayOf(Date.UTC(2026, 11, 28, 3)) - 1);
    expect(nextStock(NOW)).toBe(Date.UTC(2026, 11, 29, 3));
    for (let d = 0; d < 300; d++) { const s = stockOf(20000 + d), keys = s.flatMap((o) => (o.kind === "gear" || o.kind === "shard" ? [] : [o.key])); expect(s).toHaveLength(6); expect(new Set(keys).size).toBe(keys.length); expect(s.every((o) => o.kind === "shard" || o.rank < 5)).toBe(true); }
  });
  it("quanto mais rara, menos aparece: Eternus fica perto de 1 em 20 dias", () => {
    const seen = [0, 0, 0, 0, 0, 0], days = 20_000;
    for (let d = 0; d < days; d++) for (const o of stockOf(d)) if (o.kind !== "gear") seen[o.rank]++;
    for (let i = 1; i < 6; i++) expect(seen[i]).toBeLessThan(seen[i - 1]);
    expect(seen[5] / days).toBeGreaterThan(0.035); expect(seen[5] / days).toBeLessThan(0.065);
    for (let i = 1; i < 6; i++) expect(PRICE[i]).toBeGreaterThan(PRICE[i - 1] * 2);
  });
  it("comprar cobra uma vez, guarda a peça e recusa o que não vale", () => {
    const stock = shelf(rich(), NOW), gem = stock.find((o) => o.kind === "jewel")!, gear = stock.find((o) => o.kind === "gear")!;
    const one = buy(rich(), gem.id, NOW);
    expect(one.souls).toBe(1e9 - gem.price); expect(one.jewels).toEqual([(gem as { key: string }).key]);
    expect(buy(one, gem.id, NOW)).toBe(one);
    expect(buy(rich(gem.price - 1), gem.id, NOW).jewels).toBeUndefined();
    expect(buy(rich(), gem.id, NOW + 86_400_000).jewels).toBeUndefined();
    expect(buy(rich(), gear.id, NOW).vault![0]).toMatchObject({ wave: 40, uid: 1 });
    const full = { ...rich(), uid: 999, vault: Array.from({ length: VAULT_MAX }, (_, i) => item(i + 1, "rats:chest")) };
    expect(buy(full, gear.id, NOW)).toBe(full);
    // no dia seguinte o balcão volta a vender
    expect(refusal({ ...one, jewels: undefined }, shelf(one, NOW + 86_400_000)[0])).toBeNull();
  });
  it("uma joia fica com um herói só, e o save estragado perde só ela", () => {
    const s: Save = { ...newSave(), jewels: ["patron", "eclipse"] };
    const a = wearJewel(wearJewel(s, 0, "neck", "patron"), 2, "neck", "patron");
    expect(a.adorn).toEqual([{}, {}, { neck: "patron" }]);
    expect(wearJewel(s, 0, "ring", "patron")).toBe(s); expect(wearJewel(s, 0, "neck", "moon")).toBe(s);
    expect(wearJewel(a, 2, "neck").adorn![2]).toEqual({});
    const back = parseSave(JSON.stringify({ ...a, souls: 7, jewels: ["patron", "nada"], adorn: [{ neck: "patron" }, { neck: "patron", ring: "nada" }, {}] }));
    expect(back).toMatchObject({ souls: 7, jewels: ["patron"], adorn: [{ neck: "patron" }, {}, {}] });
  });
  it("o servidor só aceita joia que esteve à venda e foi paga", () => {
    const day = dayOf(NOW), sold = stockOf(day).find((o) => o.kind === "jewel" && o.rank < 3) as Offer & { kind: "jewel" }, before = { ...newSave(), souls: 2_000_000, uid: 5, best: 30 };
    const ok = buy(before, sold.id, NOW), near = new Set([-1, 0, 1].flatMap((d) => stockOf(day + d).map((o) => (o.kind === "jewel" ? o.key : "")))), other = JEWELS.find((j) => !near.has(j.key))!.key;
    expect(unfair(before, ok, 1, NOW)).toBeNull();
    expect(cleanSave(ok)).toMatchObject({ jewels: [sold.key], shop: { bought: [sold.id] } });
    expect(unfair(before, { ...ok, jewels: [other] }, 1, NOW)).toBe("shop");
    expect(unfair(before, { ...ok, jewels: [other] }, 1, NOW, true)).toBeNull();
    // liberar tudo passa só no servidor local, cabe no inventário e não tira nada
    const all = unlockAll(before);
    expect(unfair(before, all, 1, NOW, true)).toBeNull();
    expect(unfair(before, all, 1, NOW)).not.toBeNull();
    expect(all.vault!.length).toBeLessThanOrEqual(VAULT_MAX);
    expect(all.bag.slice(0, before.bag.length)).toEqual(before.bag);
    expect(parseSave(JSON.stringify(all)).looks).toHaveLength(COSMETICS.length);
    expect(unfair({ ...before, souls: 0 }, { ...before, souls: 0, jewels: [sold.key] }, 1, NOW)).toBe(sold.price > 9 * soulsMax(30) ? "souls" : null);
  });
  it("o jogo abre no Esconderijo, e só luta quando a pessoa manda", () => {
    const game = new Game(rich());
    game.setHeroes(team3());
    expect(game.getView()).toMatchObject({ home: true, phase: "dead" });
    for (let i = 0; i < 50; i++) game.advance(1);
    expect(game.getView().home).toBe(true);
    game.start();
    expect(game.getView()).toMatchObject({ home: false, phase: "walk" });
    game.goHome(); expect(game.getView().home).toBe(false);
    game.giveUp(); expect(game.getView().home).toBe(false);
    game.goHome(); expect(game.getView()).toMatchObject({ home: true, run: { souls: 0 } });
  });
});

describe("jogo idle: árvore", () => {
  it("150 habilidades em seis braços iguais, todas ligadas à raiz e com nome nas três línguas", () => {
    expect(TREE).toHaveLength(150);
    expect(TREE_COST).toBeGreaterThan(270); expect(TREE_COST).toBeLessThan(310);
    for (const arm of ARM_KEYS) expect(TREE.filter((n) => n.arm === arm).map((n) => n.kind).sort()).toEqual(TREE.filter((n) => n.arm === "MIR").map((n) => n.kind).sort());
    const seen = new Set(["MIR-root"]), next = ["MIR-root"];
    while (next.length) for (const l of treeNode(next.pop()!)!.links) if (!seen.has(l)) { seen.add(l); next.push(l); }
    expect(seen.size).toBe(150);
    expect(new Set(TREE.flatMap((n) => n.talent ?? []))).toEqual(new Set([...FINALS, ...BIGS]));
    for (const l of ["pt", "en", "es"] as const) {
      const t = IDLE[l], names = [...Object.values(t.named), ...Object.values(t.talents).map((x) => x[0]), ...Object.values(t.small)];
      expect(names.every(Boolean)).toBe(true); expect(new Set(names).size).toBe(names.length);
      for (const k of FINALS) expect(t.talents[k][2]).toBeTruthy();
    }
    // nada de uma em cima da outra
    for (const a of TREE) for (const b of TREE) if (a.id < b.id) expect(Math.hypot(a.x - b.x, a.y - b.y) - (nodeSize(a.kind) + nodeSize(b.kind)) / 2, `${a.id} e ${b.id}`).toBeGreaterThan(4);
  });
  it("cada habilidade tem o seu desenho, e nenhum sai vazio ou com material que não existe", () => {
    expect(new Set(TREE.map((n) => iconOf(n.id))).size).toBe(150);
    for (const n of TREE) {
      for (const part of iconOf(n.id).split("|")) { const [kind, ink, nums] = part.split(" "); expect(kind === "e" || ink in INKS, `${n.id}: ${part}`).toBe(true); expect(nums.split(",").every((v) => v !== "" && Number.isFinite(Number(v))), `${n.id}: ${part}`).toBe(true); }
      const dots = paintIcon(iconOf(n.id), 20).filter(Boolean).length;
      expect(dots, n.id).toBeGreaterThan(60);
    }
  });
  it("cada habilidade aprendida dá 1% a mais na especialidade do braço", () => {
    const hero = (tree: string[]) => heroUnit({ id: "a", name: "a", hero: "Haze", position: "Carry", tree, gear: {}, stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } });
    expect(mastery(["MIR-root", "MIR-hub0", "CON-root"], "MIR")).toBeCloseTo(0.02);
    expect(mastery(undefined, "MIR")).toBe(0);
    // o poder de crítico não mexe no ataque: o que sobra é o 1% de cada uma
    const crit = TREE.filter((n) => n.arm === "MIR" && n.perks.crit && !n.perks.atk).map((n) => n.id);
    expect(hero(crit).atk / hero([]).atk).toBeCloseTo(1 + crit.length * 0.01, 5);
    const far = TREE.filter((n) => n.arm === "CON" && !n.perks.hp && !n.talent).map((n) => n.id);
    expect(hero(far).maxHp / hero([]).maxHp).toBeCloseTo(1 + far.length * 0.01, 1);
  });
  it("bifurcação é escolha de verdade: os dois lados custam e valem o mesmo e não repetem efeito", () => {
    const keys = (n: TreeNode) => Object.keys(n.perks) as Perk[], shared = (a: TreeNode, b: TreeNode) => keys(a).filter((k) => keys(b).includes(k));
    const worth = (n: TreeNode) => (n.talent ? TALENT_WORTH[n.talent] : keys(n).reduce((sum, k) => sum + n.perks[k]! / PER[k], 0) / (ARM_WORTH[n.arm] ?? 1));
    for (const n of TREE) for (const l of n.links) expect(shared(n, treeNode(l)!), `${n.id} e ${l}`).toEqual([]);
    for (const a of TREE.filter((n) => n.id.endsWith("A"))) {
      const b = treeNode(a.id.slice(0, -1) + "B")!, c = treeNode(a.id.slice(0, -1) + "C")!;
      expect(b.cost, b.id).toBe(c.cost); expect(shared(b, c), b.id).toEqual([]); expect(worth(b), b.id).toBeCloseTo(worth(c), 5);
    }
  });
  it("só abre pelo caminho, com pontos, e um poder final por braço", () => {
    const root = treeNode("MIR-root")!, end = treeNode("MIR-final0")!, other = treeNode("MIR-final1")!;
    expect(barrier([], treeNode("MIR-hub0")!, 50)).toBe("far");
    expect(barrier([], root, 0)).toBe("points");
    expect(barrier([], root, 1)).toBeNull();
    const path = ["MIR-root", "MIR-hub0", "MIR-hub1", "MIR-hub2"];
    expect(barrier(path, end, 99)).toBe("gate");
    const full = [...path, "MIR-0leftA", "MIR-0leftB", "MIR-0leftC", "MIR-0rightA", "MIR-0rightB", "MIR-0rightC", "MIR-1leftA", "MIR-1leftB", "MIR-1leftC"];
    expect(spent(full, "MIR")).toBeGreaterThanOrEqual(15);
    expect(barrier(full, end, 99)).toBeNull();
    expect(barrier([...full, end.id], other, 99)).toBe("rival");
    expect(validTree([...full, end.id], 99)).toBe(true);
    expect(validTree([...full, end.id], 10)).toBe(false);
    expect(validTree([end.id], 99)).toBe(false); expect(validTree(["nada"], 99)).toBe(false);
  });
  it("aprender gasta pontos da carta e refazer devolve, de graça até o nível 10", () => {
    const s: Save = { ...newSave(), souls: 1000, cards: { p: { xp: xpAt(3), tree: [] }, q: { xp: xpAt(20), tree: [] } } };
    const one = learn(learn(s, "p", "MIR-root"), "p", "MIR-hub0");
    expect(trainedOf(one, "p").tree).toEqual(["MIR-root", "MIR-hub0"]);
    expect(learn(one, "p", "MOV-root")).toBe(one);
    expect(forget(one, "p")).toMatchObject({ souls: 1000, cards: { p: { tree: [] } } });
    expect(forget(one, "p").resets).toBeUndefined();
    expect(forget(learn(s, "q", "MIR-root"), "q").souls).toBe(1000);
  });
  it("o reset pago encarece o próximo de qualquer carta", () => {
    expect([0, 1, 2, 3, 4, 5].map(resetPrice)).toEqual([10_000, 20_000, 40_000, 60_000, 90_000, 125_000]);
    const start: Save = { ...newSave(), souls: 35_000, cards: { p: { xp: xpAt(20), tree: ["MIR-root"] }, q: { xp: xpAt(20), tree: ["CON-root"] }, r: { xp: xpAt(20), tree: ["SUP-root"] } } };
    const two = forget(forget(start, "p"), "q");
    expect(two).toMatchObject({ souls: 5000, resets: 2 });
    // sem almas para o terceiro, nada muda; árvore vazia não cobra
    expect(forget(two, "r")).toBe(two); expect(forget({ ...two, souls: 1e6 }, "p").souls).toBe(1e6);
    expect(cleanSave(two)?.resets).toBe(2); expect(parseSave(JSON.stringify({ ...two, resets: -3 })).resets).toBeUndefined();
    // o servidor aceita o reset pago e recusa o que não foi contado, o que não foi cobrado e a contagem que volta
    expect(unfair(start, two, 1)).toBeNull();
    expect(unfair(start, { ...two, resets: undefined }, 1)).toBe("resets");
    expect(unfair(start, { ...two, souls: 35_000 }, 0.1)).toBe("souls");
    expect(unfair(two, { ...two, resets: 1 }, 1)).toBe("resets");
  });
  it("toda habilidade melhora o herói no que promete, e os poderes finais mudam a luta", () => {
    expect(treePerks(["MIR-root"]).atk).toBeGreaterThan(0);
    expect(talentsOf(["MIR-final0", "MIR-root"])).toEqual(["glass"]);
    const team = (tree: string[]) => ["Abrams", "Haze", "Kelvin"].map((hero, i): HeroBuild => ({ id: hero, name: hero, hero, tree, gear: {}, position: ["Frontline", "Carry", "Suporte"][i], stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } }));
    for (const node of TREE) if (node.kind !== "final") expect(heroPower(team([node.id])[0]) >= heroPower(team([])[0]) || !!node.perks.souls || !!node.perks.xp).toBe(true);
    const events = (tree: string[]) => { const sim = createSim(5, team(tree)), out: SimEvent[] = []; while (sim.phase !== "dead" && sim.tick < 150000) { step(sim); out.push(...sim.events.splice(0)); } return out; };
    for (const k of ["ricochet", "shadow", "rite", "pierce", "slippers", "returnFire"] as const) expect(events([TREE.find((n) => n.talent === k)!.id]).filter((e) => e.t === "arc" && e.talent === k).length, k).toBeGreaterThan(0);
    expect(events([TREE.find((n) => n.talent === "echo")!.id]).some((e) => e.t === "echo")).toBe(true);
    const down = events([TREE.find((n) => n.talent === "ghost")!.id]);
    expect(down.filter((e) => e.t === "revive").length).toBeGreaterThan(0);
  });
  it("a ausência em pedaços soma tudo e para em 8 horas", () => {
    const game = new Game(newSave());
    game.setHeroes(["a", "b", "c"].map((id) => ({ id, name: id, position: "Frontline", stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 } }))); game.start();
    game.leave(); for (let i = 0; i < 90; i++) game.catchUp(1);
    expect(Math.round(game.getView().away!.seconds)).toBe(90);
    game.pause(true); const xp = JSON.stringify(game.save); game.catchUp(600); expect(JSON.stringify(game.save)).toBe(xp);
  });
});

it("quem atira de trás alcança o chefão que parou longe", () => {
  // a frente corre até o chefão, que para no canto direito: o suporte, na última linha, tem que dar uns passos e bater
  let boss = 0, still = 0;
  for (let n = 1; n <= 6; n++) {
    const sim = createSim(n * 7919, team());
    for (let i = 0; i < 12_000 && sim.phase !== "dead" && sim.beaten < 2; i++) {
      step(sim); sim.events.length = 0;
      const back = sim.units.find((u) => u.side === "hero" && u.role === "Suporte" && !u.dead);
      if (back && sim.phase === "fight" && sim.units.some((u) => u.boss && !u.dead)) { boss++; if (back.cd < -10) still++; }
    }
  }
  expect(boss).toBeGreaterThan(500);
  expect(still / boss).toBeLessThan(0.1);
});

it("quem atira acompanha a frente e não fica sem alvo enquanto ela luta, nem passa dela", () => {
  let fight = 0, idle = 0, ahead = 0;
  for (const key of ["1-1-1", "1-2"] as const) for (let n = 1; n <= 4; n++) {
    const sim = createSim(n * 7919, team(), {}, { key });
    for (let i = 0; i < 3000 && sim.phase !== "dead"; i++) {
      keep(sim); step(sim); sim.events.length = 0;
      const foes = sim.units.filter((u) => u.side === "enemy" && !u.dead && !u.hidden && u.x < 316), front = sim.units.find((u) => u.side === "hero" && u.melee)!;
      if (sim.phase !== "fight" || !foes.length) continue;
      const near = Math.min(...foes.map((e) => e.x));
      if (near - front.x > front.range + 8) continue;
      for (const u of sim.units) if (u.side === "hero" && !u.melee) { fight++; if (u.cd <= 0 && near - u.x > u.range) idle++; if (u.x > front.x) ahead++; }
    }
  }
  expect(fight).toBeGreaterThan(2000);
  expect(idle / fight).toBeLessThan(0.03);
  expect(ahead).toBe(0);
});

it("a força da ficha conta as melhorias e segue o que a peça soma", () => {
  const old = { ...item(1, "coven:weapon", 175, "oracle"), lvl: 34 }, fresh = { ...item(2, "coven:weapon", 299, "oracle"), lvl: 9 };
  expect(itemPower(old)).toBeGreaterThan(itemPower(fresh));
  expect(itemStrength(old)).toBeGreaterThan(itemStrength(fresh));
  expect(itemStrength(item(3, "coven:weapon", 50))).toBe(50);
  const all = [1, 60, 175, 400].flatMap((wave) => (["initiate", "archon", "eternus"] as const).flatMap((rarity) => [0, 9, 40].map((lvl) => ({ ...item(4, "coven:weapon", wave, rarity), lvl })))).sort((a, b) => itemPower(a) - itemPower(b)).map(itemStrength);
  expect(all).toEqual([...all].sort((a, b) => a - b));
});

it("a luta fica no meio do mapa: ninguém para na borda direita, e quem luta de perto não espera ali", () => {
  let near = 0, stuck = 0, far = 0, seen = 0;
  for (let n = 1; n <= 4; n++) for (const place of [0, 4]) {
    const sim = createSim(n * 7919, team(), { place });
    for (let i = 0; i < 3000 && sim.phase !== "dead"; i++) {
      keep(sim); step(sim); sim.events.length = 0;
      if (sim.phase !== "fight") continue;
      const front = sim.units.find((u) => u.side === "hero" && u.melee)!;
      near++; if (front.cd < -10 && front.stun <= 0) stuck++;
      expect(front.x).toBeLessThanOrEqual(200);
      // quem está solto não estaciona perto da borda
      for (const e of sim.units) if (e.side === "enemy" && !e.dead && !e.hidden && !e.stun && !e.cast && e.x < 316) { seen++; if (!e.moving && e.x > 280) far++; }
    }
  }
  expect(near).toBeGreaterThan(5000);
  expect(stuck / near).toBeLessThan(0.05);
  expect(far / seen).toBeLessThan(0.01);
});

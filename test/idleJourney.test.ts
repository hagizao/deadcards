import { describe, expect, it } from "vitest";
import { actOf, bigBoss, createSim, lairOf, sceneOf, step, type HeroBuild } from "../src/lib/idle/engine";
import { BOSS_PLAN, RETURNS, planOf } from "../src/lib/idle/foes";
import { IDLE } from "../src/lib/idle/text";
import { cleanSave, fitted, soulsMax, unfair } from "../src/lib/idle/fair";
import { COSMETICS, cosmetic } from "../src/lib/idle/cosmetics";
import { Game } from "../src/lib/idle/game";
import { hourly, weekOf } from "../src/lib/idle/goals";
import { RESTART, TOP_LEVEL, earlyPrice, levelOf, seedsFor, xpAt } from "../src/lib/idle/level";
import { rareShare, rarityRank, rollItem } from "../src/lib/idle/items";
import { ENDLESS, FINISHED, HUNTS, HUNT_TOP, LAP, LEG, PARK, PLACES, curveAt, endlessAt, hitAt, luckAt, scoreAt, scoreOf, spotLabel, spotOf, steepened, topCurve } from "../src/lib/idle/places";
import { hasTitle } from "../src/lib/idle/front";
import { SEEDS_MAX, canRestart, restartCost, endlessOpen, farPlace, newSave, parseSave, seedsNow, startOver, startPlace, trainedOf, type Save } from "../src/lib/idle/save";

const NOW = Date.UTC(2026, 11, 28, 15);
/** Time forte o bastante para atravessar o primeiro local inteiro. */
const giant: HeroBuild[] = ["Frontline", "Carry", "Suporte"].map((position, i) => ({
  id: String(i), name: String(i), position, stats: { MIR: 99, MAC: 99, SUP: 99, MOV: 99, POL: 99, CON: 99 }, level: 100, seeds: 50,
  gear: Object.fromEntries((["weapon", "head", "chest", "boots"] as const).map((k, j) => [k, { uid: i * 9 + j, def: `rats:${k}`, rarity: "eternus", wave: 900, lvl: 99 }])),
}));

/** O mesmo time dentro de um save, com as horas de luta de quem chegou lá. */
const strong: Partial<Save> = { team: ["0", "1", "2"], uid: 100, gear: giant.map((h) => h.gear), cards: Object.fromEntries(giant.map((h) => [h.id, { xp: xpAt(TOP_LEVEL), tree: [] }])) };

describe("jornada: locais", () => {
  it("cada local começa mais fraco do que o anterior terminou e termina mais forte", () => {
    for (let i = 1; i < PARK; i++) {
      expect(curveAt(i, 1)).toBeLessThan(curveAt(i - 1, PLACES[i - 1].waves));
      expect(curveAt(i, PLACES[i].waves)).toBeGreaterThan(curveAt(i - 1, PLACES[i - 1].waves));
    }
    for (const i of [...PLACES.keys()]) for (let w = 2; w <= 100; w++) expect(curveAt(i, w)).toBeGreaterThanOrEqual(curveAt(i, w - 1));
  });
  it("o golpe dos inimigos sobe a cada onda, e cada local já começa acima de onde o anterior parou", () => {
    for (let i = 0; i <= PARK; i++) {
      for (let w = 2; w <= PLACES[i].waves; w++) expect(hitAt(i, w)).toBeGreaterThan(hitAt(i, w - 1));
      expect(hitAt(i, PLACES[i].waves)).toBeGreaterThan(hitAt(i, 1) * 1.15);
      if (i) expect(hitAt(i, 1)).toBeGreaterThan(hitAt(i - 1, PLACES[i - 1].waves) * 1.1);
    }
    expect(hitAt(ENDLESS, 1)).toBeGreaterThanOrEqual(hitAt(PARK, PLACES[PARK].waves)); expect(hitAt(ENDLESS, LAP * 2)).toBeGreaterThan(hitAt(ENDLESS, LAP) * 10);
  });
  it("a pontuação vai e volta entre número e lugar, e quem está mais longe sempre vale mais", () => {
    for (const [place, wave] of [[0, 1], [0, 200], [1, 1], [3, 130], [8, 300], [PARK, 1], [PARK, 300]]) expect(spotOf(scoreOf(place, wave))).toEqual({ place, wave });
    expect(spotLabel(scoreOf(3, 130))).toBe("4-130");
    // quem venceu tudo continua no último local
    expect(spotLabel(FINISHED)).toBe("10-300");
    expect(scoreOf(1, 1)).toBeGreaterThan(scoreOf(0, 200));
    for (const curve of [1, 150, 259, 500, 1000]) expect(topCurve(scoreAt(curve))).toBeGreaterThanOrEqual(curve);
  });
  it("vencer o chefão da última onda abre o próximo local, e quem escolheu ficar repete o mesmo", () => {
    for (const stay of [false, true]) {
      const sim = createSim(4, giant, { place: 0, wave: 197 });
      sim.stay = stay;
      let cleared = -1;
      for (let i = 0; i < 20_000 && cleared < 0 && sim.phase !== "dead"; i++) { step(sim); for (const e of sim.events.splice(0)) if (e.t === "cleared") cleared = e.place; }
      expect(cleared).toBe(0);
      for (let i = 0; i < 200; i++) step(sim);
      expect(sim.place).toBe(stay ? 0 : 1);
    }
  });
  it("recorde de antes dos locais vira um ponto da jornada de força igual, e só abre o que já alcançou", () => {
    const old = parseSave(JSON.stringify({ ...newSave(), best: 259 }));
    expect(topCurve(old.far!)).toBeGreaterThanOrEqual(259);
    expect(startPlace({ ...old, at: 7 })).toBe(farPlace(old));
    expect(parseSave(JSON.stringify({ ...old, at: 8 })).at).toBeUndefined();
  });
  it("o servidor recusa salto de local maior que o tempo jogado", () => {
    const old: Save = { ...newSave(), far: 100, best: 100 };
    expect(unfair(old, { ...old, far: scoreOf(PARK, 1) }, 10, NOW)).toBe("best");
    expect(unfair({ ...old, ...strong }, { ...old, ...strong, far: 120 }, 10, NOW)).toBeNull();
  });
});

describe("jornada: cenário e chefões", () => {
  it("o cenário passa por três atos até cada chefão e recomeça depois dele", () => {
    const act = (place: number, wave: number) => actOf(createSim(1, giant, { place, wave }));
    expect([1, 18, 19, 36, 37, 50, 51].map((w) => act(1, w))).toEqual([0, 0, 1, 1, 2, 2, 0]);
    expect([1, 37, 100].map((w) => act(HUNTS[0], w))).toEqual([0, 1, 2]);
  });
  it("a arena só abre para o chefão do local, e no parque segue a ordem dos que voltam", () => {
    const lair = (place: number, wave: number, bossAt = wave + 1) => { const sim = createSim(1, giant, { place, wave }); sim.bossAt = bossAt; return lairOf(sim); };
    expect(lair(1, 49)).toBe("walker"); expect(lair(1, 48, 50)).toBeUndefined(); expect(lair(1, 20)).toBeUndefined();
    expect(lair(PARK, 99)).toBe(RETURNS[1]); expect(lair(HUNTS[1], 99)).toBe("mother"); expect(lair(HUNTS[1], 49)).toBeUndefined();
  });
  it("todo chefão de local solta o golpe final quando se enfurece, e nunca antes", () => {
    for (const [place, p] of PLACES.entries()) {
      const at = p.endless ? LEG : p.hunt ? 100 : place === PARK ? p.waves : 50, { last } = BOSS_PLAN[p.boss], sim = createSim(3, giant, { place, wave: at - 1 }), used: [string, number][] = [];
      sim.bossAt = sim.wave + 1;
      for (let i = 0; i < 1500 && !used.some(([k]) => k === last); i++) {
        for (const u of sim.units) if (u.side === "hero") { u.hp = u.maxHp; u.ability = 99; } else if (u.boss && planOf(u.kind).second && u.reborn === undefined && i > 300) { u.hp = Math.min(u.hp, 1); u.shield = 0; } else if (u.boss && i > 500) u.hp = Math.min(u.hp, u.maxHp * 0.25); else if (u.boss) u.hp = u.maxHp;
        step(sim);
        for (const e of sim.events.splice(0)) if (e.t === "skill") { const u = sim.units.find((x) => x.id === e.id); if (u?.boss) used.push([e.skill, u.stage]); }
        const b = sim.units.find((u) => u.boss); if (b && !(planOf(b.kind).second && b.reborn === undefined)) { b.hp = Math.max(b.hp, b.maxHp * 0.2); b.stun = 0; }
      }
      expect(used.filter(([k]) => k === last).map(([, s]) => s), p.boss).toEqual([2]);
      for (const t of Object.values(IDLE)) expect(t.skills[last!]).toBeTruthy();
    }
  });
});

describe("jornada: recomeço", () => {
  const at = (level: number, more: Partial<Save> = {}): Save => ({ ...newSave(), souls: 500, cards: { a: { xp: xpAt(level), tree: [], builds: [[], []] } }, ...more });
  it("é de graça só no 99, antes dele custa almas e nunca passa do teto", () => {
    expect(restartCost(at(1, { souls: 1e12 }), "a")).toBeNull(); expect(restartCost(at(RESTART.early - 1, { souls: 1e12 }), "a")).toBeNull();
    expect(restartCost(at(RESTART.from), "a")).toBe(0); expect(canRestart(at(RESTART.from), "a")).toBe(true);
    expect(canRestart(at(98), "a")).toBe(false); expect(startOver(at(98), "a")).toEqual(at(98));
    expect(seedsFor(50)).toBe(1); expect(seedsFor(99)).toBe(5); expect(seedsFor(TOP_LEVEL)).toBe(5);
    expect(earlyPrice(1)).toBe(earlyPrice(0) * 2);
    expect(seedsNow(at(TOP_LEVEL, { seeds: SEEDS_MAX - 2 }), "a")).toBe(2);
  });
  it("volta a carta ao nível 1 e deixa almas e builds onde estavam", () => {
    const old = at(TOP_LEVEL), next = startOver(old, "a");
    expect(levelOf(trainedOf(next, "a").xp)).toBe(1);
    expect(next.seeds).toBe(5); expect(next.souls).toBe(500); expect(trainedOf(next, "a").again).toBe(1); expect(trainedOf(next, "a").builds).toEqual([[], []]);
    expect(unfair(old, next, 1, NOW)).toBeNull();
  });
  it("o servidor recusa semente que nenhum recomeço rendeu", () => {
    const old = at(60);
    expect(unfair(old, { ...old, seeds: 3 }, 5, NOW)).toBe("seeds");
    const rich = at(60, { souls: earlyPrice(0) }), early = startOver(rich, "a");
    expect(early).toMatchObject({ souls: 0, seeds: 1, early: 1 }); expect(unfair(rich, early, 5, NOW)).toBeNull();
    expect(unfair(rich, { ...early, seeds: 5 }, 5, NOW)).toBe("seeds");
    // recomeço adiantado sem pagar, ou de carta que não chegou ao 50
    expect(unfair(rich, { ...early, early: undefined, souls: rich.souls }, 5, NOW)).toBe("early");
    expect(unfair(rich, { ...early, souls: rich.souls }, 5, NOW)).toBe("souls");
    expect(unfair(at(20), { ...startOver(at(60, { souls: earlyPrice(0) }), "a") }, 5, NOW)).toBe("again");
    expect(cleanSave(early)).toMatchObject({ seeds: 1, early: 1 });
  });
});

describe("jornada: chefão da semana", () => {
  const old: Save = { ...newSave(), ...strong, far: scoreOf(PARK, 1), best: 900 }, week = weekOf(NOW);
  it("abre para todos, mas quem está no começo cai logo e não ganha item além do que já alcançou", () => {
    expect(parseSave(JSON.stringify({ ...newSave(), hunt: { id: 3, best: 2 } })).hunt).toEqual({ id: 3, best: 2 });
    const rookie = ["Frontline", "Carry", "Suporte"].map((position, i) => ({ id: String(i), name: "", position, stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, gear: {} })), low = createSim(2, rookie, { place: HUNTS[0], cap: 1 });
    for (let i = 0; i < 20_000 && low.phase !== "dead"; i++) step(low);
    expect(low.phase).toBe("dead"); expect(low.wave).toBeLessThanOrEqual(2);
    const strong = createSim(2, giant, { place: HUNTS[0], cap: 30 }), waves: number[] = [];
    for (let i = 0; i < 6000; i++) { for (const u of strong.units) if (u.side === "hero") u.hp = u.maxHp; else u.hp = Math.min(u.hp, 1); step(strong); for (const e of strong.events.splice(0)) if (e.t === "loot") waves.push(e.item.wave); }
    expect(waves.length).toBeGreaterThan(0); expect(Math.max(...waves)).toBeLessThanOrEqual(31);
  });
  it("os dois Patronos têm duas vidas: param, se refazem inteiros e só então dá para derrubar de vez", () => {
    for (const place of HUNTS) {
      const sim = createSim(3, giant, { place, wave: 99 }), seen: string[] = [], full: number[] = [];
      sim.bossAt = 100;
      for (let i = 0; i < 6000 && !sim.won; i++) {
        for (const u of sim.units) { if (u.side === "hero") u.hp = u.maxHp; if (u.boss) { if (u.immortal) full.push(u.hp / u.maxHp); else u.hp = Math.min(u.hp, u.maxHp * 0.02); } }
        step(sim);
        for (const e of sim.events.splice(0)) if (e.t === "rebirth") seen.push(e.t); else if (e.t === "die" && sim.units.find((u) => u.id === e.id)?.boss) seen.push(e.t);
      }
      expect(seen).toEqual(["rebirth", "die"]); expect(full.length).toBeGreaterThan(15); expect(Math.min(...full)).toBe(1); expect(sim.won).toBe(true);
    }
  });
  it("tem cem ondas e o chefão na última", () => { for (const p of HUNTS) { expect(PLACES[p].waves).toBe(100); expect(PLACES[p].hunt).toBe(true); } });
  it("as dez últimas ondas têm a força da 262 do infinito, e até lá cada uma pesa mais que a anterior", () => {
    for (const p of HUNTS) {
      for (let w = HUNT_TOP; w <= 100; w++) { expect(curveAt(p, w)).toBe(curveAt(ENDLESS, 262)); expect(Math.abs(hitAt(p, w) / hitAt(ENDLESS, 262) - 1)).toBeLessThan(0.01); }
      for (let w = 2; w <= HUNT_TOP; w++) { expect(curveAt(p, w)).toBeGreaterThan(curveAt(p, w - 1)); expect(hitAt(p, w) / hitAt(p, w - 1)).toBeGreaterThan(1); expect(hitAt(p, w) / hitAt(p, w - 1)).toBeLessThan(1.15); }
    }
  });
  it("quem rende mais do que o poder mostra pode vencer, e a vitória que não vale sai sem travar o resto do save", () => {
    const few = { ...old, gear: old.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { ...i, wave: Math.min(i.wave, 900), lvl: 30 }]))) } as Save, win = { shards: 1, hunt: { id: week, best: 100, won: true as const }, flair: ["mount:mother" as const], life: { hunts: 1 } };
    expect(unfair(few, { ...few, ...win }, 60, NOW)).toBeNull();
    const bare = { ...old, gear: [{}, {}, {}] } as Save, said = { ...bare, ...win, souls: bare.souls + 5 }, kept = fitted(bare, said, 60, NOW);
    expect(unfair(bare, said, 60, NOW)).toBe("hunt"); expect(unfair(bare, kept, 60, NOW)).toBeNull();
    expect(kept.hunt).toEqual({ id: week, best: 100 }); expect(kept.flair).toEqual([]); expect(kept.shards).toBeUndefined(); expect(kept.life?.hunts).toBeUndefined(); expect(fitted(kept, said, 1, NOW).shards).toBeUndefined(); expect(kept.souls).toBe(said.souls);
    // a semana virou e o navegador ainda conta a vitória da anterior: continua gravando
    const later = NOW + 7 * 86_400_000; expect(unfair(kept, fitted(kept, said, 1, later), 1, later)).toBeNull();
  });
  it("o estilhaço da vitória passa, e vitória sem tempo para as cem ondas não", () => {
    const won: Save = { ...old, shards: 1, hunt: { id: week, best: 100, won: true } };
    expect(unfair(old, won, 60, NOW)).toBeNull();
    expect(unfair(old, won, 1, NOW)).toBe("hunt");
    // time fraco não vence, e a vitória da semana não some para ser paga de novo
    expect(unfair({ ...old, gear: [{}, {}, {}] }, { ...won, gear: [{}, {}, {}] }, 60, NOW)).toBe("hunt");
    expect(unfair(won, { ...won, hunt: undefined }, 60, NOW)).toBe("hunt");
    expect(unfair(old, { ...won, hunt: { ...won.hunt!, id: week + 1 } }, 60, NOW)).toBe("hunt");
  });
});

describe("jornada: resumo", () => {
  it("diz quem derrubou o time e, desistindo, não culpa ninguém", () => {
    const weak = (["Frontline", "Carry", "Suporte"] as const).map((position, i) => ({ id: `c${i}`, name: String(i), position, stats: { MIR: 40, MAC: 40, SUP: 40, MOV: 40, POL: 40, CON: 40 } }));
    const play = () => { const game = new Game(newSave()); game.setHeroes(weak); game.start(); return game; };
    const game = play();
    for (let i = 0; i < 40_000 && game.getView().phase !== "dead"; i++) game.advance(0.5);
    const { by } = game.getView().run;
    expect(by?.key).toBeTruthy(); expect(by!.left).toBeGreaterThan(0); expect(by!.left).toBeLessThanOrEqual(1);
    const left = play(); left.advance(0.5); left.giveUp();
    expect(left.getView().run.by).toBeUndefined();
  });
});

describe("jornada: tela de vitória", () => {
  const card = { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 };
  /** Um jogo na véspera do chefão do primeiro local, com os inimigos sempre por um fio. */
  const eve = (step: (g: Game) => void, stay = false) => {
    const game = new Game({ ...newSave(), ...(stay && { stay }) });
    game.setHeroes(["a", "b", "c"].map((id) => ({ id, name: id, position: "Frontline", stats: card })));
    game.start();
    const sim = game.getSim();
    sim.units = sim.units.filter((u) => u.side === "hero");
    sim.wave = 199; sim.bossAt = 200; sim.phase = "walk"; sim.timer = 2;
    for (let i = 0; i < 4000 && spotOf(game.save.far ?? 0).place === 0; i++) { for (const u of sim.units) { if (u.side === "enemy") { u.hp = Math.min(u.hp, 1); u.shield = 0; } else u.hp = u.maxHp; } step(game); }
    return game;
  };
  const live = (g: Game) => { g.advance(0.1); };

  it("com a pessoa olhando, a luta espera na vitória e depois segue sozinha para o próximo local", () => {
    const game = eve(live), { victory, opened, run } = game.getView(), sim = game.getSim();
    expect(victory).toMatchObject({ place: 0, next: 1, first: true, left: 15 });
    expect(victory!.items.length).toBeGreaterThan(0);
    expect(opened).toBeNull();
    expect(run.opened).toBe(1);
    const tick = sim.tick;
    for (let i = 0; i < 100; i++) live(game);
    expect(sim.tick).toBe(tick);
    for (let i = 0; i < 80; i++) live(game);
    expect(game.getView().victory).toBeNull();
    expect(sim.tick).toBeGreaterThan(tick);
    expect(game.getView().place).toBe(1);
  });
  it("vencer o último local fecha a jornada, que recomeça nele mesmo", () => {
    const game = new Game({ ...newSave(), far: scoreOf(PARK, 298) });
    game.setHeroes(["a", "b", "c"].map((id) => ({ id, name: id, position: "Frontline", stats: card })));
    game.start();
    const sim = game.getSim();
    sim.units = sim.units.filter((u) => u.side === "hero");
    sim.wave = 299; sim.bossAt = 300; sim.phase = "walk"; sim.timer = 2;
    for (let i = 0; i < 4000 && !game.getView().victory; i++) { for (const u of sim.units) { if (u.side === "enemy") { u.hp = Math.min(u.hp, 1); u.shield = 0; } else u.hp = u.maxHp; } live(game); }
    expect(game.getView().victory).toMatchObject({ place: PARK, next: PARK, first: true });
    expect(game.save.far).toBe(FINISHED); expect(game.getView().run.opened).toBeUndefined(); expect(sim.place).toBe(PARK);
    expect(parseSave(JSON.stringify(game.save)).far).toBe(FINISHED);
  });
  it("sair na vitória leva para o Esconderijo sem custo de desistência", () => {
    const game = eve(live), { souls } = game.save;
    game.giveUp();
    expect(game.getView()).toMatchObject({ home: true, victory: null });
    expect(game.save.souls).toBe(souls);
    expect(spotOf(game.save.far!).place).toBe(1);
  });
  it("longe da tela a viagem não para", () => {
    const game = eve((g) => g.catchUp(0.1)), tick = game.getSim().tick;
    expect(game.getView().victory).toBeNull();
    game.catchUp(5);
    expect(game.getSim().tick).toBeGreaterThan(tick);
  });
  it("quem escolheu ficar vê que o local se repete", () => {
    expect(eve(live, true).getView().victory).toMatchObject({ place: 0, next: 0 });
  });
});

describe("infinito", () => {
  const card = { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, open: Save = { ...newSave(), far: FINISHED, best: 1020 };
  const team = (save: Save) => { const game = new Game(save); game.setHeroes(["a", "b", "c"].map((id) => ({ id, name: id, position: "Frontline", stats: card }))); return game; };

  it("em mil ondas passam os dez cenários, cada um com o seu chefão, e a volta seguinte troca o Patrono", () => {
    const legs = Array.from({ length: PARK + 1 }, (_, i) => i);
    expect(legs.map((i) => bigBoss(ENDLESS, (i + 1) * LEG))).toEqual(PLACES.slice(0, PARK + 1).map((p) => p.boss));
    expect(new Set(legs.map((i) => bigBoss(ENDLESS, (i + 1) * LEG))).size).toBe(10);
    expect(legs.map((i) => sceneOf(createSim(1, giant, { place: ENDLESS, wave: i * LEG })))).toEqual(PLACES.slice(0, PARK + 1).map((p) => p.scene));
    expect([bigBoss(ENDLESS, LAP + LEG), bigBoss(ENDLESS, LAP * 2)]).toEqual([PLACES[0].boss, "mother"]);
    expect(curveAt(ENDLESS, LAP * 2)).toBeGreaterThan(curveAt(ENDLESS, LAP) + 200);
  });
  it("começa na força da onda 250 do último local e passa do fim dele logo depois do primeiro chefão", () => {
    expect(Math.abs(curveAt(ENDLESS, 1) - curveAt(PARK, 250))).toBeLessThanOrEqual(1);
    expect(curveAt(ENDLESS, LEG + 8)).toBeGreaterThanOrEqual(PLACES[PARK].to);
  });
  it("quanto mais longe o local, maior a chance de item de Oracle para cima, e a maior é no infinito", () => {
    const shares = Array.from({ length: PARK + 1 }, (_, i) => rareShare(luckAt(i, 1)));
    for (let i = 1; i < shares.length; i++) expect(shares[i]).toBeGreaterThan(shares[i - 1]);
    expect(rareShare(luckAt(ENDLESS, 1))).toBeGreaterThan(shares[PARK]);
    expect(luckAt(ENDLESS, 1e5)).toBe(2);
    const r = { s: 5 }, n = 40_000, got = Array.from({ length: n }, () => rollItem(r, 900, "rats", 2)).filter((i) => rarityRank(i.rarity) >= 3).length / n;
    expect(Math.abs(got - rareShare(2))).toBeLessThan(0.01);
  });
  it("vencido o chefão, a run segue no cenário seguinte sem voltar a onda", () => {
    const sim = createSim(4, giant, { place: ENDLESS, wave: LEG - 2 });
    sim.bossAt = LEG;
    let boss = "";
    for (let i = 0; i < 20_000 && sim.wave <= LEG && sim.phase !== "dead"; i++) { step(sim); for (const e of sim.events.splice(0)) { expect(e.t).not.toBe("cleared"); if (e.t === "boss") boss = e.boss; } if (sim.wave === LEG && sim.phase === "fight") expect(sceneOf(sim)).toBe("sewer"); if (sim.wave === LEG && sim.phase === "walk") { expect(sceneOf(sim)).toBe("square"); expect(actOf(sim)).toBe(0); } }
    expect(boss).toBe("midboss"); expect(sim.wave).toBe(LEG + 1); expect(sim.place).toBe(ENDLESS);
  });
  it("só abre com a jornada vencida, guarda recorde próprio e no ranking fica acima dela", () => {
    expect(endlessOpen({ ...open, far: FINISHED - 1 })).toBe(false); expect(endlessOpen(open)).toBe(true);
    const shut = team(newSave()); shut.start("endless"); expect(shut.getView().home).toBe(true);
    const game = team(open); game.start("endless");
    for (let i = 0; i < 6000 && (game.save.endless ?? 0) < 4; i++) { for (const u of game.getSim().units) { if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 9; } else { u.hp = Math.min(u.hp, 1); u.shield = 0; } } game.advance(0.1); }
    expect(game.save).toMatchObject({ far: FINISHED, best: 1020, endless: 4, week: { best: FINISHED + 4 } });
    game.giveUp(); game.again();
    expect(game.getView().place).toBe(ENDLESS);
  });
  it("vencido o chefão, o objetivo já aponta o próximo na caminhada", () => {
    // [local, onda do chefão, ficar no local, objetivo na caminhada seguinte]
    for (const [place, wave, stay, left, at] of [[0, 50, false, 49, 100], [0, 200, false, 49, 50], [0, 200, true, 49, 50], [PARK, 300, false, 49, 50], [ENDLESS, LEG, false, LEG - 1, LEG * 2]] as const) {
      const game = team({ ...open, stay: stay || undefined }); game.start(place === ENDLESS ? "endless" : undefined);
      const sim = game.getSim(); sim.place = place; sim.wave = wave - 1; sim.bossAt = wave; sim.units = sim.units.filter((u) => u.side === "hero"); sim.stay = stay;
      for (let i = 0; i < 60 && sim.wave < wave; i++) game.advance(0.1);
      expect(game.getView().goal).toMatchObject({ left: 0 });
      for (let i = 0; i < 6000 && sim.phase !== "walk"; i++) { for (const u of sim.units) { if (u.side === "hero") { u.hp = u.maxHp; u.immortal = 9; } else { u.hp = Math.min(u.hp, 1); u.shield = 0; } } game.advance(0.1); }
      const { goal, phase } = game.getView();
      expect(phase).toBe("walk"); expect(goal, `${place}-${wave}`).toEqual({ kind: "boss", left, at });
    }
  });
  it("cada onda pesa mais que a anterior, e o golpe sobe junto", () => {
    const step = (wave: number) => curveAt(ENDLESS, wave + 25) - curveAt(ENDLESS, wave);
    expect(step(26)).toBeGreaterThan(step(1)); expect(step(201)).toBeGreaterThan(step(26) * 1.6);
    // o que antes levava mil ondas agora chega perto da 200, e a 300 é a parede
    expect(curveAt(ENDLESS, 210)).toBeGreaterThan(1245); expect(hitAt(ENDLESS, 300) / hitAt(ENDLESS, 1)).toBeGreaterThan(300); expect(hitAt(ENDLESS, 210)).toBeGreaterThan(hitAt(ENDLESS, 1) * 25);
  });
  it("o recorde da régua antiga vira a onda de mesma dificuldade, uma vez só, sem perder o que já deu", () => {
    const old = { ...open, endless: 1000, best: 1245, week: { id: 1, best: FINISHED + 1000 } } as Save, now = parseSave(JSON.stringify(old));
    expect(now.endless).toBeLessThan(210); expect(curveAt(ENDLESS, now.endless!)).toBeGreaterThanOrEqual(1245); expect(now.week).toEqual({ id: 1, best: FINISHED + 1 });
    expect(parseSave(JSON.stringify(now))).toEqual(now); expect(cleanSave(old)).toMatchObject({ endless: now.endless, steep: true, best: 1245 });
    expect(hasTitle(now, "abyss")).toBe(true); expect(hasTitle(parseSave(JSON.stringify({ ...open, endless: 500 })), "storm")).toBe(true);
    for (let w = 2; w < 1200; w++) expect(steepened(w)).toBeGreaterThanOrEqual(steepened(w - 1));
    // a força que cada onda antiga dava cabe no recorde convertido: senão o servidor recusaria o save
    for (let w = 1; w <= 1200; w++) expect(curveAt(ENDLESS, steepened(w))).toBeGreaterThanOrEqual(Math.round(995 + (250 * (w - 1)) / 999));
    expect(unfair(now, { ...now, souls: now.souls + 1 }, 5, NOW)).toBeNull();
  });
  it("a força do recorde também sobe por ele, e o servidor confere os dois juntos", () => {
    const deep: Save = { ...open, endless: 400, steep: true, best: curveAt(ENDLESS, 400) };
    expect(cleanSave(deep)).toMatchObject({ endless: 400, best: deep.best });
    expect(cleanSave({ ...deep, endless: 300 })).toBeNull();
    expect(unfair(open, { ...open, endless: 400 }, 5, NOW)).toBe("best");
    const ready = { ...open, ...strong };
    expect(unfair(ready, { ...ready, endless: 40 }, 5, NOW)).toBeNull(); expect(unfair(open, { ...open, endless: 40 }, 5, NOW)).toBe("power");
    expect(parseSave(JSON.stringify({ ...deep, week: { id: 1, best: FINISHED + 401 } })).week).toBeUndefined();
  });
  it("recorde maior que o time entra limitado, e o que sobra sempre passa no juiz, mesmo com cosmético que rende pelo recorde", () => {
    const looks = COSMETICS.filter((c) => c.rank === 5).map((c) => c.key), dress = Object.fromEntries(looks.map((k) => [cosmetic(k)!.slot, k]));
    const had: Save = { ...open, ...strong, gear: strong.gear!.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { ...i, lvl: 40 }]))), looks, worn: [dress, dress, dress] } as Save;
    let cut = 0;
    for (let w = 60; w <= 900; w += 20) {
      const said: Save = { ...had, endless: w, steep: true, best: Math.max(had.best, curveAt(ENDLESS, w)), week: { id: 1, best: FINISHED + w } }, kept = fitted(had, said);
      expect(unfair(had, kept, 36 * 60, NOW), `onda ${w}`).toBeNull(); expect(cleanSave(kept), `onda ${w}`).not.toBeNull();
      expect(kept.week!.best).toBeLessThanOrEqual(FINISHED + (kept.endless ?? 0));
      if (kept !== said) { cut++; expect(kept.endless ?? 0).toBeLessThan(w); expect(kept.claim).toBe(said.best); }
    }
    expect(cut).toBeGreaterThan(10);
  });
  it("na jornada também: onda que o time não explica fica no máximo dele, e o resto entra", () => {
    const gear = strong.gear!.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { ...i, wave: 60, lvl: 5 }]))), had = { ...newSave(), ...strong, gear, far: 60, best: 27 } as Save;
    for (const far of [1445, 2000, 2300, FINISHED]) {
      const said: Save = { ...had, far, best: topCurve(far), souls: had.souls + 50, at: spotOf(far).place, week: { id: 1, best: far } }, kept = fitted(had, said, 36 * 60, NOW);
      expect(unfair(had, said, 36 * 60, NOW), String(far)).toBe("power"); expect(unfair(had, kept, 36 * 60, NOW), String(far)).toBeNull(); expect(cleanSave(kept), String(far)).toMatchObject({ souls: said.souls, claim: said.best });
      expect(kept.far).toBeGreaterThanOrEqual(60); expect(kept.far).toBeLessThan(far); expect(kept.week!.best).toBeLessThanOrEqual(kept.far!);
    }
  });
  it("número absurdo vindo do navegador é resolvido na hora", () => {
    const had = { ...open, ...strong } as Save, t = performance.now();
    for (const endless of [1e6, 1e9, 1e12]) {
      const said = cleanSave({ ...had, endless, steep: true, best: curveAt(ENDLESS, endless) });
      if (said) expect(fitted(had, said, 60, NOW).endless ?? 0).toBeLessThan(1000);
    }
    expect(performance.now() - t).toBeLessThan(500);
  });
  it("onda da régua antiga com a marca da nova não vale: ela nunca passa da força do recorde", () => {
    const read = (s: Save) => parseSave(JSON.stringify(s)).endless;
    for (const w of [1, 40, 150, 300]) expect(read({ ...open, endless: w, steep: true, best: Math.max(1020, curveAt(ENDLESS, w)) })).toBe(w);
    expect(read({ ...open, endless: 300, steep: true, best: 1070 })).toBeLessThan(90);
    // número absurdo não faz o servidor contar um por um
    const t = performance.now(); expect(steepened(1e15)).toBeGreaterThan(1e6); expect(performance.now() - t).toBeLessThan(50);
    for (let c = 995; c < 1500; c++) { const w = endlessAt(c); expect(curveAt(ENDLESS, w)).toBeLessThanOrEqual(c); expect(curveAt(ENDLESS, w + 1)).toBeGreaterThan(c); }
  });
  it("time forte pode ganhar mais almas por minuto que o time do começo", () => {
    const far: Save = { ...newSave(), far: FINISHED, best: 1020 }, hour = hourly(1020) * 6;
    expect(unfair(far, { ...far, souls: hour }, 60, NOW)).toBeNull();
    expect(unfair(newSave(), { ...newSave(), souls: soulsMax(1) * 68 + 1 }, 60, NOW)).toBe("souls");
  });
});

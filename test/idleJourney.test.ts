import { describe, expect, it } from "vitest";
import { createSim, step, type HeroBuild } from "../src/lib/idle/engine";
import { unfair } from "../src/lib/idle/fair";
import { weekOf } from "../src/lib/idle/goals";
import { RESTART, TOP_LEVEL, levelOf, seedsFor, xpAt } from "../src/lib/idle/level";
import { HUNTS, PARK, PLACES, curveAt, scoreAt, scoreOf, spotLabel, spotOf, topCurve } from "../src/lib/idle/places";
import { SEEDS_MAX, canRestart, farPlace, huntOpen, newSave, parseSave, seedsNow, startOver, startPlace, trainedOf, type Save } from "../src/lib/idle/save";

const NOW = Date.UTC(2026, 11, 28, 15);
/** Time forte o bastante para atravessar o primeiro local inteiro. */
const giant: HeroBuild[] = ["Frontline", "Carry", "Suporte"].map((position, i) => ({
  id: String(i), name: String(i), position, stats: { MIR: 99, MAC: 99, SUP: 99, MOV: 99, POL: 99, CON: 99 }, level: 100, seeds: 50,
  gear: Object.fromEntries((["weapon", "head", "chest", "boots"] as const).map((k, j) => [k, { uid: i * 9 + j, def: `rats:${k}`, rarity: "eternus", wave: 900, lvl: 99 }])),
}));

describe("jornada: locais", () => {
  it("cada local começa mais fraco do que o anterior terminou e termina mais forte", () => {
    for (let i = 1; i < PARK; i++) {
      expect(curveAt(i, 1)).toBeLessThan(curveAt(i - 1, PLACES[i - 1].waves));
      expect(curveAt(i, PLACES[i].waves)).toBeGreaterThan(curveAt(i - 1, PLACES[i - 1].waves));
    }
    for (const i of [...PLACES.keys()]) for (let w = 2; w <= 100; w++) expect(curveAt(i, w)).toBeGreaterThanOrEqual(curveAt(i, w - 1));
  });
  it("a pontuação vai e volta entre número e lugar, e quem está mais longe sempre vale mais", () => {
    for (const [place, wave] of [[0, 1], [0, 200], [1, 1], [3, 130], [8, 300], [PARK, 1], [PARK, 900]]) expect(spotOf(scoreOf(place, wave))).toEqual({ place, wave });
    expect(spotLabel(scoreOf(3, 130))).toBe("4-130");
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
    expect(unfair(old, { ...old, far: 120 }, 10, NOW)).toBeNull();
  });
});

describe("jornada: recomeço", () => {
  const at = (level: number, more: Partial<Save> = {}): Save => ({ ...newSave(), souls: 500, cards: { a: { xp: xpAt(level), tree: [], builds: [[], []] } }, ...more });
  it("abre no 50, rende mais no 100 e nunca passa do teto", () => {
    expect(canRestart(at(RESTART.from - 1), "a")).toBe(false);
    expect(seedsFor(50)).toBe(1); expect(seedsFor(TOP_LEVEL)).toBe(5);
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
    expect(unfair(old, { ...startOver(old, "a"), seeds: 5 }, 5, NOW)).toBe("seeds");
    expect(unfair(at(20), startOver({ ...at(50) }, "a"), 5, NOW)).toBe("again");
  });
});

describe("jornada: chefão da semana", () => {
  const old: Save = { ...newSave(), far: scoreOf(PARK, 1), best: 900 }, week = weekOf(NOW);
  it("só abre com o último local", () => { expect(huntOpen(old)).toBe(true); expect(huntOpen({ ...old, far: scoreOf(PARK, 0) })).toBe(false); });
  it("tem cem ondas e o chefão na última", () => { for (const p of HUNTS) { expect(PLACES[p].waves).toBe(100); expect(PLACES[p].hunt).toBe(true); } });
  it("o estilhaço da vitória passa, e vitória sem tempo para as cem ondas não", () => {
    const won: Save = { ...old, shards: 1, hunt: { id: week, best: 100, won: true } };
    expect(unfair(old, won, 60, NOW)).toBeNull();
    expect(unfair(old, won, 1, NOW)).toBe("hunt");
    expect(unfair(old, { ...won, hunt: { ...won.hunt!, id: week + 1 } }, 60, NOW)).toBe("hunt");
  });
});

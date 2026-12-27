import { describe, expect, it } from "vitest";
import { cooldown, createSim, heroUnit, step, type HeroBuild, type Sim } from "../src/lib/idle/engine";
import { heroSheet } from "../src/lib/idle/sheet";
import { SPECIALS } from "../src/lib/idle/specials";

const stats = { MIR: 90, MAC: 84, SUP: 84, MOV: 88, POL: 86, CON: 84 };
const build = (o: Partial<HeroBuild> = {}): HeroBuild => ({ id: "a", name: "A", position: "Carry", stats, gear: {}, ...o });

/** Um herói sozinho contra um boneco de treino que não cai nem bate. Devolve o dano somado e o número de especiais. */
function train(b: HeroBuild, ticks: number, special: boolean) {
  const sim: Sim = createSim(5, [b]);
  while (sim.phase !== "fight") step(sim);
  const hero = sim.units.find((u) => u.side === "hero")!, foe = sim.units.find((u) => u.side === "enemy")!;
  sim.units = [hero, foe];
  Object.assign(foe, { hp: 5e8, maxHp: 1e9, x: hero.x + 40, home: hero.x + 40, atk: 0, speed: 0, dodge: 0, shield: 0, skill: "", ability: 1e9 });
  if (!special) hero.ability = 1e9;
  let damage = 0, casts = 0;
  for (let i = 0; i < ticks; i++) {
    step(sim);
    foe.stun = 1e9;
    for (const e of sim.events.splice(0)) { if (e.t === "damage" && e.to === foe.id) damage += e.n; if (e.t === "ability") casts++; }
  }
  return { damage, casts, sheet: heroSheet(hero, [hero]) };
}

describe("ficha do herói", () => {
  it.each(["Carry", "Flex", "OffCarry", "Suporte"])("o dano por segundo do ataque bate com o da luta: %s", (position) => {
    // números grandes, para o arredondamento de cada golpe não pesar
    const b = build({ position, level: 100, stats: { ...stats, MIR: 300 } }), { damage, sheet } = train(b, 20_000, false);
    expect(damage / 2000 / sheet.attack.dps).toBeGreaterThan(0.96);
    expect(damage / 2000 / sheet.attack.dps).toBeLessThan(1.04);
  });

  it("todo ponto de velocidade conta: Movimentação maior dá mais golpes", () => {
    const hits = [80, 82, 84, 86, 88, 90].map((MOV) => train(build({ level: 100, stats: { ...stats, MIR: 300, MOV } }), 6000, false).damage);
    for (let i = 1; i < hits.length; i++) expect(hits[i]).toBeGreaterThan(hits[i - 1]);
  });

  it("a recarga da ficha é o tempo entre um especial e outro", () => {
    const b = build({ hero: "Seven" }), { casts, sheet } = train(b, 6000, true);
    expect(sheet.special.cooldown).toBeCloseTo(cooldown(heroUnit(b)) / 10);
    expect(600 / casts / sheet.special.cooldown).toBeGreaterThan(0.95);
    expect(600 / casts / sheet.special.cooldown).toBeLessThan(1.05);
  });

  it("todo herói tem algo de principal na habilidade", () => {
    for (const hero of [...Object.keys(SPECIALS), ""]) for (const position of ["Carry", "Frontline", "Suporte"]) {
      const u = { ...heroUnit(build({ hero, position })), id: 1, x: 0, home: 0, row: 0 }, { all, one, heal, ward } = heroSheet(u, [u]).special;
      expect(Math.max(all ?? 0, one ?? 0, heal ?? 0, ward ?? 0), `${hero} ${position}`).toBeGreaterThan(1);
    }
  });
});

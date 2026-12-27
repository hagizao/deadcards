import type { Stats } from "../types";
import { BOSSES, activeSet, gearBonus, pick, rand, randInt, relicOf, rarityRank, rollBossLoot, rollItem, type BossKey, type Gear, type Item, type RelicKey, type Rng, type SetKey, depth } from "./items";
import { SPECIALS, SPECIAL_TICKS, type Form, type Special } from "./specials";

/**
 * Motor da luta do jogo idle (protótipo). Não sabe de tela nem de relógio: `step` avança um décimo de segundo.
 * Com a mesma semente, o mesmo time e a mesma onda inicial, a luta sai sempre igual.
 */

export const TICKS_PER_SECOND = 10;
/** Largura do campo; a tela converte para os pixels dela. */
export const FIELD = 320;

export type HeroBuild = { id: string; name: string; position: string; stats: Stats; gear: Gear; /** Herói do Deadlock da carta: decide o que o especial faz. */ hero?: string };
export type EnemyKind = "ghoul" | "bigGhoul" | "stagehand" | "shroom";
export const SCENES = ["sewer", "theater", "lot"] as const;
export type SceneKey = (typeof SCENES)[number];

export type Unit = {
  id: number; side: "hero" | "enemy"; kind: string; boss: boolean;
  x: number; home: number; row: number;
  hp: number; maxHp: number; shield: number; maxShield: number;
  atk: number; crit: number; dodge: number; every: number; cd: number;
  range: number; melee: boolean; splash: boolean; speed: number; taken: number;
  ability: number; stun: number; immortal: number; hidden: number; moving: boolean;
  dead: boolean;
  /** Só heróis. */
  slot: number; role: string; heal: number; pool: number; set: SetKey | null; relic: RelicKey | null; relicRank: number;
  hits: number; relicCd: number; used: boolean; stack: number;
  hero: string; /** Décimos atacando mais rápido. */ fury: number;
  /** Décimos batendo mais fraco. */
  weak: number;
  /** Pedra, sono, coelho ou proteção, e por quantos décimos. */
  form: Form | ""; formFor: number;
};

export type SimEvent =
  | { t: "attack"; from: number; to: number; melee: boolean; splash: boolean }
  | { t: "damage"; to: number; n: number; crit: boolean; side: "hero" | "enemy" }
  | { t: "heal" | "ward"; to: number; n: number }
  | { t: "ability"; id: number; /** Quem leva o golpe forte. */ to: number }
  | { t: "die" | "dodge" | "revive" | "immortal" | "eat" | "echo" | "vanish" | "beam"; id: number }
  | { t: "crows"; from: number; to: number }
  | { t: "piano" | "urn" | "omen" | "clear" | "wipe" | "enrage" }
  | { t: "boss"; boss: BossKey }
  | { t: "loot"; item: Omit<Item, "uid"> }
  | { t: "souls"; n: number; id: number };

export type Phase = "walk" | "fight" | "dead";
export type Sim = {
  rng: Rng; tick: number; wave: number; startWave: number; bossAt: number; beaten: number;
  phase: Phase; timer: number; fightTicks: number; units: Unit[]; events: SimEvent[]; nextId: number; urn: number; macro: number;
  /** Golpes de um especial que ainda vão chegar. */
  due?: { at: number; from: number; to: number; mult: number }[];
  /** Última onda vencida cujo chefão caiu: a próxima tentativa começa depois dela. */
};

export const BOSS_GAP = [5, 10] as const;
const WALK_TICKS = 24;
const ROLE_ORDER = ["Frontline", "Flex", "OffCarry", "Carry", "Suporte"];
const HOMES = [104, 86, 34];
const URN_SIZE = 8;
/** Distância entre as levas de uma onda, em vagas de 20 px. */
const PACK_GAP = 13;
const ENRAGE_TICKS = 200 * TICKS_PER_SECOND;

type RoleMod = { hp: number; atk: number; every: number; range: number; melee?: boolean; splash?: boolean; taken?: number };
const ROLES: Record<string, RoleMod> = {
  Frontline: { hp: 1.9, atk: 0.75, every: 11, range: 26, melee: true, taken: 0.8 },
  Flex: { hp: 1.6, atk: 1.1, every: 8, range: 26, melee: true, taken: 0.8 },
  OffCarry: { hp: 1.2, atk: 0.85, every: 12, range: 230, splash: true },
  Carry: { hp: 0.9, atk: 1.25, every: 9, range: 240 },
  Suporte: { hp: 1, atk: 0.6, every: 11, range: 210 },
};
/** De quanto em quanto tempo sai o especial, em décimos. */
const cooldown = (h: { hero: string }) => SPECIALS[h.hero]?.every ?? SPECIAL_TICKS;
/** Preparo do especial: nesse tempo o herói não dá ataque comum e ninguém mais começa o seu. */
const CAST_TICKS = 13;
/** Depois do especial, o corpo termina o movimento antes de voltar a atacar. */
const REST_TICKS = 8;
/** Até onde quem luta de perto atira antes de chegar no inimigo. */
const SHOT_RANGE = 150;
const casting = (h: Unit) => h.ability < CAST_TICKS || h.ability > cooldown(h) - REST_TICKS;

const ENEMIES: Record<EnemyKind, { hp: number; atk: number; every: number; range: number; melee: boolean; speed: number; souls: number }> = {
  ghoul: { hp: 34, atk: 5, every: 11, range: 20, melee: true, speed: 3.4, souls: 1 },
  bigGhoul: { hp: 95, atk: 10, every: 15, range: 24, melee: true, speed: 2.2, souls: 2.5 },
  stagehand: { hp: 42, atk: 7, every: 16, range: 125, melee: false, speed: 2.4, souls: 1.4 },
  shroom: { hp: 78, atk: 6, every: 14, range: 95, melee: false, speed: 1.7, souls: 1.8 },
};
/** Quem aparece em cada cenário (o primeiro é o mais comum). */
const SCENE_ENEMIES: Record<SceneKey, EnemyKind[]> = {
  sewer: ["ghoul", "ghoul", "ghoul", "bigGhoul"],
  theater: ["stagehand", "stagehand", "ghoul", "bigGhoul"],
  lot: ["shroom", "shroom", "ghoul", "stagehand"],
};

// a dificuldade sobe devagar: um time sem nenhum item aguenta mais de uma hora
const hpAt = (wave: number) => 1.4 * Math.pow(1.05, depth(wave));
const atkAt = (wave: number) => 0.009 * Math.pow(1.4, depth(wave));
const soulsAt = (wave: number) => Math.pow(1.07, depth(wave));

export const sceneOf = (beaten: number): SceneKey => SCENES[beaten % SCENES.length];
export const bossOf = (beaten: number): BossKey => BOSSES[beaten % BOSSES.length];

const blank = { shield: 0, maxShield: 0, crit: 0, dodge: 0, taken: 1, ability: 0, stun: 0, immortal: 0, hidden: 0, moving: false, dead: false, splash: false, boss: false, slot: -1, role: "", heal: 0, pool: 0, set: null, relic: null, relicRank: 0, hits: 0, relicCd: 0, used: false, stack: 0, hero: "", fury: 0, weak: 0, form: "" as const, formFor: 0 };

export function heroUnit(b: HeroBuild): Omit<Unit, "id" | "home" | "x" | "row"> {
  const role = ROLES[b.position] ?? ROLES.Flex;
  const s = (k: keyof Stats) => Math.max(20, Number(b.stats[k]) || 0) / 80;
  const gear = gearBonus(b.gear);
  const maxHp = Math.round((75 * s("CON") + gear.hp) * role.hp);
  const relic = relicOf(b.gear.relic);
  return {
    ...blank, side: "hero", kind: "hero", role: b.position, hero: b.hero ?? "",
    hp: maxHp, maxHp, atk: (7 * s("MIR") + gear.atk) * role.atk,
    crit: 0.06 * s("MIR") + gear.crit,
    dodge: Math.min(0.45, 0.05 * s("MOV") + gear.dodge + (relic === "crowFeather" ? 0.08 : 0)),
    every: role.every / (0.6 + 0.4 * s("MOV") + gear.haste), cd: 4, range: role.range, melee: !!role.melee, splash: !!role.splash,
    taken: role.taken ?? 1, speed: 4, ability: SPECIAL_TICKS / 2,
    heal: 0.5 + 0.5 * s("SUP"), pool: s("POL"), set: activeSet(b.gear), relic, relicRank: b.gear.relic ? rarityRank(b.gear.relic.rarity) : 0,
  };
}

/** Número único de força do herói, para comparar equipamento na tela. */
export function heroPower(b: HeroBuild): number {
  const u = heroUnit(b);
  const dps = (u.atk / u.every) * 10 * (1 + u.crit);
  return Math.round(Math.sqrt(dps * (u.maxHp / u.taken)) * (u.set ? 1.15 : 1) * (u.relic ? 1.08 : 1));
}

export function createSim(seed: number, team: HeroBuild[], start: { wave: number; beaten: number } = { wave: 0, beaten: 0 }): Sim {
  const sim: Sim = {
    rng: { s: seed | 0 }, tick: 0, wave: start.wave, startWave: start.wave + 1, bossAt: 0, beaten: start.beaten, phase: "walk", timer: WALK_TICKS, fightTicks: 0,
    units: [], events: [], nextId: 1, urn: 0, macro: 0,
  };
  sim.bossAt = sim.wave + randInt(sim.rng, ...BOSS_GAP);
  // quem segura a frente fica na frente; a vaga da pessoa (slot) não muda
  const order = team.map((b, slot) => ({ b, slot })).sort((a, z) => ROLE_ORDER.indexOf(a.b.position) - ROLE_ORDER.indexOf(z.b.position));
  order.forEach(({ b, slot }, i) => {
    // os especiais saem em sequência, não todos no mesmo instante: cada um tem a sua vez de aparecer
    sim.units.push({ ...heroUnit(b), ability: SPECIAL_TICKS / 2 + i * 20, id: sim.nextId++, slot, x: HOMES[i] ?? 42, home: HOMES[i] ?? 42, row: [1, 2, 0][i] ?? 0 });
  });
  sim.macro = team.reduce((a, b) => a + (Number(b.stats.MAC) || 0), 0) / Math.max(1, team.length) / 80;
  return sim;
}

const heroes = (sim: Sim) => sim.units.filter((u) => u.side === "hero" && !u.dead);
const enemies = (sim: Sim) => sim.units.filter((u) => u.side === "enemy" && !u.dead);

function spawnWave(sim: Sim) {
  sim.units = sim.units.filter((u) => u.side === "hero");
  const w = sim.wave;
  const add = (kind: string, base: { hp: number; atk: number; every: number; range: number; melee: boolean; speed: number }, i: number, boss = false) => {
    const maxHp = Math.round(base.hp * hpAt(w));
    sim.units.push({
      ...blank, side: "enemy", kind, boss, id: sim.nextId++, x: FIELD + 14 + i * 20, home: 0, row: boss ? 1 : (i * 2 + w) % 3,
      hp: maxHp, maxHp, atk: base.atk * atkAt(w), every: base.every, cd: randInt(sim.rng, 2, 8), range: base.range, melee: base.melee, speed: base.speed,
    });
  };
  if (w === sim.bossAt) {
    const boss = bossOf(sim.beaten);
    if (boss === "midboss") {
      add(boss, { hp: 430, atk: 8, every: 17, range: 135, melee: false, speed: 1.8 }, 0, true);
      const u = sim.units[sim.units.length - 1];
      u.maxShield = u.shield = Math.round(u.maxHp * 0.12);
    } else add(boss, { hp: 430, atk: 7, every: 11, range: 120, melee: false, speed: 2.2 }, 0, true);
    sim.units[sim.units.length - 1].ability = 50;
    sim.events.push({ t: "boss", boss });
    return;
  }
  // cada onda chega em três levas
  const pool = SCENE_ENEMIES[sceneOf(sim.beaten)];
  for (let pack = 0; pack < 3; pack++) {
    const count = 3 + Math.floor(rand(sim.rng) * 2);
    for (let i = 0; i < count; i++) { const kind = pick(sim.rng, pool); add(kind, ENEMIES[kind], i + pack * PACK_GAP); }
  }
}

function heal(sim: Sim, u: Unit, n: number) {
  const before = u.hp;
  u.hp = Math.min(u.maxHp, u.hp + n);
  if (u.hp - before >= 1) sim.events.push({ t: "heal", to: u.id, n: Math.round(u.hp - before) });
}

function kill(sim: Sim, u: Unit) {
  u.dead = true;
  u.hp = 0;
  sim.events.push({ t: "die", id: u.id });
  if (u.side === "hero") {
    // Rejuvenator: a relíquia volta com o primeiro que cair, inclusive quem a carrega
    const owner = sim.units.find((h) => h.relic === "rejuvenator" && !h.used);
    if (owner) {
      owner.used = true;
      u.dead = false;
      u.hp = Math.round(u.maxHp * (0.35 + 0.08 * owner.relicRank));
      u.immortal = 10;
      sim.events.push({ t: "revive", id: u.id });
    }
    return;
  }
  const base = u.boss ? 14 : ENEMIES[u.kind as EnemyKind].souls;
  sim.events.push({ t: "souls", n: Math.max(1, Math.round(base * 2 * soulsAt(sim.wave) * (0.7 + 0.3 * sim.macro))), id: u.id });
  const witch = heroes(sim).find((h) => h.set === "coven");
  if (witch && ++sim.urn >= URN_SIZE) {
    sim.urn = 0;
    sim.events.push({ t: "urn" });
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * 0.22 * (0.7 + 0.3 * witch.pool));
  }
}

function hurt(sim: Sim, u: Unit, raw: number, crit = false) {
  if (u.dead || u.hidden > 0) return;
  let n = raw * u.taken;
  if (u.side === "hero") {
    // Ratos de Túnel: quem veste o conjunto segura parte do golpe dos outros
    const guard = heroes(sim).find((h) => h !== u && h.set === "rats");
    if (guard) {
      const share = n * 0.25;
      n -= share;
      lose(sim, guard, share * (1.1 - 0.4 * guard.pool), false);
    }
  }
  lose(sim, u, n, crit);
}

function lose(sim: Sim, u: Unit, n: number, crit: boolean) {
  if (u.dead) return;
  const shielded = Math.min(u.shield, n);
  u.shield -= shielded;
  sim.events.push({ t: "damage", to: u.id, n: Math.max(1, Math.round(n)), crit, side: u.side });
  if (u.immortal > 0) return;
  u.hp -= n - shielded;
  if (u.hp > 0) return;
  if (u.relic === "cheatDeath" && !u.used) {
    u.used = true;
    u.hp = 1;
    u.immortal = 40 + 4 * u.relicRank;
    sim.events.push({ t: "immortal", id: u.id });
    return;
  }
  kill(sim, u);
}

/** Força do golpe com os bônus que mudam durante a tentativa. */
const power = (u: Unit) => u.atk * (1 + u.stack * (u.relic === "sacrifice" ? 0.04 + 0.01 * u.relicRank : u.relic === "goose" ? 0.02 + 0.006 * u.relicRank : 0));

function strike(sim: Sim, u: Unit, target: Unit, mult = 1, close = u.melee) {
  let dmg = power(u) * mult * (0.9 + rand(sim.rng) * 0.2);
  let crit = rand(sim.rng) < u.crit;
  // Sociedade Baxter: todo 6º ataque acerta o olho
  if (u.set === "baxter" && ++u.hits % 6 === 0) { crit = true; dmg *= 1.15 + 0.35 * u.pool; }
  if (crit) dmg *= 1.8;
  if (u.relic === "luckyShot" && rand(sim.rng) < 0.2 + 0.03 * u.relicRank) { dmg *= 2; crit = true; }
  sim.events.push({ t: "attack", from: u.id, to: target.id, melee: close, splash: u.splash });
  if (target.side === "hero" && rand(sim.rng) < target.dodge) {
    sim.events.push({ t: "dodge", id: target.id });
    if (target.relic === "crowFeather") {
      for (const e of enemies(sim).slice(0, 3)) {
        sim.events.push({ t: "crows", from: target.id, to: e.id });
        hurt(sim, e, power(target) * (1 + 0.2 * target.relicRank));
      }
    }
    return;
  }
  hurt(sim, target, dmg, crit);
  if (u.splash) for (const e of enemies(sim)) if (e !== target && Math.abs(e.x - target.x) < 34) hurt(sim, e, dmg * 0.45);
}

/** Cura de um especial: não depende de a carta estar numa vaga de dano ou de suporte, mas quem é suporte cura um pouco mais. */
const mend = (u: Unit, h: Unit) => (power(u) / (ROLES[u.role] ?? ROLES.Flex).atk) * 2.7 * u.heal * (u.role === "Suporte" ? 1 : 0.7) + h.maxHp * 0.05;
/** Quanto a função da carta muda a força do especial. É menos que no ataque comum: o golpe é do herói, não da vaga. */
const EDGE: Record<string, number> = { Carry: 1.15, OffCarry: 1, Flex: 1, Frontline: 0.9, Suporte: 0.85 };
const edge = (u: Unit) => (EDGE[u.role] ?? 1) / (ROLES[u.role] ?? ROLES.Flex).atk;
/** Chefão sente o controle em um alvo só por no máximo 1 segundo, e o controle em grupo por menos ainda. */
const BOSS_STUN = { one: 10, all: 4 };
/** Quanto tempo a proteção dura sem ser quebrada. */
const WARD_TICKS = 50;
const shape = (u: Unit, form: Form | undefined, ticks: number) => { if (form && !u.dead) { u.form = form; u.formFor = ticks; } };

function ability(sim: Sim, u: Unit, foes: Unit[]) {
  const own = SPECIALS[u.hero], reach = u.melee && !own?.wide ? foes.filter((e) => Math.abs(e.x - u.x) < 60) : foes;
  // o mesmo alvo que a tela mostra: na frente para quem luta de perto, o de mais vida para os outros
  const main = [...foes].sort((a, b) => (u.melee ? a.x - b.x : b.hp - a.hp))[0];
  sim.events.push({ t: "ability", id: u.id, to: main.id });
  if (own) return heroSpecial(sim, u, own, reach, main);
  if (u.role === "Suporte") {
    for (const h of heroes(sim)) heal(sim, h, mend(u, h));
    return;
  }
  if (u.role === "Frontline") {
    for (const e of reach) { hurt(sim, e, power(u) * 1.4); e.stun = Math.max(e.stun, e.boss ? 4 : 12); }
    return;
  }
  if (u.role === "OffCarry") for (const e of foes) hurt(sim, e, power(u) * 1.7);
  else strike(sim, u, main, u.role === "Flex" ? 3 : 4);
}

/** Especial que só cura espera alguém se ferir, em vez de sair à toa. */
function saving(sim: Sim, u: Unit) {
  const s = SPECIALS[u.hero], only = s ? s.heal && !s.all && !s.ward && !s.fury : u.role === "Suporte";
  return !!only && heroes(sim).every((h) => h.hp > h.maxHp * 0.985);
}

function heroSpecial(sim: Sim, u: Unit, s: Special, reach: Unit[], main: Unit) {
  const pals = heroes(sim);
  if (s.heal) for (const h of pals) heal(sim, h, mend(u, h) * s.heal);
  if (s.fury) for (const h of pals) h.fury = s.fury;
  if (s.ward) {
    const kept = s.form === "cube" ? [pals.reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a))] : pals;
    for (const h of kept) {
      h.maxShield = Math.round(mend(u, h) * s.ward);
      h.shield = Math.max(h.shield, h.maxShield);
      shape(h, s.form, WARD_TICKS);
      sim.events.push({ t: "ward", to: h.id, n: h.maxShield });
    }
  }
  if (s.drink) heal(sim, u, mend(u, u) * s.drink);
  const force = edge(u), end = (e: Unit) => (s.finish && e.hp < e.maxHp * 0.35 ? s.finish : 1);
  if (s.all) for (const e of reach) hurt(sim, e, power(u) * force * s.all * end(e));
  if (s.one) {
    if (!main.dead) strike(sim, u, main, s.one * force * end(main));
    for (let i = 1; i < (s.times ?? 1); i++) (sim.due ??= []).push({ at: sim.tick + i * (s.gap ?? 3), from: u.id, to: main.id, mult: s.one * force });
  }
  if (!s.stun && !s.weak) return;
  for (const e of s.one ? [main] : reach) {
    if (e.dead) continue;
    const ticks = s.stun ? (e.boss ? Math.min(s.stun, s.one ? BOSS_STUN.one : BOSS_STUN.all) : s.stun) : 0;
    if (ticks) e.stun = Math.max(e.stun, ticks);
    if (s.weak) e.weak = s.weak;
    shape(e, s.form, ticks || s.weak || 0);
  }
}

/** Golpes do especial que chegam um depois do outro; se o alvo já caiu, vão para o próximo. */
function landDue(sim: Sim) {
  if (!sim.due?.length) return;
  const now = sim.due.filter((d) => d.at <= sim.tick);
  sim.due = sim.due.filter((d) => d.at > sim.tick);
  for (const d of now) {
    const u = heroes(sim).find((h) => h.id === d.from), left = enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4);
    const to = left.find((e) => e.id === d.to) ?? left.sort((a, b) => a.x - b.x)[0];
    if (u && to) strike(sim, u, to, d.mult);
  }
}

function heroTurn(sim: Sim, u: Unit) {
  const foes = enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4);
  // corpo a corpo vai até o inimigo e volta para o lugar
  const near = foes.reduce<Unit | null>((a, e) => (!a || e.x < a.x ? e : a), null);
  // antes de chegar, quem luta de perto para e dá um tiro de longe
  const gap = near ? near.x - u.x : 0, aiming = u.melee && gap > u.range + 26 && gap <= SHOT_RANGE;
  // com o especial começado ele não para para mirar: vai até o inimigo, senão nunca solta e segura a vez dos outros
  const goal = aiming && u.cd <= 4 && u.ability >= CAST_TICKS ? u.x : u.melee && near ? Math.max(u.home, Math.min(266, near.x - u.range + 4)) : u.home;
  const dx = Math.max(-u.speed, Math.min(u.speed, goal - u.x));
  u.x += dx;
  u.moving = Math.abs(dx) > 0.5;
  if (!near) return;

  if (u.relic === "piano" && --u.relicCd <= 0) {
    u.relicCd = 150 - 10 * u.relicRank;
    sim.events.push({ t: "piano" });
    for (const e of foes) { hurt(sim, e, power(u) * 1.2); e.stun = Math.max(e.stun, e.boss ? 8 : 18); }
  }
  const alive = foes.filter((e) => !e.dead);
  if (!alive.length) return;
  // um especial de cada vez: espera o dos outros acabar e, no corpo a corpo, o inimigo chegar perto
  if (u.ability !== CAST_TICKS || ((!u.melee || gap < 90) && !saving(sim, u) && !heroes(sim).some((h) => h !== u && casting(h)))) u.ability--;
  if (u.ability <= 0 && (!u.melee || gap < 60)) {
    u.ability = cooldown(u);
    u.cd = Math.max(u.cd, REST_TICKS);
    ability(sim, u, alive);
    if (u.relic === "echoShard" && ++u.stack % 2 === 0) { sim.events.push({ t: "echo", id: u.id }); const left = alive.filter((e) => !e.dead); if (left.length) ability(sim, u, left); }
  }
  if (u.fury > 0) u.cd -= 0.4;
  if (--u.cd > 0 || u.ability < CAST_TICKS) return;
  const target = alive.filter((e) => !e.dead && e.x - u.x <= (aiming ? SHOT_RANGE : u.range)).sort((a, b) => a.x - b.x)[0];
  if (!target) return;
  u.cd = Math.max(u.cd, 0) + u.every;
  strike(sim, u, target, aiming ? 0.6 : 1, u.melee && !aiming);
}

function enemyTurn(sim: Sim, u: Unit, rage: number) {
  if (u.weak > 0) rage *= 0.4;
  const alive = heroes(sim);
  if (!alive.length) return;
  const front = alive.reduce((a, h) => (h.x > a.x ? h : a));
  if (u.hidden > 0) {
    // o Troubadour volta do bando de corvos atacando todo mundo
    if (--u.hidden === 0) for (const h of alive) { sim.events.push({ t: "crows", from: u.id, to: h.id }); hurt(sim, h, u.atk * 0.9 * rage); }
    return;
  }
  const dist = u.x - front.x;
  u.moving = dist > u.range || u.x > FIELD - 30;
  if (u.moving) u.x -= Math.min(u.speed, Math.max(u.speed * 0.3, dist - u.range + 1));
  if (u.boss && u.x < FIELD - 10) {
    if (u.kind === "midboss") u.shield = Math.min(u.maxShield, u.shield + u.maxShield * 0.006);
    if (--u.ability <= 0) {
      if (u.kind === "midboss") {
        u.ability = 65;
        sim.events.push({ t: "beam", id: u.id });
        hurt(sim, front, u.atk * 2.6 * rage);
      } else {
        u.ability = 85;
        u.hidden = 16;
        sim.events.push({ t: "vanish", id: u.id });
        return;
      }
    }
  }
  if (--u.cd > 0 || dist > u.range + 4) return;
  u.cd += u.every;
  // de longe, às vezes mira em quem está atrás
  const target = !u.melee && rand(sim.rng) < 0.35 ? pick(sim.rng, alive) : front;
  strike(sim, u, target, rage);
}

/** Avança um décimo de segundo. */
export function step(sim: Sim): void {
  if (sim.phase === "dead") return;
  sim.tick++;
  if (sim.phase === "walk") {
    for (const h of heroes(sim)) { h.x += Math.max(-4, Math.min(4, h.home - h.x)); h.moving = true; }
    if (--sim.timer > 0) return;
    sim.wave++;
    sim.phase = "fight";
    sim.fightTicks = 0;
    spawnWave(sim);
    for (const h of heroes(sim)) {
      if (h.relic === "goose") h.stack = Math.min(40, h.stack + 1);
      const prey = h.relic === "sacrifice" ? enemies(sim).filter((e) => !e.boss).sort((a, b) => a.maxHp - b.maxHp)[0] : undefined;
      if (prey) { h.stack = Math.min(20, h.stack + 1); sim.events.push({ t: "eat", id: prey.id }); kill(sim, prey); }
    }
    return;
  }

  sim.fightTicks++;
  if (sim.fightTicks === ENRAGE_TICKS) sim.events.push({ t: "enrage" });
  const rage = sim.fightTicks < ENRAGE_TICKS ? 1 : 1 + (sim.fightTicks - ENRAGE_TICKS) / 60;
  landDue(sim);
  for (const u of sim.units) {
    if (u.dead) continue;
    if (u.weak > 0) u.weak--;
    if (u.fury > 0) u.fury--;
    if (u.formFor > 0 && (--u.formFor === 0 || (u.side === "hero" && u.shield <= 0))) { if (u.side === "hero") u.shield = 0; u.form = ""; u.formFor = 0; }
    if (u.immortal > 0) u.immortal--;
    if (u.stun > 0) { u.stun--; u.moving = false; continue; }
    if (u.side === "hero") heroTurn(sim, u);
    else enemyTurn(sim, u, rage);
  }

  if (!heroes(sim).length) {
    sim.phase = "dead";
    sim.events.push({ t: "wipe" });
    return;
  }
  if (enemies(sim).length) return;
  // quem estava preparando o especial recomeça o preparo na próxima onda
  for (const h of heroes(sim)) if (h.ability < CAST_TICKS) h.ability = CAST_TICKS;
  sim.due = [];
  sim.events.push({ t: "clear" });
  if (sim.wave === sim.bossAt) {
    for (const item of rollBossLoot(sim.rng, bossOf(sim.beaten), sim.wave)) sim.events.push({ t: "loot", item });
    sim.beaten++;
    sim.bossAt = sim.wave + randInt(sim.rng, ...BOSS_GAP);
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * 0.5);
  } else {
    // a primeira onda vencida sempre solta algo: nenhuma tentativa termina de mãos vazias
    if (rand(sim.rng) < 0.18 || sim.wave === sim.startWave) sim.events.push({ t: "loot", item: rollItem(sim.rng, sim.wave) });
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * 0.4);
  }
  // o sinal vem na onda anterior ao chefão, sem dizer o número
  if (sim.wave + 1 === sim.bossAt) sim.events.push({ t: "omen" });
  sim.phase = "walk";
  sim.timer = WALK_TICKS;
}

export const omenNow = (sim: Sim) => sim.phase !== "dead" && ((sim.phase === "walk" && sim.wave + 1 === sim.bossAt) || (sim.phase === "fight" && sim.wave === sim.bossAt));

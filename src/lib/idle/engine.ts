import type { Stats } from "../types";
import { BOSSES, activeSet, gearBonus, pick, rand, randInt, relicOf, rarityRank, rollBossLoot, rollItem, type BossKey, type Gear, type Item, type RelicKey, type Rng, type SetKey, depth } from "./items";
import { BOSS_PLAN, FAMILIES, RARES, SCENES, TIERS, camp, isRare, type Family, type FamilyKey, type FoeSkill, type Hunt, type SceneKey, type Tier, type RareKey } from "./foes";
import { SPECIALS, SPECIAL_TICKS, type Form, type Special } from "./specials";

/**
 * Motor da luta do jogo idle (protótipo). Não sabe de tela nem de relógio: `step` avança um décimo de segundo.
 * Com a mesma semente, o mesmo time e a mesma onda inicial, a luta sai sempre igual.
 */

export const TICKS_PER_SECOND = 10;
/** Largura do campo; a tela converte para os pixels dela. */
export const FIELD = 320;

export type HeroBuild = { id: string; name: string; position: string; stats: Stats; gear: Gear; /** Herói do Deadlock da carta: decide o que o especial faz. */ hero?: string };
export { SCENES, type SceneKey } from "./foes";

export type Unit = {
  id: number; side: "hero" | "enemy"; kind: string; boss: boolean;
  x: number; home: number; row: number;
  hp: number; maxHp: number; shield: number; maxShield: number;
  atk: number; crit: number; dodge: number; every: number; cd: number;
  range: number; melee: boolean; splash: boolean; speed: number; taken: number;
  ability: number; stun: number; immortal: number; hidden: number; moving: boolean;
  dead: boolean;
  /** Só heróis. */
  slot: number; role: string; pool: number; set: SetKey | null; relic: RelicKey | null; relicRank: number;
  hits: number; relicCd: number; used: boolean; stack: number;
  hero: string; /** Décimos atacando mais rápido. */ fury: number;
  /** Décimos batendo mais fraco. */
  weak: number;
  /** Pedra, sono, coelho ou proteção, e por quantos décimos. */
  form: Form | ""; formFor: number;
  /** Só heróis: força do especial, da cura e pressa do especial, que vêm dos atributos da carta. */
  magic: number; care: number; tempo: number;
  /** Quem está na mira: o herói fica no mesmo alvo até ele cair ou surgir algo mais urgente. */
  aim: number;
  /** Décimos com a cura pela metade. */
  sore: number;
  /** Só inimigos. */
  tier: Tier; hunt: Hunt; /** Golpe da família ou do chefão. */ skill: FoeSkill | "";
  /** Golpe sendo preparado: quanto falta e quanto dura o preparo. */
  cast: FoeSkill | ""; charge: number; chargeMax: number;
  /** Chefão: em que parte da luta está e por quantos décimos ficou exposto, sem escudo. */
  stage: number; open: number;
};

export type SimEvent =
  | { t: "attack"; from: number; to: number; melee: boolean; splash: boolean }
  | { t: "damage"; to: number; n: number; crit: boolean; side: "hero" | "enemy" }
  | { t: "heal" | "ward"; to: number; n: number }
  | { t: "ability"; id: number; /** Quem leva o golpe forte. */ to: number }
  | { t: "die" | "dodge" | "revive" | "immortal" | "eat" | "echo" | "vanish"; id: number }
  /** Inimigo: começa a preparar, solta, é interrompido, explode ao morrer, levanta de novo, perde o escudo e muda de fase. */
  | { t: "windup" | "skill"; id: number; skill: FoeSkill; to: number[] }
  | { t: "interrupt" | "burst" | "rise" | "exposed" | "stage"; id: number }
  | { t: "rare"; id: number; kind: RareKey }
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
  /** Golpes de inimigo que ainda vão cair: poça, raio e foguetes. */
  burn?: { at: number; to: number; n: number }[];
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

/** Atributo que a vaga mais cobra: nela, ele pesa mais. A formação vai mexer aqui. */
export const FAVOR: Record<string, keyof Stats> = { Frontline: "CON", Flex: "MOV", OffCarry: "POL", Carry: "MIR", Suporte: "SUP" };
/** Nota da carta mediana: nela, o atributo vale 1. */
const MEDIAN = 84;

type RoleMod = { hp: number; atk: number; every: number; range: number; melee?: boolean; splash?: boolean; taken?: number };
const ROLES: Record<string, RoleMod> = {
  Frontline: { hp: 1.9, atk: 0.75, every: 11, range: 26, melee: true, taken: 0.8 },
  Flex: { hp: 1.6, atk: 1.1, every: 8, range: 26, melee: true, taken: 0.8 },
  OffCarry: { hp: 1.2, atk: 0.85, every: 12, range: 230, splash: true },
  Carry: { hp: 0.9, atk: 1.25, every: 9, range: 240 },
  Suporte: { hp: 1, atk: 0.6, every: 11, range: 210 },
};
/** De quanto em quanto tempo sai o especial, em décimos. */
const cooldown = (h: { hero: string; tempo?: number }) => Math.round((SPECIALS[h.hero]?.every ?? SPECIAL_TICKS) / (h.tempo || 1));
/** Preparo do especial: nesse tempo o herói não dá ataque comum e ninguém mais começa o seu. */
const CAST_TICKS = 13;
/** Depois do especial, o corpo termina o movimento antes de voltar a atacar. */
const REST_TICKS = 8;
/** Até onde quem luta de perto atira antes de chegar no inimigo. */
const SHOT_RANGE = 150;
const casting = (h: Unit) => h.ability < CAST_TICKS || h.ability > cooldown(h) - REST_TICKS;

// a dificuldade sobe devagar: um time sem nenhum item aguenta mais de uma hora
const hpAt = (wave: number) => 1.25 * Math.pow(1.05, depth(wave));
const atkAt = (wave: number) => 0.009 * Math.pow(1.4, depth(wave));
const soulsAt = (wave: number) => Math.pow(1.07, depth(wave));

export const sceneOf = (beaten: number): SceneKey => SCENES[beaten % SCENES.length];
export const bossOf = (beaten: number): BossKey => BOSSES[beaten % BOSSES.length];

const blank = { shield: 0, maxShield: 0, crit: 0, dodge: 0, taken: 1, ability: 0, stun: 0, immortal: 0, hidden: 0, moving: false, dead: false, splash: false, boss: false, slot: -1, role: "", pool: 0, set: null, relic: null, relicRank: 0, hits: 0, relicCd: 0, used: false, stack: 0, hero: "", fury: 0, weak: 0, form: "" as const, formFor: 0, magic: 0, care: 0, tempo: 1, aim: 0, sore: 0, tier: 1 as Tier, hunt: "front" as Hunt, skill: "" as const, cast: "" as const, charge: 0, chargeMax: 0, stage: 0, open: 0 };

/**
 * O que cada atributo da carta faz na luta (não é o OVR que conta):
 * Consistência é a vida, Mira o dano e o crítico do ataque comum, Movimentação o ritmo e a esquiva,
 * Pool de heróis a força do especial, Macro a volta mais cedo do especial e as almas, Suporte a cura e o escudo.
 */
export function heroUnit(b: HeroBuild): Omit<Unit, "id" | "home" | "x" | "row"> {
  const role = ROLES[b.position] ?? ROLES.Flex;
  // o expoente separa as cartas: 95 e 75 no mesmo atributo jogam bem diferente, ainda mais na vaga que o cobra
  const s = (k: keyof Stats, e: number) => Math.pow(Math.max(20, Number(b.stats[k]) || 0) / MEDIAN, e + (FAVOR[b.position] === k ? 1 : 0));
  const gear = gearBonus(b.gear);
  const maxHp = Math.round((79 * s("CON", 2) + gear.hp) * role.hp);
  const relic = relicOf(b.gear.relic);
  return {
    ...blank, side: "hero", kind: "hero", role: b.position, hero: b.hero ?? "",
    hp: maxHp, maxHp, atk: (7.3 * s("MIR", 1.6) + gear.atk) * role.atk,
    magic: 7.3 * s("POL", 1.8) + gear.atk, care: 7.3 * s("SUP", 1.8) + gear.atk, tempo: s("MAC", 0.8),
    crit: 0.06 * s("MIR", 2) + gear.crit,
    dodge: Math.min(0.45, 0.05 * s("MOV", 3) + gear.dodge + (relic === "crowFeather" ? 0.08 : 0)),
    every: role.every / (0.4 + 0.6 * s("MOV", 1.4) + gear.haste), cd: 4, range: role.range, melee: !!role.melee, splash: !!role.splash,
    taken: role.taken ?? 1, speed: 4, ability: SPECIAL_TICKS / 2,
    pool: s("POL", 1), set: activeSet(b.gear), relic, relicRank: b.gear.relic ? rarityRank(b.gear.relic.rarity) : 0,
  };
}

/** Número único de força do herói, para comparar equipamento e carta na tela. */
export function heroPower(b: HeroBuild): number {
  const u = heroUnit(b), care = u.role === "Suporte" ? 0.5 : 0.1;
  const dps = (u.atk / u.every) * 10 * (1 + u.crit) * 0.7 + (u.magic * (1 - care) + u.care * care) * u.tempo * 0.35;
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
  sim.macro = team.reduce((a, b) => a + (Number(b.stats.MAC) || 0), 0) / Math.max(1, team.length) / MEDIAN;
  return sim;
}

const heroes = (sim: Sim) => sim.units.filter((u) => u.side === "hero" && !u.dead);
const enemies = (sim: Sim) => sim.units.filter((u) => u.side === "enemy" && !u.dead);

type FoeBase = { hp: number; atk: number; every: number; range: number; melee?: boolean; speed: number; hunt: Hunt; skill?: FoeSkill };
function addFoe(sim: Sim, kind: string, base: FoeBase, tier: Tier, i: number, boss = false): Unit {
  const maxHp = Math.round(base.hp * hpAt(sim.wave));
  const u: Unit = {
    ...blank, side: "enemy", kind, boss, tier, id: sim.nextId++, x: FIELD + 14 + i * 20, home: 0, row: boss ? 1 : (Math.round(i) * 2 + sim.wave) % 3,
    hp: maxHp, maxHp, atk: base.atk * atkAt(sim.wave), every: base.every, cd: randInt(sim.rng, 2, 8), range: base.range, melee: !!base.melee, speed: base.speed,
    // o tier I não tem golpe próprio
    hunt: base.hunt, skill: tier > 1 || boss ? base.skill ?? "" : "", ability: boss ? 40 : randInt(sim.rng, 25, 70),
  };
  sim.units.push(u);
  return u;
}
function addHaunt(sim: Sim, kind: FamilyKey, tier: Tier, i: number) {
  const f: Family = FAMILIES[kind], t = TIERS[tier];
  return addFoe(sim, kind, { ...f, ...(tier > 1 && f.second), hp: f.hp * t.hp, atk: f.atk * t.atk, speed: f.speed * t.speed }, tier, i);
}

function spawnWave(sim: Sim) {
  sim.units = sim.units.filter((u) => u.side === "hero");
  sim.burn = [];
  if (sim.wave === sim.bossAt) {
    const boss = bossOf(sim.beaten);
    const u = addFoe(sim, boss, boss === "midboss" ? { hp: 520, atk: 8, every: 17, range: 135, speed: 1.8, hunt: "front" } : { hp: 480, atk: 7, every: 11, range: 122, speed: 2.2, hunt: "any" }, 3, 0, true);
    if (boss === "midboss") u.maxShield = u.shield = Math.round(u.maxHp * 0.1);
    sim.events.push({ t: "boss", boss });
    return;
  }
  // cada onda são três acampamentos, um atrás do outro
  const scene = sceneOf(sim.beaten);
  for (let pack = 0; pack < 3; pack++) camp(sim.rng, scene, sim.wave).forEach((c, i) => addHaunt(sim, c.kind, c.tier, i * 1.3 + pack * PACK_GAP));
  for (const kind of ["werewolf", "zombie"] as const) {
    const r = RARES[kind];
    if (sim.wave < r.from || rand(sim.rng) >= r.chance) continue;
    const u = addFoe(sim, kind, { ...r, hp: r.hp * TIERS[2].hp, atk: r.atk * TIERS[2].atk }, 2, PACK_GAP);
    sim.events.push({ t: "rare", id: u.id, kind });
    break;
  }
}

function heal(sim: Sim, u: Unit, n: number) {
  const before = u.hp;
  u.hp = Math.min(u.maxHp, u.hp + n * (u.sore > 0 ? 0.5 : 1));
  if (u.hp - before >= 1) sim.events.push({ t: "heal", to: u.id, n: Math.round(u.hp - before) });
}

function kill(sim: Sim, u: Unit) {
  // o zumbi cai e levanta uma vez
  if (u.kind === "zombie" && !u.used) {
    u.used = true;
    u.hp = Math.round(u.maxHp * 0.45);
    u.stun = 14;
    sim.events.push({ t: "rise", id: u.id });
    return;
  }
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
  const base = u.boss ? 14 : isRare(u.kind) ? RARES[u.kind].souls : TIERS[u.tier].souls;
  // Specimen II estoura ao morrer, e o raro sempre deixa um item
  if (u.kind === "specimen" && u.tier === 2) {
    sim.events.push({ t: "burst", id: u.id });
    for (const h of heroes(sim)) if (Math.abs(h.x - u.x) < 44) (sim.burn ??= []).push({ at: sim.tick + 2, to: h.id, n: u.atk * 0.9 });
  }
  if (isRare(u.kind)) sim.events.push({ t: "loot", item: rollItem(sim.rng, sim.wave) });
  // sem o chefão, os ajudantes somem
  if (u.boss) for (const e of enemies(sim)) kill(sim, e);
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
  let n = raw * u.taken * (u.open > 0 ? 1.35 : 1);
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
  // quebrar o escudo do chefão deixa ele exposto: leva mais dano até o escudo voltar inteiro
  if (u.boss && shielded > 0 && u.shield <= 0) { u.open = OPEN_TICKS; stagger(sim, u); sim.events.push({ t: "exposed", id: u.id }); }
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

/** Bônus de relíquia que cresce na tentativa. */
const grown = (u: Unit) => power(u) / u.atk;
/** Cura de um especial: vem do Suporte da carta, e quem está na vaga de suporte cura mais. */
const mend = (u: Unit, h: Unit) => u.care * grown(u) * 2.7 * (u.role === "Suporte" ? 1 : 0.7) + h.maxHp * 0.05;
/** Força do especial: vem do Pool de heróis da carta, não da Mira. */
const spell = (u: Unit) => u.magic * grown(u) * (EDGE[u.role] ?? 1);
/** Quanto a função da carta muda a força do especial. É menos que no ataque comum: o golpe é do herói, não da vaga. */
const EDGE: Record<string, number> = { Carry: 1.15, OffCarry: 1, Flex: 1, Frontline: 0.9, Suporte: 0.85 };
const edge = (u: Unit) => spell(u) / power(u);
/** Chefão sente o controle em um alvo só por no máximo 1 segundo, e o controle em grupo por menos ainda. */
const BOSS_STUN = { one: 10, all: 4 };
/** Quanto tempo a proteção dura sem ser quebrada. */
const WARD_TICKS = 50;
const shape = (u: Unit, form: Form | undefined, ticks: number) => { if (form && !u.dead) { u.form = form; u.formFor = ticks; } };

/** Quem leva o golpe forte: quem para o inimigo corta um golpe sendo preparado, quem executa procura o quase morto, os outros vão no mais forte. */
export function mainTarget(u: Unit, foes: Unit[]): Unit | undefined {
  const s = SPECIALS[u.hero], near = u.melee && !s?.wide ? foes.filter((e) => Math.abs(e.x - u.x) < 60) : foes, list = near.length ? near : foes;
  const best = (score: (e: Unit) => number) => list.reduce<Unit | undefined>((a, e) => (!a || score(e) > score(a) ? e : a), undefined);
  if (s?.stun && s.one) { const busy = list.filter((e) => e.charge > 0); if (busy.length) return busy.reduce((a, e) => (e.hp > a.hp ? e : a)); }
  if (s?.finish) return best((e) => (e.hp < e.maxHp * 0.35 ? 1e9 : 0) + e.hp);
  return u.melee ? best((e) => -e.x) : best((e) => e.hp);
}

/**
 * Em quem cada função bate no ataque comum. O tanque segura quem chegou mais perto; o Flex caça quem está preparando golpe ou quase caindo ao alcance dele;
 * o OffCarry acerta onde tem mais gente junta; o Carry termina quem está mais fraco; o suporte ajuda no alvo do tanque.
 */
export function focus(u: Unit, foes: Unit[], team: Unit[]): Unit | undefined {
  if (!foes.length) return undefined;
  const near = foes.reduce((a, e) => (e.x < a.x ? e : a));
  if (u.role === "Frontline") return near;
  const best = (score: (e: Unit) => number) => foes.reduce((a, e) => (score(e) > score(a) ? e : a));
  // um lobisomem no meio do time vem antes de tudo
  const wolf = foes.find((e) => e.kind === "werewolf" && e.x < 190);
  if (wolf && !u.melee) return wolf;
  if (u.role === "Suporte") { const tank = team.find((h) => h !== u && h.melee && h.aim), same = tank && foes.find((e) => e.id === tank.aim); return same ?? near; }
  const kept = foes.find((e) => e.id === u.aim);
  if (u.role === "OffCarry") {
    const crowd = (e: Unit) => foes.filter((f) => Math.abs(f.x - e.x) < 34).length;
    const top = best((e) => crowd(e) * 1000 - e.x);
    return kept && crowd(kept) >= crowd(top) ? kept : top;
  }
  const busy = foes.filter((e) => e.charge > 0).sort((a, b) => a.hp - b.hp)[0];
  if (u.role === "Flex") return busy ?? best((e) => -e.hp);
  // Carry: não troca de alvo à toa, só por quem está perto de cair
  const low = best((e) => -e.hp);
  return kept && low.hp > kept.hp * 0.6 ? kept : low;
}

function ability(sim: Sim, u: Unit, foes: Unit[]) {
  const own = SPECIALS[u.hero], reach = u.melee && !own?.wide ? foes.filter((e) => Math.abs(e.x - u.x) < 60) : foes;
  // o mesmo alvo que a tela mostra: na frente para quem luta de perto, o de mais vida para os outros
  const main = mainTarget(u, foes)!;
  sim.events.push({ t: "ability", id: u.id, to: main.id });
  if (own) return heroSpecial(sim, u, own, reach, main);
  if (u.role === "Suporte") {
    for (const h of heroes(sim)) heal(sim, h, mend(u, h));
    return;
  }
  if (u.role === "Frontline") {
    for (const e of reach) { hurt(sim, e, spell(u) * 1.1); e.stun = Math.max(e.stun, e.boss ? 4 : 12); }
    return;
  }
  if (u.role === "OffCarry") for (const e of foes) hurt(sim, e, spell(u) * 1.45);
  else strike(sim, u, main, edge(u) * (u.role === "Flex" ? 3.3 : 4.3));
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
  const target = focus(u, alive.filter((e) => !e.dead && e.x - u.x <= (aiming ? SHOT_RANGE : u.range)), heroes(sim));
  if (!target) return;
  u.aim = target.id;
  u.cd = Math.max(u.cd, 0) + u.every;
  strike(sim, u, target, aiming ? 0.6 : 1, u.melee && !aiming);
}

/** Quanto tempo o chefão fica exposto depois que o escudo quebra. */
const OPEN_TICKS = 40;
/** Preparo de cada golpe, em décimos: é o aviso para quem assiste e a chance de interromper. */
const WINDUP: Record<FoeSkill, number> = { sludge: 10, laser: 13, boom: 40, books: 14, rockets: 12, mines: 12, thorns: 12, beam: 16, slam: 15, serenade: 16, crows: 10 };

/** Corta o golpe que estava sendo preparado. */
function stagger(sim: Sim, u: Unit) {
  if (!u.cast) return;
  u.cast = "";
  u.charge = 0;
  u.ability = Math.max(u.ability, 35);
  sim.events.push({ t: "interrupt", id: u.id });
}

const pickPrey = (sim: Sim, hunt: Hunt, alive: Unit[]): Unit => {
  const most = (score: (h: Unit) => number) => alive.reduce((a, h) => (score(h) > score(a) ? h : a));
  const front = most((h) => h.x);
  const prey = hunt === "front" ? front : hunt === "back" ? most((h) => -h.x) : hunt === "weak" ? most((h) => -h.hp / h.maxHp) : hunt === "strong" ? most((h) => h.atk / h.every) : pick(sim.rng, alive);
  // tanque de pé puxa para si boa parte do que ia para os outros
  const tank = alive.find((h) => h.role === "Frontline");
  return tank && prey !== tank && rand(sim.rng) < 0.45 ? tank : prey;
};

/** Solta o golpe preparado. `n` é a força, em golpes comuns do inimigo. */
function unleash(sim: Sim, u: Unit, alive: Unit[], rage: number) {
  const skill = u.cast as FoeSkill, big = u.tier === 3, front = alive.reduce((a, h) => (h.x > a.x ? h : a)), burn = (sim.burn ??= []);
  u.cast = "";
  const base = u.atk * rage, hit: Unit[] = [], later = (h: Unit, wait: number, n: number) => { if (!hit.includes(h)) hit.push(h); burn.push({ at: sim.tick + wait, to: h.id, n: base * n }); };
  const prey = pickPrey(sim, u.hunt, alive);
  switch (skill) {
    // poça: fere aos poucos; a do tier III pega o time todo
    case "sludge": for (const h of big ? alive : [prey]) for (let i = 0; i < 4; i++) later(h, 5 + i * 4, big ? 0.3 : 0.45); break;
    // raio que varre os dois da frente
    case "laser": for (const h of [...alive].sort((a, b) => b.x - a.x).slice(0, big ? 3 : 2)) for (let i = 0; i < 3; i++) later(h, 1 + i * 2, big ? 0.45 : 0.38); break;
    case "boom": for (const h of alive) if (u.x - h.x < (big ? 150 : 90)) later(h, 0, big ? 2.2 : 1.8); break;
    // livros em cima de um herói, que cochila
    case "books": for (let i = 0; i < 6; i++) later(prey, 2 + i, 0.25); prey.stun = Math.max(prey.stun, 9); break;
    case "rockets": for (let i = 0; i < (big ? 5 : 3); i++) later(pick(sim.rng, alive), 4 + i * 2, 0.6); break;
    case "mines": for (const h of big ? alive : [prey]) { later(h, 6, big ? 0.7 : 1.1); h.sore = 50; } break;
    case "thorns": for (const h of alive) if (h === front || u.x - h.x < 70) later(h, 0, big ? 1.6 : 1.3); break;
    // chefões
    case "beam": for (let i = 0; i < 6; i++) later(front, i * 3, 0.55); break;
    case "slam": for (const h of alive) later(h, 0, h === front ? 1.5 : 0.9); break;
    case "serenade": for (const h of alive) for (let i = 0; i < 3; i++) later(h, 2 + i * 4, 0.36); prey.stun = Math.max(prey.stun, 8); break;
    case "crows": u.hidden = 16; sim.events.push({ t: "vanish", id: u.id }); return;
  }
  sim.events.push({ t: "skill", id: u.id, skill, to: hit.map((h) => h.id) });
}

/** Golpes de inimigo que caem depois do lançamento. */
function landBurn(sim: Sim) {
  if (!sim.burn?.length) return;
  const now = sim.burn.filter((d) => d.at <= sim.tick);
  sim.burn = sim.burn.filter((d) => d.at > sim.tick);
  for (const d of now) { const h = heroes(sim).find((x) => x.id === d.to); if (h) hurt(sim, h, d.n); }
}

/** Chefão: muda em dois pontos da vida. No primeiro chama ajuda; no segundo ruge e acelera. */
function bossStage(sim: Sim, u: Unit) {
  const plan = BOSS_PLAN[u.kind as BossKey], k = u.hp / u.maxHp;
  if (u.stage === 0 && k <= plan.marks[0]) {
    u.stage = 1;
    sim.events.push({ t: "stage", id: u.id });
    for (let i = 0; i < 2; i++) addHaunt(sim, plan.call, sim.wave > 40 ? 2 : 1, i * 1.6);
  } else if (u.stage === 1 && k <= plan.marks[1]) {
    u.stage = 2;
    u.every *= 0.75;
    sim.events.push({ t: "stage", id: u.id });
  }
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
  if (u.boss) {
    bossStage(sim, u);
    if (u.open > 0) { if (--u.open === 0) u.shield = u.maxShield; }
    else u.shield = Math.min(u.maxShield, u.shield + u.maxShield * 0.006);
  }
  // o lobisomem passa pela linha da frente até a presa
  const prey = u.kind === "werewolf" ? alive.reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a)) : front;
  const dist = u.x - prey.x;
  u.moving = !u.cast && (dist > u.range || u.x > FIELD - 30);
  if (u.moving) u.x -= Math.min(u.speed, Math.max(u.speed * 0.3, dist - u.range + 1));
  if (u.cast) {
    if (--u.charge <= 0) { unleash(sim, u, alive, rage); u.cd = Math.max(u.cd, 8); }
    return;
  }
  if ((u.boss || u.skill) && u.x < FIELD - 12 && dist <= Math.max(u.range + 10, 60) && --u.ability <= 0) {
    const moves = u.boss ? BOSS_PLAN[u.kind as BossKey].moves : undefined;
    u.cast = moves ? moves[u.hits++ % moves.length] : (u.skill as FoeSkill);
    u.charge = u.chargeMax = WINDUP[u.cast];
    u.ability = u.boss ? (u.stage === 2 ? 28 : 45) : randInt(sim.rng, 80, 120);
    sim.events.push({ t: "windup", id: u.id, skill: u.cast, to: [] });
    return;
  }
  if (--u.cd > 0 || dist > u.range + 4) return;
  u.cd += u.every;
  const target = u.kind === "werewolf" ? prey : u.melee ? front : pickPrey(sim, u.hunt, alive);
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
  landBurn(sim);
  for (const u of [...sim.units]) {
    if (u.dead) continue;
    if (u.weak > 0) u.weak--;
    if (u.fury > 0) u.fury--;
    if (u.sore > 0) u.sore--;
    if (u.formFor > 0 && (--u.formFor === 0 || (u.side === "hero" && u.shield <= 0))) { if (u.side === "hero") u.shield = 0; u.form = ""; u.formFor = 0; }
    if (u.immortal > 0) u.immortal--;
    if (u.stun > 0) { u.stun--; u.moving = false; if (u.cast) stagger(sim, u); continue; }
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
  sim.burn = [];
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

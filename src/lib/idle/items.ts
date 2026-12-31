import { RARITY_KEYS, type RarityKey } from "../rarityBands";

/** Itens do jogo idle: dados e contas, sem React nem desenho, para o servidor poder usar depois. */

/** Sorteio com semente: a mesma semente dá sempre a mesma luta, o que permite conferir uma tentativa depois. */
export type Rng = { s: number };
export function rand(r: Rng): number {
  r.s = (r.s + 0x6d2b79f5) | 0;
  let t = Math.imul(r.s ^ (r.s >>> 15), 1 | r.s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (r: Rng, min: number, max: number) => min + Math.floor(rand(r) * (max - min + 1));
export const pick = <T,>(r: Rng, list: readonly T[]): T => list[Math.floor(rand(r) * list.length)];

export const SLOTS = ["weapon", "head", "chest", "boots", "relic"] as const;
export type Slot = (typeof SLOTS)[number];
export const SET_KEYS = ["baxter", "rats", "coven"] as const;
export type SetKey = (typeof SET_KEYS)[number];
/** Um chefão por local, os dois da semana e o Troubadour, que visita qualquer lugar. */
export const BOSSES = ["midboss", "walker", "gator", "cooke", "dragon", "jersey", "pardoner", "adversary", "lich", "king", "mother", "troubadour"] as const;
export type BossKey = (typeof BOSSES)[number];
/** Cada relíquia existe em uma raridade só, de 0 (Initiate) a 5 (lendária). */
export const RELIC_RANK = {
  healingRite: 0, monsterRounds: 0, extraRegen: 0, highVelocity: 0, rustedBarrel: 0,
  restorativeShot: 1, mysticBurst: 1, spiritStrike: 1, guardianWard: 1, rebuttal: 1,
  luckyShot: 2, headhunter: 2, crowFeather: 2, fleetfoot: 2, coldFront: 2, suppressor: 2,
  piano: 3, siphonBullets: 3, toxicBullets: 3, healingTempo: 3, veilWalker: 3, knockdown: 3,
  leech: 4, unstoppable: 4, etherealShift: 4, inhibitor: 4, vampiricBurst: 4, berserker: 4,
  cheatDeath: 5, echoShard: 5, sacrifice: 5, goose: 5, rejuvenator: 5, curse: 5, vortexWeb: 5,
} as const;
export type RelicKey = keyof typeof RELIC_RANK;
export const RELICS = Object.keys(RELIC_RANK) as RelicKey[];
/** Só o Troubadour solta esta. */
const VISITOR_RELIC: RelicKey = "crowFeather";
/** As relíquias de uma raridade que caem em qualquer lugar. */
export const relicsAt = (rank: number) => RELICS.filter((r) => RELIC_RANK[r] === rank && r !== VISITOR_RELIC);
/** Quem fecha um trecho do local (`big`), o capitão que aparece entre eles e o visitante. */
export type BossRank = "big" | "captain" | "visitor";
/** Chance de cada um soltar uma relíquia, além da peça de conjunto. */
const BOSS_RELIC: Record<BossRank, number> = { captain: 0.3, big: 0.35, visitor: 0.6 };
/** O número de cada relíquia com regra própria; as outras ficam em powers.ts. A luta e os textos (gearText.ts) leem daqui. */
export const RELIC_N = {
  /** Vida no começo da onda. */ healingRite: 0.1, /** Dano a mais em quem não é chefão. */ monsterRounds: 0.1, /** Vida a cada 8 ataques. */ restorativeShot: 0.05, /** Força do especial. */ mysticBurst: 0.12,
  /** Chance. */ luckyShot: 0.26, /** Dano a mais no crítico. */ headhunter: 0.25, /** Dano de cada corvo, em golpes comuns. */ crowFeather: 0.8, /** Décimos entre um piano e outro. */ piano: 120,
  /** Vida do alvo por ataque; em chefão, um décimo. */ siphonBullets: 0.04, /** Parte do dano que volta como vida. */ leech: 0.12, /** Dano a menos. */ unstoppable: 0.12,
  /** Décimos imortal. */ cheatDeath: 60, echoShard: 1, /** Dano a mais por inimigo devorado. */ sacrifice: 0.03, /** Dano a mais por onda. */ goose: 0.015, /** Vida com que o caído volta. */ rejuvenator: 1,
} satisfies Partial<Record<RelicKey, number>>;
export const PIANO_HIT = 1.2, MEND_HITS = 8;
/** Até quantas vezes o bônus de dano destas soma numa run: sem isso, quem ia longe não caía mais. */
export const STACK_MAX: Partial<Record<RelicKey, number>> = { goose: 30, sacrifice: 15 };

/** Peça de conjunto lendária: cada uma tem um poder só dela. */
export type PieceKey = `${SetKey}:${Exclude<Slot, "relic">}`;
/** Uma peça e a raridade dela, de 0 a 5. */
export type PieceId = `${PieceKey}:${number}`;
export const LEGEND_N = {
  /** Dano em todos, a cada 4 ataques. */ "baxter:weapon": 0.8, /** Dano a mais por golpe no mesmo alvo, e até quantos. */ "rats:weapon": 0.02, /** Décimos com ritmo maior depois do especial. */ "coven:weapon": 40,
  /** Dano a mais no crítico. */ "baxter:head": 0.8, /** Décimos de atordoamento de cada bando que chega. */ "rats:head": 15, /** Especial de volta por abate. */ "coven:head": 0.1,
  /** Escudo no começo da onda. */ "baxter:chest": 0.3, /** Golpe que volta em quem bate. */ "rats:chest": 0.35, /** Dano a menos com pouca vida. */ "coven:chest": 0.4,
  /** Especial de volta por esquiva. */ "baxter:boots": 0.15, /** Parte da espera depois de cair. */ "rats:boots": 0.5, /** Vida por esquiva. */ "coven:boots": 0.06,
} satisfies Record<PieceKey, number>;
export const VOLLEY = 4, DRILL_MAX = 15, LAST_LEGS = 0.35;

/** `def`: "baxter:head" para peça de conjunto, "relic:piano" para relíquia. `wave`: onda em que caiu, que dá a força. */
export type Item = { uid: number; def: string; rarity: RarityKey; wave: number; lvl: number; /** Trancado: nunca é desmanchado. */ lock?: true };
export type Gear = Partial<Record<Slot, Item>>;

export const slotOf = (item: Pick<Item, "def">): Slot => (item.def.startsWith("relic:") ? "relic" : (item.def.split(":")[1] as Slot));
export const setOf = (item: Item): SetKey | null => (item.def.startsWith("relic:") || item.def.startsWith("look:") ? null : (item.def.split(":")[0] as SetKey));
export const relicOf = (item?: Item): RelicKey | null => (item?.def.startsWith("relic:") ? (item.def.slice(6) as RelicKey) : null);

/** 0 = Initiate ... 5 = Eternus, que dentro do jogo se chama lendário. */
export const rarityRank = (k: RarityKey) => RARITY_KEYS.length - 1 - RARITY_KEYS.indexOf(k);
const rarityAt = (rank: number) => RARITY_KEYS[RARITY_KEYS.length - 1 - rank];
/** Os poderes lendários que este equipamento dá. */
export const legendsOf = (gear: Gear): PieceKey[] => Object.values(gear).flatMap((i) => (i && legendOf(i)) || []);
export const legendOf = (i: Item): PieceKey | null => (i.rarity === "eternus" && setOf(i) ? (i.def as PieceKey) : null);
/** Item de quando toda relíquia existia em todas as raridades: vira uma relíquia da raridade dele, sempre a mesma para o mesmo item, aqui e no servidor. */
export function settledRelic(i: Item): Item {
  const relic = relicOf(i), rank = rarityRank(i.rarity);
  if (!relic || RELIC_RANK[relic] === rank) return i;
  const list = relicsAt(rank), r: Rng = { s: Math.imul(i.uid + 1, 0x6c8e9cf5) };
  return { ...i, def: `relic:${pick(r, list)}` };
}
const RARITY_MULT = [1, 1.15, 1.35, 1.6, 1.95, 2.4];
/** De Oracle para cima é achado: 4 em cada 100 itens das ondas. Um Eternus é lendário, e o caminho certo até ele é a forja. */
const RARITY_ODDS = [52, 31, 13, 3.3, 0.697, 0.003];

/** `luck` multiplica a chance de Oracle para cima. */
const oddsAt = (luck: number) => RARITY_ODDS.map((o, i) => (i < 3 ? o : o * luck));
/** Parte dos itens que sai de Oracle para cima, de 0 a 1. `minRank` é a pior raridade que ainda entra no sorteio. */
export const rareShare = (luck: number, minRank = 0) => { const odds = oddsAt(luck).map((o, i) => (i < minRank ? 0 : o)), sum = (list: number[]) => list.reduce((a, b) => a + b, 0); return sum(odds.slice(3)) / sum(odds); };

export function rollRarity(r: Rng, minRank = 0, luck = 1): RarityKey {
  const odds = oddsAt(luck).map((o, i) => (i < minRank ? 0 : o));
  let x = rand(r) * odds.reduce((a, b) => a + b, 0);
  const rank = odds.findIndex((o) => (x -= o) < 0);
  return rarityAt(Math.max(rank, minRank));
}

const drop = (def: string, rarity: RarityKey, wave: number): Omit<Item, "uid"> => ({ def, rarity, wave, lvl: 0 });

/** Quanto das peças de conjunto sai do conjunto do local. */
const HOME_SET = 0.5;
/** Item comum: 1 em 6 é relíquia, o resto é peça de conjunto, metade delas do conjunto do local. A raridade decide qual relíquia é. */
export function rollItem(r: Rng, wave: number, set?: SetKey, luck = 1, minRank = 0): Omit<Item, "uid"> {
  if (rand(r) < 1 / 6) return rollRelic(r, wave, luck, minRank);
  const def = `${set && rand(r) < HOME_SET ? set : pick(r, SET_KEYS)}:${pick(r, SLOTS.slice(0, 4))}`;
  return drop(def, rollRarity(r, minRank, luck), wave);
}
function rollRelic(r: Rng, wave: number, luck: number, minRank: number, visitor = false) {
  const rarity = rollRarity(r, minRank, luck), rank = rarityRank(rarity);
  return drop(`relic:${visitor && rank === RELIC_RANK[VISITOR_RELIC] ? VISITOR_RELIC : pick(r, relicsAt(rank))}`, rarity, wave);
}

/** A pior raridade que cada um solta: o capitão vem a cada poucas ondas, e um Archon certo por vez enchia a mochila de item bom. */
const BOSS_MIN: Record<BossRank, number> = { captain: 1, big: 2, visitor: 2 };
/** Quem fecha um trecho sempre solta uma peça do conjunto do local, a do chefão de Archon para cima, e às vezes uma relíquia. */
export function rollBossLoot(r: Rng, boss: BossRank, set: SetKey, wave: number, luck = 1): Omit<Item, "uid">[] {
  const loot = [drop(`${set}:${pick(r, SLOTS.slice(0, 4))}`, rollRarity(r, BOSS_MIN[boss], luck), wave)];
  if (rand(r) < BOSS_RELIC[boss]) loot.push(rollRelic(r, wave, luck, BOSS_MIN[boss], boss === "visitor"));
  return loot;
}

/** Quanto uma onda pesa na força de itens e inimigos: a tentativa é longa, então cada onda vale pouco. */
export const depth = (wave: number) => (wave - 1) / PACE;
const PACE = 11;
const LEVEL_WAVES = 0.7;
/** Força do item: cresce com a onda em que caiu, com a raridade e com as melhorias. */
export const itemPower = (i: Item) => Math.pow(1.09, depth(i.wave) + i.lvl * LEVEL_WAVES) * RARITY_MULT[rarityRank(i.rarity)];

/** A força que a pessoa lê na ficha: `itemPower` contado em ondas, com raridade e melhorias. Entre duas peças da mesma vaga, a de número maior soma mais. */
export const itemStrength = (i: Item) => Math.round(i.wave + PACE * (i.lvl * LEVEL_WAVES + Math.log(RARITY_MULT[rarityRank(i.rarity)]) / Math.log(1.09)));

export type Bonus = { atk: number; hp: number; crit: number; haste: number; dodge: number };
const PER_SLOT: Record<Slot, (p: number, rank: number) => Partial<Bonus>> = {
  weapon: (p) => ({ atk: 5 * p }),
  head: (p, k) => ({ hp: 16 * p, crit: 0.02 + 0.01 * k }),
  chest: (p) => ({ hp: 34 * p }),
  boots: (p, k) => ({ hp: 10 * p, haste: 0.03 + 0.015 * k, dodge: 0.01 + 0.008 * k }),
  relic: (p) => ({ atk: 1.5 * p, hp: 8 * p }),
};
export const itemBonus = (i: Item): Partial<Bonus> => PER_SLOT[slotOf(i)](itemPower(i), rarityRank(i.rarity));

export function gearBonus(gear: Gear): Bonus {
  const sum: Bonus = { atk: 0, hp: 0, crit: 0, haste: 0, dodge: 0 };
  for (const item of Object.values(gear)) {
    if (!item) continue;
    const b = itemBonus(item);
    for (const k of Object.keys(b) as (keyof Bonus)[]) sum[k] += b[k] ?? 0;
  }
  return sum;
}

/** Cada melhoria custa 8% a mais que a anterior, em cima de um preço que acompanha a onda do item. */
export const upgradeCost = (i: Item) => Math.round(200 * Math.pow(1.07, depth(i.wave)) * Math.pow(1.08, i.lvl));
/** Nenhum equipamento passa deste nível. */
export const LVL_MAX = 99;
/** Almas já postas nas melhorias do item. */
const invested = (i: Item) => (200 * Math.pow(1.07, depth(i.wave)) * (Math.pow(1.08, i.lvl) - 1)) / 0.08;

/**
 * Quanto cada raridade custa na loja, na força da onda 1. Medido com 53 itens caindo por hora: vender tudo rende perto de 40% do que
 * a luta já dá em almas, então os preços não podem ser altos.
 */
const GEAR_BASE = [10, 25, 60, 150, 500, 25_000] as const;
export const gearPrice = (rank: number, wave: number) => Math.round(GEAR_BASE[rank] * Math.pow(1.07, depth(Math.max(1, wave))));
/** Vender paga metade do preço da loja e do que foi posto em melhorias. Desmanchar paga um quarto, mais o minério. */
export const SELL = 0.5, SMELT = 0.25;
const part = (i: Item, share: number) => Math.max(1, Math.round((gearPrice(rarityRank(i.rarity), i.wave) + invested(i)) * share));
export const sellValue = (i: Item) => part(i, SELL);
export const scrapValue = (i: Item) => part(i, SMELT);

/** Ferro Ixiano que sai de cada raridade: tudo dá algum. */
export const IRON = [1, 2, 4, 8, 20, 100] as const;
/** Um Estilhaço do Maelstrom a cada tantos desmanches de cada raridade. Initiate e Arcanist nunca dão; Eternus sempre dá.
 * Em 200 horas de luta isso rende perto de um e meio: o resto vem do chefão da semana, que dá um certo, e da loja. */
export const SHARD_ODDS = [0, 0, 50_000, 12_500, 2500, 1] as const;
/** As melhorias aumentam a chance: no nível 25 ela dobra. */
export const shardChance = (rank: number, lvl = 0) => (SHARD_ODDS[rank] ? Math.min(1, (1 + lvl / 25) / SHARD_ODDS[rank]) : 0);
export type Smelt = { souls: number; iron: number; shards: number };
/** O que sai do desmanche. O sorteio é do próprio item: recarregar a página não dá outra chance. */
export function smelt(i: Item): Smelt {
  const rank = rarityRank(i.rarity), r: Rng = { s: Math.imul(i.uid + 1, 0x9e3779b1) ^ Math.imul(i.wave + 7, 0x85ebca6b) };
  rand(r);
  return { souls: scrapValue(i), iron: IRON[rank], shards: rand(r) < shardChance(rank, i.lvl) ? 1 : 0 };
}

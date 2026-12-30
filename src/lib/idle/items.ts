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
/** Peças do mesmo conjunto que ativam o bônus. */
export const SET_PIECES = 3;
/** Um chefão por local, os dois da semana e o Troubadour, que visita qualquer lugar. */
export const BOSSES = ["midboss", "walker", "gator", "cooke", "dragon", "jersey", "pardoner", "adversary", "lich", "king", "mother", "troubadour"] as const;
export type BossKey = (typeof BOSSES)[number];
export const RELICS = ["cheatDeath", "luckyShot", "echoShard", "piano", "sacrifice", "goose", "rejuvenator", "crowFeather"] as const;
export type RelicKey = (typeof RELICS)[number];
/** Quem fecha um trecho do local (`big`), o capitão que aparece entre eles e o visitante. */
export type BossRank = "big" | "captain" | "visitor";
/** Relíquias que só o chefão solta, e a chance de cada uma. O capitão solta das comuns. */
const BOSS_RELIC: Record<Exclude<BossRank, "captain">, [RelicKey, number]> = { big: ["rejuvenator", 0.35], visitor: ["crowFeather", 0.6] };
/** O número que cresce com a raridade em cada relíquia (0 a 5). A luta e o Jornal leem daqui. */
export const RELIC_N = {
  /** Décimos imortal. */ cheatDeath: (k) => 40 + 4 * k, /** Chance. */ luckyShot: (k) => 0.2 + 0.03 * k, echoShard: () => 1, /** Décimos entre um piano e outro. */ piano: (k) => 150 - 10 * k,
  /** Dano a mais por inimigo devorado. */ sacrifice: (k) => 0.022 + 0.005 * k, /** Dano a mais por onda, até 40. */ goose: (k) => 0.012 + 0.003 * k,
  /** Vida com que o caído volta. */ rejuvenator: (k) => 0.35 + 0.08 * k, /** Dano de cada corvo, em golpes comuns. */ crowFeather: (k) => 1 + 0.2 * k,
} satisfies Record<RelicKey, (rank: number) => number>;
export const PIANO_HIT = 1.2, GOOSE_MAX = 40;
export const COMMON_RELICS = RELICS.filter((r) => !Object.values(BOSS_RELIC).some(([relic]) => relic === r));

/** `def`: "baxter:head" para peça de conjunto, "relic:piano" para relíquia. `wave`: onda em que caiu, que dá a força. */
export type Item = { uid: number; def: string; rarity: RarityKey; wave: number; lvl: number; /** Trancado: nunca é desmanchado. */ lock?: true };
export type Gear = Partial<Record<Slot, Item>>;

export const slotOf = (item: Item): Slot => (item.def.startsWith("relic:") ? "relic" : (item.def.split(":")[1] as Slot));
export const setOf = (item: Item): SetKey | null => (item.def.startsWith("relic:") || item.def.startsWith("look:") ? null : (item.def.split(":")[0] as SetKey));
export const relicOf = (item?: Item): RelicKey | null => (item?.def.startsWith("relic:") ? (item.def.slice(6) as RelicKey) : null);

/** 0 = Initiate ... 5 = Eternus. */
export const rarityRank = (k: RarityKey) => RARITY_KEYS.length - 1 - RARITY_KEYS.indexOf(k);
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
  return RARITY_KEYS[RARITY_KEYS.length - 1 - Math.max(rank, minRank)];
}

const drop = (def: string, rarity: RarityKey, wave: number): Omit<Item, "uid"> => ({ def, rarity, wave, lvl: 0 });

/** Quanto das peças de conjunto sai do conjunto do local. */
const HOME_SET = 0.5;
/** Item comum: 1 em 6 é relíquia, o resto é peça de conjunto, metade delas do conjunto do local. */
export function rollItem(r: Rng, wave: number, set?: SetKey, luck = 1, minRank = 0): Omit<Item, "uid"> {
  const def = rand(r) < 1 / 6 ? `relic:${pick(r, COMMON_RELICS)}` : `${set && rand(r) < HOME_SET ? set : pick(r, SET_KEYS)}:${pick(r, SLOTS.slice(0, 4))}`;
  return drop(def, rollRarity(r, minRank, luck), wave);
}

/** A pior raridade que cada um solta: o capitão vem a cada poucas ondas, e um Archon certo por vez enchia a mochila de item bom. */
const BOSS_MIN: Record<BossRank, number> = { captain: 1, big: 2, visitor: 2 };
/** Quem fecha um trecho sempre solta uma peça do conjunto do local, a do chefão de Archon para cima, e às vezes uma relíquia. */
export function rollBossLoot(r: Rng, boss: BossRank, set: SetKey, wave: number, luck = 1): Omit<Item, "uid">[] {
  const [relic, odds] = boss === "captain" ? [pick(r, COMMON_RELICS), 0.3] as const : BOSS_RELIC[boss];
  const loot = [drop(`${set}:${pick(r, SLOTS.slice(0, 4))}`, rollRarity(r, BOSS_MIN[boss], luck), wave)];
  if (rand(r) < odds) loot.push(drop(`relic:${relic}`, rollRarity(r, BOSS_MIN[boss], luck), wave));
  return loot;
}

/** Quanto uma onda pesa na força de itens e inimigos: a tentativa é longa, então cada onda vale pouco. */
export const depth = (wave: number) => (wave - 1) / PACE;
const PACE = 11;
const LEVEL_WAVES = 0.7;
/** Força do item: cresce com a onda em que caiu, com a raridade e com as melhorias. */
export const itemPower = (i: Item) => Math.pow(1.09, depth(i.wave) + i.lvl * LEVEL_WAVES) * RARITY_MULT[rarityRank(i.rarity)];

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

/** O conjunto ativo: só um por herói, porque são 4 peças e o bônus pede 3. */
export function activeSet(gear: Gear): SetKey | null {
  return SET_KEYS.find((s) => Object.values(gear).filter((i) => i && setOf(i) === s).length >= SET_PIECES) ?? null;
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

import { PER_POINT, addPerks, type Perk, type Perks } from "./cosmetics";
import { RELIC_RANK, rarityRank, relicOf, type Gear, type Item, type PieceId, type RelicKey } from "./items";
import { TIMED, type What, type When } from "./jewels";

/**
 * A habilidade de cada peça e das relíquias comuns. Cada peça tem a sua, ou nenhuma: as da raridade mais baixa são só números.
 * Fica guardada como dado, do mesmo jeito das joias, e a luta (engine.ts) e o texto (effects.ts) leem daqui. As peças e as relíquias lendárias com regra própria ficam em items.ts.
 */
export type Trick = { key: string; on: When; does: readonly { what: What; n: number }[] };
/** Habilidades com regra própria na luta. */
export const GIFT_N = {
  /** De quantos em quantos ataques o golpe acerta o olho. */ eye: 6, /** Vida que a urna cheia devolve ao time. */ urn: 0.14, /** Parte do dano dos outros que ele segura. */ cover: 0.2,
} as const;
export type Gift = keyof typeof GIFT_N;
export type Power = { /** Quanto vale, em pontos de cem do poder do herói. */ worth: number; perks?: Perks; trick?: Trick; gift?: Gift };

/** Quanto vale a habilidade de cada raridade, em pontos de cem. */
const PIECE_WORTH = [0, 3, 5, 7, 10, 0], RELIC_WORTH = [5, 6.5, 8.5, 11, 14, 20];
type Row = Perk | Gift | readonly [When, ...(readonly [What, number])[]];

/** Conjunto, vaga e raridade. O que falta não tem habilidade. */
const PIECES: Partial<Record<PieceId, Row>> = {
  "baxter:weapon:1": "opening", "baxter:chest:1": "armor", "rats:head:1": "rage", "coven:weapon:1": "magic",
  "baxter:weapon:2": "eye", "baxter:head:2": "boss", "baxter:boots:2": "ready", "rats:weapon:2": ["combo", ["mark", 0.008]], "rats:chest:2": "souls", "rats:boots:2": ["hurt", ["burn", 0.18]], "coven:head:2": ["combo", ["charge", 1.2]], "coven:chest:2": "urn",
  "baxter:weapon:3": ["crit", ["bolt", 0.5]], "baxter:head:3": ["special", ["rushAll", 2.2]], "baxter:chest:3": ["low", ["shield", 0.0186]], "baxter:boots:3": ["start", ["rush", 20]],
  "rats:weapon:3": "stun", "rats:head:3": ["crit", ["mark", 0.0138]], "rats:chest:3": "cover", "coven:weapon:3": ["special", ["burn", 0.31]], "coven:head:3": ["clock", ["healAll", 0.0013]], "coven:boots:3": ["dodge", ["rush", 9]],
  "baxter:weapon:4": "sharp", "baxter:head:4": ["hurt", ["shield", 0.0011]], "baxter:chest:4": ["start", ["taunt", 5], ["shield", 0.014]], "baxter:boots:4": ["dodge", ["weak", 5]],
  "rats:weapon:4": ["combo", ["nova", 0.075]], "rats:head:4": "grit", "rats:chest:4": "thorns", "rats:boots:4": ["kill", ["rush", 8]],
  "coven:weapon:4": ["kill", ["heal", 0.011]], "coven:head:4": ["crit", ["weak", 5]], "coven:chest:4": ["low", ["healAll", 0.017]], "coven:boots:4": ["dodge", ["bolt", 0.52]],
};
/** As relíquias que não têm regra própria em items.ts. */
const RELICS: Partial<Record<RelicKey, Row>> = {
  extraRegen: "regen", highVelocity: "haste", rustedBarrel: ["hurt", ["weak", 3]],
  spiritStrike: ["combo", ["burn", 0.23]], guardianWard: ["special", ["shieldAll", 0.0016]], rebuttal: ["hurt", ["bolt", 0.11]],
  fleetfoot: ["special", ["rush", 7]], coldFront: ["special", ["nova", 0.097]], suppressor: ["combo", ["weak", 3]],
  toxicBullets: ["crit", ["burn", 1]], healingTempo: ["special", ["healAll", 0.0036]], veilWalker: ["kill", ["shield", 0.008]], knockdown: ["clock", ["stun", 2]],
  etherealShift: ["low", ["fade", 2.2]], inhibitor: ["clock", ["weakAll", 1.6]], vampiricBurst: ["clock", ["bolt", 0.25], ["heal", 0.0017]], berserker: ["hurt", ["rush", 2.2]],
  curse: ["clock", ["hex", 1.5]], vortexWeb: ["clock", ["pull", 0.5], ["nova", 0.05]],
};

function build(key: string, row: Row, worth: number): Power {
  if (typeof row !== "string") {
    const [on, ...does] = row;
    return { worth, trick: { key, on, does: does.map(([what, per]) => ({ what, n: TIMED.includes(what) ? Math.max(1, Math.round(per * worth)) : per * worth })) } };
  }
  return row in GIFT_N ? { worth, gift: row as Gift } : { worth, perks: { [row]: PER_POINT[row as Perk] * worth } };
}
export const PIECE_POWER = Object.fromEntries(Object.entries(PIECES).map(([id, row]) => [id, build(id, row!, PIECE_WORTH[Number(id.at(-1))])])) as Partial<Record<PieceId, Power>>;
export const RELIC_POWER = Object.fromEntries(Object.entries(RELICS).map(([k, row]) => [k, build(`relic:${k}`, row!, RELIC_WORTH[RELIC_RANK[k as RelicKey]])])) as Partial<Record<RelicKey, Power>>;

/** A habilidade deste item, se ele tem uma feita só de dados. */
export function powerOf(i: Item): Power | undefined {
  const relic = relicOf(i);
  return relic ? RELIC_POWER[relic] : PIECE_POWER[`${i.def}:${rarityRank(i.rarity)}` as PieceId];
}
/** Tudo o que o equipamento dá além dos números. `worth` é o que entra no poder mostrado: o que já muda a ficha não conta de novo. */
export function powersOf(gear: Gear): { perks: Perks; tricks: Trick[]; gifts: Gift[]; worth: number } {
  const all = Object.values(gear).flatMap((i) => (i && powerOf(i)) || []), relic = relicOf(gear.relic);
  return {
    perks: all.reduce((sum, p) => addPerks(sum, p.perks ?? {}), {} as Perks), tricks: all.flatMap((p) => p.trick ?? []), gifts: all.flatMap((p) => p.gift ?? []),
    worth: all.reduce((n, p) => n + (p.perks ? 0 : p.worth), 0) + (relic && !RELIC_POWER[relic] ? RELIC_WORTH[RELIC_RANK[relic]] : 0),
  };
}

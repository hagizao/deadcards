import { rand, type Rng } from "./items";

/** Cosméticos: peças de cabeça, rosto e costas que mudam o boneco e dão um poder pequeno. Só regras e listas: o worker também usa. */

export const LOOK_SLOTS = ["hat", "face", "back"] as const;
export type LookSlot = (typeof LOOK_SLOTS)[number];
export const isLookSlot = (s: string): s is LookSlot => (LOOK_SLOTS as readonly string[]).includes(s);

/** Na cabeça só cabe uma coisa: o chapéu disputa o lugar com o equipamento. O rosto e as costas são só dos cosméticos, e a arma não aparece no boneco. */
/** O cosmético que disputa o espaço de um equipamento. */
export const rivalOf = (slot: string): "hat" | null => (slot === "head" ? "hat" : null);
/** O equipamento que disputa o espaço de um cosmético. */
export const seatOf = (slot: string): "head" | null => (slot === "hat" ? "head" : null);

/** O que uma peça pode fazer. Os primeiros mudam a ficha do herói; os outros agem durante a luta. */
export const STAT_PERKS = ["atk", "hp", "crit", "haste", "dodge", "magic", "care", "tempo", "armor", "souls", "xp"] as const;
export const SKILL_PERKS = ["leech", "thorns", "regen", "ward", "boss", "finish", "opening", "stun", "rage", "grit", "blast", "aid", "sharp", "ready"] as const;
export type Perk = (typeof STAT_PERKS)[number] | (typeof SKILL_PERKS)[number];
export type Perks = Partial<Record<Perk, number>>;

/** Quanto do poder do herói cada raridade vale, em pontos de cem, de Initiate a Eternus. */
export const WORTH = [1.5, 2.5, 4, 6, 9, 14] as const;
/** Quanto de cada efeito equivale a um ponto: é o que deixa as peças da mesma raridade parelhas. Medido em lutas simuladas. */
export const PER_POINT: Record<Perk, number> = {
  atk: 0.046, hp: 0.024, crit: 0.047, haste: 0.05, dodge: 0.014, magic: 0.052, care: 0.078, tempo: 0.026, armor: 0.015, souls: 0.02,
  leech: 0.0027, thorns: 0.021, regen: 0.00037, ward: 0.032, boss: 0.35, finish: 0.17, opening: 0.33, stun: 0.055, rage: 0.16, grit: 0.025, blast: 1, aid: 0.0082, sharp: 0.6, ready: 0.2, xp: 0.02,
};

/** Raridade (0 = Initiate, 5 = Eternus), cor da peça e o que ela faz. */
const CATALOG = {
  hat: {
    cap: [0, "#c8323a", "haste"], beanie: [0, "#3f7d8c", "hp"], bowler: [0, "#3a3240", "armor"], party: [0, "#e85a9a", "souls"], chef: [0, "#f0ece4", "care"], hardhat: [0, "#f0b02a", "grit"],
    fedora: [1, "#6a4a34", "crit"], cowboy: [1, "#a8703a", "atk"], phones: [1, "#e04a5a", "tempo"], cat: [1, "#2a2634", "dodge"], propeller: [1, "#3a8ae0", "haste"], flowers: [1, "#e86a8a", "regen"],
    bunny: [2, "#f0e8ec", "dodge"], tophat: [2, "#2a2634", "souls"], pirate: [2, "#2a2230", "opening"], viking: [2, "#98a0ae", "rage"], mohawk: [2, "#3ae08a", "atk"],
    horns: [3, "#d8c8b0", "thorns"], antlers: [3, "#8a5c38", "grit"], witch: [3, "#4a3a78", "magic"], candles: [3, "#e8dcc0", "aid"], pumpkin: [3, "#e8842a", "blast"], gramophone: [3, "#d8a03a", "ready"],
    pigeon: [4, "#7a8498", "stun"], crown: [4, "#f0b83a", "atk", "hp"], halo: [4, "#ffe27a", "ward", "care"], medusa: [4, "#4aa85a", "stun", "thorns"], cloud: [4, "#8a98b0", "haste", "magic"],
    apple: [5, "#c8202e", "leech", "blast"], flames: [5, "#3ae0b8", "atk", "rage"], midnight: [5, "#e8c870", "tempo", "ready"],
  },
  face: {
    specs: [0, "#3a2a24", "magic"], nose: [0, "#e0283a", "souls"], tache: [0, "#3a241c", "hp"], bandage: [0, "#e8d0b0", "regen"], shades: [0, "#1c1a26", "crit"], mask: [0, "#b8303a", "dodge"],
    patch: [1, "#1c1a22", "finish"], beard: [1, "#8a5a34", "armor"], goggles: [1, "#a8703a", "haste"], cigar: [1, "#7a4a2a", "rage"], hearts: [1, "#f04a7a", "care"], stereo: [1, "#e8e8f0", "crit"],
    monocle: [2, "#f0c04a", "opening"], domino: [2, "#2a2438", "souls"], paint: [2, "#d8303a", "atk"], visor: [2, "#3ae0ff", "tempo"], gas: [2, "#4a5248", "grit"],
    hockey: [3, "#ece8dc", "finish"], fox: [3, "#f0ece4", "dodge", "haste"], plague: [3, "#4a3a30", "aid"], skull: [3, "#ece4d0", "leech"], muzzle: [3, "#8a8e98", "opening"], opera: [3, "#f4ead0", "care"],
    oni: [4, "#c8242e", "rage", "atk"], dial: [4, "#e0b050", "tempo", "crit"], mothEyes: [4, "#ff3a3a", "dodge", "opening"],
    laser: [5, "#ff3a4a", "boss", "crit"], abyss: [5, "#7a4af0", "magic", "finish"], thirdEye: [5, "#48e8c8", "sharp", "crit"],
  },
  back: {
    pack: [0, "#8a5a34", "souls"], scarf: [0, "#d8a03a", "regen"], quiver: [0, "#7a4a2a", "atk"], flag: [0, "#c8323a", "hp"], shell: [0, "#5a8a3a", "armor"], balloons: [0, "#e8485a", "dodge"],
    cape: [1, "#a8283a", "hp"], guitar: [1, "#b8602a", "tempo"], parasol: [1, "#c83a5a", "ward"], katana: [1, "#2a2438", "crit"], tail: [1, "#e8742a", "haste"], shield: [1, "#4a6a9a", "armor"],
    sword: [2, "#c0c8d4", "atk"], jetpack: [2, "#b0b4c0", "haste"], rocket: [2, "#d83a34", "blast"], bat: [2, "#4a2a52", "leech"], butterfly: [2, "#4ac8f0", "care"],
    wings: [3, "#e8ecf8", "ward"], coffin: [3, "#4a3228", "grit"], arms: [3, "#8a90a0", "stun"], crystals: [3, "#a86aff", "magic"], anchor: [3, "#7a8a9c", "hp"], streetlamp: [3, "#ffb84a", "regen"],
    ghost: [4, "#b8f0dc", "aid", "regen"], phoenix: [4, "#ff7a2a", "rage", "blast"], tentacles: [4, "#9a4ab8", "leech", "stun"],
    moon: [5, "#ffe8a0", "tempo", "magic"], blades: [5, "#c8d8f8", "thorns", "sharp"], portal: [5, "#8a5aff", "ward", "regen"],
  },
} as const;

export type Hat = keyof typeof CATALOG.hat; export type Face = keyof typeof CATALOG.face; export type Back = keyof typeof CATALOG.back;
export type LookKey = Hat | Face | Back;
export type Cosmetic = { key: LookKey; slot: LookSlot; rank: number; color: string; perks: Perks };

export const COSMETICS: Cosmetic[] = LOOK_SLOTS.flatMap((slot) => Object.entries(CATALOG[slot] as Record<string, readonly [number, string, ...Perk[]]>).map(([key, [rank, color, ...perks]]) => ({
  key: key as LookKey, slot, rank, color,
  // duas habilidades dividem o mesmo valor
  perks: Object.fromEntries(perks.map((p) => [p, (WORTH[rank] / perks.length) * PER_POINT[p]])),
})));
const BY_KEY = new Map<string, Cosmetic>(COSMETICS.map((c) => [c.key, c]));
export const cosmetic = (key: string): Cosmetic | undefined => BY_KEY.get(key);
const keysOf = <K extends LookKey>(slot: LookSlot) => COSMETICS.filter((c) => c.slot === slot).map((c) => c.key as K);
export const HATS = keysOf<Hat>("hat"), FACES = keysOf<Face>("face"), BACKS = keysOf<Back>("back");

/** O que um herói veste: no máximo uma peça por lugar. */
export type Look = { hat?: Hat; face?: Face; back?: Back };
export function perksOf(look?: Look): Perks {
  const sum: Perks = {};
  for (const slot of LOOK_SLOTS) for (const [k, v] of Object.entries(cosmetic(look?.[slot] ?? "")?.perks ?? {}) as [Perk, number][]) sum[k] = (sum[k] ?? 0) + v;
  return sum;
}
/** Quanto as habilidades de luta e a esquiva somam no poder mostrado. O resto da ficha já entra na conta sozinho. */
export const skillWorth = (p: Perks) => 1 + ([...SKILL_PERKS, "dodge"] as const).reduce((n, k) => n + (p[k] ?? 0) / PER_POINT[k], 0) / 100;

/** Soma dois conjuntos de efeitos. */
export const addPerks = (a: Perks, b: Perks): Perks => { const sum = { ...a }; for (const [k, v] of Object.entries(b) as [Perk, number][]) sum[k] = (sum[k] ?? 0) + v; return sum; };

/** Uma em quantas: a chance de cada raridade a cada item que cai na luta. */
export const LOOK_ODDS = [60, 150, 450, 1300, 3600, 10_000] as const;
/** Sorteia um cosmético junto com um item. Quase sempre não vem nada. */
export function rollCosmetic(r: Rng): LookKey | null {
  let x = rand(r);
  for (let rank = LOOK_ODDS.length - 1; rank >= 0; rank--) {
    if ((x -= 1 / LOOK_ODDS[rank]) >= 0) continue;
    const list = COSMETICS.filter((c) => c.rank === rank);
    return list[Math.floor(rand(r) * list.length)].key;
  }
  return null;
}
/** Almas por uma peça repetida: quanto mais rara, mais vale. */
export const lookPrice = (c: Cosmetic) => [40, 100, 300, 900, 2500, 8000][c.rank];

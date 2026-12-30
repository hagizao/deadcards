import { rand, type Rng } from "./items";

/**
 * Colares e anéis: vêm da loja e, bem de vez em quando, junto com um item da luta. O lendário só sai da forja. Cada um é uma frase, "quando isto acontece, faz aquilo", guardada como dado:
 * a luta (engine.ts), o texto (jewelText.ts) e o teste leem o mesmo lugar. Ficam fora da mochila, um de cada, e nunca são desmanchados.
 */
export const JEWEL_SLOTS = ["neck", "ring"] as const;
export type JewelSlot = (typeof JEWEL_SLOTS)[number];
export const isJewelSlot = (s: string): s is JewelSlot => (JEWEL_SLOTS as readonly string[]).includes(s);
/** Quando a joia age. */
export const WHENS = ["start", "crit", "kill", "hurt", "dodge", "special", "low", "clock", "combo"] as const;
export type When = (typeof WHENS)[number];
/** O que ela faz. */
export const WHATS = ["heal", "healAll", "shield", "shieldAll", "bolt", "nova", "burn", "stun", "weak", "rush", "rushAll", "charge", "mark", "souls", "taunt", "aimFar", "aimStrong", "aimWeak", "weakAll", "fade", "hex", "pull"] as const;
export type What = (typeof WHATS)[number];
/** Efeitos contados em décimos de segundo. */
export const TIMED: readonly What[] = ["stun", "weak", "rush", "rushAll", "charge", "taunt", "weakAll", "fade", "hex", "pull"];
/** Só mudam em quem o herói mira: não têm número. */
export const AIMS: readonly What[] = ["aimFar", "aimStrong", "aimWeak"];

/** Espera entre uma vez e outra, em décimos. Sem ela, quem ataca muito rápido faria a joia valer várias. */
export const REST: Partial<Record<When, number>> = { crit: 20, kill: 15, hurt: 30, dodge: 20 };
/** De quanto em quanto tempo age a joia que conta tempo, em décimos, e a cada quantos ataques a que conta golpes. */
export const CLOCK = 80;
export const COMBO = 5;
/** Vida que dispara a joia de emergência, uma vez por onda. */
export const LOW = 0.35;

/** Quanto do poder do herói cada raridade vale, em pontos de cem. O dobro de um cosmético: joia não cai, custa dias de luta. */
export const JEWEL_WORTH = [3, 5, 8, 12, 18, 28] as const;

/** Raridade (0 = Initiate, 5 = Eternus), quando age e quanto cada efeito rende por ponto de poder. Medido em lutas simuladas. */
type Entry = readonly [rank: number, on: When, ...does: (readonly [What, number])[]];
const CATALOG = {
  neck: {
    twine: [0, "start", ["shield", 0.032]], whistle: [0, "start", ["rush", 74], ["charge", 8.8]], button: [0, "kill", ["heal", 0.0096]], dogtag: [0, "hurt", ["shield", 0.0011]], key: [0, "special", ["heal", 0.003]], cork: [0, "clock", ["heal", 0.0033]],
    shell: [1, "clock", ["shield", 0.0017]], beetle: [1, "combo", ["burn", 0.23]], bell: [1, "dodge", ["heal", 0.0036]], tooth: [1, "crit", ["burn", 0.79]], locket: [1, "low", ["healAll", 0.017]], compass: [1, "special", ["rush", 9.6]], cowbell: [1, "start", ["taunt", 10], ["shield", 0.014]],
    candle: [2, "special", ["burn", 0.31]], eye: [2, "start", ["mark", 0.011]], feather: [2, "dodge", ["bolt", 0.52]], claw: [2, "combo", ["bolt", 0.064], ["heal", 0.0013]], rosary: [2, "clock", ["healAll", 0.0013]], clover: [2, "kill", ["souls", 0.048]], spyglass: [2, "start", ["aimFar", 1], ["charge", 3]],
    hourglass: [3, "kill", ["charge", 11], ["mark", 0.017]], horn: [3, "start", ["rushAll", 34], ["mark", 0.0054]], ember: [3, "special", ["nova", 0.097]], tear: [3, "hurt", ["weak", 2.2]], ruby: [3, "low", ["heal", 0.0093], ["shield", 0.0093]],
    moon: [4, "start", ["shieldAll", 0.0068], ["mark", 0.0035]], storm: [4, "combo", ["nova", 0.06], ["stun", 0.45]], urn: [4, "kill", ["healAll", 0.002], ["souls", 0.025]], medal: [4, "clock", ["taunt", 1.7], ["shieldAll", 0.0006]],
    patron: [5, "special", ["healAll", 0.0014], ["rushAll", 1.1]], seed: [5, "kill", ["nova", 0.17], ["heal", 0.0068]],
  },
  ring: {
    copper: [0, "combo", ["bolt", 0.25]], washer: [0, "hurt", ["heal", 0.0012]], bone: [0, "kill", ["shield", 0.006]], rubber: [0, "kill", ["rush", 87]], cigar: [0, "special", ["shield", 0.0021]], nut: [0, "combo", ["shield", 0.0014]],
    signet: [1, "crit", ["heal", 0.0064]], rope: [1, "dodge", ["shield", 0.0027]], dice: [1, "crit", ["stun", 3.6], ["burn", 0.3]], thimble: [1, "hurt", ["bolt", 0.16]], ticket: [1, "clock", ["souls", 0.022]], wire: [1, "combo", ["heal", 0.0028]], wolf: [1, "start", ["aimWeak", 1], ["rush", 20]],
    mood: [2, "low", ["rush", 52], ["heal", 0.01]], gear: [2, "clock", ["charge", 2.1]], snake: [2, "crit", ["weak", 5.6], ["mark", 0.0069]], ash: [2, "kill", ["burn", 1.5]], knuckle: [2, "combo", ["stun", 2.3]], mirror: [2, "hurt", ["mark", 0.018]],
    wedding: [3, "hurt", ["healAll", 0.00088]], comet: [3, "crit", ["nova", 0.19]], thirst: [3, "crit", ["bolt", 0.21], ["heal", 0.0045]], hand: [3, "dodge", ["charge", 4.5], ["shield", 0.0014]], skull: [3, "low", ["nova", 1.1]], bull: [3, "special", ["taunt", 3], ["shield", 0.0035]], trophy: [3, "start", ["aimStrong", 1], ["mark", 0.008]], fuse: [3, "combo", ["nova", 0.075]], tide: [3, "hurt", ["weak", 1.4], ["heal", 0.0006]],
    crow: [4, "dodge", ["nova", 0.099], ["rush", 4.5]], twins: [4, "special", ["shieldAll", 0.00081], ["mark", 0.00081]], fang: [4, "kill", ["heal", 0.0065], ["rush", 3.2]], gasp: [4, "low", ["fade", 1], ["heal", 0.007]], choir: [4, "special", ["healAll", 0.0014], ["shieldAll", 0.0008]],
    eclipse: [5, "clock", ["nova", 0.082], ["stun", 0.27]], serpent: [5, "crit", ["bolt", 0.31], ["charge", 1.9]], whirlpool: [5, "clock", ["pull", 0.3], ["mark", 0.005]], dawn: [5, "start", ["rushAll", 8], ["shieldAll", 0.005]],
  },
} as const satisfies Record<JewelSlot, Record<string, Entry>>;

export type JewelKey = { [S in JewelSlot]: keyof (typeof CATALOG)[S] }[JewelSlot];
export type Jewel = { key: JewelKey; slot: JewelSlot; rank: number; on: When; does: { what: What; n: number }[] };
export const JEWELS: Jewel[] = JEWEL_SLOTS.flatMap((slot) => Object.entries(CATALOG[slot] as Record<string, Entry>).map(([key, [rank, on, ...does]]): Jewel => ({
  key: key as JewelKey, slot, rank, on, does: does.map(([what, per]) => { const n = per * JEWEL_WORTH[rank]; return { what, n: TIMED.includes(what) ? Math.max(1, Math.round(n)) : n }; }),
})));
const BY_KEY = new Map<string, Jewel>(JEWELS.map((j) => [j.key, j]));
export const jewel = (key: string | undefined) => (key ? BY_KEY.get(key) : undefined);

/** Uma em quantas: a chance de cada raridade a cada item que cai na luta, de Initiate a Ascendant. */
export const JEWEL_ODDS = [90, 220, 650, 2000, 5500] as const;
/** Sorteia uma joia junto com um item. Quase sempre não vem nada. */
export function rollJewel(r: Rng): JewelKey | null {
  let x = rand(r);
  for (let rank = JEWEL_ODDS.length - 1; rank >= 0; rank--) {
    if ((x -= 1 / JEWEL_ODDS[rank]) >= 0) continue;
    const list = JEWELS.filter((j) => j.rank === rank);
    return list[Math.floor(rand(r) * list.length)].key;
  }
  return null;
}

/** Almas por uma joia achada na luta, repetida ou vendida: bem menos que o preço da loja, senão vender joia achada renderia mais que lutar. */
export const foundPrice = (rank: number) => [40, 100, 300, 900, 2500, 8000][rank];

/** O que um herói usa: um colar e um anel. */
export type Worn = Partial<Record<JewelSlot, JewelKey>>;
export const jewelsOf = (w: Worn | undefined): Jewel[] => JEWEL_SLOTS.flatMap((s) => { const j = jewel(w?.[s]); return j && j.slot === s ? [j] : []; });

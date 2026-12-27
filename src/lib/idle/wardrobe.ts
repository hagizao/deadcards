/** O armário: como a carta se veste dentro do jogo. Regras e listas, sem desenho, porque o worker também valida por aqui. */

export const PARTS = ["top", "sleeves", "legs", "shoes", "detail", "hair", "hat", "skin"] as const;
/** Pedaço do boneco que troca de cor. Cada herói tem só os que o desenho dele usa. */
export type Part = (typeof PARTS)[number];
export const HATS = ["cap", "tophat", "witch", "crown", "horns", "halo", "phones"] as const;
export const FACES = ["shades", "mask", "visor"] as const;
export const BACKS = ["cape", "scarf", "wings"] as const;
export const AURAS = ["glow", "sparks", "orbit", "storm", "circuit", "smoke", "souls", "ritual", "fire", "flakes"] as const;
export type Hat = (typeof HATS)[number]; export type Face = (typeof FACES)[number]; export type Back = (typeof BACKS)[number]; export type AuraKind = (typeof AURAS)[number];
/** O que o editor guarda na carta. O que falta fica como o herói é. */
export type Wardrobe = {
  colors?: Partial<Record<Part, string>>; hat?: Hat; face?: Face; back?: Back; hatColor?: string; faceColor?: string; backColor?: string;
  aura?: AuraKind | "none"; auraColor?: string; auraColor2?: string;
};
export type Aura = { kind: AuraKind; c1: string; c2: string; /** Aura padrão de carta comum: mais discreta que a de especial ou escolhida à mão. */ soft: boolean };

/** Cor de cada peça quando ninguém escolheu uma. */
export const GEAR: Record<Hat | Face | Back, string> = { cap: "#c8323a", tophat: "#2a2634", witch: "#4a3a78", crown: "#f0b83a", horns: "#d8c8b0", halo: "#ffe27a", phones: "#e04a5a", shades: "#1c1a26", mask: "#b8303a", visor: "#3ae0ff", cape: "#a8283a", scarf: "#d8a03a", wings: "#e8ecf8" };

/** A aura de cada herói vem do que ele é no Deadlock, nunca da borda ou da arte da carta. */
const HERO_AURA: Record<string, [AuraKind, string, string]> = {
  Abrams: ["ritual", "#ff6a5c", "#ffd23a"], Apollo: ["sparks", "#ff5a5a", "#ffe08a"], Baba: ["smoke", "#7a6aa8", "#c8b8ff"], Bebop: ["circuit", "#a86aff", "#ffd23a"], Billy: ["sparks", "#ff5f98", "#ffd23a"],
  Calico: ["smoke", "#8a5ad8", "#ffb03a"], Celeste: ["orbit", "#9ab4ff", "#fff0a0"], "Deadman Danny": ["sparks", "#ff7a2a", "#ffd04a"], "The Doorman": ["ritual", "#e8b84a", "#c85a70"], Drifter: ["smoke", "#8a2a3a", "#ff5a5a"],
  Dynamo: ["orbit", "#6aa8ff", "#ffe0a0"], Graves: ["souls", "#a8f04a", "#e8ffb8"], "Grey Talon": ["flakes", "#6ff0b4", "#ffffff"], "Nurse Harrow": ["souls", "#ff8ab0", "#ffe0ea"], Haze: ["smoke", "#8a5ae0", "#ffc83a"],
  Holliday: ["sparks", "#f0862a", "#ffdc8a"], Infernus: ["fire", "#ff5a1f", "#ffd23f"], Ivy: ["flakes", "#6ad04a", "#ff9ad0"], Kelvin: ["flakes", "#8ae0ff", "#ffffff"], "Lady Geist": ["souls", "#3affa0", "#d8ffe8"],
  Lash: ["glow", "#3a8aff", "#ffffff"], McGinnis: ["circuit", "#ff9a3a", "#ffe08a"], Mina: ["orbit", "#e0283a", "#ff9aa8"], Mirage: ["smoke", "#e0b060", "#fff0c0"], "Mo & Krill": ["sparks", "#a8703a", "#e8c08a"],
  Paige: ["sparks", "#ffd84a", "#a8f06a"], Paradox: ["orbit", "#ffb84a", "#6ad8ff"], Pocket: ["ritual", "#b06aff", "#ffb0ff"], "Rat King": ["smoke", "#8a9a4a", "#ffb03a"], Rem: ["souls", "#5affe0", "#e8fffa"],
  Seven: ["storm", "#5ac8ff", "#ffffff"], Shiv: ["glow", "#d02a3a", "#ff8a6a"], Silver: ["glow", "#c8d4ff", "#fff6d8"], Sinclair: ["sparks", "#8ad0ff", "#ffc8f0"], Solomon: ["glow", "#f0c04a", "#8ad8c8"],
  Venator: ["glow", "#fff0b0", "#e0a04a"], Victor: ["storm", "#7aff8a", "#e8ffe0"], Vindicta: ["souls", "#8ad0ff", "#e6fbff"], Violet: ["flakes", "#f06a9a", "#5ac8e8"], Viscous: ["orbit", "#4ae05a", "#c8ffc8"],
  Vyper: ["smoke", "#8ad03a", "#e8ff9a"], Warden: ["glow", "#4a8aff", "#ffd23a"], Wraith: ["orbit", "#d83aa0", "#9a6aff"], Yamato: ["smoke", "#7a5aff", "#ffb0e0"],
};
/** A aura que a carta mostra: a escolhida no armário ou, sem escolha, a do herói. */
export function auraOf(card: { hero: string; special?: boolean; skin?: Wardrobe }): Aura | undefined {
  const { skin } = card, own = HERO_AURA[card.hero] ?? (["glow", "#8ad0ff", "#ffffff"] as const);
  if (skin?.aura === "none") return undefined;
  const kind = skin?.aura ?? own[0];
  return { kind, c1: skin?.auraColor ?? own[1], c2: skin?.auraColor2 ?? own[2], soft: !card.special && !skin?.aura };
}

const HEX = /^#[0-9a-f]{6}$/i;
/** Confere um armário vindo de fora: `undefined` é vazio e `null` é inválido. */
export function cleanWardrobe(raw: unknown): Wardrobe | undefined | null {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>, out: Record<string, unknown> = {};
  for (const [key, list] of [["hat", HATS], ["face", FACES], ["back", BACKS], ["aura", [...AURAS, "none"]]] as const) {
    if (o[key] === undefined) continue;
    if (!(list as readonly unknown[]).includes(o[key])) return null;
    out[key] = o[key];
  }
  const color = (v: unknown) => typeof v === "string" && HEX.test(v);
  for (const key of ["hatColor", "faceColor", "backColor", "auraColor", "auraColor2"]) {
    if (o[key] === undefined) continue;
    if (!color(o[key])) return null;
    out[key] = o[key];
  }
  if (o.colors !== undefined) {
    if (typeof o.colors !== "object" || o.colors === null) return null;
    const colors = Object.entries(o.colors).filter(([, v]) => v !== undefined);
    if (colors.some(([k, v]) => !(PARTS as readonly string[]).includes(k) || !color(v))) return null;
    if (colors.length) out.colors = Object.fromEntries(colors);
  }
  return Object.keys(out).length ? (out as Wardrobe) : undefined;
}

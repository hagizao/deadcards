import { pick, rand, type Rng } from "./items";

/**
 * Quem o time enfrenta: os Haunts da selva do Deadlock, nas famílias e nos tiers da wiki, e os raros.
 * Tier I é pequeno e não tem golpe próprio; II e III têm o golpe da família, e o III bate mais forte.
 */

export type Tier = 1 | 2 | 3;
export const SCENES = ["sewer", "theater", "lot"] as const;
export type SceneKey = (typeof SCENES)[number];

/** Golpe preparado, com aviso na tela. Parar o inimigo (sono, pedra, atordoar) cancela. */
export type FoeSkill = "sludge" | "laser" | "boom" | "books" | "rockets" | "mines" | "thorns" | "beam" | "slam" | "serenade" | "crows";
/** Em quem o inimigo bate: quem está na frente, quem está atrás, o mais ferido, o mais forte ou qualquer um. */
export type Hunt = "front" | "back" | "weak" | "strong" | "any";

export type Family = {
  tiers: Tier[];
  /** Sobre a medida do tier. */
  hp: number; atk: number;
  every: number; range: number; melee?: boolean; speed: number; hunt: Hunt; skill?: FoeSkill;
  /** O tier II é bem diferente do I. */
  second?: { range: number; melee: boolean; hunt: Hunt };
};

export const FAMILIES = {
  // saco de lixo de braços compridos; joga lixo tóxico
  ghoul: { tiers: [1, 2, 3], hp: 1, atk: 1, every: 11, range: 20, melee: true, speed: 3.2, hunt: "front", skill: "sludge" },
  // ladrão encapuzado que voa; procura quem está mais ferido
  underhand: { tiers: [1, 2, 3], hp: 0.85, atk: 1.05, every: 15, range: 118, speed: 2.8, hunt: "weak", skill: "laser" },
  // mão que anda nos dedos; pequena e rápida, a II explode ao morrer
  specimen: { tiers: [1, 2], hp: 0.75, atk: 0.75, every: 8, range: 17, melee: true, speed: 4.2, hunt: "front" },
  // marionete de bailarina guiada por uma mão preta
  stagehand: { tiers: [1, 2, 3], hp: 0.95, atk: 1.1, every: 15, range: 122, speed: 2.4, hunt: "any", skill: "laser" },
  // livro voador; a II é uma pilha de livros com carimbo e só bate de perto
  pastdue: { tiers: [1, 2], hp: 0.9, atk: 1, every: 13, range: 112, speed: 3, hunt: "strong", skill: "books", second: { range: 22, melee: true, hunt: "front" } },
  // lanterna de papel que solta fogos
  lantern: { tiers: [2, 3], hp: 0.85, atk: 1, every: 14, range: 130, speed: 2.2, hunt: "back", skill: "rockets" },
  // cogumelo de chapéu; as minas dele cortam a cura pela metade
  shroom: { tiers: [2, 3], hp: 1.15, atk: 0.9, every: 14, range: 94, speed: 1.7, hunt: "front", skill: "mines" },
  // barril com porrete; carrega 4 segundos e explode em volta
  barrel: { tiers: [2, 3], hp: 1.25, atk: 1.1, every: 15, range: 23, melee: true, speed: 2.1, hunt: "front", skill: "boom" },
  // planta de vaso; espeta quem chega perto
  crabbage: { tiers: [1, 2, 3], hp: 1.1, atk: 0.95, every: 14, range: 92, speed: 1.8, hunt: "front", skill: "thorns" },
} satisfies Record<string, Family>;
export type FamilyKey = keyof typeof FAMILIES;

/** Vida, dano, velocidade e almas de cada tier; as almas seguem a proporção do jogo (43, 85 e 189). */
export const TIERS: Record<Tier, { hp: number; atk: number; speed: number; souls: number }> = {
  1: { hp: 36, atk: 5, speed: 1, souls: 1 },
  2: { hp: 76, atk: 7.6, speed: 0.9, souls: 2 },
  3: { hp: 165, atk: 12, speed: 0.75, souls: 4.4 },
};

/** Visitas de vez em quando. O zumbi levanta uma vez; o lobisomem passa pela frente e vai em quem está mais ferido. */
export const RARES = {
  zombie: { hp: 2, atk: 1.2, every: 14, range: 18, melee: true, speed: 1.7, hunt: "front" as Hunt, souls: 6, from: 4, chance: 0.07 },
  werewolf: { hp: 3.4, atk: 1.15, every: 8, range: 20, melee: true, speed: 5.4, hunt: "weak" as Hunt, souls: 12, from: 14, chance: 0.05 },
};
export type RareKey = keyof typeof RARES;
export const isRare = (kind: string): kind is RareKey => kind in RARES;

/** Famílias de cada lugar. */
const HOMES: Record<SceneKey, FamilyKey[]> = {
  sewer: ["ghoul", "ghoul", "underhand", "specimen"],
  theater: ["stagehand", "stagehand", "pastdue", "lantern", "underhand"],
  lot: ["shroom", "barrel", "crabbage", "ghoul"],
};

/** Tamanho do acampamento: no começo só pequenos; os médios chegam por volta da onda 7 e os grandes, da 24. */
export function campSize(r: Rng, wave: number): Tier {
  const big = Math.max(0, Math.min(0.75, (wave - 23) / 50)), mid = Math.max(0, Math.min(1, (wave - 6) / 18)), n = rand(r);
  return n < big ? 3 : n < big + mid ? 2 : 1;
}

/** Um acampamento: uma família só, como no jogo, com o tier mais alto igual ao tamanho dele. */
export function camp(r: Rng, scene: SceneKey, wave: number): { kind: FamilyKey; tier: Tier }[] {
  const size = campSize(r, wave), kind = pick(r, HOMES[scene].filter((k) => (FAMILIES[k].tiers as Tier[]).includes(size)));
  const small = (FAMILIES[kind].tiers as Tier[]).includes(1), n = rand(r);
  const tiers: Tier[] = size === 1 ? (n < 0.5 ? [1, 1, 1] : [1, 1, 1, 1])
    : size === 2 ? (small && n < 0.55 ? [2, 1, 1] : [2, 2])
    : wave > 55 && n < 0.3 ? [3, 3] : small && n < 0.65 ? [3, 2, 1] : [3, 2];
  return tiers.map((tier) => ({ kind, tier }));
}

/** O que o chefão faz, em ordem, e em que ponto da vida ele muda. */
export const BOSS_PLAN: Record<"midboss" | "troubadour", { moves: FoeSkill[]; /** Chama ajudantes e depois se enfurece. */ marks: [number, number]; call: FamilyKey }> = {
  midboss: { moves: ["beam", "slam"], marks: [0.65, 0.3], call: "ghoul" },
  troubadour: { moves: ["serenade", "crows"], marks: [0.6, 0.3], call: "stagehand" },
};

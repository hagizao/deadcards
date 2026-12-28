import type { BossKey, SetKey } from "./items";

/**
 * A jornada: dez locais em ordem, cada um com o seu chefão. Vencer o chefão da última onda abre o próximo.
 * Cada local é um trecho de uma mesma curva de dificuldade (`from` até `to`), e começa um pouco abaixo de onde o anterior terminou.
 */
export const SCENES = ["sewer", "square", "station", "theater", "chinatown", "lot", "avenue", "docks", "cemetery", "park"] as const;
export type SceneKey = (typeof SCENES)[number];

export type Place = { scene: SceneKey; /** Ondas até o chefão final; o último local não acaba. */ waves: number; boss: BossKey; from: number; to: number; /** O conjunto que mais cai ali. */ set: SetKey; /** Chefão da semana: não faz parte da jornada. */ hunt?: true };
export const PLACES: readonly Place[] = [
  { scene: "sewer", waves: 200, boss: "midboss", from: 1, to: 200, set: "rats" },
  { scene: "square", waves: 200, boss: "walker", from: 140, to: 370, set: "baxter" },
  { scene: "station", waves: 200, boss: "gator", from: 290, to: 455, set: "rats" },
  { scene: "theater", waves: 200, boss: "cooke", from: 385, to: 540, set: "coven" },
  { scene: "chinatown", waves: 200, boss: "dragon", from: 480, to: 640, set: "baxter" },
  { scene: "lot", waves: 300, boss: "jersey", from: 570, to: 725, set: "coven" },
  { scene: "avenue", waves: 300, boss: "pardoner", from: 660, to: 805, set: "baxter" },
  { scene: "docks", waves: 300, boss: "adversary", from: 745, to: 870, set: "rats" },
  { scene: "cemetery", waves: 300, boss: "lich", from: 815, to: 930, set: "coven" },
  { scene: "park", waves: Infinity, boss: "midboss", from: 870, to: 1170, set: "baxter" },
  { scene: "park", waves: 100, boss: "king", from: 800, to: 930, set: "rats", hunt: true },
  { scene: "park", waves: 100, boss: "mother", from: 800, to: 930, set: "coven", hunt: true },
];
/** O último local, sem fim: a noite do Maelstrom. */
export const PARK = 9;
/** Os dois chefões da semana, um em cada. */
export const HUNTS = [10, 11] as const;
/** Em quantas ondas do último local a curva anda de `from` a `to`; dali em diante segue no mesmo passo. */
const PARK_SPAN = 600;
/** O chefão do local aparece a cada tantas ondas, com um golpe a mais por vez, e inteiro na última. */
export const BOSS_EVERY = 50;
/** Em que parte do caminho até o próximo chefão o cenário muda: o lugar como ele é, algo errado no ar, e a vizinhança do chefão. */
export const ACTS_AT = [0.36, 0.72] as const;

/** A onda da curva de dificuldade: é ela que dá a força de inimigos, itens e almas. */
export function curveAt(place: number, wave: number): number {
  const { waves, from, to } = PLACES[place], span = Number.isFinite(waves) ? waves : PARK_SPAN;
  return Math.max(1, Math.round(from + ((to - from) * (Math.max(1, wave) - 1)) / (span - 1)));
}

// ---------- pontuação: um número só para "onde a pessoa chegou" ----------

const OFFSETS = PLACES.slice(0, PARK + 1).map((_, i) => PLACES.slice(0, i).reduce((n, p) => n + p.waves, 0));
/** Ondas somadas desde o começo da jornada. Vale para recorde, ranking e conquista. */
export const scoreOf = (place: number, wave: number) => (OFFSETS[place] ?? 0) + wave;
export function spotOf(score: number): { place: number; wave: number } {
  let place = 0;
  while (place < PARK && score > OFFSETS[place + 1]) place++;
  return { place, wave: Math.max(0, score - OFFSETS[place]) };
}
/** Placar curto, "4-130": local e onda. */
export const spotLabel = (score: number) => { const { place, wave } = spotOf(score); return `${place + 1}-${wave}`; };
/** A maior onda da curva que cabe em quem chegou até aqui. */
export const topCurve = (score: number) => { const { place, wave } = spotOf(score); return Math.max(wave ? curveAt(place, wave) : 0, ...PLACES.slice(0, place).map((p) => p.to)); };
/** Onde a jornada alcança esta onda da curva pela primeira vez. */
export function scoreAt(curve: number): number {
  const place = Math.max(0, PLACES.slice(0, PARK).findIndex((p) => p.to >= curve)), at = curve > PLACES[PARK - 1].to ? PARK : place;
  let wave = 1;
  while (curveAt(at, wave) < curve) wave++;
  return scoreOf(at, wave);
}

import type { BossKey, SetKey } from "./items";
import { TOP_LEVEL } from "./level";

/**
 * A jornada: dez locais em ordem, cada um com o seu chefão. Vencer o chefão da última onda abre o próximo.
 * Fora dela há a caçada da semana e o infinito, que atravessa os dez cenários numa run só.
 * Cada local é um trecho de uma mesma curva de dificuldade (`from` até `to`), e começa um pouco abaixo de onde o anterior terminou.
 */
export const SCENES = ["sewer", "square", "station", "theater", "chinatown", "lot", "avenue", "docks", "cemetery", "park"] as const;
export type SceneKey = (typeof SCENES)[number];

export type Place = { scene: SceneKey; /** Ondas até o chefão final. */ waves: number; boss: BossKey; from: number; to: number; /** Quanto tira um golpe do inimigo menor, na primeira e na última onda. */ hit: readonly [number, number]; /** O conjunto que mais cai ali. */ set: SetKey; /** Chefão da semana: não faz parte da jornada. */ hunt?: true; /** O infinito: troca de cenário a cada chefão. */ endless?: true };
export const PLACES: readonly Place[] = [
  { scene: "sewer", waves: 200, boss: "midboss", from: 1, to: 200, hit: [14, 85], set: "rats" },
  { scene: "square", waves: 200, boss: "walker", from: 140, to: 370, hit: [94, 520], set: "baxter" },
  { scene: "station", waves: 200, boss: "gator", from: 290, to: 455, hit: [575, 1650], set: "rats" },
  { scene: "theater", waves: 200, boss: "cooke", from: 385, to: 540, hit: [1820, 4600], set: "coven" },
  { scene: "chinatown", waves: 200, boss: "dragon", from: 480, to: 640, hit: [5100, 11500], set: "baxter" },
  { scene: "lot", waves: 300, boss: "jersey", from: 570, to: 725, hit: [12700, 22500], set: "coven" },
  { scene: "avenue", waves: 300, boss: "pardoner", from: 660, to: 805, hit: [25000, 36500], set: "baxter" },
  { scene: "docks", waves: 300, boss: "adversary", from: 745, to: 870, hit: [40500, 62000], set: "rats" },
  { scene: "cemetery", waves: 300, boss: "lich", from: 815, to: 930, hit: [69000, 112000], set: "coven" },
  { scene: "park", waves: 300, boss: "king", from: 870, to: 1020, hit: [124000, 215000], set: "baxter" },
  // o desafio da semana sobe da Necrópole até a força da onda 262 do infinito e fica nela nas dez últimas ondas (`HUNT_TOP`); o segundo golpe é o de onde ele alcança o infinito
  { scene: "park", waves: 100, boss: "king", from: 800, to: 1349, hit: [80000, 300000], set: "rats", hunt: true },
  { scene: "park", waves: 100, boss: "mother", from: 800, to: 1349, hit: [80000, 300000], set: "coven", hunt: true },
  // o infinito é para quem já venceu tudo: começa na força da onda 250 da noite do Maelstrom e, perto da onda 30, já passou do fim dela. `to` e o segundo golpe são só a régua: quem diz em que onda se chega lá é o `STEEP`
  { scene: "sewer", waves: Infinity, boss: "midboss", from: 995, to: 1245, hit: [300000, 9000000], set: "rats", endless: true },
];
/** O último local: a noite do Maelstrom. */
export const PARK = 9;
/** Os dois chefões da semana, um em cada. */
export const HUNTS = [10, 11] as const;
/** O infinito: sempre da onda 1, com os dez cenários em ordem e o chefão de cada um na última onda dele. */
export const ENDLESS = 12;
/** Ondas de cada cenário do infinito, e quantas dão uma volta inteira. */
export const LEG = 25;
export const LAP = LEG * (PARK + 1);
/** Quanto a curva sobe por onda no infinito e em quantas ondas esse passo dobra. Na jornada cada onda vale perto de meio ponto; aqui começa em 0,8 e só acelera, para sempre haver um fim. */
const STEEP = { per: 0.8, bend: 375 };
const climbed = (wave: number) => { const n = Math.max(0, wave - 1); return STEEP.per * n * (1 + n / STEEP.bend); };
/** Até 1.28 o infinito subia 250 pontos em 1000 ondas. O recorde daquela régua vira a onda com a mesma dificuldade nesta. */
export function steepened(wave: number): number {
  const was = Math.round((250 * (Math.max(1, wave) - 1)) / 999);
  return Math.round(climbed(climbedTo(was))) < was ? climbedTo(was) + 1 : climbedTo(was);
}
/** A última onda do infinito que ainda não passa desta subida. Por conta direta: o número vem do navegador, e contar de um em um travaria o servidor. */
function climbedTo(up: number): number {
  let wave = 1 + Math.max(0, Math.floor((STEEP.bend * (Math.sqrt(1 + (4 * (up + 0.5)) / (STEEP.per * STEEP.bend)) - 1)) / 2));
  while (wave > 1 && Math.round(climbed(wave)) > up) wave--;
  return wave;
}
/** Até que onda do infinito vai quem aguenta esta onda da curva; 0 para quem não aguenta nem a primeira. */
export const endlessAt = (curve: number) => (curve < PLACES[ENDLESS].from ? 0 : climbedTo(curve - PLACES[ENDLESS].from));
/** Em qual cenário do infinito cai esta onda, contando desde o começo. */
export const legOf = (wave: number) => Math.floor((Math.max(1, wave) - 1) / LEG);
/** O local de onde vêm cenário, inimigos, chefão e conjunto desta onda. Só no infinito ele muda no meio da run. */
export const placeAt = (place: number, wave: number) => (place === ENDLESS ? legOf(wave) % (PARK + 1) : place);
export const stageOf = (place: number, wave: number): Place => PLACES[placeAt(place, wave)];
/** Quanto a mais caem os itens de Oracle para cima: 6% por local, e um pouco mais a cada cenário do infinito. Motivo para ir mais longe, sem virar o jogo. */
export const luckAt = (place: number, wave: number) => (place === ENDLESS ? Math.min(2, 1.6 + 0.04 * legOf(wave)) : 1 + 0.06 * Math.min(PARK, place));
/**
 * O que o local dá de experiência: quanto rende em relação ao primeiro, e até que nível rende por inteiro (`xpKept`). Sem isto, treinar para sempre no
 * primeiro local valia o mesmo que seguir viagem. O segundo salta mais, porque quem chega nele cai mais vezes. O chefão da semana vale o local da jornada com a força a que a pessoa já chegou.
 */
export function xpAtPlace(place: number, wave: number, curve: number): { worth: number; full: number } {
  if (place === ENDLESS) return { worth: Math.min(2.2, 1.9 + 0.03 * legOf(wave)), full: TOP_LEVEL };
  const at = PLACES[place].hunt ? Math.max(0, PLACES.slice(0, PARK + 1).filter((p) => p.from <= curve).length - 1) : place;
  return { worth: at ? 1.15 + 0.06 * at : 1, full: Math.min(TOP_LEVEL, 30 + 10 * at) };
}
/** O chefão do local aparece a cada tantas ondas, com um golpe a mais por vez, e inteiro na última. */
export const BOSS_EVERY = 50;
/** Em que parte do caminho até o próximo chefão o cenário muda: o lugar como ele é, algo errado no ar, e a vizinhança do chefão. */
export const ACTS_AT = [0.36, 0.72] as const;

/** Em que onda o desafio da semana chega à força final dele. Dali até o chefão ela não sobe mais. */
export const HUNT_TOP = 91;
/** A onda da curva de dificuldade: é ela que dá a força de inimigos, itens e almas. */
export function curveAt(place: number, wave: number): number {
  const { waves, from, to, hunt } = PLACES[place];
  if (hunt) return Math.round(from + ((to - from) * (Math.min(HUNT_TOP, Math.max(1, wave)) - 1)) / (HUNT_TOP - 1));
  if (place === ENDLESS) return Math.round(from + climbed(wave));
  return Math.max(1, Math.round(from + ((to - from) * (Math.max(1, wave) - 1)) / (waves - 1)));
}

/**
 * O golpe do inimigo menor nesta onda. É uma faixa por local, e não a curva: sobe a cada onda, e cada local já começa acima de onde o anterior parou.
 * Os maiores batem um múltiplo disto (`TIERS`, `CAPTAIN` e `BOSS_PLAN`).
 */
export function hitAt(place: number, wave: number): number {
  const { waves, from, hit: [low, high], hunt } = PLACES[place], end = PLACES[ENDLESS];
  // no infinito, e no desafio da semana depois de alcançá-lo, o golpe sai da curva
  const steep = (up: number) => end.hit[0] * Math.pow(end.hit[1] / end.hit[0], up / (end.to - end.from));
  if (place === ENDLESS) return steep(climbed(wave));
  if (hunt) { const at = curveAt(place, wave); return at >= end.from ? steep(at - end.from) : low * Math.pow(high / low, (at - from) / (end.from - from)); }
  return low * Math.pow(high / low, (Math.max(1, wave) - 1) / (waves - 1));
}

// ---------- pontuação: um número só para "onde a pessoa chegou" ----------

const OFFSETS = PLACES.slice(0, PARK + 2).map((_, i) => PLACES.slice(0, i).reduce((n, p) => n + p.waves, 0));
/** Ondas somadas desde o começo da jornada. Vale para recorde, ranking e conquista. */
export const scoreOf = (place: number, wave: number) => (OFFSETS[place] ?? 0) + wave;
export function spotOf(score: number): { place: number; wave: number } {
  let place = 0;
  while (place < PARK && score > OFFSETS[place + 1]) place++;
  return { place, wave: Math.min(PLACES[place].waves, Math.max(0, score - OFFSETS[place])) };
}
/** A pontuação de quem venceu o último local: a jornada acabou. */
export const FINISHED = scoreOf(PARK + 1, 1);
/** No ranking, o infinito continua de onde a jornada acaba. */
export const endlessScore = (wave: number) => FINISHED + wave;
/** Placar curto, "4-130": local e onda. */
export const spotLabel = (score: number) => { const { place, wave } = spotOf(score); return `${place + 1}-${wave}`; };
/** A maior onda da curva que cabe em quem chegou até aqui. */
export const topCurve = (score: number) => { const { place, wave } = spotOf(score); return Math.max(wave ? curveAt(place, wave) : 0, ...PLACES.slice(0, place).map((p) => p.to)); };
/** Onde a jornada alcança esta onda da curva pela primeira vez. */
export function scoreAt(curve: number): number {
  const place = Math.max(0, PLACES.slice(0, PARK).findIndex((p) => p.to >= curve)), at = curve > PLACES[PARK - 1].to ? PARK : place;
  let wave = 1;
  while (wave < PLACES[at].waves && curveAt(at, wave) < curve) wave++;
  return scoreOf(at, wave);
}
/** Segundos que a tela de vitória do local espera antes de a run seguir sozinha. */
export const HOLD = 15;

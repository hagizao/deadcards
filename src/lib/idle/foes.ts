import { pick, rand, type BossKey, type Rng } from "./items";
import { SCENES, type SceneKey } from "./places";

/**
 * Quem o time enfrenta: os Haunts da selva do Deadlock, nas famílias e nos tiers da wiki, e os raros.
 * Tier I é pequeno e não tem golpe próprio; II e III têm o golpe da família, e o III bate mais forte.
 */

export type Tier = 1 | 2 | 3;
export { SCENES, type SceneKey } from "./places";

/** Golpes antigos, com regra própria no motor, e os que saem da tabela BLOWS. */
export type OldSkill = "sludge" | "laser" | "boom" | "books" | "rockets" | "mines" | "thorns" | "beam" | "slam" | "serenade" | "crows";
/**
 * Um golpe por números. `hit`: quem leva (a frente, a linha de trás, o mais ferido, dois, todos ou cada linha na sua vez).
 * `n` é a força de cada batida, em golpes comuns; `times`, quantas; `gap`, os décimos entre elas; `wait`, até a primeira.
 */
/** Todas as famílias de inimigos comuns. */
export const FAMILY_KEYS = ["ghoul", "underhand", "specimen", "stagehand", "pastdue", "lantern", "shroom", "barrel", "crabbage", "trooper", "rat", "gargoyle", "spawn", "risen", "rift"] as const;
export type FamilyKey = (typeof FAMILY_KEYS)[number];
export type Blow = {
  windup: number; hit: "front" | "back" | "weak" | "two" | "all" | "lines"; n: number; times?: number; gap?: number; wait?: number;
  /** Prende, corta a cura, enfraquece (em décimos), puxa para a frente. */
  stun?: number; sore?: number; weak?: number; pull?: number;
  /** Cura quem bateu ou o bando todo, em parte da vida. Rouba almas. Chama ajuda da família. */
  drink?: number; mend?: number; steal?: boolean; call?: { kind: FamilyKey; tier: Tier; many: number };
};
export const BLOWS = {
  // famílias
  volley: { windup: 11, hit: "front", n: 0.5, times: 3, gap: 2, wait: 3 },
  banner: { windup: 14, hit: "front", n: 0, mend: 0.14 },
  steal: { windup: 9, hit: "front", n: 0.6, wait: 1, steal: true },
  pipe: { windup: 14, hit: "two", n: 0.3, times: 4, gap: 2, wait: 6, stun: 4 },
  rubble: { windup: 14, hit: "two", n: 1.25, wait: 6, stun: 5 },
  lure: { windup: 13, hit: "back", n: 0.9, wait: 3, stun: 9, pull: 62 },
  grip: { windup: 13, hit: "front", n: 0.5, times: 3, gap: 4, wait: 2, stun: 13 },
  grave: { windup: 14, hit: "front", n: 1.1, wait: 4, call: { kind: "risen", tier: 1, many: 1 } },
  flare: { windup: 10, hit: "front", n: 0.24, times: 3, gap: 3, wait: 3 },
  gnaw: { windup: 8, hit: "front", n: 0.24, times: 3, gap: 2, sore: 40 },
  quake: { windup: 13, hit: "two", n: 0.8, wait: 2, stun: 4 },
  spit: { windup: 10, hit: "back", n: 0.6, wait: 4, weak: 15 },
  clutch: { windup: 11, hit: "front", n: 0.5, wait: 1, stun: 6 },
  bonethrow: { windup: 10, hit: "back", n: 0.7, wait: 4 },
  riftbolt: { windup: 12, hit: "lines", n: 0.5, wait: 2, gap: 3 },
  // Walker
  heatray: { windup: 17, hit: "front", n: 0.55, times: 6, gap: 3, wait: 1 },
  stomp: { windup: 15, hit: "all", n: 0.95, wait: 1, stun: 6 },
  meteor: { windup: 18, hit: "all", n: 0.36, times: 4, gap: 4, wait: 5 },
  // Jacaré Branco
  tail: { windup: 13, hit: "all", n: 1.05, wait: 2 },
  bite: { windup: 14, hit: "front", n: 0.62, times: 4, gap: 5, wait: 1, stun: 20 },
  // George Frederick Cooke
  headthrow: { windup: 14, hit: "all", n: 0.5, times: 2, gap: 9, wait: 4 },
  lights: { windup: 16, hit: "all", n: 0.42, times: 3, gap: 5, wait: 5, stun: 6 },
  // Dragão do Festival
  swoop: { windup: 16, hit: "all", n: 0.3, times: 4, gap: 3, wait: 3 },
  bell: { windup: 18, hit: "all", n: 0.5, wait: 3, stun: 14 },
  // Diabo de Jersey
  dive: { windup: 13, hit: "back", n: 2.1, wait: 4, stun: 6 },
  scream: { windup: 15, hit: "all", n: 0.6, wait: 3, sore: 90 },
  // Simon Pardoner
  drain: { windup: 15, hit: "weak", n: 0.42, times: 5, gap: 3, wait: 1, drink: 0.05 },
  bats: { windup: 14, hit: "all", n: 0.22, times: 5, gap: 3, wait: 3 },
  // O Adversário
  tentacles: { windup: 16, hit: "lines", n: 1.35, wait: 2, gap: 6 },
  darkness: { windup: 17, hit: "all", n: 0.85, wait: 5, weak: 40 },
  // A Lich
  curse: { windup: 14, hit: "weak", n: 0.34, times: 7, gap: 5, wait: 3, sore: 60 },
  raise: { windup: 16, hit: "front", n: 0, call: { kind: "risen", tier: 2, many: 2 } },
  // Hidden King
  gore: { windup: 16, hit: "two", n: 1.5, wait: 3, stun: 7 },
  pyre: { windup: 18, hit: "all", n: 0.3, times: 5, gap: 4, wait: 3 },
  court: { windup: 15, hit: "front", n: 0, call: { kind: "trooper", tier: 2, many: 2 } },
  // Archmother
  shards: { windup: 15, hit: "all", n: 0.34, times: 4, gap: 3, wait: 4 },
  blueflame: { windup: 17, hit: "front", n: 0.5, times: 7, gap: 3, wait: 1 },
  petrify: { windup: 18, hit: "all", n: 0.4, wait: 3, stun: 13 },
  // o golpe final de cada chefão: sai quando ele se enfurece, e daí em diante entra na roda
  roar: { windup: 13, hit: "all", n: 0.4, wait: 3, stun: 9 },
  sweep: { windup: 17, hit: "all", n: 0.2, times: 6, gap: 3, wait: 2 },
  flood: { windup: 15, hit: "all", n: 0.28, times: 3, gap: 4, wait: 5, weak: 25 },
  curtain: { windup: 15, hit: "two", n: 1, wait: 6, stun: 7 },
  crackers: { windup: 13, hit: "all", n: 0.14, times: 8, gap: 2, wait: 3 },
  joke: { windup: 16, hit: "all", n: 0.5, wait: 6, weak: 35 },
  mesmer: { windup: 15, hit: "back", n: 0.75, wait: 5, stun: 15 },
  whirl: { windup: 17, hit: "back", n: 1, wait: 6, pull: 62, stun: 6 },
  jars: { windup: 15, hit: "all", n: 0.28, times: 3, gap: 5, wait: 5, sore: 50 },
  splinters: { windup: 16, hit: "all", n: 0.26, times: 5, gap: 3, wait: 4 },
  shatter: { windup: 17, hit: "lines", n: 1, wait: 4, gap: 5 },
  // a segunda vida dos Patronos, como na wiki: pulsos sem parar e a explosão lenta do poço, que amaldiçoa
  pulse: { windup: 7, hit: "all", n: 0.18, times: 3, gap: 5, wait: 1 },
  pit: { windup: 30, hit: "all", n: 1.1, wait: 2, sore: 70, weak: 25 },
  // os raros: cada um tem um golpe só dele, que toma o palco
  horde: { windup: 15, hit: "all", n: 0.5, times: 2, gap: 5, wait: 5, stun: 5, call: { kind: "risen", tier: 1, many: 2 } },
  bluejump: { windup: 12, hit: "two", n: 0.7, times: 3, gap: 5, wait: 5, stun: 5 },
  moonhunt: { windup: 13, hit: "weak", n: 0.55, times: 5, gap: 2, wait: 4, sore: 50, drink: 0.06 },
  mirrors: { windup: 16, hit: "lines", n: 1.2, wait: 6, gap: 5, sore: 60 },
  colossus: { windup: 18, hit: "two", n: 1.9, wait: 6, stun: 9 },
  omen: { windup: 16, hit: "all", n: 0.32, times: 4, gap: 4, wait: 5, weak: 35 },
  ghosttrain: { windup: 19, hit: "all", n: 0.36, times: 4, gap: 2, wait: 9, stun: 8 },
  sandstorm: { windup: 16, hit: "all", n: 0.19, times: 8, gap: 3, wait: 4, weak: 25, sore: 40 },
  // o curandeiro de um bando
  patch: { windup: 12, hit: "front", n: 0, mend: 0.16 },
} satisfies Record<string, Blow>;
/** Golpe preparado, com aviso na tela. Parar o inimigo (sono, pedra, atordoar) cancela. */
export type FoeSkill = OldSkill | keyof typeof BLOWS;
export const isBlow = (k: FoeSkill): k is keyof typeof BLOWS => k in BLOWS;

/**
 * Quem um caçador procura em vez da linha da frente: a última linha, o Suporte (sem ele, a última linha) ou o mais ferido.
 * Todo lugar tem pelo menos uma família assim, para ninguém na retaguarda ficar em paz. Provocar chama todos de volta.
 */
export type Hunt = "back" | "support" | "weak";

export type Family = {
  tiers: Tier[];
  /** Sobre a medida do tier. */
  hp: number; atk: number;
  every: number; range: number; melee?: boolean; speed: number; skill?: FoeSkill; hunt?: Hunt; /** Parte da vida que recupera a cada golpe que acerta. */ leech?: number;
  /** O tier II é bem diferente do I. */
  second?: { range: number; melee: boolean };
  /** Alcance e golpe de cada tier, quando mudam. */
  each?: Partial<Record<Tier, { range?: number; melee?: boolean; skill?: FoeSkill; speed?: number; hunt?: Hunt; leech?: number }>>;
};

export const FAMILIES = {
  // saco de lixo de braços compridos; joga lixo tóxico
  ghoul: { tiers: [1, 2, 3], hp: 1, atk: 1, every: 11, range: 20, melee: true, speed: 3.2, skill: "sludge", each: { 3: { leech: 0.025 } } },
  // ladrão encapuzado que voa por cima da frente e atira no Suporte
  underhand: { tiers: [1, 2, 3], hp: 0.85, atk: 1.05, every: 15, range: 118, speed: 2.8, skill: "laser", hunt: "support" },
  // mão que anda nos dedos; pequena e rápida, passa por baixo de todos até a última linha, e a II explode ao morrer
  specimen: { tiers: [1, 2], hp: 0.75, atk: 0.75, every: 8, range: 17, melee: true, speed: 4.2, hunt: "back" },
  // marionete de bailarina guiada por uma mão preta; dança para quem está atrás
  stagehand: { tiers: [1, 2, 3], hp: 0.95, atk: 1.1, every: 15, range: 122, speed: 2.4, skill: "laser", hunt: "back" },
  // livro voador; a II é uma pilha de livros com carimbo e só bate de perto
  pastdue: { tiers: [1, 2], hp: 0.9, atk: 1, every: 13, range: 112, speed: 3, skill: "books", second: { range: 22, melee: true } },
  // lanterna de papel que solta fogos
  lantern: { tiers: [2, 3], hp: 0.85, atk: 1, every: 14, range: 130, speed: 2.2, skill: "rockets" },
  // cogumelo de chapéu; as minas dele cortam a cura pela metade, e ele as joga no Suporte
  shroom: { tiers: [2, 3], hp: 1.15, atk: 0.9, every: 14, range: 94, speed: 1.7, skill: "mines", hunt: "support" },
  // barril com porrete; carrega 4 segundos e explode em volta
  barrel: { tiers: [2, 3], hp: 1.25, atk: 1.1, every: 15, range: 23, melee: true, speed: 2.1, skill: "boom" },
  // planta de vaso; espeta quem chega perto
  crabbage: { tiers: [1, 2, 3], hp: 1.1, atk: 0.95, every: 14, range: 92, speed: 1.8, skill: "thorns" },
  // autômato de patrulha: vela na cabeça bate de perto, lampião atira, o do estandarte cura os outros
  trooper: { tiers: [1, 2, 3], hp: 0.95, atk: 1, every: 12, range: 20, melee: true, speed: 3, each: { 1: { skill: "flare" }, 2: { range: 118, melee: false, skill: "volley" }, 3: { range: 96, melee: false, skill: "banner" } } },
  // rato que corre e morde, rato de cartola que rouba almas, flautista que fica atrás e manda os ratos; quando ele cai, os dois que andam com ele continuam
  rat: { tiers: [1, 2, 3], hp: 0.85, atk: 0.95, every: 9, range: 17, melee: true, speed: 4.4, each: { 1: { skill: "gnaw" }, 2: { skill: "steal", hunt: "weak" }, 3: { range: 98, melee: false, skill: "pipe", speed: 2.6 } } },
  // estátua: a pequena voa, a média é de pedra até quebrar a casca, a de catedral joga pedaços da fachada
  gargoyle: { tiers: [1, 2, 3], hp: 1.05, atk: 1, every: 13, range: 22, melee: true, speed: 2.6, each: { 1: { range: 108, melee: false, speed: 3.4, hunt: "back" }, 2: { skill: "quake" }, 3: { range: 104, melee: false, skill: "rubble" } } },
  // polvinho que cospe, mergulhador possuído que puxa com a lanterna, brutamontes de tentáculos que segura a frente
  spawn: { tiers: [1, 2, 3], hp: 1, atk: 0.95, every: 11, range: 19, melee: true, speed: 3, each: { 1: { skill: "spit" }, 2: { range: 112, melee: false, skill: "lure" }, 3: { skill: "grip", leech: 0.03 } } },
  // mão que sai da terra, esqueleto que levanta uma vez, coveiro com pá e lampião
  risen: { tiers: [1, 2, 3], hp: 0.9, atk: 1.05, every: 12, range: 19, melee: true, speed: 2.5, each: { 1: { skill: "clutch", hunt: "support" }, 2: { skill: "bonethrow" }, 3: { range: 90, melee: false, skill: "grave" } } },
  // os Troopers da noite do Maelstrom: maiores e pretos
  rift: { tiers: [1, 2, 3], hp: 1.05, atk: 1.05, every: 12, range: 20, melee: true, speed: 3, each: { 1: { skill: "flare" }, 2: { range: 118, melee: false, skill: "riftbolt" }, 3: { range: 96, melee: false, skill: "banner" } } },
} satisfies Record<FamilyKey, Family>;

/** Vida, dano, velocidade e almas de cada tier; as almas seguem a proporção do jogo (43, 85 e 189). */
export const TIERS: Record<Tier, { hp: number; atk: number; speed: number; souls: number }> = {
  1: { hp: 36, atk: 1, speed: 1, souls: 1 },
  2: { hp: 76, atk: 1.7, speed: 0.9, souls: 2 },
  3: { hp: 165, atk: 3, speed: 0.75, souls: 4.4 },
};

/**
 * Visitas de vez em quando, sozinhas e bem mais fortes que um bando: cada uma chega mais adiante na jornada (`from`) e tem um golpe só dela.
 * O zumbi levanta uma vez, o lobisomem se cura a cada mordida e a armadura chega de escudo.
 */
type Rare = { hp: number; atk: number; every: number; range: number; melee?: boolean; speed: number; souls: number; from: number; skill: FoeSkill; hunt?: Hunt; leech?: number; /** Parte da vida que vem de escudo. */ shield?: number };
export const RARE_KEYS = ["zombie", "jack", "werewolf", "mary", "armor", "mothman", "conductor", "mummy"] as const;
export type RareKey = (typeof RARE_KEYS)[number];
export const RARES: Record<RareKey, Rare> = {
  zombie: { hp: 2.6, atk: 1.3, every: 13, range: 18, melee: true, speed: 1.7, souls: 8, from: 4, skill: "horde" },
  jack: { hp: 3.2, atk: 1.35, every: 10, range: 20, melee: true, speed: 5, souls: 10, from: 10, skill: "bluejump", hunt: "back" },
  werewolf: { hp: 4.4, atk: 1.35, every: 8, range: 20, melee: true, speed: 5.4, souls: 15, from: 14, skill: "moonhunt", leech: 0.05 },
  mary: { hp: 3.8, atk: 1.6, every: 14, range: 116, speed: 2.4, souls: 15, from: 22, skill: "mirrors", hunt: "support" },
  armor: { hp: 5.2, atk: 1.9, every: 17, range: 26, melee: true, speed: 2.2, souls: 18, from: 32, skill: "colossus", shield: 0.3 },
  mothman: { hp: 4.8, atk: 1.7, every: 12, range: 112, speed: 3.2, souls: 18, from: 42, skill: "omen", hunt: "weak" },
  conductor: { hp: 5.6, atk: 1.8, every: 15, range: 108, speed: 2.2, souls: 20, from: 54, skill: "ghosttrain" },
  mummy: { hp: 6.4, atk: 1.7, every: 14, range: 94, speed: 1.9, souls: 22, from: 66, skill: "sandstorm", leech: 0.02 },
};
/** Chance de uma onda comum trazer um raro, e de quanto em quanto tempo ele solta o golpe, em décimos. */
export const RARE_VISIT = { chance: 0.13, first: [22, 40], again: [55, 80] } as const;
export const isRare = (kind: string): kind is RareKey => kind in RARES;

/** Famílias de cada lugar: a primeira é a dona da casa, e aparece bem mais. */
const HOMES: Record<SceneKey, FamilyKey[]> = {
  sewer: ["ghoul", "underhand", "specimen"],
  square: ["trooper", "underhand", "pastdue"],
  station: ["rat", "specimen", "pastdue"],
  theater: ["stagehand", "pastdue", "lantern"],
  chinatown: ["lantern", "stagehand", "barrel"],
  lot: ["shroom", "crabbage", "barrel"],
  avenue: ["gargoyle", "underhand", "stagehand"],
  docks: ["spawn", "barrel", "specimen"],
  cemetery: ["risen", "ghoul", "crabbage"],
  park: ["rift", "gargoyle", "spawn", "risen", "rat"],
};
/** Quanto dos acampamentos é da dona da casa. */
const HOST = 0.55;
export const livesIn = (kind: FamilyKey) => SCENES.filter((s) => HOMES[s].includes(kind));
export const hostOf = (scene: SceneKey) => HOMES[scene][0];

/** Tamanho do acampamento: no começo só pequenos; os médios chegam por volta da onda 7 e os grandes, da 24. */
export function campSize(r: Rng, wave: number): Tier {
  const big = Math.max(0, Math.min(0.75, (wave - 23) / 50)), mid = Math.max(0, Math.min(1, (wave - 6) / 18)), n = rand(r);
  return n < big ? 3 : n < big + mid ? 2 : 1;
}

/** Um acampamento: uma família só, como no jogo, com o tier mais alto igual ao tamanho dele. */
export function camp(r: Rng, scene: SceneKey, wave: number): { kind: FamilyKey; tier: Tier }[] {
  const size = campSize(r, wave), fit = HOMES[scene].filter((k) => (FAMILIES[k].tiers as Tier[]).includes(size)), kind = fit[0] === hostOf(scene) && rand(r) < HOST ? fit[0] : pick(r, fit);
  const small = (FAMILIES[kind].tiers as Tier[]).includes(1), n = rand(r);
  const tiers: Tier[] = size === 1 ? (n < 0.5 ? [1, 1, 1] : [1, 1, 1, 1])
    : size === 2 ? (small && n < 0.55 ? [2, 1, 1] : [2, 2])
    : wave > 55 && n < 0.3 ? [3, 3] : small && n < 0.65 ? [3, 2, 1] : [3, 2];
  return tiers.map((tier) => ({ kind, tier }));
}

export type BossPlan = { hp: number; atk: number; every: number; range: number; melee?: boolean; speed: number; /** Parte da vida que vem de escudo; quebrado, ele fica exposto. */ shield?: number; moves: FoeSkill[]; /** O golpe final, que só sai com ele enfurecido. */ last?: FoeSkill; /** Os golpes da segunda vida, de quem tem duas; o final só sai nela. */ second?: FoeSkill[]; leech?: number; /** Chama ajudantes e depois se enfurece. */ marks: [number, number]; call: FamilyKey };
/** Os chefões. A cada aparição no local ele usa um golpe a mais da lista; o golpe final vem com a fúria, em qualquer aparição. */
export const BOSS_PLAN: Record<BossKey, BossPlan> = {
  midboss: { hp: 520, atk: 4, every: 17, range: 135, speed: 1.8, shield: 0.1, moves: ["beam", "slam"], last: "roar", marks: [0.65, 0.3], call: "ghoul" },
  walker: { hp: 560, atk: 4, every: 19, range: 128, speed: 1.6, shield: 0.12, moves: ["stomp", "heatray", "meteor"], last: "sweep", marks: [0.65, 0.3], call: "trooper" },
  gator: { hp: 540, atk: 4.2, every: 14, range: 34, melee: true, speed: 3, moves: ["tail", "bite"], last: "flood", marks: [0.6, 0.35], call: "rat" },
  cooke: { hp: 490, atk: 3.7, every: 13, range: 120, speed: 2, moves: ["headthrow", "lights"], last: "curtain", marks: [0.6, 0.3], call: "stagehand" },
  dragon: { hp: 520, atk: 3.8, every: 14, range: 126, speed: 2.4, moves: ["swoop", "bell"], last: "crackers", marks: [0.65, 0.3], call: "lantern" },
  jersey: { hp: 500, atk: 4, every: 12, range: 40, melee: true, speed: 3.4, moves: ["dive", "scream"], last: "joke", marks: [0.6, 0.3], call: "crabbage" },
  pardoner: { hp: 500, atk: 3.8, every: 13, range: 118, speed: 2.2, leech: 0.004, moves: ["bats", "drain"], last: "mesmer", marks: [0.6, 0.3], call: "gargoyle" },
  adversary: { hp: 560, atk: 3.9, every: 16, range: 132, speed: 1.6, shield: 0.1, moves: ["tentacles", "darkness"], last: "whirl", marks: [0.65, 0.3], call: "spawn" },
  lich: { hp: 530, atk: 3.8, every: 15, range: 126, speed: 1.8, shield: 0.12, moves: ["curse", "raise"], last: "jars", marks: [0.65, 0.3], call: "risen" },
  // os dois Patronos têm duas vidas, então cada uma é menor
  king: { hp: 390, atk: 4.1, every: 15, range: 124, speed: 1.8, shield: 0.08, moves: ["gore", "pyre", "court"], second: ["pulse", "pit"], last: "splinters", marks: [0.65, 0.35], call: "trooper" },
  mother: { hp: 390, atk: 4, every: 16, range: 130, speed: 1.7, shield: 0.08, moves: ["shards", "blueflame", "petrify"], second: ["pulse", "pit"], last: "shatter", marks: [0.65, 0.35], call: "rift" },
  troubadour: { hp: 480, atk: 3.5, every: 11, range: 122, speed: 2.2, moves: ["serenade", "crows"], marks: [0.6, 0.3], call: "stagehand" },
};
export const isBig = (kind: string): kind is BossKey => kind in BOSS_PLAN;
/** O capitão: um grandão da família do local. */
export const CAPTAIN = { hp: 400, atk: 3.5 };
export const topTier = (kind: FamilyKey) => Math.max(...FAMILIES[kind].tiers) as Tier;
/** O que vale para um tier da família. */
export const traitsOf = (kind: FamilyKey, tier: Tier): Family => { const f: Family = FAMILIES[kind]; return { ...f, ...(tier > 1 && f.second), ...f.each?.[tier] }; };
/** De quem o capitão chama ajuda e o que ele solta. */
export const planOf = (kind: string): Pick<BossPlan, "moves" | "last" | "second" | "marks" | "call"> => { if (isBig(kind)) return BOSS_PLAN[kind]; const k = kind as FamilyKey; return { moves: [traitsOf(k, topTier(k)).skill ?? "slam"], marks: [0.55, 0.25], call: k }; };
/** Os que voltam um atrás do outro no último local. */
export const RETURNS: readonly BossKey[] = ["midboss", "walker", "gator", "cooke", "dragon", "jersey", "pardoner", "adversary", "lich"];

import { rand, type Rng } from "./items";
import { SCENES, type SceneKey } from "./places";

/** Peças que enfeitam o perfil: fundo, efeito em volta da carta, moldura da carta e moldura da foto. Só dados: a loja, o save e o worker usam daqui. */
export const FLAIR_KINDS = ["bg", "fx", "mount", "frame"] as const;
export type FlairKind = (typeof FLAIR_KINDS)[number];

/** Raridade de cada peça, de 0 (Initiate) a 4 (Ascendant). O lendário é um só, o fundo do Maelstrom, e só sai da forja. */
const CATALOG = {
  bg: { roof: 2, snow: 3, aurora: 4, maelstrom: 5 },
  fx: { dust: 0, leaves: 0, rain: 1, snowfall: 1, notes: 1, embers: 2, petals: 2, bats: 3, souls: 3, lanterns: 3, storm: 4, ravens: 4 },
  mount: { planks: 0, rope: 0, deco: 1, iron: 1, marquee: 2, stage: 2, crypt: 3, neon: 3, dragon: 4, antlers: 4 },
  frame: { wood: 0, film: 0, brass: 1, bulbs: 1, vine: 2, cogs: 2, bone: 3, glass: 3, crown: 4, kraken: 4 },
} as const;
export type Bg = keyof typeof CATALOG.bg; export type CardFx = keyof typeof CATALOG.fx; export type CardMount = keyof typeof CATALOG.mount; export type PhotoFrame = keyof typeof CATALOG.frame;
/** Fundo de um local vencido: não fica guardado, sai do recorde. O último local não acaba, então não tem o dele. */
export type PlaceBg = Exclude<SceneKey, "park">;
export const PLACE_BGS = SCENES.slice(0, -1) as PlaceBg[];
export type FlairId = `bg:${Bg}` | `fx:${CardFx}` | `mount:${CardMount}` | `frame:${PhotoFrame}`;
export type Flair = { id: FlairId; kind: FlairKind; key: Bg | CardFx | CardMount | PhotoFrame; rank: number };

export const FLAIRS: readonly Flair[] = FLAIR_KINDS.flatMap((kind) => Object.entries(CATALOG[kind]).map(([key, rank]) => ({ id: `${kind}:${key}`, kind, key, rank }) as Flair));
const BY_ID = new Map<string, Flair>(FLAIRS.map((f) => [f.id, f]));
export const flair = (id: string) => BY_ID.get(id);
export const LEGEND_BG: FlairId = "bg:maelstrom";
/** O que a loja vende e as runs derrubam: tudo menos o lendário. */
export const FLAIR_POOL = FLAIRS.filter((f) => f.rank < 5);

/** Uma em quantas: a chance de cada raridade a cada item que cai na luta. Três vezes mais raro que cosmético, porque são poucas peças. */
export const FLAIR_ODDS = [180, 450, 1350, 3900, 10_800] as const;
export function rollFlair(r: Rng): FlairId | null {
  let x = rand(r);
  for (let rank = FLAIR_ODDS.length - 1; rank >= 0; rank--) {
    if ((x -= 1 / FLAIR_ODDS[rank]) >= 0) continue;
    const list = FLAIR_POOL.filter((f) => f.rank === rank);
    return list[Math.floor(rand(r) * list.length)].id;
  }
  return null;
}
/** Almas por uma peça repetida, como nos cosméticos. */
export const flairPrice = (f: Flair) => [40, 100, 300, 900, 2500, 8000][f.rank];

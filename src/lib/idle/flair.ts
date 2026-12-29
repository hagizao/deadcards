import { rand, type Rng } from "./items";
import { HUNTS, PLACES, SCENES, type SceneKey } from "./places";

/** Peças que enfeitam o perfil: fundo, efeito em volta da carta, moldura da carta e moldura da foto. Só dados: a loja, o save e o worker usam daqui. */
export const FLAIR_KINDS = ["bg", "fx", "mount", "frame"] as const;
export type FlairKind = (typeof FLAIR_KINDS)[number];

/** Raridade de cada peça, de 0 (Initiate) a 4 (Ascendant). O lendário é um só, o fundo do Maelstrom, e só sai da forja. */
const CATALOG = {
  bg: { diner: 1, roof: 2, blossom: 2, beacon: 2, snow: 3, library: 3, fair: 3, aurora: 4, deep: 4, maelstrom: 5 },
  fx: { dust: 0, leaves: 0, rain: 1, snowfall: 1, notes: 1, embers: 2, petals: 2, bats: 3, souls: 3, lanterns: 3, storm: 4, ravens: 4 },
  mount: { rope: 0, planks: 0, sewer: 1, marquee: 1, gator: 2, stage: 2, dragon: 2, jersey: 3, iron: 3, abyss: 3, crypt: 4, antlers: 4, mother: 4, deco: 4, neon: 4 },
  frame: { wood: 0, bulbs: 0, cogs: 1, film: 1, brass: 2, vine: 2, glass: 3, kraken: 3, bone: 4, crown: 4 },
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
/** O que a loja vende e as runs derrubam: os fundos e os efeitos, menos o lendário. Moldura não se compra nem cai: cada uma é de um chefão. */
export const FLAIR_POOL = FLAIRS.filter((f) => f.rank < 5 && (f.kind === "bg" || f.kind === "fx"));

/** De onde vem cada moldura: a onda de um local, o recorde no infinito ou a caçada da semana. */
export type Trophy = { place: number; wave: number } | { endless: number } | { hunt: number };
/** O chefão final de cada local dá a moldura dele; os primeiros da jornada e os grandes do infinito também dão uma. */
const MOUNTS: Record<CardMount, Trophy> = {
  rope: { place: 0, wave: 50 }, planks: { place: 1, wave: 50 }, sewer: last(0), marquee: last(1), gator: last(2), stage: last(3), dragon: last(4), jersey: last(5), iron: last(6), abyss: last(7), crypt: last(8), antlers: last(9),
  mother: { hunt: HUNTS[1] }, deco: { endless: 200 }, neon: { endless: 500 },
};
/** A moldura da foto sai do chefe do meio do caminho, na onda 100. */
const FRAMES: PhotoFrame[] = ["wood", "bulbs", "cogs", "film", "brass", "vine", "glass", "kraken", "bone", "crown"];
export const TROPHIES = new Map<FlairId, Trophy>([...Object.entries(MOUNTS).map(([k, at]) => [`mount:${k}` as FlairId, at] as const), ...FRAMES.map((k, place) => [`frame:${k}` as FlairId, { place, wave: 100 }] as const)]);
function last(place: number): Trophy { return { place, wave: PLACES[place].waves }; }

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

import { FORGE } from "./forge";
import { FLAIRS, LEGEND_BG, PLACE_BGS, flair, flairPrice, type Bg, type CardFx, type FlairId, type PhotoFrame, type PlaceBg } from "./flair";
import { MARKS, MARK_STEPS, markReached, markValue, type Mark } from "./goals";
import { PARK, scoreOf, spotOf } from "./places";
import type { Save } from "./save";

/** O perfil que a pessoa monta no jogo: o que usa, os títulos que conquistou e as três conquistas em destaque. */
export type AnyBg = Bg | PlaceBg;
export type Front = { bg?: AnyBg; fx?: CardFx; frame?: PhotoFrame; title?: Title; marks?: Mark[] };
export const FRONT_MARKS = 3;

const life = (k: "kills" | "bosses" | "chests" | "contracts" | "hunts", n: number) => (s: Save) => (s.life?.[k] ?? 0) >= n;
const beat = (place: number) => (s: Save) => spotOf(s.far ?? 0).place > place;
const again = (s: Save) => Object.values(s.cards ?? {}).some((c) => (c.again ?? 0) > 0);
// o nível volta para 1 no recomeço: a conquista já recebida guarda que a pessoa esteve lá
const level = (n: number) => (s: Save) => markValue(s, "level") >= n || MARK_STEPS.level[(s.marks?.level ?? 0) - 1] >= n;
/** Vinte títulos, todos de conquista: nenhum é vendido nem cai na luta. */
const EARN = {
  sewer: beat(0), square: beat(1), station: beat(2), theater: beat(3), chinatown: beat(4), lot: beat(5), avenue: beat(6), docks: beat(7), cemetery: beat(8),
  maelstrom: (s: Save) => (s.far ?? 0) >= scoreOf(PARK, 100), hunt: life("hunts", 1),
  // recomeçar pede nível 50, então quem recomeçou já passou por ele
  veteran: (s: Save) => level(50)(s) || again(s), legend: level(100), reborn: again,
  kills: life("kills", 100_000), bosses: life("bosses", 500), chests: life("chests", 50), contracts: life("contracts", 100),
  looks: (s: Save) => (s.looks?.length ?? 0) >= 30, jewels: (s: Save) => (s.jewels?.length ?? 0) >= 15,
} as const;
export type Title = keyof typeof EARN;
export const TITLES = Object.keys(EARN) as Title[];
export const hasTitle = (s: Save, k: Title) => EARN[k](s);

const isPlace = (k: string): k is PlaceBg => (PLACE_BGS as string[]).includes(k);
/** Todos os fundos, na ordem da tela: os locais da jornada e depois os outros. */
export const ALL_BGS: AnyBg[] = [...PLACE_BGS, ...FLAIRS.filter((f) => f.kind === "bg").map((f) => f.key as Bg)];
export const hasFlair = (s: Save, id: string) => !!s.flair?.includes(id as FlairId);
export const hasBg = (s: Save, k: string) => (isPlace(k) ? spotOf(s.far ?? 0).place > PLACE_BGS.indexOf(k) : hasFlair(s, `bg:${k}`));

/** Só o que existe e é da pessoa. */
export function cleanFront(s: Save): Front | undefined {
  const f = s.front;
  if (!f || typeof f !== "object") return undefined;
  const marks = Array.isArray(f.marks) ? [...new Set(f.marks)].filter((k) => MARKS.includes(k) && markReached(s, k) > 0).slice(0, FRONT_MARKS) : [];
  const out: Front = {
    ...(typeof f.bg === "string" && hasBg(s, f.bg) && { bg: f.bg }), ...(typeof f.fx === "string" && hasFlair(s, `fx:${f.fx}`) && { fx: f.fx }),
    ...(typeof f.frame === "string" && hasFlair(s, `frame:${f.frame}`) && { frame: f.frame }), ...(TITLES.includes(f.title!) && hasTitle(s, f.title!) && { title: f.title }), ...(marks.length > 0 && { marks }),
  };
  return Object.keys(out).length ? out : undefined;
}
export const cleanFlair = (raw: unknown): FlairId[] | undefined => { const own = Array.isArray(raw) ? [...new Set(raw)].filter((id): id is FlairId => typeof id === "string" && !!flair(id)) : []; return own.length ? own : undefined; };

/** Guarda uma peça de perfil. Repetida vira almas. */
export const addFlair = (s: Save, id: FlairId): Save => (hasFlair(s, id) ? { ...s, souls: s.souls + flairPrice(flair(id)!) } : { ...s, flair: [...(s.flair ?? []), id] });
/** Usa a peça ou, com a mesma de novo, tira. Peça que não é da pessoa não muda nada. */
export function wearFront<K extends "bg" | "fx" | "frame" | "title">(s: Save, kind: K, key?: Front[K]): Save {
  const front = { ...s.front, [kind]: s.front?.[kind] === key ? undefined : key };
  return { ...s, front: cleanFront({ ...s, front }) };
}
/** Põe ou tira uma conquista da vitrine. Com as três ocupadas, a mais antiga sai. */
export function pinMark(s: Save, k: Mark): Save {
  const now = shownMarks(s), marks = now.includes(k) ? now.filter((m) => m !== k) : [...now, k].slice(-FRONT_MARKS);
  return { ...s, front: cleanFront({ ...s, front: { ...s.front, marks } }) };
}
/** As conquistas da vitrine: as escolhidas ou, sem escolha, as que têm mais degraus. Local e nível ficam de fora da escolha automática, porque a vitrine já mostra os dois. */
export const shownMarks = (s: Save): Mark[] => s.front?.marks ?? MARKS.filter((k) => k !== "wave" && k !== "level").map((k) => ({ k, n: markReached(s, k) })).filter((m) => m.n > 0).sort((a, b) => b.n - a.n).slice(0, FRONT_MARKS).map((m) => m.k);

/** O fundo lendário sai da forja, pelo mesmo custo de qualquer peça lendária. */
export const canForgeBg = (s: Save) => !hasFlair(s, LEGEND_BG) && (s.shards ?? 0) >= FORGE.shards && (s.iron ?? 0) >= FORGE.iron;
export const forgeBg = (s: Save): Save => (canForgeBg(s) ? addFlair({ ...s, shards: s.shards! - FORGE.shards, iron: s.iron! - FORGE.iron }, LEGEND_BG) : s);

/** O que o perfil público mostra do jogo. Só isto sai do servidor: o resto do save é da pessoa. */
export type Showcase = { far: number; level: number; team: string[]; gear: Save["gear"]; worn?: Save["worn"]; front: Front; marks: { key: Mark; value: number }[] };
export function showcaseOf(s: Save): Showcase | null {
  if (!s.far) return null;
  const plain = (g: Save["gear"][number]) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { uid: 0, def: i.def, rarity: i.rarity, wave: 1, lvl: 0 }]));
  return { far: s.far, level: markValue(s, "level"), team: s.team, gear: s.gear.map(plain), ...(s.worn && { worn: s.worn }), front: s.front ?? {}, marks: shownMarks(s).map((key) => ({ key, value: markValue(s, key) })) };
}

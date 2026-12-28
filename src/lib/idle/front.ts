import { COSMETICS } from "./cosmetics";
import { FORGE } from "./forge";
import { FLAIRS, LEGEND_BG, PLACE_BGS, TROPHIES, flair, flairPrice, type Bg, type CardFx, type CardMount, type FlairId, type FlairKind, type PhotoFrame, type PlaceBg } from "./flair";
import { MARKS, MARK_STEPS, markReached, markValue, type Mark } from "./goals";
import { levelOf } from "./level";
import { FINISHED, PARK, PLACES, scoreOf, spotOf } from "./places";
import type { Save } from "./save";

/** O perfil que a pessoa monta no jogo: o que usa, os títulos que conquistou e as três conquistas em destaque. */
export type AnyBg = Bg | PlaceBg;
export type Front = { bg?: AnyBg; fx?: CardFx; mount?: CardMount; frame?: PhotoFrame; title?: Title; marks?: Mark[]; /** Cor dos títulos da página, em #rrggbb. */ ink?: string };
export const FRONT_MARKS = 3;

const life = (k: "kills" | "bosses" | "chests" | "contracts" | "hunts" | "items", n: number) => (s: Save) => (s.life?.[k] ?? 0) >= n;
const beat = (place: number) => (s: Save) => spotOf(s.far ?? 0).place > place;
const again = (s: Save) => Object.values(s.cards ?? {}).some((c) => (c.again ?? 0) > 0);
// o nível volta para 1 no recomeço: a conquista já recebida guarda que a pessoa esteve lá
const level = (n: number) => (s: Save) => markValue(s, "level") >= n || MARK_STEPS.level[(s.marks?.level ?? 0) - 1] >= n;
/** Os títulos, todos de conquista: nenhum é vendido nem cai na luta. */
const EARN = {
  sewer: beat(0), square: beat(1), station: beat(2), theater: beat(3), chinatown: beat(4), lot: beat(5), avenue: beat(6), docks: beat(7), cemetery: beat(8),
  maelstrom: (s: Save) => (s.far ?? 0) >= FINISHED, hunt: life("hunts", 1),
  // recomeçar pede nível 50, então quem recomeçou já passou por ele
  veteran: (s: Save) => level(50)(s) || again(s), legend: level(100), reborn: again,
  kills: life("kills", 100_000), bosses: life("bosses", 500), chests: life("chests", 50), contracts: life("contracts", 100),
  looks: (s: Save) => (s.looks?.length ?? 0) >= 30, jewels: (s: Save) => (s.jewels?.length ?? 0) >= 15,
  rookie: (s: Save) => (s.far ?? 0) >= scoreOf(0, 50), scavenger: life("items", 2500), hoard: life("items", 10_000), crush: life("kills", 500_000), finale: life("bosses", 2000), regicide: life("hunts", 10), vault: life("chests", 200), oath: life("contracts", 365),
  couture: (s: Save) => (s.looks?.length ?? 0) >= COSMETICS.length, treasure: (s: Save) => (s.jewels?.length ?? 0) >= 30,
  // carta recomeçada já passou do 50
  trio: (s: Save) => Object.values(s.cards ?? {}).filter((c) => (c.again ?? 0) > 0 || levelOf(c.xp) >= 50).length >= 3,
  garden: (s: Save) => (s.seeds ?? 0) >= 25, decor: (s: Save) => FLAIRS.filter((f) => hasFlair(s, f.id)).length >= 20,
  golden: (s: Save) => [...s.bag, ...(s.vault ?? []), ...s.gear.flatMap((g) => Object.values(g))].some((i) => i?.rarity === "eternus"),
  storm: (s: Save) => (s.endless ?? 0) >= 500, abyss: (s: Save) => (s.endless ?? 0) >= 1000,
} as const;
export type Title = keyof typeof EARN;
export const TITLES = Object.keys(EARN) as Title[];
/** A placa de cada título: de papel (0), de latão (1) ou de ouro (2), conforme o tamanho do feito. */
const BRASS = new Set<Title>(["chinatown", "lot", "avenue", "docks", "hunt", "chests", "contracts", "bosses", "kills", "decor", "reborn", "trio", "hoard", "golden"]);
const GOLD = new Set<Title>(["cemetery", "maelstrom", "storm", "abyss", "legend", "crush", "finale", "regicide", "vault", "oath", "couture", "treasure", "garden"]);
export const titleRank = (k: Title) => (GOLD.has(k) ? 2 : BRASS.has(k) ? 1 : 0);
export const hasTitle = (s: Save, k: Title) => EARN[k](s);

const isPlace = (k: string): k is PlaceBg => (PLACE_BGS as string[]).includes(k);
/** Todos os fundos, na ordem da tela: os locais da jornada e depois os outros. */
export const ALL_BGS: AnyBg[] = [...PLACE_BGS, ...FLAIRS.filter((f) => f.kind === "bg").map((f) => f.key as Bg)];
/** Moldura não fica guardada: sai do recorde, como o fundo dos locais. Só a caçada da semana, que não deixa recorde, guarda a dela. */
export function hasFlair(s: Save, id: string): boolean {
  if (s.flair?.includes(id as FlairId)) return true;
  const won = TROPHIES.get(id as FlairId);
  if (!won || "hunt" in won) return false;
  return "endless" in won ? (s.endless ?? 0) > won.endless : (s.far ?? 0) > scoreOf(won.place, won.wave);
}
/** As molduras que a pessoa passou a ter entre um save e outro. */
export const newTrophies = (old: Save, now: Save): FlairId[] => (old.far === now.far && old.endless === now.endless && old.flair === now.flair ? [] : [...TROPHIES.keys()].filter((id) => hasFlair(now, id) && !hasFlair(old, id)));
/** A moldura do chefão que mora neste local, para a caçada da semana. */
export const bossMount = (place: number): FlairId => [...TROPHIES].find(([id, at]) => id.startsWith("mount:") && ("hunt" in at ? at.hunt === place : "place" in at && at.wave > 50 && PLACES[at.place].boss === PLACES[place].boss))![0];
export const hasBg = (s: Save, k: string) => (isPlace(k) ? spotOf(s.far ?? 0).place > PLACE_BGS.indexOf(k) : hasFlair(s, `bg:${k}`));

/** No servidor de testes (`npm run dev`) toda peça de perfil pode ser usada, para avaliar o desenho. O save não muda, e em produção isto é sempre falso. */
const TRYOUT = import.meta.env.MODE === "development";
export const canWearBg = (s: Save, k: string) => (TRYOUT ? (ALL_BGS as string[]).includes(k) : hasBg(s, k));
export const canWear = (s: Save, id: string) => (TRYOUT ? !!flair(id) : hasFlair(s, id));

/** Cores prontas para os títulos do perfil. */
export const INKS = ["#ffefd7", "#ffd278", "#f0a050", "#e8806c", "#f09ab4", "#c8a0e8", "#94a8f0", "#7cc8e8", "#7cd8b8", "#a8d878", "#d8d8e4", "#c8a47c"] as const;
/** Clareia a cor até dar para ler sobre qualquer fundo do perfil, que fica atrás de um véu escuro. */
export function inkOf(raw: unknown): string | undefined {
  if (typeof raw !== "string" || !/^#[0-9a-f]{6}$/i.test(raw)) return undefined;
  const rgb = [1, 3, 5].map((i) => parseInt(raw.slice(i, i + 2), 16)), lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  for (let k = 0; k <= 20; k++) { const c = rgb.map((v) => Math.round(v + (255 - v) * (k / 20))); if (0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]) >= 0.3) return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`; }
  return "#ffffff";
}

/** Só o que existe e é da pessoa. */
export function cleanFront(s: Save): Front | undefined {
  const f = s.front;
  if (!f || typeof f !== "object") return undefined;
  const marks = Array.isArray(f.marks) ? [...new Set(f.marks)].filter((k) => MARKS.includes(k) && markReached(s, k) > 0).slice(0, FRONT_MARKS) : [];
  const out: Front = {
    ...(typeof f.bg === "string" && canWearBg(s, f.bg) && { bg: f.bg }), ...(typeof f.fx === "string" && canWear(s, `fx:${f.fx}`) && { fx: f.fx }), ...(typeof f.mount === "string" && canWear(s, `mount:${f.mount}`) && { mount: f.mount }),
    ...(typeof f.frame === "string" && canWear(s, `frame:${f.frame}`) && { frame: f.frame }), ...(TITLES.includes(f.title!) && hasTitle(s, f.title!) && { title: f.title }), ...(marks.length > 0 && { marks }), ...(inkOf(f.ink) && { ink: inkOf(f.ink) }),
  };
  return Object.keys(out).length ? out : undefined;
}
const keeps = (id: string) => { const won = TROPHIES.get(id as FlairId); return won ? "hunt" in won || id === "mount:antlers" : !!flair(id); };
export const cleanFlair = (raw: unknown): FlairId[] | undefined => { const own = Array.isArray(raw) ? [...new Set(raw)].filter((id): id is FlairId => typeof id === "string" && keeps(id)) : []; return own.length ? own : undefined; };

/** Guarda uma peça de perfil. Repetida vira almas. */
export const addFlair = (s: Save, id: FlairId): Save => (hasFlair(s, id) ? { ...s, souls: s.souls + flairPrice(flair(id)!) } : { ...s, flair: [...(s.flair ?? []), id] });
/** Usa a peça ou, com a mesma de novo, tira. Peça que não é da pessoa não muda nada. */
export function wearFront<K extends FlairKind | "title" | "ink">(s: Save, kind: K, key?: Front[K]): Save {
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
export type Showcase = { far: number; level: number; team: string[]; gear: Save["gear"]; worn?: Save["worn"]; front: Front; marks: { key: Mark; value: number }[]; feats: Feats };
/** Os números das conquistas do perfil (lib/achievements.ts). */
export type Feats = Record<"waves" | "places" | "endless" | "level" | "bosses" | "kills" | "hunts" | "chests" | "contracts" | "looks", number>;
/** Quantos locais tem a jornada. */
export const JOURNEY = PARK + 1;
export const featsOf = (s: Save): Feats => {
  const far = s.far ?? 0, n = (k: "bosses" | "kills" | "hunts" | "chests" | "contracts") => s.life?.[k] ?? 0;
  return {
    waves: far, places: far >= FINISHED ? JOURNEY : spotOf(far).place, endless: s.endless ?? 0,
    // o nível volta para 1 no recomeço: vale o maior degrau já recebido
    level: Math.max(markValue(s, "level"), MARK_STEPS.level[(s.marks?.level ?? 0) - 1] ?? 0, Object.values(s.cards ?? {}).some((c) => (c.again ?? 0) > 0) ? 50 : 0),
    bosses: n("bosses"), kills: n("kills"), hunts: n("hunts"), chests: n("chests"), contracts: n("contracts"), looks: s.looks?.length ?? 0,
  };
};
export function showcaseOf(s: Save): Showcase | null {
  if (!s.far) return null;
  const plain = (g: Save["gear"][number]) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, { uid: 0, def: i.def, rarity: i.rarity, wave: 1, lvl: 0 }]));
  return { far: s.far, level: markValue(s, "level"), team: s.team, gear: s.gear.map(plain), ...(s.worn && { worn: s.worn }), front: s.front ?? {}, marks: shownMarks(s).map((key) => ({ key, value: markValue(s, key) })), feats: featsOf(s) };
}

import { DEADLOCK_HEROES } from "../neededHeroes";
import { RELICS, SET_KEYS, type RelicKey, type SetKey } from "./items";
import { jewel, type JewelKey } from "./jewels";
import { TOP_LEVEL, pointsAt } from "./level";
import { barrier, treeNode, validTree } from "./tree";

/**
 * Builds: o plano de um herói para criar, passar para os amigos por um código curto e seguir. É só um guia, não dá item nenhum.
 * O código é guardado no servidor (src/idle.ts), porque uma árvore inteira não cabe em oito letras.
 */
export type Plan = { name: string; hero: string; /** Na ordem de aprender. */ tree: string[]; set?: SetKey; relic?: RelicKey; neck?: JewelKey; ring?: JewelKey; note?: string };
export type Guide = Plan & { id: string; /** O código, depois de passada adiante. */ code?: string; /** De quem é, quando veio de um código. */ by?: string };

export const GUIDES_PATH = "/api/idle/builds";
export const GUIDES_MAX = 12;
export const NAME_MAX = 28, NOTE_MAX = 160;
/** Todos os pontos que uma carta pode ter. */
export const POINTS_MAX = pointsAt(TOP_LEVEL);
/** Sem 0, O, 1 e I, que se confundem ao digitar. */
export const LETTERS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const CODE = new RegExp(`^[${LETTERS}]{4}-[${LETTERS}]{4}$`);

/** O código como a pessoa colou, com ou sem traço, espaço e maiúsculas; `null` quando não é um. */
export function readCode(raw: string): string | null {
  const text = raw.toUpperCase().replace(/[^0-9A-Z]/g, ""), code = `${text.slice(0, 4)}-${text.slice(4)}`;
  return CODE.test(code) ? code : null;
}
export const codeOf = (bytes: Uint8Array) => { const s = [...bytes.slice(0, 8)].map((b) => LETTERS[b % 32]).join(""); return `${s.slice(0, 4)}-${s.slice(4)}`; };

const line = (raw: unknown, max: number) => (typeof raw === "string" ? raw.replace(/[\p{Cc}\p{Cf}]+/gu, " ").replace(/\s+/g, " ").trim().slice(0, max).trim() : "");
/** Só o que uma build pode ter, ou `null` se ela não fecha. Vale para o que vem do navegador, do servidor e do save. */
export function cleanPlan(raw: unknown): Plan | null {
  const p = raw as Partial<Plan> | null;
  if (!p || typeof p !== "object") return null;
  const name = line(p.name, NAME_MAX), note = line(p.note, NOTE_MAX), gem = (key: unknown, slot: "neck" | "ring") => { const j = typeof key === "string" ? jewel(key) : undefined; return j?.slot === slot ? j.key : undefined; };
  if (!name || !(DEADLOCK_HEROES as readonly string[]).includes(p.hero ?? "") || !validTree(p.tree, POINTS_MAX)) return null;
  const set = SET_KEYS.find((k) => k === p.set), relic = RELICS.find((k) => k === p.relic), neck = gem(p.neck, "neck"), ring = gem(p.ring, "ring");
  return { name, hero: p.hero!, tree: [...p.tree], ...(set && { set }), ...(relic && { relic }), ...(neck && { neck }), ...(ring && { ring }), ...(note && { note }) };
}
export const planOnly = ({ name, hero, tree, set, relic, neck, ring, note }: Plan): Plan => cleanPlan({ name, hero, tree, set, relic, neck, ring, note }) ?? { name, hero, tree: [] };

/** O que o save guarda: build estragada some sozinha, sem levar o resto do progresso. */
export function cleanGuides(rawList: unknown, rawFollow: unknown): { guides?: Guide[]; follow?: Record<string, string> } {
  const seen = new Set<string>(), guides: Guide[] = [];
  for (const raw of Array.isArray(rawList) ? (rawList as Partial<Guide>[]) : []) {
    const plan = cleanPlan(raw), id = raw?.id;
    if (!plan || typeof id !== "string" || !/^[\w-]{1,36}$/.test(id) || seen.has(id) || guides.length >= GUIDES_MAX) continue;
    seen.add(id);
    const code = typeof raw.code === "string" ? readCode(raw.code) : null, by = line(raw.by, 25);
    guides.push({ ...plan, id, ...(code && { code }), ...(by && { by }) });
  }
  const follow = Object.fromEntries(Object.entries((rawFollow && typeof rawFollow === "object" ? rawFollow : {}) as Record<string, unknown>).filter(([hero, id]) => guides.some((g) => g.id === id && g.hero === hero))) as Record<string, string>;
  return { guides: guides.length ? guides : undefined, follow: Object.keys(follow).length ? follow : undefined };
}

type Shelf = { guides?: Guide[]; follow?: Record<string, string> };
/** Guarda uma build nova ou por cima da que tem o mesmo `id`. Com a lista cheia, não muda nada. */
export function putGuide<S extends Shelf>(s: S, g: Guide): S {
  const list = s.guides ?? [], at = list.findIndex((x) => x.id === g.id);
  if (at < 0 && list.length >= GUIDES_MAX) return s;
  return { ...s, ...cleanGuides(at < 0 ? [...list, g] : list.map((x) => (x.id === g.id ? g : x)), s.follow) };
}
export const dropGuide = <S extends Shelf>(s: S, id: string): S => ({ ...s, ...cleanGuides((s.guides ?? []).filter((g) => g.id !== id), s.follow) });
/** Cada herói segue uma build por vez. */
export function followGuide<S extends Shelf>(s: S, id: string, on: boolean): S {
  const g = s.guides?.find((x) => x.id === id);
  if (!g) return s;
  const rest = Object.fromEntries(Object.entries(s.follow ?? {}).filter(([hero]) => hero !== g.hero));
  return { ...s, ...cleanGuides(s.guides, on ? { ...rest, [g.hero]: id } : rest) };
}
/** A build que este herói está seguindo. */
export const guideFor = (s: Shelf, hero?: string) => (hero ? s.guides?.find((g) => g.id === s.follow?.[hero]) : undefined);
/** A próxima habilidade da build que falta aprender. Quem saiu do caminho recebe a primeira que já dá para alcançar. */
export function nextNode(g: Plan, tree: readonly string[]): string | null {
  const left = g.tree.filter((id) => !tree.includes(id));
  return left.find((id) => { const why = barrier(tree, treeNode(id)!, 0); return why === null || why === "points"; }) ?? null;
}
/** Põe uma habilidade na build com o caminho mais curto até ela. Sem ponto ou com o braço ainda fechado, devolve `null`. */
export function reachNode(tree: readonly string[], id: string): string[] | null {
  const goal = treeNode(id);
  if (!goal || tree.includes(id)) return null;
  const from = new Map<string, string | null>([[id, null]]), queue = [id];
  for (let at = queue.shift(); at; at = queue.shift()) {
    const n = treeNode(at)!;
    if (n.kind === "root" || n.links.some((l) => tree.includes(l))) {
      const next = [...tree];
      for (let step: string | null = at; step; step = from.get(step) ?? null) { if (barrier(next, treeNode(step)!, POINTS_MAX)) return null; next.push(step); }
      return next;
    }
    for (const l of n.links) if (!from.has(l) && treeNode(l)!.kind !== "final") { from.set(l, at); queue.push(l); }
  }
  return null;
}
/** Tira uma habilidade e o que só existia por causa dela. */
export function dropNode(tree: readonly string[], id: string): string[] {
  const got: string[] = [];
  let left = tree.filter((x) => x !== id);
  for (let n = -1; n !== got.length;) { n = got.length; left = left.filter((x) => (barrier(got, treeNode(x)!, POINTS_MAX) ? true : (got.push(x), false))); }
  return got;
}

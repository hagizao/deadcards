import { COSMETICS, type LookKey } from "./cosmetics";
import { relicsAt, SET_KEYS, SLOTS, rand } from "./items";
import { JEWELS, type JewelKey } from "./jewels";
import { VAULT_MAX, addLook, keep, storedOf, vaultOf, type Save } from "./save";

/** A forja: três Estilhaços do Maelstrom e um tanto de Ferro Ixiano viram a peça lendária que a pessoa escolher. */
export const FORGE = { shards: 3, iron: 6000 } as const;
export type Piece = { id: string } & ({ kind: "gear"; def: string } | { kind: "jewel"; key: JewelKey } | { kind: "look"; key: LookKey });
export const FORGE_GROUPS = ["gear", "relic", "jewel", "look"] as const;
export type ForgeGroup = (typeof FORGE_GROUPS)[number];
const gear = (def: string): Piece => ({ id: def, kind: "gear", def });
/** Toda peça lendária que existe. */
export const FORGEABLE: Record<ForgeGroup, readonly Piece[]> = {
  gear: SET_KEYS.flatMap((set) => SLOTS.slice(0, 4).map((slot) => gear(`${set}:${slot}`))),
  relic: relicsAt(5).map((r) => gear(`relic:${r}`)),
  jewel: JEWELS.filter((j) => j.rank === 5).map((j) => ({ id: j.key, kind: "jewel", key: j.key })),
  look: COSMETICS.filter((c) => c.rank === 5).map((c) => ({ id: c.key, kind: "look", key: c.key })),
};
const ALL = Object.values(FORGEABLE).flat();

// ---------- peças fechadas ----------

/** Ondas do recorde que abrem peças: uma na 10, na 30, na 50, na 70 e na 90 e, da 110 em diante, duas a cada vinte. */
export const UNVEILS = ALL.map((_, i) => (i < 5 ? 10 + i * 20 : 110 + Math.floor((i - 5) / 2) * 20));
/** A ordem em que as peças abrem, sorteada para cada pessoa. A primeira é sempre equipamento, porque é a que mostra força. */
export function unveilOrder(deck = 0): Piece[] {
  const r = { s: Math.imul(deck + 1, 0x9e3779b1) ^ 0x2545f491 }, left = [...ALL], out: Piece[] = [];
  rand(r);
  while (left.length) out.push(...left.splice(Math.floor(rand(r) * left.length), 1));
  const first = out.findIndex((p) => p.kind === "gear");
  return [out[first], ...out.filter((_, i) => i !== first)];
}
/** As peças que o recorde já abriu, da primeira à mais nova. */
export const unveiled = (s: Save) => unveilOrder(s.deck).filter((_, i) => s.best >= UNVEILS[i]);
/** Tudo o que a pessoa já vê: o que o recorde abriu e o que ela já tem. */
export function openPieces(s: Save): Set<string> {
  const mine = [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))].filter((i) => i.rarity === "eternus").map((i) => i.def);
  return new Set([...unveiled(s), ...ALL.filter((p) => forged(s, p) || mine.includes(p.id))].map((p) => p.id));
}
/** A próxima onda que abre uma peça ainda fechada. */
export function nextUnveil(s: Save): number | null {
  const open = openPieces(s), i = unveilOrder(s.deck).findIndex((p, k) => UNVEILS[k] > s.best && !open.has(p.id));
  return i < 0 ? null : UNVEILS[i];
}

/** Joia e cosmético existem um de cada; equipamento pode repetir. */
export const forged = (s: Save, p: Piece) => (p.kind === "jewel" ? !!s.jewels?.includes(p.key) : p.kind === "look" && !!s.looks?.includes(p.key));
export function forgeStop(s: Save, p: Piece): "closed" | "owned" | "full" | "poor" | null {
  if (!openPieces(s).has(p.id)) return "closed";
  if (forged(s, p)) return "owned";
  if (p.kind === "gear" && vaultOf(s).length >= VAULT_MAX) return "full";
  return (s.shards ?? 0) < FORGE.shards || (s.iron ?? 0) < FORGE.iron ? "poor" : null;
}
/** Equipamento sai na força do recorde da pessoa, como na loja. */
export function forge(s: Save, id: string): Save {
  const p = ALL.find((x) => x.id === id);
  if (!p || forgeStop(s, p)) return s;
  const paid: Save = { ...s, shards: s.shards! - FORGE.shards, iron: s.iron! - FORGE.iron };
  return p.kind === "jewel" ? { ...paid, jewels: [...(s.jewels ?? []), p.key] } : p.kind === "look" ? addLook(paid, p.key) : keep(paid, { def: p.def, rarity: "eternus", wave: Math.max(1, s.best), lvl: 0 }, true);
}

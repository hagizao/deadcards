import { COSMETICS, type LookKey } from "./cosmetics";
import { RELICS, SET_KEYS, SLOTS } from "./items";
import { JEWELS, type JewelKey } from "./jewels";
import { VAULT_MAX, addLook, keep, vaultOf, type Save } from "./save";

/** A forja: três Estilhaços do Maelstrom e um tanto de Ferro Ixiano viram a peça lendária que a pessoa escolher. */
export const FORGE = { shards: 3, iron: 6000 } as const;
export type Piece = { id: string } & ({ kind: "gear"; def: string } | { kind: "jewel"; key: JewelKey } | { kind: "look"; key: LookKey });
export const FORGE_GROUPS = ["gear", "relic", "jewel", "look"] as const;
export type ForgeGroup = (typeof FORGE_GROUPS)[number];
const gear = (def: string): Piece => ({ id: def, kind: "gear", def });
/** Toda peça lendária que existe. */
export const FORGEABLE: Record<ForgeGroup, readonly Piece[]> = {
  gear: SET_KEYS.flatMap((set) => SLOTS.slice(0, 4).map((slot) => gear(`${set}:${slot}`))),
  relic: RELICS.map((r) => gear(`relic:${r}`)),
  jewel: JEWELS.filter((j) => j.rank === 5).map((j) => ({ id: j.key, kind: "jewel", key: j.key })),
  look: COSMETICS.filter((c) => c.rank === 5).map((c) => ({ id: c.key, kind: "look", key: c.key })),
};
/** Joia e cosmético existem um de cada; equipamento pode repetir. */
export const forged = (s: Save, p: Piece) => (p.kind === "jewel" ? !!s.jewels?.includes(p.key) : p.kind === "look" && !!s.looks?.includes(p.key));
export function forgeStop(s: Save, p: Piece): "owned" | "full" | "poor" | null {
  if (forged(s, p)) return "owned";
  if (p.kind === "gear" && vaultOf(s).length >= VAULT_MAX) return "full";
  return (s.shards ?? 0) < FORGE.shards || (s.iron ?? 0) < FORGE.iron ? "poor" : null;
}
/** Equipamento sai na força do recorde da pessoa, como na loja. */
export function forge(s: Save, id: string): Save {
  const p = Object.values(FORGEABLE).flat().find((x) => x.id === id);
  if (!p || forgeStop(s, p)) return s;
  const paid: Save = { ...s, shards: s.shards! - FORGE.shards, iron: s.iron! - FORGE.iron };
  return p.kind === "jewel" ? { ...paid, jewels: [...(s.jewels ?? []), p.key] } : p.kind === "look" ? addLook(paid, p.key) : keep(paid, { def: p.def, rarity: "eternus", wave: Math.max(1, s.best), lvl: 0 }, true);
}

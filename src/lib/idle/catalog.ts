import { COSMETICS, LOOK_SLOTS, type Cosmetic } from "./cosmetics";
import { RELICS, RELIC_RANK, rarityRank, SET_KEYS, SLOTS, type RelicKey, type SetKey, type Slot } from "./items";
import { JEWELS, JEWEL_SLOTS, type Jewel } from "./jewels";
import type { NewsCat } from "./newsText";
import { PARK, PLACES, type SceneKey } from "./places";
import { storedOf, type Save } from "./save";

/** Tudo o que existe para achar no jogo, para o Jornal e para as builds. */
export type Entry = { id: string; cat: NewsCat } & (
  | { kind: "piece"; set: SetKey; slot: Exclude<Slot, "relic">; rank: number; def: string } | { kind: "relic"; relic: RelicKey; rank: number; def: string } | { kind: "jewel"; jewel: Jewel } | { kind: "look"; look: Cosmetic });
export const CATS: readonly NewsCat[] = ["set", "relic", ...JEWEL_SLOTS, ...LOOK_SLOTS, "legend"];
const RANKS = [0, 1, 2, 3, 4, 5];
export const CATALOG: readonly Entry[] = [
  ...SET_KEYS.flatMap((set) => (SLOTS.slice(0, 4) as Exclude<Slot, "relic">[]).flatMap((slot) => RANKS.map((rank): Entry => ({ id: `${set}:${slot}:${rank}`, cat: "set", kind: "piece", set, slot, rank, def: `${set}:${slot}` })))),
  ...RELICS.map((relic): Entry => ({ id: `relic:${relic}`, cat: "relic", kind: "relic", relic, rank: RELIC_RANK[relic], def: `relic:${relic}` })),
  ...JEWELS.map((jewel): Entry => ({ id: `${jewel.slot}:${jewel.key}`, cat: jewel.slot, kind: "jewel", jewel })),
  ...COSMETICS.map((look): Entry => ({ id: `${look.slot}:${look.key}`, cat: look.slot, kind: "look", look })),
];
/** Equipamentos e relíquias que a pessoa tem, no time ou guardados, com a raridade. */
export const defsOf = (s: Save): ReadonlySet<string> => new Set([...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))].map((i) => `${i.def}:${rarityRank(i.rarity)}`));
/** A raridade de uma entrada, de 0 a 5. */
export const rankOf = (e: Entry) => (e.kind === "jewel" ? e.jewel.rank : e.kind === "look" ? e.look.rank : e.rank);
export const owns = (s: Save, defs: ReadonlySet<string>, e: Entry) => (e.kind === "jewel" ? !!s.jewels?.includes(e.jewel.key) : e.kind === "look" ? !!s.looks?.includes(e.look.key) : defs.has(`${e.def}:${e.rank}`));
/** Os locais em que as peças deste conjunto caem mais. */
export const homesOf = (set: SetKey): SceneKey[] => PLACES.slice(0, PARK + 1).filter((p) => p.set === set).map((p) => p.scene);

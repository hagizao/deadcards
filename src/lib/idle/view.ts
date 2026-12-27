import { RARITY_TIERS } from "../rarity";
import { RARITY_KEYS, type RarityKey } from "../rarityBands";
import type { Cosmetic } from "./cosmetics";

export const rarityOf = (k: RarityKey) => RARITY_TIERS.find((r) => r.key === k)!;
/** A mesma raridade pelo número, de 0 (Initiate) a 5 (Eternus). */
export const rankTier = (rank: number) => rarityOf(RARITY_KEYS[RARITY_KEYS.length - 1 - rank]);
/** Nome e cor da raridade de um cosmético. A lista de raridades vem da mais alta para a mais baixa. */
export const lookTier = (c: Cosmetic) => rankTier(c.rank);

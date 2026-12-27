import { RARITY_TIERS } from "../rarity";
import { RARITY_KEYS, type RarityKey } from "../rarityBands";
import type { Cosmetic } from "./cosmetics";

export const rarityOf = (k: RarityKey) => RARITY_TIERS.find((r) => r.key === k)!;
/** Nome e cor da raridade de um cosmético. A lista de raridades vem da mais alta para a mais baixa. */
export const lookTier = (c: Cosmetic) => rarityOf(RARITY_KEYS[RARITY_KEYS.length - 1 - c.rank]);

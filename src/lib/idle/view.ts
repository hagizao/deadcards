import { RARITY_TIERS } from "../rarity";
import type { RarityKey } from "../rarityBands";

export const rarityOf = (k: RarityKey) => RARITY_TIERS.find((r) => r.key === k)!;

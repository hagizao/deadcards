import { useT } from "../../lib/i18n";
import { cosmetic, type LookKey } from "../../lib/idle/cosmetics";
import type { Trove } from "../../lib/idle/game";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel } from "../../lib/idle/jewels";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { lookTier, rankTier } from "../../lib/idle/view";

/** Nome, raridade e desenho de uma peça achada na luta: cosmético ou joia. */
export function useTrove() {
  const t = useT(IDLE);
  return (key: Trove) => {
    const gem = key.startsWith("gem:") ? jewel(key.slice(4)) : undefined;
    if (gem) return { name: t.jewels[gem.key], tier: rankTier(gem.rank), icon: jewelIcon(gem) };
    const look = cosmetic(key as LookKey)!;
    return { name: t.looks[look.key], tier: lookTier(look), icon: lookIcon(look) };
  };
}

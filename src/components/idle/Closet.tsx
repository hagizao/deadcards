import { useLocale, useT } from "../../lib/i18n";
import { LOOK_ODDS, seatOf, type Cosmetic } from "../../lib/idle/cosmetics";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { lookItem, wearLook } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper } from "../../lib/idle/view";
import { PieceSheet, type Piece } from "./Collection";
import { ItemBonus, LookPerks, PixelButton } from "./pixel";

/** Ficha de um cosmético: o poder dele, a chance de cair e quem o usa. */
export function LookSheet({ game, view, heroes, hero, look, piece, wide }: { wide?: boolean; game: Game; view: View; heroes: HeroInfo[]; hero: number; look: Cosmetic; piece: Piece }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view, camp = view.phase === "dead", { slot, key } = look;
  const on = save.worn?.[hero]?.[slot] === key, other = (save.worn ?? []).findIndex((w, i) => i !== hero && w[slot] === key);
  const seat = seatOf(slot), base = lookItem(key, save.best), taken = seat && save.gear[hero][seat];
  return (
    <PieceSheet wide={wide} piece={piece} actions={piece.mine && camp && (on
      ? <PixelButton onClick={() => game.edit((s) => wearLook(s, hero, slot))}>{t.remove}</PixelButton>
      : <PixelButton gold onClick={() => game.edit((s) => wearLook(s, hero, slot, key))}>{t.look.wear}</PixelButton>)}>
      <p className="text-pretty" style={nameOnPaper(piece.tier.c)}>{piece.name}</p>
      <p className="text-px-paper-dim">{t.tier(piece.tier)}, {t.look.odds(LOOK_ODDS[look.rank].toLocaleString(locale))}</p>
      {base && <p className="flex flex-wrap gap-x-3"><ItemBonus item={base} /></p>}
      <p className="text-pretty"><LookPerks look={look} /></p>
      {base && <p className="text-pretty text-px-paper-dim">{t.asGear.rule}{taken && piece.mine && !on && <> {t.asGear.swap(t.slots[seat].toLowerCase())}</>}</p>}
      {!piece.mine ? <p className="text-px-paper-dim">{t.look.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {piece.mine && !camp && <p className="text-px-apple-dark">{t.locked}</p>}
    </PieceSheet>
  );
}

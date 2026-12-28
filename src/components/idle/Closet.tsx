import { useLocale, useT } from "../../lib/i18n";
import { LOOK_ODDS, type Cosmetic } from "../../lib/idle/cosmetics";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { wearLook } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper } from "../../lib/idle/view";
import { PieceSheet, type Piece } from "./Collection";
import { LookPerks, PixelButton } from "./pixel";

/** Ficha de um cosmético: o poder dele, a chance de cair e quem o usa. */
export function LookSheet({ game, view, heroes, hero, look, piece, wide }: { wide?: boolean; game: Game; view: View; heroes: HeroInfo[]; hero: number; look: Cosmetic; piece: Piece }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view, camp = view.phase === "dead", { slot, key } = look;
  const on = save.worn?.[hero]?.[slot] === key, other = (save.worn ?? []).findIndex((w, i) => i !== hero && w[slot] === key);
  return (
    <PieceSheet wide={wide} piece={piece} actions={piece.mine && camp && (on
      ? <PixelButton onClick={() => game.edit((s) => wearLook(s, hero, slot))}>{t.remove}</PixelButton>
      : <PixelButton gold onClick={() => game.edit((s) => wearLook(s, hero, slot, key))}>{t.look.wear}</PixelButton>)}>
      <p className="text-pretty" style={nameOnPaper(piece.tier.c)}>{piece.name}</p>
      <p className="text-px-paper-dim">{piece.tier.name}, {t.look.odds(LOOK_ODDS[look.rank].toLocaleString(locale))}</p>
      <p className="text-pretty"><LookPerks look={look} /></p>
      {!piece.mine ? <p className="text-px-paper-dim">{t.look.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {piece.mine && !camp && <p className="text-px-apple-dark">{t.locked}</p>}
    </PieceSheet>
  );
}

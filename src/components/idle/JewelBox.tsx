import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import type { Jewel } from "../../lib/idle/jewels";
import { dropJewel, jewelSale, jewelScrap, wearJewel } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper } from "../../lib/idle/view";
import { PieceSheet, type Piece } from "./Collection";
import { JewelEffect } from "./Jewel";
import { Iron, PixelButton, Shard, Soul } from "./pixel";

/** Ficha de um colar ou anel: o que ele faz, quem usa, e vender ou desmanchar. */
export function JewelSheet({ game, view, heroes, hero, jewel: j, piece, wide, onShop }: { wide?: boolean; game: Game; view: View; heroes: HeroInfo[]; hero: number; jewel: Jewel; piece: Piece; onShop: () => void }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view, camp = view.phase === "dead", { slot, key } = j, [asking, setAsking] = useState<"sell" | "scrap" | null>(null);
  const on = save.adorn?.[hero]?.[slot] === key, other = (save.adorn ?? []).findIndex((w, i) => i !== hero && w[slot] === key);
  return (
    <PieceSheet wide={wide} piece={piece} actions={!piece.mine ? <PixelButton onClick={onShop}>{t.shop.title}</PixelButton>
      : camp ? <>{on
        ? <PixelButton onClick={() => game.edit((s) => wearJewel(s, hero, slot))}>{t.remove}</PixelButton>
        : <PixelButton gold onClick={() => game.edit((s) => wearJewel(s, hero, slot, key))}>{t.jewel.wear}</PixelButton>}
        {/* a joia custou caro e é uma só: pede confirmação */}
        {(["sell", "scrap"] as const).map((how) => { const out = jewelScrap(key, save), sure = asking === how; return <PixelButton key={how} onClick={() => { if (!sure) { setAsking(how); return; } game.edit((s) => dropJewel(s, key, how)); setAsking(null); }}>{sure ? t.store.yes : how === "sell" ? t.store.sell : t.scrap} <Soul />{(how === "sell" ? jewelSale(key, save) : out.souls).toLocaleString(locale)}{how === "scrap" && <> <Iron />{out.iron}{out.shards > 0 && <> <Shard />1</>}</>}</PixelButton>; })}</> : null}>
      <p className="text-pretty" style={nameOnPaper(piece.tier.c)}>{piece.name}</p>
      <p className="text-px-paper-dim">{t.tier(piece.tier)}</p>
      <p className="text-pretty"><JewelEffect jewel={j} /></p>
      {!piece.mine ? <p className="text-px-paper-dim">{t.jewel.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {piece.mine && !camp && <p className="text-px-apple-dark">{t.locked}</p>}
    </PieceSheet>
  );
}

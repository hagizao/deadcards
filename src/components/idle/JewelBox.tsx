import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWELS, jewel, type JewelKey, type JewelSlot } from "../../lib/idle/jewels";
import { dropJewel, jewelSale, jewelScrap, wearJewel } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper, rankTier } from "../../lib/idle/view";
import { playSound } from "../../lib/idle/sound";
import { Collection } from "./Collection";
import { carry } from "./drag";
import { JewelEffect } from "./Jewel";
import { Iron, PixelButton, Shard, Soul } from "./pixel";

/** Porta-joias: os colares ou os anéis da pessoa e os que ainda não apareceram para ela na loja. */
export function JewelBox({ game, view, heroes, hero, slot, wide, onHero, onShop }: { wide?: boolean; /** A joia foi para outro herói: a escolha vai junto. */ onHero: (hero: number) => void; game: Game; view: View; heroes: HeroInfo[]; hero: number; slot: JewelSlot; onShop: () => void }) {
  const t = useT(IDLE);
  const { save } = view, camp = view.phase === "dead", owned = save.jewels ?? [], list = JEWELS.filter((j) => j.slot === slot), worn = save.adorn?.[hero]?.[slot];
  const [chosen, setChosen] = useState<JewelKey | null>(null), [asking, setAsking] = useState<"sell" | "scrap" | null>(null), locale = useLocale();
  const open = list.find((j) => j.key === chosen) ?? jewel(worn) ?? list.filter((j) => owned.includes(j.key)).at(-1) ?? list[0];
  const has = owned.includes(open.key), on = worn === open.key, other = (save.adorn ?? []).findIndex((w, i) => i !== hero && w[slot] === open.key), tier = rankTier(open.rank);
  const give = (to: number, key: JewelKey) => { if (!camp) return; game.edit((s) => wearJewel(s, to, slot, key)); playSound("coin"); setChosen(key); onHero(to); };
  return (
    <Collection wide={wide} onTake={(key) => give(hero, key as JewelKey)} onCarry={(e, key) => { if (camp) carry(e, { slot, can: (to) => to !== "bag", drop: (to) => { if (to !== "bag") give(to, key as JewelKey); } }); }} title={`${t.jewel.title}: ${t.jewelSlots[slot]}`} count={t.jewel.count(owned.length, JEWELS.length)} label={t.jewelSlots[slot]} hint={t.jewel.hint} missing={t.jewel.missing}
      list={list.map((j) => ({ key: j.key, name: t.jewels[j.key], tier: rankTier(j.rank), icon: jewelIcon(j), mine: owned.includes(j.key) }))} open={open.key} onChoose={(key) => { setChosen(key as JewelKey); setAsking(null); }}
      actions={!has ? <PixelButton onClick={onShop}>{t.shop.title}</PixelButton>
        : camp ? <>{on
          ? <PixelButton onClick={() => game.edit((s) => wearJewel(s, hero, slot))}>{t.remove}</PixelButton>
          : <PixelButton gold onClick={() => game.edit((s) => wearJewel(s, hero, slot, open.key))}>{t.jewel.wear}</PixelButton>}
          {/* a joia custou caro e é uma só: pede confirmação */}
          {(["sell", "scrap"] as const).map((how) => { const out = jewelScrap(open.key), sure = asking === how; return <PixelButton key={how} onClick={() => { if (!sure) { setAsking(how); return; } game.edit((s) => dropJewel(s, open.key, how)); setAsking(null); }}>{sure ? t.store.yes : how === "sell" ? t.store.sell : t.scrap} <Soul />{(how === "sell" ? jewelSale(open.key) : out.souls).toLocaleString(locale)}{how === "scrap" && <> <Iron />{out.iron}{out.shards > 0 && <> <Shard />1</>}</>}</PixelButton>; })}</> : null}>
      <p className="text-pretty" style={nameOnPaper(tier.c)}>{t.jewels[open.key]}</p>
      <p className="text-px-paper-dim">{tier.name}</p>
      <p className="text-pretty"><JewelEffect jewel={open} /></p>
      {!has ? <p className="text-px-paper-dim">{t.jewel.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {has && !camp && <p className="text-px-apple-dark">{t.locked}</p>}
    </Collection>
  );
}

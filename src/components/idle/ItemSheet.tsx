import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game } from "../../lib/idle/game";
import { LVL_MAX, relicOf, sellValue, setOf, slotOf, smelt, upgradeCost, type Item } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { copiesOf, scrap, sell, type Save } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper, rarityOf, slotFrame } from "../../lib/idle/view";
import { Copies, Lock } from "./ItemCell";
import { Iron, ItemBonus, ItemIcon, ItemName, LegendTag, PixelButton, Shard, Soul } from "./pixel";
import { Paper } from "./Texture";

/** Vender ou desmanchar um item, com o que cada um paga. Lendário pede um segundo clique. */
export function Part({ game, item }: { game: Game; item: Item }) {
  const t = useT(IDLE), out = smelt(item), [asking, setAsking] = useState<string | null>(null), legend = item.rarity === "eternus";
  const act = (how: typeof sell, id: string) => { if (legend && asking !== id + item.uid) { setAsking(id + item.uid); return; } game.tidy((s) => how(s, [item.uid])); };
  const name = (id: string, label: string) => (legend && asking === id + item.uid ? t.store.yes : label);
  return <>
    <PixelButton disabled={item.lock} onClick={() => act(sell, "sell")}>{name("sell", t.store.sell)} <Soul /><span className="text-px-soul">{short(sellValue(item))}</span></PixelButton>
    <PixelButton disabled={item.lock} onClick={() => act(scrap, "scrap")}>{name("scrap", t.scrap)} <Soul /><span className="text-px-soul">{short(out.souls)}</span> <Iron />{out.iron}{legend && <> <Shard />1</>}</PixelButton>
  </>;
}

/** Ficha de papel de um item: o que ele soma, quantos iguais a pessoa tem e o que dá para fazer com ele. */
export function ItemSheet({ pin, worn, wearer, item, delta, sameSet, save, camp, note, onLock, onUpgrade, children }: { /** Preenche o espaço, com os botões presos embaixo e só o texto rolando. */ pin?: boolean; /** O que o herói usa hoje no lugar deste. */ worn?: Item; wearer?: string; item: Item; delta?: number; sameSet?: boolean; save: Save; camp: boolean; note?: string; onLock: () => void; /** Sem isso, a ficha não oferece melhorar. */ onUpgrade?: () => void; children: React.ReactNode }) {
  const t = useT(IDLE);
  const locale = useLocale();
  const tier = rarityOf(item.rarity), relic = relicOf(item), set = setOf(item), cost = upgradeCost(item), top = item.lvl >= LVL_MAX;
  return (
    <Paper quiet={delta === undefined} seal={tier.c} className={`font-pixel text-pixel ${pin ? "min-h-0 flex-1 gap-2! px-5! pt-4! pb-5!" : ""}`}>
      <div className={pin ? "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain" : "contents"}>
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center pixel-slot" {...slotFrame(tier.c)}><ItemIcon item={item} className={`size-9 ${item.rarity === "eternus" ? "pixel-float" : ""}`} /></span>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-pretty" style={nameOnPaper(tier.c)}><ItemName item={item} /></p>
          {item.rarity === "eternus" && <LegendTag />}
          <p className="flex flex-wrap gap-x-3 text-px-paper-dim">{tier.name}, {t.foundAt(item.wave).toLocaleLowerCase(locale)}{delta !== undefined && delta !== 0 && <span className={delta > 0 ? "text-emerald-900" : "text-px-apple-dark"}>{delta > 0 ? "+" : "−"}{short(Math.abs(delta))} {t.power.toLowerCase()}</span>}</p>
          <p className="flex flex-wrap gap-x-3 empty:hidden"><ItemBonus item={item} /></p>
          <p className="text-pretty text-px-paper-dim"><Copies of={copiesOf(save, item.def)} /></p>
          {worn && wearer && <p className="text-pretty">{t.wearing(wearer, t.slots[slotOf(worn)])}, <ItemName item={worn} /> (<ItemBonus item={worn} />)</p>}
        </div>
        <PixelButton className="w-11 shrink-0" pressed={!!item.lock} label={item.lock ? t.tidy.unlock : t.tidy.lock} onClick={onLock}><Lock open={!item.lock} className="h-5 fill-current" /></PixelButton>
      </div>
      {(relic || set) && !sameSet && <p className="text-pretty text-px-paper-dim">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p>}
      {note && <p className="text-pretty text-px-apple-dark">{note}</p>}
      </div>
      <div className={`flex shrink-0 flex-wrap ${pin ? "gap-2 *:px-2!" : "gap-3 max-sm:*:px-2!"}`}>
        {children}
        {onUpgrade && <PixelButton disabled={!camp || top || cost > save.souls} onClick={onUpgrade}>{top ? t.store.top : <>{t.upgrade} <Soul /><span className="text-px-soul">{short(cost)}</span></>}</PixelButton>}
      </div>
    </Paper>
  );
}

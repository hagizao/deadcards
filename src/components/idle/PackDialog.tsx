import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { itemPower, scrapValue, slotOf, type Item } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { bagRoom, growPack, packCost, packLevel, packRoom, scrap, toggleLock } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";
import { ItemSheet, Lock } from "./Bag";
import { ItemIcon, ItemName, PixelButton, Soul } from "./pixel";
import { WoodDialog } from "./WoodDialog";

/** Nível da mochila e o botão que a aumenta. */
export function PackLevel({ game, view }: { game: Game; view: View }) {
  const t = useT(IDLE), { save } = view, cost = packCost(save), level = packLevel(save);
  return cost === null ? <span className="text-px-gold">{t.pack.top}</span>
    : <PixelButton disabled={cost > save.souls} onClick={() => game.tidy(growPack)}>{t.pack.grow(packRoom(level + 1))} <Soul /><span className="text-px-soul">{short(cost)}</span></PixelButton>;
}

/** Lugares vazios da mochila. */
export const Spare = ({ n }: { n: number }) => <>{Array.from({ length: Math.max(0, n) }, (_, i) => <li key={`spare${i}`} aria-hidden className="aspect-square w-full opacity-45 pixel-slot" />)}</>;

/** A mochila aberta no meio da luta, que segue atrás: primeiro o que caiu nesta run, depois o que já estava lá. */
export function PackDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), p = t.pack, locale = useLocale(), { save, run } = view, room = bagRoom(save);
  const [uid, setUid] = useState<number | null>(null);
  const best = (a: Item, b: Item) => itemPower(b) - itemPower(a), from = run.uid ?? Infinity;
  const fresh = save.bag.filter((i) => i.uid >= from).sort(best), older = save.bag.filter((i) => i.uid < from).sort(best), open = save.bag.find((i) => i.uid === uid);
  const grid = "grid grid-cols-6 gap-2 sm:grid-cols-[repeat(auto-fill,3.25rem)]";
  const cell = (item: Item) => { const c = rarityOf(item.rarity).c, on = item.uid === uid; return (
    <li key={item.uid} className="flex">
      <button type="button" aria-pressed={on} onClick={() => setUid(on ? null : item.uid)} style={{ "--px-edge": on ? "var(--color-dl-text)" : c, "--px-tint": c } as React.CSSProperties}
        className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : ""}`}>
        <ItemIcon item={item} className="size-9" />
        <span className="sr-only"><ItemName item={item} />, {t.slots[slotOf(item)]}{item.lock && `, ${t.tidy.locked}`}</span>
        {item.lock && <Lock className="absolute bottom-0.5 left-0.5 h-3.5 fill-px-gold" />}
      </button>
    </li>
  ); };
  return (
    <WoodDialog title={p.title} aside={<span className="flex items-center gap-2 text-px-soul"><Soul />{save.souls.toLocaleString(locale)}</span>} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex flex-col"><span className="text-px-gold">{p.level(packLevel(save))}</span><span className={save.bag.length >= room ? "text-amber-200" : ""}>{p.room(save.bag.length, room)}</span></p>
        <PackLevel game={game} view={view} />
      </div>
      {open && (
        <ItemSheet item={open} souls={save.souls} camp={false} note={p.note} onLock={() => game.tidy((s) => toggleLock(s, open.uid))}>
          <PixelButton disabled={open.lock} onClick={() => game.tidy((s) => scrap(s, [open.uid]))}>{t.scrap} <Soul /><span className="text-px-soul">{short(scrapValue(open))}</span></PixelButton>
        </ItemSheet>
      )}
      <section className="flex flex-col gap-3">
        <h3 className="text-px-gold">{p.fresh} ({fresh.length})</h3>
        {fresh.length ? <ul className={grid}>{fresh.map(cell)}</ul> : <p className="text-pretty">{p.empty}</p>}
      </section>
      {older.length > 0 && <section className="flex flex-col gap-3">
        <h3 className="text-px-dim">{p.older} ({older.length})</h3>
        <ul className={grid}>{older.map(cell)}</ul>
      </section>}
      {save.bag.length < room ? <section className="flex flex-col gap-3">
        <h3 className="text-px-dim">{p.free} ({room - save.bag.length})</h3>
        <ul className={grid} aria-hidden><Spare n={room - save.bag.length} /></ul>
      </section> : <p className="text-pretty text-amber-200">{p.full}</p>}
    </WoodDialog>
  );
}

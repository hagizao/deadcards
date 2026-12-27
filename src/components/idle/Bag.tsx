import { useMemo, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { heroPower } from "../../lib/idle/engine";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { SLOTS, itemBonus, itemPower, relicOf, scrapValue, setOf, slotOf, upgradeCost, type Bonus, type Item, type Slot } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { BAG_MAX, equip, equipBest, relicTaken, scrap, unequip, upgrade } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";
import { ItemIcon, ItemName, PixelButton, Soul } from "./pixel";

/** Mochila ao lado do time: mostra o que serve no espaço escolhido, e tudo se a pessoa pedir. A seta marca o que deixa o herói escolhido mais forte. */
export function Bag({ game, view, heroes, picked, onPick }: { game: Game; view: View; heroes: HeroInfo[]; picked: { hero: number; slot: Slot }; onPick: (p: { hero: number; slot: Slot }) => void }) {
  const t = useT(IDLE);
  const { save } = view, camp = view.phase === "dead", { hero, slot } = picked, worn = save.gear[hero][slot], info = heroes[hero];
  const [all, setAll] = useState(false);
  const [uid, setUid] = useState<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const choose = (item: Item) => {
    setUid(item.uid); onPick({ hero, slot: slotOf(item) });
    // no celular a ficha fica embaixo da grade: traz ela para a tela
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const items = useMemo(() => {
    const gear = save.gear[hero], look = save.worn?.[hero], now = heroPower({ ...info, gear, look });
    // a ordem não depende do espaço escolhido, para os itens não trocarem de lugar a cada toque
    return save.bag.map((item) => ({ item, delta: heroPower({ ...info, look, gear: { ...gear, [slotOf(item)]: item } }) - now }))
      .sort((a, b) => SLOTS.indexOf(slotOf(a.item)) - SLOTS.indexOf(slotOf(b.item)) || itemPower(b.item) - itemPower(a.item) || a.item.uid - b.item.uid);
  }, [save.bag, save.gear, save.worn, hero, info]);
  const fitting = items.filter((i) => slotOf(i.item) === slot).sort((a, b) => b.delta - a.delta);
  // sem escolha, aparece a melhor opção para o espaço
  const open = fitting.find((i) => i.item.uid === uid) ?? fitting[0];
  // fracos: peças mais fracas que as três equipadas no mesmo espaço (relíquia nunca entra, o efeito dela pode interessar)
  const weak = save.bag.filter((i) => slotOf(i) !== "relic" && save.gear.every((g) => { const cur = g[slotOf(i)]; return cur && itemPower(cur) >= itemPower(i); })).map((i) => i.uid);
  const shown = all ? items : fitting;
  const taken = open && relicTaken(save, hero, open.item);
  return (
    <section className="pixel-panel flex flex-col pixel-tan" aria-labelledby="idle-bag">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 pixel-leather">
        <h2 id="idle-bag" className="font-pixel text-pixel text-dl-text">{t.bag(save.bag.length, BAG_MAX)}</h2>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" aria-pressed={all} onClick={() => setAll(!all)} className="min-h-11 cursor-pointer font-pixel text-pixel text-px-dim underline underline-offset-4 hover:text-dl-text focus-visible:outline-4 focus-visible:outline-zinc-100 active:text-px-gold">{all ? t.onlySlot(t.slots[slot]) : t.seeAll}</button>
          <PixelButton gold disabled={!camp} onClick={() => game.edit((s) => equipBest(s, heroes))}>{t.equipBest}</PixelButton>
        </div>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <h3 className="font-pixel text-pixel text-dl-text">{all ? t.everything : t.options(t.slots[slot])}</h3>
        {shown.length > 0 && <ul className="grid grid-cols-6 content-start gap-2 sm:grid-cols-[repeat(auto-fill,2.75rem)]" aria-label={all ? t.everything : t.options(t.slots[slot])}>
          {shown.map(({ item, delta }) => {
            const on = open?.item.uid === item.uid, fits = slotOf(item) === slot;
            return (
              <li key={item.uid} className="flex">
                <button type="button" aria-pressed={on} onClick={() => choose(item)}
                  className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : fits ? "" : "brightness-75 saturate-75"}`}
                  style={{ "--px-edge": on ? "var(--color-dl-text)" : rarityOf(item.rarity).c, "--px-tint": rarityOf(item.rarity).c } as React.CSSProperties}>
                  <ItemIcon item={item} className="size-9" />
                  <span className="sr-only"><ItemName item={item} />, {t.slots[slotOf(item)]}{delta > 0 && `, +${short(delta)} ${t.power}`}</span>
                  {delta > 0 && !relicTaken(save, hero, item) && <svg viewBox="0 0 5 5" aria-hidden className="absolute top-0.5 right-0.5 size-3.5 fill-emerald-400" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z" /></svg>}
                </button>
              </li>
            );
          })}
        </ul>}

        <div ref={sheet}>
          {open ? (
            <ItemSheet item={open.item} delta={open.delta} souls={save.souls} camp={camp} note={!camp ? t.locked : taken ? t.taken : undefined} onUpgrade={() => game.edit((s) => upgrade(s, open.item.uid))}>
              <PixelButton gold disabled={taken} onClick={() => game.edit((s) => equip(s, hero, open.item.uid))}>{t.equip}</PixelButton>
              <PixelButton onClick={() => game.edit((s) => scrap(s, [open.item.uid]))}>{t.scrap} <Soul /><span className="text-px-soul">{short(scrapValue(open.item))}</span></PixelButton>
            </ItemSheet>
          ) : <p className="font-pixel text-pixel text-pretty text-dl-text">{t.none}</p>}
        </div>

        <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3">
          <h3 className="font-pixel text-pixel text-px-dim">{t.wearing(info.name, t.slots[slot])}{!worn && <span className="text-dl-text"> ({t.empty.toLowerCase()})</span>}</h3>
          {worn && (
            <ItemSheet item={worn} sameSet={!!open && slot !== "relic" && setOf(open.item) === setOf(worn)} souls={save.souls} camp={camp} onUpgrade={() => game.edit((s) => upgrade(s, worn.uid))}>
              <PixelButton onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</PixelButton>
            </ItemSheet>
          )}
        </div>
        {camp && weak.length > 0 && <PixelButton onClick={() => game.edit((s) => scrap(s, weak))}>{t.scrapWeak(weak.length)}</PixelButton>}
      </div>
    </section>
  );
}

function ItemSheet({ item, delta, sameSet, souls, camp, note, onUpgrade, children }: { item: Item; delta?: number; sameSet?: boolean; souls: number; camp: boolean; note?: string; onUpgrade: () => void; children: React.ReactNode }) {
  const t = useT(IDLE);
  const locale = useLocale();
  const tier = rarityOf(item.rarity), bonus = itemBonus(item), relic = relicOf(item), set = setOf(item), cost = upgradeCost(item);
  const line = (Object.keys(bonus) as (keyof Bonus)[]).map((k) => {
    const v = bonus[k] ?? 0;
    return `+${v < 1 ? v.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }) : short(v)} ${t.stats[k]}`;
  });
  return (
    <div className="flex flex-col gap-3 font-pixel text-pixel">
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center pixel-slot" style={{ "--px-edge": tier.c, "--px-tint": tier.c } as React.CSSProperties}><ItemIcon item={item} className="size-9" /></span>
        <div className="flex min-w-0 flex-col">
          <p className="text-pretty" style={{ color: tier.c }}><ItemName item={item} /></p>
          <p className="flex flex-wrap gap-x-3 text-px-dim">{tier.name}, {t.foundAt(item.wave).toLocaleLowerCase(locale)}{delta !== undefined && delta !== 0 && <span className={delta > 0 ? "text-emerald-300" : "text-red-300"}>{delta > 0 ? "+" : "−"}{short(Math.abs(delta))} {t.power.toLowerCase()}</span>}</p>
          {line.length > 0 && <p className="flex flex-wrap gap-x-3 text-dl-text">{line.map((l) => <span key={l}>{l}</span>)}</p>}
        </div>
      </div>
      {(relic || set) && !sameSet && <p className="text-pretty text-px-dim">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p>}
      {note && <p className="text-amber-200">{note}</p>}
      {camp && <div className="flex flex-wrap gap-3">
        {children}
        <PixelButton disabled={cost > souls} onClick={onUpgrade}>{t.upgrade} <Soul /><span className="text-px-soul">{short(cost)}</span></PixelButton>
      </div>}
    </div>
  );
}

import { useId, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { heroPower } from "../../lib/idle/engine";
import { drawHide, onPaper } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { SLOTS, itemPower, relicOf, scrapValue, setOf, slotOf, upgradeCost, type Item, type Slot } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { improve } from "../../lib/idle/rewards";
import { RULE_MAX, bagRoom, buildOf, equip, equipBest, outclassed, planBest, planSwap, relicTaken, ruled, scrap, toggleLock, unequip } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { rarityOf } from "../../lib/idle/view";
import { ItemBonus, ItemIcon, ItemName, PixelButton, Soul } from "./pixel";
import { PackLevel, Spare } from "./PackDialog";
import { Paper, Texture } from "./Texture";

const hide = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawHide(g, box.w, box.h);

/** Mochila ao lado do time: mostra o que serve no espaço escolhido, e tudo se a pessoa pedir. A seta marca o que deixa o herói escolhido mais forte. */
export function Bag({ game, view, heroes, picked, wide, onPick }: { game: Game; /** Na tela grande do time: tudo à vista, com as fichas do lado. */ wide?: boolean; view: View; heroes: HeroInfo[]; picked: { hero: number; slot: Slot }; onPick: (p: { hero: number; slot: Slot }) => void }) {
  const t = useT(IDLE);
  const { save } = view, camp = view.phase === "dead", { hero, slot } = picked, worn = save.gear[hero][slot], info = heroes[hero];
  const id = useId(), [all, setAll] = useState(!!wide), room = bagRoom(save);
  const [uid, setUid] = useState<number | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const choose = (item: Item) => {
    setUid(item.uid); onPick({ hero, slot: slotOf(item) });
    // no celular a ficha fica embaixo da grade: traz ela para a tela
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const items = useMemo(() => {
    const build = buildOf(save, info, hero), now = heroPower(build);
    // a ordem não depende do espaço escolhido, para os itens não trocarem de lugar a cada toque
    return save.bag.map((item) => ({ item, delta: heroPower({ ...build, gear: { ...build.gear, [slotOf(item)]: item } }) - now }))
      .sort((a, b) => SLOTS.indexOf(slotOf(a.item)) - SLOTS.indexOf(slotOf(b.item)) || itemPower(b.item) - itemPower(a.item) || a.item.uid - b.item.uid);
  }, [save, hero, info]);
  const fitting = items.filter((i) => slotOf(i.item) === slot).sort((a, b) => b.delta - a.delta);
  // sem escolha, aparece a melhor opção para o espaço
  const open = fitting.find((i) => i.item.uid === uid) ?? fitting[0];
  // com regra, só o que ela manda desmanchar; sem regra, tudo o que perde para as três peças equipadas
  const rule = save.rule ?? 0, weak = save.bag.filter((i) => (rule ? ruled(save, i) : outclassed(save, i))).map((i) => i.uid);
  /** Vaga que vai receber o item quando a run acabar. */
  const bound = (item: Item) => save.plan?.findIndex((p) => p[slotOf(item)] === item.uid) ?? -1;
  const shown = all ? items : fitting;
  const taken = open && relicTaken(save, hero, open.item);
  const ruling = (
    <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 font-pixel text-pixel text-dl-text">{t.tidy.rule}
          <select value={rule} aria-describedby={`${id}rule`} onChange={(e) => { const n = Number(e.target.value); game.tidy((s) => ({ ...s, rule: n || undefined })); }} className="min-h-11 min-w-36 flex-1 cursor-pointer bg-px-well px-3 font-pixel text-pixel text-dl-text pixel-slot hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100">
            <option value={0}>{t.tidy.off}</option>
            {[...RARITY_KEYS].reverse().slice(0, RULE_MAX).map((k, i) => <option key={k} value={i + 1}>{t.tidy.upTo(rarityOf(k).name)}</option>)}
          </select>
        </label>
        {weak.length > 0 && <PixelButton onClick={() => game.tidy((s) => scrap(s, weak))}>{rule ? t.tidy.now(weak.length) : t.scrapWeak(weak.length)}</PixelButton>}
      </div>
      <p id={`${id}rule`} className="font-pixel text-pixel text-pretty text-px-dim">{t.tidy.ruleHint}</p>
    </div>
  );
  return (
    <section className="pixel-panel isolate flex flex-col pixel-tan" aria-labelledby={id}>
      <Texture still draw={hide} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 pixel-leather">
        <h2 id={id} className="font-pixel text-pixel text-dl-text">{t.bag(save.bag.length, room)}</h2>
        <div className="flex flex-wrap items-center gap-4 font-pixel text-pixel">
          <PackLevel game={game} view={view} />
          <button type="button" aria-pressed={all} onClick={() => setAll(!all)} className="min-h-11 cursor-pointer font-pixel text-pixel text-px-dim underline underline-offset-4 hover:text-dl-text focus-visible:outline-4 focus-visible:outline-zinc-100 active:text-px-gold">{all ? t.onlySlot(t.slots[slot]) : t.seeAll}</button>
          <PixelButton gold onClick={() => (camp ? game.edit((s) => equipBest(s, heroes)) : game.tidy((s) => planBest(s, heroes)))}>{camp ? t.equipBest : t.tidy.planBest}</PixelButton>
        </div>
      </div>

      <div className={wide ? "grid items-start gap-6 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]" : "flex flex-col gap-4 p-4"}>
        <div className={wide ? "flex flex-col gap-4" : "contents"}>
        <h3 className="font-pixel text-pixel text-dl-text">{all ? t.everything : t.options(t.slots[slot])}</h3>
        {(shown.length > 0 || all) && <ul className="grid grid-cols-6 content-start gap-2 sm:grid-cols-[repeat(auto-fill,2.75rem)]" aria-label={all ? t.everything : t.options(t.slots[slot])}>
          {shown.map(({ item, delta }) => {
            const on = open?.item.uid === item.uid, fits = slotOf(item) === slot;
            return (
              <li key={item.uid} className="flex">
                <button type="button" aria-pressed={on} onClick={() => choose(item)}
                  className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : fits ? "" : "brightness-75 saturate-75"}`}
                  style={{ "--px-edge": on ? "var(--color-dl-text)" : rarityOf(item.rarity).c, "--px-tint": rarityOf(item.rarity).c } as React.CSSProperties}>
                  <ItemIcon item={item} className="size-9" />
                  <span className="sr-only"><ItemName item={item} />, {t.slots[slotOf(item)]}{delta > 0 && `, +${short(delta)} ${t.power}`}{item.lock && `, ${t.tidy.locked}`}{bound(item) >= 0 && `, ${t.tidy.planned(heroes[bound(item)].name)}`}</span>
                  {item.lock && <Lock className="absolute bottom-0.5 left-0.5 h-3.5 fill-px-gold" />}
                  {bound(item) >= 0 && <svg viewBox="0 0 5 5" aria-hidden className="absolute right-0.5 bottom-0.5 size-3.5 fill-px-soul" shapeRendering="crispEdges"><path d="M0 0h5v1H4v1H3v1h1v1h1v1H0V4h1V3h1V2H1V1H0z" /></svg>}
                  {delta > 0 && !relicTaken(save, hero, item) && <svg viewBox="0 0 5 5" aria-hidden className="absolute top-0.5 right-0.5 size-3.5 fill-emerald-400" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z" /></svg>}
                </button>
              </li>
            );
          })}
          {all && <Spare n={room - save.bag.length} />}
        </ul>}
        {wide && ruling}
        </div>

        <div className={wide ? "flex flex-col gap-4" : "contents"}>
        <div ref={sheet}>
          {open ? (
            <ItemSheet item={open.item} delta={open.delta} souls={save.souls} camp={camp} note={taken ? t.taken : bound(open.item) >= 0 ? t.tidy.planned(heroes[bound(open.item)].name) : !camp ? t.tidy.planNote : undefined} onLock={() => game.tidy((s) => toggleLock(s, open.item.uid))} onUpgrade={() => game.edit((s) => improve(s, open.item.uid, Date.now()))}>
              {camp ? <PixelButton gold disabled={taken} onClick={() => game.edit((s) => equip(s, hero, open.item.uid))}>{t.equip}</PixelButton>
                : <PixelButton gold={bound(open.item) !== hero} disabled={taken} onClick={() => game.tidy((s) => planSwap(s, hero, slot, open.item.uid))}>{bound(open.item) === hero ? t.tidy.unplan : t.tidy.plan}</PixelButton>}
              <PixelButton disabled={open.item.lock} onClick={() => game.tidy((s) => scrap(s, [open.item.uid]))}>{t.scrap} <Soul /><span className="text-px-soul">{short(scrapValue(open.item))}</span></PixelButton>
            </ItemSheet>
          ) : <p className="font-pixel text-pixel text-pretty text-dl-text">{t.none}</p>}
        </div>

        <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3">
          <h3 className="font-pixel text-pixel text-px-dim">{t.wearing(info.name, t.slots[slot])}{!worn && <span className="text-dl-text"> ({t.empty.toLowerCase()})</span>}</h3>
          {worn && (
            <ItemSheet item={worn} sameSet={!!open && slot !== "relic" && setOf(open.item) === setOf(worn)} souls={save.souls} camp={camp} onLock={() => game.tidy((s) => toggleLock(s, worn.uid))} onUpgrade={() => game.edit((s) => improve(s, worn.uid, Date.now()))}>
              <PixelButton disabled={!camp} onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</PixelButton>
            </ItemSheet>
          )}
        </div>
        </div>
        {!wide && ruling}
      </div>
    </section>
  );
}

export const Lock = ({ open, className }: { open?: boolean; className: string }) => <svg viewBox="0 0 7 8" aria-hidden className={`shrink-0 ${className}`} shapeRendering="crispEdges"><path d={open ? "M2 0h3v1h1v1H5V1H2v3h5v4H0V4h1V1h1z" : "M2 0h3v1h1v3h1v4H0V4h1V1h1zM2 1v3h3V1z"} /></svg>;

export function ItemSheet({ item, delta, sameSet, souls, camp, note, onLock, onUpgrade, children }: { item: Item; delta?: number; sameSet?: boolean; souls: number; camp: boolean; note?: string; onLock: () => void; /** Sem isso, a ficha não oferece melhorar. */ onUpgrade?: () => void; children: React.ReactNode }) {
  const t = useT(IDLE);
  const locale = useLocale();
  const tier = rarityOf(item.rarity), relic = relicOf(item), set = setOf(item), cost = upgradeCost(item);
  return (
    <Paper quiet={delta === undefined} seal={tier.c} className="font-pixel text-pixel">
      <div className="flex items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center pixel-slot" style={{ "--px-edge": tier.c, "--px-tint": tier.c } as React.CSSProperties}><ItemIcon item={item} className="size-9" /></span>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-pretty" style={{ color: onPaper(tier.c) }}><ItemName item={item} /></p>
          <p className="flex flex-wrap gap-x-3 text-px-paper-dim">{tier.name}, {t.foundAt(item.wave).toLocaleLowerCase(locale)}{delta !== undefined && delta !== 0 && <span className={delta > 0 ? "text-emerald-900" : "text-px-apple-dark"}>{delta > 0 ? "+" : "−"}{short(Math.abs(delta))} {t.power.toLowerCase()}</span>}</p>
          <p className="flex flex-wrap gap-x-3 empty:hidden"><ItemBonus item={item} /></p>
        </div>
        <PixelButton className="w-11 shrink-0" pressed={!!item.lock} label={item.lock ? t.tidy.unlock : t.tidy.lock} onClick={onLock}><Lock open={!item.lock} className="h-5 fill-current" /></PixelButton>
      </div>
      {(relic || set) && !sameSet && <p className="text-pretty text-px-paper-dim">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p>}
      {note && <p className="text-pretty text-px-apple-dark">{note}</p>}
      <div className="flex flex-wrap gap-3">
        {children}
        {onUpgrade && <PixelButton disabled={!camp || cost > souls} onClick={onUpgrade}>{t.upgrade} <Soul /><span className="text-px-soul">{short(cost)}</span></PixelButton>}
      </div>
    </Paper>
  );
}

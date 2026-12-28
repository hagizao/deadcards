import { useId, useMemo, useRef, useState } from "react";
import { useT } from "../../lib/i18n";
import { heroPower } from "../../lib/idle/engine";
import { drawHide } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { SLOTS, itemPower, setOf, slotOf, type Item, type Slot } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { improve } from "../../lib/idle/rewards";
import { RULE_MAX, VAULT_MAX, bagRoom, buildOf, copies, equip, equipBest, outclassed, planBest, planSwap, relicTaken, ruled, scrap, storedOf, toggleLock, unequip, vaultOf } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { rarityOf } from "../../lib/idle/view";
import { BulkDialog, TidyUp } from "./BulkDialog";
import { carry, holdStill } from "./drag";
import { CELLS, ItemCell } from "./ItemCell";
import { ItemSheet, Part } from "./ItemSheet";
import { PackDialog } from "./PackDialog";
import { PixelButton } from "./pixel";
import { Texture } from "./Texture";

const hide = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawHide(g, box.w, box.h);

/** O inventário e a mochila, juntos, com o time: mostra o que serve no espaço escolhido, e tudo se a pessoa pedir. A seta marca o que deixa o herói escolhido mais forte. */
export function Bag({ game, view, heroes, picked, wide, all, onAll, onPick }: { game: Game; /** Na tela grande do time: tudo à vista, com as fichas do lado. */ wide?: boolean; view: View; heroes: HeroInfo[]; picked: { hero: number; slot: Slot; /** Item escolhido na grade. Tocar no espaço do herói tira a escolha. */ uid?: number }; /** Mostra tudo, e não só o que serve no espaço. */ all: boolean; onAll: (on: boolean) => void; onPick: (p: { hero: number; slot: Slot; uid?: number }) => void }) {
  const t = useT(IDLE);
  const { save } = view, camp = view.phase === "dead", { hero, slot, uid } = picked, worn = save.gear[hero][slot], info = heroes[hero];
  const id = useId(), [sub, setSub] = useState<"bulk" | "pack" | null>(null), count = useMemo(() => copies(save), [save]);
  const sheet = useRef<HTMLDivElement>(null);
  const choose = (item: Item) => {
    onPick({ hero, slot: slotOf(item), uid: item.uid });
    // no celular a ficha fica embaixo da grade: traz ela para a tela
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const items = useMemo(() => {
    const build = buildOf(save, info, hero), now = heroPower(build);
    // a ordem não depende do espaço escolhido, para os itens não trocarem de lugar a cada toque
    return storedOf(save).map((item) => ({ item, delta: heroPower({ ...build, gear: { ...build.gear, [slotOf(item)]: item } }) - now }))
      .sort((a, b) => SLOTS.indexOf(slotOf(a.item)) - SLOTS.indexOf(slotOf(b.item)) || itemPower(b.item) - itemPower(a.item) || a.item.uid - b.item.uid);
  }, [save, hero, info]);
  const fitting = items.filter((i) => slotOf(i.item) === slot).sort((a, b) => b.delta - a.delta);
  // sem escolha, aparece a melhor opção para o espaço
  const chosen = fitting.find((i) => i.item.uid === uid), open = chosen ?? fitting[0];
  // com o time à vista só cabe uma ficha: a do item escolhido ou, sem escolha, a do que o herói já usa
  const own = !!wide && !chosen && !!worn;
  // com regra, só o que ela manda desmanchar; sem regra, tudo o que perde para as três peças equipadas
  const rule = save.rule ?? 0, weak = storedOf(save).filter((i) => (rule ? ruled(save, i) : outclassed(save, i))).map((i) => i.uid);
  /** Vaga que vai receber o item quando a run acabar. */
  const bound = (item: Item) => save.plan?.findIndex((p) => p[slotOf(item)] === item.uid) ?? -1;
  const shown = all ? items : fitting;
  /** Veste o item num herói ou, com o time lutando, deixa a troca preparada. */
  const give = (to: number, item: Item) => {
    if (relicTaken(save, to, item)) return;
    if (camp) game.edit((s) => equip(s, to, item.uid)); else if (bound(item) !== to) game.tidy((s) => planSwap(s, to, slotOf(item), item.uid));
    playSound("coin");
    onPick({ hero: to, slot: slotOf(item), uid: camp ? undefined : item.uid });
  };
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
    <section ref={holdStill} data-drop="bag" className={`pixel-panel isolate flex flex-col pixel-tan data-over:outline-4 data-over:outline-px-gold data-over:outline-dashed ${wide ? "min-h-0 flex-1" : ""}`} aria-labelledby={id}>
      <Texture still draw={hide} />
      <div className={`flex flex-wrap items-center justify-between gap-3 px-4 pixel-leather ${wide ? "py-1.5" : "py-3"}`}>
        <h2 id={id} className="font-pixel text-pixel text-dl-text">{t.store.title(vaultOf(save).length, VAULT_MAX)}</h2>
        <div className="flex flex-wrap items-center gap-4 font-pixel text-pixel">
          <PixelButton onClick={() => setSub("pack")}>{t.store.pack(save.bag.length, bagRoom(save))}</PixelButton>
          {/* só no servidor local, como os botões de teste da loja */}
          {import.meta.env.DEV && <PixelButton onClick={() => game.devUnlock()}>{t.dev.unlock}</PixelButton>}
          <PixelButton disabled={!items.length} onClick={() => setSub("bulk")}>{t.bulk.open}</PixelButton>
          <button type="button" aria-pressed={all} onClick={() => onAll(!all)} className="min-h-11 cursor-pointer font-pixel text-pixel text-px-dim underline underline-offset-4 hover:text-dl-text focus-visible:outline-4 focus-visible:outline-zinc-100 active:text-px-gold">{all ? t.onlySlot(t.slots[slot]) : t.seeAll}</button>
          <PixelButton gold onClick={() => (camp ? game.edit((s) => equipBest(s, heroes)) : game.tidy((s) => planBest(s, heroes)))}>{camp ? t.equipBest : t.tidy.planBest}</PixelButton>
        </div>
      </div>

      <div className={wide ? "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] gap-4 px-4 py-2" : "flex flex-col gap-4 p-4"}>
        <div className={wide ? "flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-1" : "contents"}>
        <h3 className="font-pixel text-pixel text-dl-text">{all ? t.store.everything : t.store.for(t.slots[slot])} ({shown.length})</h3>
        {shown.length > 0 && <ul className={CELLS} aria-label={all ? t.store.everything : t.store.for(t.slots[slot])}>
          {shown.map(({ item, delta }) => (
            <ItemCell key={item.uid} item={item} on={!own && open?.item.uid === item.uid} count={count.get(item.def)} dim={slotOf(item) !== slot} onClick={() => choose(item)} onDoubleClick={() => give(hero, item)}
              onPointerDown={(e) => carry(e, { slot: slotOf(item), can: (to) => to !== "bag" && !relicTaken(save, to, item), drop: (to) => { if (to !== "bag") give(to, item); } })}
              more={`${delta > 0 ? `, +${short(delta)} ${t.power}` : ""}${bound(item) >= 0 ? `, ${t.tidy.planned(heroes[bound(item)].name)}` : ""}`}>
              {bound(item) >= 0 && <svg viewBox="0 0 5 5" aria-hidden className="absolute right-0.5 bottom-0.5 size-3.5 fill-px-soul" shapeRendering="crispEdges"><path d="M0 0h5v1H4v1H3v1h1v1h1v1H0V4h1V3h1V2H1V1H0z" /></svg>}
              {delta > 0 && !relicTaken(save, hero, item) && <svg viewBox="0 0 5 5" aria-hidden className="absolute top-0.5 right-0.5 size-3.5 fill-emerald-400" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z" /></svg>}
            </ItemCell>
          ))}
        </ul>}
        <TidyUp game={game} view={view} />
        {wide && ruling}
        </div>

        <div className={wide ? "flex min-h-0 flex-col" : "contents"}>
        {!own && <div ref={sheet} className={wide ? "flex min-h-0 flex-1 flex-col" : undefined}>
          {open ? (
            <ItemSheet pin={wide} worn={wide ? worn : undefined} wearer={info.name} item={open.item} delta={open.delta} save={save} camp={camp} note={taken ? t.taken : bound(open.item) >= 0 ? t.tidy.planned(heroes[bound(open.item)].name) : !camp ? t.tidy.planNote : undefined} onLock={() => game.tidy((s) => toggleLock(s, open.item.uid))} onUpgrade={() => game.edit((s) => improve(s, open.item.uid, Date.now()))}>
              {camp ? <PixelButton gold disabled={taken} onClick={() => game.edit((s) => equip(s, hero, open.item.uid))}>{t.equip}</PixelButton>
                : <PixelButton gold={bound(open.item) !== hero} disabled={taken} onClick={() => game.tidy((s) => planSwap(s, hero, slot, open.item.uid))}>{bound(open.item) === hero ? t.tidy.unplan : t.tidy.plan}</PixelButton>}
              <Part game={game} item={open.item} />
            </ItemSheet>
          ) : <p className="font-pixel text-pixel text-pretty text-dl-text">{t.none}</p>}
        </div>}

        {(!wide || own) && <div className={wide ? "flex min-h-0 flex-1 flex-col gap-1" : "flex flex-col gap-3 border-t-2 border-px-rim pt-3"}>
          <h3 className="font-pixel text-pixel text-px-dim">{t.wearing(info.name, t.slots[slot])}{!worn && <span className="text-dl-text"> ({t.empty.toLowerCase()})</span>}</h3>
          {worn && (
            <ItemSheet pin={wide} item={worn} sameSet={!!open && slot !== "relic" && setOf(open.item) === setOf(worn)} save={save} camp={camp} note={camp ? undefined : t.locked} onLock={() => game.tidy((s) => toggleLock(s, worn.uid))} onUpgrade={() => game.edit((s) => improve(s, worn.uid, Date.now()))}>
              <PixelButton disabled={!camp} onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</PixelButton>
            </ItemSheet>
          )}
        </div>}
        </div>
        {!wide && ruling}
      </div>
      {sub === "bulk" && <BulkDialog game={game} view={view} onClose={() => setSub(null)} />}
      {sub === "pack" && <PackDialog game={game} view={view} onClose={() => setSub(null)} />}
    </section>
  );
}

import { useId, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { heroPower } from "../../lib/idle/engine";
import { COSMETICS, isLookSlot, type LookSlot } from "../../lib/idle/cosmetics";
import { drawHide } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { SLOTS, itemPower, setOf, slotOf, type Item, type Slot } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWELS, isJewelSlot, type JewelSlot } from "../../lib/idle/jewels";
import { short } from "../../lib/idle/render";
import { improve } from "../../lib/idle/rewards";
import { RULE_MAX, VAULT_MAX, bagRoom, buildOf, copies, equip, equipBest, outclassed, planBest, planSwap, relicTaken, ruled, scrap, storedOf, toggleLock, unequip, vaultOf, wearJewel, wearLook } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { SHELVES, lookTier, rankTier, rarityOf, type Shelf } from "../../lib/idle/view";
import { BulkDialog, TidyUp } from "./BulkDialog";
import { carry, holdStill } from "./drag";
import { CELLS, ItemCell } from "./ItemCell";
import { LookSheet } from "./Closet";
import { PieceCell, SHELF, type Piece } from "./Collection";
import { ItemSheet, Part } from "./ItemSheet";
import { JewelSheet } from "./JewelBox";
import { PackDialog } from "./PackDialog";
import { PixelButton } from "./pixel";
import type { Pick } from "./TeamPanel";
import { Texture } from "./Texture";

/** O que a grade do inventário mostra. */
export type Filter = Shelf | JewelSlot | LookSlot;

const hide = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawHide(g, box.w, box.h);

/**
 * Tudo o que a pessoa tem, junto: equipamento, joias e cosméticos, com um filtro por tipo. Tocar num espaço do herói filtra o que serve nele.
 * A seta marca o equipamento que deixa o herói escolhido mais forte.
 */
export function Bag({ game, view, heroes, picked, wide, shelf, onShelf, onPick, onShop }: { game: Game; /** Na tela grande do time: tudo à vista, com as fichas do lado. */ wide?: boolean; view: View; heroes: HeroInfo[]; picked: Pick; /** O que a grade mostra: um tipo de peça ou só o que serve num espaço de joia ou cosmético. */ shelf: Filter; onShelf: (f: Filter) => void; onPick: (p: Pick) => void; onShop: () => void }) {
  const t = useT(IDLE), locale = useLocale();
  const { save } = view, camp = view.phase === "dead", { hero, uid, key } = picked, info = heroes[hero];
  // com uma joia ou um cosmético escolhido, a ficha é a deles; o equipamento fica no espaço da arma, sem aparecer
  const adorn = isJewelSlot(picked.slot) || isLookSlot(picked.slot) ? picked.slot : null, slot: Slot = adorn ? "weapon" : (picked.slot as Slot), worn = save.gear[hero][slot];
  const id = useId(), [sub, setSub] = useState<"bulk" | "pack" | null>(null), count = useMemo(() => copies(save), [save]);
  const sheet = useRef<HTMLDivElement>(null);
  const pick = (p: Pick) => {
    onPick(p);
    // no celular a ficha fica embaixo da grade: traz ela para a tela
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const choose = (item: Item) => pick({ hero, slot: slotOf(item), uid: item.uid });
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
  const shown = shelf === "all" ? items : (SLOTS as readonly string[]).includes(shelf) ? items.filter((i) => slotOf(i.item) === shelf) : [];
  // joias e cosméticos: na página de tudo só os da pessoa; no filtro deles, também os que faltam
  const pieces = useMemo(() => [
    ...JEWELS.map((j) => ({ key: j.key as string, slot: j.slot as JewelSlot | LookSlot, name: t.jewels[j.key], tier: rankTier(j.rank), icon: () => jewelIcon(j), mine: !!save.jewels?.includes(j.key) })),
    ...COSMETICS.map((c) => ({ key: c.key as string, slot: c.slot as JewelSlot | LookSlot, name: t.looks[c.key], tier: lookTier(c), icon: () => lookIcon(c), mine: !!save.looks?.includes(c.key) })),
  ].filter((p) => (shelf === "all" ? p.mine : p.slot === shelf || (shelf === "jewel" && isJewelSlot(p.slot)) || (shelf === "look" && isLookSlot(p.slot)))).map((p) => ({ ...p, icon: p.icon() })), [t, save.jewels, save.looks, shelf]);
  const wearing = (s: JewelSlot | LookSlot) => (isJewelSlot(s) ? save.adorn?.[hero]?.[s] : save.worn?.[hero]?.[s]);
  /** A peça da ficha: a escolhida, a que o herói usa ali ou a última que a pessoa ganhou. */
  const gem = adorn && isJewelSlot(adorn) ? JEWELS.find((j) => j.key === (key ?? wearing(adorn))) ?? JEWELS.filter((j) => j.slot === adorn).sort((a, b) => Number(save.jewels?.includes(b.key) ?? 0) - Number(save.jewels?.includes(a.key) ?? 0))[0] : undefined;
  const look = adorn && isLookSlot(adorn) ? COSMETICS.find((c) => c.key === (key ?? wearing(adorn))) ?? COSMETICS.filter((c) => c.slot === adorn).sort((a, b) => Number(save.looks?.includes(b.key) ?? 0) - Number(save.looks?.includes(a.key) ?? 0))[0] : undefined;
  const openPiece: Piece | null = gem ? { key: gem.key, name: t.jewels[gem.key], tier: rankTier(gem.rank), icon: jewelIcon(gem), mine: !!save.jewels?.includes(gem.key) } : look ? { key: look.key, name: t.looks[look.key], tier: lookTier(look), icon: lookIcon(look), mine: !!save.looks?.includes(look.key) } : null;
  const dress = (to: number, s: JewelSlot | LookSlot, k: string) => {
    if (!camp) return;
    game.edit((x) => (isJewelSlot(s) ? wearJewel(x, to, s, k as Parameters<typeof wearJewel>[3]) : wearLook(x, to, s, k as Parameters<typeof wearLook>[3])));
    playSound("coin");
    onPick({ hero: to, slot: s, key: k });
  };
  /** Veste o item num herói ou, com o time lutando, deixa a troca preparada. */
  const give = (to: number, item: Item) => {
    if (relicTaken(save, to, item)) return;
    if (camp) game.edit((s) => equip(s, to, item.uid)); else if (bound(item) !== to) game.tidy((s) => planSwap(s, to, slotOf(item), item.uid));
    playSound("coin");
    onPick({ hero: to, slot: slotOf(item), uid: camp ? undefined : item.uid });
  };
  const taken = open && relicTaken(save, hero, open.item);
  const loose = isJewelSlot(shelf) ? t.jewelSlots[shelf] : isLookSlot(shelf) ? t.lookSlots[shelf] : null, title = loose ? loose.charAt(0).toLocaleUpperCase(locale) + loose.slice(1) : t.shelf[shelf as Shelf];
  const gearShelf = shelf === "all" || (SLOTS as readonly string[]).includes(shelf), hint = shelf === "jewel" || isJewelSlot(shelf) ? t.jewel.hint : shelf === "look" || isLookSlot(shelf) ? t.look.hint : "";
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
          <PixelButton gold onClick={() => (camp ? game.edit((s) => equipBest(s, heroes)) : game.tidy((s) => planBest(s, heroes)))}>{camp ? t.equipBest : t.tidy.planBest}</PixelButton>
        </div>
      </div>

      <div className={`flex flex-wrap items-center justify-between gap-x-4 px-3 font-pixel text-pixel ${wide ? "" : "pt-3"}`}>
      <div role="group" aria-label={t.shelf.label} className="flex flex-wrap gap-x-1">
        {SHELVES.map((k) => { const on = k === shelf || (k === "jewel" && isJewelSlot(shelf)) || (k === "look" && isLookSlot(shelf)); return (
          <button key={k} type="button" aria-pressed={on} onClick={() => onShelf(k)} className={`min-h-11 cursor-pointer border-b-4 px-2.5 hover:text-dl-text focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-zinc-100 active:text-px-gold ${on ? "border-px-gold text-px-gold" : "border-transparent text-px-dim"}`}>{t.shelf[k]}</button>
        ); })}
      </div>
      <h3 className="px-2 text-dl-text">{title} ({shown.length + pieces.filter((p) => p.mine).length}{pieces.some((p) => !p.mine) && `/${pieces.length}`})</h3>
      </div>

      <div className={wide ? SHELF : "flex flex-col gap-4 p-4"}>
        <div className={wide ? "flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-1" : "contents"}>
        {shown.length + pieces.length > 0 && <ul className={CELLS} aria-label={title}>
          {shown.map(({ item, delta }) => (
            <ItemCell key={item.uid} item={item} on={!adorn && !own && open?.item.uid === item.uid} count={count.get(item.def)} onClick={() => choose(item)} onDoubleClick={() => give(hero, item)}
              onPointerDown={(e) => carry(e, { slot: slotOf(item), can: (to) => to !== "bag" && !relicTaken(save, to, item), drop: (to) => { if (to !== "bag") give(to, item); } })}
              more={`${delta > 0 ? `, +${short(delta)} ${t.power}` : ""}${bound(item) >= 0 ? `, ${t.tidy.planned(heroes[bound(item)].name)}` : ""}`}>
              {bound(item) >= 0 && <svg viewBox="0 0 5 5" aria-hidden className="absolute right-0.5 bottom-0.5 size-3.5 fill-px-soul" shapeRendering="crispEdges"><path d="M0 0h5v1H4v1H3v1h1v1h1v1H0V4h1V3h1V2H1V1H0z" /></svg>}
              {delta > 0 && !relicTaken(save, hero, item) && <svg viewBox="0 0 5 5" aria-hidden className="absolute top-0.5 right-0.5 size-3.5 fill-emerald-400" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z" /></svg>}
            </ItemCell>
          ))}
          {pieces.map((p) => (
            <PieceCell key={p.key} piece={p} on={openPiece?.key === p.key} missing={isJewelSlot(p.slot) ? t.jewel.missing : t.look.missing} onClick={() => pick({ hero, slot: p.slot, key: p.key })} onDoubleClick={() => dress(hero, p.slot, p.key)}
              onPointerDown={(e) => { if (camp) carry(e, { slot: p.slot, can: (to) => to !== "bag", drop: (to) => { if (to !== "bag") dress(to, p.slot, p.key); } }); }} />
          ))}
        </ul>}
        {hint && <p className="font-pixel text-pixel text-pretty text-px-dim">{hint}</p>}
        {gearShelf && <TidyUp game={game} view={view} />}
        {wide && gearShelf && ruling}
        </div>

        <div className={wide ? "flex min-h-0 flex-col" : "contents"}>
        {openPiece && <div ref={sheet} className={wide ? "flex min-h-0 flex-1 flex-col" : undefined}>
          {gem ? <JewelSheet key={gem.key} wide={wide} game={game} view={view} heroes={heroes} hero={hero} jewel={gem} piece={openPiece} onShop={onShop} /> : look && <LookSheet wide={wide} game={game} view={view} heroes={heroes} hero={hero} look={look} piece={openPiece} />}
        </div>}
        {!adorn && !own && <div ref={sheet} className={wide ? "flex min-h-0 flex-1 flex-col" : undefined}>
          {open ? (
            <ItemSheet pin={wide} worn={wide ? worn : undefined} wearer={info.name} item={open.item} delta={open.delta} save={save} camp={camp} note={taken ? t.taken : bound(open.item) >= 0 ? t.tidy.planned(heroes[bound(open.item)].name) : !camp ? t.tidy.planNote : undefined} onLock={() => game.tidy((s) => toggleLock(s, open.item.uid))} onUpgrade={() => game.edit((s) => improve(s, open.item.uid, Date.now()))}>
              {camp ? <PixelButton gold disabled={taken} onClick={() => game.edit((s) => equip(s, hero, open.item.uid))}>{t.equip}</PixelButton>
                : <PixelButton gold={bound(open.item) !== hero} disabled={taken} onClick={() => game.tidy((s) => planSwap(s, hero, slot, open.item.uid))}>{bound(open.item) === hero ? t.tidy.unplan : t.tidy.plan}</PixelButton>}
              <Part game={game} item={open.item} />
            </ItemSheet>
          ) : <p className="font-pixel text-pixel text-pretty text-dl-text">{t.none}</p>}
        </div>}

        {!adorn && (!wide || own) && <div className={wide ? "flex min-h-0 flex-1 flex-col gap-1" : "flex flex-col gap-3 border-t-2 border-px-rim pt-3"}>
          <h3 className="font-pixel text-pixel text-px-dim">{t.wearing(info.name, t.slots[slot])}{!worn && <span className="text-dl-text"> ({t.empty.toLowerCase()})</span>}</h3>
          {worn && (
            <ItemSheet pin={wide} item={worn} sameSet={!!open && slot !== "relic" && setOf(open.item) === setOf(worn)} save={save} camp={camp} note={camp ? undefined : t.locked} onLock={() => game.tidy((s) => toggleLock(s, worn.uid))} onUpgrade={() => game.edit((s) => improve(s, worn.uid, Date.now()))}>
              <PixelButton disabled={!camp} onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</PixelButton>
            </ItemSheet>
          )}
        </div>}
        </div>
        {!wide && gearShelf && ruling}
      </div>
      {sub === "bulk" && <BulkDialog game={game} view={view} onClose={() => setSub(null)} />}
      {sub === "pack" && <PackDialog game={game} view={view} onClose={() => setSub(null)} />}
    </section>
  );
}

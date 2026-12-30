import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { STAT_KEYS } from "../../lib/cardKinds";
import { useT } from "../../lib/i18n";
import { COSMETICS, isLookSlot, rivalOf, seatOf, type LookSlot } from "../../lib/idle/cosmetics";
import { FAVOR, heroPower } from "../../lib/idle/engine";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { rarityRank, SLOTS, activeSet, itemPower, setOf, slotOf, type Item, type Slot } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWELS, isJewelSlot, type JewelSlot } from "../../lib/idle/jewels";
import { MENU } from "../../lib/idle/menuText";
import { short, type HeroSkin } from "../../lib/idle/render";
import { improve } from "../../lib/idle/rewards";
import { bagRoom, buildOf, copies, equip, equipBest, planBest, planSwap, relicTaken, storedOf, toggleLock, twin, unequip, vaultOf, VAULT_MAX, wearJewel, wearLook } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { itemIcon, lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { lookTier, rankTier, rarityOf, shelfOf, slotFrame, type Filter } from "../../lib/idle/view";
import { STAT_NAMES } from "../../lib/statNames";
import { BulkDialog, Purse } from "./BulkDialog";
import { LookSheet } from "./Closet";
import { Effect } from "./Effect";
import { PieceCell, type Piece } from "./Collection";
import { carry, holdStill } from "./drag";
import { FullDialog } from "./FullDialog";
import { CELLS, ItemCell, Lock } from "./ItemCell";
import { ItemSheet, Part } from "./ItemSheet";
import { JewelSheet } from "./JewelBox";
import { Row, Sheet } from "./NewsDialog";
import { PackDialog } from "./PackDialog";
import { ItemName, PixelButton } from "./pixel";
import { HeroSwitch, Tabs, type TeamTab } from "./Tabs";
import { HeroPanel, type Pick } from "./TeamPanel";
import { Paper } from "./Texture";

const Up = () => <svg viewBox="0 0 5 5" aria-hidden className="absolute top-0.5 right-0.5 size-3.5 fill-emerald-400" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H3v2H2V3H0V2h1V1h1z" /></svg>;
const Bound = () => <svg viewBox="0 0 5 5" aria-hidden className="absolute right-0.5 bottom-0.5 size-3.5 fill-px-soul" shapeRendering="crispEdges"><path d="M0 0h5v1H4v1H3v1h1v1h1v1H0V4h1V3h1V2H1V1H0z" /></svg>;

/**
 * O time, um herói por vez: ele de um lado, com as vagas em volta, o inventário no meio, em folhas por tipo de peça, e a ficha do que foi escolhido.
 * Com uma vaga escolhida, a folha mostra só o que serve nela, pelo nome e do melhor para o pior.
 */
export function TeamDialog({ game, view, heroes, skins, specials, lent, hero, onHero, free, onGo, onSheet, onShop, onClose }: { game: Game; view: View; heroes: HeroInfo[]; skins: HeroSkin[]; /** Quais cartas são especiais, e quais são emprestadas. */ specials: boolean[]; lent: boolean[]; hero: number; onHero: (i: number) => void; /** Pontos de habilidade por gastar. */ free: number; onGo: (to: TeamTab) => void; onSheet: () => void; onShop: () => void; onClose: () => void }) {
  const t = useT(IDLE), m = useT(MENU), names = useT(STAT_NAMES);
  const { save } = view, camp = view.phase === "dead", info = heroes[hero], gear = save.gear[hero];
  const [picked, setPicked] = useState<Pick | null>(null), [filter, setFilter] = useState<Filter>("all"), [sub, setSub] = useState<"bulk" | "pack" | null>(null);
  const list = useRef<HTMLDivElement>(null), count = useMemo(() => copies(save), [save]);
  const aim = (slot: Pick["slot"]) => {
    setPicked({ slot }); setFilter(shelfOf(slot));
    // no celular o inventário vem embaixo do herói
    if (!matchMedia("(min-width: 64rem)").matches) requestAnimationFrame(() => list.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  /** Vaga vazia, sem peça escolhida: no celular não há ficha para mostrar. */
  const bare = !!picked && picked.uid === undefined && !picked.key && !(isJewelSlot(picked.slot) ? save.adorn?.[hero]?.[picked.slot] : isLookSlot(picked.slot) ? save.worn?.[hero]?.[picked.slot] : gear[picked.slot]);
  const items = useMemo(() => {
    const build = buildOf(save, info, hero), now = heroPower(build);
    // a ordem não depende da vaga escolhida, para os itens não trocarem de lugar a cada toque
    return storedOf(save).map((item) => ({ item, delta: heroPower({ ...build, gear: { ...build.gear, [slotOf(item)]: item }, look: { ...build.look, ...(rivalOf(slotOf(item)) && { [rivalOf(slotOf(item))!]: undefined }) } }) - now }))
      .sort((a, b) => itemPower(b.item) - itemPower(a.item) || a.item.uid - b.item.uid);
  }, [save, hero, info]);
  const pieces = useMemo(() => [
    ...JEWELS.map((j) => ({ key: j.key as string, slot: j.slot as JewelSlot | LookSlot, name: t.jewels[j.key], tier: rankTier(j.rank), icon: () => jewelIcon(j), rank: j.rank, mine: !!save.jewels?.includes(j.key) })),
    ...COSMETICS.map((c) => ({ key: c.key as string, slot: c.slot as JewelSlot | LookSlot, name: t.looks[c.key], tier: lookTier(c), icon: () => lookIcon(c), rank: c.rank, mine: !!save.looks?.includes(c.key) })),
  ].filter((p) => (filter === "all" ? p.mine : isLookSlot(p.slot) ? shelfOf(p.slot) === filter : p.slot === filter))
    .sort((a, b) => Number(b.mine) - Number(a.mine) || (a.mine ? b.rank - a.rank : a.rank - b.rank)).map((p) => ({ ...p, icon: p.icon() })), [t, save.jewels, save.looks, filter]);

  /** Vaga que vai receber o item quando a run acabar. */
  const bound = (item: Item) => save.plan?.findIndex((p) => p[slotOf(item)] === item.uid) ?? -1;
  /** Veste o item num herói ou, com o time lutando, deixa a troca preparada. */
  const give = (to: number, item: Item) => {
    if (relicTaken(save, to, item)) return;
    if (camp) game.edit((s) => equip(s, to, item.uid)); else if (bound(item) !== to) game.tidy((s) => planSwap(s, to, slotOf(item), item.uid));
    playSound("coin"); onHero(to); setPicked({ slot: slotOf(item), uid: camp ? undefined : item.uid });
  };
  const dress = (to: number, slot: JewelSlot | LookSlot, key: string) => {
    if (!camp) return;
    game.edit((x) => (isJewelSlot(slot) ? wearJewel(x, to, slot, key as Parameters<typeof wearJewel>[3]) : wearLook(x, to, slot, key as Parameters<typeof wearLook>[3])));
    playSound("coin"); onHero(to); setPicked({ slot, key });
  };
  const lift = (item: Item) => (e: PointerEvent<HTMLElement>) => carry(e, { slot: slotOf(item), can: (to) => to !== "bag" && !relicTaken(save, to, item), drop: (to) => { if (to !== "bag") give(to, item); } });
  const liftPiece = (p: { slot: JewelSlot | LookSlot; key: string; mine: boolean }) => (e: PointerEvent<HTMLElement>) => { if (camp && p.mine) carry(e, { slot: seatOf(p.slot) ?? p.slot, can: (to) => to !== "bag", drop: (to) => { if (to !== "bag") dress(to, p.slot, p.key); } }); };
  const more = (item: Item, delta: number) => `${delta > 0 ? `, +${short(delta)} ${t.power}` : ""}${bound(item) >= 0 ? `, ${t.tidy.planned(heroes[bound(item)].name)}` : ""}`;
  const better = (item: Item, delta: number) => delta > 0 && !relicTaken(save, hero, item);

  const cells = (own: typeof items) => own.map(({ item, delta }) => (
    <ItemCell key={item.uid} item={item} on={picked?.uid === item.uid} count={count.get(twin(item))} onClick={() => setPicked({ slot: slotOf(item), uid: item.uid })} onDoubleClick={() => give(hero, item)} onPointerDown={lift(item)} more={more(item, delta)}>
      {bound(item) >= 0 && <Bound />}{better(item, delta) && <Up />}
    </ItemCell>
  ));
  const gems = (own: typeof pieces) => own.map((p) => <PieceCell key={`${p.slot}:${p.key}`} piece={p} on={picked?.key === p.key && picked.slot === p.slot} missing={isJewelSlot(p.slot) ? t.jewel.missing : t.look.missing} onClick={() => setPicked({ slot: p.slot, key: p.key })} onDoubleClick={() => dress(hero, p.slot, p.key)} onPointerDown={liftPiece(p)} />);
  const fits = filter === "all" ? [] : items.filter((i) => slotOf(i.item) === filter).sort((a, b) => b.delta - a.delta);
  const label = isJewelSlot(filter) ? t.jewelSlots[filter] : t.shelf[filter as Exclude<Filter, JewelSlot>], title = label.charAt(0).toLocaleUpperCase() + label.slice(1);
  const adorns = [["jewel", pieces.filter((p) => isJewelSlot(p.slot))], ["face", pieces.filter((p) => isLookSlot(p.slot))]] as const;

  return (
    <FullDialog title={m.team} onClose={onClose} rest={!picked || bare}
      bar={<><Tabs at="items" badge={{ skills: free }} onGo={onGo} /><HeroSwitch heroes={heroes} skins={skins} save={save} hero={hero} onHero={onHero} /></>}
      side={<>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-shadow-pixel"><Purse view={view} /></div>
        {picked ? <Picked key={hero} game={game} view={view} heroes={heroes} hero={hero} picked={picked} items={items} onShop={onShop} bound={bound} /> : (
          <Paper quiet seal={skins[hero].ring}>
            <h3 className="font-pixel-display text-pixel-title text-balance">{m.stats}</h3>
            <dl className="flex flex-col">
              {STAT_KEYS.map((k) => (
                <div key={k} className={`flex items-center gap-3 ${FAVOR[info.position] === k ? "text-px-apple-dark" : ""}`} title={t.traits[k]}>
                  <dt className="w-32 shrink-0 truncate">{names[k]}</dt><dd className="flex flex-1 items-center gap-3"><span aria-hidden className="h-2 flex-1 bg-px-paper-dim/35"><span className="block h-full bg-current" style={{ width: `${info.stats[k]}%` }} /></span>{info.stats[k]}</dd>
                </div>
              ))}
            </dl>
            <SetNote gear={gear} />
            <p className="text-pretty text-px-paper-dim">{m.choose(info.name)}</p>
          </Paper>
        )}
      </>}>
      <div ref={holdStill} className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 lg:flex-row lg:overflow-hidden lg:p-5">
        <HeroPanel key={hero} game={game} info={info} skin={skins[hero]} special={specials[hero]} lent={lent[hero]} view={view} hero={hero} picked={picked?.slot ?? null} onPick={aim} onSend={(to, slot) => { onHero(to); setPicked({ slot }); }} onSheet={onSheet} />
        <div ref={list} data-drop="bag" className="flex min-w-0 flex-1 scroll-mt-4 flex-col gap-3 data-over:outline-4 data-over:outline-px-gold data-over:outline-dashed">
          <div className="min-h-0 flex-1 lg:overflow-y-auto lg:overscroll-contain">
            <Sheet>
              {filter === "all" ? <>
                {SLOTS.map((s) => { const own = items.filter((i) => slotOf(i.item) === s); return own.length > 0 && <Row key={s} title={t.shelf[s]} aside={<Amount n={own.length} />} grid={CELLS}>{cells(own)}</Row>; })}
                {adorns.map(([k, own]) => own.length > 0 && <Row key={k} title={k === "jewel" ? t.shelf.jewel : t.look.title} aside={<Amount n={own.length} />} grid={CELLS}>{gems(own)}</Row>)}
                {!items.length && !pieces.length && <p className="text-pretty">{m.empty}</p>}
              </> : (
                <Row title={title} aside={<PixelButton onClick={() => { setFilter("all"); setPicked(null); }}>{m.all}</PixelButton>} grid="grid gap-3 xl:grid-cols-[repeat(auto-fill,minmax(17rem,1fr))]">
                  {fits.map(({ item, delta }) => (
                    <Tile key={item.uid} icon={itemIcon(item.def, rarityOf(item.rarity).c, rarityRank(item.rarity))} color={rarityOf(item.rarity).c} name={<ItemName item={item} />} tier={t.tier(rarityOf(item.rarity))} on={picked?.uid === item.uid} onClick={() => setPicked({ slot: slotOf(item), uid: item.uid })} onDoubleClick={() => give(hero, item)} onPointerDown={lift(item)}
                      note={relicTaken(save, hero, item) ? undefined : delta} locked={item.lock} planned={bound(item) >= 0 ? t.tidy.planned(heroes[bound(item)].name) : undefined} />
                  ))}
                  {pieces.map((p) => <Tile key={`${p.slot}:${p.key}`} icon={p.icon} color={p.tier.c} name={p.name} tier={p.mine ? t.tier(p.tier) : isJewelSlot(p.slot) ? t.jewel.missing : t.look.missing} shade={!p.mine} on={picked?.key === p.key} onClick={() => setPicked({ slot: p.slot, key: p.key })} onDoubleClick={() => p.mine && dress(hero, p.slot, p.key)} onPointerDown={liftPiece(p)} />)}
                  {!fits.length && !pieces.length && <li className="text-pretty">{t.none}</li>}
                </Row>
              )}
            </Sheet>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3 max-lg:order-first">
            <PixelButton gold className="basis-full whitespace-nowrap 2xl:flex-1 2xl:basis-auto" onClick={() => { if (camp) game.edit((s) => equipBest(s, heroes)); else game.tidy((s) => planBest(s, heroes)); playSound("coin"); }}>{camp ? t.equipBest : t.tidy.planBest}</PixelButton>
            <PixelButton className="flex-1 whitespace-nowrap 2xl:flex-none" title={t.store.title(vaultOf(save).length, VAULT_MAX)} onClick={() => setSub("pack")}>{t.store.pack(save.bag.length, bagRoom(save))}</PixelButton>
            <PixelButton className="flex-1 2xl:flex-none" onClick={() => setSub("bulk")}>{m.tidy}</PixelButton>
          </div>
        </div>
      </div>
      {sub === "bulk" && <BulkDialog tidy game={game} view={view} onClose={() => setSub(null)} />}
      {sub === "pack" && <PackDialog game={game} view={view} onClose={() => setSub(null)} />}
    </FullDialog>
  );
}

const Amount = ({ n }: { n: number }) => <span className="font-pixel text-pixel text-px-paper-dim">{n}</span>;

/** O conjunto que o herói está montando e o que ele dá. */
function SetNote({ gear }: { gear: Partial<Record<Slot, Item>> }) {
  const t = useT(IDLE), on = activeSet(gear), sets = Object.values(gear).flatMap((i) => (i && setOf(i)) || []), of = (k: string) => sets.filter((s) => s === k).length;
  const lead = on ?? [...sets].sort((a, b) => of(b) - of(a))[0];
  if (!lead) return null;
  return <><p className="sr-only">{t.sets[lead]}, {on ? t.setOn : t.setCount(of(lead))}.</p><Effect title={t.effect.set(t.sets[lead])} text={t.setBonus[lead]} note={t.setCount(Math.min(3, of(lead)))} /></>;
}

/** Uma peça pelo nome, como no Jornal. `note` é quanto o herói ganha ou perde de poder com ela. */
function Tile({ icon, color, name, tier, note, on, locked, planned, shade, onClick, onDoubleClick, onPointerDown }: { icon: string; color: string; name: ReactNode; tier: string; note?: number; on: boolean; locked?: boolean; planned?: string; /** Só a silhueta: a pessoa não tem. */ shade?: boolean; onClick: () => void; onDoubleClick: () => void; onPointerDown: (e: PointerEvent<HTMLElement>) => void }) {
  const t = useT(IDLE);
  return (
    <li className="flex min-w-0">
      <button type="button" aria-pressed={on} onClick={onClick} onDoubleClick={onDoubleClick} onPointerDown={onPointerDown} {...slotFrame(color, on, !shade)}
        className={`relative flex min-h-15 w-full min-w-0 cursor-pointer items-center gap-3 p-1.5 text-left text-dl-text pixel-slot transition-[filter] select-none [-webkit-touch-callout:none] hover:brightness-140 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-px-paper-ink active:brightness-90 data-lifted:opacity-40 ${on ? "bg-px-face" : ""}`}>
        <span className="flex size-12 shrink-0 items-center justify-center"><img src={icon} alt="" className={`size-full object-contain pixelated ${shade ? "opacity-25 brightness-0 invert" : ""}`} /></span>
        <span className="flex min-w-0 flex-1 flex-col"><span className="truncate" style={{ color: shade ? undefined : color }}>{name}</span>
          <span className="flex flex-wrap gap-x-3 text-px-dim">{tier}{!!note && <span className={note > 0 ? "text-emerald-400" : "text-px-dim"}>{note > 0 ? "+" : "−"}{short(Math.abs(note))} {t.power.toLowerCase()}</span>}{planned && <span className="text-px-soul">{planned}</span>}</span></span>
        {locked && <><Lock className="mr-1 h-4 fill-px-gold" /><span className="sr-only">{t.tidy.locked}</span></>}
      </button>
    </li>
  );
}

/** A ficha do que foi escolhido: a peça do inventário, ou o que o herói já usa naquela vaga. */
function Picked({ game, view, heroes, hero, picked, items, bound, onShop }: { game: Game; view: View; heroes: HeroInfo[]; hero: number; picked: Pick; items: { item: Item; delta: number }[]; bound: (i: Item) => number; onShop: () => void }) {
  const t = useT(IDLE), { save } = view, camp = view.phase === "dead", info = heroes[hero], { slot: at, uid, key } = picked;
  if (isJewelSlot(at)) {
    const j = JEWELS.find((x) => x.key === (key ?? save.adorn?.[hero]?.[at]));
    return j ? <JewelSheet key={j.key} game={game} view={view} heroes={heroes} hero={hero} jewel={j} piece={{ key: j.key, name: t.jewels[j.key], tier: rankTier(j.rank), icon: jewelIcon(j), mine: !!save.jewels?.includes(j.key) } satisfies Piece} onShop={onShop} /> : <Bare who={info.name} slot={t.jewelSlots[at]} hint={t.jewel.hint} />;
  }
  if (isLookSlot(at)) {
    const c = COSMETICS.find((x) => x.key === (key ?? save.worn?.[hero]?.[at]));
    return c ? <LookSheet key={c.key} game={game} view={view} heroes={heroes} hero={hero} look={c} piece={{ key: c.key, name: t.looks[c.key], tier: lookTier(c), icon: lookIcon(c), mine: !!save.looks?.includes(c.key) }} /> : <Bare who={info.name} slot={t.lookSlots[at]} hint={t.look.hint} />;
  }
  const slot: Slot = at, worn = save.gear[hero][slot], open = items.find((i) => i.item.uid === uid), taken = open && relicTaken(save, hero, open.item);
  return <>
    {open && (
      <ItemSheet item={open.item} delta={open.delta} save={save} camp={camp} note={taken ? t.taken : bound(open.item) >= 0 ? t.tidy.planned(heroes[bound(open.item)].name) : !camp ? t.tidy.planNote : undefined} onLock={() => game.tidy((s) => toggleLock(s, open.item.uid))} onUpgrade={() => game.edit((s) => improve(s, open.item.uid, Date.now()))}>
        {camp ? <PixelButton gold disabled={taken} onClick={() => { game.edit((s) => equip(s, hero, open.item.uid)); playSound("coin"); }}>{t.equip}</PixelButton>
          : <PixelButton gold={bound(open.item) !== hero} disabled={taken} onClick={() => game.tidy((s) => planSwap(s, hero, slot, open.item.uid))}>{bound(open.item) === hero ? t.tidy.unplan : t.tidy.plan}</PixelButton>}
        <Part game={game} item={open.item} />
      </ItemSheet>
    )}
    {worn ? <>
      <h3 className="text-shadow-pixel">{t.wearing(info.name, t.slots[slot])}</h3>
      <ItemSheet item={worn} sameSet={!!open && slot !== "relic" && setOf(open.item) === setOf(worn)} save={save} camp={camp} note={camp ? undefined : t.locked} onLock={() => game.tidy((s) => toggleLock(s, worn.uid))} onUpgrade={() => game.edit((s) => improve(s, worn.uid, Date.now()))}>
        <PixelButton disabled={!camp} onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</PixelButton>
      </ItemSheet>
    </> : !open && <Bare who={info.name} slot={t.slots[slot]} />}
  </>;
}
const Bare = ({ who, slot, hint }: { who: string; slot: string; hint?: string }) => { const t = useT(IDLE); return <Paper quiet seal="#8a7a5c"><p>{t.wearing(who, slot)} ({t.empty.toLowerCase()})</p>{hint && <p className="text-pretty text-px-paper-dim">{hint}</p>}</Paper>; };

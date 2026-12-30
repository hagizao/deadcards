import { useCallback, type PointerEvent as ReactPointerEvent } from "react";
import { STAT_KEYS } from "../../lib/cardKinds";
import { useLabel } from "../../lib/cards";
import { useT } from "../../lib/i18n";
import { FAVOR, heroPower } from "../../lib/idle/engine";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { cosmetic, rivalOf, seatOf, type LookSlot } from "../../lib/idle/cosmetics";
import { SLOTS, activeSet, setOf, type Item, type Slot } from "../../lib/idle/items";
import { drawLegends } from "../../lib/idle/aura";
import { halo } from "../../lib/idle/edition";
import { drawCabinet, drawPlaque, drawStand } from "../../lib/idle/furnitureArt";
import { artOf } from "../../lib/idle/heroes";
import { glow, heroFace, short, type HeroSkin } from "../../lib/idle/render";
import { artSprite, heroSprite, lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWEL_SLOTS, jewel, type JewelSlot } from "../../lib/idle/jewels";
import { LEGEND, legendsOn, lookTier, rankTier, rarityOf, slotFrame } from "../../lib/idle/view";
import { STAT_ABBR, STAT_NAMES } from "../../lib/statNames";
import { carry, holdStill, type Spot } from "./drag";
import { Branch, IconTab, SheetIcon } from "./DrawerTab";
import { LentBadge } from "./LoanDialog";
import { ItemIcon, PixelButton } from "./pixel";
import { LevelBar, LevelLeft } from "./TreeDialog";
import { levelColor, levelOf, pointsAt } from "../../lib/idle/level";
import { buildOf, equip, trainedOf, unequip, wearJewel, wearLook, type Save } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { spent } from "../../lib/idle/tree";
import { Paper, Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";

const cabinet = (g: CanvasRenderingContext2D, box: SceneBox) => drawCabinet(g, box.w, box.h);

/** `uid` é o equipamento escolhido na grade, e `key`, a joia ou o cosmético. Tocar no espaço do herói tira a escolha. */
export type Pick = { hero: number; slot: Slot | LookSlot | JewelSlot; uid?: number; key?: string };

/** O armário do time. Na tela grande (`wide`), os três lado a lado, cada um inteiro com os itens embaixo. Na estreita: uma placa por herói, com rosto, poder e os cinco espaços. O escolhido aparece inteiro na vitrine, já vestido, com as joias, os cosméticos e os atributos. */
export function TeamPanel({ game, heroes, skins, specials, lent, view, picked, wide, onPick, onTree, onSheet }: { /** Abre a ficha com os números e a ult. */ onSheet: (hero: number) => void; /** Quais cartas são emprestadas. */ lent: boolean[]; game: Game; wide?: boolean; heroes: HeroInfo[]; skins: HeroSkin[]; specials: boolean[]; view: View; picked: Pick; onPick: (p: Pick) => void; onTree: (hero: number) => void }) {
  const t = useT(IDLE);
  return (
    <section className={wide ? "grid shrink-0 grid-cols-3 gap-3" : "pixel-panel isolate flex min-w-0 flex-col gap-3 p-3 pixel-tan sm:p-4"} aria-label={t.team}>
      {!wide && <Texture still draw={cabinet} />}
      {heroes.map((info, i) => <HeroRow key={i} game={game} info={info} skin={skins[i]} special={specials[i]} lent={lent[i]} view={view} hero={i} wide={wide} picked={picked.hero === i ? picked.slot : null} onPick={(slot) => onPick({ hero: i, slot: slot ?? picked.slot })} onSend={(to, slot) => onPick({ hero: to, slot })} onTree={() => onTree(i)} onSheet={() => onSheet(i)} />)}
    </section>
  );
}

function HeroRow({ game, info, skin, special, lent, view, hero, wide, picked, onPick, onSend, onTree, onSheet }: { onSheet: () => void; /** Uma peça foi arrastada para outro herói. */ onSend: (to: number, slot: Pick["slot"]) => void; game: Game; wide?: boolean; info: HeroInfo; skin: HeroSkin; special: boolean; lent: boolean; view: View; hero: number; picked: Pick["slot"] | null; onPick: (s?: Pick["slot"]) => void; onTree: () => void }) {
  const t = useT(IDLE);
  const role = useLabel();
  const names = useT(STAT_NAMES), abbr = useT(STAT_ABBR);
  const { name, position, stats } = info, gear = view.save.gear[hero], look = view.save.worn?.[hero], adorn = view.save.adorn?.[hero], state = view.heroes[hero], down = state?.dead && view.phase !== "dead";
  const { xp, tree } = trainedOf(view.save, info.id), level = levelOf(xp), free = pointsAt(level) - spent(tree), recruit = info.id.startsWith("recruit-");
  const set = activeSet(gear), whole = wide || !!picked;
  const sets = Object.values(gear).map((i) => i && setOf(i)).filter((s) => !!s);
  const lead = set ?? sets.sort((a, b) => sets.filter((s) => s === b).length - sets.filter((s) => s === a).length)[0];
  const plaque = useCallback((g: CanvasRenderingContext2D, box: SceneBox) => drawPlaque(g, box.w, box.h, skin.ring, !!picked), [skin.ring, picked]);
  const camp = view.phase === "dead", empty = (change: (s: Save) => Save) => { if (camp) { game.edit(change); playSound("coin"); } };
  /** Leva o item para outro herói ou de volta para o inventário. */
  const move = (slot: Slot, item: Item) => (to: Spot) => {
    empty((s) => { const off = unequip(s, hero, slot); return to === "bag" ? off : equip(off, to, item.uid); });
    if (to !== "bag") onSend(to, slot);
  };
  /** O mesmo para joia e cosmético: sem destino, a peça volta para a coleção. */
  const haul = (e: ReactPointerEvent<HTMLElement>, slot: JewelSlot | LookSlot, change: (s: Save, to?: number) => Save) => carry(e, { slot: seatOf(slot) ?? slot, can: (to) => to !== hero, drop: (to) => { empty((s) => change(s, to === "bag" ? undefined : to)); if (to !== "bag") onSend(to, slot); } });
  const slots = (
    <div className={`grid grid-cols-5 ${wide ? "gap-2" : picked ? "col-span-2 gap-2 sm:col-span-1" : "w-full gap-2 sm:w-auto sm:gap-1"}`}>
      {SLOTS.map((slot) => {
        // na cabeça e nas costas cabe uma coisa só: equipamento ou cosmético
        const item = gear[slot], rival = rivalOf(slot), hat = !item && rival ? cosmetic(look?.[rival] ?? "") : undefined, on = picked === slot || picked === rival;
        if (hat && rival) return <Adorn key={slot} wide={wide} narrow={!whole} on={on} place={t.slots[slot]} who={name} name={t.looks[hat.key]} tier={lookTier(hat).c} icon={lookIcon(hat)} shape="" slot={slot} onClick={() => onPick(rival)} onTake={() => empty((s) => wearLook(s, hero, rival))} onCarry={camp ? (e) => haul(e, rival, (s, to) => wearLook(s, to ?? hero, rival, to === undefined ? undefined : hat.key)) : undefined} />;
        return (
          <button key={slot} type="button" aria-pressed={on} aria-label={`${name}, ${t.slots[slot]}`} title={t.slots[slot]} onClick={() => onPick(slot)} data-slot={slot}
            onDoubleClick={() => item && empty((s) => unequip(s, hero, slot))} onPointerDown={(e) => { if (item && camp) carry(e, { slot, can: (to) => to !== hero, drop: move(slot, item) }); }}
            className={`${slotBtn} ${wide ? "h-10!" : ""} ${whole ? "" : "sm:w-10"} ${on ? "bg-px-face" : ""}`}
            {...slotFrame(item && rarityOf(item.rarity).c, on)}>
            {item ? <ItemIcon item={item} className={`size-9 ${item.rarity === "eternus" ? "pixel-float" : ""}`} /> : <SlotShape slot={slot} />}
          </button>
        );
      })}
      {whole && <>
        {JEWEL_SLOTS.map((slot) => { const j = jewel(adorn?.[slot]); return <Adorn key={slot} on={picked === slot} place={t.jewelSlots[slot]} who={name} name={j && t.jewels[j.key]} tier={j && rankTier(j.rank).c} icon={j && jewelIcon(j)} shape={JEWEL_SHAPES[slot]} slot={slot} onClick={() => onPick(slot)} onTake={() => j && empty((s) => wearJewel(s, hero, slot))} onCarry={j && camp ? (e) => haul(e, slot, (s, to) => wearJewel(s, to ?? hero, slot, to === undefined ? undefined : j.key)) : undefined} />; })}
        {(["face"] as const).map((slot) => { const worn = cosmetic(look?.[slot] ?? ""); return <Adorn key={slot} on={picked === slot} place={t.lookSlots[slot]} who={name} name={worn && t.looks[worn.key]} tier={worn && lookTier(worn).c} icon={worn && lookIcon(worn)} shape={LOOK_SHAPES[slot]} slot={slot} onClick={() => onPick(slot)} onTake={() => worn && empty((s) => wearLook(s, hero, slot))} onCarry={worn && camp ? (e) => haul(e, slot, (s, to) => wearLook(s, to ?? hero, slot, to === undefined ? undefined : worn.key)) : undefined} />; })}
      </>}
    </div>
  );
  const power = down ? <span className="text-amber-200">{t.returnsIn(state.back)}</span>
    : <span className="text-px-dim">{t.power} <span className="text-px-gold">{short(heroPower(buildOf(view.save, info, hero)))}</span></span>;
  const title = <span className={`truncate ${whole ? "font-pixel-display text-pixel-title text-px-gold" : "text-dl-text"}`} title={name}>{name}</span>;
  const about = (
    <span className="flex min-w-0 flex-1 flex-col font-pixel text-pixel text-shadow-pixel">
      {!wide && title}
      {lent && <LentBadge />}
      {!recruit && <span className="flex flex-col gap-1"><span className="flex flex-wrap justify-between gap-x-3"><span style={{ color: levelColor(level) }}>{t.level.name(level)}</span>{wide && power}</span><LevelBar xp={xp} thin />{whole && !wide && <LevelLeft xp={xp} />}</span>}
      {(!wide || recruit) && power}
    </span>
  );
  if (!whole) return (
    <article ref={holdStill} data-drop={hero} className="relative isolate flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
      <Texture still draw={plaque} />
      <button type="button" aria-pressed={false} onClick={() => onPick()}
        className="flex min-h-11 min-w-32 flex-1 cursor-pointer items-center gap-3 text-left transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90">
        <span className="shrink-0 pixel-slot" style={{ "--px-edge": "var(--color-px-gold-dark)", backgroundColor: `color-mix(in oklab, ${skin.ring} 55%, var(--color-px-well))` } as React.CSSProperties}><img src={heroFace(skin)} alt="" className={`h-12 w-10.5 pixelated ${down ? "opacity-40 grayscale" : ""}`} /></span>
        {about}
      </button>
      {slots}
    </article>
  );
  const grow = !recruit && <PixelButton gold={free > 0} className="w-full" onClick={onTree}><Branch />{free > 0 ? t.tree.free(free) : t.tree.open}</PixelButton>;
  return (
    <article ref={holdStill} data-drop={hero} className="relative isolate flex min-w-0 flex-col gap-3 p-3">
      <Texture still draw={plaque} />
      {wide ? <>
        <div className="flex min-w-0 gap-4">
          <button type="button" aria-pressed={!!picked} aria-label={name} onClick={() => onPick()} className="relative isolate w-28 shrink-0 cursor-pointer transition-[filter] hover:brightness-115 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 2xl:w-36"><Stand skin={skin} down={!!down} legends={legendsOn(view.save, hero)} /></button>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex min-w-0 flex-col"><span className="flex min-w-0 font-pixel text-pixel text-shadow-pixel">{title}</span><div className="flex items-end gap-3">{about}<IconTab label={t.sheet.open(name)} onClick={onSheet}><SheetIcon /></IconTab>{!recruit && <span className="relative"><IconTab label={`${t.tree.open}${free > 0 ? `, ${t.tree.free(free)}` : ""}`} onClick={onTree}><Branch /></IconTab>{free > 0 && <span aria-hidden className="pointer-events-none absolute -top-2 -right-1 min-w-6 bg-px-gold px-1 text-center font-pixel text-pixel leading-tight! text-px-ink">{free}</span>}</span>}</div></div>
            {slots}
          </div>
        </div>
      </> : <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
        <div className="relative isolate w-32 max-sm:min-h-44 sm:row-span-2 sm:w-36"><Stand skin={skin} down={!!down} legends={legendsOn(view.save, hero)} /></div>
        <div className="flex flex-col justify-center gap-2">
          {about}
          {grow}
          <PixelButton className="w-full" onClick={onSheet}><SheetIcon />{t.sheet.tab}</PixelButton>
        </div>
        {slots}
      </div>}
      {!wide && <Paper quiet seal={skin.ring} className="gap-1! font-pixel text-pixel">
        <p className="flex flex-wrap gap-x-3 text-px-paper-dim"><span className="text-px-paper-ink">{special ? t.special : role(position)}</span>{lead && <span><span className={set ? "text-px-apple-dark" : ""}>{t.sets[lead]}</span> {set ? t.setOn : t.setCount(sets.filter((s) => s === lead).length)}</span>}</p>
        <dl className="grid grid-cols-3 gap-x-6" aria-label={t.cardStats} title={t.cardStats}>
          {STAT_KEYS.map((k) => (
            <div key={k} className={`flex items-baseline justify-between gap-1 ${FAVOR[position] === k ? "text-px-apple-dark" : ""}`} title={`${names[k]}: ${t.traits[k]}`}>
              <dt className={FAVOR[position] === k ? "" : "text-px-paper-dim"}><abbr title={`${names[k]}: ${t.traits[k]}`} className="no-underline">{abbr[k]}</abbr></dt>
              <dd>{stats[k]}</dd>
            </div>
          ))}
        </dl>
      </Paper>}
    </article>
  );
}
const slotBtn = "flex h-11 min-w-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 select-none [-webkit-touch-callout:none] data-open:outline-4 data-open:-outline-offset-4 data-open:outline-px-gold data-open:outline-dashed data-open:in-data-over:outline-solid data-open:in-data-over:brightness-200 data-lifted:opacity-40";

/** O herói de corpo inteiro na vitrine, do jeito que está vestido. A arma passa da moldura e é cortada por ela. */
export function Stand({ skin, down, legends = 0 }: { skin: HeroSkin; down: boolean; /** Peças lendárias que ele veste: o herói reluz. */ legends?: number }) {
  const { hero, wear, look, aura, edition, ring } = skin;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => {
    const at = drawStand(g, box.w, box.h, ring), art = artOf(hero), f = calm || down ? 0 : Math.floor(t * 4) % 4, s = art && hero ? artSprite(hero, "idle", f, wear) : heroSprite(look, "idle", f);
    const around = halo(g, glow, art && !down ? { hero, edition, aura } : {}, at.x, at.y, art?.tall ?? 36, art?.wide ?? 10, calm ? 1 : t);
    g.save(); g.beginPath(); g.rect(3, 3, box.w - 6, box.h - 6); g.clip();
    around.back(); g.globalAlpha = down ? 0.45 : 1; g.drawImage(s.img, at.x - s.fx, at.y - s.fy); g.globalAlpha = 1; around.front(s);
    if (art && !down) drawLegends(g, s.img, { x: at.x - s.fx, y: at.y - s.fy }, at.x, at.y, art.tall, art.wide, legends, calm ? 2.2 : t);
    g.restore();
  }, [hero, wear, look, aura, edition, ring, down, legends]);
  return <Texture draw={draw} />;
}

/** Lugar de joia ou cosmético. O nome do lugar vai no balão e para o leitor de tela; vazio, mostra a sombra do que vai ali. */
function Adorn({ on, slot, wide, narrow, place, who, name, tier, icon, shape, onClick, onTake, onCarry }: { /** No lugar de um equipamento, do tamanho dos vizinhos. */ wide?: boolean; narrow?: boolean; slot: Slot | JewelSlot | LookSlot; /** Começa a arrastar a peça; sem ela, o lugar está vazio ou o time está lutando. */ onCarry?: (e: ReactPointerEvent<HTMLElement>) => void; on: boolean; place: string; who: string; name?: string; tier?: string; icon?: string; shape: string; onClick: () => void; /** Dois cliques tiram a peça. */ onTake: () => void }) {
  const t = useT(IDLE);
  return (
    <button type="button" aria-pressed={on} aria-label={`${who}, ${place}: ${name ?? t.empty}`} title={name ? `${place}: ${name}` : place} data-slot={slot} onClick={onClick} onDoubleClick={onTake} onPointerDown={onCarry} className={`${slotBtn} ${wide ? "h-10!" : ""} ${narrow ? "sm:w-10" : ""} ${on ? "bg-px-face" : ""}`}
      {...slotFrame(tier, on)}>
      {icon ? <img src={icon} alt="" className={`size-11 max-w-none pixelated ${tier === LEGEND ? "pixel-float" : ""}`} /> : <svg viewBox="0 0 12 12" aria-hidden className="size-7 fill-px-rim" shapeRendering="crispEdges"><path d={shape} /></svg>}
    </button>
  );
}

const JEWEL_SHAPES: Record<JewelSlot, string> = {
  neck: "M1 1h2v3h1v2h1v1h2V6h1V4h1V1h2v4h-1v2H9v1H8v3H7v1H5v-1H4V8H3V7H2V5H1z", ring: "M4 0h4v1h1v2H8v1h1v1h1v5H9v1H8v1H4v-1H3v-1H2V5h1V4h1V3H3V1h1zM5 6v1H4v2h1v1h2V9h1V7H7V6z",
};
const SHAPES: Record<Slot, string> = {
  weapon: "M1 2h2v1h1v1h1v2h2V4h1V3h1V2h2v5h-1v1H9v1H7V8H5v1H3V8H2V7H1z", head: "M3 2h6v1h1v4h1v2H1V7h1V3h1z", chest: "M2 1h2v1h4V1h2v1h1v3h-1v6H2V5H1V2h1z", boots: "M3 1h4v6h2v1h1v3H3z", relic: "M5 1h2v1h1v1h1v1h1v3H9v1H8v1H7v2H5V9H4V8H3V7H2V4h1V3h1V2h1z",
};
const LOOK_SHAPES = { face: "M1 4h10v3h-1v1H7V7H6V6v1H5v1H2V7H1z" };
/** Espaço vazio: a sombra do que vai ali. */
const SlotShape = ({ slot }: { slot: Slot }) => <svg viewBox="0 0 12 12" aria-hidden className="size-7 fill-px-rim" shapeRendering="crispEdges"><path d={SHAPES[slot]} /></svg>;

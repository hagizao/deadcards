import { useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useLabel } from "../../lib/cards";
import { useT } from "../../lib/i18n";
import { heroPower } from "../../lib/idle/engine";
import { GAUGES } from "../../lib/idle/keywords";
import { Term } from "./Effect";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { cosmetic, rivalOf, seatOf, type LookSlot } from "../../lib/idle/cosmetics";
import type { Item, Slot } from "../../lib/idle/items";
import { drawLegends } from "../../lib/idle/aura";
import { halo } from "../../lib/idle/edition";
import { drawStand } from "../../lib/idle/furnitureArt";
import { artOf } from "../../lib/idle/heroes";
import { glow, short, type HeroSkin } from "../../lib/idle/render";
import { artSprite, heroSprite, lookIcon, type Sprite } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { MENU } from "../../lib/idle/menuText";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel, type JewelSlot } from "../../lib/idle/jewels";
import { legendsOn, lookTier, rankTier, rarityOf, slotFrame } from "../../lib/idle/view";
import { carry, holdStill, type Spot } from "./drag";
import { SheetIcon } from "./DrawerTab";
import { LentBadge } from "./LoanDialog";
import { ItemIcon, ItemName, PixelButton } from "./pixel";
import { LevelBar, LevelLeft } from "./TreeDialog";
import { levelColor, levelOf } from "../../lib/idle/level";
import { buildOf, equip, trainedOf, unequip, wearJewel, wearLook, startPlace, type Save } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { usePixelScene, type SceneBox } from "./usePixelScene";

/** `uid` é o equipamento escolhido na grade, e `key`, a joia ou o cosmético. */
export type Pick = { slot: Slot | LookSlot | JewelSlot; uid?: number; key?: string };

/** Um herói por vez: nome e nível em cima, ele de corpo inteiro no meio e as nove vagas em volta. Tocar numa vaga mostra só o que serve nela. */
export function HeroPanel({ game, info, skin, special, lent, view, hero, picked, onPick, onSend, onSheet }: { game: Game; info: HeroInfo; skin: HeroSkin; special: boolean; lent: boolean; view: View; hero: number; picked: Pick["slot"] | null; onPick: (slot: Pick["slot"]) => void; /** Uma peça foi arrastada para outro herói. */ onSend: (to: number, slot: Pick["slot"]) => void; /** Abre a ficha com os números e a ult. */ onSheet: () => void }) {
  const t = useT(IDLE), gauge = useT(GAUGES), m = useT(MENU), role = useLabel();
  const { name, position } = info, gear = view.save.gear[hero], look = view.save.worn?.[hero], adorn = view.save.adorn?.[hero], state = view.heroes[hero], down = state?.dead && view.phase !== "dead";
  const { xp } = trainedOf(view.save, info.id), level = levelOf(xp), recruit = info.id.startsWith("recruit-");
  const camp = view.phase === "dead", change = (how: (s: Save) => Save) => { if (camp) { game.edit(how); playSound("coin"); } };
  /** Leva o item para outro herói ou de volta para o inventário. */
  const move = (slot: Slot, item: Item) => (to: Spot) => {
    change((s) => { const off = unequip(s, hero, slot); return to === "bag" ? off : equip(off, to, item.uid); });
    if (to !== "bag") onSend(to, slot);
  };
  /** O mesmo para joia e cosmético: sem destino, a peça volta para a coleção. */
  const haul = (e: ReactPointerEvent<HTMLElement>, slot: JewelSlot | LookSlot, how: (s: Save, to?: number) => Save) => carry(e, { slot: seatOf(slot) ?? slot, can: (to) => to !== hero, drop: (to) => { change((s) => how(s, to === "bag" ? undefined : to)); if (to !== "bag") onSend(to, slot); } });
  const seat = (slot: Slot) => {
    // na cabeça cabe uma coisa só: equipamento ou cosmético
    const item = gear[slot], rival = rivalOf(slot), hat = !item && rival ? cosmetic(look?.[rival] ?? "") : undefined, on = picked === slot || picked === rival;
    if (hat && rival) return <Place key={slot} slot={slot} on={on} place={t.slots[slot]} who={name} name={t.looks[hat.key]} tier={lookTier(hat).c} shape={SHAPES[slot]} onClick={() => onPick(rival)} onTake={() => change((s) => wearLook(s, hero, rival))} onCarry={camp ? (e) => haul(e, rival, (s, to) => wearLook(s, to ?? hero, rival, to === undefined ? undefined : hat.key)) : undefined}><img src={lookIcon(hat)} alt="" className="size-14 max-w-none pixelated" /></Place>;
    return <Place key={slot} slot={slot} on={on} place={t.slots[slot]} who={name} name={item && <ItemName item={item} />} tier={item && rarityOf(item.rarity).c} shape={SHAPES[slot]} onClick={() => onPick(slot)} onTake={() => item && change((s) => unequip(s, hero, slot))} onCarry={item && camp ? (e) => carry(e, { slot, can: (to) => to !== hero, drop: move(slot, item) }) : undefined}>{item && <ItemIcon item={item} className={`size-11 ${item.rarity === "eternus" ? "pixel-float" : ""}`} />}</Place>;
  };
  const gem = (slot: JewelSlot) => { const j = jewel(adorn?.[slot]); return <Place key={slot} slot={slot} on={picked === slot} place={t.jewelSlots[slot]} who={name} name={j && t.jewels[j.key]} tier={j && rankTier(j.rank).c} shape={JEWEL_SHAPES[slot]} onClick={() => onPick(slot)} onTake={() => j && change((s) => wearJewel(s, hero, slot))} onCarry={j && camp ? (e) => haul(e, slot, (s, to) => wearJewel(s, to ?? hero, slot, to === undefined ? undefined : j.key)) : undefined}>{j && <img src={jewelIcon(j)} alt="" className="size-14 max-w-none pixelated" />}</Place>; };
  /** Rosto e costas: só cosmético. */
  const adornment = (slot: "face" | "back") => { const c = cosmetic(look?.[slot] ?? ""); return <Place key={slot} slot={slot} on={picked === slot} place={t.lookSlots[slot]} who={name} name={c && t.looks[c.key]} tier={c && lookTier(c).c} shape={LOOK_SHAPES[slot]} onClick={() => onPick(slot)} onTake={() => c && change((s) => wearLook(s, hero, slot))} onCarry={c && camp ? (e) => haul(e, slot, (s, to) => wearLook(s, to ?? hero, slot, to === undefined ? undefined : c.key)) : undefined}>{c && <img src={lookIcon(c)} alt="" className="size-14 max-w-none pixelated" />}</Place>; };
  return (
    <article ref={holdStill} data-drop={hero} aria-label={name} className="flex min-w-0 shrink-0 flex-col gap-3 lg:w-80 2xl:w-96">
      <div className="flex flex-col gap-1 text-shadow-pixel">
        <h3 className="truncate font-pixel-display text-pixel-title text-px-gold" title={name}>{name}</h3>
        <p className="flex flex-wrap items-baseline justify-between gap-x-3"><span>{role(position)}{special && <span className="text-px-dim">, {t.special.toLowerCase()}</span>}</span>{down ? <span className="text-amber-200">{t.returnsIn(state.back)}</span> : <span className="text-px-dim"><Term word={gauge.hero}>{t.power}</Term> <span className="text-px-gold">{short(heroPower(buildOf(view.save, info, hero)))}</span></span>}</p>
        {lent && <LentBadge />}
        {!recruit && <><LevelBar xp={xp} thin /><p className="flex flex-wrap justify-between gap-x-3"><span style={{ color: levelColor(level) }}>{t.level.name(level)}</span><LevelLeft xp={xp} place={startPlace(view.save)} /></p></>}
      </div>
      {/* o herói toma o quadro inteiro e as vagas ficam por cima da cortina: à esquerda, o que aparece no corpo; à direita, o que só dá poder */}
      <div className="relative isolate flex min-h-86 flex-1 justify-between p-4 lg:max-h-110">
        <Stand skin={skin} down={!!down} legends={legendsOn(view.save, hero)} />
        <div className="flex flex-col justify-between gap-2">{seat("head")}{adornment("face")}{seat("chest")}{adornment("back")}{seat("boots")}</div>
        <div className="flex flex-col justify-between gap-2">{seat("weapon")}{seat("relic")}{gem("neck")}{gem("ring")}</div>
      </div>
      <PixelButton onClick={onSheet}><SheetIcon />{m.full}</PixelButton>
    </article>
  );
}

/** Uma vaga do herói. O nome dela vai no balão e para o leitor de tela; vazia, mostra a sombra do que vai ali. Dois cliques tiram a peça. */
function Place({ slot, on, place, who, name, tier, shape, onClick, onTake, onCarry, children }: { slot: Slot | JewelSlot | LookSlot; on: boolean; place: string; who: string; name?: ReactNode; tier?: string; shape: string; onClick: () => void; onTake: () => void; /** Começa a arrastar; sem ela, a vaga está vazia ou o time está lutando. */ onCarry?: (e: ReactPointerEvent<HTMLElement>) => void; children?: ReactNode }) {
  const t = useT(IDLE);
  return (
    <button type="button" aria-pressed={on} title={place} data-slot={slot} onClick={onClick} onDoubleClick={onTake} onPointerDown={onCarry} {...slotFrame(tier, on)}
      className={`flex size-14 shrink-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] select-none [-webkit-touch-callout:none] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 data-lifted:opacity-40 data-open:outline-4 data-open:-outline-offset-4 data-open:outline-px-gold data-open:outline-dashed data-open:in-data-over:brightness-200 data-open:in-data-over:outline-solid ${on ? "bg-px-face" : ""}`}>
      {children || <SlotShape shape={shape} />}<span className="sr-only">{who}, {place}: {name ?? t.empty}</span>
    </button>
  );
}

/** Quanto do desenho tem tinta, para a vitrine escolher o tamanho do ponto. Um só fica guardado por desenho. */
const extents = new WeakMap<HTMLCanvasElement, { x: number; w: number; h: number }>();
function extentOf(s: Sprite) {
  const kept = extents.get(s.img); if (kept) return kept;
  const { width: W, height: H } = s.img, data = s.img.getContext("2d")!.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = 0, y0 = H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); }
  const size = x1 > x0 ? { x: (x0 + x1) / 2 - s.fx, w: x1 - x0, h: s.fy - y0 } : { x: 0, w: 24, h: 40 };
  extents.set(s.img, size);
  return size;
}
/** O herói de corpo inteiro na vitrine, do jeito que está vestido: o ponto cresce até ele tomar o quadro. A ponta da arma pode passar da moldura e é cortada por ela. */
export function Stand({ skin, down, legends = 0 }: { skin: HeroSkin; down: boolean; /** Peças lendárias que ele veste: o herói reluz. */ legends?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), { hero, wear, look, aura, edition, ring } = skin;
  const art = artOf(hero), pose = (f: number) => (art && hero ? artSprite(hero, "idle", f, wear) : heroSprite(look, "idle", f)), size = extentOf(pose(0));
  const draw = (g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => {
    const at = drawStand(g, box.w, box.h, ring, Math.round(box.w / 2 - size.x * 0.8)), s = pose(calm || down ? 0 : Math.floor(t * 4) % 4);
    const around = halo(g, glow, art && !down ? { hero, edition, aura } : {}, at.x, at.y, art?.tall ?? 36, art?.wide ?? 10, calm ? 1 : t, 1, 0, 0.4);
    g.save(); g.beginPath(); g.rect(3, 3, box.w - 6, box.h - 6); g.clip();
    around.back(); g.globalAlpha = down ? 0.45 : 1; g.drawImage(s.img, at.x - s.fx, at.y - s.fy); g.globalAlpha = 1; around.front(s);
    if (art && !down) drawLegends(g, s.img, { x: at.x - s.fx, y: at.y - s.fy }, at.x, at.y, art.tall, art.wide, legends, calm ? 2.2 : t);
    g.restore();
  };
  const { box } = usePixelScene(ref, size.h + 13, Math.round(size.w * 1.1), draw);
  return <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><canvas ref={ref} width={box?.w} height={box?.h} className="block size-full pixelated" /></span>;
}

const JEWEL_SHAPES: Record<JewelSlot, string> = {
  neck: "M1 1h2v3h1v2h1v1h2V6h1V4h1V1h2v4h-1v2H9v1H8v3H7v1H5v-1H4V8H3V7H2V5H1z", ring: "M4 0h4v1h1v2H8v1h1v1h1v5H9v1H8v1H4v-1H3v-1H2V5h1V4h1V3H3V1h1zM5 6v1H4v2h1v1h2V9h1V7H7V6z",
};
const SHAPES: Record<Slot, string> = {
  weapon: "M1 2h2v1h1v1h1v2h2V4h1V3h1V2h2v5h-1v1H9v1H7V8H5v1H3V8H2V7H1z", head: "M3 2h6v1h1v4h1v2H1V7h1V3h1z", chest: "M2 1h2v1h4V1h2v1h1v3h-1v6H2V5H1V2h1z", boots: "M3 1h4v6h2v1h1v3H3z", relic: "M5 1h2v1h1v1h1v1h1v3H9v1H8v1H7v2H5V9H4V8H3V7H2V4h1V3h1V2h1z",
};
const LOOK_SHAPES = { face: "M1 4h10v3h-1v1H7V7H6V6v1H5v1H2V7H1z", back: "M3 1h6v1h1v2h1v6h-1v1H8v-1H7V9H5v1H4v1H2v-1H1V4h1V2h1z" };
const SlotShape = ({ shape }: { shape: string }) => <svg viewBox="0 0 12 12" aria-hidden className="size-8 fill-px-rim" shapeRendering="crispEdges"><path d={shape} /></svg>;

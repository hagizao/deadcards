import { STAT_KEYS } from "../../lib/cardKinds";
import { useLabel } from "../../lib/cards";
import { useT } from "../../lib/i18n";
import { FAVOR, heroPower } from "../../lib/idle/engine";
import type { HeroInfo, View } from "../../lib/idle/game";
import { LOOK_SLOTS, cosmetic, type LookSlot } from "../../lib/idle/cosmetics";
import { SLOTS, activeSet, setOf, type Slot } from "../../lib/idle/items";
import { heroFace, short, type HeroSkin } from "../../lib/idle/render";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWEL_SLOTS, jewel, type JewelSlot } from "../../lib/idle/jewels";
import { lookTier, rankTier, rarityOf } from "../../lib/idle/view";
import { STAT_NAMES } from "../../lib/statNames";
import { Branch } from "./DrawerTab";
import { ItemIcon, PixelButton } from "./pixel";
import { LevelBar } from "./TreeDialog";
import { levelColor, levelOf, pointsAt } from "../../lib/idle/level";
import { buildOf, trainedOf } from "../../lib/idle/save";
import { spent } from "../../lib/idle/tree";

export type Pick = { hero: number; slot: Slot | LookSlot | JewelSlot };

/** Os três heróis juntos, um por linha: rosto, poder e os cinco espaços. Os atributos aparecem só no escolhido; a vida já está no palco. */
export function TeamPanel({ heroes, skins, specials, view, picked, onPick, onTree }: { heroes: HeroInfo[]; skins: HeroSkin[]; specials: boolean[]; view: View; picked: Pick; onPick: (p: Pick) => void; onTree: (hero: number) => void }) {
  const t = useT(IDLE);
  return (
    <section className="pixel-panel flex min-w-0 flex-col" aria-label={t.team}>
      {heroes.map((info, i) => <HeroRow key={i} info={info} skin={skins[i]} special={specials[i]} view={view} hero={i} picked={picked.hero === i ? picked.slot : null} onPick={(slot) => onPick({ hero: i, slot: slot ?? picked.slot })} onTree={() => onTree(i)} />)}
    </section>
  );
}

function HeroRow({ info, skin, special, view, hero, picked, onPick, onTree }: { info: HeroInfo; skin: HeroSkin; special: boolean; view: View; hero: number; picked: Pick["slot"] | null; onPick: (s?: Pick["slot"]) => void; onTree: () => void }) {
  const t = useT(IDLE);
  const role = useLabel();
  const names = useT(STAT_NAMES);
  const { name, position, stats } = info, gear = view.save.gear[hero], look = view.save.worn?.[hero], adorn = view.save.adorn?.[hero], state = view.heroes[hero], down = state?.dead && view.phase !== "dead";
  const { xp, tree } = trainedOf(view.save, info.id), level = levelOf(xp), free = pointsAt(level) - spent(tree), recruit = info.id.startsWith("recruit-");
  const set = activeSet(gear);
  const sets = Object.values(gear).map((i) => i && setOf(i)).filter((s) => !!s);
  const lead = set ?? sets.sort((a, b) => sets.filter((s) => s === b).length - sets.filter((s) => s === a).length)[0];
  return (
    <article className={`flex flex-col gap-3 border-l-4 px-3 py-2.5 ${picked ? "border-px-gold" : "border-transparent"}`} style={{ backgroundColor: picked ? `color-mix(in oklab, ${skin.ring} 16%, var(--color-px-panel))` : undefined }}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" aria-pressed={!!picked} onClick={() => onPick()}
          className="flex min-h-11 min-w-32 flex-1 cursor-pointer items-center gap-3 text-left transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90">
          <span className="shrink-0 pixel-slot" style={{ backgroundColor: `color-mix(in oklab, ${skin.ring} 55%, var(--color-px-well))` }}><img src={heroFace(skin)} alt="" className={`h-12 w-10.5 pixelated ${down ? "opacity-40 grayscale" : ""}`} /></span>
          <span className="flex min-w-0 flex-col font-pixel text-pixel">
            <span className="truncate text-dl-text" title={name}>{name}</span>
            {!recruit && <span className="flex flex-col gap-1"><span style={{ color: levelColor(level) }}>{t.level.name(level)}</span><LevelBar xp={xp} thin /></span>}
            {down ? <span className="text-amber-200">{t.returnsIn(state.back)}</span>
              : <span className="text-px-dim">{t.power} <span className="text-px-gold">{short(heroPower(buildOf(view.save, info, hero)))}</span></span>}
          </span>
        </button>
        <div className="grid w-full grid-cols-5 gap-2 sm:w-auto">
          {SLOTS.map((slot) => {
            const item = gear[slot], on = picked === slot;
            return (
              <button key={slot} type="button" aria-pressed={on} aria-label={`${name}, ${t.slots[slot]}`} title={t.slots[slot]} onClick={() => onPick(slot)}
                className={`flex h-11 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 sm:w-11 ${on ? "bg-px-face" : ""}`}
                style={{ "--px-edge": on ? "var(--color-dl-text)" : item ? rarityOf(item.rarity).c : undefined, "--px-tint": item ? rarityOf(item.rarity).c : undefined } as React.CSSProperties}>
                {item ? <ItemIcon item={item} className="size-9" /> : <SlotShape slot={slot} />}
              </button>
            );
          })}
        </div>
      </div>
      {picked && (
        <div className="flex flex-col gap-1 font-pixel text-pixel">
          <p className="flex flex-wrap gap-x-3 text-px-dim"><span className="text-dl-text">{special ? t.special : role(position)}</span>{lead && <span><span className={set ? "text-px-gold" : ""}>{t.sets[lead]}</span> {set ? t.setOn : t.setCount(sets.filter((s) => s === lead).length)}</span>}</p>
          <dl className="grid grid-cols-3 gap-x-4 sm:grid-cols-6 sm:gap-x-3" aria-label={t.cardStats} title={t.cardStats}>
            {STAT_KEYS.map((k) => (
              <div key={k} className={`flex items-baseline justify-between gap-1 ${FAVOR[position] === k ? "text-px-gold" : "text-dl-text"}`} title={`${names[k]}: ${t.traits[k]}`}>
                <dt className={FAVOR[position] === k ? "" : "text-px-dim"}><abbr title={`${names[k]}: ${t.traits[k]}`} className="no-underline">{k}</abbr></dt>
                <dd>{stats[k]}</dd>
              </div>
            ))}
          </dl>
          {!recruit && <PixelButton gold={free > 0} className="mt-2 w-full" onClick={onTree}><Branch />{free > 0 ? t.tree.free(free) : t.tree.open}</PixelButton>}
          <div role="group" aria-label={`${t.jewel.title}, ${t.look.title}`} className="mt-2 grid grid-cols-6 gap-2">
            {JEWEL_SLOTS.map((slot) => { const j = jewel(adorn?.[slot]); return <Adorn key={slot} wide on={picked === slot} place={t.jewelSlots[slot]} who={name} name={j && t.jewels[j.key]} tier={j && rankTier(j.rank).c} icon={j && jewelIcon(j)} shape={JEWEL_SHAPES[slot]} onClick={() => onPick(slot)} />; })}
            {LOOK_SLOTS.map((slot) => { const worn = cosmetic(look?.[slot] ?? ""); return <Adorn key={slot} on={picked === slot} place={t.lookSlots[slot]} who={name} name={worn && t.looks[worn.key]} tier={worn && lookTier(worn).c} icon={worn && lookIcon(worn)} shape={LOOK_SHAPES[slot]} onClick={() => onPick(slot)} />; })}
          </div>
        </div>
      )}
    </article>
  );
}

/** Lugar de joia ou cosmético, com o nome do lugar ao lado. Vazio, mostra a sombra do que vai ali. */
function Adorn({ wide, on, place, who, name, tier, icon, shape, onClick }: { wide?: boolean; on: boolean; place: string; who: string; name?: string; tier?: string; icon?: string; shape: string; onClick: () => void }) {
  const t = useT(IDLE);
  return (
    <button type="button" aria-pressed={on} aria-label={`${who}, ${place}: ${name ?? t.empty}`} title={name} onClick={onClick}
      className={`flex min-h-11 min-w-0 cursor-pointer items-center gap-x-2 overflow-hidden pr-2 pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${wide ? "col-span-3" : "col-span-2 max-sm:flex-col max-sm:pb-1 max-sm:pl-2"} ${on ? "bg-px-face" : ""}`}
      style={{ "--px-edge": on ? "var(--color-dl-text)" : tier, "--px-tint": tier } as React.CSSProperties}>
      <span className="flex size-11 shrink-0 items-center justify-center">{icon ? <img src={icon} alt="" className="size-11 pixelated" /> : <svg viewBox="0 0 12 12" aria-hidden className="size-7 fill-px-rim" shapeRendering="crispEdges"><path d={shape} /></svg>}</span>
      <span className={`max-w-full truncate ${name ? "text-dl-text" : "text-px-dim"}`}>{wide && name ? name : place}</span>
    </button>
  );
}

const JEWEL_SHAPES: Record<JewelSlot, string> = {
  neck: "M1 1h2v3h1v2h1v1h2V6h1V4h1V1h2v4h-1v2H9v1H8v3H7v1H5v-1H4V8H3V7H2V5H1z", ring: "M4 0h4v1h1v2H8v1h1v1h1v5H9v1H8v1H4v-1H3v-1H2V5h1V4h1V3H3V1h1zM5 6v1H4v2h1v1h2V9h1V7H7V6z",
};
const SHAPES: Record<Slot, string> = {
  weapon: "M9 1h2v2h-1v1H9v1H8v1H7v1H6v1H5v1h1v1H5v-1H4v1H3v1H1V9h1V8h1V7H2V6h1v1h1V6h1V5h1V4h1V3h1V2h1z", head: "M3 2h6v1h1v4h1v2H1V7h1V3h1z", chest: "M2 1h2v1h4V1h2v1h1v3h-1v6H2V5H1V2h1z", boots: "M3 1h4v6h2v1h1v3H3z", relic: "M5 1h2v1h1v1h1v1h1v3H9v1H8v1H7v2H5V9H4V8H3V7H2V4h1V3h1V2h1z",
};
const LOOK_SHAPES: Record<LookSlot, string> = {
  hat: "M4 1h4v5h3v2H1V6h3z", face: "M1 4h10v3h-1v1H7V7H6V6v1H5v1H2V7H1z", back: "M1 2h2v1h1v1h1v2h2V4h1V3h1V2h2v5h-1v1H9v1H7V8H5v1H3V8H2V7H1z",
};
/** Espaço vazio: a sombra do que vai ali. */
const SlotShape = ({ slot }: { slot: Slot }) => <svg viewBox="0 0 12 12" aria-hidden className="size-7 fill-px-rim" shapeRendering="crispEdges"><path d={SHAPES[slot]} /></svg>;

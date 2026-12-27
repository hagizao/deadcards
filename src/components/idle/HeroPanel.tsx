import { STAT_KEYS } from "../../lib/cardKinds";
import { useLabel } from "../../lib/cards";
import { useT } from "../../lib/i18n";
import { FAVOR, heroPower } from "../../lib/idle/engine";
import type { HeroInfo, View } from "../../lib/idle/game";
import { SLOTS, activeSet, setOf, type Slot } from "../../lib/idle/items";
import { heroFace, short, type HeroSkin } from "../../lib/idle/render";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";
import { STAT_NAMES } from "../../lib/statNames";
import { ItemIcon, Meter } from "./pixel";

/** Ficha de um herói: o boneco dele, poder, vida, atributos da carta e os cinco espaços de equipamento. */
export function HeroPanel({ info, skin, special, view, hero, picked, onPick }: { info: HeroInfo; skin: HeroSkin; special: boolean; view: View; hero: number; picked: Slot | null; onPick: (s: Slot) => void }) {
  const t = useT(IDLE);
  const role = useLabel();
  const names = useT(STAT_NAMES);
  const { name, position, stats } = info, gear = view.save.gear[hero], state = view.heroes[hero], camp = view.phase === "dead", down = state?.dead && !camp;
  const set = activeSet(gear);
  const sets = Object.values(gear).map((i) => i && setOf(i)).filter((s) => !!s);
  const lead = set ?? sets.sort((a, b) => sets.filter((s) => s === b).length - sets.filter((s) => s === a).length)[0];
  return (
    <article className="flex min-w-0 flex-col pixel-panel" style={{ "--px-frame": picked ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
      {/* o topo da ficha na cor da carta: cada herói se acha de relance */}
      <div className="flex items-center gap-4 p-4" style={{ backgroundColor: `color-mix(in oklab, ${skin.ring} 16%, var(--color-px-panel))` }}>
        <span className="shrink-0 pixel-slot" style={{ backgroundColor: `color-mix(in oklab, ${skin.ring} 55%, var(--color-px-well))` }}><img src={heroFace(skin)} alt="" className={`h-24 w-21 pixelated ${down ? "opacity-40 grayscale" : ""}`} /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="truncate font-pixel-display text-pixel-title text-dl-text">{name}</h2>
          <p className="truncate font-pixel text-pixel text-dl-text">{special ? t.special : role(position)}</p>
          <p className="font-pixel text-pixel text-dl-text">{t.power} <span className="font-pixel-display text-pixel-title text-px-gold">{short(heroPower({ ...info, gear }))}</span></p>
        </div>
      </div>
      <div className="flex flex-col gap-4 p-4">
      <Meter label={`${name}: ${t.stats.hp}`} value={state?.hp ?? 0} max={state?.maxHp ?? 1} className="bg-emerald-500 shadow-[inset_0_4px_0_var(--color-emerald-300)]" />
      {down && <p role="status" className="font-pixel text-pixel text-amber-200">{t.returnsIn(state.back)}</p>}

      <dl className="grid grid-cols-3 gap-x-4 gap-y-1" aria-label={t.cardStats} title={t.cardStats}>
        {STAT_KEYS.map((k) => (
          <div key={k} className={`flex items-baseline justify-between gap-1 font-pixel text-pixel ${FAVOR[position] === k ? "text-px-gold" : "text-dl-text"}`} title={`${names[k]}: ${t.traits[k]}`}>
            <dt className={FAVOR[position] === k ? "" : "text-px-dim"}><abbr title={`${names[k]}: ${t.traits[k]}`} className="no-underline">{k}</abbr></dt>
            <dd>{stats[k]}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-5 gap-3">
        {SLOTS.map((slot) => {
          const item = gear[slot], on = picked === slot;
          return (
            <button key={slot} type="button" aria-pressed={on} aria-label={`${name}, ${t.slots[slot]}`} title={t.slots[slot]} onClick={() => onPick(slot)}
              className={`flex aspect-square min-h-11 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : ""}`}
              style={{ "--px-edge": on ? "var(--color-dl-text)" : item ? rarityOf(item.rarity).c : undefined, "--px-tint": item ? rarityOf(item.rarity).c : undefined } as React.CSSProperties}>
              {item ? <ItemIcon item={item} className="size-9" /> : <SlotShape slot={slot} />}
            </button>
          );
        })}
      </div>
      {lead && <p className="font-pixel text-pixel text-px-dim"><span className={set ? "text-px-gold" : "text-dl-text"}>{t.sets[lead]}</span> {set ? t.setOn : t.setCount(sets.filter((s) => s === lead).length)}</p>}
      </div>
    </article>
  );
}

const SHAPES: Record<Slot, string> = {
  weapon: "M9 1h2v2h-1v1H9v1H8v1H7v1H6v1H5v1h1v1H5v-1H4v1H3v1H1V9h1V8h1V7H2V6h1v1h1V6h1V5h1V4h1V3h1V2h1z", head: "M3 2h6v1h1v4h1v2H1V7h1V3h1z", chest: "M2 1h2v1h4V1h2v1h1v3h-1v6H2V5H1V2h1z", boots: "M3 1h4v6h2v1h1v3H3z", relic: "M5 1h2v1h1v1h1v1h1v3H9v1H8v1H7v2H5V9H4V8H3V7H2V4h1V3h1V2h1z",
};
/** Espaço vazio: a sombra do que vai ali. */
const SlotShape = ({ slot }: { slot: Slot }) => <svg viewBox="0 0 12 12" aria-hidden className="size-7 fill-px-rim" shapeRendering="crispEdges"><path d={SHAPES[slot]} /></svg>;

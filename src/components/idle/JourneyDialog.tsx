import { useEffect, useRef } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, Mode, View } from "../../lib/idle/game";
import { BOSS_PLAN } from "../../lib/idle/foes";
import { huntOf, huntPlace, weekEnd } from "../../lib/idle/goals";
import { ENDLESS, FINISHED, LAP, PARK, PLACES, luckAt, spotLabel, spotOf } from "../../lib/idle/places";
import { rareShare } from "../../lib/idle/items";
import { endlessOpen, farPlace, huntOpen, startPlace } from "../../lib/idle/save";
import { drawPostcard, POSTCARD } from "../../lib/idle/postcard";
import { IDLE } from "../../lib/idle/text";
import { Lock } from "./ItemCell";
import { PixelButton, Shard } from "./pixel";
import { countdown, useNow } from "./useNow";
import { WoodDialog } from "./WoodDialog";

const DAY = 86_400_000;
/** A chance de item bom do local, "10,1%". */
const useRare = () => { const locale = useLocale(); return (luck: number) => rareShare(luck).toLocaleString(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }); };

/** O mapa da jornada: os dez locais em ordem, onde a próxima run começa e, em cima, o infinito e o chefão da semana. */
export function JourneyDialog({ game, view, onStart, onClose }: { game: Game; view: View; /** Sai para o infinito ou para a caçada da semana. */ onStart: (mode: Mode) => void; onClose: () => void }) {
  const t = useT(IDLE), m = t.map, { save } = view, far = farPlace(save), from = startPlace(save), rare = useRare(), camp = view.phase === "dead", here = camp ? from : view.place;
  return (
    <WoodDialog wide title={m.title} aside={<span className="text-px-gold">{t.best}: {spotLabel(save.far ?? 0)}</span>} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p className="max-w-3xl text-pretty">{camp ? m.intro : m.busy}</p>
        <div className="flex max-w-xl flex-col items-start gap-1">
          <PixelButton pressed={!!save.stay} onClick={() => game.settleHere(!save.stay)}><Tick on={!!save.stay} />{m.stay}</PixelButton>
          <p className="text-pretty text-px-dim">{m.stayHint}</p>
        </div>
      </div>
      <div className="grid shrink-0 gap-4 lg:grid-cols-2">
        <Endless view={view} camp={camp} onStart={() => onStart("endless")} />
        <Hunt view={view} camp={camp} onStart={() => onStart("hunt")} />
      </div>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-4">
        {PLACES.slice(0, PARK + 1).map((p, i) => {
          const open = i <= far, done = i < far || (save.far ?? 0) >= FINISHED, at = i === far ? spotOf(save.far ?? 0).wave : p.waves, on = i === here;
          return (
            <li key={p.scene} className="flex flex-col pixel-slot" aria-current={on || undefined} style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
              <Postcard place={i} open={open} seen={done} />
              <div className="flex flex-1 flex-col gap-1 p-3">
                <h3 className={open ? "text-px-gold" : "text-px-dim"}>{i + 1}. {t.scenes[p.scene]}</h3>
                <p className={open ? "" : "text-px-dim"}>{!open ? m.waves(p.waves) : done ? m.done : m.reached(Math.max(1, at), p.waves)}</p>
                <p className="text-px-dim">{m.boss}: {done || i === far ? t.bosses[p.boss] : m.unseen}</p>
                {done && <p className="text-pretty text-px-dim">{m.blows}: {[...BOSS_PLAN[p.boss].moves, ...(BOSS_PLAN[p.boss].last ? [BOSS_PLAN[p.boss].last!] : [])].map((k) => t.skills[k]).join(", ")}</p>}
                <p className="text-px-dim">{m.set(t.sets[p.set])}</p>
                <p className="text-px-gold">{m.rare(rare(luckAt(i, 1)))}</p>
                <div className="mt-auto flex pt-2">
                  {!open ? <p className="flex min-h-11 items-center gap-3 text-pretty text-px-dim"><Lock className="h-4 fill-px-dim" />{m.locked}</p>
                    : on ? <p className="flex min-h-11 items-center text-px-gold">{camp ? m.here : t.field}</p>
                    : <PixelButton disabled={!camp} label={`${m.start}: ${t.scenes[p.scene]}`} onClick={() => game.goTo(i)}>{m.start}</PixelButton>}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </WoodDialog>
  );
}

/** O infinito: os dez cenários numa run só, com o recorde dele. */
function Endless({ view, camp, onStart }: { view: View; camp: boolean; onStart: () => void }) {
  const t = useT(IDLE), e = t.endless, rare = useRare(), open = endlessOpen(view.save), best = view.save.endless ?? 0;
  return (
    <section aria-label={e.title} className="grid pixel-slot sm:max-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr]" style={{ "--px-edge": open ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
      <Postcard place={ENDLESS} open={open} seen={open} wide />
      <div className="flex flex-col gap-2 p-4">
        <h3 className="flex flex-wrap items-baseline justify-between gap-x-6"><span className="font-pixel-display text-pixel-title text-px-gold">{e.title}</span>{open && <span className={best ? "text-dl-text" : "text-px-dim"}>{best ? e.best(best) : e.none}</span>}</h3>
        <p className="text-pretty">{e.text}</p>
        <p className="text-px-gold">{t.map.rare(`${rare(luckAt(ENDLESS, 1))} – ${rare(luckAt(ENDLESS, LAP * 2))}`)}</p>
        <p className="text-pretty text-px-dim">{e.rank}</p>
        <div className="mt-auto flex pt-1">{open ? <PixelButton gold disabled={!camp} onClick={onStart}>{e.go}</PixelButton> : <p className="flex min-h-11 items-center gap-3 text-pretty text-px-dim"><Lock className="h-4 fill-px-dim" />{e.closed}</p>}</div>
      </div>
    </section>
  );
}

/** O chefão da semana: fechado até o último local, e com o prêmio à vista desde o começo. */
function Hunt({ view, camp, onStart }: { view: View; camp: boolean; onStart: () => void }) {
  const t = useT(IDLE), h = t.hunt, now = useNow(), open = huntOpen(view.save), place = huntPlace(now), mine = huntOf(view.save, now), left = weekEnd(now) - now;
  return (
    <section aria-label={h.title} className="grid pixel-slot sm:max-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr]" style={{ "--px-edge": open ? "var(--color-px-soul)" : undefined } as React.CSSProperties}>
      <Postcard place={place} open={open} seen={open} wide />
      <div className="flex flex-col gap-2 p-4">
        <h3 className="flex flex-wrap items-baseline justify-between gap-x-6"><span className="font-pixel-display text-pixel-title text-px-soul">{t.bosses[PLACES[place].boss]}</span><span className="text-px-dim">{h.title}. {h.ends(left > DAY ? `${Math.floor(left / DAY)}d ${Math.floor((left % DAY) / 3_600_000)}h` : countdown(left))}</span></h3>
        <p className="text-pretty">{h.text}</p>
        <p className="flex flex-wrap items-center gap-3"><Shard /><span className={mine.won ? "text-px-dim" : "text-px-gold"}>{mine.won ? h.won : `${h.prize}: ${t.ore.shard}`}</span></p>
        <p className="text-pretty text-px-dim">{h.again}{mine.best > 0 && ` ${h.best(mine.best)}.`}</p>
        <div className="mt-auto flex pt-1">{open ? <PixelButton gold disabled={!camp} onClick={onStart}>{h.go}</PixelButton> : <p className="flex min-h-11 items-center gap-3 text-pretty text-px-dim"><Lock className="h-4 fill-px-dim" />{h.closed}</p>}</div>
      </div>
    </section>
  );
}

const Tick = ({ on }: { on: boolean }) => <span aria-hidden className={`flex size-5 shrink-0 items-center justify-center border-2 ${on ? "border-px-gold bg-px-gold" : "border-px-dim"}`}>{on && <svg viewBox="0 0 7 7" className="size-3.5 fill-px-ink" shapeRendering="crispEdges"><path d="M0 3h1v1h1v1h1V4h1V3h1V2h1V1h1v2H6v1H5v1H4v1H3v1H2V6H1V5H0z" /></svg>}</span>;

/** Vista do local, com o chefão. Desenha uma vez, um pouco depois da tela abrir, para ela não travar. */
function Postcard({ place, open, seen, wide }: { place: number; open: boolean; seen: boolean; wide?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null), { w, h } = wide ? POSTCARD.wide : POSTCARD.small;
  useEffect(() => {
    const timer = setTimeout(() => { const g = ref.current?.getContext("2d"); if (g) drawPostcard(g, w, h, place, { open, seen }); }, 30 + (place % 10) * 25);
    return () => clearTimeout(timer);
  }, [place, open, seen, w, h]);
  return <canvas ref={ref} width={w} height={h} aria-hidden className={`block w-full bg-px-ink object-cover pixelated ${wide ? "object-top max-sm:max-h-44 lg:max-h-44" : "max-sm:max-h-52"}`} style={{ aspectRatio: `${w} / ${h}` }} />;
}

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, Mode, View } from "../../lib/idle/game";
import { BOSS_PLAN } from "../../lib/idle/foes";
import { huntOf, huntPlace, weekEnd } from "../../lib/idle/goals";
import { ENDLESS, FINISHED, LAP, PARK, PLACES, curveAt, luckAt, spotLabel, spotOf, xpAtPlace } from "../../lib/idle/places";
import { rareShare } from "../../lib/idle/items";
import { usePrefs } from "../../lib/idle/prefs";
import { TOP_LEVEL, levelOf, xpKept } from "../../lib/idle/level";
import { endlessOpen, farPlace, startPlace, trainedOf } from "../../lib/idle/save";
import { drawPostcard, POSTCARD } from "../../lib/idle/postcard";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { Rich } from "./Effect";
import { Arrow } from "./DrawerTab";
import { Lock } from "./ItemCell";
import { PixelButton, Shard } from "./pixel";
import { countdown, useNow } from "./useNow";
import { WoodDialog } from "./WoodDialog";

const DAY = 86_400_000, STAGES = PLACES.slice(0, PARK + 1);
/** A chance de item bom do local, "10,1%". */
const useRare = () => { const locale = useLocale(); return (luck: number) => rareShare(luck).toLocaleString(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
/** O que o local rende de experiência; se o time já passou do nível dele, quanto sobra para quem está mais alto. Nível 100 não tem mais o que ganhar e não conta. */
function Lesson({ view, place }: { view: View; place: number }) {
  const m = useT(IDLE).map, locale = useLocale(), { save } = view, { worth, full } = xpAtPlace(place, 1, curveAt(place, 1));
  const kept = xpKept(Math.max(1, ...save.team.map((id) => levelOf(trainedOf(save, id).xp)).filter((l) => l < TOP_LEVEL)), full);
  return <p className="flex flex-col"><span className="text-px-soul">{m.xp(worth.toLocaleString(locale, { maximumFractionDigits: 2 }), full < TOP_LEVEL ? full : null)}</span>{kept < 1 && <span className="text-pretty text-px-dim">{m.xpLow(kept.toLocaleString(locale, { style: "percent", maximumFractionDigits: 0 }))}</span>}</p>;
}
/** Para que lado o cartão novo entra: 1 vem da direita. */
type Turn = 1 | -1;
/** Num passo que dá a volta, ou no mesmo lugar, não faz nada além de trocar. */
const wrap = (n: number, of: number) => (n + of) % of;

/** Por onde toda run começa: as fases de um lado, uma por vez, e do outro o chefão da semana e o infinito. */
export function JourneyDialog({ game, view, note, onStart, onClose }: { /** Aviso por cima das fases: as cartas emprestadas. */ note?: ReactNode; game: Game; view: View; /** Sai para uma fase, para o infinito ou para a caçada da semana. */ onStart: (to: number | Mode) => void; onClose: () => void }) {
  const t = useT(IDLE), m = t.map, camp = view.phase === "dead";
  return (
    <WoodDialog wide title={m.title} aside={<span className="text-px-gold">{t.best}: {spotLabel(view.save.far ?? 0)}</span>} onClose={onClose}>
      {(!camp || !farPlace(view.save)) && <p className="text-pretty"><Rich>{camp ? m.intro : m.busy}</Rich></p>}
      {note}
      <div className="grid gap-4 lg:shrink-0 lg:grow lg:grid-cols-2">
        <Stages game={game} view={view} camp={camp} onStart={onStart} />
        <Extras view={view} camp={camp} onStart={onStart} />
      </div>
    </WoodDialog>
  );
}

/** As dez fases. As setas do teclado também passam de uma para a outra. */
function Stages({ game, view, camp, onStart }: { game: Game; view: View; camp: boolean; onStart: (to: number) => void }) {
  const t = useT(IDLE), m = t.map, { save } = view, far = farPlace(save), rare = useRare();
  const [{ at, turn }, setAt] = useState<{ at: number; turn: Turn }>(() => ({ at: camp || view.place > PARK ? startPlace(save) : view.place, turn: 1 }));
  const go = (to: number, way: Turn) => { if (to !== at) { setAt({ at: to, turn: way }); playSound("flip"); } };
  const p = STAGES[at], open = at <= far, done = at < far || (save.far ?? 0) >= FINISHED, wave = done ? p.waves : open ? Math.max(1, spotOf(save.far ?? 0).wave) : 0;
  const plan = BOSS_PLAN[p.boss];
  return (
    <Side main label={m.places} edge={open ? "var(--color-px-gold)" : undefined} onTurn={(way) => go(wrap(at + way, STAGES.length), way)} prev={m.prev} next={m.following}
      picture={<Postcard key={at} place={at} open={open} seen={done} turn={turn} />}
      title={<><span className="text-dl-text">{at + 1}.</span> {t.scenes[p.scene]}</>} note={done ? m.done : open ? m.reached(wave, p.waves) : m.waves(p.waves)} share={wave / p.waves}>
      <ol className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
        {STAGES.map((s, i) => (
          <li key={s.scene} className="flex">
            <button type="button" aria-current={i === at || undefined} aria-label={`${i + 1}. ${t.scenes[s.scene]}${i > far ? `, ${m.locked}` : ""}`} onClick={() => go(i, i > at ? 1 : -1)}
              className={`flex min-h-11 flex-1 cursor-pointer items-center justify-center transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-zinc-100 active:brightness-90 ${i === at ? "pixel-btn pixel-btn-gold text-px-ink" : i > far ? "text-px-dim pixel-slot" : "text-px-gold pixel-slot"}`}>
              {i > far ? <Lock className={`h-4 ${i === at ? "fill-px-ink" : "fill-px-dim"}`} /> : i + 1}
            </button>
          </li>
        ))}
      </ol>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1">
        <dt className="text-px-dim">{m.boss}</dt><dd>{open ? t.bosses[p.boss] : m.unseen}</dd>
        {done && <><dt className="text-px-dim">{m.blows}</dt><dd className="text-pretty">{[...plan.moves, ...(plan.second ?? []), ...(plan.last ? [plan.last] : [])].map((k) => t.skills[k]).join(", ")}</dd></>}
      </dl>
      <p className="flex flex-wrap gap-x-6"><span className="text-px-gold">{m.rare(rare(luckAt(at, 1)))}</span><span className="text-px-dim">{m.set(t.sets[p.set])}</span></p>
      <Lesson view={view} place={at} />
      <div className="flex flex-wrap gap-3 pt-1">
        <PixelButton className="flex-1 whitespace-nowrap max-sm:whitespace-normal" pressed={!!save.stay} title={m.stayHint} onClick={() => game.settleHere(!save.stay)}><Tick on={!!save.stay} />{m.stay}</PixelButton>
        {open ? <PixelButton key={at} gold focus={camp} className="min-h-14 flex-1 px-6 whitespace-nowrap" disabled={!camp} onClick={() => onStart(at)}>{t.home.start}</PixelButton>
          : <p className="flex min-h-14 flex-1 items-center gap-3 text-pretty text-px-dim"><Lock className="h-4 fill-px-dim" />{m.locked}</p>}
      </div>
    </Side>
  );
}

/** Chefão da semana e modo infinito, um por vez. */
function Extras({ view, camp, onStart }: { view: View; camp: boolean; onStart: (mode: Mode) => void }) {
  const t = useT(IDLE), h = t.hunt, e = t.endless, rare = useRare(), now = useNow(), { save } = view;
  const [{ at, turn }, setAt] = useState<{ at: "hunt" | "endless"; turn: Turn }>(() => ({ at: view.place === ENDLESS && !camp ? "endless" : "hunt", turn: 1 }));
  const flip = (way: Turn) => { setAt({ at: at === "hunt" ? "endless" : "hunt", turn: way }); playSound("flip"); };
  const hunting = at === "hunt", open = hunting || endlessOpen(save), place = hunting ? huntPlace(now) : ENDLESS, mine = huntOf(save, now), left = weekEnd(now) - now, best = save.endless ?? 0;
  return (
    <Side label={t.map.extras} edge={open ? "var(--color-px-soul)" : undefined} onTurn={flip} prev={t.map.flip} next={t.map.flip}
      picture={<Postcard key={at} place={place} open={open} seen={open} turn={turn} />}
      title={hunting ? t.bosses[PLACES[place].boss] : e.title} note={hunting ? h.title : best ? e.best(best) : open ? e.none : ""}>
      <ol aria-hidden className="flex justify-center gap-3">{(["hunt", "endless"] as const).map((k) => <li key={k} className={`h-2 w-10 ${k === at ? "bg-px-soul" : "bg-px-rim"}`} />)}</ol>
      {hunting ? <>
        <p className="text-pretty"><Rich>{h.text}</Rich></p>
        <p className="flex items-center gap-3"><Shard /><span className={mine.won ? "text-px-dim" : "text-px-gold"}>{mine.won ? h.won : `${h.prize}: ${t.ore.shard}`}</span></p>
        <p className="text-pretty text-px-dim">{h.again}{mine.best > 0 && ` ${h.best(mine.best)}.`} {h.ends(left > DAY ? `${Math.floor(left / DAY)}d ${Math.floor((left % DAY) / 3_600_000)}h` : countdown(left))}.</p>
      </> : <>
        <p className="text-pretty"><Rich>{e.text}</Rich></p>
        <p className="text-px-gold">{t.map.rare(`${rare(luckAt(ENDLESS, 1))} – ${rare(luckAt(ENDLESS, LAP * 2))}`)}</p>
        <Lesson view={view} place={ENDLESS} />
        <p className="text-pretty text-px-dim"><Rich>{e.rank}</Rich></p>
      </>}
      <div className="mt-auto flex pt-1">
        {open ? <PixelButton gold className="min-h-14 flex-1 px-6" disabled={!camp} onClick={() => onStart(at)}>{hunting ? h.go : e.go}</PixelButton>
          : <p className="flex min-h-14 items-center gap-3 text-pretty text-px-dim"><Lock className="h-4 fill-px-dim" />{e.closed}</p>}
      </div>
    </Side>
  );
}

/** Metade da tela: a vista do lugar com o nome por cima, as setas dos lados e o que ele tem embaixo. */
function Side({ label, main = false, edge, picture, title, note, share, prev, next, onTurn, children }: { label: string; /** Responde às setas do teclado mesmo sem foco. */ main?: boolean; edge?: string; picture: ReactNode; title: ReactNode; note: string; /** Quanto da fase já foi vencido, de 0 a 1. */ share?: number; prev: string; next: string; onTurn: (way: Turn) => void; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null), turnTo = useRef(onTurn);
  useEffect(() => { turnTo.current = onTurn; });
  // as setas do teclado passam as fases, ou o outro lado quando o foco está nele
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const way = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0, on = document.activeElement?.closest("[data-side]");
      if (way && (on ? on === ref.current : main)) { e.preventDefault(); turnTo.current(way); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [main]);
  // presas no alto da foto: ela muda de altura com o texto (e com a letra ainda carregando), e as setas não podem andar nem cobrir o nome
  const side = "absolute top-3 z-10 flex size-14 cursor-pointer items-center justify-center pixel-btn transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90";
  return (
    <section ref={ref} data-side aria-label={label} className="flex min-w-0 flex-col pixel-slot" style={{ "--px-edge": edge } as React.CSSProperties}>
      <div className="relative h-52 shrink-0 overflow-hidden bg-px-ink sm:h-64 lg:h-auto lg:min-h-48 lg:flex-1 lg:shrink">
        {picture}
        <button type="button" aria-label={prev} title={prev} onClick={() => onTurn(-1)} className={`${side} left-3`}><Arrow left /></button>
        <button type="button" aria-label={next} title={next} onClick={() => onTurn(1)} className={`${side} right-3`}><Arrow /></button>
        <div aria-live="polite" className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-px-ink via-px-ink/80 to-transparent px-4 pt-12 pb-3 text-shadow-pixel">
          <h3 className="font-pixel-display text-pixel-title text-balance text-px-gold">{title}</h3>
          <p className="min-h-lh">{note}</p>
          {share !== undefined && <span aria-hidden className="h-2 w-full bg-px-rim"><span className="block h-full origin-left bg-px-gold transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${share})` }} /></span>}
        </div>
      </div>
      <div className="flex flex-col gap-3 p-4 lg:shrink-0">{children}</div>
    </section>
  );
}

const Tick = ({ on }: { on: boolean }) => <span aria-hidden className={`flex size-5 shrink-0 items-center justify-center border-2 ${on ? "border-px-ink bg-px-ink" : "border-px-dim"}`}>{on && <svg viewBox="0 0 7 7" className="size-3.5 fill-px-gold" shapeRendering="crispEdges"><path d="M0 3h1v1h1v1h1V4h1V3h1V2h1V1h1v2H6v1H5v1H4v1H3v1H2V6H1V5H0z" /></svg>}</span>;

/** Vista do local, com o chefão respirando. Entra deslizando pelo lado da seta. */
function Postcard({ place, open, seen, turn }: { place: number; open: boolean; seen: boolean; turn: Turn }) {
  const ref = useRef<HTMLCanvasElement>(null), { w, h } = POSTCARD.wide, { calm } = usePrefs();
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    let step = 0;
    const paint = () => drawPostcard(g, w, h, place, { open, seen, step: step++ });
    paint();
    if (calm || !seen || place === ENDLESS) return;
    const timer = setInterval(paint, 260);
    return () => clearInterval(timer);
  }, [place, open, seen, calm, w, h]);
  return <canvas ref={ref} width={w} height={h} aria-hidden className={`absolute inset-0 size-full object-cover object-bottom transition-[translate,opacity] duration-200 ease-out pixelated motion-reduce:transition-none starting:opacity-0 ${turn > 0 ? "starting:translate-x-12" : "starting:-translate-x-12"}`} />;
}

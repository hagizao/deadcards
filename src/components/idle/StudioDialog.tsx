import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { FORGE } from "../../lib/idle/forge";
import { FLAIRS, LEGEND_BG, PLACE_BGS, TROPHIES, type FlairId, type FlairKind } from "../../lib/idle/flair";
import { drawPreview, flairIcon, placeIcon } from "../../lib/idle/flairArt";
import type { StudioTab } from "../../lib/idle/flairText";
import { FRONT_MARKS, INKS, TITLES, canForgeBg, canWear, canWearBg, forgeBg, hasTitle, pinMark, shownMarks, wearFront, type AnyBg, type Front } from "../../lib/idle/front";
import type { Game, View } from "../../lib/idle/game";
import { MARKS, markReached, markValue } from "../../lib/idle/goals";
import { playSound } from "../../lib/idle/sound";
import { PLACES } from "../../lib/idle/places";
import { IDLE, bossName } from "../../lib/idle/text";
import { rankTier, slotFrame } from "../../lib/idle/view";
import { Lock } from "./ItemCell";
import { Iron, PixelButton, Shard } from "./pixel";
import { TitlePlate } from "./TitlePlate";
import { usePixelScene, type SceneBox } from "./usePixelScene";
import { WoodDialog } from "./WoodDialog";

const TABS: StudioTab[] = ["bg", "fx", "mount", "frame", "title", "ink", "marks"];
const NONE: Front = {};
type Piece = { key: string; name: string; icon: string; rank?: number; own: boolean; how: string; legend?: boolean };

/** Meu perfil, dentro do jogo. Na página de perfil o mesmo miolo abre num painel (ProfileStudio). */
export function StudioDialog({ game, view, guest, onProfile, onClose }: { game: Game; view: View; guest: boolean; onProfile?: () => void; onClose: () => void }) {
  const s = useT(IDLE).studio;
  return <WoodDialog wide title={s.title} aside={onProfile && <PixelButton onClick={onProfile}>{s.view}</PixelButton>} onClose={onClose}><Studio game={game} view={view} guest={guest} /></WoodDialog>;
}

/** O que a pessoa usa na página dela. Um clique usa a peça, outro tira. Com `onTry`, quem mostra a prova é a página, e o miolo fica numa coluna só. */
export function Studio({ game, view, guest, onTry, onTab }: { game: Game; view: View; guest: boolean; /** A peça que a pessoa ainda não tem e está provando, já somada ao resto; `null` quando não há. */ onTry?: (front: Front | null) => void; onTab?: (tab: StudioTab) => void }) {
  const t = useT(IDLE), s = t.studio, locale = useLocale(), { save } = view, front = save.front ?? NONE;
  const [tab, setTab] = useState<StudioTab>("bg"), [picked, setPicked] = useState<string | null>(null);
  const kind = tab === "title" || tab === "marks" || tab === "ink" ? null : tab, list = kind ? piecesOf(kind) : [], open = list.find((p) => p.key === picked);
  // a peça que ainda falta aparece na prova, sem entrar no perfil
  const trying = !!open && !open.own, trial = trying ? open.key : null;
  useEffect(() => { onTry?.(trial && kind ? { ...front, [kind]: trial } : null); }, [onTry, kind, trial, front]);
  const total = tab === "title" ? TITLES.length : tab === "marks" ? FRONT_MARKS : list.length, got = tab === "title" ? TITLES.filter((k) => hasTitle(save, k)).length : tab === "marks" ? shownMarks(save).length : list.filter((p) => p.own).length;

  function howTo(id: FlairId) {
    const won = TROPHIES.get(id);
    if (!won) return id === LEGEND_BG ? s.forge : s.drop;
    if ("endless" in won) return s.endless(won.endless);
    if ("hunt" in won) return s.hunt(bossName(t, PLACES[won.hunt].boss));
    const { waves, boss, scene } = PLACES[won.place];
    return won.wave === waves ? s.boss(bossName(t, boss)) : s.chief(won.wave, t.scenes[scene]);
  }
  function piecesOf(k: FlairKind): Piece[] {
    const made = FLAIRS.filter((f) => f.kind === k).map((f): Piece => ({ key: f.key, name: t.flair[f.id], icon: flairIcon(f.id), rank: f.rank, own: canWear(save, f.id), how: howTo(f.id), legend: f.id === LEGEND_BG }));
    return k === "bg" ? [...PLACE_BGS.map((p): Piece => ({ key: p, name: t.scenes[p], icon: placeIcon(p), own: canWearBg(save, p), how: s.place(t.scenes[p]) })), ...made] : made;
  }
  const use = (k: FlairKind, p: Piece) => { setPicked(p.key); if (p.own) { game.tidy((x) => wearFront(x, k, p.key as Front[FlairKind])); playSound("pop"); } };
  return (
    <div className={onTry ? "flex min-h-0 flex-1 flex-col-reverse gap-3" : "flex min-h-0 flex-1 flex-col gap-5 max-lg:shrink-0 lg:flex-row"}>
      <div className={onTry ? "shrink-0" : "flex flex-col gap-3 lg:w-[40%] lg:shrink-0"}>
        {!onTry && <Preview front={trying ? { ...front, [kind!]: open!.key } : front} trying={trying} />}
        <div role="status" className={`flex ${onTry ? `max-lg:py-2 lg:min-h-24 ${open || guest ? "" : "max-lg:hidden"}` : "min-h-34"} flex-col gap-2 p-4 pixel-slot`}>
          {open && kind ? <>
            <p className="flex flex-wrap gap-x-3"><span style={{ color: open.rank === undefined ? "var(--color-px-gold)" : rankTier(open.rank).c }}>{open.name}</span>{open.rank !== undefined && <span className="text-px-dim">{t.tier(rankTier(open.rank))}</span>}</p>
            <p className="text-pretty text-px-dim">{open.own ? (front[kind] === open.key ? s.using : s.yours) : `${s.locked}. ${open.how}.`}</p>
            {open.legend && !open.own && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <PixelButton gold disabled={!canForgeBg(save)} onClick={() => { game.tidy(forgeBg); playSound("cosmetic"); }}>{s.make}</PixelButton>
                <p className="flex items-center gap-2" aria-label={s.cost(`${save.shards ?? 0}/${FORGE.shards}`, `${(save.iron ?? 0).toLocaleString(locale)}/${FORGE.iron.toLocaleString(locale)}`)}><Shard />{save.shards ?? 0}/{FORGE.shards}<Iron />{(save.iron ?? 0).toLocaleString(locale)}/{FORGE.iron.toLocaleString(locale)}</p>
              </div>
            )}
          </> : <p className="text-pretty text-px-dim">{s.hint[tab]}</p>}
          {guest && <p className="text-pretty text-px-apple-light">{s.guest}</p>}
        </div>
      </div>

      <div className={`flex min-w-0 flex-1 flex-col gap-3 ${onTry ? "min-h-0" : "lg:min-h-0"}`}>
        <div role="group" aria-label={s.title} className={onTry ? "flex shrink-0 items-center gap-2 p-1 max-lg:overflow-x-auto max-lg:*:shrink-0 lg:flex-wrap" : "flex flex-wrap items-center gap-2"}>
          {TABS.map((k) => <PixelButton key={k} pressed={k === tab} onClick={() => { setTab(k); setPicked(null); onTab?.(k); }}>{s.tabs[k]}</PixelButton>)}
          {tab !== "ink" && <span className="ml-auto text-px-dim">{s.owned(got, total)}</span>}
        </div>
        <div className={onTry ? "@container min-h-0 flex-1 overflow-y-auto overscroll-contain" : "lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain"}>
          {kind ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3 p-1">
              {list.map((p) => (
                <li key={p.key} className="flex"><Choice on={front[kind] === p.key} own={p.own} label={`${p.name}, ${p.own ? s.yours : s.locked}`} color={p.rank === undefined ? undefined : rankTier(p.rank).c} onClick={() => use(kind, p)}>
                  <img src={p.icon} alt="" className={`size-22 pixelated ${p.own ? "" : "opacity-45 grayscale"}`} /><span className="text-balance">{p.name}</span>
                </Choice></li>
              ))}
            </ul>
          ) : tab === "ink" ? <InkPicker value={front.ink} onPick={(ink) => { game.tidy((x) => wearFront({ ...x, front: { ...x.front, ink: undefined } }, "ink", ink)); playSound("pop"); }} /> : (
            <ul className={`grid gap-3 p-1 ${onTry ? "@xl:grid-cols-2" : "sm:grid-cols-2"}`}>
              {tab === "title" ? TITLES.map((k) => { const own = hasTitle(save, k); return (
                <li key={k} className="flex"><Choice row on={front.title === k} own={own} label={`${t.titles[k]}, ${t.earn[k]}`} onClick={() => { if (own) { game.tidy((x) => wearFront(x, "title", k)); playSound("pop"); } }}>
                  <TitlePlate title={k} dim={!own} /><span className="text-pretty text-px-dim">{t.earn[k]}</span>
                </Choice></li>
              ); }) : MARKS.map((k) => { const own = markReached(save, k) > 0, text = t.goals.mark[k](markValue(save, k).toLocaleString(locale)); return (
                <li key={k} className="flex"><Choice row on={shownMarks(save).includes(k)} own={own} label={t.marks[k]} onClick={() => { if (own) { game.tidy((x) => pinMark(x, k)); playSound("pop"); } }}>
                  <span className={own ? "text-px-gold" : "text-px-dim"}>{t.marks[k]}</span><span className="text-px-dim">{own ? markValue(save, k).toLocaleString(locale) : text}</span>
                </Choice></li>
              ); })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/** As cores prontas, a do site e o seletor do navegador para qualquer outra. */
function InkPicker({ value, onPick }: { value?: string; onPick: (ink?: string) => void }) {
  const s = useT(IDLE).studio, own = !!value && !(INKS as readonly string[]).includes(value);
  return (
    <div className="flex flex-col items-start gap-5 p-1">
      <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-3">
        {INKS.map((c) => (
          <li key={c} className="flex">
            <button type="button" aria-pressed={value === c} aria-label={c} onClick={() => onPick(c)} style={{ "--px-edge": value === c ? "var(--color-px-gold)" : undefined } as CSSProperties}
              className="flex h-16 w-full cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90">
              <span aria-hidden className="size-9" style={{ backgroundColor: c }} />
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-4">
        <PixelButton pressed={!value} onClick={() => onPick()}>{s.plain}</PixelButton>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 focus-within:outline-4 focus-within:outline-offset-4 focus-within:outline-zinc-100">
          <input type="color" value={value ?? INKS[0]} onChange={(e) => onPick(e.target.value)} className={`h-11 w-16 cursor-pointer border-4 bg-px-ink p-0 outline-none ${own ? "border-px-gold" : "border-px-rim"}`} />
          <span>{s.pick}</span>
        </label>
      </div>
    </div>
  );
}

/** Uma opção da grade. A em uso tem a borda dourada e o sinal; a que falta tem o cadeado. */
function Choice({ on, own, row, label, color, onClick, children }: { on: boolean; own: boolean; row?: boolean; label: string; color?: string; onClick: () => void; children: ReactNode }) {
  const frame = slotFrame(color, false, own);
  return (
    <button type="button" aria-pressed={on} aria-label={label} onClick={onClick} {...frame} style={on ? { ...frame.style, "--px-edge": "var(--color-px-gold)" } as CSSProperties : frame.style}
      className={`relative flex min-h-16 w-full min-w-0 cursor-pointer flex-col gap-1 p-2 pixel-slot transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${row ? "items-start justify-center px-4 pr-10 text-left" : "items-center text-center"}`}>
      {children}
      {on ? <span aria-hidden className="absolute top-1.5 right-1.5 flex size-5 items-center justify-center bg-px-gold"><svg viewBox="0 0 7 7" className="size-3.5 fill-px-ink" shapeRendering="crispEdges"><path d="M0 3h1v1h1v1h1V4h1V3h1V2h1V1h1v2H6v1H5v1H4v1H3v1H2V6H1V5H0z" /></svg></span>
        : !own && <span aria-hidden className="absolute top-2 right-2"><Lock className="h-4 fill-px-dim" /></span>}
    </button>
  );
}

function Preview({ front, trying }: { front: Front; trying: boolean }) {
  const t = useT(IDLE);
  const ref = useRef<HTMLCanvasElement>(null);
  const { bg, fx, mount, frame } = front;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawPreview(g, box.w, box.h, calm ? 2 : time, { bg: bg as AnyBg | undefined, fx, mount, frame }), [bg, fx, mount, frame]);
  const { box } = usePixelScene(ref, 90, 138, draw);
  return (
    <div className="relative flex flex-col overflow-hidden pixel-slot lg:min-h-72 lg:flex-1">
      <div className="h-60 lg:absolute lg:inset-0 lg:h-auto"><canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="block size-full pixelated" /></div>
      {trying && <p className="absolute top-3 left-3 bg-px-ink px-2 text-px-soul">{t.studio.trying}</p>}
      {/* no celular o texto fica embaixo: por cima, a carta o cobriria */}
      <div className="flex flex-col items-start gap-2 bg-px-ink p-3 lg:absolute lg:bottom-3 lg:left-3 lg:bg-transparent lg:p-0">
        <p className="font-display text-2xl font-black tracking-[0.11em] uppercase title-depth" style={{ color: front.ink ?? INKS[0] }}>{t.studio.sample}</p>
        {front.title && <p><TitlePlate title={front.title} /></p>}
      </div>
    </div>
  );
}

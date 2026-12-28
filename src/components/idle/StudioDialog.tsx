import { useCallback, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { FORGE } from "../../lib/idle/forge";
import { FLAIRS, LEGEND_BG, PLACE_BGS, type FlairKind } from "../../lib/idle/flair";
import { drawPreview, flairIcon, placeIcon } from "../../lib/idle/flairArt";
import type { StudioTab } from "../../lib/idle/flairText";
import { FRONT_MARKS, TITLES, canForgeBg, forgeBg, hasBg, hasFlair, hasTitle, pinMark, shownMarks, wearFront, type AnyBg, type Front } from "../../lib/idle/front";
import type { Game, View } from "../../lib/idle/game";
import { MARKS, markReached, markValue } from "../../lib/idle/goals";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { rankTier, slotFrame } from "../../lib/idle/view";
import { Lock } from "./ItemCell";
import { Iron, PixelButton, Shard } from "./pixel";
import { TitlePlate } from "./TitlePlate";
import { usePixelScene, type SceneBox } from "./usePixelScene";
import { WoodDialog } from "./WoodDialog";

const TABS: StudioTab[] = ["bg", "fx", "mount", "frame", "title", "marks"];
type Piece = { key: string; name: string; icon: string; rank?: number; own: boolean; how: string; legend?: boolean };

/** Meu perfil: o que a pessoa usa na página dela, com uma prova em cima. Um clique usa a peça, outro tira. */
export function StudioDialog({ game, view, guest, onProfile, onClose }: { game: Game; view: View; guest: boolean; onProfile?: () => void; onClose: () => void }) {
  const t = useT(IDLE), s = t.studio, locale = useLocale(), { save } = view, front = save.front ?? {};
  const [tab, setTab] = useState<StudioTab>("bg"), [picked, setPicked] = useState<string | null>(null);
  const kind = tab === "title" || tab === "marks" ? null : tab, list = kind ? piecesOf(kind) : [], open = list.find((p) => p.key === picked);
  // a peça que ainda falta aparece na prova, sem entrar no perfil
  const trying = !!open && !open.own;
  const total = tab === "title" ? TITLES.length : tab === "marks" ? FRONT_MARKS : list.length, got = tab === "title" ? TITLES.filter((k) => hasTitle(save, k)).length : tab === "marks" ? shownMarks(save).length : list.filter((p) => p.own).length;

  function piecesOf(k: FlairKind): Piece[] {
    const made = FLAIRS.filter((f) => f.kind === k).map((f): Piece => ({ key: f.key, name: t.flair[f.id], icon: flairIcon(f.id), rank: f.rank, own: hasFlair(save, f.id), how: f.id === LEGEND_BG ? s.forge : s.drop, legend: f.id === LEGEND_BG }));
    return k === "bg" ? [...PLACE_BGS.map((p): Piece => ({ key: p, name: t.scenes[p], icon: placeIcon(p), own: hasBg(save, p), how: s.place(t.scenes[p]) })), ...made] : made;
  }
  const use = (k: FlairKind, p: Piece) => { setPicked(p.key); if (p.own) { game.tidy((x) => wearFront(x, k, p.key as Front[FlairKind])); playSound("pop"); } };
  return (
    <WoodDialog wide title={s.title} aside={onProfile && <PixelButton onClick={onProfile}>{s.view}</PixelButton>} onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-5 max-lg:shrink-0 lg:flex-row">
        <div className="flex flex-col gap-3 lg:w-[40%] lg:shrink-0">
          <Preview front={trying ? { ...front, [kind!]: open!.key } : front} trying={trying} />
          <div role="status" className="flex min-h-34 flex-col gap-2 p-4 pixel-slot">
            {open && kind ? <>
              <p className="flex flex-wrap gap-x-3"><span style={{ color: open.rank === undefined ? "var(--color-px-gold)" : rankTier(open.rank).c }}>{open.name}</span>{open.rank !== undefined && <span className="text-px-dim">{rankTier(open.rank).name}</span>}</p>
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

        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:min-h-0">
          <div role="group" aria-label={s.title} className="flex flex-wrap items-center gap-2">
            {TABS.map((k) => <PixelButton key={k} pressed={k === tab} onClick={() => { setTab(k); setPicked(null); }}>{s.tabs[k]}</PixelButton>)}
            <span className="ml-auto text-px-dim">{s.owned(got, total)}</span>
          </div>
          <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain">
            {kind ? (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3 p-1">
                {list.map((p) => (
                  <li key={p.key} className="flex"><Choice on={front[kind] === p.key} own={p.own} label={`${p.name}, ${p.own ? s.yours : s.locked}`} color={p.rank === undefined ? undefined : rankTier(p.rank).c} onClick={() => use(kind, p)}>
                    <img src={p.icon} alt="" className={`size-22 pixelated ${p.own ? "" : "opacity-45 grayscale"}`} /><span className="text-balance">{p.name}</span>
                  </Choice></li>
                ))}
              </ul>
            ) : (
              <ul className="grid gap-3 p-1 sm:grid-cols-2">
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
    </WoodDialog>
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
    <div className="relative h-72 overflow-hidden pixel-slot lg:h-auto lg:min-h-72 lg:flex-1">
      <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="block size-full pixelated" />
      {trying && <p className="absolute top-3 left-3 bg-px-ink px-2 text-px-soul">{t.studio.trying}</p>}
      {front.title && <p className="absolute bottom-3 left-3"><TitlePlate title={front.title} /></p>}
    </div>
  );
}

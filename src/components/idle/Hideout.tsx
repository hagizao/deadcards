import { Fragment, useCallback, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Ranking } from "../../lib/idle/fair";
import type { HeroInfo, View } from "../../lib/idle/game";
import { CHEST_ITEMS, chestAt, chestItems } from "../../lib/idle/goals";
import { MEDALS, RANK_FOOT, RANK_HEAD, RANK_ROW, BASE, boardAt, chestAtSpot, drawHideout, signSizes, spots, startAt, type Spot } from "../../lib/idle/hideoutArt";
import type { HeroSkin } from "../../lib/idle/render";
import { nextStock } from "../../lib/idle/shop";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, Soul } from "./pixel";
import { countdown, useNow } from "./useNow";
import { usePixelScene, type SceneBox } from "./usePixelScene";

/** Largura das abas da direita e da gaveta aberta, que cobrem o cenário no desktop. */
const TABS = 128, DRAWER = 624;
const SPOTS: Spot[] = ["start", "tree", "shop", "rank", "chest", "team"];
const wideScreen = () => matchMedia("(min-width: 80rem)");
const useWide = () => useSyncExternalStore((fn) => { const m = wideScreen(); m.addEventListener("change", fn); return () => m.removeEventListener("change", fn); }, () => wideScreen().matches);

/**
 * O Esconderijo: o menu entre uma run e outra, no lugar do palco. A macieira abre as habilidades, o time abre a gaveta de equipamento
 * e o carrinho abre a loja. No desktop os nomes são placas do próprio cenário; no celular os lugares são tocáveis e os botões vêm embaixo.
 */
export function Hideout({ view, skins, names, levels, heroes, free, aside, folded, full, rank, guest, onStart, onTree, onTeam, onShop, onChest, onRank }: { view: View; skins: HeroSkin[]; names: string[]; /** Nível e quanto da barra já encheu, por vaga; recruta não tem. */ levels: ({ level: number; share: number } | undefined)[]; heroes: HeroInfo[]; /** Pontos de habilidade para gastar. */ free: number; aside: boolean; /** Abas da direita recolhidas: o cenário usa a largura toda. */ folded: boolean; full: boolean; rank: Ranking | null; guest: boolean; onStart: () => void; onTree: () => void; onTeam: () => void; onShop: () => void; onChest: () => void; onRank: () => void }) {
  const t = useT(IDLE), locale = useLocale(), now = useNow(), wide = useWide();
  const ref = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState<Spot | null>(null);
  const heat = useRef<Record<Spot, number> & { at: number }>({ start: 0, tree: 0, shop: 0, rank: 0, chest: 0, team: 0, at: 0 });
  const { save } = view, formation = save.formation, sign = t.shop.sign, left = countdown(nextStock(now) - now), points = free > 0 ? t.tree.points(free) : undefined;
  const chest = chestItems(chestAt(save.chest, now, false)), chestName = t.chest.short, chestCount = t.chest.count(chest, CHEST_ITEMS);
  const cover = useCallback((box: SceneBox) => (wide ? Math.round((aside ? DRAWER : folded ? 0 : TABS) / box.dot) : 0), [wide, aside, folded]);
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => {
    // cada lugar acende e apaga aos poucos, em uns 200 ms
    const h = heat.current, by = calm ? 1 : Math.min(1, Math.max(0, time - h.at) * 5);
    h.at = time;
    for (const k of SPOTS) h[k] = hot === k ? Math.min(1, h[k] + by) : Math.max(0, h[k] - by);
    drawHideout(g, box.w, box.h, time, {
    skins, names, levels, formation, roles: heroes, sign, calm, cover: cover(box), signs: wide ? { start: t.home.start, tree: t.tree.title, points, board: [t.shop.board, left], chest: { items: chest, label: [chestName, chestCount] }, heat: h, dot: box.dot } : undefined,
  }); }, [skins, names, levels, formation, heroes, sign, cover, wide, t, points, left, hot, chest, chestName, chestCount]);
  const { box } = usePixelScene(ref, 225, 212, draw);
  const at = box && spots(box.w, box.h, cover(box)), dot = box?.dot ?? 1, size = signSizes({ start: t.home.start, tree: t.tree.title, points, chest: { label: [chestName, chestCount] } }), crate = at && chestAtSpot(at, size), low = wide ? BASE + 1 : 0, board = at && boardAt(at, dot);
  const place = (key: Spot) => ({ dot, onHot: (on: boolean) => setHot((h) => (on ? key : h === key ? null : h)) });
  return (
    <section data-stage aria-label={t.home.title} className={`pixel-panel relative aspect-225/253 w-full overflow-hidden sm:aspect-320/253 xl:aspect-auto xl:max-h-none ${full ? "max-h-[calc(100dvh-6.5rem)] xl:h-[calc(100dvh-1rem)]" : "max-h-[max(20rem,calc(100dvh-9rem))] xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]"}`} style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="absolute top-0 left-0 max-w-none pixelated" style={box ? { width: box.w * dot, height: box.h * dot } : undefined} />

      <header className="pointer-events-none absolute top-4 left-4 flex flex-col gap-1 font-pixel text-pixel text-shadow-pixel">
        <h2 className="font-pixel-display text-pixel-title text-dl-text">{t.home.title}</h2>
        <p className="flex flex-wrap items-center gap-x-4"><span className="flex items-center gap-2 text-px-soul"><Soul />{save.souls.toLocaleString(locale)}</span>{/* com a gaveta aberta, o letreiro da loja vem para baixo destas linhas */}{!aside && <span className="text-px-gold">{save.best ? t.home.record(save.best) : t.home.noRecord}</span>}</p>
        {!aside && save.best > 0 && view.goal && <p className="max-sm:hidden">{t.goal.mark(t.waves(view.goal.left), String(view.goal.at))}</p>}
      </header>

      {at && <>
        {wide && board && <Place {...place("rank")} x={board.x + board.w / 2} w={board.w} top={board.y} bottom={board.y + board.h} label={t.rank.title} onClick={onRank}><RankList rank={rank} guest={guest} rows={board.rows} /></Place>}
        {at.tree !== null && <Place {...place("tree")} x={at.tree} w={104} top={at.floor - 126} bottom={at.floor + low} label={points ? `${t.tree.title}, ${points}` : t.tree.title} onClick={onTree} />}
        {wide && at.tree !== null && crate && <Place {...place("chest")} x={crate.x + crate.w / 2} w={crate.w + 4} top={at.floor + 9} bottom={at.floor + BASE + 1} label={`${t.chest.title}, ${chestCount}`} onClick={onChest} />}
        <Place {...place("shop")} x={at.shop + 96} w={156} top={at.floor - 136} bottom={at.floor + (at.tree === null ? 0 : 5)} label={`${t.shop.title}, ${t.shop.resets(left)}`} onClick={onShop} />
        <Place {...(wide ? place("team") : { dot })} x={at.team} w={at.tree === null ? 92 : 124} top={at.floor - 58} bottom={at.floor + (wide ? 13 : 18)} label={t.home.team} onClick={onTeam} />
        {wide && <Place {...place("start")} x={startAt(at, size)} w={size.start.w + 4} top={at.floor + BASE - 24} bottom={at.floor + BASE + 1} label={t.home.start} onClick={onStart} />}
      </>}
    </section>
  );
}

export const StartButton = ({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) => <PixelButton gold className={`min-h-14 px-6 whitespace-nowrap ${className}`} onClick={onClick}><Swords />{label}</PixelButton>;
const Swords = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0 fill-px-ink" shapeRendering="crispEdges"><path d="M0 0h2v1h1v1h1v1h1v1h1V3h1V2h1V1h1V0h2v2h-1v1H9v1H8v1H7v1h1v1h1V6h1v2H9v1h1v1h1v1H9v-1H8V9H6V8h1V7H6V6H5v1H4v1h1v1H3v1H2v1H0V9h1V8h1V7H1V6h1v1h1V6h1V5H3V4H2V3H1V2H0z" /></svg>;

/** O que está escrito no placar do fundo: os dez da semana e, embaixo, a posição de quem está olhando. */
function RankList({ rank, guest, rows }: { rank: Ranking | null; guest: boolean; rows: number }) {
  const t = useT(IDLE).rank, locale = useLocale(), me = rank?.me, below = me && me.place > rows ? me : null;
  const line = (place: number, name: string, wave: number, mine: boolean) => (
    <span className={`flex w-full items-center gap-2 px-1.5 ${mine ? "bg-px-soul/20 text-px-soul" : ""}`} style={{ height: RANK_ROW }}>
      <span className="min-w-6 text-right" style={{ color: MEDALS[place - 1] }}>{place.toLocaleString(locale)}</span>
      <span className="min-w-0 flex-1 truncate text-left">{name}</span>
      <span className="text-px-gold">{wave.toLocaleString(locale)}</span>
    </span>
  );
  return (
    <span className="absolute inset-0 flex flex-col px-2 font-pixel text-pixel leading-none text-dl-text">
      <span className="flex shrink-0 items-center justify-center text-px-gold text-shadow-pixel" style={{ height: RANK_HEAD }}>{t.title}</span>
      {Array.from({ length: rows }, (_, i) => { const row = rank?.top[i]; return <Fragment key={i}>{row ? line(i + 1, row.name, row.wave, row.me) : <span className="flex items-center gap-2 px-1.5 text-px-rim" style={{ height: RANK_ROW }}><span className="min-w-6 text-right">{i + 1}</span><span className="h-0.5 flex-1 bg-px-rim/50" /></span>}</Fragment>; })}
      <span className="flex min-h-0 flex-1 items-center justify-center" style={{ maxHeight: RANK_FOOT }}>{below ? line(below.place, below.name, below.wave, true) : rank && <span className="text-px-dim">{guest ? t.board.guest : me ? t.board.at(me.place.toLocaleString(locale)) : t.board.out}</span>}</span>
    </span>
  );
}

/** Um lugar do cenário que abre algo, em pontos do desenho. Quem mostra o nome e acende é a placa desenhada (`onHot`). */
function Place({ dot, x, w, top, bottom, label, onClick, onHot, children }: { dot: number; x: number; w: number; top: number; bottom: number; label: string; onClick: () => void; onHot?: (on: boolean) => void; children?: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} onPointerEnter={() => onHot?.(true)} onPointerLeave={() => onHot?.(false)} onFocus={() => onHot?.(true)} onBlur={() => onHot?.(false)}
      className="group absolute -translate-x-1/2 cursor-pointer focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-zinc-100" style={{ left: x * dot, width: w * dot, top: top * dot, height: (bottom - top) * dot }}>
      {/* o chão acende onde o ponteiro está */}
      <span aria-hidden className={`absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-px-gold/20 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-active:opacity-40 motion-reduce:transition-none ${onHot ? "hidden" : ""}`} />
      {children}
    </button>
  );
}

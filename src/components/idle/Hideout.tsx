import { Fragment, useCallback, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Ranking } from "../../lib/idle/fair";
import type { HeroInfo, View } from "../../lib/idle/game";
import { CHEST_ITEMS, chestAt, chestItems, contractsOf } from "../../lib/idle/goals";
import { MEDALS, RANK_FOOT, RANK_HEAD, RANK_ROW, BASE, CHEST_HALF, STAKE, boardAt, plankAt, chestAtSpot, drawHideout, drawTeam, pointerW, signSizes, spots, startAt, type Deal, type Spot } from "../../lib/idle/hideoutArt";
import { spotLabel } from "../../lib/idle/places";
import type { HeroSkin } from "../../lib/idle/render";
import { dayOf, nextStock } from "../../lib/idle/shop";
import { IDLE, rankSpot } from "../../lib/idle/text";
import { MENU } from "../../lib/idle/menuText";
import { NEWS } from "../../lib/idle/newsText";
import { artOf } from "../../lib/idle/heroes";
import { artSprite, heroSprite } from "../../lib/idle/sprites";
import { POSTS, drawPlates, drawWorkshop, posts, type Post, type PostHeat, type WorkshopView } from "../../lib/idle/workshopArt";
import { Purse } from "./BulkDialog";
import { Arrow } from "./DrawerTab";
import { PixelButton, Soul } from "./pixel";
import { countdown, useNow } from "./useNow";
import { usePixelScene, type SceneBox } from "./usePixelScene";

const SPOTS: Spot[] = ["start", "tree", "shop", "rank", "goals", "chest", "team", "next"];
/** Largura em que o terraço cabe inteiro no desktop, em pontos. Com menos, a macieira sai de cena e leva junto o ranking, os contratos e o baú. */
const SCENE = 362;
/** Quanto dura a caminhada de um cenário para o outro, em segundos. */
const WALK = 1.15;
const wideScreen = () => matchMedia("(min-width: 80rem)");
const useWide = () => useSyncExternalStore((fn) => { const m = wideScreen(); m.addEventListener("change", fn); return () => m.removeEventListener("change", fn); }, () => wideScreen().matches);

/**
 * O Esconderijo: o menu entre uma run e outra, no lugar do palco. São dois cenários, o terraço e a Oficina, e o time anda de um para o outro. A macieira abre as habilidades, o time abre a gaveta de equipamento
 * e o carrinho abre a loja. No desktop os nomes são placas do próprio cenário; no celular os lugares são tocáveis e os botões vêm embaixo.
 */
export function Hideout({ view, skins, heroes, free, full, rank, guest, ready, prizes, onStart, onTree, onTeam, onShop, onChest, onRank, onGoals, onPost }: { view: View; skins: HeroSkin[]; heroes: HeroInfo[]; /** Pontos de habilidade para gastar. */ free: number; /** Contratos e conquistas prontos para receber. */ prizes: number; full: boolean; rank: Ranking | null; guest: boolean; onStart: () => void; onTree: () => void; onTeam: () => void; onShop: () => void; onChest: () => void; onRank: () => void; onGoals: () => void; /** Há peça pronta para forjar. */ ready: boolean; /** Um lugar da Oficina foi aberto. */ onPost: (to: Exclude<Post, "back">) => void }) {
  const t = useT(IDLE), menu = useT(MENU), news = useT(NEWS), locale = useLocale(), now = useNow(), wide = useWide();
  const ref = useRef<HTMLCanvasElement>(null);
  const [hot, setHot] = useState<Spot | Post | null>(null);
  // 0 é o terraço, 1 a Oficina e 2 o fundo dela, que só existe em tela estreita; `pos` persegue `goal` enquanto o time anda
  const [goal, setGoal] = useState(0), [moving, setMoving] = useState(false), pos = useRef(0), clock = useRef(0), room = useRef<HTMLElement>(null);
  const heat = useRef<Record<Spot, number> & { at: number }>({ start: 0, tree: 0, shop: 0, rank: 0, goals: 0, chest: 0, team: 0, next: 0, at: 0 }), glowing = useRef<PostHeat>({ forge: 0, news: 0, beasts: 0, builds: 0, table: 0, mirror: 0, back: 0 });
  const { save } = view, formation = save.formation, sign = t.shop.sign, left = countdown(nextStock(now) - now), points = free > 0 ? t.tree.points(free) : undefined;
  const chest = chestItems(chestAt(save.chest, now)), chestName = t.chest.title, chestCount = `${chest}/${CHEST_ITEMS}`;
  const day = dayOf(now), daily = save.daily?.day === day ? save.daily : undefined, deals = contractsOf(day).map((c, i): Deal => (daily?.paid.includes(i) ? 2 : (daily?.count[i] ?? 0) >= c.goal ? 1 : 0)).join("");
  const goalsName = t.goals.tab, goalsNote = prizes ? t.goals.ready(prizes) : `${deals.replaceAll("0", "").length}/${deals.length}`;
  const names = useMemo(() => ({ forge: menu.forge, news: news.tab, beasts: news.beasts, builds: menu.builds, table: menu.formation, mirror: t.studio.open, back: menu.roof }), [menu, news, t]);
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => {
    // cada lugar acende e apaga aos poucos, em uns 200 ms
    const h = heat.current, by = calm ? 1 : Math.min(1, Math.max(0, time - h.at) * 5);
    h.at = time;
    const fade = (v: number, on: boolean) => (on ? Math.min(1, v + by) : Math.max(0, v - by));
    for (const k of SPOTS) h[k] = fade(h[k], hot === k);
    for (const k of POSTS) glowing.current[k] = fade(glowing.current[k], hot === k);
    const step = goal - pos.current, gone = Math.max(0, Math.min(0.25, time - clock.current)) / WALK;
    clock.current = time;
    pos.current = calm || Math.abs(step) <= gone ? goal : pos.current + Math.sign(step) * gone;
    const p = pos.current, way = Math.sign(goal - p), ease = p < 1 ? p * p * (3 - 2 * p) : p, full = box.w;
    const crew = { skins, formation, roles: heroes, calm }, inside = Math.max(0, ease - 1), hero = skins[0], art = artOf(hero.hero);
    const work: WorkshopView = { calm, cover: 0, stop: inside, heat: glowing.current, names, ready, arrow: wide && !way, face: art && hero.hero ? artSprite(hero.hero, "idle", Math.floor((calm ? 0 : time) * 4) % 4, hero.wear) : heroSprite(hero.look, "idle", 0) };
    if (p < 1) {
      g.save(); g.translate(-Math.round(ease * full), 0);
      drawHideout(g, full, box.h, time, { ...crew, sign, cover: 0, team: !p, signs: wide ? { next: way ? undefined : menu.workshop, start: t.home.start, tree: t.tree.title, points, board: [t.shop.board, left], chest: { items: chest, label: [chestName, chestCount] }, goals: { label: [goalsName, goalsNote], deals: [...deals].map((d) => Number(d) as Deal) }, heat: h, dot: box.dot } : undefined });
      g.restore();
    }
    if (p > 0) {
      const away = Math.round((1 - Math.min(1, ease)) * full), s = posts(full, box.h), at = [spots(full, box.h).team, Math.min(s.team, full - 48), s.team - s.pan], from = Math.min(1, Math.floor(p)), k = ease - from;
      g.save(); g.translate(away, 0); drawWorkshop(g, full, box.h, time, work); g.restore();
      drawTeam(g, Math.round(at[from] + (at[from + 1] - at[from]) * k), s.floor, time, crew, h.team, way);
      g.save(); g.translate(away, 0); drawPlates(g, full, box.h, time, work); g.restore();
    }
    if (!way) setMoving(false);
  }, [skins, formation, heroes, sign, wide, t, points, left, hot, chest, chestName, chestCount, goalsName, goalsNote, deals, goal, menu, names, ready]);
  const { box } = usePixelScene(ref, 225, wide ? SCENE : 212, draw);
  const at = box && spots(box.w, box.h), dot = box?.dot ?? 1, size = signSizes({ start: t.home.start, tree: t.tree.title, points, next: menu.workshop }), crate = at && box && chestAtSpot(at, size, box.w), low = wide ? STAKE + 1 : 0, board = at && boardAt(at, dot), plank = board && plankAt(board);
  const shop = box && posts(box.w, box.h), last = shop?.pan ? 2 : 1, stop = Math.min(goal, last), pan = shop && stop === 2 ? shop.pan : 0;
  const go = (by: 1 | -1) => { setHot(null); setMoving(true); setGoal(Math.max(0, Math.min(last, stop + by))); room.current?.focus({ preventScroll: true }); };
  const place = (key: Spot | Post) => ({ dot, onHot: (on: boolean) => setHot((h) => (on ? key : h === key ? null : h)) });
  return (
    <section ref={room} tabIndex={-1} data-stage aria-label={goal ? menu.workshop : t.home.title} className={`pixel-panel relative aspect-225/253 w-full overflow-hidden sm:aspect-320/253 xl:aspect-auto xl:max-h-none ${full ? "max-h-[calc(100dvh-6.5rem)] xl:h-[calc(100dvh-1rem)]" : "max-h-[max(20rem,calc(100dvh-9rem))] xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]"}`} style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="absolute top-0 left-0 max-w-none pixelated" style={box ? { width: box.w * dot, height: box.h * dot } : undefined} />

      <header className="pointer-events-none absolute top-4 left-4 flex flex-col gap-1 font-pixel text-pixel text-shadow-pixel">
        <h2 className="font-pixel-display text-pixel-title text-dl-text">{goal ? menu.workshop : t.home.title}</h2>
        {goal ? <div><Purse view={view} /></div> : <>
          <p className="flex flex-wrap items-center gap-x-4"><span className="flex items-center gap-2 text-px-soul"><Soul />{save.souls.toLocaleString(locale)}</span><span className="text-px-gold">{save.far ? t.home.record(spotLabel(save.far)) : t.home.noRecord}</span></p>
          {!!save.far && view.goal && <p className="max-sm:hidden">{view.goal.left ? t.goal[view.goal.kind](t.waves(view.goal.left)) : t.goal.here}</p>}
        </>}
      </header>

      {at && !moving && !goal && <>
        {wide && board && <Place {...place("rank")} x={board.x + board.w / 2} w={board.w} top={board.y} bottom={board.y + board.h} label={t.rank.title} onClick={onRank}><RankList rank={rank} guest={guest} rows={board.rows} /></Place>}
        {wide && plank && <Place {...place("goals")} x={plank.x + plank.w / 2} w={plank.w} top={plank.y} bottom={plank.y + plank.h} label={`${t.goals.title}, ${goalsNote}`} onClick={onGoals} />}
        {at.tree !== null && <Place {...place("tree")} x={at.tree} w={104} top={at.floor - 126} bottom={at.floor + low} label={points ? `${t.tree.title}, ${points}` : t.tree.title} onClick={onTree} />}
        {wide && at.tree !== null && crate && <Place {...place("chest")} x={crate} w={CHEST_HALF * 2} top={at.floor + 7} bottom={at.floor + BASE + 1} label={`${t.chest.title}, ${chestCount}`} onClick={onChest} />}
        <Place {...place("shop")} x={at.shop + 96} w={156} top={at.floor - 136} bottom={at.floor + (at.tree === null ? 0 : 5)} label={`${t.shop.title}, ${t.shop.resets(left)}`} onClick={onShop} />
        <Place {...(wide ? place("team") : { dot })} x={at.team} w={at.tree === null ? 84 : 104} top={at.floor - 58} bottom={at.floor + (wide ? 13 : 18)} label={t.home.team} onClick={onTeam} />
        {wide && <Place {...place("start")} x={startAt(at, size)} w={size.start.w + 4} top={at.floor + BASE - 24} bottom={at.floor + BASE + 1} label={t.home.start} onClick={onStart} />}
        {wide && <Place {...place("next")} x={box.w - 4 - pointerW(menu.workshop) / 2} w={pointerW(menu.workshop) + 4} top={at.floor + BASE - 24} bottom={at.floor + BASE + 1} label={menu.toWorkshop} onClick={() => go(1)} />}
      </>}
      {shop && !moving && goal > 0 && <>
        {/* antes dos outros lugares: onde o time encosta num deles, quem abre é o lugar */}
        <Place {...(wide ? place("team") : { dot })} x={stop === 2 ? shop.team - pan : Math.min(shop.team, box.w - 48)} w={92} top={shop.floor - 58} bottom={shop.floor + BASE - 2} label={t.home.team} onClick={onTeam} />
        {([["beasts", shop.news, 66, -130, -64], ["builds", shop.table, 62, -122, -57], ["forge", shop.forge, 92, -76, 18], ["news", shop.news, 72, -58, BASE + 1], ["table", shop.table, 68, -44, BASE + 1], ["mirror", shop.mirror, 46, -70, BASE + 1]] as const).map(([key, x, w, top, bottom]) => x - pan > 8 && x - pan < box.w - 8 && (
          <Place key={key} {...place(key)} x={x - pan} w={w} top={shop.floor + top} bottom={shop.floor + bottom} label={names[key]} onClick={() => onPost(key)} />
        ))}
        {wide && <Place {...place("back")} x={4 + pointerW(names.back) / 2} w={pointerW(names.back) + 4} top={shop.floor + BASE - 24} bottom={shop.floor + BASE + 1} label={menu.toHideout} onClick={() => go(-1)} />}
      </>}
      {box && !moving && (!wide || last === 2) && <>
        {goal > 0 && <PixelButton className="absolute top-1/3 left-3 w-11 px-0!" label={stop === 2 ? menu.backwards : menu.toHideout} onClick={() => go(-1)}><Arrow left /></PixelButton>}
        {stop < last && <PixelButton className="absolute top-1/3 right-3 w-11 px-0!" label={goal ? menu.along : menu.toWorkshop} onClick={() => go(1)}><Arrow /></PixelButton>}
      </>}
    </section>
  );
}

export const StartButton = ({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) => <PixelButton gold className={`min-h-14 px-6 whitespace-nowrap ${className}`} onClick={onClick}><Swords />{label}</PixelButton>;
const Swords = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0 fill-px-ink" shapeRendering="crispEdges"><path d="M0 0h2v1h1v1h1v1h1v1h1V3h1V2h1V1h1V0h2v2h-1v1H9v1H8v1H7v1h1v1h1V6h1v2H9v1h1v1h1v1H9v-1H8V9H6V8h1V7H6V6H5v1H4v1h1v1H3v1H2v1H0V9h1V8h1V7H1V6h1v1h1V6h1V5H3V4H2V3H1V2H0z" /></svg>;

/** O que está escrito no placar do fundo: os dez da semana e, embaixo, a posição de quem está olhando. */
function RankList({ rank, guest, rows }: { rank: Ranking | null; guest: boolean; rows: number }) {
  const idle = useT(IDLE), t = idle.rank, locale = useLocale(), me = rank?.me, below = me && me.place > rows ? me : null;
  const line = (place: number, name: string, wave: number, mine: boolean) => (
    <span className={`flex w-full items-center gap-2 px-1.5 ${mine ? "bg-px-soul/20 text-px-soul" : ""}`} style={{ height: RANK_ROW }}>
      <span className="min-w-6 text-right" style={{ color: MEDALS[place - 1] }}>{place.toLocaleString(locale)}</span>
      <span className="min-w-0 flex-1 truncate text-left">{name}</span>
      <span className="text-px-gold">{rankSpot(idle, wave, true)}</span>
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

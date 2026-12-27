import { useCallback, useRef } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { HeroInfo, View } from "../../lib/idle/game";
import { drawHideout, spots } from "../../lib/idle/hideoutArt";
import type { HeroSkin } from "../../lib/idle/render";
import { nextStock } from "../../lib/idle/shop";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, Soul, pixelBtn } from "./pixel";
import { countdown, useNow } from "./useNow";
import { usePixelScene, type SceneBox } from "./usePixelScene";

/** Largura das abas da direita e da gaveta aberta, que cobrem o cenário no desktop. */
const TABS = 128, DRAWER = 624;
const coverOf = (box: SceneBox, aside: boolean) => (matchMedia("(min-width: 80rem)").matches ? Math.round((aside ? DRAWER : TABS) / box.dot) : 0);

/**
 * O Esconderijo: o menu entre uma run e outra, no lugar do palco. A macieira abre as habilidades, o time abre a gaveta de equipamento
 * e o carrinho abre a loja. No celular os mesmos lugares são tocáveis, e os botões vêm embaixo.
 */
export function Hideout({ view, skins, names, heroes, free, aside, full, onStart, onTree, onTeam, onShop }: { view: View; skins: HeroSkin[]; names: string[]; heroes: HeroInfo[]; /** Pontos de habilidade para gastar. */ free: number; aside: boolean; full: boolean; onStart: () => void; onTree: () => void; onTeam: () => void; onShop: () => void }) {
  const t = useT(IDLE), locale = useLocale(), now = useNow();
  const ref = useRef<HTMLCanvasElement>(null);
  const { save } = view, formation = save.formation, sign = t.shop.sign;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawHideout(g, box.w, box.h, time, { skins, names, formation, roles: heroes, sign, calm, cover: coverOf(box, aside) }), [skins, names, formation, heroes, sign, aside]);
  const { box } = usePixelScene(ref, 225, 212, draw);
  const at = box && spots(box.w, box.h, coverOf(box, aside)), dot = box?.dot ?? 1;
  return (
    <section aria-label={t.home.title} className={`pixel-panel relative aspect-225/253 w-full overflow-hidden sm:aspect-320/253 xl:aspect-auto ${full ? "xl:h-[calc(100dvh-1rem)]" : "xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]"}`} style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="absolute top-0 left-0 max-w-none pixelated" style={box ? { width: box.w * dot, height: box.h * dot } : undefined} />

      <header className="pointer-events-none absolute top-4 left-4 flex flex-col gap-1 font-pixel text-pixel text-shadow-pixel">
        <h2 className="font-pixel-display text-pixel-title text-dl-text">{t.home.title}</h2>
        <p className="flex items-center gap-2 text-px-soul"><Soul />{save.souls.toLocaleString(locale)}</p>
        <p className="text-px-gold">{save.best ? t.home.record(save.best) : t.home.noRecord}</p>
      </header>

      {at && <>
        {at.tree !== null && <Spot x={at.tree * dot} w={104 * dot} floor={at.floor * dot} tall={126 * dot} label={t.tree.title} plate={!aside} gold={free > 0} note={free > 0 ? t.tree.points(free) : undefined} onClick={onTree} />}
        <Spot x={(at.shop + 96) * dot} w={156 * dot} floor={at.floor * dot} tall={136 * dot} label={t.shop.title} plate={!aside} note={countdown(nextStock(now) - now)} onClick={onShop} />
        <Spot x={at.team * dot} w={(at.tree === null ? 92 : 124) * dot} floor={(at.floor + 16) * dot} tall={74 * dot} label={t.home.team} onClick={onTeam} />
        <div className="absolute bottom-5 -translate-x-1/2 max-xl:hidden" style={{ left: at.team * dot }}><StartButton onClick={onStart} label={t.home.start} /></div>
      </>}
    </section>
  );
}

export const StartButton = ({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) => <PixelButton gold className={`min-h-14 px-6 whitespace-nowrap ${className}`} onClick={onClick}><Swords />{label}</PixelButton>;
const Swords = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0 fill-px-ink" shapeRendering="crispEdges"><path d="M0 0h2v1h1v1h1v1h1v1h1V3h1V2h1V1h1V0h2v2h-1v1H9v1H8v1H7v1h1v1h1V6h1v2H9v1h1v1h1v1H9v-1H8V9H6V8h1V7H6V6H5v1H4v1h1v1H3v1H2v1H0V9h1V8h1V7H1V6h1v1h1V6h1V5H3V4H2V3H1V2H0z" /></svg>;

/** Um lugar do cenário que abre algo. A placa com o nome só existe no desktop; no celular o botão de baixo já diz. */
function Spot({ x, w, floor, tall, label, plate, note, gold, onClick }: { x: number; w: number; floor: number; tall: number; label: string; plate?: boolean; note?: string; gold?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="group absolute flex -translate-x-1/2 cursor-pointer flex-col items-center justify-end focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-zinc-100" style={{ left: x, width: w, top: floor - tall, height: tall }}>
      {/* o chão acende onde o ponteiro está */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-px-gold/25 to-transparent opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none" />
      {plate && <span aria-hidden className={`absolute top-full mt-2 whitespace-nowrap ${pixelBtn} ${gold ? "pixel-btn-gold text-px-ink" : "text-dl-text"} group-hover:brightness-125 group-active:brightness-90 max-xl:hidden`}>{label}{note && <span className={gold ? "" : "text-px-dim"}>{note}</span>}</span>}
    </button>
  );
}

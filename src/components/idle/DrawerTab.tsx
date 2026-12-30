import { useCallback, type ReactNode } from "react";
import { drawChains, drawSign, type SignKind } from "../../lib/idle/furnitureArt";
import { GRAIN, Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";

const small = (g: CanvasRenderingContext2D, box: SceneBox) => drawSign(g, box.w, box.h, false);

/** Placa que abre uma tela: a janelinha tem o material dela, com o nome embaixo. Aberta, a moldura fica de latão. */
export function DrawerTab({ label, kind, open, onClick, badge, children }: { label: string; kind: SignKind; open: boolean; onClick: () => void; /** Número no canto: algo esperando a pessoa. */ badge?: number; children: ReactNode }) {
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox) => drawSign(g, box.w, box.h, open, kind), [open, kind]);
  return (
    <button type="button" aria-expanded={open} onClick={onClick}
      className={`group relative isolate flex w-30 cursor-pointer flex-col items-center gap-1 px-2 pt-2 pb-1.5 font-pixel text-pixel leading-none! transition-[filter] text-shadow-pixel hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${open ? "text-px-gold" : "text-dl-text"}`}>
      <Texture still draw={draw} />
      <span className="flex h-8 items-center transition-[translate,filter] duration-200 group-hover:-translate-y-0.5 group-hover:drop-shadow-[0_0_7px_var(--color-px-gold)] motion-reduce:transition-none">{children}</span>
      {label}
      {!!badge && <span aria-hidden className="absolute -top-2 -left-2 min-w-7 bg-px-gold px-1 text-center text-px-ink text-shadow-none">{badge}</span>}
    </button>
  );
}

/** Coluna de placas penduradas em corrente. `pair` diz se a última linha tem uma placa pequena de cada lado. */
export function SignPost({ pair, className = "", children }: { pair: boolean; className?: string; children: ReactNode }) {
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox) => drawChains(g, box.w, box.h, pair ? box.h : box.h - Math.round(44 / GRAIN)), [pair]);
  return (
    <div className={`relative isolate flex-col gap-1.5 [@media(max-height:49rem)]:gap-0.5 ${className}`}>
      <span className="absolute inset-x-0 -top-4 bottom-4 -z-10"><Texture still draw={draw} /></span>
      {children}
    </div>
  );
}

/** Placa pequena só com ícone, embaixo das outras. O nome aparece no balão e para o leitor de tela. */
export const IconTab = ({ label, onClick, disabled, expanded, tight, children }: { /** Menor, para três lado a lado na coluna do desktop. */ tight?: boolean; label: string; onClick: () => void; disabled?: boolean; /** Só para quem abre e fecha algo. */ expanded?: boolean; children: ReactNode }) => (
  <button type="button" aria-label={label} title={label} aria-expanded={expanded} disabled={disabled} onClick={onClick}
    className={`relative isolate flex ${tight ? "size-9" : "size-11"} shrink-0 cursor-pointer items-center justify-center transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 disabled:cursor-not-allowed disabled:brightness-60`}>
    <Texture still draw={small} />
    {children}
  </button>
);
export const Gear = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0 fill-dl-text`} shapeRendering="crispEdges"><path fillRule="evenodd" d="M4 0h3v1h1v1h1V1h1v1h0v1H9v1h1v0h1v3h-1v1H9v1h1v1H9v0H8V9H7v2H4V9H3v1H2V9H1V8h1V7H0V4h2V3H1V2h1V1h1v1h1zM4 4v3h3V4z" /></svg>;
export const Flag = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges"><path className="fill-dl-text" d="M1 0h2v11H1z" /><path className="fill-px-apple" d="M3 1h3v1h4v1H9v2h1v1H6V5H3z" /></svg>;
/** Folha com os números do herói. */
export const SheetIcon = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0" shapeRendering="crispEdges"><path className="fill-px-paper" d="M1 0h9v11H1z" /><path className="fill-px-apple" d="M2 1h3v3H2z" /><path className="fill-px-paper-dim" d="M6 1h3v1H6zM6 3h2v1H6zM2 5h7v1H2zM2 7h5v1H2zM2 9h6v1H2z" /></svg>;
/** Jornal dobrado. */
export const News = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges"><path className="fill-px-paper-dim" d="M8 3h3v7h-1v1H8z" /><path className="fill-px-paper" d="M0 0h9v11H1v-1H0z" /><path className="fill-px-ink" d="M1 1h7v2H1zM5 4h3v1H5zM5 6h3v1H5zM1 9h7v1H1z" /><path className="fill-px-apple" d="M1 4h3v4H1z" /></svg>;
/** Prancheta com um caminho marcado: as builds. */
export const Board = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges"><path className="fill-[#b98046]" d="M1 1h9v10H1z" /><path className="fill-px-paper" d="M2 3h7v7H2z" /><path className="fill-px-gold" d="M4 0h3v2H4z" /><path className="fill-[#3f8f62]" d="M3 4h1v1H3zM3 6h1v1H3zM3 8h1v1H3z" /><path className="fill-px-paper-dim" d="M5 4h3v1H5zM5 6h2v1H5zM5 8h3v1H5z" /></svg>;
/** Seta do menu: para a direita recolhe, para a esquerda abre. */
export const Arrow = ({ left }: { left?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`size-5.5 shrink-0 fill-dl-text ${left ? "-scale-x-100" : ""}`} shapeRendering="crispEdges"><path d="M3 0h2v1h1v1h1v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-2v-2h1v-1h1v-1h1v-3h-1v-1h-1v-1h-1z" /></svg>;

/** Janelinha: um quadro menor no canto do outro. */
export const MiniIcon = () => <svg viewBox="0 0 11 11" aria-hidden className="size-8.25 shrink-0" shapeRendering="crispEdges"><path className="fill-dl-text" fillRule="evenodd" d="M0 1h11v4H9V3H2v5h2v2H0z" /><path className="fill-px-gold" d="M5 6h6v4H5z" /></svg>;
/** Som ligado ou cortado. */
export const Speaker = ({ on }: { on: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0 fill-dl-text" shapeRendering="crispEdges"><path d="M0 4h2V3h1V2h1V1h1v9H4V9H3V8H2V7H0z" />{on ? <path d="M7 4h1v3H7zM9 2h1v7H9z" /> : <path className="fill-px-apple-light" d="M6 3h1v1h1v1h1V4h1V3h1v1h-1v1H9v1h1v1h1v1h-1V7H9V6H8v1H7v1H6V7h1V6h1V5H7V4H6z" />}</svg>;
/** Galho com a maçã: a árvore de habilidades. `big` é o tamanho das abas. */
export const Branch = ({ big }: { big?: boolean }) => (
  <svg viewBox="0 0 12 12" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M4 0h4v1h2v1h1v1h1v4h-1v1h-2v1H8v2h1v1H3v-1h1V9H3V8H1V7H0V3h1V2h1V1h2z" />
    <path className="fill-[#3f8f62]" d="M4 1h4v1h2v1h1v3h-1v1H8V6H4v1H2V6H1V3h1V2h2z" /><path className="fill-[#8fe8a8]" d="M4 2h2v1H4zM2 4h1v1H2zM8 3h1v1H8z" />
    <path className="fill-[#94664c]" d="M5 6h2v5H5z" /><path className="fill-px-apple" d="M6 3h2v2H6zM3 5h1v1H3zM9 5h1v1H9z" />
  </svg>
);

/** Bigorna com o martelo: a forja. */
export const Anvil = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-9 shrink-0" shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M6 0h5v4H9v1h3v3h-2v1H8v1h2v2H2v-2h2V9H3V8H1V7H0V5h7V4H6z" /><path className="fill-[#c4ced6]" d="M7 1h3v2H7zM1 6h10v1H1z" /><path className="fill-[#7c8894]" d="M3 7h7v1H3zM5 8h2v2H5zM3 10h6v1H3z" /><path className="fill-[#b98046]" d="M8 3h1v2H8z" /><path className="fill-[#ffb84a]" d="M3 4h1v1H3zM4 2h1v1H4zM2 2h1v1H2z" />
  </svg>
);

/** Mapa dobrado com o caminho e o alfinete: a jornada. */
export const MapIcon = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-9 shrink-0" shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M0 1h4v1h4V1h4v10H8v1H4v-1H0z" /><path className="fill-px-paper" d="M1 2h3v8H1zM8 2h3v8H8z" /><path className="fill-px-paper-dim" d="M4 3h4v8H4z" /><path className="fill-[#5f9a78]" d="M1 2h2v2H1zM9 7h2v3H9z" /><path className="fill-px-apple-dark" d="M2 8h1v1H2zM4 8h1v1H4zM5 6h1v1H5zM7 6h1v1H7z" /><path className="fill-px-apple" d="M8 2h3v3h-1v1H9V5H8z" /><path className="fill-px-gold" d="M9 3h1v1H9z" />
  </svg>
);

/** Papel com selo: os contratos do dia. */
export const Scroll = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-9 shrink-0" shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M1 0h10v3h-1v6h1v3H1V9h1V3H1z" /><path className="fill-px-paper" d="M2 1h8v1H9v8h1v1H2v-1h1V2H2z" /><path className="fill-[#a8834f]" d="M2 2h1v1H2zM9 2h1v1H9zM2 9h1v1H2zM9 9h1v1H9z" />
    <path className="fill-px-paper-dim" d="M4 3h4v1H4zM4 5h3v1H4z" /><path className="fill-px-apple" d="M6 7h2v2H6z" /><path className="fill-px-apple-light" d="M6 7h1v1H6z" />
  </svg>
);
/** Barra de medalhas: o ranking. */
export const Podium = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges"><path className="fill-px-gold" d="M4 2h3v9H4z" /><path className="fill-dl-text" d="M0 5h3v6H0z" /><path className="fill-[#d99a6c]" d="M8 7h3v4H8z" /></svg>;
/** Baú pequeno. */
export const ChestIcon = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`shrink-0 ${big ? "size-11" : "size-5.5"}`} shapeRendering="crispEdges"><path className="fill-[#b87a48]" d="M1 2h9v3H1zM0 6h11v4H0z" /><path className="fill-px-gold" d="M0 5h11v1H0zM5 5h1v3H5zM0 6h1v4H0zM10 6h1v4h-1z" /></svg>;

/** Carrinho do Mercador: toldo azul, balcão e rodas. */
export const Cart = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-9 shrink-0" shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M1 0h10v1h1v4h-1v5h-1v2H7v-1H5v1H2v-2H1V5H0V1h1z" /><path className="fill-[#7a2f22]" d="M2 1h8v1H2z" /><path className="fill-px-gold" d="M3 1h1v1H3zM5 1h2v1H5zM8 1h1v1H8z" />
    <path className="fill-[#4a78c8]" d="M1 3h10v1H1z" /><path className="fill-[#ffb347]" d="M2 5h8v2H2z" /><path className="fill-[#b04a5e]" d="M5 5h2v1H5z" /><path className="fill-[#b98046]" d="M2 7h8v1H2z" /><path className="fill-[#8a5a30]" d="M2 8h8v2H2z" /><path className="fill-px-dim" d="M3 10h1v1H3zM8 10h1v1H8z" />
  </svg>
);

const PACK = [
  "....kkkk....",
  "...kbkkbk...",
  "..kkkkkkkk..",
  ".kbbbbbbbbk.",
  ".kblllllbdk.",
  "kkbbbbbbbdkk",
  "kdkkkggkkkdk",
  "kdkbbgybbkdk",
  "kdkbbbbbdkdk",
  "kkkbbbbbdkkk",
  "..kddddddk..",
  "...kkkkkk...",
];
const PAINT: Record<string, string> = { k: "fill-px-ink", b: "fill-[#b87a48]", l: "fill-[#ecbb82]", d: "fill-[#8a5632]", g: "fill-px-gold", y: "fill-px-gold-dark" };
export const Backpack = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-9" shapeRendering="crispEdges">
    {PACK.map((row, y) => [...row].map((c, x) => PAINT[c] && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={PAINT[c]} />))}
  </svg>
);

/** Retrato emoldurado: o perfil da pessoa. */
export const Portrait = ({ big }: { big?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`${big ? "size-9" : "size-5.5"} shrink-0`} shapeRendering="crispEdges"><path className="fill-px-gold" fillRule="evenodd" d="M0 0h11v11H0zM2 2v7h7V2z" /><path className="fill-dl-text" d="M4 3h3v3H4zM3 7h5v2H3z" /></svg>;
/** Três livros na estante: o resto do jogo. */
export const Shelf = () => <svg viewBox="0 0 11 11" aria-hidden className="size-8.25 shrink-0" shapeRendering="crispEdges"><path className="fill-px-apple" d="M1 2h3v7H1z" /><path className="fill-px-paper" d="M4 1h2v8H4z" /><path className="fill-px-gold" d="M7 3h2v6H7z" /><path className="fill-[#b87a48]" d="M0 9h11v2H0z" /><path className="fill-px-ink" d="M1 4h3v1H1zM4 3h2v1H4zM7 5h2v1H7z" /></svg>;

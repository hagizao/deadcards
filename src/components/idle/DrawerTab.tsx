import type { ReactNode } from "react";

/** Aba da gaveta: um ícone grande com o nome embaixo, na mesma moldura dos painéis. Aberta, fica dourada. */
export function DrawerTab({ label, open, onClick, children }: { label: string; open: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-expanded={open} onClick={onClick} style={{ "--px-frame": open ? "var(--color-px-gold)" : undefined } as React.CSSProperties}
      className={`group pixel-panel flex w-26 cursor-pointer flex-col items-center px-2 pt-1.5 font-pixel text-pixel transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-zinc-100 active:brightness-90 ${open ? "text-px-gold" : "text-dl-text"}`}>
      <span className="flex h-11 items-center transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none">{children}</span>
      {label}
    </button>
  );
}

/** Botão pequeno só com ícone, embaixo das abas. O nome aparece no balão e para o leitor de tela. */
export const IconTab = ({ label, onClick, disabled, expanded, children }: { label: string; onClick: () => void; disabled?: boolean; /** Só para quem abre e fecha algo. */ expanded?: boolean; children: ReactNode }) => (
  <button type="button" aria-label={label} title={label} aria-expanded={expanded} disabled={disabled} onClick={onClick}
    className="pixel-panel flex size-11 cursor-pointer items-center justify-center transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-zinc-100 active:brightness-90 disabled:cursor-not-allowed disabled:brightness-60">
    {children}
  </button>
);
export const Gear = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0 fill-dl-text" shapeRendering="crispEdges"><path fillRule="evenodd" d="M4 0h3v1h1v1h1V1h1v1h0v1H9v1h1v0h1v3h-1v1H9v1h1v1H9v0H8V9H7v2H4V9H3v1H2V9H1V8h1V7H0V4h2V3H1V2h1V1h1v1h1zM4 4v3h3V4z" /></svg>;
export const Flag = () => <svg viewBox="0 0 11 11" aria-hidden className="size-5.5 shrink-0" shapeRendering="crispEdges"><path className="fill-dl-text" d="M1 0h2v11H1z" /><path className="fill-px-apple" d="M3 1h3v1h4v1H9v2h1v1H6V5H3z" /></svg>;
/** Seta do menu: para a direita recolhe, para a esquerda abre. */
export const Arrow = ({ left }: { left?: boolean }) => <svg viewBox="0 0 11 11" aria-hidden className={`size-5.5 shrink-0 fill-dl-text ${left ? "-scale-x-100" : ""}`} shapeRendering="crispEdges"><path d="M3 0h2v1h1v1h1v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-2v-2h1v-1h1v-1h1v-3h-1v-1h-1v-1h-1z" /></svg>;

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

import type { ReactNode } from "react";

/** Aba da gaveta: um ícone grande com o nome embaixo, na mesma moldura dos painéis. Aberta, fica dourada. */
export function DrawerTab({ label, open, onClick, children }: { label: string; open: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-expanded={open} onClick={onClick} style={{ "--px-frame": open ? "var(--color-px-gold)" : undefined } as React.CSSProperties}
      className={`group pixel-panel flex w-26 cursor-pointer flex-col items-center gap-1 px-2 pt-2.5 pb-1 font-pixel text-pixel transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-zinc-100 active:brightness-90 ${open ? "text-px-gold" : "text-dl-text"}`}>
      <span className="flex h-9 items-center transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none">{children}</span>
      {label}
    </button>
  );
}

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

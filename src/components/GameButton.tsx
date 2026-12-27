import { PixelApple } from "./PixelApple";

/** Prédios do botão: x, largura e altura, em pontos de 2 px. */
const BLOCKS = [[0, 8, 5], [8, 6, 8], [14, 10, 4], [24, 7, 6], [31, 11, 4], [42, 8, 6], [50, 9, 4], [59, 8, 5], [67, 6, 8], [73, 6, 13], [79, 6, 8], [85, 9, 11]];
const STARS = [[5, 3], [24, 2], [41, 3], [58, 2], [72, 5]];
const MOON = [[82, 3, 4, 1], [81, 4, 6, 4], [82, 8, 4, 1]];

/** Entrada do jogo no menu: uma miniatura da janela dele, com a cidade de noite e o mesmo filete dourado. */
export function GameButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button type="button" data-nav="idle" onClick={onClick} aria-current={active ? "page" : undefined} style={{ "--px-frame": active ? "var(--color-dl-text)" : "var(--color-px-gold)" } as React.CSSProperties}
      className="group pixel-panel mr-4 flex h-11 shrink-0 cursor-pointer items-center gap-2.5 pr-11 pl-3 font-pixel text-pixel whitespace-nowrap transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-8 focus-visible:outline-zinc-100 active:brightness-90">
      <svg viewBox="0 0 94 22" preserveAspectRatio="xMaxYMax slice" aria-hidden className="absolute inset-0 size-full" shapeRendering="crispEdges">
        <path className="fill-px-panel" d="M0 0h94v22H0z" />
        <path className="fill-px-face" d="M0 14h94v8H0z" />
        {Array.from({ length: 47 }, (_, i) => <path key={i} className="fill-px-face" d={`M${i * 2} 12h1v1h-1zM${i * 2 + 1} 13h1v1h-1z`} />)}
        {STARS.map(([x, y]) => <path key={x} className="fill-dl-text" d={`M${x} ${y}h1v1h-1z`} />)}
        {MOON.map(([x, y, w, h]) => <rect key={y} x={x} y={y} width={w} height={h} className="fill-px-gold" />)}
        {BLOCKS.map(([x, w, h], n) => (
          <g key={x}>
            <rect x={x} y={22 - h} width={w} height={h} className="fill-px-ink" />
            {Array.from({ length: Math.floor((h - 2) / 3) * 2 }, (_, i) => (i * 5 + n * 3) % 7 < 3 && <rect key={i} x={x + 2 + (i % 2) * 3} y={24 - h + Math.floor(i / 2) * 3} width="1" height="1" className="fill-px-gold-dark" />)}
          </g>
        ))}
      </svg>
      <PixelApple className="relative size-6.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
      <span className="relative text-dl-text text-shadow-pixel">{label}</span>
    </button>
  );
}

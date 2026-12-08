import type { CSSProperties } from "react";
import { STAMP_INK, resolveFinish, type PackFinish } from "../lib/packFinish";

const WIDTH = { road: "w-full", xs: "w-24", sm: "w-36", md: "w-56", lg: "w-80" } as const;

/**
 * Pack fechado: a mesma maleta da abertura vista de frente, com a etiqueta de papel e o nome do pack.
 * Tudo é medido em `cqw` (largura da maleta), então o desenho escala junto com o tamanho.
 * A arte enviada no Editor, se houver, vira o fundo da etiqueta; `finish` muda material, cores e carimbo.
 * `alive`: de tempos em tempos a maleta chacoalha e vaza luz pela fresta, como se algo quisesse sair;
 * `delay` (s) desencontra várias maletas lado a lado. Em `road` (a trilha do resgate) a largura vem de quem a contém, e a etiqueta leva só o nome, maior, sem marca nem carimbo.
 */
export function PackArt({ name, art, finish, size = "md", alive = false, delay = 0 }: { name: string; art?: string; finish?: PackFinish; size?: keyof typeof WIDTH; alive?: boolean; delay?: number }) {
  const f = resolveFinish(finish);
  const tiny = size === "road";
  const vars = {
    "--pack-body": f.body,
    "--pack-metal": f.metal,
    "--pack-paper": f.paper,
    "--pack-ink": STAMP_INK,
    "--pack-handle": `color-mix(in oklab, ${f.body}, white 8%)`,
    ...(alive ? { animationDelay: `${-delay}s` } : {}),
  } as CSSProperties;
  return (
    <div className={`@container relative aspect-3/2 ${WIDTH[size]} max-w-full ${tiny ? "drop-shadow-[0_6px_10px_rgb(0_0_0/0.55)]" : "drop-shadow-[0_18px_30px_rgb(0_0_0/0.6)]"} ${alive ? "pack-alive" : ""}`} style={vars}>
      {/* alça */}
      <span aria-hidden="true" className="absolute top-0 left-1/2 h-[17%] w-[30%] -translate-x-1/2 rounded-t-[40cqw] border-[2.6cqw] border-b-0 border-(--pack-handle) shadow-[inset_0_0.6cqw_0_rgb(255_239_215/0.12)]" />
      {/* corpo */}
      <div data-grain={f.look.grain} className="pack-case absolute inset-x-0 top-[13%] bottom-0 overflow-hidden rounded-[5cqw]">
        {/* frisos da tampa e da base */}
        <span aria-hidden="true" className="absolute inset-x-[6%] top-[9%] h-[3%] rounded-full bg-black/45 shadow-[0_0.4cqw_0_rgb(255_239_215/0.06)]" />
        <span aria-hidden="true" className="absolute inset-x-[6%] top-[66%] h-[3%] rounded-full bg-black/45 shadow-[0_0.4cqw_0_rgb(255_239_215/0.06)]" />
        {/* cantos de metal */}
        <span aria-hidden="true" className="absolute top-0 left-0 size-[8cqw] rounded-br-[2cqw] pack-latch" />
        <span aria-hidden="true" className="absolute top-0 right-0 size-[8cqw] rounded-bl-[2cqw] pack-latch" />
        <span aria-hidden="true" className="absolute bottom-0 left-0 size-[8cqw] rounded-tr-[2cqw] pack-latch" />
        <span aria-hidden="true" className="absolute right-0 bottom-0 size-[8cqw] rounded-tl-[2cqw] pack-latch" />
        {/* etiqueta */}
        <span className="absolute inset-x-[15%] top-[17%] flex h-[36%] flex-col items-center justify-center gap-[1cqw] overflow-hidden rounded-[0.8cqw] px-[3cqw] text-center pack-label">
          {art && <img src={art} alt="" draggable={false} className="absolute inset-0 size-full object-cover opacity-60" />}
          {!tiny && <span className="relative font-display text-[2.6cqw] font-extrabold tracking-[0.25em] text-dl-black/70 uppercase">Cardslock</span>}
          <span data-pack-title className={`relative line-clamp-2 font-display ${tiny ? "text-[7.5cqw] leading-[0.95]" : "text-[7cqw] leading-none"} font-extrabold tracking-[0.04em] text-dl-black uppercase`}>{name}</span>
          {f.stamp && !tiny && <span className="absolute top-[8%] right-[3%] pack-stamp rounded-[0.8cqw] px-[1cqw] font-display text-[2.8cqw] leading-tight font-extrabold tracking-[0.12em] whitespace-nowrap uppercase">{f.stamp}</span>}
        </span>
        {/* luz vazando pela fresta entre tampa e base quando a maleta chacoalha */}
        {alive && <span aria-hidden="true" className="absolute inset-x-[8%] top-[64%] h-[6%] pack-leak rounded-full" style={{ animationDelay: `${-delay}s` }} />}
        {/* travas */}
        <span aria-hidden="true" className="absolute top-[61%] left-[14%] h-[14%] w-[11%] rounded-[1cqw] pack-latch" />
        <span aria-hidden="true" className="absolute top-[61%] right-[14%] h-[14%] w-[11%] rounded-[1cqw] pack-latch" />
      </div>
    </div>
  );
}

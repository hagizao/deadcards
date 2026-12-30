import type { PointerEvent, ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { IDLE } from "../../lib/idle/text";
import { slotFrame } from "../../lib/idle/view";
import { Paper } from "./Texture";

export type Piece = { key: string; name: string; tier: { key: string; c: string; name: string }; icon: string; mine: boolean };

/** Na tela grande do time: as peças guardadas tomam a largura e a ficha fica numa coluna estreita. */
export const SHELF = "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_29rem] gap-4 px-4 py-2";

/** Joia ou cosmético na grade. A peça que falta aparece só na silhueta. */
export function PieceCell({ piece: p, on, missing, onClick, onDoubleClick, onPointerDown }: { piece: Piece; on: boolean; missing: string; onClick: () => void; onDoubleClick?: () => void; /** Começa a arrastar. */ onPointerDown?: (e: PointerEvent<HTMLElement>) => void }) {
  const t = useT(IDLE);
  return (
    <li className="flex">
      <button type="button" aria-pressed={on} title={p.mine ? p.name : undefined} onClick={onClick} onDoubleClick={() => p.mine && onDoubleClick?.()} onPointerDown={(e) => { if (p.mine) onPointerDown?.(e); }}
        className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] select-none [-webkit-touch-callout:none] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 data-lifted:opacity-40 ${on ? "bg-px-face" : ""}`}
        {...slotFrame(p.tier.c, on, p.mine)}>
        <img src={p.icon} alt="" className={`size-11 max-w-none shrink-0 pixelated ${p.mine ? "" : "opacity-25 brightness-0 invert"}`} />
        <span className="sr-only">{p.name}, {t.tier(p.tier)}{!p.mine && `, ${missing}`}</span>
      </button>
    </li>
  );
}

/** Ficha da joia ou do cosmético escolhido. Na tela grande, os botões ficam presos embaixo. */
export function PieceSheet({ wide, piece, actions, children }: { wide?: boolean; piece: Piece; actions?: ReactNode; /** Texto da peça. */ children: ReactNode }) {
  return (
    <Paper seal={piece.tier.c} className={wide ? "min-h-0 flex-1 gap-2! px-5! pt-4! pb-5!" : "font-pixel text-pixel"}>
      <div className={wide ? "flex min-h-0 flex-1 items-start gap-4 overflow-y-auto overscroll-contain font-pixel text-pixel" : "flex items-start gap-4"}>
        <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(piece.tier.c, false, piece.mine)}><img src={piece.icon} alt="" className={`size-22 max-w-none pixelated ${piece.mine ? "" : "opacity-25 brightness-0 invert"}`} /></span>
        <div className="flex min-w-0 flex-col gap-1">{children}{!wide && actions && <div className="flex flex-wrap gap-3 pt-2 empty:hidden">{actions}</div>}</div>
      </div>
      {wide && actions && <div className="flex shrink-0 flex-wrap gap-2 font-pixel text-pixel *:px-2! empty:hidden">{actions}</div>}
    </Paper>
  );
}

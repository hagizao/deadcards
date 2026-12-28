import { useRef, type PointerEvent, type ReactNode } from "react";
import { drawHide } from "../../lib/idle/furnitureArt";
import { slotFrame } from "../../lib/idle/view";
import { holdStill } from "./drag";
import { Paper, Texture } from "./Texture";

const hide = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawHide(g, box.w, box.h);

export type Piece = { key: string; name: string; tier: { c: string; name: string }; icon: string; mine: boolean };

/** Na tela grande do time: as peças guardadas tomam a largura e a ficha fica numa coluna estreita. */
export const SHELF = "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_22rem] gap-4 px-4 py-2 2xl:grid-cols-[minmax(0,1fr)_26rem]";

/** Coleção de um lugar do corpo: a ficha da peça escolhida e todas as que existem. A que falta aparece só na silhueta. */
export function Collection({ wide, title, count, list, label, open, missing, hint, actions, onChoose, onTake, onCarry, children }: { wide?: boolean; /** Botões da peça aberta: na tela grande ficam presos embaixo da ficha. */ actions?: ReactNode; /** Dois cliques numa peça da pessoa. */ onTake: (key: string) => void; /** Começa a arrastar uma peça da pessoa. */ onCarry: (e: PointerEvent<HTMLElement>, key: string) => void; title: string; count: string; list: Piece[]; label: string; open: string; missing: string; hint: string; onChoose: (key: string) => void; /** Texto da peça aberta. */ children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null), shown = list.find((p) => p.key === open)!;
  const choose = (key: string) => {
    onChoose(key);
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const sealed = (
    <Paper seal={shown.tier.c} className={wide ? "min-h-0 flex-1 gap-2! px-5! pt-4! pb-5!" : ""}>
      <div className={wide ? "flex min-h-0 flex-1 items-start gap-4 overflow-y-auto overscroll-contain" : "flex items-start gap-4"}>
        <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(shown.tier.c, false, shown.mine)}><img src={shown.icon} alt="" className={`size-22 max-w-none pixelated ${shown.mine ? "" : "opacity-25 brightness-0 invert"}`} /></span>
        <div className="flex min-w-0 flex-col gap-1">{children}{!wide && actions && <div className="flex flex-wrap gap-3 pt-2 empty:hidden">{actions}</div>}</div>
      </div>
      {wide && actions && <div className="flex shrink-0 flex-wrap gap-2 *:px-2! empty:hidden">{actions}</div>}
    </Paper>
  );
  const pieces = (
    <ul className={`grid grid-cols-6 content-start gap-2 ${wide ? "sm:grid-cols-[repeat(auto-fill,4.25rem)]" : "sm:grid-cols-[repeat(auto-fill,2.75rem)]"}`} aria-label={label}>
      {list.map((p) => (
        <li key={p.key} className="flex">
          <button type="button" aria-pressed={p === shown} title={p.mine ? p.name : undefined} onClick={() => choose(p.key)} onDoubleClick={() => p.mine && onTake(p.key)} onPointerDown={(e) => { if (p.mine) onCarry(e, p.key); }}
            className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] select-none [-webkit-touch-callout:none] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 data-lifted:opacity-40 ${p === shown ? "bg-px-face" : ""}`}
            {...slotFrame(p.tier.c, p === shown, p.mine)}>
            <img src={p.icon} alt="" className={`${wide ? "size-22" : "size-11"} max-w-none shrink-0 pixelated ${p.mine ? "" : "opacity-25 brightness-0 invert"}`} />
            <span className="sr-only">{p.name}, {p.tier.name}{!p.mine && `, ${missing}`}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  return (
    <section ref={holdStill} data-drop="bag" className={`pixel-panel isolate flex flex-col pixel-tan data-over:outline-4 data-over:outline-px-gold data-over:outline-dashed ${wide ? "min-h-0 flex-1" : ""}`} aria-labelledby="idle-closet">
      <Texture still draw={hide} />
      <div className={`flex flex-wrap items-center justify-between gap-3 px-4 pixel-leather ${wide ? "min-h-14 py-1.5" : "min-h-17 py-3"}`}>
        <h2 id="idle-closet" className="font-pixel text-pixel text-dl-text">{title}</h2>
        <p className="font-pixel text-pixel text-px-dim">{count}</p>
      </div>
      {wide ? <div className={`font-pixel text-pixel ${SHELF}`}>
        <div className="flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain p-1">{pieces}<p className="text-pretty text-px-dim">{hint}</p></div>
        <div className="flex min-h-0 flex-col">{sealed}</div>
      </div> : <div className="flex flex-col gap-4 p-4 font-pixel text-pixel">
        <div ref={sheet}>{sealed}</div>
        {pieces}
        <p className="border-t-2 border-px-rim pt-3 text-pretty text-px-dim">{hint}</p>
      </div>}
    </section>
  );
}

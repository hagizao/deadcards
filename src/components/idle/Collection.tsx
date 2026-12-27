import { useRef, type ReactNode } from "react";
import { drawHide } from "../../lib/idle/furnitureArt";
import { Paper, Texture } from "./Texture";

const hide = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawHide(g, box.w, box.h);

export type Piece = { key: string; name: string; tier: { c: string; name: string }; icon: string; mine: boolean };

/** Coleção de um lugar do corpo: a ficha da peça escolhida e todas as que existem. A que falta aparece só na silhueta. */
export function Collection({ title, count, list, label, open, missing, hint, onChoose, children }: { title: string; count: string; list: Piece[]; label: string; open: string; missing: string; hint: string; onChoose: (key: string) => void; /** Texto e botões da peça aberta. */ children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null), shown = list.find((p) => p.key === open)!;
  const choose = (key: string) => {
    onChoose(key);
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className="pixel-panel isolate flex flex-col pixel-tan" aria-labelledby="idle-closet">
      <Texture still draw={hide} />
      <div className="flex min-h-17 flex-wrap items-center justify-between gap-3 px-4 py-3 pixel-leather">
        <h2 id="idle-closet" className="font-pixel text-pixel text-dl-text">{title}</h2>
        <p className="font-pixel text-pixel text-px-dim">{count}</p>
      </div>
      <div className="flex flex-col gap-4 p-4 font-pixel text-pixel">
        <div ref={sheet}><Paper seal={shown.tier.c}><div className="flex items-start gap-4">
          <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot" style={{ "--px-edge": shown.tier.c, "--px-tint": shown.tier.c } as React.CSSProperties}><img src={shown.icon} alt="" className={`size-22 max-w-none pixelated ${shown.mine ? "" : "opacity-25 brightness-0 invert"}`} /></span>
          <div className="flex min-w-0 flex-col gap-1">{children}</div>
        </div></Paper></div>
        <ul className="grid grid-cols-6 content-start gap-2 sm:grid-cols-[repeat(auto-fill,2.75rem)]" aria-label={label}>
          {list.map((p) => (
            <li key={p.key} className="flex">
              <button type="button" aria-pressed={p === shown} onClick={() => choose(p.key)}
                className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${p === shown ? "bg-px-face" : ""}`}
                style={{ "--px-edge": p === shown ? "var(--color-dl-text)" : p.tier.c, "--px-tint": p.mine ? p.tier.c : undefined } as React.CSSProperties}>
                <img src={p.icon} alt="" className={`size-11 max-w-none shrink-0 pixelated ${p.mine ? "" : "opacity-25 brightness-0 invert"}`} />
                <span className="sr-only">{p.name}, {p.tier.name}{!p.mine && `, ${missing}`}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="border-t-2 border-px-rim pt-3 text-pretty text-px-dim">{hint}</p>
      </div>
    </section>
  );
}

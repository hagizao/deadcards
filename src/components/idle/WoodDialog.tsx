import { useEffect, useState, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { drawBeam, drawCabinet } from "../../lib/idle/furnitureArt";
import { IDLE } from "../../lib/idle/text";
import { PixelButton } from "./pixel";
import { Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

const beam = (g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawBeam(g, box.w, box.h, time, calm);
const cabinet = (g: CanvasRenderingContext2D, box: SceneBox) => drawCabinet(g, box.w, box.h);

/** Janela de madeira por cima do jogo, com a viga de lâmpadas da loja. O miolo rola; o título e o botão de fechar ficam. */
export function WoodDialog({ title, aside, wide, slim, foot, onClose, children }: { title: string; /** Estreita, para perguntas e avisos. */ slim?: boolean; /** Do tamanho da janela do jogo, com o miolo cuidando da própria rolagem. */ wide?: boolean; /** Fica sempre à vista, embaixo do miolo. */ foot?: ReactNode; /** Ao lado do título: quanto falta para mudar. */ aside?: ReactNode; onClose: () => void; children: ReactNode | ((close: () => void) => ReactNode) }) {
  const t = useT(IDLE), [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox(!wide);
  useEffect(() => { el?.showModal(); }, [el]);
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={title} data-loose={box && ""} style={box} className={`pixel-panel m-auto hidden max-w-none ${wide ? "h-[96dvh] max-h-none w-[min(110rem,calc(100vw-1.5rem))]" : `max-h-[92dvh] ${slim ? "w-[min(36rem,calc(100vw-1.5rem))]" : "w-[min(50rem,calc(100vw-1.5rem))]"}`} flex-col overflow-hidden p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex`}>
      <header className={`relative isolate z-10 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 px-4 ${wide ? "pt-2 pb-5" : "pt-3 pb-7"}`}>
        <Texture draw={beam} />
        <h2 className="min-w-0 font-pixel-display text-pixel-title text-balance text-px-gold text-shadow-pixel max-sm:flex-1">{title}</h2>
        <PixelButton className="ml-auto sm:order-last" onClick={() => el?.close()}>{t.close}</PixelButton>
        {aside && <p className="text-shadow-pixel max-sm:w-full sm:ml-auto">{aside}</p>}
      </header>
      <div className="relative isolate flex min-h-0 flex-1 flex-col">
        <Texture still draw={cabinet} />
        <div className={`relative flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain ${wide ? "gap-3! px-6 py-3" : "p-5 sm:p-7"}`}>{typeof children === "function" ? children(() => el?.close()) : children}</div>
        {foot && <div className="shrink-0 border-t-2 border-px-rim bg-px-ink/70 px-5 py-4 sm:px-7">{foot}</div>}
      </div>
    </dialog>
  );
}

/** A mesma madeira, dentro da página: o resumo da run e os avisos que tomam o palco. */
export function WoodPanel({ title, aside, foot, className = "", children, ...rest }: { title: ReactNode; aside?: ReactNode; /** Fica à vista enquanto o miolo rola. */ foot?: ReactNode; className?: string; children: ReactNode; role?: string; "aria-label"?: string }) {
  return (
    <section {...rest} className={`pixel-panel isolate flex w-full flex-col font-pixel text-pixel text-dl-text pixel-tan ${className}`}>
      <header className="relative isolate flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 pt-3 pb-6 sm:px-6">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-balance text-px-gold text-shadow-pixel">{title}</h2>
        {aside}
      </header>
      <div className="relative isolate flex min-h-0 flex-1 flex-col gap-4 px-5 py-4 sm:px-7">
        <Wood />
        <div className="@container relative min-h-0 flex-1 overflow-y-auto overscroll-contain pixel-slot"><div className="flex flex-col gap-4 p-3 sm:p-4">{children}</div></div>
        {foot}
      </div>
    </section>
  );
}

/** Só o fundo de tábuas. O pai precisa de `relative isolate`. */
export const Wood = () => <Texture still draw={cabinet} />;

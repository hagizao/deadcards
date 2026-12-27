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
export function WoodDialog({ title, aside, wide, foot, onClose, children }: { title: string; /** Do tamanho da janela do jogo, com o miolo cuidando da própria rolagem. */ wide?: boolean; /** Fica sempre à vista, embaixo do miolo. */ foot?: ReactNode; /** Ao lado do título: quanto falta para mudar. */ aside?: ReactNode; onClose: () => void; children: ReactNode }) {
  const t = useT(IDLE), [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox();
  useEffect(() => { el?.showModal(); }, [el]);
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={title} style={wide ? box : undefined} className={`pixel-panel m-auto hidden max-w-none ${wide ? "h-[96dvh] max-h-none w-[min(110rem,calc(100vw-1.5rem))]" : "max-h-[92dvh] w-[min(50rem,calc(100vw-1.5rem))]"} flex-col overflow-hidden p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex`}>
      <header className={`relative isolate z-10 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2 px-4 ${wide ? "pt-2 pb-5" : "pt-3 pb-7"}`}>
        <Texture draw={beam} />
        <h2 className="min-w-0 font-pixel-display text-pixel-title text-balance text-px-gold text-shadow-pixel max-sm:flex-1">{title}</h2>
        <PixelButton className="ml-auto sm:order-last" onClick={() => el?.close()}>{t.close}</PixelButton>
        {aside && <p className="text-shadow-pixel max-sm:w-full sm:ml-auto">{aside}</p>}
      </header>
      <div className="relative isolate flex min-h-0 flex-1 flex-col">
        <Texture still draw={cabinet} />
        <div className={`flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain ${wide ? "gap-3! px-6 py-3" : "p-5 sm:p-7"}`}>{children}</div>
        {foot && <div className="shrink-0 border-t-2 border-px-rim bg-px-ink/70 px-5 py-4 sm:px-7">{foot}</div>}
      </div>
    </dialog>
  );
}

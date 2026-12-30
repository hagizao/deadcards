import { useEffect, useState, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { drawBeam, drawCabinet, drawLeather } from "../../lib/idle/furnitureArt";
import { IDLE } from "../../lib/idle/text";
import { PixelButton } from "./pixel";
import { Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

const beam = (g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawBeam(g, box.w, box.h, time, calm);
const cabinet = (g: CanvasRenderingContext2D, box: SceneBox) => drawCabinet(g, box.w, box.h);
const leather = (g: CanvasRenderingContext2D, box: SceneBox) => drawLeather(g, box.w, box.h);

/** Tela do tamanho da janela do jogo, com a viga em cima: a lista de um lado, no armário, e a ficha do outro, no couro. No celular a ficha fica embaixo. */
export function FullDialog({ title, bar, side, rest, onClose, children }: { title: string; /** Ao lado do título: abas ou contagem. */ bar?: ReactNode; side: ReactNode; /** Nada escolhido ainda: no celular a ficha some e a lista toma a tela. */ rest?: boolean; onClose: () => void; children: ReactNode }) {
  const t = useT(IDLE), [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox();
  useEffect(() => { el?.showModal(); }, [el]);
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={title} data-loose={box && ""} style={box} className={`m-0 hidden size-full max-h-none max-w-none flex-col bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex ${box ? "pixel-panel overflow-hidden" : ""}`}>
      <header className="relative isolate z-10 flex flex-wrap items-center gap-x-6 gap-y-3 px-3 pt-3 pb-7 sm:px-4">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel max-sm:flex-1">{title}</h2>
        <PixelButton className="ml-auto sm:order-last" onClick={() => el?.close()}>{t.close}</PixelButton>
        {bar && <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-sm:w-full">{bar}</div>}
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative isolate flex min-h-0 min-w-0 flex-1 flex-col">
          <Texture still draw={cabinet} />
          {children}
        </div>
        <aside className={`relative isolate max-h-[48%] shrink-0 ${rest ? "hidden lg:flex" : "flex"} flex-col lg:max-h-none lg:w-md`}>
          <Texture still draw={leather} />
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 py-4 sm:px-8 sm:py-6">{side}</div>
        </aside>
      </div>
    </dialog>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { useStageBox } from "./useStageBox";

/** Janela por cima do jogo, na moldura dos painéis. `close` fecha (e avisa quem abriu); Esc também. */
export function PixelDialog({ title, wide, onClose, children }: { title: string; wide?: boolean; onClose: () => void; children: (close: () => void) => ReactNode }) {
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox(true);
  useEffect(() => { el?.showModal(); }, [el]);
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={title} style={box} className={`pixel-panel m-auto max-h-[90dvh] p-4 backdrop:bg-black/70 sm:p-6 ${wide ? "w-[min(56rem,calc(100vw-2rem))] text-zinc-100" : "w-[min(30rem,calc(100vw-2rem))] font-pixel text-pixel text-dl-text"}`}>
      {children(() => el?.close())}
    </dialog>
  );
}

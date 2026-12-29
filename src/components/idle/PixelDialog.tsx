import type { ReactNode } from "react";
import { WoodDialog } from "./WoodDialog";

/** Pergunta por cima do jogo, na mesma madeira das outras janelas. `close` fecha e avisa quem abriu; Esc também. */
export function PixelDialog({ title, onClose, children }: { title: string; onClose: () => void; children: (close: () => void) => ReactNode }) {
  return <WoodDialog slim title={title} onClose={onClose}>{(close) => <div className="p-4 pixel-slot sm:p-5">{children(close)}</div>}</WoodDialog>;
}

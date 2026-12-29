import { useCallback, useRef, type ReactNode } from "react";
import { drawPaper } from "../../lib/idle/furnitureArt";
import { usePixelScene, type SceneBox } from "./usePixelScene";

/** Pixels da página por ponto das texturas. */
export const GRAIN = 3;
/** Textura desenhada em código atrás do conteúdo. O pai precisa de `relative isolate`. `still` desenha uma vez só. */
export function Texture({ draw, still, className = "-z-10" }: { draw: (g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => void; still?: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { box } = usePixelScene(ref, 0, GRAIN, draw, still);
  return <span aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}><canvas ref={ref} width={box?.w} height={box?.h} className="block size-full pixelated" /></span>;
}

/** Ficha de papel: o que foi escolhido na loja ou na árvore, com uma faixa na cor da raridade ou do braço. */
export function Paper({ seal, quiet, className = "", children }: { seal: string; /** Não avisa o leitor de tela quando muda. */ quiet?: boolean; className?: string; children: ReactNode }) {
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox) => drawPaper(g, box.w, box.h, seal), [seal]);
  return <div aria-live={quiet ? undefined : "polite"} className={`relative isolate flex flex-col gap-3 px-6 pt-5 pb-6 text-px-paper-ink ${className}`}><Texture still draw={draw} />{children}</div>;
}

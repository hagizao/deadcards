import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { usePrefs } from "../../lib/idle/prefs";

export type SceneBox = { /** Tamanho do desenho, em pontos. */ w: number; h: number; /** Pixels da tela por ponto. */ dot: number };

/** Desenha um cenário parado de pixel no canvas, com cada ponto do mesmo tamanho inteiro na tela. `draw` precisa vir de useCallback. */
export function usePixelScene(ref: RefObject<HTMLCanvasElement | null>, /** Altura e largura em que o desenho cabe folgado, em pontos. Com altura 0, `wide` é o tamanho fixo do ponto, em pixels da página. */ tall: number, wide: number, draw: (g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => void, /** Não se mexe: desenha só quando muda. */ still = false, /** Milissegundos entre um desenho e outro. */ every = 40): { box: SceneBox | null; calm: boolean } {
  const less = usePrefs().calm, calm = !!useReducedMotion() || less;
  const [box, setBox] = useState<SceneBox | null>(null);
  const start = useRef(0);
  useEffect(() => {
    const el = ref.current, holder = el?.parentElement;
    if (!el || !holder) return;
    const fit = () => {
      const r = devicePixelRatio || 1, W = holder.clientWidth * r, H = holder.clientHeight * r;
      if (!W || !H) return;
      const dot = Math.max(1, !tall ? Math.round(wide * r) : Math.min(Math.round(H / tall), Math.floor(W / wide)));
      setBox((b) => { const w = Math.ceil(W / dot), h = Math.ceil(H / dot); return b && b.w === w && b.h === h && b.dot === dot / r ? b : { w, h, dot: dot / r }; });
    };
    const watch = new ResizeObserver(fit);
    watch.observe(holder);
    fit();
    return () => watch.disconnect();
  }, [ref, tall, wide]);
  useEffect(() => {
    const el = ref.current, g = el?.getContext("2d");
    if (!el || !g || !box) return;
    g.imageSmoothingEnabled = false;
    if (still) { draw(g, box, 0, calm); return; }
    let raf = 0, last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      start.current ||= now;
      // cenário calmo não precisa de mais que isto; com menos efeitos ele quase para
      if (now - last < (calm ? 500 : every)) return;
      last = now;
      // o treino cobre a página toda: o que está atrás dele não gasta desenho
      if (!el.closest("dialog") && document.querySelector("dialog[data-cover][open]")) return;
      g.imageSmoothingEnabled = false;
      draw(g, box, (now - start.current) / 1000, calm);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ref, box, draw, calm, still, every]);
  return { box, calm };
}

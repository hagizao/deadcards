import { useMemo, useSyncExternalStore, type CSSProperties } from "react";

const subscribe = (fn: () => void) => {
  addEventListener("resize", fn); addEventListener("scroll", fn, { passive: true, capture: true });
  return () => { removeEventListener("resize", fn); removeEventListener("scroll", fn, { capture: true }); };
};
/** Onde está a janela do jogo na tela, sem passar da borda dela. Vazio na tela estreita, onde não há janela ao lado de nada. */
const read = () => {
  const el = document.querySelector("[data-stage]");
  if (!el || !matchMedia("(min-width: 80rem)").matches) return "";
  const r = el.getBoundingClientRect(), height = Math.min(r.height, innerHeight - 16);
  return [r.left, Math.max(8, Math.min(r.top, innerHeight - height - 8)), r.width, height].map(Math.round).join();
};
/** Prende uma tela à janela do jogo, em vez de tomar o navegador inteiro. Com `fit`, a tela tem a altura do que está nela e fica no meio, sem nunca passar da janela. */
export function useStageBox(fit = false): CSSProperties | undefined {
  const at = useSyncExternalStore(subscribe, read);
  return useMemo(() => {
    if (!at) return undefined;
    const [left, top, width, height] = at.split(",").map(Number);
    if (!fit) return { position: "fixed", inset: "auto", left, top, width, height, margin: 0 };
    const { clientWidth, clientHeight } = document.documentElement;
    return { position: "fixed", left, top, right: clientWidth - left - width, bottom: clientHeight - top - height, height: "fit-content", maxWidth: width, maxHeight: height, margin: "auto" };
  }, [at, fit]);
}

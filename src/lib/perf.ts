/**
 * Desempenho das cartas, pensado para telas com muitas cartas (grades, Coleção e, no futuro, o álbum).
 *
 * - `watchCard`: um observador só para todas as cartas. Diz se a carta está perto da tela (fora dela as animações param)
 *   e, no toque, se ela está na faixa do meio da tela (a carta do centro ganha vida enquanto a pessoa rola).
 * - Rolagem: enquanto a página rola, `<html data-scrolling>` pausa as animações das cartas (CSS em styles/cards.css).
 * - Nível de efeitos (`<html data-fx>`): o site mede os quadros por segundo de verdade enquanto há cartas na tela.
 *   Se ficar abaixo de MIN_FPS (e bem abaixo do pico da tela) por duas medições seguidas, corta um degrau de efeito, até o 2:
 *   1 = grades sem partículas e sombra leve nelas; 2 = grades paradas, sombra leve em todas e vidro sem desfoque.
 *   Quem tem computador bom fica no 0 e não perde nada. O nível vale até fechar a aba.
 */

type Seen = { near: boolean; center: boolean };
type Watcher = (s: Seen) => void;

const watchers = new Map<Element, Watcher>();
const state = new Map<Element, Seen>();
let near: IntersectionObserver | undefined;
let center: IntersectionObserver | undefined;
export const touch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

function update(el: Element, patch: Partial<Seen>) {
  const s = { ...(state.get(el) ?? { near: false, center: false }), ...patch };
  state.set(el, s);
  watchers.get(el)?.(s);
}

/** Observa uma carta; devolve a função que para de observar. */
export function watchCard(el: Element, cb: Watcher) {
  near ??= new IntersectionObserver((es) => { for (const e of es) update(e.target, { near: e.isIntersecting }); }, { rootMargin: "200px" });
  // faixa de 20% no meio da tela
  if (touch) center ??= new IntersectionObserver((es) => { for (const e of es) update(e.target, { center: e.isIntersecting }); }, { rootMargin: "-40% 0px -40% 0px" });
  watchers.set(el, cb);
  near.observe(el);
  center?.observe(el);
  return () => {
    near?.unobserve(el);
    center?.unobserve(el);
    watchers.delete(el);
    state.delete(el);
  };
}

const MIN_FPS = 45;
const KEY = "cardslock-fx";
let level = 0;
const listeners = new Set<(fx: number, fps: number) => void>();
let lastFps = 0;

export const fxLevel = () => level;

/** Muda o nível de efeitos (o medidor do admin também usa, para testar cada degrau). */
export function setFxLevel(n: number) {
  level = Math.max(0, Math.min(2, n));
  if (level) document.documentElement.dataset.fx = String(level);
  else delete document.documentElement.dataset.fx;
  try { sessionStorage.setItem(KEY, String(level)); } catch { /* aba anônima sem storage: vale só até recarregar */ }
  for (const l of listeners) l(level, lastFps);
}

/** Recebe o FPS medido (a cada 2 s, só com cartas na tela) e o nível atual. */
export function onFps(l: (fx: number, fps: number) => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

let started = false;
/** Liga a pausa na rolagem e a medição de quadros. Chamado uma vez, ao abrir o site. */
export function startPerf() {
  if (started || typeof window === "undefined") return;
  started = true;
  try { setFxLevel(Number(sessionStorage.getItem(KEY)) || 0); } catch { /* idem */ }

  let quiet: number | undefined;
  window.addEventListener("scroll", () => {
    if (quiet === undefined) document.documentElement.dataset.scrolling = "";
    clearTimeout(quiet);
    quiet = window.setTimeout(() => { delete document.documentElement.dataset.scrolling; quiet = undefined; }, 160);
  }, { passive: true, capture: true });

  // medição: janelas de 2 s; ignora o começo (carregamento), as janelas sem cartas visíveis e a aba escondida ou sem foco
  let frames = 0;
  let since = performance.now() + 4000;
  let slow = 0;
  let peak = 0;
  const tick = (now: number) => {
    requestAnimationFrame(tick);
    if (now < since) { frames = 0; return; }
    frames++;
    if (now - since >= 2000) {
      const visibleCards = [...state.values()].some((s) => s.near);
      const fps = (frames * 1000) / (now - since);
      if (document.visibilityState === "visible") {
        lastFps = Math.round(fps);
        // abaixo de 8 FPS é janela escondida ou estrangulada pelo navegador, não carta pesando; sem foco, idem (outra janela por cima)
        if (document.hasFocus() && fps >= 8) peak = Math.max(peak, fps);
        // tela ou economia de energia presa em 30 FPS não é carta pesando: só corta se cair bem abaixo do que esta tela já fez
        if (document.hasFocus() && visibleCards && fps >= 8) {
          slow = fps < MIN_FPS && fps < peak * 0.75 ? slow + 1 : 0;
          if (slow >= 2 && level < 2) { slow = 0; setFxLevel(level + 1); }
        }
        for (const l of listeners) l(level, lastFps);
      }
      frames = 0;
      since = now;
    }
  };
  requestAnimationFrame(tick);
  // de volta à aba: recomeça a janela, para a pausa não contar como quadros lentos
  document.addEventListener("visibilitychange", () => { frames = 0; since = performance.now() + 1000; slow = 0; });
}

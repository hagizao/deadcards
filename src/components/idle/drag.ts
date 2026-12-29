import type { PointerEvent as ReactPointerEvent } from "react";

/** Onde a peça pode cair: um herói, pelo número da vaga, ou de volta onde ficam as guardadas. */
export type Spot = number | "bag";
type Carry = { /** Espaço do herói que acende: equipamento, joia ou cosmético. */ slot: string; can: (to: Spot) => boolean; drop: (to: Spot) => void };

let held = false;
const stay = (m: TouchEvent) => { if (held && m.cancelable) m.preventDefault(); };
/** `ref` de onde há itens de arrastar: com um na mão, o dedo não rola a página. Fica ligado antes do toque, porque é no começo dele que o navegador decide se vai rolar. */
export const holdStill = (el: HTMLElement | null) => { el?.addEventListener("touchmove", stay, { passive: false }); return () => el?.removeEventListener("touchmove", stay); };

/** Quanto o mouse anda para virar arrasto, e quanto o dedo segura antes dele: menos que isso é clique ou rolagem. */
const SLACK = 6, HOLD = 260, EDGE = 70;
const spotOf = (el: Element | null): [Element, Spot] | null => { const at = el?.closest("[data-drop]"); if (!at) return null; const v = at.getAttribute("data-drop")!; return [at, v === "bag" ? v : Number(v)]; };

/**
 * Segurar e arrastar uma peça, com mouse ou dedo. A cópia que segue o ponteiro e o destaque dos lugares ficam fora do React:
 * mudam a cada movimento, e a tela do time é cara de redesenhar.
 */
export function carry(e: ReactPointerEvent<HTMLElement>, { slot, can, drop }: Carry) {
  if (e.button || !e.isPrimary) return;
  const from = e.currentTarget, icon = from.querySelector("img"), touch = e.pointerType !== "mouse", x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
  if (!icon) return;
  let ghost: HTMLImageElement | undefined, over: Element | null = null, x = x0, y = y0, frame = 0;
  // dentro da janela aberta ou da tela cheia: por baixo delas a cópia não apareceria
  const room: Element = from.closest("dialog") ?? document.fullscreenElement ?? document.body, off = new AbortController(), { signal } = off;
  const place = () => {
    ghost!.style.translate = `${x - 27}px ${y - 27}px`;
    const spot = spotOf(document.elementFromPoint(x, y)), next = spot && can(spot[1]) ? spot[0] : null;
    if (next === over) return;
    over?.removeAttribute("data-over"); next?.setAttribute("data-over", ""); over = next;
  };
  /** Perto da borda, a página rola sozinha: no celular o time e a mochila não cabem juntos. */
  const roll = () => {
    const by = y < EDGE ? -10 : y > innerHeight - EDGE ? 10 : 0, box = room instanceof HTMLDialogElement ? null : document.fullscreenElement ?? document.scrollingElement;
    if (by && box) { box.scrollTop += by; place(); }
    frame = requestAnimationFrame(roll);
  };
  const lift = () => {
    held = true;
    ghost = icon.cloneNode() as HTMLImageElement;
    ghost.className = "pointer-events-none fixed top-0 left-0 z-200 size-13.5 pixelated drop-shadow-lg";
    room.appendChild(ghost);
    for (const el of room.querySelectorAll("[data-drop]")) if (can(spotOf(el)![1])) { el.setAttribute("data-open", ""); el.querySelector(`[data-slot="${slot}"]`)?.setAttribute("data-open", ""); }
    from.setAttribute("data-lifted", "");
    place(); roll();
  };
  const timer = touch ? setTimeout(lift, HOLD) : 0;
  const end = (at?: Element | null) => {
    clearTimeout(timer); cancelAnimationFrame(frame); off.abort(); held = false;
    if (!ghost) return;
    ghost.remove();
    for (const el of room.querySelectorAll("[data-open], [data-over], [data-lifted]")) for (const k of ["data-open", "data-over", "data-lifted"]) el.removeAttribute(k);
    // o clique que vem depois de soltar não é um clique
    const eat = (c: Event) => { c.stopPropagation(); c.preventDefault(); };
    addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, { capture: true }), 60);
    const spot = at && spotOf(at);
    if (spot) drop(spot[1]);
  };
  addEventListener("pointermove", (m) => {
    if (m.pointerId !== id) return;
    x = m.clientX; y = m.clientY;
    if (ghost) place();
    else if (Math.hypot(x - x0, y - y0) > SLACK) { if (touch) end(); else lift(); }
  }, { signal });
  addEventListener("pointerup", (u) => { if (u.pointerId === id) end(over); }, { signal });
  addEventListener("pointercancel", () => end(), { signal });
  addEventListener("blur", () => end(), { signal });
  addEventListener("keydown", (k) => { if (k.key === "Escape" && ghost) { k.preventDefault(); k.stopPropagation(); end(); } }, { signal, capture: true });
  // o navegador tem o arrasto de imagem dele, que roubaria este
  addEventListener("dragstart", (m) => m.preventDefault(), { signal });
  // segurar a imagem abriria o menu dela
  addEventListener("contextmenu", (m) => { if (touch) m.preventDefault(); }, { signal });
}

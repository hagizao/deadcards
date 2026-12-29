import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Game, Run } from "../../lib/idle/game";
import { getPrefs } from "../../lib/idle/prefs";
import { playSound } from "../../lib/idle/sound";
import { short } from "../../lib/idle/render";
import { canvas } from "../../lib/idle/sprites";
import { disc } from "../../lib/idle/scenes";
import type { GrowthText } from "../../lib/idle/treeText";

/** Ícone da aba: a maçã do jogo. Com o time caído ela fica cinza, com um aviso dourado. */
function appleIcon(fell: boolean): string {
  const { c, g } = canvas(32, 32), red = fell ? "#5c6b70" : "#cf3a34", lit = fell ? "#93a5a8" : "#ff9c86";
  disc(g, 11, 19, 9, 10, red); disc(g, 20, 19, 9, 10, red); disc(g, 15, 23, 9, 7, red); disc(g, 8, 15, 2, 4, lit);
  g.fillStyle = "#94664c"; g.fillRect(15, 3, 2, 8); disc(g, 21, 5, 4, 2, fell ? "#7d8f86" : "#3f8f62");
  if (fell) { disc(g, 24, 24, 8, 8, "#0a1014"); disc(g, 24, 24, 7, 7, "#dfb15e"); g.fillStyle = "#0a1014"; g.fillRect(23, 19, 3, 6); g.fillRect(23, 27, 3, 2); }
  return c.toDataURL();
}

// a permissão muda por fora do React: quem pediu avisa os outros
const listeners = new Set<() => void>();
export const canNotify = () => typeof Notification !== "undefined" && !matchMedia("(pointer: coarse)").matches;
/** Permissão do navegador para notificar; "none" onde não existe (e no celular, onde a página sozinha não consegue). */
export const useNotifyPermission = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => (canNotify() ? Notification.permission : "none"));
export const askNotify = () => { if (canNotify()) void Notification.requestPermission().then(() => { for (const fn of listeners) fn(); }); };

/**
 * O time caiu com a pessoa em outra janela: muda o título e o ícone da aba e manda uma notificação, uma vez por queda.
 * O som é o da própria queda. Voltar para a aba, ou mandar o time de novo, desfaz tudo.
 */
export function useFallAlert(game: Game, t: GrowthText["alert"], at: (run: Run) => string) {
  const where = useRef(at);
  useEffect(() => { where.current = at; }, [at]);
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>("link[rel=icon]");
    const made = !link, before = link?.href ?? "data:,";
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    const icon = link, calmIcon = appleIcon(false);
    icon.href = calmIcon;
    let title: string | null = null, live = game.getView().phase !== "dead", note: Notification | undefined;
    const restore = () => { if (title !== null) { document.title = title; title = null; icon.href = calmIcon; } note?.close(); note = undefined; };
    const off = game.subscribe(() => {
      const { phase, run, home } = game.getView(), fell = live && phase === "dead" && !home;
      live = phase !== "dead";
      if (live) { restore(); return; }
      if (!fell || run.quit || !getPrefs().alert || (!document.hidden && document.hasFocus())) return;
      // com a aba escondida ninguém desenha a queda, então o som sai daqui
      playSound("wipe");
      title = document.title;
      document.title = t.fell;
      icon.href = appleIcon(true);
      if (canNotify() && Notification.permission === "granted") {
        try {
          note = new Notification(t.fell, { body: t.body(where.current(run), short(run.souls)), icon: appleIcon(false), tag: "cardslock-idle" });
          note.onclick = () => { window.focus(); note?.close(); };
        } catch { /* navegador que só notifica por service worker: ficam o título e o ícone */ }
      }
    });
    const back = () => { if (!document.hidden) restore(); };
    document.addEventListener("visibilitychange", back);
    addEventListener("focus", back);
    return () => { off(); restore(); document.removeEventListener("visibilitychange", back); removeEventListener("focus", back); if (made) { icon.href = before; icon.remove(); } };
  }, [game, t]);
}

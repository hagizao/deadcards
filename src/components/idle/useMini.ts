import { useCallback, useEffect, useState } from "react";

/** Janelinha do navegador que fica por cima dos outros programas (Document Picture-in-Picture: Chrome e Edge no computador). */
type Pip = { requestWindow: (o: { width: number; height: number }) => Promise<Window> };
const pip = () => (window as unknown as { documentPictureInPicture?: Pip }).documentPictureInPicture;
export const canMini = () => !!pip() && window.self === window.top;

export function useMini(title: string) {
  const [win, setWin] = useState<Window | null>(null);
  const open = useCallback(async () => {
    const made = await pip()?.requestWindow({ width: 420, height: 330 }).catch(() => null);
    if (!made) return;
    // a janela nasce vazia: leva os estilos da página
    for (const el of document.querySelectorAll("style, link[rel=stylesheet]")) made.document.head.appendChild(el.cloneNode(true));
    made.document.documentElement.lang = document.documentElement.lang;
    made.document.documentElement.className = document.documentElement.className;
    made.document.title = title;
    made.document.body.className = "m-0 overflow-hidden bg-px-ink";
    made.addEventListener("pagehide", () => setWin(null), { once: true });
    setWin(made);
  }, [title]);
  // sair do jogo fecha a janelinha junto
  useEffect(() => () => win?.close(), [win]);
  return { win, open, close: () => win?.close() };
}

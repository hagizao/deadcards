import { useEffect, useState } from "react";
import { frameOf, isAnimated } from "./gifVideo";
import type { Player } from "./types";

// Arte enviada como GIF ou WebP animado toca o tempo todo numa <img>, e várias numa grade travam o computador.
// Nas grades ela aparece parada (o primeiro quadro); a animação fica para a carta aberta em destaque.

const cache = new Map<string, Promise<string>>();
// enquanto descobre se a arte é animada, a camada fica vazia: nem um instante de animação
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

function stillOf(url: string) {
  if (!cache.has(url)) {
    cache.set(url, fetch(url)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then(async (b) => ((await isAnimated(b)) ? URL.createObjectURL(await frameOf(b, 0)) : url))
      .catch(() => url));
  }
  return cache.get(url)!;
}

function useStill(url?: string) {
  const [done, setDone] = useState<{ url: string; still: string }>();
  useEffect(() => {
    if (!url) return;
    let off = false;
    void stillOf(url).then((still) => !off && setDone({ url, still }));
    return () => { off = true; };
  }, [url]);
  if (!url) return undefined;
  return done?.url === url ? done.still : BLANK;
}

/** A mesma carta com a arte (e a camada da frente) parada no primeiro quadro, para mostrar em grade. */
export function useStillCard(card: Player): Player {
  const bg = useStill(card.art?.url);
  const fg = useStill(card.art?.fg?.url);
  if (!card.art || !bg) return card;
  return { ...card, art: { ...card.art, url: bg, ...(card.art.fg && fg ? { fg: { ...card.art.fg, url: fg } } : {}) } };
}

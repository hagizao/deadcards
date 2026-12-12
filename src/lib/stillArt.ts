import { useEffect, useState } from "react";
import { animatedHead, frameOf } from "./gifVideo";
import type { Player } from "./types";

// Arte enviada como GIF ou WebP animado toca o tempo todo numa <img>, e várias numa grade travam o computador.
// Nas grades ela aparece parada (o primeiro quadro); a animação fica para a carta aberta em destaque.

const cache = new Map<string, Promise<string>>();
// enquanto descobre se a arte é animada, a camada fica vazia: nem um instante de animação
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// lê só o começo do arquivo; se não for animação, cancela o download e a <img> carrega a imagem normal
async function firstFrame(url: string) {
  const r = await fetch(url);
  if (!r.ok || !r.body) throw new Error(String(r.status));
  const reader = r.body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  while (size < 64) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    size += value.length;
  }
  const head = new Uint8Array(await new Blob(chunks).arrayBuffer());
  if (!animatedHead(head.subarray(0, 64))) {
    void reader.cancel();
    return url;
  }
  for (let c = await reader.read(); !c.done; c = await reader.read()) chunks.push(c.value);
  const blob = new Blob(chunks, { type: r.headers.get("content-type") ?? "" });
  return URL.createObjectURL(await frameOf(blob, 0));
}

function stillOf(url: string) {
  if (!cache.has(url)) cache.set(url, firstFrame(url).catch(() => url));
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

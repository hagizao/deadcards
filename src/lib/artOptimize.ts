import { api } from "./data";
import { gifToVideo } from "./gifVideo";
import type { ArtLayer } from "./types";

/** A mídia de uma camada da arte: `url` é o quadro parado (capa); `anim` a versão animada; `fallback` o original para o Safari. */
export type AnimLayer = Pick<ArtLayer, "url" | "anim" | "fallback">;

const file = (b: Blob, name: string) => new File([b], name, { type: b.type });

/**
 * Otimiza uma animação (GIF ou WebP animado) da arte, sem perguntar: vira vídeo quando ele sai menor, e sempre ganha um quadro de capa.
 * Vídeo com transparência é WebM, e o original fica como `fallback` para o Safari; vídeo maior que o original mantém o original.
 * `originalUrl`: a animação já está no R2 (arte antiga); ela não sobe de novo.
 */
export async function optimizeArt(anim: Blob, onProgress?: (done: number) => void, originalUrl?: string): Promise<AnimLayer> {
  const r = await gifToVideo(anim, onProgress);
  const original = () => originalUrl ?? api.upload("players", file(anim, anim.type === "image/webp" ? "arte.webp" : "arte.gif"));
  const [url, animUrl, fallback] = await Promise.all([
    api.upload("players", file(r.poster, "quadro.webp")),
    r.why === "still" ? undefined : r.video ? api.upload("players", file(r.video, r.transparent ? "arte.webm" : "arte.mp4")) : original(),
    r.video && r.transparent ? original() : undefined,
  ]);
  return { url, ...(animUrl ? { anim: animUrl } : {}), ...(fallback ? { fallback } : {}) };
}

/** O quadro que está na tela de um vídeo, como imagem parada (WebP). */
export function videoFrame(video: HTMLVideoElement): Promise<Blob> {
  const c = new OffscreenCanvas(video.videoWidth, video.videoHeight);
  c.getContext("2d")!.drawImage(video, 0, 0);
  return c.convertToBlob({ type: "image/webp", quality: 0.95 });
}

/** Sobe um quadro escolhido como a nova capa da camada. */
export const uploadCover = (frame: Blob) => api.upload("players", file(frame, "quadro.webp"));

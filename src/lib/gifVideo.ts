/**
 * GIF animado da arte de uma carta vira vídeo no próprio navegador de quem envia, no Editor.
 * O vídeo sai na mesma resolução e no mesmo ritmo do GIF, com qualidade alta: costuma ficar bem menor e mais liso
 * (o GIF só tem 256 cores) e a placa de vídeo o decodifica quase de graça, além de poder pausar nas grades.
 * - GIF opaco: MP4 (H.264), que toca em todo navegador.
 * - GIF com transparência (camada da frente): WebM (VP9) com transparência. Safari e iPhone não mostram a transparência
 *   desse vídeo, então o GIF continua guardado e é o que eles tocam (`fallback`).
 * Sempre sai também um quadro parado (WebP), que é o que as cartas mostram paradas; quem envia escolhe o quadro (`frameOf`).
 * O vídeo fica de fora, e o GIF continua sendo a versão animada, quando:
 * - `unsupported`: o navegador não decodifica GIF quadro a quadro ou não grava o vídeo (Safari, por exemplo);
 * - `bigger`: o vídeo não ficou menor que o GIF.
 * `still`: o GIF tem um quadro só; vira só a imagem parada.
 */
export type GifResult = { poster: Blob; frames: number; video?: Blob; transparent?: boolean; why?: "unsupported" | "bigger" | "still" };

/** Navegadores mostram quadros de GIF com menos de 20 ms como 100 ms; o vídeo segue o mesmo ritmo que o GIF tem na tela. */
const frameSeconds = (micro: number | null | undefined) => (!micro || micro < 20_000 ? 0.1 : micro / 1e6);

export async function gifToVideo(gif: Blob, onProgress?: (done: number) => void): Promise<GifResult> {
  const first = await createImageBitmap(gif);
  const poster = await stillOf(first);
  const { width: w, height: h } = first;
  first.close();
  if (typeof ImageDecoder === "undefined") return { poster, frames: 1, why: "unsupported" };

  const decoder = new ImageDecoder({ data: gif.stream(), type: "image/gif" });
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    const frames = decoder.tracks.selectedTrack?.frameCount ?? 1;
    if (frames <= 1) return { poster, frames, why: "still" };

    // H.264 e VP9 só aceitam lados pares: a imagem estica no máximo 1 px
    const width = w + (w % 2);
    const height = h + (h % 2);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const draw = async (i: number) => {
      const { image } = await decoder.decode({ frameIndex: i });
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(image, 0, 0, width, height);
      const d = frameSeconds(image.duration);
      image.close();
      return d;
    };

    // uma passada só para saber se algum quadro tem transparência: ela decide o formato
    let transparent = false;
    for (let i = 0; i < frames && !transparent; i++) {
      await draw(i);
      transparent = hasTransparency(ctx.getImageData(0, 0, width, height).data);
      onProgress?.(((i + 1) / frames) * 0.25);
    }

    const mb = await import("mediabunny");
    const codec = transparent ? "vp9" : "avc";
    if (!(await mb.canEncodeVideo(codec, { width, height, quality: mb.QUALITY_VERY_HIGH }))) return { poster, frames, why: "unsupported" };
    const output = new mb.Output({
      format: transparent ? new mb.WebMOutputFormat() : new mb.Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new mb.BufferTarget(),
    });
    const source = new mb.CanvasSource(canvas, { codec, quality: mb.QUALITY_VERY_HIGH, alpha: transparent ? "keep" : "discard" });
    output.addVideoTrack(source);
    await output.start();
    let t = 0;
    for (let i = 0; i < frames; i++) {
      const d = await draw(i);
      await source.add(t, d);
      t += d;
      onProgress?.(0.25 + ((i + 1) / frames) * 0.75);
    }
    await output.finalize();
    const video = new Blob([output.target.buffer!], { type: transparent ? "video/webm" : "video/mp4" });
    return video.size < gif.size ? { poster, frames, video, transparent } : { poster, frames, transparent, why: "bigger" };
  } finally {
    decoder.close();
  }
}

/** Um quadro do GIF como imagem parada (WebP), para quem envia escolher a capa da carta. */
export async function frameOf(gif: Blob, index: number): Promise<Blob> {
  if (index <= 0 || typeof ImageDecoder === "undefined") return stillOf(await createImageBitmap(gif));
  const decoder = new ImageDecoder({ data: gif.stream(), type: "image/gif" });
  try {
    const { image } = await decoder.decode({ frameIndex: index });
    const c = new OffscreenCanvas(image.displayWidth, image.displayHeight);
    c.getContext("2d")!.drawImage(image, 0, 0);
    image.close();
    return c.convertToBlob({ type: "image/webp", quality: 0.95 });
  } finally {
    decoder.close();
  }
}

function hasTransparency(px: Uint8ClampedArray) {
  for (let i = 3; i < px.length; i += 4) if (px[i] < 255) return true;
  return false;
}

async function stillOf(img: ImageBitmap) {
  const c = new OffscreenCanvas(img.width, img.height);
  c.getContext("2d")!.drawImage(img, 0, 0);
  return c.convertToBlob({ type: "image/webp", quality: 0.95 });
}

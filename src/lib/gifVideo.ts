/**
 * GIF animado da arte de uma carta vira vídeo MP4 (H.264) no próprio navegador de quem envia, no Editor.
 * O vídeo sai na mesma resolução e no mesmo ritmo do GIF, com qualidade alta: costuma ficar bem menor e mais liso
 * (o GIF só tem 256 cores) e a placa de vídeo o decodifica quase de graça, além de poder pausar nas grades.
 * Sempre sai também um quadro parado (WebP), que é o que as cartas mostram paradas.
 * O vídeo fica de fora, e o GIF continua sendo a versão animada, quando:
 * - `unsupported`: o navegador não decodifica GIF quadro a quadro ou não grava H.264 (Safari, por exemplo);
 * - `transparent`: o GIF tem partes transparentes, que o MP4 não guarda;
 * - `bigger`: o vídeo não ficou menor que o GIF.
 * `still`: o GIF tem um quadro só; vira só a imagem parada.
 */
export type GifResult = { poster: Blob; video?: Blob; why?: "unsupported" | "transparent" | "bigger" | "still" };

/** Navegadores mostram quadros de GIF com menos de 20 ms como 100 ms; o vídeo segue o mesmo ritmo que o GIF tem na tela. */
const frameSeconds = (micro: number | null | undefined) => (!micro || micro < 20_000 ? 0.1 : micro / 1e6);

export async function gifToVideo(gif: Blob, onProgress?: (done: number) => void): Promise<GifResult> {
  const first = await createImageBitmap(gif);
  const poster = await stillOf(first);
  if (typeof ImageDecoder === "undefined") return { poster, why: "unsupported" };

  const decoder = new ImageDecoder({ data: gif.stream(), type: "image/gif" });
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    const count = decoder.tracks.selectedTrack?.frameCount ?? 1;
    if (count <= 1) return { poster, why: "still" };

    const { Output, Mp4OutputFormat, BufferTarget, CanvasSource, QUALITY_VERY_HIGH, canEncodeVideo } = await import("mediabunny");
    // H.264 só aceita lados pares: a imagem estica no máximo 1 px
    const width = first.width + (first.width % 2);
    const height = first.height + (first.height % 2);
    if (!(await canEncodeVideo("avc", { width, height, quality: QUALITY_VERY_HIGH }))) return { poster, why: "unsupported" };

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target: new BufferTarget() });
    const source = new CanvasSource(canvas, { codec: "avc", quality: QUALITY_VERY_HIGH });
    output.addVideoTrack(source);
    await output.start();

    let t = 0;
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      const d = frameSeconds(image.duration);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(image, 0, 0, width, height);
      image.close();
      if (hasTransparency(ctx.getImageData(0, 0, width, height).data)) {
        await output.cancel();
        return { poster, why: "transparent" };
      }
      await source.add(t, d);
      t += d;
      onProgress?.((i + 1) / count);
    }
    await output.finalize();
    const video = new Blob([output.target.buffer!], { type: "video/mp4" });
    return video.size < gif.size ? { poster, video } : { poster, why: "bigger" };
  } finally {
    decoder.close();
    first.close();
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

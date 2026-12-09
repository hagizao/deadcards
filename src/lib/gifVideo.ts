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

/** Largura máxima do vídeo da arte. */
const MAX_VIDEO_W = 720;

/** GIF ou WebP animado: o decodificador do navegador lê os dois. */
const animType = (b: Blob) => (b.type === "image/webp" ? "image/webp" : "image/gif");

/** Os primeiros bytes de um GIF ou de um WebP animado (o WebP animado tem o bloco ANIM logo no cabeçalho). */
export const animatedHead = (head: Uint8Array) => {
  const text = String.fromCharCode(...head.subarray(0, 64));
  return text.startsWith("GIF8") || (text.startsWith("RIFF") && text.slice(8, 12) === "WEBP" && text.includes("ANIM"));
};

/** O arquivo escolhido é uma animação (GIF ou WebP animado) que vale converter em vídeo. */
export async function isAnimated(file: Blob) {
  return animatedHead(new Uint8Array(await file.slice(0, 64).arrayBuffer()));
}

export async function gifToVideo(gif: Blob, onProgress?: (done: number) => void): Promise<GifResult> {
  const first = await createImageBitmap(gif);
  const poster = await stillOf(first);
  const { width: w, height: h } = first;
  first.close();
  if (typeof ImageDecoder === "undefined") return { poster, frames: 1, why: "unsupported" };

  const decoder = new ImageDecoder({ data: gif.stream(), type: animType(gif) });
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    const frames = decoder.tracks.selectedTrack?.frameCount ?? 1;
    if (frames <= 1) return { poster, frames, why: "still" };

    // a carta aberta tem no máximo 350 px de largura: 720 px cobre tela de celular e retina (2x) sem pesar à toa.
    // H.264 e VP9 só aceitam lados pares: a imagem estica no máximo 1 px
    const scale = Math.min(1, MAX_VIDEO_W / w);
    const even = (n: number) => { const r = Math.round(n * scale); return r + (r % 2); };
    const width = even(w);
    const height = even(h);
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
    if (!(await mb.canEncodeVideo(codec, { width, height, quality: mb.QUALITY_HIGH }))) return { poster, frames, why: "unsupported" };
    // `share`: fatia da barra de progresso desta passada
    const encode = async (quality: InstanceType<typeof mb.Quality>, from: number, share: number) => {
      const output = new mb.Output({
        format: transparent ? new mb.WebMOutputFormat() : new mb.Mp4OutputFormat({ fastStart: "in-memory" }),
        target: new mb.BufferTarget(),
      });
      const source = new mb.CanvasSource(canvas, { codec, quality, alpha: transparent ? "keep" : "discard" });
      output.addVideoTrack(source);
      await output.start();
      let t = 0;
      for (let i = 0; i < frames; i++) {
        const d = await draw(i);
        await source.add(t, d);
        t += d;
        onProgress?.(from + ((i + 1) / frames) * share);
      }
      await output.finalize();
      return new Blob([output.target.buffer!], { type: transparent ? "video/webm" : "video/mp4" });
    };
    // arte com muito detalhe (partículas, brilho) em qualidade alta pode sair maior que um WebP animado:
    // se não ficar ao menos 40% menor, refaz em qualidade média, que na carta não se distingue
    let video = await encode(mb.QUALITY_HIGH, 0.25, 0.75);
    if (video.size > gif.size * 0.6) {
      onProgress?.(0.25);
      const lighter = await encode(mb.QUALITY_MEDIUM, 0.25, 0.75);
      if (lighter.size < video.size) video = lighter;
    }
    return video.size < gif.size ? { poster, frames, video, transparent } : { poster, frames, transparent, why: "bigger" };
  } finally {
    decoder.close();
  }
}

/** Quantos quadros tem uma animação (GIF ou WebP); 1 quando o navegador não sabe ler quadro a quadro. */
export async function frameCount(gif: Blob): Promise<number> {
  if (typeof ImageDecoder === "undefined") return 1;
  const decoder = new ImageDecoder({ data: gif.stream(), type: animType(gif) });
  try {
    await decoder.tracks.ready;
    await decoder.completed;
    return decoder.tracks.selectedTrack?.frameCount ?? 1;
  } finally {
    decoder.close();
  }
}

/** Um quadro do GIF como imagem parada (WebP), para quem envia escolher a capa da carta. */
export async function frameOf(gif: Blob, index: number): Promise<Blob> {
  if (index <= 0 || typeof ImageDecoder === "undefined") return stillOf(await createImageBitmap(gif));
  const decoder = new ImageDecoder({ data: gif.stream(), type: animType(gif) });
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

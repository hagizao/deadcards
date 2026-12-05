import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/data";
import { gifToVideo, type GifResult } from "../lib/gifVideo";
import type { ArtLayer } from "../lib/types";
import { primaryBtn } from "../lib/ui";

const ghost = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-900/80 px-4 text-xs font-bold tracking-wider text-zinc-200 uppercase transition hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-9";

const mb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const WHY: Record<NonNullable<GifResult["why"]>, string> = {
  unsupported: "Este navegador não converte GIF em vídeo (use Chrome ou Edge para isso). O GIF fica, mas as cartas paradas passam a mostrar só o primeiro quadro.",
  transparent: "O GIF tem partes transparentes, que o vídeo não guarda. O GIF fica, e as cartas paradas mostram só o primeiro quadro.",
  bigger: "O vídeo não ficou menor que o GIF. O GIF fica, e as cartas paradas mostram só o primeiro quadro.",
  still: "O GIF tem um quadro só: vira uma imagem comum.",
};

/**
 * Converte um GIF da arte da carta em vídeo e mostra o original e o resultado lado a lado antes de enviar.
 * Quem decide é o admin: "Usar vídeo" ou "Manter GIF". Em qualquer caso sobe também o quadro parado, que as grades mostram.
 * `gifUrl`: o GIF já está no R2 (arte antiga); mantido, ele não sobe de novo.
 */
export function GifOptimizer({ gif, gifUrl, onDone, onCancel }: { gif: Blob; gifUrl?: string; onDone: (layer: Pick<ArtLayer, "url" | "anim">) => void; onCancel: () => void }) {
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<GifResult>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<{ gif: string; video?: string }>();
  const first = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);

  useEffect(() => {
    back.current = document.activeElement;
    let off = false;
    const gifUrl = URL.createObjectURL(gif);
    let videoUrl: string | undefined;
    gifToVideo(gif, (p) => !off && setProgress(p))
      .then((r) => {
        if (off) return;
        if (r.video) videoUrl = URL.createObjectURL(r.video);
        setUrls({ gif: gifUrl, video: videoUrl });
        setResult(r);
      })
      .catch((e: Error) => !off && setError(`Não foi possível converter: ${e.message}`));
    return () => {
      off = true;
      URL.revokeObjectURL(gifUrl);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [gif]);

  useEffect(() => { if (result || error) first.current?.focus(); }, [result, error]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) onCancel(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [busy, onCancel]);

  const send = async (useVideo: boolean) => {
    if (!result) return;
    setBusy(true);
    try {
      const file = (b: Blob, name: string) => new File([b], name, { type: b.type });
      const [url, anim] = await Promise.all([
        api.upload("players", file(result.poster, "quadro.webp")),
        result.why === "still" ? undefined
          : useVideo && result.video ? api.upload("players", file(result.video, "arte.mp4"))
          : gifUrl ?? api.upload("players", file(gif, "arte.gif")),
      ]);
      onDone(anim ? { url, anim } : { url });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  const ratio = result?.video ? gif.size / result.video.size : 0;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="gif-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="noir-glass-strong flex max-h-full w-full max-w-3xl flex-col gap-4 overflow-y-auto rounded-2xl p-5">
        <h2 id="gif-title" className="font-display text-lg font-extrabold tracking-widest text-zinc-100 uppercase">Otimizar GIF</h2>
        {!result && !error && (
          <div className="flex flex-col gap-2" role="status">
            <p className="text-sm text-zinc-300">Convertendo em vídeo, quadro a quadro… {Math.round(progress * 100)}%</p>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-800"><div className="h-full origin-left bg-zinc-100 transition-transform" style={{ transform: `scaleX(${progress})` }} /></div>
          </div>
        )}
        {error && <p className="text-sm text-red-300" role="alert">{error}</p>}
        {result && urls && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <figure className="flex flex-col gap-2">
                <img src={urls.gif} alt="GIF original" className="aspect-square w-full rounded-xl bg-zinc-950 object-contain" />
                <figcaption className="text-xs text-zinc-400">GIF original · {mb(gif.size)}</figcaption>
              </figure>
              {urls.video && result.video ? (
                <figure className="flex flex-col gap-2">
                  <video src={urls.video} autoPlay loop muted playsInline aria-label="Vídeo convertido" className="aspect-square w-full rounded-xl bg-zinc-950 object-contain" />
                  <figcaption className="text-xs text-zinc-400">Vídeo · {mb(result.video.size)} <b className="text-zinc-100">({ratio.toFixed(1).replace(".", ",")}× menor)</b></figcaption>
                </figure>
              ) : (
                <p className="self-center text-sm text-zinc-300">{WHY[result.why!]}</p>
              )}
            </div>
            {result.video && <p className="text-xs text-zinc-400">Compare os dois. O vídeo toca nas cartas em foco; nas grades aparece o primeiro quadro parado.</p>}
          </>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={ghost} disabled={busy} onClick={onCancel} ref={error ? first : undefined}>Cancelar</button>
          {result?.video && <button type="button" className={ghost} disabled={busy} onClick={() => void send(false)}>Manter GIF</button>}
          {result && (
            <button type="button" ref={first} className={primaryBtn} disabled={busy} onClick={() => void send(!!result.video)}>
              {busy ? "Enviando…" : result.video ? "Usar vídeo" : result.why === "still" ? "Usar imagem" : "Manter GIF"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

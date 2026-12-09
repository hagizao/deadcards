import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../lib/data";
import { frameOf, gifToVideo, type GifResult } from "../lib/gifVideo";
import type { ArtLayer } from "../lib/types";
import { primaryBtn } from "../lib/ui";

const ghost = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg bg-zinc-900/80 px-4 text-xs font-bold tracking-wider text-zinc-200 uppercase transition hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-9";

const mb = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const WHY: Record<NonNullable<GifResult["why"]>, string> = {
  unsupported: "Este navegador não converte animação em vídeo (use Chrome ou Edge para isso). O original fica, mas as cartas paradas passam a mostrar só o quadro de capa.",
  bigger: "O vídeo não ficou menor que o original. O original fica, e as cartas paradas mostram só o quadro de capa.",
  still: "A animação tem um quadro só: vira uma imagem comum.",
};

export type GifBatch = { step: string; auto: boolean; onAuto: (auto: boolean) => void; onStop: () => void };

/**
 * Converte um GIF da arte da carta em vídeo e mostra o original e o resultado lado a lado antes de enviar.
 * Quem decide é o admin: "Usar vídeo" ou "Manter GIF". Em qualquer caso sobe também o quadro de capa, que as grades mostram,
 * e o admin escolhe qual quadro do GIF vira a capa.
 * GIF com transparência vira WebM com transparência; o GIF fica guardado como `fallback` para o Safari.
 * `gifUrl`: o GIF já está no R2 (arte antiga); ele não sobe de novo.
 * `batch`: otimizando várias cartas em fila ("Otimizar todas" no Editor). Com `auto`, usa o vídeo sozinho quando ele sai menor.
 */
export function GifOptimizer({ gif, gifUrl, onDone, onCancel, batch }: { gif: Blob; gifUrl?: string; onDone: (layer: Pick<ArtLayer, "url" | "anim" | "fallback">) => void; onCancel: () => void; batch?: GifBatch }) {
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<GifResult>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<{ gif: string; poster: string; video?: string }>();
  const [cover, setCover] = useState<{ index: number; blob: Blob; url: string }>();
  const first = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);
  const wanted = useRef(0);

  useEffect(() => {
    back.current = document.activeElement;
    let off = false;
    const gifUrl = URL.createObjectURL(gif);
    let videoUrl: string | undefined;
    let posterUrl: string | undefined;
    gifToVideo(gif, (p) => !off && setProgress(p))
      .then((r) => {
        if (off) return;
        if (r.video) videoUrl = URL.createObjectURL(r.video);
        posterUrl = URL.createObjectURL(r.poster);
        setUrls({ gif: gifUrl, poster: posterUrl, video: videoUrl });
        setResult(r);
      })
      .catch((e: Error) => !off && setError(`Não foi possível converter: ${e.message}`));
    return () => {
      off = true;
      URL.revokeObjectURL(gifUrl);
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (posterUrl) URL.revokeObjectURL(posterUrl);
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [gif]);
  useEffect(() => () => { if (cover) URL.revokeObjectURL(cover.url); }, [cover]);

  useEffect(() => { if (result || error) first.current?.focus(); }, [result, error]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) onCancel(); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [busy, onCancel]);

  const pickCover = async (index: number) => {
    wanted.current = index;
    const blob = await frameOf(gif, index);
    if (wanted.current !== index) return;
    setCover({ index, blob, url: URL.createObjectURL(blob) });
  };

  const send = async (useVideo: boolean) => {
    if (!result) return;
    setBusy(true);
    try {
      const file = (b: Blob, name: string) => new File([b], name, { type: b.type });
      const original = () => gifUrl ?? api.upload("players", file(gif, gif.type === "image/webp" ? "arte.webp" : "arte.gif"));
      const video = useVideo && result.video;
      const [url, anim, fallback] = await Promise.all([
        api.upload("players", file(cover?.blob ?? result.poster, "quadro.webp")),
        result.why === "still" ? undefined : video ? api.upload("players", file(video, result.transparent ? "arte.webm" : "arte.mp4")) : original(),
        video && result.transparent ? original() : undefined,
      ]);
      onDone({ url, ...(anim ? { anim } : {}), ...(fallback ? { fallback } : {}) });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  // fila no automático: assim que a conversão termina, segue sozinho. Vale a escolha de quando este item abriu,
  // então marcar a caixa no meio de uma comparação não envia a carta que está na tela
  const [auto] = useState(() => !!batch?.auto);
  const autoSent = useRef(false);
  useEffect(() => {
    if (!auto || !result || autoSent.current) return;
    autoSent.current = true;
    void send(!!result.video);
    // send muda a cada render; só a chegada do resultado importa aqui
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, result]);

  const ratio = result?.video ? gif.size / result.video.size : 0;
  const frames = result?.frames ?? 1;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-labelledby="gif-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="noir-glass-strong flex max-h-full w-full max-w-3xl flex-col gap-4 overflow-y-auto rounded-2xl p-5">
        <div className="flex flex-col gap-1">
          <h2 id="gif-title" className="font-display text-lg font-extrabold tracking-widest text-zinc-100 uppercase">Otimizar animação</h2>
          {batch && <p className="text-xs text-zinc-400">{batch.step}</p>}
        </div>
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
                <img src={urls.gif} alt="Animação original" className="aspect-square w-full rounded-xl bg-zinc-950 object-contain" />
                <figcaption className="text-xs text-zinc-400">Original · {mb(gif.size)}</figcaption>
              </figure>
              {urls.video && result.video ? (
                <figure className="flex flex-col gap-2">
                  <video src={urls.video} autoPlay loop muted playsInline aria-label="Vídeo convertido" className="aspect-square w-full rounded-xl bg-zinc-950 object-contain" />
                  <figcaption className="text-xs text-zinc-400">
                    Vídeo{result.transparent ? " com transparência" : ""} · {mb(result.video.size)} <b className="text-zinc-100">({ratio.toFixed(1).replace(".", ",")}× menor)</b>
                  </figcaption>
                </figure>
              ) : (
                <p className="self-center text-sm text-zinc-300">{WHY[result.why!]}</p>
              )}
            </div>
            {frames > 1 && (
              <div className="flex flex-wrap items-center gap-4">
                <img src={cover?.url ?? urls.poster} alt="Quadro de capa" className="size-20 shrink-0 rounded-lg bg-zinc-950 object-cover" />
                <label className="flex min-w-48 flex-1 flex-col gap-2 text-xs text-zinc-400">
                  <span>Quadro de capa, o que as grades mostram parado: <b className="text-zinc-100">{(cover?.index ?? 0) + 1} de {frames}</b></span>
                  <span className="flex min-h-11 items-center sm:min-h-6">
                    <input type="range" min={0} max={frames - 1} value={cover?.index ?? 0} disabled={busy} onChange={(e) => void pickCover(Number(e.target.value))} className="w-full cursor-pointer accent-zinc-100 disabled:cursor-not-allowed" />
                  </span>
                </label>
              </div>
            )}
            {result.video && (
              <p className="text-xs text-zinc-400">
                Compare os dois. O vídeo toca nas cartas em foco; nas grades aparece o quadro de capa parado.
                {result.transparent && " No Safari e no iPhone, que não mostram a transparência do vídeo, toca o original."}
              </p>
            )}
          </>
        )}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {batch && (
            <label className="mr-auto flex min-h-11 cursor-pointer items-center gap-2 text-xs text-zinc-300 sm:min-h-9">
              <input type="checkbox" checked={batch.auto} onChange={(e) => batch.onAuto(e.target.checked)} className="size-4 accent-zinc-100" />
              Usar o vídeo nas próximas sem perguntar
            </label>
          )}
          {batch && <button type="button" className={ghost} disabled={busy} onClick={batch.onStop}>Parar</button>}
          <button type="button" className={ghost} disabled={busy} onClick={onCancel} ref={error ? first : undefined}>{batch ? "Pular" : "Cancelar"}</button>
          {result?.video && <button type="button" className={ghost} disabled={busy} onClick={() => void send(false)}>Manter original</button>}
          {result && (
            <button type="button" ref={first} className={primaryBtn} disabled={busy} onClick={() => void send(!!result.video)}>
              {busy ? "Enviando…" : result.video ? "Usar vídeo" : result.why === "still" ? "Usar imagem" : "Manter original"}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

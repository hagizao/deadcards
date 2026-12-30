import { useEffect, useRef, useState } from "react";
import { useT } from "../../lib/i18n";
import { widgetUrl } from "../../lib/idle/live";
import { WIDGET } from "../../lib/idle/widgetText";
import { PixelButton, pixelBtn } from "./pixel";
import type { CastLink } from "./useCaster";

/** Ajustes: o link do widget para o OBS. */
export function WidgetLink({ link, guest }: { link: CastLink; guest: boolean }) {
  const t = useT(WIDGET), box = useRef<HTMLInputElement>(null), [copied, setCopied] = useState(false), [wave, setWave] = useState(true), url = link.key ? `${location.origin}${widgetUrl(link.key)}${wave ? "" : "?wave=0"}` : "";
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  // sem permissão para copiar, o link fica selecionado para a pessoa copiar
  const copy = () => void navigator.clipboard.writeText(url).then(() => setCopied(true), () => { box.current?.focus(); box.current?.select(); });
  return (
    <section className="flex flex-col gap-3 p-4 pixel-slot">
      <h3 className="text-px-gold">{t.title}</h3>
      <p className="text-pretty">{t.text}</p>
      {guest ? <p className="text-pretty text-px-dim">{t.guest}</p> : !url ? <PixelButton className="self-start" disabled={link.key === undefined} onClick={link.make}>{t.make}</PixelButton> : <>
        <p className="text-pretty text-px-dim">{t.how}</p>
        <input ref={box} readOnly aria-label={t.label} value={url} onFocus={(e) => e.currentTarget.select()} className="min-h-11 w-full min-w-0 bg-px-ink px-3 text-px-dim focus-visible:outline-4 focus-visible:outline-zinc-100" />
        <label className="flex min-h-11 cursor-pointer items-center gap-3"><input type="checkbox" checked={wave} onChange={(e) => setWave(e.target.checked)} className="size-5 accent-px-gold focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100" />{t.wave}</label>
        <div className="flex flex-wrap gap-3">
          <PixelButton gold onClick={copy}><span aria-live="polite">{copied ? t.copied : t.copy}</span></PixelButton>
          <a href={url} target="_blank" rel="noreferrer" className={pixelBtn}>{t.open}</a>
          <PixelButton onClick={link.make}>{t.swap}</PixelButton>
        </div>
        <p className="text-pretty text-px-dim">{t.swapHint}</p>
      </>}
      {link.failed && <p role="alert" className="text-amber-200">{t.failed}</p>}
    </section>
  );
}

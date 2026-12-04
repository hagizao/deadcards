import { useEffect, useId, useRef, type ReactNode } from "react";
import { strings, useT } from "../lib/i18n";
import { pill } from "../lib/ui";

const S = strings({ pt: { close: "Fechar" }, en: { close: "Close" }, es: { close: "Cerrar" } });

/** Janela nativa: teclado, foco preso no conteúdo e retorno ao controle de origem. */
export function Dialog({ title, busy = false, onClose, children }: { title: string; busy?: boolean; onClose: () => void; children: ReactNode }) {
  const t = useT(S);
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (opener?.isConnected) opener.focus(); };
  }, []);
  return <dialog ref={ref} aria-labelledby={id} onClose={onClose} onCancel={(event) => { if (busy) event.preventDefault(); }}
    className="m-auto max-h-[calc(100dvh-2rem)] w-[min(64rem,calc(100%-2rem))] max-w-none rounded-3xl bg-zinc-900 p-0 text-zinc-100 backdrop:bg-zinc-950/80">
    <div className="flex flex-col gap-5 p-4 sm:p-6">
      <header className="flex items-start justify-between gap-3"><h2 id={id} className="font-display text-xl text-dl-text">{title}</h2><button type="button" disabled={busy} onClick={onClose} className={`${pill(false)} shrink-0 disabled:cursor-wait disabled:opacity-50`}>{t.close}</button></header>
      {children}
    </div>
  </dialog>;
}

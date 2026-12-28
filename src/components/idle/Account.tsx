import { useLocale, useT } from "../../lib/i18n";
import { levelOf } from "../../lib/idle/level";
import { spotLabel } from "../../lib/idle/places";
import type { Save } from "../../lib/idle/save";
import type { Sync, SyncState } from "../../lib/idle/sync";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, pixelBtn } from "./pixel";

/** Onde o progresso está guardado. Só o visitante ganha um botão; com login é uma linha discreta. */
export function AccountNote({ state }: { state: SyncState }) {
  const t = useT(IDLE).account;
  if (state === "loading" || typeof state === "object" || state === "elsewhere") return null;
  if (state === "guest") return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-pixel text-pixel text-px-dim xl:ml-auto xl:shrink-0 xl:flex-col xl:items-start">
      <span className="text-shadow-pixel">{t.guest}</span><a href="/login" className={`${pixelBtn} text-dl-text`}>{t.login}</a>
    </p>
  );
  return (
    <p role="status" className="flex shrink-0 items-center gap-2 font-pixel text-pixel text-shadow-pixel xl:ml-auto">
      <span aria-hidden className={`size-2.5 ${state === "failed" ? "bg-px-apple-light" : state === "saving" ? "bg-px-gold" : "bg-emerald-400"}`} />
      <span className={state === "failed" ? "text-px-apple-light" : "text-dl-text"}>{state === "failed" ? t.failed : state === "saving" ? t.saving : t.saved}</span>
    </p>
  );
}

/** Por cima do palco quando a pessoa precisa decidir: o jogo abriu em outro lugar, ou há dois progressos. */
export function AccountGate({ state, sync }: { state: SyncState; sync: Sync }) {
  const t = useT(IDLE).account, locale = useLocale();
  if (state !== "elsewhere" && typeof state !== "object") return null;
  const facts = (s: Save) => t.facts(spotLabel(s.far ?? 0), Math.max(1, ...Object.values(s.cards ?? {}).map((c) => levelOf(c.xp))), s.souls.toLocaleString(locale));
  return (
    <div role="alertdialog" aria-label={state === "elsewhere" ? t.elsewhere : t.which} className="absolute inset-x-0 top-0 z-30 flex min-h-120 items-center justify-center bg-px-ink/85 p-4 xl:bottom-0">
      <div className="pixel-panel flex w-full max-w-160 flex-col gap-5 p-5 font-pixel text-pixel text-dl-text">
        <h2 className="font-pixel-display text-pixel-title text-balance">{state === "elsewhere" ? t.elsewhere : t.which}</h2>
        <p className="text-pretty">{state === "elsewhere" ? t.elsewhereText : t.whichText}</p>
        {state === "elsewhere" ? <PixelButton gold className="self-start px-5" onClick={() => sync.playHere()}>{t.playHere}</PixelButton> : (
          <div className="grid gap-4 sm:grid-cols-2">
            {([["cloud", t.there, state.cloud], ["local", t.here, state.local]] as const).map(([key, name, save]) => (
              <div key={key} className="flex flex-col gap-3">
                <PixelButton onClick={() => sync.choose(key)}>{name}</PixelButton>
                <p className="text-pretty text-px-dim">{facts(save)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

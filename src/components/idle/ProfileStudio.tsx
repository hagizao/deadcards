import { motion } from "motion/react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useT } from "../../lib/i18n";
import type { StudioTab } from "../../lib/idle/flairText";
import { showcaseOf, type Front, type Showcase } from "../../lib/idle/front";
import { drawBeam } from "../../lib/idle/furnitureArt";
import { Game } from "../../lib/idle/game";
import { loadSave } from "../../lib/idle/save";
import { Sync } from "../../lib/idle/sync";
import { IDLE } from "../../lib/idle/text";
import { easeOut } from "../../lib/ui";
import { AccountGate, AccountNote } from "./Account";
import { PixelButton } from "./pixel";
import { Studio } from "./StudioDialog";
import { Texture } from "./Texture";
import { Wood } from "./WoodDialog";

/**
 * Personalizar na própria página de perfil: um painel ao lado (no celular, embaixo), sem cobrir a carta. A página é a prévia.
 * O progresso é o mesmo do jogo e grava pelo mesmo caminho (Sync), então o jogo aberto em outra aba para, como já acontece entre duas abas dele.
 */
export function ProfileStudio({ onShow, onTry, onTab, onClose }: { /** O perfil mudou. */ onShow: (show: Showcase) => void; onTry: (front: Front | null) => void; onTab: (tab: StudioTab) => void; onClose: () => void }) {
  const t = useT(IDLE), ref = useRef<HTMLElement>(null);
  const [game] = useState(() => new Game(loadSave())), [sync] = useState(() => new Sync(game));
  const view = useSyncExternalStore(game.subscribe, game.getView), cloud = useSyncExternalStore(sync.subscribe, sync.getState), { save } = view;
  useEffect(() => { sync.start(); return () => sync.stop(); }, [sync]);
  // antes de a conta responder, o que está neste navegador pode ser velho
  const ready = cloud !== "loading" && cloud !== "guest" && cloud !== "elsewhere" && typeof cloud !== "object";
  useEffect(() => { const show = ready && showcaseOf(save); if (show) onShow(show); }, [ready, save, onShow]);
  useEffect(() => () => onTry(null), [onTry]);
  useEffect(() => {
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }); };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open]")) onClose(); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [onClose]);
  // fora da página: lá dentro o menu de baixo do celular ficaria por cima
  return createPortal(
    <motion.aside ref={ref} role="dialog" aria-label={t.studio.title} tabIndex={-1} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: easeOut }}
      className="fixed inset-x-2 bottom-2 z-50 h-[56dvh] outline-none lg:top-24 lg:right-4 lg:left-auto lg:h-auto lg:w-md">
      <div className="pixel-panel isolate flex h-full flex-col font-pixel text-pixel text-dl-text pixel-tan">
        <header className="relative isolate flex shrink-0 items-center justify-between gap-4 px-4 pt-2 pb-5">
          <Texture draw={drawBeamHere} />
          <h2 className="min-w-0 font-pixel-display text-pixel-title text-balance text-px-gold text-shadow-pixel">{t.studio.open}</h2>
          <PixelButton onClick={onClose}>{t.close}</PixelButton>
        </header>
        <div className="relative isolate flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4">
          <Wood />
          {ready || cloud === "guest" ? <Studio game={game} view={view} guest={cloud === "guest"} onTry={onTry} onTab={onTab} /> : cloud === "loading" && <p role="status" className="text-shadow-pixel">{t.studio.loading}</p>}
          {/* no celular o espaço é da lista: ali só aparece quando não está salvando */}
          <div className={cloud === "failed" ? "" : "max-lg:hidden"}><AccountNote state={cloud === "guest" ? "loading" : cloud} /></div>
        </div>
        <AccountGate state={cloud} sync={sync} />
      </div>
    </motion.aside>,
    document.body,
  );
}
const drawBeamHere: Parameters<typeof Texture>[0]["draw"] = (g, box, time, calm) => drawBeam(g, box.w, box.h, time, calm);

import { useT } from "../../lib/i18n";
import { personOf } from "../../lib/cardKinds";
import { LOAN } from "../../lib/idle/loanText";
import { heroFace, type HeroSkin } from "../../lib/idle/render";
import type { Player } from "../../lib/types";
import { PixelButton, pixelBtn } from "./pixel";
import { PixelDialog } from "./PixelDialog";

/** Depois da primeira run: quem já está no time, as vagas que faltam e, para quem não tem cartas, onde conseguir. */
export function LoanDialog({ cards, skins, players, owned, guest, onSwap, onReady, onClose }: { cards: (Player | undefined)[]; skins: HeroSkin[]; players: Player[]; /** `null` enquanto a coleção chega. */ owned: ReadonlySet<string> | null; guest: boolean; onSwap: (seat: number) => void; onReady: () => void; onClose: () => void }) {
  const t = useT(LOAN), have = Math.min(3, new Set(players.filter((p) => owned?.has(p.id)).map(personOf)).size), link = `${pixelBtn} pixel-btn-gold text-px-ink`;
  return (
    <PixelDialog title={t.title} onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-5">
          <p className="text-pretty">{t.over}</p>
          {!owned ? <p role="status" className="text-px-dim">{t.loading}</p> : guest ? (
            <div className="flex flex-col items-start gap-4"><p className="text-pretty text-px-gold">{t.guest}</p><a href="/login" className={link}>{t.login}</a></div>
          ) : <>
            <ul className="flex flex-col gap-3">
              {cards.map((c, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <span className="shrink-0 pixel-slot"><img src={heroFace(skins[i])} alt="" className="h-12 w-10.5 pixelated" /></span>
                  <span className={`min-w-0 flex-1 truncate ${c ? "" : "text-px-dim"}`}>{c?.name ?? t.vacant}</span>
                  {(c || have > cards.filter(Boolean).length) && <PixelButton gold={!c} label={`${c ? t.change : t.choose}: ${c?.name ?? `${t.vacant} ${i + 1}`}`} onClick={() => onSwap(i)}>{c ? t.change : t.choose}</PixelButton>}
                </li>
              ))}
            </ul>
            {have < 3 && <div className="flex flex-col items-start gap-4"><p className="text-pretty text-px-gold">{t.short(have)}</p><a href="/redeem" className={link}>{t.redeem}</a></div>}
            {cards.every(Boolean) && <PixelButton gold className="self-start px-5" onClick={() => { close(); onReady(); }}>{t.go}</PixelButton>}
          </>}
        </div>
      )}
    </PixelDialog>
  );
}

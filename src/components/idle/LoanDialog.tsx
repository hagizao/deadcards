import { useT } from "../../lib/i18n";
import { peopleIn, type Crew } from "../../lib/idle/loan";
import { LOAN } from "../../lib/idle/loanText";
import { heroFace, type HeroSkin } from "../../lib/idle/render";
import type { Player } from "../../lib/types";
import { PixelButton, pixelBtn } from "./pixel";
import { PixelDialog } from "./PixelDialog";

export const LentBadge = ({ className = "" }: { className?: string }) => <span className={`w-fit max-w-full bg-px-ink px-2 font-pixel text-pixel text-px-gold ${className}`}>{useT(LOAN).badge}</span>;

/** O aviso resumido e o botão que abre o aviso inteiro. */
export function LoanNote({ names, onMore, className = "" }: { names: string[]; onMore: () => void; className?: string }) {
  const t = useT(LOAN);
  return <div className={`flex flex-wrap items-center gap-x-5 gap-y-3 ${className}`}><p className="text-pretty">{t.note(names)}</p><PixelButton onClick={onMore}>{t.more}</PixelButton></div>;
}

/** Quais cartas são emprestadas, até quando e como conseguir as próprias. Com três jogadores na coleção, a hora de escolher o time. */
export function LoanDialog({ crew: { cards, lent, owing }, skins, players, owned, guest, onSwap, onReady, onClose }: { crew: Crew; skins: HeroSkin[]; players: Player[]; /** `null` enquanto não dá para saber. */ owned: ReadonlySet<string> | null; guest: boolean; onSwap: (seat: number) => void; /** Ausente no meio de uma run: não há para onde sair. */ onReady?: () => void; onClose: () => void }) {
  const t = useT(LOAN), link = `${pixelBtn} text-dl-text`, names = cards.flatMap((c, i) => (c && lent[i] ? [c.name] : [])), swap = !names.length && !!owned, have = owned ? peopleIn(players, owned) : 0, waiting = !owned && !names.length;
  return (
    <PixelDialog title={names.length ? t.lentTitle : t.title} onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-5">
          {waiting ? <p role="status" className="text-px-dim">{t.loading}</p> : <>
            <p className="text-pretty">{names.length ? t.about(names) : t.over}</p>
            <ul className="flex flex-col gap-3">
              {cards.map((c, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <span className="shrink-0 pixel-slot"><img src={heroFace(skins[i])} alt="" className="h-12 w-10.5 pixelated" /></span>
                  <span className={`min-w-0 flex-1 truncate ${c ? "" : "text-px-dim"}`}>{c?.name ?? t.vacant}</span>
                  {lent[i] && <LentBadge />}
                  {swap && <PixelButton gold={!c} label={`${c ? t.change : t.choose}: ${c?.name ?? `${t.vacant} ${i + 1}`}`} onClick={() => onSwap(i)}>{c ? t.change : t.choose}</PixelButton>}
                </li>
              ))}
            </ul>
            {names.length > 0 && <>
              {(guest || owned) && <p className="text-pretty text-px-gold">{guest ? t.guest : have < 3 ? t.short(have) : t.ready}</p>}
              <p className="text-pretty text-px-dim">{t.after}</p>
            </>}
            <div className="flex flex-wrap gap-4">
              {!owing && onReady && <PixelButton gold className="px-5" onClick={() => { close(); onReady(); }}>{t.go}</PixelButton>}
              {names.length > 0 && have < 3 && <a href={guest ? "/login" : "/redeem"} className={link}>{guest ? t.login : t.redeem}</a>}
            </div>
          </>}
        </div>
      )}
    </PixelDialog>
  );
}

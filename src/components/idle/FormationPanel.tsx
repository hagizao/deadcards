import { useState } from "react";
import { ScaledCard } from "../CardPicker";
import { useT } from "../../lib/i18n";
import { FORMATIONS, SEATS as SPOTS, orderOf, type FormationKey } from "../../lib/idle/engine";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { IDLE } from "../../lib/idle/text";
import type { Player } from "../../lib/types";
import { PixelButton, pixelBtn } from "./pixel";

/** Marcas da formação, com a frente à direita, como no palco. */
export const Marks = ({ shape, big }: { shape: FormationKey; big?: boolean }) => (
  <span aria-hidden className={`flex flex-row-reverse items-center ${big ? "h-9 gap-2" : "h-6 gap-1.5"}`}>
    {shape.split("-").map((n, line) => (
      <span key={line} className={`flex flex-col ${big ? "gap-2" : "gap-1.5"}`}>{Array.from({ length: Number(n) }, (_, i) => <span key={i} className={`${big ? "size-3.5" : "size-2"} ${line === 0 ? "bg-current" : "bg-current/55"}`} />)}</span>
    ))}
  </span>
);

/** Barra com a forma do time; aberta, mostra quem fica em qual linha, com a carta de cada um. Clicar na carta abre ela em destaque; mudar só com o time no acampamento. */
export function FormationPanel({ game, view, cards, heroes, onOpenCard, onSwap }: { game: Game; view: View; cards: (Player | undefined)[]; heroes: HeroInfo[]; onOpenCard: (id: string) => void; onSwap: (hero: number) => void }) {
  const t = useT(IDLE);
  const [open, setOpen] = useState(false);
  const [picked, setHeld] = useState<number | null>(null);
  const camp = view.phase === "dead", held = camp ? picked : null, formation = view.save.formation ?? { key: "1-1-1" as const }, order = orderOf(heroes, formation), spots = SPOTS[formation.key], lines = formation.key.split("-").length;
  const move = (seat: number) => {
    if (held === null) { setHeld(seat); return; }
    setHeld(null);
    if (held === seat) return;
    const next = [...order];
    [next[held], next[seat]] = [next[seat], next[held]];
    game.edit((s) => ({ ...s, formation: { key: formation.key, order: next } }));
  };
  return (
    <section className="pixel-panel flex flex-col gap-4 p-3 sm:px-4" aria-labelledby="idle-formation">
      {/* recolhida: só a forma do time; as cartas abrem quando a pessoa quer mexer */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h2 id="idle-formation" className="font-pixel text-pixel text-dl-text">{t.formation}: <span className="text-px-gold">{t.formations[formation.key]}</span></h2>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-3 sm:justify-end">
          <div role="group" aria-label={t.formation} className="flex w-full gap-3 sm:w-auto">
            {FORMATIONS.map((key) => (
              <PixelButton key={key} pressed={formation.key === key} disabled={!camp} label={t.formations[key]} className="flex-1 sm:w-16 sm:flex-none" onClick={() => { setHeld(null); game.edit((s) => ({ ...s, formation: { ...s.formation, key } })); }}><Marks shape={key} /></PixelButton>
            ))}
          </div>
          <button type="button" aria-expanded={open} aria-controls="idle-cards" onClick={() => { setHeld(null); setOpen(!open); }} className={`${pixelBtn} w-full text-dl-text sm:w-auto xl:hidden`}>
            {open ? t.hideCards : t.showCards}
            <svg viewBox="0 0 7 4" aria-hidden className={`h-2 w-3.5 fill-current ${open ? "rotate-180" : ""}`} shapeRendering="crispEdges"><path d="M0 0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" /></svg>
          </button>
        </div>
      </div>

      {/* na gaveta do desktop as cartas ficam sempre abertas */}
      <div id="idle-cards" className={`flex-col gap-4 ${open ? "flex" : "hidden xl:flex"}`}>
      <p className="font-pixel text-pixel text-pretty text-px-dim">{camp ? t.formationHint : t.locked}</p>
      {/* da retaguarda à frente, como no palco; as três cartas ficam sempre lado a lado, para a altura não mudar com a formação */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6">
        {Array.from({ length: lines }, (_, i) => lines - 1 - i).map((line) => {
          const seats = spots.map((s, seat) => ({ ...s, seat })).filter((s) => s.line === line);
          return (
            <div key={line} role="group" aria-label={t.lines(line, lines)} className="flex min-w-0 flex-col gap-4" style={{ gridColumn: `span ${seats.length}` }}>
              <div className="flex gap-3 sm:gap-6">
                {seats.map(({ seat }) => {
                  const hero = order[seat], card = cards[hero], down = view.heroes[hero]?.dead && !camp;
                  return (
                    <div key={seat} className="flex min-w-0 flex-1 flex-col items-stretch gap-3">
                      <div className={`mx-auto w-full max-w-40 transition-opacity ${down ? "opacity-45" : ""} ${held === seat ? "outline-4 outline-offset-2 outline-px-gold" : ""}`}>
                        {card ? <ScaledCard player={card} onOpen={() => onOpenCard(card.id)} /> : <div className="mx-auto flex aspect-295/430 w-full max-w-[295px] items-center justify-center font-pixel-display text-pixel-title text-px-dim pixel-slot">?</div>}
                      </div>
                      <PixelButton className="px-1!" pressed={held === seat} disabled={!camp} label={t.seat(heroes[hero].name, t.lines(line, lines))} onClick={() => move(seat)}>{held !== null && held !== seat ? t.here : t.move}</PixelButton>
                      <PixelButton className="px-1!" disabled={!camp} label={`${t.swap}: ${heroes[hero].name}`} onClick={() => onSwap(hero)}>{t.swapShort}</PixelButton>
                    </div>
                  );
                })}
              </div>
              <p className={`border-t-4 pt-2 text-center font-pixel text-pixel ${line === 0 ? "border-px-gold text-px-gold" : "border-px-rim text-px-dim"}`}>{t.lines(line, lines)}</p>
            </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { ScaledCard } from "../CardPicker";
import { useT } from "../../lib/i18n";
import { FORMATIONS, SEATS as SPOTS, orderOf, type FormationKey } from "../../lib/idle/engine";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { IDLE } from "../../lib/idle/text";
import type { Player } from "../../lib/types";
import { PixelButton } from "./pixel";

/** Marcas da formação, com a frente à direita, como no palco. */
const Marks = ({ shape }: { shape: FormationKey }) => (
  <span aria-hidden className="flex h-8 flex-row-reverse items-center gap-2">
    {shape.split("-").map((n, line) => (
      <span key={line} className="flex flex-col gap-2">{Array.from({ length: Number(n) }, (_, i) => <span key={i} className={`size-3 ${line === 0 ? "bg-px-gold" : "bg-zinc-400"}`} />)}</span>
    ))}
  </span>
);

/** Quem fica em qual linha, com a carta de cada um. Clicar na carta abre ela em destaque; mudar só com o time no acampamento. */
export function FormationPanel({ game, view, cards, heroes, onOpenCard, onSwap }: { game: Game; view: View; cards: (Player | undefined)[]; heroes: HeroInfo[]; onOpenCard: (id: string) => void; onSwap: (hero: number) => void }) {
  const t = useT(IDLE);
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
    <section className="flex flex-col gap-5 p-4 pixel-panel sm:p-6" aria-labelledby="idle-formation">
      <div className="flex flex-col gap-2">
        <h2 id="idle-formation" className="font-pixel-display text-pixel-title text-dl-text">{t.formation}</h2>
        <p className="max-w-3xl font-pixel text-pixel text-pretty text-zinc-400">{camp ? t.formationHint : t.locked}</p>
      </div>
      <div className="flex flex-col gap-6 lg:flex-row">
      <div role="group" aria-label={t.formation} className="grid shrink-0 grid-cols-3 gap-4 lg:w-48 lg:grid-cols-1 lg:content-start">
        {FORMATIONS.map((key) => (
          <PixelButton key={key} pressed={formation.key === key} disabled={!camp} label={t.formations[key]} className="flex-col py-3" onClick={() => { setHeld(null); game.edit((s) => ({ ...s, formation: { ...s.formation, key } })); }}>
            <span className="flex items-center justify-center px-4 py-2 pixel-slot"><Marks shape={key} /></span>
            <span className="hidden sm:inline">{t.formations[key]}</span>
          </PixelButton>
        ))}
      </div>

      {/* da retaguarda à frente, como no palco; as três cartas ficam sempre lado a lado, para a altura não mudar com a formação */}
      <div className="grid min-w-0 flex-1 grid-cols-3 gap-3 sm:gap-6">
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
                        {card ? <ScaledCard player={card} onOpen={() => onOpenCard(card.id)} /> : <div className="mx-auto flex aspect-295/430 w-full max-w-[295px] items-center justify-center font-pixel-display text-pixel-title text-zinc-400 pixel-slot">?</div>}
                      </div>
                      <PixelButton className="px-1!" pressed={held === seat} disabled={!camp} label={t.seat(heroes[hero].name, t.lines(line, lines))} onClick={() => move(seat)}>{held !== null && held !== seat ? t.here : t.move}</PixelButton>
                      <PixelButton className="px-1!" disabled={!camp} label={`${t.swap}: ${heroes[hero].name}`} onClick={() => onSwap(hero)}>{t.swapShort}</PixelButton>
                    </div>
                  );
                })}
              </div>
              <p className={`border-t-4 pt-2 text-center font-pixel text-pixel ${line === 0 ? "border-px-gold text-px-gold" : "border-dl-bevel-from text-zinc-400"}`}>{t.lines(line, lines)}</p>
            </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}

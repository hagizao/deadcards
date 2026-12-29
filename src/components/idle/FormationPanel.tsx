import { useState, type ReactNode } from "react";
import { ScaledCard } from "../CardPicker";
import { useT } from "../../lib/i18n";
import { FORMATIONS, SEATS as SPOTS, orderOf, type FormationKey } from "../../lib/idle/engine";
import { drawCabinet, drawMap } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { IDLE } from "../../lib/idle/text";
import type { Player } from "../../lib/types";
import { LentBadge } from "./LoanDialog";
import { PixelButton, pixelBtn } from "./pixel";
import { Texture } from "./Texture";

const table = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawCabinet(g, box.w, box.h);
const map = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawMap(g, box.w, box.h);

/** Três bonecos, um por lugar da frente para trás: escudo, rifle e cajado. Olham para a direita, como no palco. */
const BODIES = [
  "M3 0h4v1h1v3H7v1h2v1h1V5h2v7h-1v1h-1v-1H9v2H8v3H6v-3H5v3H3v-3H2V6h1V5h1V4H3z",
  "M3 0h4v2h2v1H8v2H7v1h6v1h1v1H9v2H8v3h1v3H7v-3H5v3H3v-3h1v-3H3V6h1V5H3V3H1V2h2z",
  "M4 0h3v1h1v1h1v3H8v1h2V2h1V1h2v2h-1v14h-1V9H9v3h1v5H2v-4h1V6H2V2h1V1h1z",
];
const PLACES: Record<FormationKey, readonly (readonly [number, number])[]> = { "1-1-1": [[27, 3], [14, 3], [1, 3]], "2-1": [[18, 0], [25, 6], [4, 3]], "1-2": [[25, 3], [3, 0], [10, 6]] };

/** Silhuetas da formação, com a frente à direita. A linha da frente é a mais clara. */
export const Marks = ({ shape }: { shape: FormationKey }) => {
  const front = Number(shape[0]);
  return (
    <svg viewBox="0 0 41 24" aria-hidden className="h-12 w-20.5 shrink-0 overflow-visible" shapeRendering="crispEdges">
      {/* quem está mais ao fundo é desenhado antes, e o contorno de tinta separa quem fica por cima */}
      {PLACES[shape].map(([x, y], i) => ({ x, y, i })).sort((a, b) => a.y - b.y).map(({ x, y, i }) => (
        <path key={i} d={BODIES[i]} transform={`translate(${x} ${y})`} strokeWidth="2" className={`stroke-px-ink [paint-order:stroke] ${i < front ? "fill-current" : "fill-px-face-light"}`} />
      ))}
    </svg>
  );
};

/** Mesa de guerra: a forma do time em cima e o mapa com as cartas embaixo. Aberta, mostra quem fica em qual linha, com a carta de cada um. Clicar na carta abre ela em destaque; mudar só com o time no acampamento. */
export function FormationPanel({ game, view, cards, lent, note, heroes, onOpenCard, onSwap }: { /** Quais cartas são emprestadas, e o aviso sobre elas. */ lent: boolean[]; note?: ReactNode; game: Game; view: View; cards: (Player | undefined)[]; heroes: HeroInfo[]; onOpenCard: (id: string) => void; onSwap: (hero: number) => void }) {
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
    <section className="pixel-panel isolate flex flex-col gap-4 p-4 pixel-tan sm:p-5" aria-labelledby="idle-formation">
      <Texture still draw={table} />
      {/* recolhida: só a forma do time; as cartas abrem quando a pessoa quer mexer */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h2 id="idle-formation" className="flex w-full flex-wrap items-baseline justify-between gap-x-4 font-pixel text-pixel text-dl-text"><span className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel">{t.formation}</span> <span className="text-shadow-pixel">{t.formations[formation.key]}</span></h2>
        <div className="flex flex-1 flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t.formation} className="flex w-full gap-3 sm:w-auto sm:flex-1">
            {FORMATIONS.map((key) => (
              <PixelButton key={key} pressed={formation.key === key} disabled={!camp} label={t.formations[key]} className="flex-1 px-1! py-1.5" onClick={() => { setHeld(null); game.edit((s) => ({ ...s, formation: { ...s.formation, key } })); }}><Marks shape={key} /></PixelButton>
            ))}
          </div>
          <button type="button" aria-expanded={open} aria-controls="idle-cards" onClick={() => { setHeld(null); setOpen(!open); }} className={`${pixelBtn} w-full text-dl-text sm:w-auto xl:hidden`}>
            {open ? t.hideCards : t.showCards}
            <svg viewBox="0 0 7 4" aria-hidden className={`h-2 w-3.5 fill-current ${open ? "rotate-180" : ""}`} shapeRendering="crispEdges"><path d="M0 0h7v1H6v1H5v1H4v1H3V3H2V2H1V1H0z" /></svg>
          </button>
        </div>
      </div>

      {/* na gaveta do desktop as cartas ficam sempre abertas */}
      <div id="idle-cards" className={`relative isolate flex-col gap-4 px-4 pt-5 pb-10 sm:px-5 ${open ? "flex" : "hidden xl:flex"}`}>
      <Texture still draw={map} />
      <p className="font-pixel text-pixel text-pretty text-px-paper-ink">{camp ? t.formationHint : t.locked}</p>
      {note && <div className="font-pixel text-pixel">{note}</div>}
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
                      <div className={`mx-auto w-full max-w-40 transition-opacity ${down ? "opacity-45" : ""} ${held === seat ? "outline-4 outline-offset-2 outline-px-apple" : ""}`}>
                        {card ? <ScaledCard player={card} onOpen={() => onOpenCard(card.id)} /> : <div className="mx-auto flex aspect-295/430 w-full max-w-[295px] items-center justify-center font-pixel-display text-pixel-title text-px-dim pixel-slot">?</div>}
                      </div>
                      {lent[hero] && <LentBadge className="mx-auto" />}
                      <PixelButton className="px-1!" pressed={held === seat} disabled={!camp} label={t.seat(heroes[hero].name, t.lines(line, lines))} onClick={() => move(seat)}>{held !== null && held !== seat ? t.here : t.move}</PixelButton>
                      <PixelButton className="px-1!" disabled={!camp} label={`${t.swap}: ${heroes[hero].name}`} onClick={() => onSwap(hero)}>{t.swapShort}</PixelButton>
                    </div>
                  );
                })}
              </div>
              <p className={`border-t-4 pt-2 text-center font-pixel text-pixel ${line === 0 ? "border-px-apple text-px-apple-dark" : "border-px-paper-dim text-px-paper-dim"}`}>{t.lines(line, lines)}</p>
            </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}

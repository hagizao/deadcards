import { useState, type ReactNode } from "react";
import { ScaledCard } from "../CardPicker";
import { useT } from "../../lib/i18n";
import { FORMATIONS, SEATS as SPOTS, orderOf, type FormationKey } from "../../lib/idle/engine";
import { drawMap } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { IDLE } from "../../lib/idle/text";
import { Rich } from "./Effect";
import type { Player } from "../../lib/types";
import { LentBadge } from "./LoanDialog";
import { FullDialog } from "./FullDialog";
import { Tabs, type TeamTab } from "./Tabs";
import { MENU } from "../../lib/idle/menuText";
import { PixelButton } from "./pixel";
import { Paper, Texture } from "./Texture";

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

/** Mesa de guerra: o mapa com quem fica em qual linha, com a carta de cada um, e a forma do time ao lado. Clicar na carta abre ela em destaque; mudar só com o time no acampamento. */
export function FormationDialog({ free, onGo, onClose, game, view, cards, lent, note, heroes, onOpenCard, onSwap }: { /** Pontos de habilidade por gastar. */ free: number; onGo: (to: TeamTab) => void; onClose: () => void; /** Quais cartas são emprestadas, e o aviso sobre elas. */ lent: boolean[]; note?: ReactNode; game: Game; view: View; cards: (Player | undefined)[]; heroes: HeroInfo[]; onOpenCard: (id: string) => void; onSwap: (hero: number) => void }) {
  const t = useT(IDLE), m = useT(MENU);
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
    <FullDialog title={m.team} onClose={onClose} bar={<Tabs at="formation" badge={{ skills: free }} onGo={onGo} />} side={<>
      <h3 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel">{t.formations[formation.key]}</h3>
      <div role="group" aria-label={t.formation} className="flex gap-3">
        {FORMATIONS.map((key) => (
          <PixelButton key={key} pressed={formation.key === key} disabled={!camp} label={t.formations[key]} className="flex-1 px-1! py-1.5" onClick={() => { setHeld(null); game.edit((s) => ({ ...s, formation: { ...s.formation, key } })); }}><Marks shape={key} /></PixelButton>
        ))}
      </div>
      <Paper quiet seal="#c22a3e"><p className="text-pretty"><Rich paper>{camp ? t.formationHint : t.locked}</Rich></p>{note}</Paper>
    </>}>
      {/* o mapa fica esticado na mesa; da retaguarda à frente, como no palco, com as três cartas sempre lado a lado para a altura não mudar com a formação */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-4 sm:p-6">
      <div className="relative isolate m-auto w-full max-w-4xl shrink-0 px-4 pt-6 pb-10 sm:px-8">
      <Texture still draw={map} />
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
      </div>
    </FullDialog>
  );
}

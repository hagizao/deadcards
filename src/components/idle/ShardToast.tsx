import { useEffect, useRef, useState, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { flair } from "../../lib/idle/flair";
import { flairIcon } from "../../lib/idle/flairArt";
import { FORGE } from "../../lib/idle/forge";
import type { View } from "../../lib/idle/game";
import { playSound } from "../../lib/idle/sound";
import { PLACES } from "../../lib/idle/places";
import { IDLE } from "../../lib/idle/text";
import { LEGEND, rankTier, slotFrame } from "../../lib/idle/view";
import { PieceIcon, PieceName } from "./ForgeDialog";
import { Shard } from "./pixel";

/** Aviso que aparece por sete segundos toda vez que `n` sobe. Fica por cima até das telas abertas. */
function Toast({ n, children }: { n: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), last = useRef(n);
  useEffect(() => {
    const more = n > last.current, el = ref.current;
    last.current = n;
    if (!more || !el) return;
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
    playSound("cosmetic");
    const timer = setTimeout(() => el.matches(":popover-open") && el.hidePopover(), 7000);
    return () => clearTimeout(timer);
  }, [n]);
  return <div ref={ref} popover="manual" role="status" className="pixel-panel inset-x-0 top-auto bottom-6 mx-auto w-fit max-w-[calc(100vw-2rem)] overflow-visible p-4 font-pixel text-pixel text-dl-text pixel-tan">{children}</div>;
}

/** Saiu um estilhaço, quase sempre de um desmanche feito numa tela aberta. */
export function ShardToast({ lucky, shards }: { /** Quantas vezes já saiu um. Comprar ou carregar o save da conta não conta. */ lucky: number; shards: number }) {
  const f = useT(IDLE).forge;
  return <Toast n={lucky}><p className="flex items-center gap-4"><Shard big /><span className="flex flex-col"><span className="text-px-gold">{f.found(shards)}</span>{shards >= FORGE.shards && <span>{f.ready}</span>}</span></p></Toast>;
}

/** O chefão do local caiu e o próximo abriu. O número do local sobe a cada um, então serve de contador. */
export function PlaceToast({ opened }: { opened: number | null }) {
  const t = useT(IDLE), last = useRef(0), [at, setAt] = useState(0);
  useEffect(() => { if (opened !== null && opened !== last.current) { last.current = opened; setAt(opened); } }, [opened]);
  return <Toast n={at}><p className="text-px-gold">{t.map.opened(t.scenes[PLACES[at].scene])}</p></Toast>;
}

/** O recorde abriu peças na forja. */
export function PieceToast({ fresh: { n, pieces } }: { fresh: View["fresh"] }) {
  const f = useT(IDLE).forge;
  return (
    <Toast n={n}>
      <div className="flex flex-col gap-3">
        <p className="text-px-gold">{f.fresh(pieces.length)}</p>
        <ul className="flex flex-col gap-3">{pieces.map((p) => <li key={p.id} className="flex items-center gap-4"><span className="flex size-16 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(LEGEND)}><PieceIcon piece={p} /></span><PieceName piece={p} /></li>)}</ul>
      </div>
    </Toast>
  );
}

/** Caiu uma peça de perfil na luta. */
export function FlairToast({ gift: { n, ids } }: { gift: View["gift"] }) {
  const t = useT(IDLE);
  return (
    <Toast n={n}>
      <div className="flex flex-col gap-3">
        <p className="text-px-gold">{t.studio.found}</p>
        <ul className="flex flex-col gap-3">{ids.map((id) => { const f = flair(id)!, c = rankTier(f.rank).c; return <li key={id} className="flex items-center gap-4"><span className="flex size-12 shrink-0 items-center justify-center pixel-slot" {...slotFrame(c)}><img src={flairIcon(id)} alt="" className="size-11 pixelated" /></span><span className="flex flex-col"><span style={{ color: c }}>{t.flair[id]}</span><span className="text-px-dim">{t.shop.kinds.flair[f.kind]}</span></span></li>; })}</ul>
      </div>
    </Toast>
  );
}

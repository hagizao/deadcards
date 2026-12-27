import { useEffect, useRef } from "react";
import { useT } from "../../lib/i18n";
import { FORGE } from "../../lib/idle/forge";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { Shard } from "./pixel";

/** Aviso de que saiu um estilhaço. Fica por cima até das telas abertas, porque quase sempre ele vem de um desmanche feito nelas. */
export function ShardToast({ lucky, shards }: { /** Quantas vezes já saiu um. Comprar ou carregar o save da conta não conta. */ lucky: number; shards: number }) {
  const f = useT(IDLE).forge, ref = useRef<HTMLDivElement>(null), last = useRef(lucky);
  useEffect(() => {
    const more = lucky > last.current, el = ref.current;
    last.current = lucky;
    if (!more || !el) return;
    if (el.matches(":popover-open")) el.hidePopover();
    el.showPopover();
    playSound("cosmetic");
    const timer = setTimeout(() => el.matches(":popover-open") && el.hidePopover(), 7000);
    return () => clearTimeout(timer);
  }, [lucky]);
  return (
    <div ref={ref} popover="manual" role="status" className="pixel-panel inset-x-0 top-auto bottom-6 mx-auto w-fit max-w-[calc(100vw-2rem)] overflow-visible p-4 font-pixel text-pixel text-dl-text pixel-tan">
      <p className="flex items-center gap-4"><Shard big /><span className="flex flex-col"><span className="text-px-gold">{f.found(shards)}</span>{shards >= FORGE.shards && <span>{f.ready}</span>}</span></p>
    </div>
  );
}

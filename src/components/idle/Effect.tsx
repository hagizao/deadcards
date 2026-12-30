import { useT } from "../../lib/i18n";
import { legendOf, relicOf, setOf, type Item } from "../../lib/idle/items";
import { IDLE } from "../../lib/idle/text";

/** Texto com o que importa em destaque: o que vem entre asteriscos sai na cor de ouro. */
export function Rich({ children }: { children: string }) {
  return <>{children.split("*").map((part, i) => (i % 2 ? <strong key={i} className="font-normal text-px-gold">{part}</strong> : part))}</>;
}

/** O que um item faz de especial, numa placa escura no meio do papel, para não passar despercebido. `legend` é o poder de uma peça lendária. */
export function Effect({ title, text, legend, note }: { title: string; text: string; legend?: boolean; /** Quantas peças do conjunto já estão vestidas. */ note?: string }) {
  return (
    <div className="flex flex-col gap-0.5 bg-px-ink px-3 py-2 text-dl-text">
      <p className={`flex flex-wrap items-center gap-x-2 ${legend ? "text-white" : "text-px-dim"}`}>
        <svg viewBox="0 0 7 7" aria-hidden className={`h-3.5 shrink-0 ${legend ? "fill-white" : "fill-px-gold"}`} shapeRendering="crispEdges"><path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" /></svg>
        <span className="min-w-0">{title}</span>{note && <span className="ml-auto">{note}</span>}
      </p>
      <p className="text-pretty"><Rich>{text}</Rich></p>
    </div>
  );
}

/** Todos os efeitos de um item: o da relíquia, o poder da peça lendária e o bônus do conjunto dela. */
export function ItemEffects({ item, noSet }: { item: Item; /** O bônus do conjunto já está escrito por perto. */ noSet?: boolean }) {
  const t = useT(IDLE), relic = relicOf(item), legend = legendOf(item), set = setOf(item);
  return <>
    {relic && <Effect title={t.effect.relic} text={t.relicText[relic]} legend={item.rarity === "eternus"} />}
    {legend && <Effect title={t.effect.legend} text={t.legendText[legend]} legend />}
    {set && !noSet && <Effect title={t.effect.set(t.sets[set])} text={t.setBonus[set]} />}
  </>;
}

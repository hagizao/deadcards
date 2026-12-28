import type { PointerEvent, ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { slotOf, type Item } from "../../lib/idle/items";
import { IDLE } from "../../lib/idle/text";
import { rarityOf, slotFrame } from "../../lib/idle/view";
import { ItemIcon, ItemName } from "./pixel";

export const Lock = ({ open, className }: { open?: boolean; className: string }) => <svg viewBox="0 0 7 8" aria-hidden className={`shrink-0 ${className}`} shapeRendering="crispEdges"><path d={open ? "M2 0h3v1h1v1H5V1H2v3h5v4H0V4h1V1h1z" : "M2 0h3v1h1v3h1v4H0V4h1V1h1zM2 1v3h3V1z"} /></svg>;

/** Um item na grade. `count` é quantos iguais a pessoa tem ao todo, e só aparece a partir de dois. */
export function ItemCell({ item, on, count = 1, dim, disabled, more, note, children, onClick, onDoubleClick, onPointerDown }: { item: Item; on: boolean; count?: number; dim?: boolean; disabled?: boolean; /** O que mais o leitor de tela precisa dizer. */ more?: string; note?: string; /** Marcas nos cantos livres. */ children?: ReactNode; onClick: () => void; onDoubleClick?: () => void; /** Começa a arrastar. */ onPointerDown?: (e: PointerEvent<HTMLElement>) => void }) {
  const t = useT(IDLE), c = rarityOf(item.rarity).c;
  return (
    <li className="flex">
      <button type="button" aria-pressed={on} disabled={disabled} title={note} onClick={onClick} onDoubleClick={onDoubleClick} onPointerDown={onPointerDown} {...slotFrame(c, on)}
        className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center pixel-slot transition-[filter] select-none [-webkit-touch-callout:none] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 disabled:cursor-not-allowed disabled:brightness-60 data-lifted:opacity-40 ${on ? "bg-px-face" : dim ? "brightness-75 saturate-75" : ""}`}>
        <ItemIcon item={item} className="size-9" />
        <span className="sr-only"><ItemName item={item} />, {t.slots[slotOf(item)]}{item.lock && `, ${t.tidy.locked}`}{count > 1 && `, ${t.store.have(count)}`}{more}</span>
        {count > 1 && <span aria-hidden className="absolute top-0 left-0 bg-px-ink/85 px-1 font-pixel text-pixel leading-none! text-dl-text">{count}</span>}
        {item.lock && <Lock className="absolute bottom-0.5 left-0.5 h-3.5 fill-px-gold" />}
        {children}
      </button>
    </li>
  );
}
export const CELLS = "grid grid-cols-6 content-start gap-2 sm:grid-cols-[repeat(auto-fill,3rem)]";

/** Quantos deste item a pessoa tem e onde cada um está. */
export function Copies({ of }: { of: { team: number; bag: number; vault: number; all: number } }) {
  const { store: s } = useT(IDLE), parts = (["team", "bag", "vault"] as const).filter((k) => of[k]).map((k) => s.where[k](of[k]));
  return <>{s.have(of.all)}{of.all > 0 && `: ${parts.join(", ")}`}</>;
}

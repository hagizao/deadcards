import type { ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { relicOf, setOf, slotOf, type Item } from "../../lib/idle/items";
import { itemIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";

/** Peças em pixel da página do jogo idle. O texto fica sempre nos tamanhos text-pixel*, em que a fonte cai inteira na tela. */

type BtnProps = { onClick: () => void; children: ReactNode; gold?: boolean; disabled?: boolean; pressed?: boolean; label?: string; className?: string };
export function PixelButton({ onClick, children, gold, disabled, pressed, label, className = "" }: BtnProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label} className={`${pixelBtn} ${gold || pressed ? "text-px-ink pixel-btn-gold" : "text-dl-text"} ${className}`}>{children}</button>
  );
}
export const pixelBtn = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 pixel-btn px-3 pb-1 font-pixel text-pixel transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:brightness-100";

/** Barra em gomos. */
export function Meter({ label, value, max, className }: { label: string; value: number; max: number; className: string }) {
  const k = max ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(k * 100)} className="h-3 w-full pixel-slot">
      <div className={`h-full origin-left ${className}`} style={{ transform: `scaleX(${k})` }} />
    </div>
  );
}

export const ItemIcon = ({ item, className }: { item: Item; className: string }) => <img src={itemIcon(item.def, rarityOf(item.rarity).c)} alt="" className={`shrink-0 pixelated ${className}`} />;

export function ItemName({ item }: { item: Item }) {
  const t = useT(IDLE);
  const relic = relicOf(item), set = setOf(item), slot = slotOf(item);
  return <>{relic ? t.relics[relic] : set && slot !== "relic" ? t.pieces[set][slot] : ""}{item.lvl > 0 && ` +${item.lvl}`}</>;
}

export const Soul = () => (
  <svg viewBox="0 0 7 7" aria-hidden className="size-3.5 shrink-0" shapeRendering="crispEdges">
    <path className="fill-teal-700" d="M2 0h2v1h1v1h1v2h1v1H6v1H5v1H2V6H1V5H0V2h1V1h1z" />
    <path className="fill-px-soul" d="M2 1h2v1h1v3H4v1H2V5H1V2h1z" />
    <path className="fill-white" d="M2 3h1v1H2z" />
  </svg>
);

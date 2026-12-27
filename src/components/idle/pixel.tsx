import type { ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Cosmetic, Perk, Perks as PerkSet } from "../../lib/idle/cosmetics";
import { short } from "../../lib/idle/render";
import { itemBonus, relicOf, setOf, slotOf, type Bonus, type Item } from "../../lib/idle/items";
import { itemIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";

/** Peças em pixel da página do jogo idle. O texto fica sempre nos tamanhos text-pixel*, em que a fonte cai inteira na tela. */

type BtnProps = { onClick: () => void; children: ReactNode; gold?: boolean; disabled?: boolean; pressed?: boolean; label?: string; className?: string };
export function PixelButton({ onClick, children, gold, disabled, pressed, label, className = "" }: BtnProps) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={pressed} aria-label={label} className={`${pixelBtn} ${gold || pressed ? "pixel-btn-gold text-px-ink" : "text-dl-text"} ${className}`}>{children}</button>
  );
}
export const pixelBtn = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 pixel-btn px-3 pb-1 font-pixel text-pixel transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:hover:brightness-100";

export const ItemIcon = ({ item, className }: { item: Item; className: string }) => <img src={itemIcon(item.def, rarityOf(item.rarity).c)} alt="" className={`shrink-0 pixelated ${className}`} />;

export function ItemName({ item }: { item: Item }) {
  const t = useT(IDLE);
  const relic = relicOf(item), set = setOf(item), slot = slotOf(item);
  return <>{relic ? t.relics[relic] : set && slot !== "relic" ? t.pieces[set][slot] : ""}{item.lvl > 0 && ` +${item.lvl}`}</>;
}

/** O que um equipamento soma, um número por atributo. */
export function ItemBonus({ item }: { item: Item }) {
  const t = useT(IDLE), locale = useLocale(), bonus = itemBonus(item);
  return <>{(Object.keys(bonus) as (keyof Bonus)[]).map((k) => { const v = bonus[k] ?? 0; return <span key={k}>+{v < 1 ? v.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }) : short(v)} {t.stats[k]}</span>; })}</>;
}

/** O que um conjunto de efeitos faz, com os números dele. */
export function Perks({ perks }: { perks: PerkSet }) {
  const t = useT(IDLE), locale = useLocale();
  return <>{(Object.entries(perks) as [Perk, number][]).map(([k, v]) => t.perks[k]((k === "regen" ? v * 10 : v).toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }))).join(" ")}</>;
}

export const LookPerks = ({ look }: { look: Cosmetic }) => <Perks perks={look.perks} />;

export const Soul = () => (
  <svg viewBox="0 0 7 7" aria-hidden className="size-3.5 shrink-0" shapeRendering="crispEdges">
    <path className="fill-teal-700" d="M2 0h2v1h1v1h1v2h1v1H6v1H5v1H2V6H1V5H0V2h1V1h1z" />
    <path className="fill-px-soul" d="M2 1h2v1h1v3H4v1H2V5H1V2h1z" />
    <path className="fill-white" d="M2 3h1v1H2z" />
  </svg>
);

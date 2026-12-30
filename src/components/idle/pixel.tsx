import { useEffect, useRef, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Cosmetic, Perk, Perks as PerkSet } from "../../lib/idle/cosmetics";
import { short } from "../../lib/idle/render";
import { rarityRank, itemBonus, relicOf, setOf, slotOf, type Bonus, type Item } from "../../lib/idle/items";
import { itemIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";

/** Peças em pixel da página do jogo idle. O texto fica sempre nos tamanhos text-pixel*, em que a fonte cai inteira na tela. */

type BtnProps = { onClick: () => void; children: ReactNode; gold?: boolean; disabled?: boolean; pressed?: boolean; label?: string; /** Explica o botão no balão. */ title?: string; /** Já nasce com o foco: Enter e Espaço valem na hora. */ focus?: boolean; className?: string };
export function PixelButton({ onClick, children, gold, disabled, pressed, label, title, focus, className = "" }: BtnProps) {
  const ref = useRef<HTMLButtonElement>(null);
  // a janela que abre depois dele procura o atributo; na que já está aberta, basta o foco
  useEffect(() => { ref.current?.toggleAttribute("autofocus", !!focus); if (focus) ref.current?.focus({ preventScroll: true }); }, [focus]);
  return (
    <button ref={ref} type="button" onClick={onClick} disabled={disabled} title={title} aria-pressed={pressed} aria-label={label} className={`${pixelBtn} ${gold || pressed ? "pixel-btn-gold text-px-ink" : "text-dl-text"} ${className}`}>{children}</button>
  );
}
export const pixelBtn = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 pixel-btn px-3 pb-1 font-pixel text-pixel transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:hover:brightness-100";

/** Selo de lendário, escrito: a cor sozinha não conta para quem não conhece as raridades. */
export function LegendTag() {
  const t = useT(IDLE);
  return <span className="flex w-fit items-center gap-2 bg-px-paper-ink px-1.5 whitespace-nowrap text-white"><svg viewBox="0 0 7 7" aria-hidden className="h-3.5 fill-white max-sm:hidden" shapeRendering="crispEdges"><path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" /></svg>{t.forge.legend}</span>;
}
export const ItemIcon = ({ item, className }: { item: Item; className: string }) => <img src={itemIcon(item.def, rarityOf(item.rarity).c, rarityRank(item.rarity))} alt="" className={`shrink-0 pixelated ${className}`} />;

export function ItemName({ item }: { item: Item }) {
  const t = useT(IDLE);
  const relic = relicOf(item), set = setOf(item), slot = slotOf(item);
  return <>{relic ? t.relics[relic] : set && slot !== "relic" ? t.pieces[set][slot][rarityRank(item.rarity)] : ""}{item.lvl > 0 && ` +${item.lvl}`}</>;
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

/** Ferro Ixiano: um lingote. `big` é o tamanho das fichas. */
export const Iron = ({ big }: { big?: boolean }) => (
  <svg viewBox="0 0 9 7" aria-hidden className={`shrink-0 ${big ? "h-10.5" : "h-3.5"}`} shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M2 0h5v1h1v2h1v4H0V3h1V1h1z" /><path className="fill-[#b9684a]" d="M2 1h5v2H2z" /><path className="fill-[#f0a878]" d="M2 1h4v1H2z" /><path className="fill-[#7c3a2c]" d="M1 3h7v3H1z" /><path className="fill-[#a05240]" d="M1 3h7v1H1z" /><path className="fill-[#ffcf9a]" d="M4 4h1v1H4z" />
  </svg>
);
/** Estilhaço do Maelstrom: um cristal com luz por dentro. */
export const Shard = ({ big }: { big?: boolean }) => (
  <svg viewBox="0 0 7 9" aria-hidden className={`shrink-0 ${big ? "h-13.5" : "h-4.5"}`} shapeRendering="crispEdges">
    <path className="fill-px-ink" d="M3 0h2v1h1v2h1v3H6v2H5v1H2V8H1V6H0V4h1V2h1V1h1z" /><path className="fill-[#7a4ae0]" d="M3 1h2v2h1v3H5v2H2V6H1V4h1V2h1z" /><path className="fill-[#7af0ff]" d="M3 2h1v4H3zM2 4h1v2H2z" /><path className="fill-white" d="M3 3h1v1H3z" /><path className="fill-[#ff9ad0]" d="M4 5h1v2H4z" />
  </svg>
);

export const Soul = () => (
  <svg viewBox="0 0 7 7" aria-hidden className="size-3.5 shrink-0" shapeRendering="crispEdges">
    <path className="fill-teal-700" d="M2 0h2v1h1v1h1v2h1v1H6v1H5v1H2V6H1V5H0V2h1V1h1z" />
    <path className="fill-px-soul" d="M2 1h2v1h1v3H4v1H2V5H1V2h1z" />
    <path className="fill-white" d="M2 3h1v1H2z" />
  </svg>
);

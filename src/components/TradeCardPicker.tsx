import { useState } from "react";
import { useData } from "../lib/data";
import { getPlayerOvr } from "../lib/cards";
import { strings, useT } from "../lib/i18n";
import type { Player } from "../lib/types";
import { field, pill, primaryBtn } from "../lib/ui";
import { Card } from "./Card";
import { Dialog } from "./Dialog";

const S = strings({
  pt: { choose: "Escolher carta", change: "Trocar carta", search: "Buscar jogador, herói ou time", all: "Todas", special: "Especiais", select: "Selecionar", selected: "Selecionada", empty: "Nenhuma carta com esses filtros.", more: "Mostrar mais" },
  en: { choose: "Choose card", change: "Change card", search: "Search player, hero or team", all: "All", special: "Specials", select: "Select", selected: "Selected", empty: "No cards match these filters.", more: "Show more" },
  es: { choose: "Elegir carta", change: "Cambiar carta", search: "Buscar jugador, héroe o equipo", all: "Todas", special: "Especiales", select: "Seleccionar", selected: "Seleccionada", empty: "Ninguna carta con estos filtros.", more: "Mostrar más" },
});

export function TradeCardPicker({ label, cards, value, disabled, onChange }: { label: string; cards: Player[]; value: string; disabled: boolean; onChange: (id: string) => void }) {
  const t = useT(S);
  const { teams } = useData();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [special, setSpecial] = useState(false);
  const [limit, setLimit] = useState(24);
  const current = cards.find((card) => card.id === value);
  const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = normalize(query.trim());
  const shown = cards.filter((card) => (!special || card.special) && (!q || normalize(`${card.name} ${card.hero} ${teams.find((team) => team.id === card.teamId)?.name ?? ""}`).includes(q)));
  return <div className="flex min-w-0 flex-1 flex-col gap-2">
    <span className="text-sm font-bold text-zinc-300">{label}</span>
    <button type="button" disabled={disabled} onClick={() => setOpen(true)} className={`${pill(false)} justify-between gap-3 disabled:cursor-wait disabled:opacity-50`} aria-label={`${label}: ${current ? `${current.name} · ${current.hero} · ${getPlayerOvr(current)}` : t.choose}`}>
      <span className="min-w-0 wrap-anywhere">{current ? `${current.name} · ${current.hero} · ${getPlayerOvr(current)}` : t.choose}</span>{current && <span>{t.change}</span>}
    </button>
    {open && <Dialog title={label} onClose={() => setOpen(false)}>
      <input type="search" value={query} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} aria-label={t.search} placeholder={t.search} className={`${field} w-full`} />
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">{[false, true].map((on) => <button key={String(on)} type="button" aria-pressed={special === on} className={pill(special === on)} onClick={() => { setSpecial(on); setLimit(24); }}>{on ? t.special : t.all}</button>)}</div>
      {!shown.length && <p role="status" className="text-sm text-zinc-400">{t.empty}</p>}
      <ul className="grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.slice(0, limit).map((card) => <li key={card.id} className="flex flex-col items-center gap-3">
        <div className="pointer-events-none"><Card player={card} variant="medium" /></div>
        <p className="max-w-56 text-center text-sm text-zinc-300">{card.hero} · {getPlayerOvr(card)} OVR</p>
        <button type="button" aria-pressed={card.id === value} aria-label={`${t.select}: ${card.name} · ${card.hero} · ${getPlayerOvr(card)}`} className={primaryBtn} onClick={() => { onChange(card.id); setOpen(false); }}>{card.id === value ? t.selected : t.select}</button>
      </li>)}</ul>
      {shown.length > limit && <button type="button" className={`${primaryBtn} self-center`} onClick={() => setLimit((n) => n + 24)}>{t.more}</button>}
    </Dialog>}
  </div>;
}

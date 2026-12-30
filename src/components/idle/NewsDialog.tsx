import { useMemo, useState, type ReactNode } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { BEASTS, beastFacts, metOf, type Beast } from "../../lib/idle/beasts";
import { CATALOG, CATS, defsOf, owns, type Entry } from "../../lib/idle/catalog";
import { bossName, IDLE } from "../../lib/idle/text";
import { SET_KEYS, RELIC_N, rarityRank, type Item, type RelicKey } from "../../lib/idle/items";
import type { FamilyKey, RareKey } from "../../lib/idle/foes";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { NEWS, type NewsCat } from "../../lib/idle/newsText";
import { spotOf } from "../../lib/idle/places";
import { short } from "../../lib/idle/render";
import type { Save } from "../../lib/idle/save";
import { foeIcon, itemIcon, lookIcon } from "../../lib/idle/sprites";
import { nameOnPaper, rankTier, slotFrame } from "../../lib/idle/view";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { FullDialog } from "./FullDialog";
import { JewelEffect } from "./Jewel";
import { ItemBonus, LookPerks, PixelButton } from "./pixel";
import { Source } from "./Source";
import { Paper } from "./Texture";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const RANKS = [0, 1, 2, 3, 4, 5] as const;

/** Nome de um item do catálogo. */
function useEntryName() {
  const t = useT(IDLE);
  return (e: Entry) => (e.kind === "piece" ? t.pieces[e.set][e.slot] : e.kind === "relic" ? t.relics[e.relic] : e.kind === "jewel" ? t.jewels[e.jewel.key] : t.looks[e.look.key]);
}
const iconOf = (e: Entry, rank: number) => (e.kind === "jewel" ? jewelIcon(e.jewel) : e.kind === "look" ? lookIcon(e.look) : itemIcon(e.def, rankTier(rank).c));

/** O Jornal: todos os itens do jogo, com o que cada um faz e onde achar, e o Bestiário com quem a pessoa já enfrentou. */
export function NewsDialog({ save, start = "items", onClose }: { save: Save; /** Página em que ele abre. */ start?: "items" | "beasts"; onClose: () => void }) {
  const t = useT(IDLE), n = useT(NEWS), nameOf = useEntryName();
  const [page, setPage] = useState<"items" | "beasts">(start), [cat, setCat] = useState<NewsCat>("set"), [query, setQuery] = useState(""), [picked, setPicked] = useState<string | null>(null), [beast, setBeast] = useState<string | null>(null);
  const defs = useMemo(() => defsOf(save), [save]), met = useMemo(() => metOf(save), [save]);
  const q = normalize(query.trim()), list = CATALOG.filter((e) => (q ? normalize(nameOf(e)).includes(q) : e.cat === cat));
  // a loja do Deadlock separa por preço; aqui é pela raridade e, no equipamento, pelo conjunto
  const rows: [string, Entry[], string?][] = q ? [[n.found(list.length), list]] : cat === "set" ? SET_KEYS.map((s) => [t.sets[s], list.filter((e) => e.kind === "piece" && e.set === s)]) : cat === "relic" ? [[n.cats.relic, list]]
    : RANKS.map((r) => [rankTier(r).name, list.filter((e) => (e.kind === "jewel" ? e.jewel.rank : e.kind === "look" ? e.look.rank : -1) === r), rankTier(r).c]);
  const entry = CATALOG.find((e) => e.id === picked), foe = BEASTS.find((b) => b.id === beast);
  return (
    <FullDialog title={n.title} onClose={onClose}
      bar={(["items", "beasts"] as const).map((p) => <PixelButton key={p} pressed={page === p} onClick={() => setPage(p)}>{n[p]}</PixelButton>)}
      side={page === "items" ? (entry ? <EntrySheet key={entry.id} entry={entry} save={save} mine={owns(save, defs, entry)} name={nameOf(entry)} /> : <Paper seal="#d9a040"><p className="text-pretty">{n.pickItem}</p></Paper>)
        : foe ? <BeastSheet beast={foe} known={met.has(foe.id)} score={save.far ?? 1} /> : <Paper seal="#7d1f28"><p className="text-pretty">{n.pickBeast}</p></Paper>}>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
        {page === "items" ? <>
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label={n.items} className="flex max-w-full gap-3 max-sm:overflow-x-auto max-sm:p-1 sm:flex-wrap">
              {CATS.map((c) => <PixelButton key={c} pressed={!q && cat === c} className="shrink-0" onClick={() => { setCat(c); setQuery(""); }}>{n.cats[c]}</PixelButton>)}
            </div>
            <input type="search" aria-label={n.search} placeholder={n.search} value={query} onChange={(e) => setQuery(e.target.value)}
              className="h-11 min-w-0 flex-1 basis-48 px-3 text-dl-text pixel-slot placeholder:text-px-dim focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100" />
          </div>
          <Sheet>
            {rows.map(([title, items, color]) => items.length > 0 && (
              <Row key={title} title={title} color={color} pairs={cat === "set" && !q} note={cat === "set" && !q ? `${n.pieces}: ${t.setBonus[SET_KEYS.find((s) => t.sets[s] === title)!]}` : undefined}>
                {items.map((e) => {
                  const rank = e.kind === "jewel" ? e.jewel.rank : e.kind === "look" ? e.look.rank : 2, mine = owns(save, defs, e);
                  return <Tile key={e.id} name={nameOf(e)} note={mine ? n.have : n.lack} icon={iconOf(e, rank)} color={e.kind === "jewel" || e.kind === "look" ? rankTier(rank).c : undefined} on={picked === e.id} mark={mine} onClick={() => setPicked(e.id)} />;
                })}
              </Row>
            ))}
            {q && !list.length && <p role="status">{n.none}</p>}
          </Sheet>
        </> : <>
          <p className="text-px-gold text-shadow-pixel">{n.seen(BEASTS.filter((b) => met.has(b.id)).length, BEASTS.length)}</p>
          <Sheet>
            {(["family", "rare", "boss"] as const).map((group) => (
              <Row key={group} title={n.groups[group]}>
                {BEASTS.filter((b) => b.group === group).map((b) => { const known = met.has(b.id); return <Tile key={b.id} name={known ? <BeastName beast={b} /> : n.unknown} note={known ? undefined : n.unmet} icon={foeIcon(b.kind, b.tier)} shade={!known} big={group === "boss"} on={beast === b.id} onClick={() => setBeast(b.id)} />; })}
              </Row>
            ))}
          </Sheet>
        </>}
      </div>
    </FullDialog>
  );
}

/** A folha do jornal onde os itens ficam. */
export const Sheet = ({ children }: { children: ReactNode }) => <Paper quiet seal="#57371c" className="shrink-0 gap-5! max-sm:px-4!">{children}</Paper>;

export function Row({ title, color, note, pairs, grid, aside, children }: { /** Outra grade no lugar das fichas. */ grid?: string; /** No canto do título. */ aside?: ReactNode; /** Duas colunas largas: são quatro peças por conjunto. */ pairs?: boolean; title: string; color?: string; note?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col border-b-2 border-px-paper-dim/50 pb-1">
        <h3 className="flex items-center gap-3 font-pixel-display text-pixel-title">{color && <span aria-hidden className="size-4 shrink-0 ring-2 ring-px-paper-ink" style={{ backgroundColor: color }} />}<span className="min-w-0 flex-1">{title}</span>{aside}</h3>
        {note && <p className="text-pretty text-px-paper-dim">{note}</p>}
      </div>
      <ul className={grid ?? `grid gap-3 ${pairs ? "grid-cols-4 sm:grid-cols-2" : "grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] sm:grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))]"}`}>{children}</ul>
    </section>
  );
}

/** Um item ou inimigo na folha. No celular fica só o desenho, e o nome vem na ficha. */
function Tile({ name, note, icon, color, on, mark, shade, big, onClick }: { name: ReactNode; /** Para o leitor de tela. */ note?: string; icon: string; color?: string; on: boolean; /** A pessoa já tem. */ mark?: boolean; /** Só a silhueta. */ shade?: boolean; big?: boolean; onClick: () => void }) {
  return (
    <li className="flex min-w-0">
      <button type="button" aria-pressed={on} onClick={onClick} {...slotFrame(color, on)}
        className={`relative flex min-h-15 w-full min-w-0 cursor-pointer items-center gap-3 p-1.5 text-left text-dl-text pixel-slot transition-[filter] hover:brightness-140 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-px-paper-ink active:brightness-90 max-sm:justify-center ${on ? "bg-px-face" : ""}`}>
        <span className={`flex shrink-0 items-center justify-center ${big ? "size-20 max-sm:size-12" : "size-13.5 max-sm:size-12"}`}><img src={icon} alt="" className={`size-full object-contain pixelated ${shade ? "opacity-60 brightness-0 invert-50" : ""}`} /></span>
        <span className="min-w-0 text-balance wrap-break-word max-sm:sr-only">{name}{note && <span className="sr-only">, {note}</span>}</span>
        {mark && <svg viewBox="0 0 9 7" aria-hidden className="absolute top-1 right-1 h-3.5 fill-px-gold" shapeRendering="crispEdges"><path d="M7 0h2v2H8v1H7v1H6v1H5v1H4v1H3V6H2V5H1V4H0V2h2v1h1v1h1V3h1V2h1V1h1z" /></svg>}
      </button>
    </li>
  );
}

const Fact = ({ name, children }: { name: string; children: ReactNode }) => <div className="flex flex-wrap items-baseline justify-between gap-x-4"><dt className="text-px-paper-dim">{name}</dt><dd className="min-w-0 text-pretty">{children}</dd></div>;

/** O que o item faz, com os números na força do recorde da pessoa. Equipamento e relíquia mudam com a raridade, então dá para escolher qual ver. */
function EntrySheet({ entry: e, save, mine, name }: { entry: Entry; save: Save; mine: boolean; name: string }) {
  const t = useT(IDLE), n = useT(NEWS), locale = useLocale(), fixed = e.kind === "jewel" ? e.jewel.rank : e.kind === "look" ? e.look.rank : null;
  const [chosen, setChosen] = useState(2), rank = fixed ?? chosen, tier = rankTier(rank);
  const pct = (v: number) => v.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }), { place, wave } = spotOf(Math.max(1, save.far ?? 1));
  const item: Item | null = e.kind === "piece" || e.kind === "relic" ? { uid: 0, def: e.def, rarity: RARITY_KEYS[RARITY_KEYS.length - 1 - rank], wave: Math.max(1, save.best), lvl: 0 } : null;
  const grows = (r: RelicKey) => { const v = RELIC_N[r](item ? rarityRank(item.rarity) : 0); return n.relic[r]({ n: r === "cheatDeath" || r === "piano" ? t.seconds((v / 10).toLocaleString(locale)) : pct(v) }); };
  return (
    <Paper seal={tier.c}>
      <div className="flex items-center gap-4">
        <span className="flex size-18 shrink-0 items-center justify-center pixel-slot" {...slotFrame(tier.c)}><img src={iconOf(e, rank)} alt="" className="size-13.5 object-contain pixelated" /></span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-pixel-display text-pixel-title text-balance" style={nameOnPaper(tier.c)}>{name}</h3>
          <p className="text-px-paper-dim">{tier.name}, {(e.kind === "piece" ? t.slots[e.slot] : e.kind === "relic" ? t.slots.relic : e.kind === "jewel" ? t.jewelSlots[e.jewel.slot] : t.lookSlots[e.look.slot]).toLocaleLowerCase(locale)}</p>
        </div>
      </div>
      {fixed === null && (
        <div role="group" aria-label={n.rarity} className="grid grid-cols-6 gap-2">
          {RANKS.map((r) => <button key={r} type="button" aria-pressed={r === rank} aria-label={rankTier(r).name} title={rankTier(r).name} onClick={() => setChosen(r)} className={`h-11 cursor-pointer ring-4 transition-[filter] hover:brightness-120 focus-visible:outline-4 focus-visible:outline-offset-6 focus-visible:outline-px-paper-ink active:brightness-90 ${r === rank ? "ring-px-paper-ink" : "ring-px-paper-dim/40"}`} style={{ backgroundColor: rankTier(r).c }} />)}
        </div>
      )}
      {item && <p className="flex flex-wrap gap-x-4 font-pixel-display text-pixel-title text-px-apple-dark"><ItemBonus item={item} /></p>}
      <p className="text-pretty">{e.kind === "piece" ? <>{t.sets[e.set]}. {n.pieces}: {t.setBonus[e.set]}</> : e.kind === "relic" ? <>{t.relicText[e.relic]} {grows(e.relic)}</> : e.kind === "jewel" ? <JewelEffect jewel={e.jewel} /> : <LookPerks look={e.look} />}</p>
      {item && <p className="text-pretty text-px-paper-dim">{n.numbers(t.spot(place + 1, Math.max(1, wave)))}</p>}
      <p className="text-pretty"><span className="text-px-apple-dark">{n.where}:</span> <Source entry={e} />{item && rank === 5 && ` ${n.from.forge}`}</p>
      <p className={mine ? "text-emerald-900" : "text-px-paper-dim"}>{mine ? n.have : n.lack}</p>
    </Paper>
  );
}

function BeastName({ beast: b }: { beast: Beast }) {
  const t = useT(IDLE);
  if (b.group === "rare") return <>{t.report.rare[b.kind as RareKey]}</>;
  return <>{b.group === "boss" ? bossName(t, b.kind) : `${t.families[b.kind as FamilyKey]} ${"I".repeat(b.tier)}`}</>;
}

function BeastSheet({ beast: b, known, score }: { beast: Beast; known: boolean; score: number }) {
  const t = useT(IDLE), n = useT(NEWS), locale = useLocale(), f = beastFacts(b, score), { place, wave } = spotOf(Math.max(1, score));
  const lives = <Fact name={n.lives}>{f.homes.length ? f.homes.map((s) => t.scenes[s]).join(", ") : n.anywhere}</Fact>;
  return (
    <Paper seal="#7d1f28">
      <div className="flex items-center gap-4">
        <span className="flex size-28 shrink-0 items-center justify-center p-2 pixel-slot"><img src={foeIcon(b.kind, b.tier)} alt="" className={`size-full object-contain pixelated ${known ? "" : "opacity-60 brightness-0 invert-50"}`} /></span>
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-pixel-display text-pixel-title text-balance">{known ? <BeastName beast={b} /> : n.unknown}</h3>
          <p className="text-px-paper-dim">{known ? (b.group === "family" ? n.tiers[b.tier] : n.groups[b.group]) : n.unmet}</p>
        </div>
      </div>
      {known && <p className="text-pretty">{n.lore[b.kind as keyof typeof n.lore]}</p>}
      <dl className="flex flex-col gap-1">
        {known && <>
          {f.hp > 0 && <Fact name={n.life}>{short(f.hp)}</Fact>}
          <Fact name={n.hit}>{short(f.hit)}</Fact>
          <Fact name={n.pace}>{t.seconds((f.every / 10).toLocaleString(locale))}</Fact>
          <Fact name={n.reach}>{f.melee ? n.near : n.far}</Fact>
          {f.skills.length > 0 && <Fact name={n.blows}>{f.skills.map((k) => t.skills[k]).join(", ")}</Fact>}
        </>}
        {lives}
      </dl>
      {known && (f.hunt || f.heals) && <p className="text-pretty text-px-apple-dark">{f.hunt && n.hunts[f.hunt]} {f.heals && n.heals}</p>}
      {known && <p className="text-pretty text-px-paper-dim">{f.hp ? n.numbers(t.spot(place + 1, Math.max(1, wave))) : n.bossHit}</p>}
    </Paper>
  );
}

import { AnimatePresence, motion } from "motion/react";
import { useDeferredValue, useEffect, useState } from "react";
import { useData } from "../lib/data";
import { isAltHero, isMainCard, isRetired, useLabel } from "../lib/cards";
import { collectionList, DEFAULT_COLLECTION, readCollectionPrefs, saveCollectionPrefs, type CollectionPrefs } from "../lib/collection";
import { CollectionAlbums } from "../components/CollectionAlbums";
import { Card } from "../components/Card";
import { strings, useT } from "../lib/i18n";
import { easeOut, field, pageTitle, pill, primaryBtn } from "../lib/ui";
import { useMyCards } from "../lib/myCards";
import { SignInOptions } from "./Login";
import { Icon } from "../components/Icon";
import { cascade, useSettled } from "../lib/motion";

const PAGE = 30;

const S = strings({
  pt: {
    count: (n: number) => `${n} ${n === 1 ? "carta" : "cartas"}`,
    progress: (n: number, total: number) => `Assinatura: ${n} de ${total}`,
    progressAlt: (n: number, total: number) => `Outras versões: ${n} de ${total}`,
    heroMode: "Quais heróis",
    signature: "Só herói de assinatura",
    every: "Todos os heróis",
    mine: "Minha coleção",
    missing: "Cartas que faltam", albums: "Álbuns", cards: "Cartas", clear: "Limpar filtros", saved: "Filtros e ordenação são lembrados neste navegador.",
    all: "Ver todas as cartas", allTitle: "Todas as cartas",
    signIn: "Entre para guardar as cartas que você resgata nas lives e montar a sua coleção.",
    empty: "Você ainda não tem cartas. Resgate um código na aba Resgatar ou veja todas as cartas.",
    noMatch: "Nenhuma carta com esses filtros.",
    loading: "Carregando sua coleção…",
    searchPlaceholder: "Buscar jogador, herói, time…",
    search: "Buscar",
    team: "Time",
    allTeams: "Todos os times",
    hero: "Herói",
    allHeroes: "Qualquer herói",
    role: "Role",
    allRoles: "Todas as roles",
    sort: "Ordenar",
    sortBy: (k: string) => `Ordenar: ${k}`,
    name: "Nome",
    onlySpecial: "Só especiais",
    more: (n: number) => `Mostrar mais (${n})`,
  },
  en: {
    count: (n: number) => `${n} ${n === 1 ? "card" : "cards"}`,
    progress: (n: number, total: number) => `Signature: ${n} of ${total}`,
    progressAlt: (n: number, total: number) => `Other versions: ${n} of ${total}`,
    heroMode: "Which heroes",
    signature: "Signature hero only",
    every: "All heroes",
    mine: "My collection",
    missing: "Missing cards", albums: "Albums", cards: "Cards", clear: "Clear filters", saved: "Filters and sorting are remembered in this browser.",
    all: "See all cards", allTitle: "All cards",
    signIn: "Sign in to keep the cards you redeem on stream and build your collection.",
    empty: "You don't have any cards yet. Redeem a code in the Redeem tab or browse all cards.",
    noMatch: "No cards match these filters.",
    loading: "Loading your collection…",
    searchPlaceholder: "Search player, hero, team…",
    search: "Search",
    team: "Team",
    allTeams: "All teams",
    hero: "Hero",
    allHeroes: "Any hero",
    role: "Role",
    allRoles: "All roles",
    sort: "Sort",
    sortBy: (k: string) => `Sort: ${k}`,
    name: "Name",
    onlySpecial: "Specials only",
    more: (n: number) => `Show more (${n})`,
  },
  es: {
    count: (n: number) => `${n} ${n === 1 ? "carta" : "cartas"}`,
    progress: (n: number, total: number) => `Firma: ${n} de ${total}`,
    progressAlt: (n: number, total: number) => `Otras versiones: ${n} de ${total}`,
    heroMode: "Qué héroes",
    signature: "Solo héroe de firma",
    every: "Todos los héroes",
    mine: "Mi colección",
    missing: "Cartas que faltan", albums: "Álbumes", cards: "Cartas", clear: "Limpiar filtros", saved: "Los filtros y el orden se recuerdan en este navegador.",
    all: "Ver todas las cartas", allTitle: "Todas las cartas",
    signIn: "Inicia sesión para guardar las cartas que canjeas en los directos y armar tu colección.",
    empty: "Todavía no tienes cartas. Canjea un código en la pestaña Canjear o mira todas las cartas.",
    noMatch: "Ninguna carta con esos filtros.",
    loading: "Cargando tu colección…",
    searchPlaceholder: "Buscar jugador, héroe, equipo…",
    search: "Buscar",
    team: "Equipo",
    allTeams: "Todos los equipos",
    hero: "Héroe",
    allHeroes: "Cualquier héroe",
    role: "Rol",
    allRoles: "Todos los roles",
    sort: "Ordenar",
    sortBy: (k: string) => `Ordenar: ${k}`,
    name: "Nombre",
    onlySpecial: "Solo especiales",
    more: (n: number) => `Mostrar más (${n})`,
  },
});

export function Collection({ onOpenCard }: { onOpenCard: (id: string) => void }) {
  const t = useT(S);
  const label = useLabel();
  const { teams, players, me } = useData();
  const { owned } = useMyCards();
  const [filters, setFilters] = useState(() => readCollectionPrefs(me?.id));
  const [limit, setLimit] = useState(PAGE);
  const settled = useSettled();
  const query = useDeferredValue(filters.q);
  useEffect(() => { saveCollectionPrefs(me?.id, filters); }, [me?.id, filters]);
  const change = (patch: Partial<CollectionPrefs>) => { setFilters((current) => ({ ...current, ...patch })); setLimit(PAGE); };
  const personal = filters.mode !== "all";
  const has = (id: string) => !!owned?.has(id);
  const cards = players.filter((player) => !isRetired(player) || has(player.id));
  const heroes = [...new Set(cards.map((player) => player.hero))].sort();
  const roles = [...new Set(cards.map((player) => player.position))].sort();
  const withAlts = new Set(cards.filter(isAltHero).map((player) => player.variantOf!));
  const signatures = cards.filter(isMainCard);
  const alts = cards.filter((player) => !isMainCard(player));
  const list = collectionList(players, teams, owned, { ...filters, q: query });
  return (
    <section className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className={pageTitle}>{filters.view === "albums" ? t.albums : filters.mode === "missing" ? t.missing : filters.mode === "mine" ? t.mine : t.allTitle}</h1>
          <p className="text-xs text-zinc-400">{me && owned ? <>{t.progress(signatures.filter((player) => owned.has(player.id)).length, signatures.length)}{alts.length > 0 && <> · {t.progressAlt(alts.filter((player) => owned.has(player.id)).length, alts.length)}</>}</> : !personal && t.count(list.length)}</p>
        </div>
        <div role="group" aria-label={t.allTitle} className="flex flex-wrap gap-2">{(["cards", "albums"] as const).map((view) => <button key={view} type="button" aria-pressed={filters.view === view} className={pill(filters.view === view)} onClick={() => change({ view })}>{t[view]}</button>)}</div>
      </header>
      {filters.view === "albums" ? <CollectionAlbums onOpenCard={onOpenCard} /> : <>
        <div role="group" aria-label={t.cards} className="flex flex-wrap gap-2">{(["mine", "all", "missing"] as const).map((mode) => <button key={mode} type="button" aria-pressed={filters.mode === mode} className={pill(filters.mode === mode)} onClick={() => change({ mode })}>{mode === "all" && <Icon name="cards" className="size-4" />}{t[mode]}</button>)}</div>
        {!me && personal ? <div className="flex max-w-sm flex-col gap-3"><p className="text-sm text-zinc-300">{t.signIn}</p><SignInOptions /><button type="button" className={pill(false)} onClick={() => change({ mode: "all" })}>{t.all}</button></div> : <>
          {alts.length > 0 && <div role="group" aria-label={t.heroMode} className="flex flex-wrap gap-2">{(["every", "signature"] as const).map((heroMode) => <button key={heroMode} type="button" aria-pressed={filters.heroMode === heroMode} className={pill(filters.heroMode === heroMode)} onClick={() => change({ heroMode })}>{t[heroMode]}</button>)}</div>}
          <div className="flex flex-wrap items-center gap-3">
            <input value={filters.q} onChange={(event) => change({ q: event.target.value })} placeholder={t.searchPlaceholder} aria-label={t.search} className={`${field} w-full sm:w-60`} />
            <select value={filters.team} onChange={(event) => change({ team: event.target.value })} aria-label={t.team} className={`${field} max-w-full`}><option value="ALL">{t.allTeams}</option>{teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select>
            <select value={filters.hero} onChange={(event) => change({ hero: event.target.value })} aria-label={t.hero} className={`${field} max-w-full`}><option value="ALL">{t.allHeroes}</option>{heroes.map((hero) => <option key={hero} value={hero}>{hero}</option>)}</select>
            <select value={filters.role} onChange={(event) => change({ role: event.target.value })} aria-label={t.role} className={`${field} max-w-full`}><option value="ALL">{t.allRoles}</option>{roles.map((role) => <option key={role} value={role}>{label(role)}</option>)}</select>
            <select value={filters.sort} onChange={(event) => change({ sort: event.target.value as CollectionPrefs["sort"] })} aria-label={t.sort} className={`${field} max-w-full`}><option value="ovr">{t.sortBy("OVR")}</option><option value="name">{t.sortBy(t.name)}</option>{(["MIR", "MAC", "SUP", "MOV", "POL", "CON"] as const).map((key) => <option key={key} value={key}>{t.sortBy(key)}</option>)}</select>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={filters.onlySpecial} onChange={(event) => change({ onlySpecial: event.target.checked })} className="size-4 accent-amber-300" />{t.onlySpecial}</label>
            <button type="button" className={pill(false)} onClick={() => change({ ...DEFAULT_COLLECTION, mode: filters.mode, view: filters.view })}>{t.clear}</button>
          </div>
          <p className="text-xs text-zinc-500">{t.saved}</p>
          {personal && !owned ? <p role="status" className="text-sm text-zinc-400">{t.loading}</p> : !list.length && <p role="status" className="text-sm text-zinc-400">{filters.mode === "mine" && owned?.size === 0 ? t.empty : t.noMatch}</p>}
          <motion.div layout className="flex flex-wrap justify-center gap-6 sm:justify-start"><AnimatePresence mode="popLayout">{list.slice(0, limit).map((player, index) => <motion.div key={player.id} layout initial={{ opacity: 0, scale: 0.92, y: settled ? 0 : 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: settled ? 0.2 : 0.35, ease: easeOut, delay: settled ? 0 : cascade(index) }}>
            <div className={me && !has(player.id) ? "opacity-80 grayscale transition hover:opacity-100" : undefined}><Card player={player} variant="medium" signature={filters.heroMode === "every" && isMainCard(player) && withAlts.has(player.id)} onOpen={() => onOpenCard(player.id)} /></div>
          </motion.div>)}</AnimatePresence></motion.div>
          {list.length > limit && <button type="button" className={`${primaryBtn} self-center`} onClick={() => setLimit((value) => value + PAGE)}>{t.more(list.length - limit)}</button>}
        </>}
      </>}
    </section>
  );
}

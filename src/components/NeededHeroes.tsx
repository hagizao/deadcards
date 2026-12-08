import { useEffect, useRef, useState } from "react";
import { useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { DEADLOCK_HEROES, NEED_PRIORITIES, NEEDED_HEROES_PATH, neededHeroPath, type NeedPriority, type NeededHeroes as Needs } from "../lib/neededHeroes";
import { pill } from "../lib/ui";
import { HeroFace } from "./CardPicker";
import { Icon } from "./Icon";

const S = strings({
  pt: {
    title: "Prioridades", lead: "Heróis que estão precisando de arte.", adminLead: "Toque num herói para mudar a prioridade.",
    level: { 3: "Urgente", 2: "Precisando", 1: "Normal" }, unmarked: "Sem pedido",
    loadError: "Não foi possível carregar as prioridades.", retry: "Tentar de novo", saveError: (hero: string) => `Não foi possível salvar ${hero}.`,
    change: (hero: string, level: string) => `${hero}: ${level}. Mudar prioridade`, hide: "Recolher", show: "Mostrar",
  },
  en: {
    title: "Priorities", lead: "Heroes that need art.", adminLead: "Tap a hero to change its priority.",
    level: { 3: "Urgent", 2: "Needed", 1: "Normal" }, unmarked: "No request",
    loadError: "Could not load the priorities.", retry: "Try again", saveError: (hero: string) => `Could not save ${hero}.`,
    change: (hero: string, level: string) => `${hero}: ${level}. Change priority`, hide: "Collapse", show: "Show",
  },
  es: {
    title: "Prioridades", lead: "Héroes que necesitan arte.", adminLead: "Toca un héroe para cambiar la prioridad.",
    level: { 3: "Urgente", 2: "Necesario", 1: "Normal" }, unmarked: "Sin pedido",
    loadError: "No se pudieron cargar las prioridades.", retry: "Intentar de nuevo", saveError: (hero: string) => `No se pudo guardar ${hero}.`,
    change: (hero: string, level: string) => `${hero}: ${level}. Cambiar prioridad`, hide: "Ocultar", show: "Mostrar",
  },
});

/** A prioridade aparece só na borda do rosto (e na legenda). Escrita inteira para o Tailwind achar. */
const RING: Record<NeedPriority, string> = { 3: "ring-2 ring-rose-400", 2: "ring-2 ring-amber-400", 1: "ring-2 ring-zinc-300" };
const DOT: Record<NeedPriority, string> = { 3: "bg-rose-400", 2: "bg-amber-400", 1: "bg-zinc-300" };
// sem pedido → normal → precisando → urgente → sem pedido
const NEXT: Record<0 | NeedPriority, NeedPriority | null> = { 0: 1, 1: 2, 2: 3, 3: null };
// recolher fica lembrado neste navegador
const CLOSED_KEY = "art-needs-closed";
const readClosed = () => { try { return localStorage.getItem(CLOSED_KEY) === "1"; } catch { return false; } };

/**
 * Prioridades de arte, dentro do Enviar arte. Quem não é admin vê só os heróis com pedido (do mais urgente ao normal);
 * sem pedido nenhum, a seção some. O admin vê todos em ordem alfabética e toca para trocar a prioridade.
 */
export function NeededHeroes() {
  const t = useT(S);
  const { me } = useData();
  const admin = !!me?.admin;
  const [needs, setNeeds] = useState<Needs>();
  const [failed, setFailed] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  // toques rápidos: só a resposta do último clique vale, senão uma resposta atrasada desfaz a marca mais nova
  const seq = useRef(0);
  const [closed, setClosed] = useState(readClosed);
  const toggle = () => setClosed((c) => { try { localStorage.setItem(CLOSED_KEY, c ? "0" : "1"); } catch { /* sem storage */ } return !c; });

  const fetchNeeds = () =>
    fetch(NEEDED_HEROES_PATH).then((r) => (r.ok ? (r.json() as Promise<Needs>) : Promise.reject(new Error()))).then(setNeeds, () => setFailed(true));
  useEffect(() => { void fetchNeeds(); }, []);
  const retry = () => { setFailed(false); void fetchNeeds(); };

  const cycle = async (hero: string) => {
    if (!needs) return;
    const before = needs;
    const priority = NEXT[needs[hero] ?? 0];
    const next = { ...needs };
    if (priority) next[hero] = priority; else delete next[hero];
    setNeeds(next);
    setSaveError(undefined);
    const mine = ++seq.current;
    try {
      const r = await fetch(neededHeroPath(hero), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ priority }) });
      if (!r.ok) throw new Error();
      const saved = (await r.json()) as Needs;
      if (mine === seq.current) setNeeds(saved);
    } catch {
      if (mine !== seq.current) return;
      setNeeds(before);
      setSaveError(hero);
    }
  };

  const heroes = !needs ? [] : admin
    ? [...DEADLOCK_HEROES].sort((a, b) => a.localeCompare(b))
    : Object.keys(needs).sort((a, b) => needs[b] - needs[a] || a.localeCompare(b));
  // para quem não é admin, nada pedido = nada a mostrar (e enquanto carrega, também nada: a seção é secundária)
  if (!admin && !failed && !heroes.length) return null;

  return (
    <section aria-labelledby="art-needs" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {/* o próprio título recolhe e expande; o hover acende o texto e a seta */}
        <h2 id="art-needs">
          <button type="button" onClick={toggle} aria-expanded={!closed} aria-controls="art-needs-list" title={closed ? t.show : t.hide}
            className="group flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md text-xs font-bold tracking-widest text-zinc-300 uppercase transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:text-zinc-100 sm:min-h-9">
            {t.title}
            <Icon name="chevron-down" className={`size-4 text-zinc-500 transition-[transform,color] group-hover:text-white motion-reduce:transition-none ${closed ? "-rotate-90" : ""}`} />
          </button>
        </h2>
        {!closed && <p className="text-xs text-zinc-400">{admin ? t.adminLead : t.lead}</p>}
        {!closed && (
          <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400" aria-hidden="true">
            {NEED_PRIORITIES.map((l) => <li key={l} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${DOT[l]}`} />{t.level[l]}</li>)}
          </ul>
        )}
      </div>

      <div id="art-needs-list" hidden={closed} className="flex flex-col gap-3">
      {failed ? (
        <div className="flex flex-wrap items-center gap-3" role="alert">
          <p className="text-xs text-zinc-300">{t.loadError}</p>
          <button type="button" onClick={retry} className={pill(false)}>{t.retry}</button>
        </div>
      ) : !needs ? (
        <div className="flex flex-wrap gap-3" aria-busy="true">
          {Array.from({ length: 12 }, (_, i) => <div key={i} className="size-10 rounded-full bg-zinc-100/5" />)}
        </div>
      ) : (
        <ul className="flex flex-wrap gap-x-2 gap-y-3">
          {heroes.map((hero) => {
            const level = needs[hero];
            const label = level ? t.level[level] : t.unmarked;
            const face = <HeroFace hero={hero} className={`size-10 ${level ? RING[level] : "opacity-60 ring-1 ring-zinc-200/15"}`} />;
            const name = <span className="line-clamp-2 w-full text-center text-[11px] leading-tight text-balance wrap-break-word text-zinc-300">{hero}</span>;
            return (
              <li key={hero} className="w-16">
                {admin ? (
                  <button type="button" onClick={() => void cycle(hero)} aria-label={t.change(hero, label)} title={`${hero} · ${label}`}
                    className="flex min-h-11 w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg py-1 transition-colors hover:bg-zinc-100/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/10">
                    {face}{name}
                  </button>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 py-1" title={`${hero} · ${label}`}>
                    {face}{name}<span className="sr-only">{label}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {saveError && <p role="alert" className="text-xs text-rose-300">{t.saveError(saveError)}</p>}
      </div>
    </section>
  );
}

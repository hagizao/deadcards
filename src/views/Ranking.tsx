import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "../components/Icon";
import { RankLogo } from "../components/RankLogo";
import { useLabel } from "../lib/cards";
import { useData } from "../lib/data";
import { strings, useLang, useLocale, useT } from "../lib/i18n";
import {
  DIVISIONS, INACTIVE_DAYS, K_FACTOR, RANK_PATH, movement, standingsFor,
  type RankHistoryEntry, type RankSnapshot, type RankStanding, type RankView,
} from "../lib/rank";
import { easeOut, pageTitle, pill } from "../lib/ui";

const S = strings({
  pt: {
    title: "Ranking",
    intro: "Os times profissionais pelos resultados nos campeonatos. Vencer quem está acima vale mais pontos; perder para quem está abaixo custa mais.",
    views: { europa: "Europa", americas: "Américas", asia: "Ásia", global: "Global" },
    globalNote: "No global, times de regiões diferentes quase nunca se enfrentam: os pontos de uma região não medem a outra com precisão.",
    updated: (d: string) => `Atualizado em ${d}. O ranking é recalculado todo dia às 00:00 (Brasília).`,
    loading: "Carregando o ranking…",
    error: "Não deu para carregar o ranking agora.",
    empty: "O ranking ainda não foi publicado.",
    emptyView: "Nenhum time nesta divisão ainda.",
    team: "Time", points: "Pontos", record: "V-E-D",
    recordLong: (w: number, d: number, l: number) => `${w} ${w === 1 ? "vitória" : "vitórias"}, ${d} ${d === 1 ? "empate" : "empates"}, ${l} ${l === 1 ? "derrota" : "derrotas"}`,
    up: (n: number) => `Subiu ${n} ${n === 1 ? "posição" : "posições"}`,
    down: (n: number) => `Caiu ${n} ${n === 1 ? "posição" : "posições"}`,
    same: "Mesma posição", fresh: "Novo no ranking",
    idle: (n: number) => `${n} dias sem jogar`,
    history: "Últimas 5 partidas", noHistory: "Ainda sem partidas.",
    win: "Vitória", loss: "Derrota", draw: "Empate", wo: "W.O.",
    vs: "contra", adjustment: "Ajuste de pontos",
    cards: "Ver as cartas do time",
    how: "Como funcionam os pontos",
    rules: [
      "Todo time começa com 1500 pontos (o admin pode começar um time com outro valor).",
      `A cada série, o time ganha até ${K_FACTOR} pontos, e o adversário perde o mesmo tanto. Quanto mais forte o adversário, mais vale vencer.`,
      "Placar folgado vale mais: 3–0 x1,35, 2–0 x1,25 e 3–1 x1,1.",
      "O peso do torneio multiplica tudo: semanal x1, torneio grande x1,5, major x2.",
      "Empate (1–1 numa MD2) vale meio resultado. W.O. conta como vitória normal para quem compareceu.",
      `Time há mais de ${INACTIVE_DAYS} dias sem jogar ganha um aviso, mas não perde pontos.`,
    ],
  },
  en: {
    title: "Ranking",
    intro: "Pro teams ranked by their tournament results. Beating a team above you is worth more; losing to a team below you costs more.",
    views: { europa: "Europe", americas: "Americas", asia: "Asia", global: "Global" },
    globalNote: "In the global view, teams from different regions rarely face each other, so one region's points don't measure another's precisely.",
    updated: (d: string) => `Updated ${d}. The ranking is recalculated every day at 00:00 (Brasília time).`,
    loading: "Loading the ranking…",
    error: "Couldn't load the ranking right now.",
    empty: "The ranking hasn't been published yet.",
    emptyView: "No teams in this division yet.",
    team: "Team", points: "Points", record: "W-D-L",
    recordLong: (w: number, d: number, l: number) => `${w} ${w === 1 ? "win" : "wins"}, ${d} ${d === 1 ? "draw" : "draws"}, ${l} ${l === 1 ? "loss" : "losses"}`,
    up: (n: number) => `Up ${n} ${n === 1 ? "place" : "places"}`,
    down: (n: number) => `Down ${n} ${n === 1 ? "place" : "places"}`,
    same: "Same place", fresh: "New in the ranking",
    idle: (n: number) => `${n} days without playing`,
    history: "Last 5 matches", noHistory: "No matches yet.",
    win: "Win", loss: "Loss", draw: "Draw", wo: "Forfeit",
    vs: "vs", adjustment: "Points adjustment",
    cards: "See the team's cards",
    how: "How points work",
    rules: [
      "Every team starts at 1500 points (the admin can start a team at another value).",
      `Each series, a team wins up to ${K_FACTOR} points and the opponent loses the same. The stronger the opponent, the more a win is worth.`,
      "Wide scores are worth more: 3–0 x1.35, 2–0 x1.25 and 3–1 x1.1.",
      "The tournament weight multiplies everything: weekly x1, big tournament x1.5, major x2.",
      "A draw (1–1 in a Bo2) counts as half a result. A forfeit counts as a normal win for the team that showed up.",
      `Teams with no matches for more than ${INACTIVE_DAYS} days get a notice, but don't lose points.`,
    ],
  },
  es: {
    title: "Ranking",
    intro: "Los equipos profesionales según sus resultados en torneos. Ganarle a uno de arriba vale más puntos; perder con uno de abajo cuesta más.",
    views: { europa: "Europa", americas: "Américas", asia: "Asia", global: "Global" },
    globalNote: "En el global, equipos de regiones distintas casi nunca se enfrentan: los puntos de una región no miden a otra con precisión.",
    updated: (d: string) => `Actualizado el ${d}. El ranking se recalcula todos los días a las 00:00 (hora de Brasilia).`,
    loading: "Cargando el ranking…",
    error: "No se pudo cargar el ranking ahora.",
    empty: "El ranking aún no se publicó.",
    emptyView: "Todavía no hay equipos en esta división.",
    team: "Equipo", points: "Puntos", record: "V-E-D",
    recordLong: (w: number, d: number, l: number) => `${w} ${w === 1 ? "victoria" : "victorias"}, ${d} ${d === 1 ? "empate" : "empates"}, ${l} ${l === 1 ? "derrota" : "derrotas"}`,
    up: (n: number) => `Subió ${n} ${n === 1 ? "puesto" : "puestos"}`,
    down: (n: number) => `Bajó ${n} ${n === 1 ? "puesto" : "puestos"}`,
    same: "Mismo puesto", fresh: "Nuevo en el ranking",
    idle: (n: number) => `${n} días sin jugar`,
    history: "Últimas 5 partidas", noHistory: "Todavía sin partidas.",
    win: "Victoria", loss: "Derrota", draw: "Empate", wo: "W.O.",
    vs: "contra", adjustment: "Ajuste de puntos",
    cards: "Ver las cartas del equipo",
    how: "Cómo funcionan los puntos",
    rules: [
      "Todo equipo empieza con 1500 puntos (el admin puede empezar un equipo con otro valor).",
      `En cada serie, el equipo gana hasta ${K_FACTOR} puntos y el rival pierde lo mismo. Cuanto más fuerte el rival, más vale ganar.`,
      "Un marcador amplio vale más: 3–0 x1,35, 2–0 x1,25 y 3–1 x1,1.",
      "El peso del torneo lo multiplica todo: semanal x1, torneo grande x1,5, major x2.",
      "El empate (1–1 en un Bo2) vale medio resultado. El W.O. cuenta como victoria normal para quien se presentó.",
      `Un equipo con más de ${INACTIVE_DAYS} días sin jugar recibe un aviso, pero no pierde puntos.`,
    ],
  },
});

const VIEWS: RankView[] = [...DIVISIONS, "global"];
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(Math.round(n))}`;

type Load = { state: "loading" } | { state: "error" } | { state: "ready"; snapshot: RankSnapshot | null };

export function Ranking({ onOpenTeam }: { onOpenTeam: (teamId: string) => void }) {
  const t = useT(S);
  const { lang } = useLang();
  const locale = useLocale();
  const [load, setLoad] = useState<Load>({ state: "loading" });
  // quem lê em inglês costuma acompanhar a Europa; português e espanhol, as Américas
  const [view, setView] = useState<RankView>(lang === "en" ? "europa" : "americas");
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(RANK_PATH)
      .then((r) => (r.ok ? (r.json() as Promise<RankSnapshot | null>) : Promise.reject(new Error(String(r.status)))))
      .then((snapshot) => { if (alive) setLoad({ state: "ready", snapshot }); }, () => { if (alive) setLoad({ state: "error" }); });
    return () => { alive = false; };
  }, []);

  const snapshot = load.state === "ready" ? load.snapshot : null;
  const list = useMemo(() => (snapshot ? standingsFor(snapshot.standings, view) : []), [snapshot, view]);

  return (
    <section className="flex flex-col gap-6">
      <div className="flex max-w-3xl flex-col gap-3">
        <h1 className={pageTitle}>{t.title}</h1>
        <p className="text-sm text-zinc-300 sm:text-base">{t.intro}</p>
      </div>

      <div className="flex flex-wrap gap-1" role="group" aria-label={t.title}>
        {VIEWS.map((v) => (
          <button key={v} type="button" aria-pressed={view === v} className={pill(view === v)} onClick={() => { setView(v); setOpen(null); }}>
            {t.views[v]}
          </button>
        ))}
      </div>
      {view === "global" && <p className="max-w-3xl text-xs text-amber-200/90">{t.globalNote}</p>}

      {load.state === "loading" && <p className="text-sm text-zinc-400" aria-live="polite">{t.loading}</p>}
      {load.state === "error" && <p className="text-sm text-red-300">{t.error}</p>}
      {load.state === "ready" && !snapshot && <p className="text-sm text-zinc-400">{t.empty}</p>}
      {snapshot && (
        <>
          <ol className="flex flex-col gap-1.5" aria-label={`${t.title}: ${t.views[view]}`}>
            {list.map((s, i) => (
              <Row key={s.teamId} s={s} position={i + 1} snapshot={snapshot} view={view} open={open === s.teamId}
                onToggle={() => setOpen((o) => (o === s.teamId ? null : s.teamId))} onOpenTeam={onOpenTeam} />
            ))}
          </ol>
          {!list.length && <p className="text-sm text-zinc-400">{t.emptyView}</p>}
          <p className="text-xs text-zinc-500">
            {t.updated(new Date(snapshot.at * 1000).toLocaleString(locale, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }))}
          </p>
        </>
      )}

      <details className="group max-w-3xl rounded-2xl bg-zinc-950/50 p-4 sm:p-5">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm font-bold tracking-widest text-zinc-100 uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:min-h-9">
          {t.how}
          <Icon name="chevron-down" className="size-5 text-zinc-400 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-sm text-zinc-300">
          {t.rules.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </details>
    </section>
  );
}

function Movement({ value, hasPrevious }: { value: number | null; hasPrevious: boolean }) {
  const t = useT(S);
  if (value === null) {
    return hasPrevious ? <span className="text-[10px] font-bold tracking-wider text-area uppercase" title={t.fresh}><span className="sr-only">{t.fresh}</span><span aria-hidden="true">•</span></span> : null;
  }
  if (value === 0) return <span className="text-zinc-600" title={t.same}><span className="sr-only">{t.same}</span><span aria-hidden="true">–</span></span>;
  const up = value > 0;
  return (
    <span className={`flex items-center text-xs font-bold tabular-nums ${up ? "text-emerald-300" : "text-red-300"}`} title={up ? t.up(value) : t.down(-value)}>
      <Icon name={up ? "chevron-up" : "chevron-down"} className="size-3.5" />
      <span aria-hidden="true">{Math.abs(value)}</span>
      <span className="sr-only">{up ? t.up(value) : t.down(-value)}</span>
    </span>
  );
}

function Row({ s, position, snapshot, view, open, onToggle, onOpenTeam }: {
  s: RankStanding; position: number; snapshot: RankSnapshot; view: RankView; open: boolean; onToggle: () => void; onOpenTeam: (id: string) => void;
}) {
  const t = useT(S);
  const label = useLabel();
  const { teams } = useData();
  const linked = s.linkedTeamId ? teams.find((x) => x.id === s.linkedTeamId) : undefined;
  const logo = s.logo ?? linked?.logo;
  const panel = `rank-${s.teamId}`;
  return (
    <li className={`rounded-xl transition-colors ${open ? "bg-zinc-900/80" : "bg-zinc-950/50"}`}>
      <button type="button" aria-expanded={open} aria-controls={panel} onClick={onToggle}
        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-zinc-100/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/10 sm:gap-4 sm:px-4">
        <span className="w-6 text-right font-display text-lg font-extrabold text-zinc-100 tabular-nums sm:w-8 sm:text-xl">{position}</span>
        <span className="flex w-7 justify-center"><Movement value={movement(snapshot, s.teamId, view, position)} hasPrevious={snapshot.previousDay !== null} /></span>
        <RankLogo team={{ name: s.name, tag: s.tag, logo }} className="size-10 sm:size-11" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex min-w-0 items-baseline gap-2">
            <span className="truncate font-bold text-zinc-100">{s.name}</span>
            {s.tag && <span className="hidden text-xs text-zinc-500 sm:inline">{s.tag}</span>}
          </span>
          <span className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
            {view === "global" && <span>{label(s.region)}</span>}
            <span className="tabular-nums" title={t.recordLong(s.wins, s.draws, s.losses)}>
              <span className="sr-only">{t.recordLong(s.wins, s.draws, s.losses)}</span>
              <span aria-hidden="true">{s.wins}-{s.draws}-{s.losses}</span>
            </span>
            {s.idleDays !== null && <span className="text-amber-300">{t.idle(s.idleDays)}</span>}
          </span>
        </span>
        <span className="flex flex-col items-end">
          <span className="font-display text-xl font-extrabold text-area tabular-nums sm:text-2xl">{Math.round(s.rating)}</span>
          <span className="text-[10px] tracking-widest text-zinc-500 uppercase">{t.points}</span>
        </span>
        <Icon name="chevron-down" className={`size-5 shrink-0 text-zinc-500 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={panel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: easeOut }}>
            <TeamHistory teamId={s.teamId} snapshot={snapshot} linkedTeamId={linked?.id} onOpenTeam={onOpenTeam} />
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

const LATEST_SERIES = 5;

/** Mais recentes primeiro, até a 5ª série; ajustes entre elas continuam aparecendo. */
function latest(history: RankHistoryEntry[]): RankHistoryEntry[] {
  const out: RankHistoryEntry[] = [];
  let seriesCount = 0;
  for (const h of [...history].reverse()) {
    if (h.kind === "series") {
      if (seriesCount === LATEST_SERIES) break;
      seriesCount++;
    }
    out.push(h);
  }
  return out;
}

function TeamHistory({ teamId, snapshot, linkedTeamId, onOpenTeam }: { teamId: string; snapshot: RankSnapshot; linkedTeamId?: string; onOpenTeam: (id: string) => void }) {
  const t = useT(S);
  const [history, setHistory] = useState<RankHistoryEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(`${RANK_PATH}/teams/${encodeURIComponent(teamId)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ team: RankStanding }>) : Promise.reject(new Error(String(r.status)))))
      .then((b) => { if (alive) setHistory(b.team.history); }, () => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [teamId]);

  return (
    <div className="flex flex-col gap-3 px-3 pb-4 sm:px-4">
      <h3 className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">{t.history}</h3>
      {failed && <p className="text-sm text-red-300">{t.error}</p>}
      {!failed && !history && <p className="text-sm text-zinc-500" aria-live="polite">{t.loading}</p>}
      {history && !history.length && <p className="text-sm text-zinc-500">{t.noHistory}</p>}
      {history && history.length > 0 && (
        <ul className="flex flex-col gap-1">
          {latest(history).map((h) => <HistoryLine key={h.kind === "series" ? h.seriesId : h.adjustmentId} h={h} snapshot={snapshot} />)}
        </ul>
      )}
      {linkedTeamId && (
        <button type="button" className={`${pill(false)} w-fit`} onClick={() => onOpenTeam(linkedTeamId)}>
          {t.cards}
          <Icon name="chevron-right" className="size-4" />
        </button>
      )}
    </div>
  );
}

function HistoryLine({ h, snapshot }: { h: RankHistoryEntry; snapshot: RankSnapshot }) {
  const t = useT(S);
  const locale = useLocale();
  const date = new Date(h.at * 1000).toLocaleDateString(locale, { day: "2-digit", month: "2-digit" });
  const delta = <span className={`font-bold tabular-nums ${h.delta >= 0 ? "text-emerald-300" : "text-red-300"}`}>{signed(h.delta)}</span>;
  if (h.kind === "adjustment") {
    return (
      <li className="flex flex-wrap items-baseline gap-x-2 rounded-lg bg-zinc-950/60 px-3 py-2 text-sm">
        <span className="w-12 shrink-0 text-xs text-zinc-500 tabular-nums">{date}</span>
        <span className="font-bold text-zinc-200">{t.adjustment}</span>
        <span className="order-last min-w-0 basis-full text-zinc-400 sm:order-0 sm:flex-1 sm:basis-auto">{h.reason}</span>
        <span className="flex-1 sm:hidden" />
        {delta} <span className="text-xs text-zinc-500 tabular-nums">→ {Math.round(h.rating)}</span>
      </li>
    );
  }
  const opponent = snapshot.standings.find((s) => s.teamId === h.opponentId)?.name ?? "?";
  const tournament = snapshot.tournaments.find((x) => x.id === h.tournamentId);
  const tone = h.result === "win" ? "text-emerald-300" : h.result === "loss" ? "text-red-300" : "text-zinc-300";
  return (
    <li className="flex flex-wrap items-baseline gap-x-2 rounded-lg bg-zinc-950/60 px-3 py-2 text-sm">
      <span className="w-12 shrink-0 text-xs text-zinc-500 tabular-nums">{date}</span>
      <span className={`font-bold ${tone}`}>{t[h.result]}</span>
      <span className="order-last min-w-0 basis-full text-zinc-300 sm:order-0 sm:flex-1 sm:basis-auto">
        {t.vs} <span className="font-bold text-zinc-100">{opponent}</span>{" "}
        <span className="tabular-nums">{h.wo ? t.wo : `${h.score[0]}–${h.score[1]}`}</span>
        {tournament && <span className="text-xs text-zinc-500"> · {tournament.name} x{String(tournament.weight).replace(".", ",")}</span>}
      </span>
      <span className="flex-1 sm:hidden" />
      {delta} <span className="text-xs text-zinc-500 tabular-nums">→ {Math.round(h.rating)}</span>
    </li>
  );
}

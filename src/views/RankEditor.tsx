import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { HoldButton } from "../components/HoldButton";
import { api } from "../lib/data";
import {
  BEST_OF, DEFAULT_RATING, RANK_NAME_MAX, RANK_NOTE_MAX, RANK_PATH, RANK_REGIONS, RANK_TAG_MAX, RATING_MAX, RATING_MIN, TOURNAMENT_WEIGHT_MAX,
  TOURNAMENT_WEIGHT_MIN, computeRanking, previewSeries, scoresFor, seriesAffectedFrom, validateAdjustment, validateSeries, validateTeam, validateTournament,
  type BestOf, type RankAdjustment, type RankAdminPayload, type RankError, type RankSeries, type RankTeam, type RankTournament,
} from "../lib/rank";
import { field, pill, primaryBtn } from "../lib/ui";

// Editor (só admin, em português como o resto do Editor): times, torneios, resultados e ajustes do ranking.
// Os pontos não são guardados: o ranking é recalculado do zero (src/lib/rank.ts) e o público vê o retrato do dia.

const TABS = [
  { id: "series", label: "Resultados" },
  { id: "teams", label: "Times" },
  { id: "tournaments", label: "Torneios" },
  { id: "adjustments", label: "Ajustes" },
] as const;
type Tab = (typeof TABS)[number]["id"];

const ERRORS: Record<RankError | "in-use" | "link" | "logo" | "login" | "forbidden", string> = {
  name: "Dê um nome.",
  tag: `A sigla tem até ${RANK_TAG_MAX} letras.`,
  region: "Escolha a região.",
  rating: `Os pontos ficam entre ${RATING_MIN} e ${RATING_MAX}.`,
  weight: `O peso fica entre ${TOURNAMENT_WEIGHT_MIN} e ${TOURNAMENT_WEIGHT_MAX}.`,
  reason: "Escreva o motivo.",
  "same-team": "Escolha dois times diferentes.",
  team: "Escolha os times.",
  tournament: "Escolha o torneio.",
  "best-of": "Escolha o formato.",
  score: "Escolha o placar.",
  wo: "No W.O., escolha quem compareceu.",
  date: "A data não pode ser no futuro.",
  note: `A observação tem até ${RANK_NOTE_MAX} letras.`,
  "in-use": "Tem séries lançadas: desative em vez de excluir.",
  link: "A ligação escolhida não existe mais.",
  logo: "Logo inválida.",
  login: "Entre de novo.",
  forbidden: "Sem permissão.",
};
const errorText = (code: string | undefined) => (code && code in ERRORS ? ERRORS[code as keyof typeof ERRORS] : "Falhou");

const ghostBtn = "min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-widest text-zinc-300 cursor-pointer transition-colors hover:bg-zinc-100/5 hover:text-white active:bg-zinc-100/10 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100";
const dangerBtn = "min-h-11 sm:min-h-9 inline-flex items-center justify-center px-3 rounded-lg text-xs font-bold text-red-300 cursor-pointer transition-colors hover:bg-red-500/15 hover:text-red-200 active:bg-red-500/25 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100";
const row = "flex flex-wrap items-center gap-3 rounded-xl bg-zinc-950/50 p-3";
const panel = "flex flex-col gap-4 rounded-2xl bg-zinc-950/60 p-5";

const newId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const nowSec = () => Math.floor(Date.now() / 1000);
/** Segundos UTC ⇄ valor do <input type="datetime-local">, no fuso de quem usa o Editor. */
const toLocalInput = (at: number) => {
  const d = new Date(at * 1000);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const fromLocalInput = (v: string) => Math.floor(new Date(v).getTime() / 1000);
const dateText = (at: number) => new Date(at * 1000).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
const signed = (n: number) => `${n >= 0 ? "+" : "−"}${Math.abs(Math.round(n))}`;
/** "x" e não "×": a fonte do site não tem o sinal de vezes. */
const weightText = (w: number) => `x${String(w).replace(".", ",")}`;

function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">{label}</span>
      {children}
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </label>
  );
}

async function call(path: string, method: string, body?: unknown): Promise<RankAdminPayload> {
  const r = await fetch(`${RANK_PATH}/${path}`, {
    method, headers: body === undefined ? undefined : { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await r.json().catch(() => null);
  if (!r.ok) throw new Error(errorText((json as { code?: string } | null)?.code));
  return json as RankAdminPayload;
}

export function RankEditor() {
  const [payload, setPayload] = useState<RankAdminPayload | null>(null);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<Tab>("series");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    call("admin", "GET").then(setPayload, (e: Error) => setLoadError(e.message));
  }, []);

  /** Grava e troca os dados pelo que o servidor devolveu. Devolve false se falhou (a mensagem já aparece). */
  const run = useCallback(async (path: string, method: string, body: unknown, ok: string) => {
    setBusy(true);
    setMsg("");
    try {
      setPayload(await call(path, method, body));
      setMsg(ok);
      return true;
    } catch (e) {
      setMsg(`Erro: ${(e as Error).message}`);
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  if (loadError) return <p className="text-sm text-red-300">Não deu para carregar o ranking: {loadError}</p>;
  if (!payload) return <p className="text-sm text-zinc-400" aria-live="polite">Carregando o ranking…</p>;
  const ctx = { payload, busy, run };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Ranking dos times</h2>
          <p className="text-sm text-zinc-400">
            Lance os resultados aqui. O site recalcula tudo do zero todo dia às 00:00 de Brasília; para publicar antes, use “Atualizar agora”.
          </p>
          <p className="text-xs text-zinc-500">
            {payload.snapshot ? `Última atualização: ${dateText(payload.snapshot.at)}` : "O ranking ainda não foi publicado."}
          </p>
        </div>
        <button type="button" className={primaryBtn} disabled={busy} onClick={() => run("refresh", "POST", undefined, "Ranking atualizado no site.")}>
          {busy ? "Salvando…" : "Atualizar agora"}
        </button>
      </div>

      <div role="tablist" aria-label="Partes do ranking" className="flex flex-wrap gap-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className={pill(tab === t.id)} onClick={() => { setTab(t.id); setMsg(""); }}>
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {msg && (
          <motion.p key={msg} role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`text-sm ${msg.startsWith("Erro") ? "text-red-300" : "text-emerald-300"}`}>
            {msg}
          </motion.p>
        )}
      </AnimatePresence>

      {tab === "series" && <SeriesTab {...ctx} />}
      {tab === "teams" && <TeamsTab {...ctx} />}
      {tab === "tournaments" && <TournamentsTab {...ctx} />}
      {tab === "adjustments" && <AdjustmentsTab {...ctx} />}
    </div>
  );
}

type Ctx = { payload: RankAdminPayload; busy: boolean; run: (path: string, method: string, body: unknown, ok: string) => Promise<boolean> };

function useNames(payload: RankAdminPayload) {
  return useMemo(() => {
    const teams = new Map(payload.data.teams.map((t) => [t.id, t]));
    const tournaments = new Map(payload.data.tournaments.map((t) => [t.id, t]));
    return { team: (id: string) => teams.get(id)?.name ?? "?", tournament: (id: string) => tournaments.get(id) };
  }, [payload]);
}

/** Os pontos de hoje, recalculados com o que está no Editor (podem estar à frente do site até a próxima atualização). */
function useRatings(payload: RankAdminPayload) {
  return useMemo(() => new Map(computeRanking(payload.data, nowSec()).map((s) => [s.teamId, s])), [payload]);
}

// ─── Resultados ──────────────────────────────────────────────────────────────

type SeriesDraft = Omit<RankSeries, "createdAt"> & { createdAt?: number };

function blankSeries(base?: Partial<SeriesDraft>): SeriesDraft {
  return { id: "", tournamentId: "", playedAt: nowSec(), bestOf: 3, teamA: "", teamB: "", scoreA: -1, scoreB: -1, ...base };
}

function SeriesTab({ payload, busy, run }: Ctx) {
  const { data } = payload;
  const names = useNames(payload);
  const [d, setD] = useState<SeriesDraft>(() => blankSeries({ tournamentId: data.tournaments.at(-1)?.id ?? "" }));
  const set = (patch: Partial<SeriesDraft>) => setD((s) => ({ ...s, ...patch }));
  const activeTeams = data.teams.filter((t) => t.active || t.id === d.teamA || t.id === d.teamB);
  const sorted = [...activeTeams].sort((a, b) => a.name.localeCompare(b.name));

  const draft: RankSeries = { ...d, id: d.id || "draft", createdAt: d.createdAt ?? nowSec(), scoreA: Math.max(d.scoreA, 0), scoreB: Math.max(d.scoreB, 0) };
  const ids = { teams: new Set(data.teams.map((t) => t.id)), tournaments: new Set(data.tournaments.map((t) => t.id)) };
  const error = d.scoreA < 0 && !d.woWinner ? "score" : validateSeries(draft, ids, nowSec());
  const preview = error ? null : previewSeries(data, draft);
  const later = seriesAffectedFrom({ ...data, series: data.series.filter((s) => s.id !== d.id) }, d.playedAt + 1);

  const save = async (again: boolean) => {
    const id = d.id || newId("serie");
    const ok = await run(`series/${id}`, "PUT", { ...draft, id, woWinner: d.woWinner ?? null }, d.id ? "Série corrigida." : "Série lançada.");
    if (ok) setD(again ? blankSeries({ tournamentId: d.tournamentId, playedAt: d.playedAt, bestOf: d.bestOf }) : blankSeries({ tournamentId: d.tournamentId }));
  };

  const scoreOptions = scoresFor(d.bestOf).flatMap(([w, l]) => (w === l ? [[w, l]] : [[w, l], [l, w]]));
  const recent = [...data.series].sort((a, b) => b.playedAt - a.playedAt || b.createdAt - a.createdAt).slice(0, 20);

  if (data.teams.length < 2 || !data.tournaments.length) {
    return <p className="text-sm text-zinc-400">Para lançar resultados, cadastre pelo menos dois times e um torneio.</p>;
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className={panel}>
        <h3 className="text-base font-black tracking-[0.12em] text-white uppercase">{d.id ? "Corrigir série" : "Lançar série"}</h3>
        <div className="flex flex-wrap gap-4">
          <div className="min-w-48 flex-1">
            <Field label="Torneio">
              <select className={field} value={d.tournamentId} onChange={(e) => set({ tournamentId: e.target.value })}>
                <option value="">Escolha…</option>
                {data.tournaments.map((t) => <option key={t.id} value={t.id}>{t.name} ({weightText(t.weight)})</option>)}
              </select>
            </Field>
          </div>
          <div className="min-w-48 flex-1">
            <Field label="Data e hora">
              <input type="datetime-local" className={field} value={toLocalInput(d.playedAt)} max={toLocalInput(nowSec())}
                onChange={(e) => e.target.value && set({ playedAt: fromLocalInput(e.target.value) })} />
            </Field>
          </div>
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="pb-1.5 text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Formato</legend>
          <div className="flex flex-wrap gap-1">
            {BEST_OF.map((b) => (
              <button key={b} type="button" aria-pressed={d.bestOf === b} className={pill(d.bestOf === b)} onClick={() => set({ bestOf: b as BestOf, scoreA: -1, scoreB: -1 })}>MD{b}</button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap gap-4">
          {(["teamA", "teamB"] as const).map((side) => (
            <div key={side} className="min-w-40 flex-1">
              <Field label={side === "teamA" ? "Time A" : "Time B"}>
                <select className={field} value={d[side]} onChange={(e) => set({ [side]: e.target.value, woWinner: undefined })}>
                  <option value="">Escolha…</option>
                  {sorted.map((t) => <option key={t.id} value={t.id} disabled={t.id === (side === "teamA" ? d.teamB : d.teamA)}>{t.name}</option>)}
                </select>
              </Field>
            </div>
          ))}
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="pb-1.5 text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Placar (A – B)</legend>
          <div className="flex flex-wrap gap-1">
            {scoreOptions.map(([a, b]) => {
              const on = !d.woWinner && d.scoreA === a && d.scoreB === b;
              return (
                <button key={`${a}-${b}`} type="button" aria-pressed={on} className={pill(on)} onClick={() => set({ scoreA: a, scoreB: b, woWinner: undefined })}>
                  {a} – {b}{a === b ? " (empate)" : ""}
                </button>
              );
            })}
            {(["teamA", "teamB"] as const).map((side) => {
              const id = d[side];
              const on = Boolean(id) && d.woWinner === id;
              return (
                <button key={side} type="button" aria-pressed={on} disabled={!id} className={pill(on)} onClick={() => set({ woWinner: id, scoreA: 0, scoreB: 0 })}>
                  W.O. para {id ? names.team(id) : side === "teamA" ? "A" : "B"}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-zinc-500">No W.O., escolha o time que compareceu: conta como vitória normal (x1) para ele.</span>
        </fieldset>

        <Field label={`Observação (opcional, ${d.note?.length ?? 0}/${RANK_NOTE_MAX})`}>
          <input className={field} value={d.note ?? ""} maxLength={RANK_NOTE_MAX} placeholder="Ex.: final, semifinal" onChange={(e) => set({ note: e.target.value || undefined })} />
        </Field>

        <div className="flex flex-col gap-1 rounded-xl bg-zinc-900/70 p-3 text-sm" aria-live="polite">
          {preview ? (
            <>
              <p className="text-zinc-200">
                <span className="font-bold">{names.team(d.teamA)}</span> <Delta n={preview.deltaA} /> ({Math.round(preview.ratingA)}) ·{" "}
                <span className="font-bold">{names.team(d.teamB)}</span> <Delta n={preview.deltaB} /> ({Math.round(preview.ratingB)})
              </p>
              {later > 0 && <p className="text-xs text-amber-300">Esta série é anterior a outras {later}: os pontos delas também mudam.</p>}
            </>
          ) : (
            <p className="text-zinc-400">{error ? errorText(error) : "Prévia indisponível."}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={primaryBtn} disabled={busy || Boolean(error)} onClick={() => save(false)}>{d.id ? "Salvar correção" : "Salvar"}</button>
          {!d.id && <button type="button" className={ghostBtn} disabled={busy || Boolean(error)} onClick={() => save(true)}>Salvar e lançar outra</button>}
          {d.id && <button type="button" className={ghostBtn} onClick={() => setD(blankSeries({ tournamentId: d.tournamentId }))}>Cancelar</button>}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-bold tracking-[0.12em] text-zinc-300 uppercase">Séries ({data.series.length})</h3>
        {recent.map((s) => (
          <div key={s.id} className={`${row} ${d.id === s.id ? "bg-zinc-100/10" : ""}`}>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-sm text-zinc-100">
                <span className="font-bold">{names.team(s.teamA)}</span>{" "}
                {s.woWinner ? <span className="text-amber-300">W.O.</span> : <span className="tabular-nums">{s.scoreA} – {s.scoreB}</span>}{" "}
                <span className="font-bold">{names.team(s.teamB)}</span>
              </p>
              <p className="text-xs text-zinc-500">
                {dateText(s.playedAt)} · {names.tournament(s.tournamentId)?.name ?? "?"} · MD{s.bestOf}{s.note ? ` · ${s.note}` : ""}
              </p>
            </div>
            <button type="button" className={ghostBtn} onClick={() => setD({ ...s })}>Corrigir</button>
            <HoldButton className={dangerBtn} disabled={busy} label={`Excluir a série ${names.team(s.teamA)} × ${names.team(s.teamB)}`}
              onConfirm={() => { void run(`series/${s.id}`, "DELETE", undefined, "Série excluída."); if (d.id === s.id) setD(blankSeries({ tournamentId: d.tournamentId })); }}>
              ✕
            </HoldButton>
          </div>
        ))}
        {!recent.length && <p className="text-sm text-zinc-400">Nenhuma série lançada ainda.</p>}
        {data.series.length > recent.length && <p className="text-xs text-zinc-500">Mostrando as {recent.length} mais recentes.</p>}
      </div>
    </div>
  );
}

function Delta({ n }: { n: number }) {
  return <span className={`font-bold tabular-nums ${n >= 0 ? "text-emerald-300" : "text-red-300"}`}>{signed(n)}</span>;
}

// ─── Times ───────────────────────────────────────────────────────────────────

function TeamsTab({ payload, busy, run }: Ctx) {
  const ratings = useRatings(payload);
  const [d, setD] = useState<RankTeam | null>(null);
  const [uploading, setUploading] = useState(false);
  const set = (patch: Partial<RankTeam>) => setD((t) => (t ? { ...t, ...patch } : t));
  const error = d ? validateTeam(d) : null;
  const linked = (id?: string) => payload.links.teams.find((t) => t.id === id);
  const teams = [...payload.data.teams].sort((a, b) => Number(b.active) - Number(a.active) || (ratings.get(b.id)?.rating ?? 0) - (ratings.get(a.id)?.rating ?? 0));

  const save = async () => {
    if (!d) return;
    const id = d.id || newId("time");
    if (await run(`teams/${id}`, "PUT", { ...d, teamId: d.teamId ?? null, logo: d.logo ?? null }, `Time "${d.name.trim()}" salvo.`)) setD(null);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold tracking-[0.12em] text-zinc-300 uppercase">Times ({payload.data.teams.length})</h3>
          {!d && <button type="button" className={primaryBtn} onClick={() => setD({ id: "", name: "", region: "Europa", startRating: DEFAULT_RATING, active: true })}>+ Novo time</button>}
        </div>
        {teams.map((t) => {
          const r = ratings.get(t.id);
          return (
            <div key={t.id} className={`${row} ${d?.id === t.id ? "bg-zinc-100/10" : ""} ${t.active ? "" : "opacity-60"}`}>
              <RankLogo team={t} />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate font-bold text-zinc-100">{t.name}{t.active ? "" : " (inativo)"}</p>
                <p className="text-xs text-zinc-500">
                  {t.region} · {Math.round(r?.rating ?? t.startRating)} pts · {r ? `${r.wins}V ${r.draws}E ${r.losses}D` : ""}
                  {t.teamId ? ` · cartas: ${linked(t.teamId)?.name ?? "?"}` : ""}
                </p>
              </div>
              <button type="button" className={ghostBtn} onClick={() => setD({ ...t })}>Editar</button>
              <HoldButton className={dangerBtn} disabled={busy} label={`Excluir ${t.name}`}
                onConfirm={() => { void run(`teams/${t.id}`, "DELETE", undefined, "Time excluído."); if (d?.id === t.id) setD(null); }}>
                ✕
              </HoldButton>
            </div>
          );
        })}
        {!teams.length && <p className="text-sm text-zinc-400">Nenhum time ainda.</p>}
      </div>

      {d && (
        <div className={panel}>
          <h3 className="text-base font-black tracking-[0.12em] text-white uppercase">{d.id ? `Editar ${d.name}` : "Novo time"}</h3>
          <p className="text-xs text-zinc-500">Jogadores não são pedidos: o ranking conta só o time.</p>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-48 flex-2"><Field label="Nome"><input className={field} value={d.name} maxLength={RANK_NAME_MAX} onChange={(e) => set({ name: e.target.value })} /></Field></div>
            <div className="min-w-24 flex-1"><Field label="Sigla (opcional)"><input className={field} value={d.tag ?? ""} maxLength={RANK_TAG_MAX} onChange={(e) => set({ tag: e.target.value || undefined })} /></Field></div>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-48 flex-1">
              <Field label="Região" hint="América do Norte e do Sul ficam juntas na divisão Américas. Sem Time só aparece no global.">
                <select className={field} value={d.region} onChange={(e) => set({ region: e.target.value })}>
                  {RANK_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
            </div>
            <div className="min-w-32 flex-1">
              <Field label="Pontos iniciais" hint={`Padrão ${DEFAULT_RATING}. Para trocar depois de jogar, use um ajuste.`}>
                <input type="number" inputMode="numeric" className={field} min={RATING_MIN} max={RATING_MAX} step={10} value={d.startRating}
                  onChange={(e) => set({ startRating: Number(e.target.value) })} />
              </Field>
            </div>
          </div>
          <Field label="Time das cartas (opcional)" hint="Só liga os dois; nada muda no time das cartas.">
            <select className={field} value={d.teamId ?? ""} onChange={(e) => set({ teamId: e.target.value || undefined })}>
              <option value="">Nenhum</option>
              {payload.links.teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.region})</option>)}
            </select>
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <RankLogo team={d} />
            <label className={`${ghostBtn} ${uploading ? "opacity-50" : ""}`}>
              {uploading ? "Enviando…" : d.logo ? "Trocar logo" : "Enviar logo"}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={uploading}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  setUploading(true);
                  try { set({ logo: await api.upload("teams", f) }); } catch (err) { alert((err as Error).message); } finally { setUploading(false); }
                }} />
            </label>
            {d.logo && <button type="button" className={ghostBtn} onClick={() => set({ logo: undefined })}>Remover logo</button>}
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-zinc-200 sm:min-h-9">
            <input type="checkbox" className="size-4 accent-zinc-100" checked={d.active} onChange={(e) => set({ active: e.target.checked })} />
            Ativo (inativo some do ranking, mas o histórico fica)
          </label>
          {error && <p className="text-sm text-amber-300">{errorText(error)}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={primaryBtn} disabled={busy || Boolean(error)} onClick={save}>{d.id ? "Salvar" : "Criar time"}</button>
            <button type="button" className={ghostBtn} onClick={() => setD(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}

function RankLogo({ team }: { team: Pick<RankTeam, "name" | "tag" | "logo"> }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-900 text-[10px] font-black tracking-wider text-zinc-300">
      {team.logo ? <img src={team.logo} alt="" className="size-full object-cover" /> : (team.tag || team.name.slice(0, 3) || "?").toUpperCase()}
    </span>
  );
}

// ─── Torneios ────────────────────────────────────────────────────────────────

const WEIGHT_SHORTCUTS = [
  { w: 1, label: "x1 semanal" },
  { w: 1.5, label: "x1,5 grande" },
  { w: 2, label: "x2 major" },
];

function TournamentsTab({ payload, busy, run }: Ctx) {
  const [d, setD] = useState<RankTournament | null>(null);
  const set = (patch: Partial<RankTournament>) => setD((t) => (t ? { ...t, ...patch } : t));
  const error = d ? validateTournament(d) : null;
  const count = (id: string) => payload.data.series.filter((s) => s.tournamentId === id).length;

  const save = async () => {
    if (!d) return;
    const id = d.id || newId("torneio");
    if (await run(`tournaments/${id}`, "PUT", { ...d, tournamentId: d.tournamentId ?? null }, `Torneio "${d.name.trim()}" salvo.`)) setD(null);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold tracking-[0.12em] text-zinc-300 uppercase">Torneios ({payload.data.tournaments.length})</h3>
          {!d && <button type="button" className={primaryBtn} onClick={() => setD({ id: "", name: "", weight: 1 })}>+ Novo torneio</button>}
        </div>
        {payload.data.tournaments.map((t) => (
          <div key={t.id} className={`${row} ${d?.id === t.id ? "bg-zinc-100/10" : ""}`}>
            <span className="w-12 text-center font-black text-zinc-100 tabular-nums">{weightText(t.weight)}</span>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate font-bold text-zinc-100">{t.name}</p>
              <p className="text-xs text-zinc-500">{count(t.id)} {count(t.id) === 1 ? "série" : "séries"}</p>
            </div>
            <button type="button" className={ghostBtn} onClick={() => setD({ ...t })}>Editar</button>
            <HoldButton className={dangerBtn} disabled={busy} label={`Excluir ${t.name}`}
              onConfirm={() => { void run(`tournaments/${t.id}`, "DELETE", undefined, "Torneio excluído."); if (d?.id === t.id) setD(null); }}>
              ✕
            </HoldButton>
          </div>
        ))}
        {!payload.data.tournaments.length && <p className="text-sm text-zinc-400">Nenhum torneio ainda.</p>}
      </div>

      {d && (
        <div className={panel}>
          <h3 className="text-base font-black tracking-[0.12em] text-white uppercase">{d.id ? `Editar ${d.name}` : "Novo torneio"}</h3>
          <Field label="Nome"><input className={field} value={d.name} maxLength={RANK_NAME_MAX} placeholder="Ex.: Night Shift EU" onChange={(e) => set({ name: e.target.value })} /></Field>
          <Field label="Peso" hint={`Multiplica os pontos de todas as séries do torneio (de ${TOURNAMENT_WEIGHT_MIN} a ${TOURNAMENT_WEIGHT_MAX}). Mudar o peso recalcula tudo.`}>
            <input type="number" inputMode="decimal" className={field} min={TOURNAMENT_WEIGHT_MIN} max={TOURNAMENT_WEIGHT_MAX} step={0.1} value={d.weight}
              onChange={(e) => set({ weight: Number(e.target.value) })} />
          </Field>
          <div className="flex flex-wrap gap-1">
            {WEIGHT_SHORTCUTS.map((s) => <button key={s.w} type="button" aria-pressed={d.weight === s.w} className={pill(d.weight === s.w)} onClick={() => set({ weight: s.w })}>{s.label}</button>)}
          </div>
          <Field label="Campeonato do calendário (opcional)" hint="Só liga os dois; nada muda no calendário.">
            <select className={field} value={d.tournamentId ?? ""} onChange={(e) => set({ tournamentId: e.target.value || undefined })}>
              <option value="">Nenhum</option>
              {payload.links.tournaments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          {error && <p className="text-sm text-amber-300">{errorText(error)}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={primaryBtn} disabled={busy || Boolean(error)} onClick={save}>{d.id ? "Salvar" : "Criar torneio"}</button>
            <button type="button" className={ghostBtn} onClick={() => setD(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Ajustes ─────────────────────────────────────────────────────────────────

function AdjustmentsTab({ payload, busy, run }: Ctx) {
  const names = useNames(payload);
  const ratings = useRatings(payload);
  const [d, setD] = useState<Omit<RankAdjustment, "createdAt"> | null>(null);
  const set = (patch: Partial<RankAdjustment>) => setD((a) => (a ? { ...a, ...patch } : a));
  const teamIds = useMemo(() => new Set(payload.data.teams.map((t) => t.id)), [payload]);
  const error = d ? validateAdjustment(d, teamIds, nowSec()) : null;
  const sortedTeams = [...payload.data.teams].sort((a, b) => a.name.localeCompare(b.name));
  const list = [...payload.data.adjustments].sort((a, b) => b.effectiveAt - a.effectiveAt);

  const save = async () => {
    if (!d) return;
    const id = d.id || newId("ajuste");
    if (await run(`adjustments/${id}`, "PUT", d, "Ajuste salvo.")) setD(null);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold tracking-[0.12em] text-zinc-300 uppercase">Ajustes ({list.length})</h3>
          {!d && payload.data.teams.length > 0 && (
            <button type="button" className={primaryBtn} onClick={() => setD({ id: "", teamId: "", effectiveAt: nowSec(), rating: DEFAULT_RATING, reason: "" })}>+ Novo ajuste</button>
          )}
        </div>
        <p className="text-xs text-zinc-500">Para troca de elenco ou correção: a partir da data, o time passa a ter os pontos escolhidos. Os jogos seguintes partem dali.</p>
        {list.map((a) => (
          <div key={a.id} className={`${row} ${d?.id === a.id ? "bg-zinc-100/10" : ""}`}>
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-sm text-zinc-100"><span className="font-bold">{names.team(a.teamId)}</span> → {a.rating} pts</p>
              <p className="text-xs text-zinc-500">{dateText(a.effectiveAt)} · {a.reason}</p>
            </div>
            <button type="button" className={ghostBtn} onClick={() => setD({ ...a })}>Editar</button>
            <HoldButton className={dangerBtn} disabled={busy} label={`Excluir o ajuste de ${names.team(a.teamId)}`}
              onConfirm={() => { void run(`adjustments/${a.id}`, "DELETE", undefined, "Ajuste excluído."); if (d?.id === a.id) setD(null); }}>
              ✕
            </HoldButton>
          </div>
        ))}
        {!list.length && <p className="text-sm text-zinc-400">Nenhum ajuste.</p>}
      </div>

      {d && (
        <div className={panel}>
          <h3 className="text-base font-black tracking-[0.12em] text-white uppercase">{d.id ? "Editar ajuste" : "Novo ajuste"}</h3>
          <Field label="Time" hint={d.teamId ? `Hoje: ${Math.round(ratings.get(d.teamId)?.rating ?? 0)} pts` : undefined}>
            <select className={field} value={d.teamId} onChange={(e) => set({ teamId: e.target.value })}>
              <option value="">Escolha…</option>
              {sortedTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <div className="flex flex-wrap gap-4">
            <div className="min-w-48 flex-1">
              <Field label="Vale a partir de">
                <input type="datetime-local" className={field} value={toLocalInput(d.effectiveAt)} max={toLocalInput(nowSec())}
                  onChange={(e) => e.target.value && set({ effectiveAt: fromLocalInput(e.target.value) })} />
              </Field>
            </div>
            <div className="min-w-32 flex-1">
              <Field label="Novos pontos">
                <input type="number" inputMode="numeric" className={field} min={RATING_MIN} max={RATING_MAX} step={10} value={d.rating} onChange={(e) => set({ rating: Number(e.target.value) })} />
              </Field>
            </div>
          </div>
          <Field label={`Motivo (${d.reason.length}/${RANK_NOTE_MAX})`}>
            <input className={field} value={d.reason} maxLength={RANK_NOTE_MAX} placeholder="Ex.: troca de elenco" onChange={(e) => set({ reason: e.target.value })} />
          </Field>
          {error && <p className="text-sm text-amber-300">{errorText(error)}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={primaryBtn} disabled={busy || Boolean(error)} onClick={save}>Salvar</button>
            <button type="button" className={ghostBtn} onClick={() => setD(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}

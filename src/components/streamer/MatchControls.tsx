import { useId, useState } from "react";
import { useData } from "../../lib/data";
import { useT } from "../../lib/i18n";
import { streamerApi } from "../../lib/streamerClient";
import type { LiveMatch, MatchList, Participant, StreamConfig, StreamSide } from "../../lib/streamer";
import { field, sectionTitle } from "../../lib/ui";
import { Action, Field } from "./Controls";
import { streamerText } from "./text";

export function MatchControls({ config: c, onChange, onPick, onPublish, busy, ready }: {
  config: StreamConfig; onChange: (patch: Partial<StreamConfig>) => void; onPick: (id: string) => void;
  onPublish: (patch: Partial<StreamConfig>) => void; busy: boolean; ready: boolean;
}) {
  const t = useT(streamerText);
  const { players, heroNames } = useData();
  const heroListId = useId();
  const [list, setList] = useState<MatchList | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<"unavailable" | "network" | null>(null);
  const [unassigned, setUnassigned] = useState(0);
  const [nextRefresh, setNextRefresh] = useState(0);
  const chooseMatch = (m: LiveMatch) => {
    onChange({ mode: "match", matchId: m.matchId, participants: structuredClone(m.participants), presentation: "both", focusId: null });
    setUnassigned(m.unassigned);
    setNotice(null);
  };
  const load = async (search = false) => {
    setLoading(true);
    setNotice(null);
    try {
      const result = list && Date.now() < nextRefresh ? list : await streamerApi.matches();
      setList(result);
      if (result !== list) setNextRefresh(Date.now() + result.retryAfter * 1000);
      if (search) {
        const match = result.matches.find((m) => m.matchId === query.trim());
        if (match) chooseMatch(match); else setNotice("unavailable");
      }
    } catch { setNotice("network"); } finally { setLoading(false); }
  };
  const change = (id: string, patch: Partial<Participant>) => onChange({ participants: c.participants.map((p) => p.id === id ? { ...p, ...patch } : p) });
  const add = (team: StreamSide) => onChange({ participants: [...c.participants, { id: crypto.randomUUID(), team, name: "", hero: "", heroId: null,
    accountId: null, cardId: null, binding: "pending", candidates: [], mismatch: false }] });
  const move = (p: Participant, direction: -1 | 1) => {
    const side = c.participants.filter((x) => x.team === p.team);
    const other = side[side.indexOf(p) + direction];
    if (!other) return;
    const next = [...c.participants];
    const a = next.indexOf(p), b = next.indexOf(other);
    [next[a], next[b]] = [next[b], next[a]];
    onChange({ participants: next });
  };
  const pickCandidate = (p: Participant, cardId: string) => change(p.id, { cardId, binding: "manual", mismatch: players.find((card) => card.id === cardId)?.hero.toLowerCase() !== p.hero.toLowerCase() });
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-zinc-900/70 p-5">
        <p className="text-sm text-zinc-300">{t.limit}</p>
        <div className="flex flex-wrap items-end gap-3">
          <Action onClick={() => { void load(); }} disabled={loading}>{loading ? t.loading : t.loadMatches}</Action>
          <Field label={t.matchId}><input className={`${field} min-h-11 w-full`} inputMode="numeric" maxLength={20} value={query} onChange={(e) => setQuery(e.target.value.replace(/\D/g, ""))} /></Field>
          <Action onClick={() => { void load(true); }} disabled={loading || !query.trim()}>{t.searchMatch}</Action>
          <Action onClick={() => { onChange({ matchId: null, participants: [], presentation: "both", focusId: null }); setUnassigned(0); setNotice(null); }}>{t.manual}</Action>
        </div>
        {notice && <p role="status" className="text-sm text-amber-200">{notice === "unavailable" ? t.unavailable : t.errors.network}</p>}
        {list?.stale && <p role="status" className="text-sm text-amber-200">{t.stale}</p>}
        {list && !list.heroesAvailable && <p className="text-sm text-amber-200">{t.noHeroes}</p>}
        {list && <div className="flex max-h-64 flex-col gap-2 overflow-y-auto p-1">
          {list.matches.map((m) => <Action key={m.matchId} selected={c.matchId === m.matchId} className="justify-between text-left" onClick={() => chooseMatch(m)}><span>#{m.matchId} · {m.participants.length}/12</span><span>{t.useMatch}</span></Action>)}
        </div>}
      </div>
      <p className="text-sm text-zinc-300">{t.review} {t.sessionOnly}</p>
      {c.matchId && <p className="font-typewriter text-lg text-zinc-200">{t.matchId}: {c.matchId}</p>}
      {c.participants.length > 0 && c.participants.length < 12 && <p className="text-sm text-amber-200">{t.incomplete} ({c.participants.length}/12)</p>}
      {unassigned > 0 && <p className="text-sm text-amber-200">{t.unassigned}</p>}
      <datalist id={heroListId}>{heroNames.map((hero) => <option key={hero} value={hero} />)}</datalist>
      <div className="grid gap-6 lg:grid-cols-2">
        {(c.swap ? [1, 0] as const : [0, 1] as const).map((team) => {
          const members = c.participants.filter((p) => p.team === team);
          return <section key={team} className="flex min-w-0 flex-col gap-4" aria-label={t.sides[team]}>
            <h2 className={`${sectionTitle} ${team === 0 ? "text-amber-hand" : "text-sapphire"}`}>{t.sides[team]} · {members.length}/6</h2>
            <div className="flex flex-wrap gap-2">
              <Action onClick={() => add(team)} disabled={members.length >= 6}>{t.add}</Action>
              <Action onClick={() => onPublish({ presentation: "team", team })} disabled={busy || !ready || !members.length}>{t.one}</Action>
            </div>
            {members.map((p, index) => {
              const card = players.find((x) => x.id === p.cardId);
              return <article key={p.id} className={`flex min-w-0 flex-col gap-3 rounded-2xl p-4 ${c.focusId === p.id ? "bg-zinc-700/80" : "bg-zinc-900/70"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="break-all text-zinc-100">{p.name || (p.accountId ? `#${p.accountId}` : t.unknown)}</strong>
                  <span className="text-sm text-zinc-300">{t.bindings[p.binding]}</span>
                </div>
                <div className="flex flex-wrap gap-4">
                  <div className="min-w-0 flex-1 basis-40"><Field label={t.name}><input className={`${field} min-h-11 w-full`} maxLength={80} value={p.name} onChange={(e) => change(p.id, { name: e.target.value })} /></Field></div>
                  <div className="min-w-0 flex-1 basis-40"><Field label={t.hero}><input className={`${field} min-h-11 w-full`} list={heroListId} maxLength={80} value={p.hero} placeholder={p.heroId != null ? `#${p.heroId}` : t.heroUnknown} onChange={(e) => change(p.id, { hero: e.target.value, heroId: null, binding: p.cardId ? "manual" : "pending", mismatch: !!card && card.hero.toLowerCase() !== e.target.value.toLowerCase() })} /></Field></div>
                </div>
                <p className="text-sm text-zinc-200">{card ? `${card.name} · ${card.hero}` : t.noCard}</p>
                {p.mismatch && <p className="text-sm text-amber-200">{t.mismatch}</p>}
                {p.candidates.length > 1 && <div className="flex flex-wrap gap-2"><p className="w-full text-sm text-zinc-300">{t.multiple}</p>{p.candidates.map((id) => {
                  const option = players.find((x) => x.id === id);
                  return option && <Action key={id} selected={id === p.cardId} onClick={() => pickCandidate(p, id)}>{option.name} · {option.hero} · {option.specialText || option.id}</Action>;
                })}</div>}
                <div className="flex flex-wrap gap-2">
                  <Action onClick={() => onPick(p.id)}>{card ? t.change : t.pick}</Action>
                  <Action onClick={() => change(p.id, { cardId: null, binding: "pending", mismatch: false })} disabled={!p.cardId}>{t.clear}</Action>
                  <Action selected={c.focusId === p.id} aria-pressed={c.focusId === p.id} onClick={() => onChange({ focusId: p.id })}>{c.focusId === p.id ? t.selected : t.select}</Action>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Action onClick={() => move(p, -1)} disabled={index === 0}>{t.up}</Action>
                  <Action onClick={() => move(p, 1)} disabled={index === members.length - 1}>{t.down}</Action>
                  <Action onClick={() => change(p.id, { team: team === 0 ? 1 : 0 })} disabled={c.participants.filter((x) => x.team !== team).length >= 6}>{t.moveSide}</Action>
                  <Action onClick={() => onChange({ participants: c.participants.filter((x) => x.id !== p.id), focusId: c.focusId === p.id ? null : c.focusId, presentation: c.focusId === p.id ? "both" : c.presentation })}>{t.remove}</Action>
                </div>
              </article>;
            })}
          </section>;
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <Action primary onClick={() => onPublish({ presentation: "both" })} disabled={busy || !ready}>{c.presentation === "both" ? t.both : t.back}</Action>
        <Action onClick={() => onPublish({ presentation: "focus" })} disabled={busy || !ready || !c.focusId}>{t.highlight}</Action>
        <Action onClick={() => onChange({ swap: !c.swap })}>{t.swap}</Action>
      </div>
    </div>
  );
}

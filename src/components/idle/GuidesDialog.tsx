import { useId, useMemo, useState, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { CATALOG, defsOf, owns, type Entry } from "../../lib/idle/catalog";
import type { Game, HeroInfo } from "../../lib/idle/game";
import { GUIDES_MAX, GUIDES_PATH, NAME_MAX, NOTE_MAX, POINTS_MAX, cleanPlan, dropGuide, dropNode, followGuide, nextNode, planOnly, putGuide, reachNode, readCode, type Guide, type Plan } from "../../lib/idle/guides";
import { GUIDES, type GuidesText } from "../../lib/idle/guidesText";
import { RELICS, SET_KEYS, relicOf, setOf } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { JEWELS, type JewelSlot } from "../../lib/idle/jewels";
import { heroFace, type HeroSkin } from "../../lib/idle/render";
import { trainedOf, type Save } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { itemIcon } from "../../lib/idle/sprites";
import { IDLE, nodeName } from "../../lib/idle/text";
import { Rich } from "./Effect";
import { barrier, spent, treeNode } from "../../lib/idle/tree";
import { rankTier } from "../../lib/idle/view";
import { DEADLOCK_HEROES } from "../../lib/neededHeroes";
import { Board } from "./DrawerTab";
import { FullDialog } from "./FullDialog";
import { PixelButton } from "./pixel";
import { Source } from "./Source";
import { Tabs, type TeamTab } from "./Tabs";
import { MENU } from "../../lib/idle/menuText";
import { Paper } from "./Texture";
import { NodeSheet, TreeView } from "./TreeDialog";

type Fault = keyof GuidesText["errors"];
const field = "min-h-11 w-full min-w-0 bg-px-well px-3 font-pixel text-pixel text-dl-text pixel-slot placeholder:text-px-dim focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100";
const face = (hero: string) => heroFace({ hero } as HeroSkin);
const newId = () => crypto.randomUUID();

/** O plano de um herói do time como ele está hoje: a árvore, o conjunto mais usado, a relíquia e as joias. */
function planOf(save: Save, h: HeroInfo, slot: number, name: string): Plan | null {
  const gear = Object.values(save.gear[slot] ?? {}), sets = gear.flatMap((i) => setOf(i) ?? []), top = SET_KEYS.reduce((a, b) => (sets.filter((s) => s === b).length > sets.filter((s) => s === a).length ? b : a)), worn = save.adorn?.[slot];
  return cleanPlan({ name: name.slice(0, NAME_MAX), hero: h.hero, tree: trainedOf(save, h.id).tree, set: sets.includes(top) ? top : undefined, relic: gear.map(relicOf).find(Boolean), neck: worn?.neck, ring: worn?.ring });
}

/** As builds: criar, passar adiante por código, colar a de alguém e seguir. A lista ou o mapa da árvore de um lado, a ficha do outro. */
export function GuidesDialog({ game, save, heroes, signed, free, onGo, onClose }: { game: Game; save: Save; heroes: HeroInfo[]; signed: boolean; /** Pontos de habilidade por gastar. */ free: number; onGo: (to: TeamTab) => void; onClose: () => void }) {
  const g = useT(GUIDES), m = useT(MENU), list = save.guides ?? [];
  const [at, setAt] = useState<string | null>(null), [draft, setDraft] = useState<Guide | null>(null), [node, setNode] = useState<string | null>(null), [goal, setGoal] = useState<{ node: string } | null>(null);
  const guide = list.find((x) => x.id === at), shown = draft ?? guide, team = shown && heroes.find((h) => h.hero === shown.hero), learned = team ? trainedOf(save, team.id).tree : [];
  const leave = () => { setNode(null); if (draft) setDraft(null); else setAt(null); };
  const start = (plan: Plan | null) => { if (plan) { setNode(null); setDraft({ ...plan, id: newId() }); } };
  const keep = () => { const plan = draft && cleanPlan(draft); if (!draft || !plan) return; game.tidy((s) => putGuide(s, { ...plan, id: draft.id })); setAt(draft.id); setDraft(null); setNode(null); playSound("loot"); };
  const toggle = (id: string) => { if (!draft || draft.tree.includes(id)) return; const tree = reachNode(draft.tree, id); if (tree) { setDraft({ ...draft, tree }); playSound("loot"); } };
  return (
    <FullDialog title={m.team} onClose={onClose}
      bar={<><Tabs at="builds" badge={{ skills: free }} onGo={onGo} />{shown ? <PixelButton onClick={leave}>{draft ? g.cancel : g.back}</PixelButton> : <p className="text-shadow-pixel">{g.count(list.length, GUIDES_MAX)}</p>}</>}
      side={draft ? <Editor draft={draft} node={node} onChange={setDraft} onToggle={toggle} onSave={keep} />
        : guide ? <Sheet key={guide.id} game={game} save={save} guide={guide} signed={signed} inTeam={!!team} learned={learned} node={node} onShow={(id) => { setNode(id); setGoal({ node: id }); }}
            onEdit={() => { setNode(null); setDraft(guide.by ? { ...planOnly(guide), id: newId() } : guide); }} canCopy={!guide.by || list.length < GUIDES_MAX} onGone={() => { setAt(null); setNode(null); }} />
        : <Start game={game} save={save} heroes={heroes} full={list.length >= GUIDES_MAX} onStart={start} onAdded={setAt} />}>
      {shown ? <TreeView key={draft ? "edit" : shown.id} tree={shown.tree} points={POINTS_MAX} picked={node} onPick={setNode} onPress={draft ? toggle : undefined} goal={goal} wanted={!draft && team ? nextNode(shown, learned) : null} /> : (
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 sm:p-6">
          {list.length ? <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-4">{list.map((x) => <li key={x.id} className="flex"><Card guide={x} on={save.follow?.[x.hero] === x.id} onClick={() => setAt(x.id)} /></li>)}</ul>
            : <div className="m-auto flex max-w-sm flex-col items-center gap-4 text-center text-shadow-pixel"><Board big /><p className="text-balance">{g.empty}</p></div>}
        </div>
      )}
    </FullDialog>
  );
}

function Card({ guide: x, on, onClick }: { guide: Guide; on: boolean; onClick: () => void }) {
  const g = useT(GUIDES);
  return (
    <button type="button" onClick={onClick} style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}
      className="flex w-full min-w-0 cursor-pointer items-center gap-4 p-3 text-left pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90">
      <img src={face(x.hero)} alt="" className="h-16 w-14 shrink-0 bg-px-face pixelated" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{x.name}</span>
        <span className="truncate text-px-dim">{x.hero}, {x.by ? g.by(x.by) : g.mine.toLowerCase()}</span>
        <span className={on ? "text-px-gold" : "text-px-dim"}>{on ? g.following : g.points(spent(x.tree), POINTS_MAX)}</span>
      </span>
    </button>
  );
}

/** Sem build escolhida: o que é, colar um código e criar. */
function Start({ game, save, heroes, full, onStart, onAdded }: { game: Game; save: Save; heroes: HeroInfo[]; full: boolean; onStart: (p: Plan | null) => void; onAdded: (id: string) => void }) {
  const g = useT(GUIDES), id = useId(), [text, setText] = useState(""), [busy, setBusy] = useState(false), [fault, setFault] = useState<Fault | null>(null), [have, setHave] = useState(false);
  const add = async () => {
    const code = readCode(text), old = code && save.guides?.find((x) => x.code === code);
    setFault(null); setHave(false);
    if (!code) { setFault("format"); return; }
    if (old) { setHave(true); return; }
    if (full) { setFault("full"); return; }
    setBusy(true);
    try {
      const r = await fetch(`${GUIDES_PATH}/${code}`), got = r.ok ? ((await r.json()) as { plan: unknown; by: string }) : null, plan = got && cleanPlan(got.plan);
      if (!plan) { setFault(r.status === 404 ? "missing" : "net"); return; }
      const made: Guide = { ...plan, id: newId(), code, by: got.by };
      game.tidy((s) => putGuide(s, made)); playSound("cosmetic"); onAdded(made.id);
    } catch { setFault("net"); } finally { setBusy(false); }
  };
  return (
    <>
      <Paper seal="#d9a040" quiet><p className="text-pretty"><Rich paper>{g.intro}</Rich></p></Paper>
      <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); if (!busy) void add(); }}>
        <label htmlFor={id} className="text-px-gold">{g.paste}</label>
        <div className="flex gap-4">
          <input id={id} value={text} onChange={(e) => { setText(e.target.value); setFault(null); setHave(false); }} placeholder={g.pasteHint} maxLength={24} autoComplete="off" spellCheck={false} aria-describedby={`${id}e`} aria-invalid={!!fault} className={`${field} flex-1 uppercase`} />
          <PixelButton gold disabled={busy || !text.trim()} className="min-w-32 shrink-0" onClick={() => void add()}>{busy ? g.adding : g.add}</PixelButton>
        </div>
        <p id={`${id}e`} role="status" className={`text-pretty empty:hidden ${fault ? "text-px-apple-light" : "text-px-gold"}`}>{fault ? g.errors[fault] : have ? g.have : ""}</p>
      </form>
      <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-4">
        {full ? <p className="text-pretty text-px-dim">{g.full}</p> : <>
          {heroes.map((h, i) => h.hero && <PixelButton key={h.id} className="w-full justify-start! text-left" onClick={() => onStart(planOf(save, h, i, g.suggest(h.hero!)))}><img src={face(h.hero)} alt="" className="h-8 pixelated" /><span className="min-w-0 truncate">{g.from(h.hero)}</span></PixelButton>)}
          <PixelButton className="w-full" onClick={() => onStart({ name: g.suggest(heroes.find((h) => h.hero)?.hero ?? DEADLOCK_HEROES[0]).slice(0, NAME_MAX), hero: heroes.find((h) => h.hero)?.hero ?? DEADLOCK_HEROES[0], tree: [] })}>{g.create}</PixelButton>
        </>}
      </div>
    </>
  );
}

/** Uma build guardada: seguir, passar o código e o que ainda falta para montar. */
function Sheet({ game, save, guide: x, signed, inTeam, learned, node, onShow, onEdit, canCopy, onGone }: { game: Game; save: Save; guide: Guide; signed: boolean; inTeam: boolean; learned: string[]; node: string | null; onShow: (id: string) => void; onEdit: () => void; canCopy: boolean; onGone: () => void }) {
  const t = useT(IDLE), g = useT(GUIDES), on = save.follow?.[x.hero] === x.id, [state, setState] = useState<"busy" | "copied" | Fault | null>(null), [asking, setAsking] = useState(false);
  const got = x.tree.filter((id) => learned.includes(id)).length, next = inTeam ? nextNode(x, learned) : null, picked = node ? treeNode(node) : undefined;
  const copy = async () => {
    let code = x.code;
    if (!code) {
      if (!signed) { setState("login"); return; }
      setState("busy");
      try {
        const r = await fetch(GUIDES_PATH, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(planOnly(x)) });
        if (!r.ok) { setState(r.status === 401 ? "login" : r.status === 429 ? "limit" : "net"); return; }
        const made = code = ((await r.json()) as { code: string }).code;
        // se a build mudou enquanto o servidor respondia, o código já não é dela
        game.tidy((s) => { const now = s.guides?.find((y) => y.id === x.id); return now && JSON.stringify(planOnly(now)) === JSON.stringify(planOnly(x)) ? putGuide(s, { ...now, code: made }) : s; });
      } catch { setState("net"); return; }
    }
    // sem permissão para copiar, o código fica à vista para a pessoa copiar à mão
    await navigator.clipboard.writeText(code).then(() => setState("copied"), () => setState(null));
  };
  const fault = state && state !== "busy" && state !== "copied" ? g.errors[state] : null;
  return (
    <>
      <Paper seal="#4a78c8" quiet className="shrink-0">
        <div className="flex items-center gap-4">
          <img src={face(x.hero)} alt="" className="h-16 w-14 shrink-0 bg-px-face pixelated" />
          <div className="flex min-w-0 flex-col"><h3 className="font-pixel-display text-pixel-title text-balance wrap-break-word">{x.name}</h3><p className="text-px-paper-dim">{x.hero}, {x.by ? g.by(x.by) : g.mine.toLowerCase()}</p></div>
        </div>
        {x.note && <p className="text-pretty wrap-break-word">{x.note}</p>}
        <p className="text-px-paper-dim">{g.points(spent(x.tree), POINTS_MAX)}{inTeam && x.tree.length > 0 && `, ${g.learned(got, x.tree.length)}`}</p>
        <PixelButton gold={!on} onClick={() => { game.tidy((s) => followGuide(s, x.id, !on)); playSound(on ? "down" : "loot"); }}>{on ? g.stop : g.follow}</PixelButton>
        <p className="text-pretty text-px-paper-dim">{inTeam ? g.followHint : g.noCard(x.hero)}</p>
      </Paper>
      {on && inTeam && <div className="flex flex-wrap items-center justify-between gap-3"><p className="min-w-0 flex-1 text-pretty text-px-gold">{next ? g.nextIs(nodeName(t, treeNode(next)!)) : got < x.tree.length ? g.astray : g.done}</p>{next && <PixelButton onClick={() => onShow(next)}>{g.show}</PixelButton>}</div>}
      {picked && <Paper seal="#7a5ac8" className="shrink-0"><NodeSheet node={picked} on={x.tree.includes(picked.id)} /></Paper>}
      <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-4">
        <div className="flex flex-wrap items-center gap-4">
          {x.code && <p><span className="text-px-dim">{g.code}</span> <span className="font-pixel-display text-pixel-title text-px-gold select-all">{x.code}</span></p>}
          <PixelButton className="min-w-40 flex-1" disabled={state === "busy"} onClick={() => void copy()}>{state === "busy" ? g.making : state === "copied" ? g.copied : g.copy}</PixelButton>
        </div>
        <p role="status" className={`text-pretty ${fault ? "text-px-apple-light" : "text-px-dim"}`}>{fault ?? g.codeHint}</p>
      </div>
      <Pieces save={save} plan={x} />
      <div className="flex flex-wrap gap-4 border-t-2 border-px-rim pt-4">
        <PixelButton className="flex-1 whitespace-nowrap" disabled={!canCopy} onClick={onEdit}>{x.by ? g.own : g.edit}</PixelButton>
        <PixelButton className="flex-1" onClick={() => setAsking(true)}>{g.remove}</PixelButton>
        {asking && (
          <div role="group" aria-label={g.remove} className="flex w-full flex-col gap-3 bg-px-well p-4">
            <p className="text-pretty wrap-break-word">{g.removeAsk(x.name)}</p>
            <div className="flex flex-wrap gap-4"><PixelButton gold onClick={() => { game.tidy((s) => dropGuide(s, x.id)); playSound("down"); onGone(); }}>{g.removeYes}</PixelButton><PixelButton onClick={() => setAsking(false)}>{g.cancel}</PixelButton></div>
          </div>
        )}
      </div>
    </>
  );
}

/** As peças que a build pede: as que a pessoa já tem ficam marcadas, e as outras dizem onde achar. */
function Pieces({ save, plan }: { save: Save; plan: Plan }) {
  const t = useT(IDLE), g = useT(GUIDES), defs = useMemo(() => defsOf(save), [save]);
  // de cada vaga do conjunto, a melhor peça que a pessoa já tem ou a de Archon
  const best = (e: Extract<Entry, { kind: "piece" }>) => Math.max(-1, ...[0, 1, 2, 3, 4, 5].filter((r) => defs.has(`${e.def}:${r}`)));
  const wants = CATALOG.filter((e) => (e.kind === "piece" ? e.set === plan.set && e.rank === (best(e) < 0 ? 2 : best(e)) : e.kind === "relic" ? e.relic === plan.relic : e.kind === "jewel" && (e.jewel.key === plan.neck || e.jewel.key === plan.ring))), piece = wants.find((e) => e.kind === "piece" && !owns(save, defs, e));
  return (
    <section className="flex flex-col gap-3 border-t-2 border-px-rim pt-4">
      <h3 className="text-px-gold">{g.pieces}{plan.set && `: ${t.sets[plan.set]}`}</h3>
      {/* as quatro peças caem nos mesmos lugares: diz uma vez só */}
      {piece && <p className="text-pretty text-px-dim"><Source entry={piece} /></p>}
      {!wants.length && <p className="text-px-dim">{g.noPieces}</p>}
      <ul className="flex flex-col gap-3">
        {wants.map((e) => {
          const mine = owns(save, defs, e), name = e.kind === "piece" ? t.pieces[e.set][e.slot][e.rank] : e.kind === "relic" ? t.relics[e.relic] : e.kind === "jewel" ? t.jewels[e.jewel.key] : "";
          return (
            <li key={e.id} className="flex items-center gap-4">
              <span className="flex size-13 shrink-0 items-center justify-center pixel-slot" style={{ "--px-edge": mine ? "var(--color-px-gold)" : undefined } as React.CSSProperties}><img src={e.kind === "jewel" ? jewelIcon(e.jewel) : itemIcon("def" in e ? e.def : "", rankTier("rank" in e ? e.rank : 2).c, "rank" in e ? e.rank : 2)} alt="" className={`size-9 object-contain pixelated ${mine ? "" : "opacity-50"}`} /></span>
              <span className="flex min-w-0 flex-col"><span>{name}</span><span className={`text-pretty ${mine ? "text-px-gold" : "text-px-dim"}`}>{mine ? g.owned : e.kind === "piece" ? g.lack : <Source entry={e} />}</span></span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="flex min-w-0 flex-col gap-2"><span className="text-px-dim">{label}</span>{children}</label>;

/** Criar ou mudar uma build. A árvore é montada no mapa ao lado. */
function Editor({ draft: d, node, onChange, onToggle, onSave }: { draft: Guide; node: string | null; onChange: (g: Guide) => void; onToggle: (id: string) => void; onSave: () => void }) {
  const t = useT(IDLE), g = useT(GUIDES), picked = node ? treeNode(node) : undefined, has = !!node && d.tree.includes(node), path = node && !has ? reachNode(d.tree, node) : null;
  const pick = (key: "set" | "relic" | JewelSlot, label: string, options: [string, string][]) => (
    <Field label={label}>
      <select value={d[key] ?? ""} onChange={(e) => onChange({ ...d, [key]: e.target.value || undefined })} className={`${field} cursor-pointer`}>
        <option value="">{g.none}</option>{options.map(([k, name]) => <option key={k} value={k}>{name}</option>)}
      </select>
    </Field>
  );
  const gems = (slot: JewelSlot) => JEWELS.filter((j) => j.slot === slot).map((j): [string, string] => [j.key, t.jewels[j.key]]);
  return (
    <>
      <Paper seal="#7a5ac8" className="shrink-0">
        {picked ? <>
          <NodeSheet node={picked} on={has} />
          {has ? <PixelButton onClick={() => onChange({ ...d, tree: dropNode(d.tree, picked.id) })}>{g.take}</PixelButton>
            : <>{path ? path.length - d.tree.length > 1 && <p className="text-px-paper-dim">{g.path(path.length - d.tree.length)}</p> : <p className="text-pretty text-px-apple-dark">{barrier(d.tree, picked, POINTS_MAX) === "rival" ? t.tree.blocked.rival : g.blocked}</p>}
              <PixelButton gold disabled={!path} onClick={() => onToggle(picked.id)}>{g.put}</PixelButton></>}
        </> : <p className="text-pretty"><Rich paper>{g.treeHint}</Rich></p>}
        <p className="text-px-paper-dim">{g.points(spent(d.tree), POINTS_MAX)}</p>
      </Paper>
      <Field label={g.name}><input value={d.name} maxLength={NAME_MAX} onChange={(e) => onChange({ ...d, name: e.target.value })} className={field} /></Field>
      <Field label={g.hero}><select value={d.hero} onChange={(e) => onChange({ ...d, hero: e.target.value })} className={`${field} cursor-pointer`}>{DEADLOCK_HEROES.map((h) => <option key={h}>{h}</option>)}</select></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {pick("set", g.set, SET_KEYS.map((k) => [k, t.sets[k]]))}{pick("relic", g.relic, RELICS.map((k) => [k, t.relics[k]]))}
        {pick("neck", g.neck, gems("neck"))}{pick("ring", g.ring, gems("ring"))}
      </div>
      <Field label={g.note}><textarea value={d.note ?? ""} maxLength={NOTE_MAX} rows={3} placeholder={g.notePlace} onChange={(e) => onChange({ ...d, note: e.target.value })} className={`${field} resize-none py-2`} /></Field>
      <div className="sticky -bottom-4 z-10 mt-auto flex flex-col gap-2 bg-px-ink p-3 sm:-bottom-6">
        {!d.name.trim() && <p role="status" className="text-px-apple-light">{g.needName}</p>}
        <div className="flex flex-wrap gap-4"><PixelButton gold className="flex-1" disabled={!d.name.trim()} onClick={onSave}>{g.save}</PixelButton>{d.tree.length > 0 && <PixelButton onClick={() => onChange({ ...d, tree: [] })}>{g.clear}</PixelButton>}</div>
      </div>
    </>
  );
}

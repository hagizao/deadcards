import { useEffect, useRef, useState } from "react";
import { useData } from "../lib/data";
import { useLang, useT } from "../lib/i18n";
import { defaultStreamConfig, validateStreamConfig, type StreamConfig, type StreamOwner, type StreamSnapshot } from "../lib/streamer";
import { streamerApi } from "../lib/streamerClient";
import { field, pageTitle } from "../lib/ui";
import { Picker } from "../components/CardPicker";
import { Action, Field, LayoutControls } from "../components/streamer/Controls";
import { Presentation } from "../components/streamer/Presentation";
import { MatchControls } from "../components/streamer/MatchControls";
import { streamerText } from "../components/streamer/text";

export default function Streamer() {
  const { me } = useData();
  const t = useT(streamerText);
  if (!me) return <div className="flex flex-col items-start gap-4"><h1 className={pageTitle}>{t.title}</h1><p>{t.login}</p><a href="/login" className="min-h-11 rounded-lg p-3 text-zinc-100 underline hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.signIn}</a></div>;
  return <Panel key={me.id} />;
}

function Panel() {
  const t = useT(streamerText);
  const { lang } = useLang();
  const { players } = useData();
  const [owner, setOwner] = useState<StreamOwner | null>(null);
  const [draft, setDraft] = useState<StreamConfig>(() => ({ ...defaultStreamConfig(), lang }));
  const [preview, setPreview] = useState<{ key: string; snapshot: StreamSnapshot } | null>(null);
  const [view, setView] = useState<"draft" | "published">("draft");
  const [error, setError] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [copied, setCopied] = useState(false);
  const [rotate, setRotate] = useState(false);
  const [picking, setPicking] = useState<{ slot: 0 | 1 } | { participant: string } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const draftKey = JSON.stringify(draft);
  const valid = !!validateStreamConfig(draft);
  const ready = valid && preview?.key === draftKey;
  const initialized = !!owner;
  useEffect(() => {
    let active = true;
    void streamerApi.init().then((state) => {
      if (!active) return;
      setOwner(state);
      if (state.config) setDraft(state.config);
      setError("");
    }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [loadAttempt]);
  useEffect(() => {
    if (!valid || !initialized) return;
    let active = true;
    const timer = setTimeout(() => {
      void streamerApi.preview(JSON.parse(draftKey) as StreamConfig).then((snapshot) => {
        if (active) { setPreview({ key: draftKey, snapshot }); setPreviewError(""); }
      }).catch((e: Error) => { if (active) setPreviewError(e.message); });
    }, 350);
    return () => { active = false; clearTimeout(timer); };
  }, [draftKey, valid, initialized]);
  useEffect(() => {
    if (picking && !dialog.current?.open) dialog.current?.showModal();
    if (!picking && dialog.current?.open) dialog.current?.close();
  }, [picking]);
  const message = (code: string) => t.errors[code as keyof typeof t.errors] ?? t.errors.network;
  const change = (patch: Partial<StreamConfig>) => { setDraft((previous) => ({ ...previous, ...patch, lang })); setView("draft"); setPreviewError(""); };
  const mutate = async (action: "publish" | "hide" | "restore" | "rotate", config = draft) => {
    if (!owner || busy) return;
    setBusy(true); setError("");
    try {
      const result = action === "publish" ? await streamerApi.publish(owner.revision, config) : await streamerApi.action(action, owner.revision);
      setOwner(result);
      if (action === "publish") { setDraft(config); setView("published"); }
      if (action === "rotate") { setRotate(false); setCopied(false); }
    } catch (e) {
      const code = (e as Error).message;
      setError(code);
      if (code === "conflict") { try { setOwner(await streamerApi.get()); } catch { /* Retain draft and the last known publication. */ } }
    } finally { setBusy(false); }
  };
  const publishSelection = (patch: Partial<StreamConfig>) => { const next = { ...draft, ...patch, lang }; change(patch); void mutate("publish", next); };
  const selectCard = (cardId: string) => {
    if (!picking) return;
    if ("slot" in picking) {
      const cards: StreamConfig["cards"] = [...draft.cards]; cards[picking.slot] = cardId; change({ cards });
    } else {
      const card = players.find((p) => p.id === cardId)!;
      change({ participants: draft.participants.map((p) => p.id !== picking.participant ? p : {
        ...p, cardId, binding: "manual", name: p.name || card.name,
        hero: p.hero || (!draft.matchId ? card.hero : ""), mismatch: (!!draft.matchId || !!p.hero) && p.hero.toLowerCase() !== card.hero.toLowerCase(),
      }) });
    }
  };
  const pickedId = picking ? "slot" in picking ? draft.cards[picking.slot] : draft.participants.find((p) => p.id === picking.participant)?.cardId : null;
  const url = owner ? `${location.origin}/overlay/${owner.token}` : "";
  const shown = view === "published" ? owner?.visible ? owner.snapshot : null : ready ? preview.snapshot : null;
  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-3"><h1 className={pageTitle}>{t.title}</h1><p className="text-zinc-300">{t.subtitle}</p></div>
        {owner && <p role="status" className={`rounded-full px-4 py-2 text-sm font-bold ${owner.visible ? "bg-emerald-950 text-emerald-200" : "bg-zinc-800 text-zinc-300"}`}>{owner.visible ? t.live : t.hidden}</p>}
      </div>
      {error && <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl bg-red-950/60 p-4 text-red-200"><p>{message(error)}</p>{!owner && <Action onClick={() => setLoadAttempt((n) => n + 1)}>{t.retry}</Action>}{error === "auth" && <a href="/login" className="underline">{t.signIn}</a>}</div>}
      {!owner ? <p role="status">{error ? "" : t.loading}</p> : <>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.title}>{(["single", "compare", "match"] as const).map((mode) => <Action key={mode} selected={draft.mode === mode} aria-pressed={draft.mode === mode} onClick={() => change({ mode })}>{t.modes[mode]}</Action>)}</div>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-bold text-zinc-300">{t.preview}</h2><div className="flex gap-2"><Action selected={view === "draft"} onClick={() => setView("draft")}>{t.draft}</Action><Action selected={view === "published"} onClick={() => setView("published")} disabled={!owner.snapshot}>{t.published}</Action></div></div>
          <div className="relative aspect-video w-full rounded-2xl bg-zinc-800" data-stream-preview>
            {shown ? <Presentation snapshot={shown} /> : <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-zinc-300">{view === "published" && !owner.visible ? t.hidden : view === "draft" && valid ? previewError ? message(previewError) : t.loading : t.empty}</div>}
          </div>
          <p className="text-sm text-zinc-400">{t.draftHelp}</p>
          <div className="flex flex-wrap gap-3">
            <Action primary onClick={() => { void mutate("publish"); }} disabled={busy || !ready}>{busy ? t.saving : t.show}</Action>
            <Action onClick={() => { void mutate("hide"); }} disabled={busy || !owner.visible}>{t.hide}</Action>
            <Action onClick={() => { void mutate("restore"); }} disabled={busy || owner.visible || !owner.snapshot}>{t.restore}</Action>
          </div>
        </div>
        {draft.mode !== "match" && <div className="flex flex-wrap gap-4">
          {draft.cards.slice(0, draft.mode === "single" ? 1 : 2).map((id, index) => {
            const p = players.find((player) => player.id === id);
            return <div key={index} className="flex min-w-0 flex-1 basis-64 flex-col gap-3 rounded-2xl bg-zinc-900/70 p-5"><strong className="text-sm text-zinc-400">{t.card} {index + 1}</strong><p className="text-lg text-zinc-100">{p ? `${p.name} · ${p.hero}` : t.noCard}</p><Action className="self-start" onClick={() => setPicking({ slot: index as 0 | 1 })}>{p ? t.change : t.pick}</Action></div>;
          })}
        </div>}
        {draft.mode === "compare" && <div className="flex flex-wrap gap-2"><Action selected={draft.orientation === "horizontal"} aria-pressed={draft.orientation === "horizontal"} onClick={() => change({ orientation: "horizontal" })}>{t.horizontal}</Action><Action selected={draft.orientation === "vertical"} aria-pressed={draft.orientation === "vertical"} onClick={() => change({ orientation: "vertical" })}>{t.vertical}</Action><Action onClick={() => change({ cards: [draft.cards[1], draft.cards[0]] })}>{t.swap}</Action></div>}
        {draft.mode === "match" && <MatchControls config={draft} onChange={change} onPick={(participant) => setPicking({ participant })} onPublish={publishSelection} busy={busy} ready={ready} />}
        <LayoutControls config={draft} onChange={change} />
        <div className="flex flex-col gap-4 rounded-2xl bg-zinc-900/70 p-5">
          <Field label={t.obs}><input readOnly className={`${field} min-h-11 w-full min-w-0 font-typewriter`} value={url} onFocus={(e) => e.target.select()} /></Field>
          <div className="flex flex-wrap gap-2"><Action onClick={() => { void navigator.clipboard.writeText(url).then(() => setCopied(true)).catch(() => setError("network")); }}>{copied ? t.copied : t.copy}</Action><a href={url} target="_blank" rel="noreferrer" className="flex min-h-11 items-center rounded-md px-3 text-sm text-zinc-300 hover:bg-zinc-100/5 hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.open}</a><Action onClick={() => setRotate(true)} disabled={busy}>{t.rotate}</Action></div>
          <p className="text-sm text-zinc-300">{t.obsHelp}</p><p className="text-sm text-zinc-400">{t.privateLink}</p>
          {rotate && <div className="flex flex-wrap items-center gap-3 rounded-xl bg-zinc-800 p-4"><p className="w-full text-sm text-amber-200">{t.rotateHelp}</p><Action onClick={() => { void mutate("rotate"); }} disabled={busy}>{t.confirmRotate}</Action><Action onClick={() => setRotate(false)} disabled={busy}>{t.cancel}</Action></div>}
        </div>
      </>}
      <dialog ref={dialog} onCancel={() => setPicking(null)} onClose={() => setPicking(null)} className="fixed inset-0 m-auto max-h-[85dvh] w-[min(70rem,calc(100%-2rem))] max-w-none overflow-y-auto rounded-2xl bg-zinc-950 p-5 text-zinc-100 backdrop:bg-black/75" aria-label={t.pick}>
        {picking && <div className="flex flex-col gap-4"><div className="flex justify-between gap-3"><h2 className="text-xl font-bold">{t.pick}</h2><Action onClick={() => setPicking(null)}>{t.done}</Action></div><Picker key={"slot" in picking ? `slot-${picking.slot}` : picking.participant} label={t.card} value={pickedId ?? ""} onChange={selectCard} /></div>}
      </dialog>
    </section>
  );
}

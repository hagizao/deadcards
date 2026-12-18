import { AnimatePresence, motion, useAnimate } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { api, useData } from "../lib/data";
import { DEFAULT_TIER_CONFIG, POSITIONS, REGIONS, STAT_KEYS, calculateOVR, cardVersions, getPlayerHistory, getPlayerOvr, isAltHero, isMainCard, isRetired, ALT_HERO_DROP } from "../lib/cards";
import { asPlayedHero, playedStats } from "../lib/cardKinds";
import { UniversalCollection } from "../components/UniversalCollection";
import { FRAME_PRESETS, RARITY_TIERS, getCardTier, type Tier } from "../lib/rarity";
import { RARITY_KEYS, rarityKeyOf, type RarityKey } from "../lib/rarityBands";
import { HOME_FEATURED_MAX, SCHEDULE_LABEL_MAX, TOURNAMENT_DESC_MAX, TOURNAMENT_NAME_MAX, type ScheduleEntry, type Tournament, type BackfillCandidate, type BackfillResult, type BgSettings, type EdlImportResult, type EdlMatch, type EdlTeam, type MatchLookup, type MatchLookupPlayer, type Player, type Stats, type SyncStatus, type Team, type TierBand } from "../lib/types";
import { Card } from "../components/Card";
import { TeamLogo } from "../components/TeamLogo";
import { TournamentLogo } from "../components/TournamentLogo";
import { dateOf, dayKey, dayOf, groupByDay, monthCells, sameDay, weekdayNames, type Day } from "../lib/calendar";
import { arrowBtn, btn, danger, ghost, input, plural, primary, primaryBtn, slugName } from "../lib/ui";
import { HoldButton } from "../components/HoldButton";
import { ArtBank } from "./ArtBank";
import { Icon } from "../components/Icon";
import { Range } from "../components/Range";
import { PackArt } from "../components/Pack";
import { DAILY_MAX_DAY, DAILY_MAX_REWARDS } from "../lib/daily";
import { animatedHead, frameCount, frameOf, isAnimated } from "../lib/gifVideo";
import { optimizeArt, uploadCover, videoFrame, type AnimLayer } from "../lib/artOptimize";
import { FINISH_LOOKS, FINISH_PRESETS, STAMP_MAX, resolveFinish, type PackFinish } from "../lib/packFinish";
import { downloadBlob } from "../lib/cardImage";
import { PACK_SOUNDS, hasPackFile, previewPackSound, renderPackSoundWav, type PackSoundId, type SoundHandle } from "../lib/packSounds";
import { DEFAULT_PACK_ODDS, DEFAULT_RARITY_ODDS, PACK_KINDS, PACK_NAME_MAX, cardChances, chanceSummary, drawCard, packKind, packPool, type PackKind, type PackType, type RarityOf } from "../lib/packs";
import { AUTOFOCUS, StepModal } from "../components/StepModal";
import { EdlImportModal, EdlTeamBlock } from "../components/EdlTeam";

const SECTIONS = [
  { id: "card", label: "Carta" },
  { id: "teams", label: "Times" },
  { id: "heroes", label: "Heróis" },
  { id: "look", label: "Aparência" },
  { id: "calendar", label: "Calendário" },
  { id: "packs", label: "Packs" },
  { id: "codes", label: "Códigos" },
  { id: "daily", label: "Resgate diário" },
  { id: "universal", label: "Coleção universal" },
  { id: "art", label: "Artes enviadas" },
  { id: "sounds", label: "Sons" },
  { id: "sync", label: "Sync" },
] as const;
type Section = (typeof SECTIONS)[number]["id"];
/** Seções agrupadas por assunto na barra lateral. */
const GROUPS: { name: string; items: Section[] }[] = [
  { name: "Cartas", items: ["card", "heroes", "teams", "universal", "sync"] },
  { name: "Packs e prêmios", items: ["packs", "codes", "daily"] },
  { name: "Comunidade", items: ["art"] },
  { name: "Site", items: ["look", "calendar", "sounds"] },
];
const SIDE_KEY = "deadcards:editor-side";
const sectionLabel = (id: Section) => SECTIONS.find((s) => s.id === id)!.label;
const iconBtn = "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-100/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/10 sm:size-9";

/** Lista das seções em grupos. `pill`: layoutId do destaque, um por lista montada. */
function SectionNav({ section, onPick, pill }: { section: Section; onPick: (s: Section) => void; pill: string }) {
  return (
    <nav aria-label="Seções do Editor" className="flex flex-col gap-5">
      {GROUPS.map((g) => (
        <div key={g.name} className="flex flex-col gap-0.5">
          <h3 className="px-3 pb-1 text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">{g.name}</h3>
          {g.items.map((id) => (
            <button key={id} type="button" aria-current={section === id ? "page" : undefined} onClick={() => onPick(id)}
              className={`relative flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-left text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:min-h-9 ${section === id ? "text-zinc-950" : "text-zinc-300 hover:bg-zinc-100/5 hover:text-white active:bg-zinc-100/10"}`}>
              {section === id && <motion.span layoutId={pill} className="absolute inset-0 rounded-lg bg-zinc-100" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span className="relative">{sectionLabel(id)}</span>
            </button>
          ))}
        </div>
      ))}
    </nav>
  );
}

const chip = `${btn} min-h-11 sm:min-h-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:opacity-80`;
const today = () => new Date().toISOString().slice(0, 10);
// heróis jogados além do de assinatura: cada um vira uma carta com tudo ALT_HERO_DROP abaixo
const MAX_PLAYED = 5;
const newId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">{label}</span>
      {children}
    </label>
  );
}

/** `onGif`: GIF ou WebP animado escolhido vai para quem chamou (a arte da carta o converte em vídeo sozinha) em vez de subir direto. */
function ImagePick({ folder, onUrl, onGif, label = "Enviar imagem" }: { folder: Parameters<typeof api.upload>[0]; onUrl: (url: string) => void; onGif?: (file: File) => void; label?: string }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className={`${ghost} inline-flex items-center gap-2 ${busy ? "opacity-50" : ""}`}>
      {busy ? "Enviando…" : label}
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        disabled={busy}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (onGif && (f.type === "image/gif" || (f.type === "image/webp" && await isAnimated(f)))) return onGif(f);
          setBusy(true);
          try { onUrl(await api.upload(folder, f)); } catch (err) { alert((err as Error).message); } finally { setBusy(false); }
        }}
      />
    </label>
  );
}

function useSaver(reload: () => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true);
    setMsg("");
    try { await fn(); await reload(); setMsg(ok); } catch (e) { setMsg(`Erro: ${(e as Error).message}`); } finally { setBusy(false); }
  };
  return { busy, msg, run };
}

function Toast({ msg }: { msg: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p key={msg} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`text-sm ${msg.startsWith("Erro") ? "text-red-300" : "text-emerald-300"}`}>
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function Editor({ editId, onEditId }: { editId: string | null; onEditId: (id: string | null) => void }) {
  const [section, setSection] = useState<Section>("card");
  const [prevEditId, setPrevEditId] = useState(editId);
  const [versionOf, setVersionOf] = useState<string | null>(null);
  // barra lateral aberta ou recolhida (lembrada entre visitas); no celular, o menu de seções abre e fecha
  const [side, setSide] = useState(() => { try { return localStorage.getItem(SIDE_KEY) !== "0"; } catch { return true; } });
  const [menu, setMenu] = useState(false);
  const toggleSide = () => setSide((v) => {
    try { localStorage.setItem(SIDE_KEY, v ? "0" : "1"); } catch { /* sem localStorage: só não lembra */ }
    return !v;
  });
  // trocar de seção volta ao topo: a seção nova começa do título, não do meio da página
  const go = (id: Section) => { setSection(id); setMenu(false); window.scrollTo({ top: 0 }); };
  if (editId !== prevEditId) {
    setPrevEditId(editId);
    if (editId) {
      setSection("card");
      setVersionOf(null);
    }
  }
  const pick = (id: string | null) => {
    setVersionOf(null);
    onEditId(id);
  };
  const newVersion = (mainId: string) => {
    setVersionOf(mainId);
    onEditId(null);
  };
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      {/* do lg em diante: barra lateral com as seções em grupos; recolhe como no app do Claude */}
      {side && (
        <aside className="hidden w-52 shrink-0 flex-col gap-3 lg:sticky lg:top-24 lg:flex">
          <button type="button" onClick={toggleSide} aria-expanded="true" aria-label="Recolher menu" title="Recolher menu" className={iconBtn}>
            <Icon name="sidebar" className="size-5" />
          </button>
          <SectionNav section={section} onPick={go} pill="editor-pill-side" />
        </aside>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className={`flex items-center gap-3 ${side ? "lg:hidden" : ""}`}>
          {!side && (
            <button type="button" onClick={toggleSide} aria-expanded="false" aria-label="Abrir menu" title="Abrir menu" className={`${iconBtn} hidden lg:flex`}>
              <Icon name="sidebar" className="size-5" />
            </button>
          )}
          {!side && <h2 className="hidden font-display text-lg font-extrabold tracking-widest text-zinc-100 uppercase lg:block">{sectionLabel(section)}</h2>}
          {/* celular e tablet: a seção atual num botão que abre a lista */}
          <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-between gap-3 rounded-xl bg-zinc-900/70 px-4 text-left font-bold text-zinc-100 transition-colors hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-800 lg:hidden">
            <span className="flex items-baseline gap-2"><span className="text-[10px] tracking-[0.2em] text-zinc-500 uppercase">Seção</span>{sectionLabel(section)}</span>
            <Icon name="chevron-down" className={`size-5 text-zinc-400 transition-transform duration-200 ${menu ? "rotate-180" : ""}`} />
          </button>
        </div>
        {menu && <div className="noir-glass-strong rounded-2xl p-3 lg:hidden"><SectionNav section={section} onPick={go} pill="editor-pill-menu" /></div>}
        <ArtAutoOptimize />
      <AnimatePresence mode="wait">
        <motion.div key={section} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.22 }}>
          {section === "card" && <PlayerForm key={editId ?? (versionOf ? `new:${versionOf}` : "new")} editId={editId} onEditId={pick} versionOf={versionOf} onNewVersion={newVersion} />}
          {section === "teams" && <TeamsForm />}
          {section === "heroes" && <HeroesForm />}
          {section === "look" && <LookForm />}
          {section === "calendar" && <div className="flex flex-col gap-10"><CalendarEditor /><TournamentsForm /></div>}
          {section === "packs" && <PacksForm />}
          {section === "codes" && <CodesForm />}
          {section === "daily" && <DailyForm />}
          {section === "universal" && <UniversalCollection onEdit={pick} />}
          {section === "sounds" && <SoundsForm />}
          {section === "art" && <ArtBank />}
          {section === "sync" && <SyncForm />}
        </motion.div>
      </AnimatePresence>
      </div>
    </div>
  );
}

function blankPlayer(teamId: string): Player {
  const stats = { MIR: 88, MAC: 86, SUP: 82, MOV: 87, POL: 85, CON: 86 };
  return { id: "", teamId, name: "", position: "Carry", hero: "Abrams", stats, ovr: calculateOVR(stats), c1: "#0e7490", c2: "#082f49", history: [], footer: "Cardslock" };
}

function withHistory(p: Player, date: string): Player {
  const ovr = Math.min(99, Math.max(1, Math.round(p.ovr ?? calculateOVR(p.stats))));
  const history = (p.id ? getPlayerHistory(p) : []).map((h) => ({ ...h }));
  const same = history.find((h) => h.date === date);
  if (same) same.ovr = ovr; else history.push({ date, ovr });
  history.sort((a, b) => a.date.localeCompare(b.date));
  return { ...p, ovr, history };
}

// WebP das artes que são animados: descobre lendo só os primeiros bytes de cada um, uma vez por sessão
const animatedWebp = new Set<string>();
const checkedWebp = new Map<string, Promise<void>>();
function checkWebp(url: string) {
  if (!checkedWebp.has(url)) {
    checkedWebp.set(url, fetch(url, { headers: { Range: "bytes=0-63" } })
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => { if (animatedHead(new Uint8Array(b))) animatedWebp.add(url); })
      .catch(() => {}));
  }
  return checkedWebp.get(url)!;
}
/** Redesenha quando termina a checagem dos WebP das artes destas cartas. */
function useWebpCheck(cards: Player[]) {
  const urls = cards.flatMap((c) => [c.art, c.art?.fg]).filter((l) => !!l && !l.anim && /\.webp$/i.test(l.url)).map((l) => l!.url);
  const key = [...new Set(urls)].sort().join(" ");
  const [, setDone] = useState("");
  useEffect(() => {
    let off = false;
    void Promise.all(key.split(" ").filter(Boolean).map(checkWebp)).then(() => !off && setDone(key));
    return () => { off = true; };
  }, [key]);
}

/** Camada da arte ainda em GIF ou WebP animado, sem versão otimizada. */
const oldGif = (l?: { url: string; anim?: string }) => !!l && !l.anim && (/\.gif$/i.test(l.url) || animatedWebp.has(l.url));
/** Troca a imagem e a versão animada de uma camada da arte, mantendo zoom, posição e crédito. */
function withGifLayer(art: Player["art"], layer: "bg" | "fg", l: AnimLayer): Player["art"] {
  const media = { url: l.url, anim: l.anim, fallback: l.fallback };
  if (layer === "bg") return art ? { ...art, ...media } : { ...media, zoom: 100, x: 50, y: 50 };
  return art ? { ...art, fg: { zoom: 100, x: 50, y: 50, ...art.fg, ...media } } : art;
}

type ArtJob = { id: string; layer: "bg" | "fg"; url: string };
const jobsOf = (cards: Player[]): ArtJob[] => cards.flatMap((c) => [
  ...(oldGif(c.art) ? [{ id: c.id, layer: "bg" as const, url: c.art!.url }] : []),
  ...(oldGif(c.art?.fg) ? [{ id: c.id, layer: "fg" as const, url: c.art!.fg!.url }] : []),
]);

// Otimização automática das animações das cartas: roda uma vez por vez, fora dos componentes, para continuar mesmo trocando de seção
type ArtQueue = { step: number; total: number; name: string; progress: number };
let queue: ArtQueue | undefined;
const queueSubs = new Set<() => void>();
const setQueue = (q: ArtQueue | undefined) => { queue = q; queueSubs.forEach((f) => f()); };
const useArtQueue = () => useSyncExternalStore((f) => { queueSubs.add(f); return () => { queueSubs.delete(f); }; }, () => queue);
// a carta aberta no formulário recebe a camada otimizada sem perder o que ainda não foi salvo
const artPatched = new Set<(id: string, layer: "bg" | "fg", l: AnimLayer) => void>();
// camada que falhou não tenta de novo até recarregar a página
const failedArt = new Set<string>();

// a carta como está no servidor agora: a conversão leva segundos, e nesse tempo o admin (ou outro admin) pode ter salvo a carta
async function freshCard(id: string) {
  const r = await fetch("/api/data", { cache: "no-store" });
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json() as { players: Player[] }).players.find((p) => p.id === id);
}
const stillPending = (c: Player | undefined, job: ArtJob) => {
  const l = job.layer === "bg" ? c?.art : c?.art?.fg;
  return !!l && l.url === job.url && !l.anim;
};

async function runArtQueue(cards: Player[], reload: () => Promise<void>) {
  const jobs = jobsOf(cards).filter((j) => !failedArt.has(j.url));
  if (!jobs.length || queue) return;
  for (const [i, job] of jobs.entries()) {
    const c = cards.find((p) => p.id === job.id)!;
    const status = { step: i + 1, total: jobs.length, name: `${c.name} · ${c.hero}`, progress: 0 };
    setQueue(status);
    try {
      if (!stillPending(await freshCard(job.id), job)) continue;
      const r = await fetch(job.url);
      if (!r.ok) throw new Error(String(r.status));
      const l = await optimizeArt(await r.blob(), (progress) => setQueue({ ...status, progress }), job.url);
      const now = await freshCard(job.id);
      if (!now || !stillPending(now, job)) continue;
      await api.save("players", now.id, { ...now, art: withGifLayer(now.art, job.layer, l) });
      artPatched.forEach((f) => f(now.id, job.layer, l));
    } catch {
      failedArt.add(job.url);
    }
  }
  setQueue(undefined);
  await reload();
}

/** Assim que um admin abre o Editor, otimiza sozinho toda arte de carta ainda em GIF ou WebP animado e mostra o andamento. */
function ArtAutoOptimize() {
  const { players, reload } = useData();
  useWebpCheck(players);
  const q = useArtQueue();
  const pending = jobsOf(players).filter((j) => !failedArt.has(j.url)).length;
  useEffect(() => {
    if (pending) void runArtQueue(players, reload);
  }, [pending, players, reload]);
  if (!q) return null;
  return (
    <div role="status" className="flex flex-col gap-2 rounded-xl bg-zinc-900/70 px-4 py-3">
      <p className="text-xs text-zinc-300">
        Otimizando as animações das cartas em vídeo: <b className="text-zinc-100">{q.step} de {q.total}</b> · {q.name} · {Math.round(q.progress * 100)}%
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800"><div className="h-full origin-left bg-zinc-100 transition-transform" style={{ transform: `scaleX(${q.progress})` }} /></div>
    </div>
  );
}

/**
 * Capa da animação: o quadro parado que as grades mostram. Percorre os quadros do vídeo (ou do GIF/WebP mantido) e sobe o escolhido.
 * Só carrega a animação quando o admin abre o seletor.
 */
function CoverPicker({ layer, label, onCover }: { layer: AnimLayer; label: string; onCover: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const isVideo = /\.(mp4|webm)$/i.test(layer.anim ?? "");
  // vídeo: posição em segundos; GIF/WebP: índice do quadro
  const [at, setAt] = useState(0);
  const [length, setLength] = useState(0);
  const video = useRef<HTMLVideoElement>(null);
  const [img, setImg] = useState<{ blob: Blob; frame?: { index: number; blob: Blob; url: string } }>();

  useEffect(() => {
    if (!open || isVideo || !layer.anim) return;
    let off = false;
    fetch(layer.anim).then((r) => r.blob()).then(async (blob) => {
      const n = await frameCount(blob);
      if (!off) { setImg({ blob }); setLength(n); }
    }).catch(() => !off && setError("Não foi possível abrir a animação."));
    return () => { off = true; };
  }, [open, isVideo, layer.anim]);
  useEffect(() => () => { if (img?.frame) URL.revokeObjectURL(img.frame.url); }, [img]);

  const seek = async (v: number) => {
    setAt(v);
    if (isVideo) { if (video.current) video.current.currentTime = v; return; }
    if (!img) return;
    const blob = await frameOf(img.blob, v);
    setImg((cur) => (cur ? { ...cur, frame: { index: v, blob, url: URL.createObjectURL(blob) } } : cur));
  };
  const use = async () => {
    setBusy(true);
    setError("");
    try {
      const frame = isVideo ? await videoFrame(video.current!) : img?.frame?.blob ?? (img && (await frameOf(img.blob, 0)));
      if (!frame) return;
      onCover(await uploadCover(frame));
      setOpen(false);
    } catch (e) {
      setError(`Não foi possível trocar a capa: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return <button type="button" className={ghost} onClick={() => setOpen(true)}>{label}</button>;
  const ready = isVideo ? length > 0 : !!img;
  return (
    <div className="flex w-full flex-wrap items-center gap-4 rounded-xl bg-zinc-900/60 p-3">
      <div className="relative aspect-5/7 w-24 shrink-0 overflow-hidden rounded-lg bg-zinc-950">
        {isVideo
          ? <video ref={video} src={layer.anim} muted playsInline preload="auto" aria-label="Quadro escolhido" className="size-full object-cover" onLoadedMetadata={(e) => setLength(e.currentTarget.duration || 0)} />
          : <img src={img?.frame?.url ?? layer.url} alt="Quadro escolhido" className="size-full object-cover" />}
      </div>
      <label className="flex min-w-48 flex-1 flex-col gap-2 text-xs text-zinc-400">
        <span>
          Capa da animação, o que as grades mostram parado:{" "}
          <b className="text-zinc-100 tabular-nums">{!ready ? "carregando…" : isVideo ? `${at.toFixed(1).replace(".", ",")} s de ${length.toFixed(1).replace(".", ",")} s` : `quadro ${at + 1} de ${length}`}</b>
        </span>
        <span className="flex min-h-11 items-center sm:min-h-6">
          <input type="range" min={0} max={isVideo ? Math.max(0, length - 0.05) : Math.max(0, length - 1)} step={isVideo ? 0.05 : 1} value={at} disabled={!ready || busy}
            onChange={(e) => void seek(Number(e.target.value))} className="w-full cursor-pointer accent-zinc-100 disabled:cursor-not-allowed disabled:opacity-40" />
        </span>
        {error && <span className="text-red-300" role="alert">{error}</span>}
      </label>
      <div className="flex gap-2">
        <button type="button" className={ghost} disabled={busy} onClick={() => setOpen(false)}>Cancelar</button>
        <button type="button" className={ghost} disabled={!ready || busy} onClick={() => void use()}>{busy ? "Enviando…" : "Usar este quadro"}</button>
      </div>
    </div>
  );
}

function PlayerForm({ editId, onEditId, versionOf, onNewVersion }: { editId: string | null; onEditId: (id: string | null) => void; versionOf: string | null; onNewVersion: (mainId: string) => void }) {
  const { players, teams, heroNames, heroIcon, settings, reload } = useData();
  const existing = editId ? players.find((p) => p.id === editId) : undefined;
  const base = !existing && versionOf ? players.find((p) => p.id === versionOf) : undefined;
  const [d, setD] = useState<Player>(() => {
    if (existing) return structuredClone({ ...existing, ovr: getPlayerOvr(existing) });
    if (base) return { ...structuredClone(base), ovr: getPlayerOvr(base), id: "", variantOf: base.id, altHero: undefined, history: [], inactive: undefined, exclusive: undefined };
    return blankPlayer(teams[0]?.id ?? "");
  });
  const [date, setDate] = useState(today);
  const [heroQuery, setHeroQuery] = useState("");
  // a mesma área de heróis serve para o de assinatura (1) e, na carta principal, para os heróis jogados (até MAX_PLAYED)
  const [heroTab, setHeroTab] = useState<"signature" | "played">("signature");
  const altsOf = (id: string) => players.filter((p) => p.variantOf === id && isAltHero(p));
  const [played, setPlayed] = useState<string[]>(() => (existing && isMainCard(existing) ? altsOf(existing.id).filter((c) => !isRetired(c)).map((c) => c.hero) : []));
  // heróis com carta aposentada: marcar de novo reativa a mesma carta
  const retired = new Set(existing && isMainCard(existing) ? altsOf(existing.id).filter(isRetired).map((c) => c.hero) : []);
  const { busy, msg, run } = useSaver(reload);
  // toda mudança passa pela regra do herói jogado: versão comum com outro herói no mesmo time fica 2 abaixo da principal
  const set = (patch: Partial<Player>) => setD((p) => asPlayedHero({ ...p, ...patch }, players));
  const isPlayed = !!asPlayedHero(d, players).altHero;
  const setStat = (k: keyof Stats, v: number) => setD((p) => { const stats = { ...p.stats, [k]: v }; return { ...p, stats, ovr: calculateOVR(stats) }; });
  const preview = withHistory({ ...d, name: d.name || "NOVO JOGADOR" }, date);
  const frame = d.frame ?? { style: "deco" };
  // GIF ou WebP animado enviado aqui vira vídeo na hora, sem perguntar; a carta só grava ao salvar
  const [converting, setConverting] = useState<number>();
  const convert = (file: File, layer: "bg" | "fg") => {
    setConverting(0);
    optimizeArt(file, setConverting)
      .then((l) => setD((p) => ({ ...p, art: withGifLayer(p.art, layer, l) })))
      .catch((e: Error) => alert(`Não foi possível converter a animação: ${e.message}`))
      .finally(() => setConverting(undefined));
  };
  // a otimização automática do Editor pode terminar a carta que está aberta aqui
  useEffect(() => {
    const patch = (id: string, layer: "bg" | "fg", l: AnimLayer) => setD((p) => (p.id === id ? { ...p, art: withGifLayer(p.art, layer, l) } : p));
    artPatched.add(patch);
    return () => { artPatched.delete(patch); };
  }, []);

  const save = () => {
    const id = d.id || newId("p");
    const body = { ...asPlayedHero(preview, players), id, name: d.name.trim() || "NOVO JOGADOR", footer: d.footer?.trim().slice(0, 30), specialText: d.special ? d.specialText?.trim().slice(0, 400) : undefined, frame: d.special ? frame : undefined };
    // accountId explícito (null limpa o vínculo) só na carta base; as versões herdam pelo variantOf
    const payload = isMainCard(body) ? { ...body, accountId: d.accountId ?? null } : body;
    run(async () => {
      await api.save("players", id, payload);
      if (isMainCard(body)) await syncPlayed(body);
      await reload();
      onEditId(id);
    }, `Carta de "${body.name}" salva!`);
  };
  // cria, apaga e atualiza as cartas de heróis jogados para ficarem iguais à seleção, tudo ALT_HERO_DROP abaixo da principal
  const syncPlayed = async (main: Player) => {
    const { stats, ovr } = playedStats(main) as { stats: Stats; ovr: number };
    const have = altsOf(main.id);
    // primeiro cria, reativa e atualiza; só depois tira as desmarcadas, para uma falha não deixar a seleção pela metade
    for (const hero of played) {
      const c = have.find((x) => x.hero === hero);
      if (!c) {
        const id = newId("p");
        await api.save("players", id, { ...structuredClone(main), id, hero, stats, ovr, variantOf: main.id, altHero: true, history: [{ date: today(), ovr, base: true }],
          special: undefined, specialText: undefined, frame: undefined, art: undefined, inactive: undefined, exclusive: undefined, accountId: undefined });
        continue;
      }
      const same = !c.inactive && getPlayerOvr(c) === ovr && STAT_KEYS.every((k) => c.stats[k] === stats[k]) && c.name === main.name && c.teamId === main.teamId && c.position === main.position;
      if (same) continue;
      const history = getPlayerOvr(c) === ovr ? c.history : [...c.history.filter((h) => h.date !== today()), { date: today(), ovr }];
      await api.save("players", c.id, { ...c, name: main.name, teamId: main.teamId, position: main.position, stats, ovr, history, inactive: undefined });
    }
    // desmarcada: apaga; se alguém já tem a carta, aposenta (quem tem continua com ela)
    for (const c of have) {
      if (played.includes(c.hero) || c.inactive) continue;
      try {
        await api.remove("players", c.id);
      } catch (e) {
        if ((e as { code?: string }).code !== "owned") throw e;
        await api.save("players", c.id, { ...c, inactive: true });
      }
    }
  };
  const rank = (h: string) => (played.includes(h) ? 2 : retired.has(h) ? 1 : 0);
  const pickHero = (h: string) => {
    if (heroTab === "signature") {
      set({ hero: h });
      setPlayed((list) => list.filter((x) => x !== h));
    } else {
      setPlayed((list) => (list.includes(h) ? list.filter((x) => x !== h) : list.length < MAX_PLAYED ? [...list, h] : list));
    }
  };
  const remove = () => {
    if (!d.id) return;
    run(async () => { await api.remove("players", d.id); onEditId(null); }, "Carta excluída.");
  };
  const playedTab = heroTab === "played" && isMainCard(d);
  const main = existing ? players.find((p) => p.id === (existing.variantOf || existing.id)) ?? existing : base;
  const versions = main ? cardVersions(players, main) : [];
  const tagOf = (p: Player) => teams.find((t) => t.id === p.teamId)?.tag ?? "?";

  if (!teams.length) return <p className="text-zinc-300">Crie um time na aba Times antes de criar cartas.</p>;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="rk-chip">{d.id ? "Modo Edição" : "Modo Criação"}</span>
            <h2 className="mt-2 text-2xl font-black tracking-[0.12em] text-white uppercase">{d.id ? `Editar: ${existing?.name ?? d.name}` : base ? `Nova versão de ${base.name}` : "Criar Novo Jogador"}</h2>
          </div>
          <select className={`${input} min-h-11 w-auto sm:min-h-0`} value={main && isMainCard(main) ? main.id : ""} onChange={(e) => onEditId(e.target.value || null)} aria-label="Jogador">
            <option value="">+ Novo jogador</option>
            {players.filter(isMainCard).sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={p.id}>{p.name} · {tagOf(p)}</option>)}
          </select>
        </div>

        {main && (
          <div className="flex flex-wrap gap-2">
            {versions.map((c) => {
              const active = c.id === d.id;
              return (
                <button key={c.id} type="button" aria-pressed={active} onClick={() => onEditId(c.id)} className={`${chip} ${active ? "bg-zinc-100 text-zinc-950" : "border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white"}`}>
                  {isMainCard(c) ? `Principal · ${c.hero}` : isAltHero(c) ? `${c.hero}${c.inactive ? " (aposentada)" : ""}` : `${c.special ? "Especial" : "Versão"} · ${tagOf(c)}`} · {getPlayerOvr(c)}{c.exclusive && " · exclusiva"}
                </button>
              );
            })}
            <button type="button" className={`${chip} border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white`} onClick={() => onNewVersion(main.id)}>+ Nova versão</button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome"><input className={input} value={d.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} placeholder="NOVO JOGADOR" /></Field>
          <Field label="Time">
            <select className={input} value={d.teamId} onChange={(e) => set({ teamId: e.target.value })}>
              {teams.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.tag})</option>)}
            </select>
          </Field>
          <Field label="Posição">
            <select className={input} value={d.position} onChange={(e) => set({ position: e.target.value })}>
              {POSITIONS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field label="Data do registro"><input type="date" className={input} value={date} onChange={(e) => setDate(e.target.value || today())} /></Field>
          <div className="sm:col-span-2">
            {!isMainCard(d) || cardVersions(players, d).length <= 1 ? (
              <Field label="Jogador desta versão (vazio = carta principal)">
                <select className={input} value={d.variantOf ?? ""} onChange={(e) => set({ variantOf: e.target.value || undefined })}>
                  <option value="">Carta principal</option>
                  {players.filter((p) => isMainCard(p) && p.id !== d.id).map((p) => <option key={p.id} value={p.id}>{p.name} · {tagOf(p)} · {getPlayerOvr(p)}</option>)}
                </select>
              </Field>
            ) : (
              <p className="text-xs text-zinc-400">Carta principal de {cardVersions(players, d).length - 1} versões. Para trocar, abra uma versão e use Tornar principal.</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">
              {playedTab
                ? <>Heróis jogados <span className="text-amber-200">{played.length}/{MAX_PLAYED}</span></>
                : <>Herói de assinatura: <span className="text-zinc-100">{d.hero}</span></>}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {isMainCard(d) && (
                <button type="button" aria-pressed={playedTab} onClick={() => setHeroTab(playedTab ? "signature" : "played")}
                  className={`${chip} ${playedTab ? "bg-amber-300 text-zinc-950 hover:bg-amber-200" : "border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white"}`}>
                  {playedTab ? "Voltar ao herói de assinatura" : `Heróis jogados (${played.length}/${MAX_PLAYED})`}
                </button>
              )}
              <input className={`${input} max-w-48 py-1.5`} placeholder="Buscar herói" aria-label="Buscar herói" value={heroQuery} onChange={(e) => setHeroQuery(e.target.value)} />
            </div>
          </div>
          <div className="grid max-h-44 grid-cols-6 gap-1.5 overflow-y-auto p-1 sm:grid-cols-9">
            {heroNames.filter((h) => h.toLowerCase().includes(heroQuery.toLowerCase()))
              // nos heróis jogados, os escolhidos vêm primeiro e os aposentados logo depois, para não sumirem no fim da lista
              .sort((x, y) => (playedTab ? rank(y) - rank(x) : 0))
              .map((h) => {
              const icon = heroIcon(h);
              const on = playedTab ? played.includes(h) : d.hero === h;
              // nos heróis jogados, o de assinatura fica travado e a seleção para em MAX_PLAYED
              const locked = playedTab && (h === d.hero || (!on && played.length >= MAX_PLAYED));
              return (
                <button key={h} type="button" onClick={() => pickHero(h)} title={playedTab && h === d.hero ? `${h} (assinatura)` : playedTab && retired.has(h) ? `${h} (carta aposentada)` : h} aria-pressed={on} disabled={locked}
                  className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg border bg-zinc-900 transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 disabled:grayscale disabled:hover:scale-100 motion-reduce:transition-none ${
                    on ? (playedTab ? "border-amber-300 shadow-[0_0_12px_rgb(252_211_77/0.5)]" : "border-white shadow-[0_0_12px_rgba(255,255,255,0.5)]") : "border-zinc-200/10 opacity-70 hover:opacity-100"}`}>
                  {icon ? <img src={icon} alt={h} className="size-full object-cover" loading="lazy" /> : <span className="text-[9px] text-zinc-300">{h}</span>}
                  {playedTab && retired.has(h) && !on && <span aria-hidden="true" className="absolute top-1 right-1 size-2 rounded-full bg-amber-300 ring-2 ring-zinc-950" />}
                </button>
              );
            })}
          </div>
          {playedTab && (
            <p className="text-xs text-zinc-400">
              Cada herói jogado vira uma carta com tudo {ALT_HERO_DROP} abaixo da assinatura. Aplica ao salvar.
              {retired.size > 0 && <> <span className="text-amber-200">●</span> carta aposentada: alguém já tinha, então ela ficou com quem tem; marcar de novo reativa a mesma carta.</>}
            </p>
          )}
        </div>

        {isPlayed && (
          <p className="text-xs text-amber-200">Carta de herói jogado: atributos e OVR ficam {ALT_HERO_DROP} abaixo da principal e acompanham quando ela muda. Para valores próprios, marque Carta especial.</p>
        )}
        <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {STAT_KEYS.map((k) => <Range key={k} label={k} value={d.stats[k]} min={1} max={99} disabled={isPlayed} onChange={(v) => setStat(k, v)} />)}
        </div>

        <div className="grid items-end gap-4 sm:grid-cols-3">
          <Field label={`OVR (média ${calculateOVR(d.stats)})`}>
            <input type="number" min={1} max={99} className={`${input} disabled:cursor-not-allowed disabled:opacity-40`} disabled={isPlayed} value={d.ovr ?? ""} onChange={(e) => set({ ovr: Number(e.target.value) })} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Cor 1"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={d.c1} onChange={(e) => set({ c1: e.target.value })} /></Field>
          <Field label="Cor 2"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={d.c2} onChange={(e) => set({ c2: e.target.value })} /></Field>
          <Field label="Rodapé"><input className={input} maxLength={30} value={d.footer ?? ""} onChange={(e) => set({ footer: e.target.value })} /></Field>
          <Field label="Cor do rodapé"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={d.footerColor ?? "#f4f4f5"} onChange={(e) => set({ footerColor: e.target.value })} /></Field>
        </div>
        <Range label="Tamanho do rodapé (px)" value={d.footerSize ?? 12} min={8} max={20} onChange={(v) => set({ footerSize: v })} />

        <div className="space-y-3 border-l border-zinc-200/15 pl-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Arte própria da carta</span>
            <div className="flex gap-2">
              <ImagePick folder="players" onUrl={(url) => set({ art: { url, zoom: 100, x: 50, y: 50 } })} onGif={(file) => convert(file, "bg")} />
              {d.art && <button type="button" className={ghost} onClick={() => set({ art: undefined })}>Usar arte do herói</button>}
            </div>
          </div>
          {converting !== undefined && <p role="status" className="text-xs text-zinc-300">Convertendo a animação em vídeo… {Math.round(converting * 100)}%</p>}
          {d.art && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Range label="Zoom" value={d.art.zoom ?? 100} min={50} max={300} onChange={(v) => set({ art: { ...d.art!, zoom: v } })} />
              <Range label="X" value={d.art.x ?? 50} min={0} max={100} onChange={(v) => set({ art: { ...d.art!, x: v } })} />
              <Range label="Y" value={d.art.y ?? 50} min={0} max={100} onChange={(v) => set({ art: { ...d.art!, y: v } })} />
            </div>
          )}
          {d.art?.anim && <CoverPicker key={d.art.anim} layer={d.art} label="Escolher capa da arte" onCover={(url) => setD((p) => ({ ...p, art: { ...p.art!, url } }))} />}
          {d.art && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Camada da frente (PNG transparente, opcional)</span>
              <div className="flex gap-2">
                <ImagePick folder="players" label={d.art.fg ? "Trocar camada" : "Enviar camada"} onUrl={(url) => set({ art: { ...d.art!, fg: { url, zoom: 100, x: 50, y: 50 } } })} onGif={(file) => convert(file, "fg")} />
                {d.art.fg && <button type="button" className={ghost} onClick={() => set({ art: { ...d.art!, fg: undefined } })}>Remover camada</button>}
              </div>
            </div>
          )}
          {d.art?.fg && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Range label="Zoom da frente" value={d.art.fg.zoom ?? 100} min={50} max={300} onChange={(v) => set({ art: { ...d.art!, fg: { ...d.art!.fg!, zoom: v } } })} />
              <Range label="X da frente" value={d.art.fg.x ?? 50} min={0} max={100} onChange={(v) => set({ art: { ...d.art!, fg: { ...d.art!.fg!, x: v } } })} />
              <Range label="Y da frente" value={d.art.fg.y ?? 50} min={0} max={100} onChange={(v) => set({ art: { ...d.art!, fg: { ...d.art!.fg!, y: v } } })} />
            </div>
          )}
          {d.art?.fg?.anim && <CoverPicker key={d.art.fg.anim} layer={d.art.fg} label="Escolher capa da camada" onCover={(url) => setD((p) => ({ ...p, art: { ...p.art!, fg: { ...p.art!.fg!, url } } }))} />}
          {d.art && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Artista (crédito)">
                <input className={input} maxLength={60} placeholder="@artista" value={d.art.credit?.name ?? ""}
                  onChange={(e) => set({ art: { ...d.art!, credit: e.target.value ? { ...d.art!.credit, name: e.target.value } : undefined } })} />
              </Field>
              <Field label="Link do artista (Twitter, Instagram…)">
                <input className={input} type="url" maxLength={300} placeholder="https://x.com/artista" disabled={!d.art.credit?.name} value={d.art.credit?.url ?? ""}
                  onChange={(e) => set({ art: { ...d.art!, credit: { name: d.art!.credit!.name, url: e.target.value || undefined } } })} />
              </Field>
            </div>
          )}
        </div>

        <LinkProfile d={d} saved={existing?.accountId} onAccount={(accountId) => set({ accountId })} />

        <div className="space-y-3 border-l-2 border-amber-200/30 pl-4">
          <label className="flex items-center gap-2 text-sm font-bold text-amber-200">
            <input type="checkbox" checked={!!d.special} onChange={(e) => set({ special: e.target.checked || undefined })} className="accent-amber-300" />
            Carta especial
          </label>
          {d.special && (
            <>
              <div className="flex flex-wrap gap-2">
                {Object.entries(FRAME_PRESETS).map(([k, pr]) => (
                  <button key={k} type="button" onClick={() => set({ frame: { style: k } })} className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-bold ${frame.style === k ? "border-white text-zinc-950" : "border-zinc-200/15 text-zinc-200"}`}
                    style={frame.style === k ? { background: `linear-gradient(135deg, ${pr.c1}, ${pr.c2})` } : undefined}>
                    {pr.name}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Cor da moldura"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={frame.c1 ?? FRAME_PRESETS[frame.style]?.c1 ?? "#d9a93a"} onChange={(e) => set({ frame: { ...frame, c1: e.target.value } })} /></Field>
                <Field label="Cor do brilho"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={frame.c2 ?? FRAME_PRESETS[frame.style]?.c2 ?? "#fff0b8"} onChange={(e) => set({ frame: { ...frame, c2: e.target.value } })} /></Field>
                <Range label="Espessura" value={frame.pad ?? FRAME_PRESETS[frame.style]?.pad ?? 4} min={2} max={10} onChange={(v) => set({ frame: { ...frame, pad: v } })} />
              </div>
              <Field label="Texto especial"><textarea className={input} rows={2} maxLength={400} value={d.specialText ?? ""} onChange={(e) => set({ specialText: e.target.value })} /></Field>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primary} disabled={busy} onClick={save}>{busy ? "Salvando…" : "Salvar carta"}</button>
          {d.id && <HoldButton className={danger} disabled={busy} onConfirm={remove} label={`Excluir a carta de ${d.name}`}>Segure p/ excluir</HoldButton>}
          {d.id && !isMainCard(d) && <button type="button" className={ghost} disabled={busy} onClick={() => run(async () => { await api.promote(d.id); await reload(); set({ variantOf: undefined, inactive: undefined }); onEditId(d.id); }, `${d.name} agora é a carta principal.`)}>Tornar principal</button>}
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-zinc-300 sm:min-h-0">
            <input type="checkbox" checked={!!d.exclusive} onChange={(e) => set({ exclusive: e.target.checked || undefined })} className="accent-zinc-100" />
            Carta exclusiva (não sai em packs)
          </label>
          {d.id && isMainCard(d) && <label className="flex items-center gap-2 text-sm text-zinc-300"><input type="checkbox" checked={!!d.inactive} onChange={(e) => set({ inactive: e.target.checked || undefined })} className="accent-zinc-100" />Fora do elenco (versão guardada)</label>}
          <Toast msg={msg} />
        </div>
      </div>

      <div className="flex justify-center lg:sticky lg:top-28">
        <motion.div key={d.hero + (d.special ? frame.style : "")} initial={{ rotateY: -25, opacity: 0.4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ type: "spring", duration: 0.35, bounce: 0.15 }} style={{ transformPerspective: 1200 }}>
          <TierPulse tier={getCardTier(preview, settings.tierConfig!)}>
            <Card player={preview} variant="editor" />
          </TierPulse>
        </motion.div>
      </div>
    </div>
  );
}

// ID de partida: aceita o número puro ou um link que o contenha.
const parseMatchId = (s: string) => Number(s.match(/\d{5,}/)?.[0]) || null;

const shortDate = (unix: number) => new Date(unix * 1000).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }).replace(".", "");

// Partidas do EDL agrupadas por série; clicar num jogo entrega o ID da partida.
function EdlPicker({ current, onPick }: { current: number | null; onPick: (matchId: number) => void }) {
  const [list, setList] = useState<EdlMatch[] | null>(null);
  const [state, setState] = useState<{ busy: "" | "load" | "refresh"; msg: string; ok: boolean }>({ busy: "load", msg: "", ok: true });
  const [text, setText] = useState("");
  const [event, setEvent] = useState("");

  const load = async (msg?: string) => {
    try {
      const l = await api.edlMatches();
      setList(l);
      setState({ busy: "", msg: msg ?? "", ok: true });
    } catch (e) {
      setState({ busy: "", msg: `Erro: ${(e as Error).message}`, ok: false });
    }
  };
  useEffect(() => { load(); }, []);

  const refresh = async () => {
    setState({ busy: "refresh", msg: "", ok: true });
    try {
      const { total } = await api.edlRefresh();
      await load(`${total} partidas no EDL`);
    } catch (e) {
      setState({ busy: "", msg: `Erro: ${(e as Error).message}`, ok: false });
    }
  };

  const events = [...new Set((list ?? []).map((m) => m.event))];
  const q = text.trim().toLowerCase();
  const series = new Map<string, EdlMatch[]>();
  for (const m of list ?? []) {
    if (event && m.event !== event) continue;
    if (q && !`${m.teams ?? ""} ${slugName(m.event)}`.toLowerCase().includes(q)) continue;
    series.set(`${m.event}/${m.series}`, [...(series.get(`${m.event}/${m.series}`) ?? []), m]);
  }
  const busy = state.busy !== "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input {...AUTOFOCUS} type="search" className={`${input} min-w-48 flex-[2_1_12rem]`} aria-label="Buscar por time ou evento" placeholder="Buscar time ou evento" value={text} onChange={(e) => setText(e.target.value)} />
        <select className={`${input} flex-[1_1_10rem]`} aria-label="Filtrar por evento" value={event} onChange={(e) => setEvent(e.target.value)}>
          <option value="">Todos os eventos</option>
          {events.map((ev) => <option key={ev} value={ev}>{slugName(ev)}</option>)}
        </select>
        <button type="button" className={`${ghost} min-h-11`} disabled={busy} onClick={refresh}>{state.busy === "refresh" ? "Atualizando…" : "Atualizar do EDL"}</button>
      </div>

      <p role="status" aria-live="polite" className={`text-xs ${state.busy ? "text-zinc-400" : state.ok ? "text-emerald-300" : "text-red-300"} ${state.busy || state.msg ? "" : "sr-only"}`}>
        {state.busy === "load" ? "Carregando partidas…" : state.busy === "refresh" ? "Buscando no EDL, pode levar uns 15 segundos…" : state.msg}
      </p>

      <div className="space-y-2">
        {list && !series.size && (
          <p className="rounded-xl border border-dashed border-zinc-200/15 p-4 text-sm text-zinc-400">
            {list.length ? "Nenhuma partida com esse filtro." : "Nenhuma partida carregada. Clique em Atualizar do EDL para buscar."}
          </p>
        )}
        {[...series.values()].map((games) => {
          const first = games[0];
          const phase = slugName(first.series.replace(`-${first.event}`, ""));
          const title = first.teams ?? phase;
          return (
            <section key={`${first.event}/${first.series}`} aria-label={title} className="rounded-xl border border-zinc-200/10 bg-zinc-900/40 p-3">
              <h4 className="font-bold text-zinc-100">{title}</h4>
              <p className="text-xs text-zinc-400">{slugName(first.event)}{first.teams && ` · ${phase}`}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {[...games].sort((a, b) => (a.game ?? 0) - (b.game ?? 0)).map((m) => (
                  <li key={m.matchId}>
                    <button type="button" aria-pressed={m.matchId === current} onClick={() => onPick(m.matchId)} title={`ID ${m.matchId}`}
                      className={`flex min-h-11 min-w-20 cursor-pointer flex-col items-center justify-center rounded-lg border px-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-200/60 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 ${m.matchId === current ? "border-white bg-zinc-800" : "border-zinc-200/15 bg-zinc-950/60"}`}>
                      <span>{m.game ? `Jogo ${m.game}` : m.matchId}</span>
                      {m.startTime && <span className="text-[11px] font-normal text-zinc-400 tabular-nums">{shortDate(m.startTime)}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function PlayerLinkModal({ initial, current, onLink, onClose }: { initial: { matchId: number | null; lookup: MatchLookup | null }; current?: number; onLink: (pl: MatchLookupPlayer) => void; onClose: () => void }) {
  const { heroById } = useData();
  const [step, setStep] = useState(initial.lookup ? 1 : 0);
  const [matchId, setMatchId] = useState(initial.matchId);
  const [lookup, setLookup] = useState(initial.lookup);
  const [picked, setPicked] = useState<MatchLookupPlayer | null>(initial.lookup?.players.find((p) => p.accountId === current) ?? null);
  const [state, setState] = useState({ busy: false, msg: "" });

  const advance = async () => {
    if (step === 0) {
      if (!matchId) return;
      if (lookup?.matchId !== matchId) {
        setState({ busy: true, msg: "" });
        try {
          const l = await api.matchLookup(matchId);
          setLookup(l);
          setPicked(l.players.find((p) => p.accountId === current) ?? null);
        } catch (e) {
          return setState({ busy: false, msg: `Erro: ${(e as Error).message}` });
        }
        setState({ busy: false, msg: "" });
      }
      return setStep(1);
    }
    if (step === 1) return picked && setStep(2);
    if (picked) onLink(picked);
  };
  const hero = picked ? heroById(picked.heroId) : null;
  const info = state.busy ? "Buscando a partida…" : state.msg ? <span className="text-red-300">{state.msg}</span>
    : step === 0 ? (matchId ? `Partida ${matchId} escolhida.` : "Escolha um jogo.")
    : step === 1 ? (picked ? `${picked.name ?? `ID ${picked.accountId}`} escolhido.` : "Clique no jogador que é ele.")
    : "Só vale na carta depois de Salvar carta.";

  return (
    <StepModal title="Vincular perfil" steps={["Partida", "Jogador", "Confirmar"]} step={step} onStep={(i) => { if (i < step) { setState({ busy: false, msg: "" }); setStep(i); } }} onClose={onClose} info={info}
      next={{ label: step === 2 ? "Vincular perfil" : "Avançar", onClick: advance, disabled: state.busy || (step === 0 && !matchId) || (step > 0 && !picked) }}>
      {step === 0 && <EdlPicker current={matchId} onPick={(id) => { setMatchId(id); setState({ busy: false, msg: "" }); }} />}

      {step === 1 && lookup && (
        <>
          <p className="text-sm text-zinc-400">Partida {lookup.matchId} · {Math.round(lookup.durationS / 60)} min. Clique em quem é o jogador desta carta.</p>
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1].map((team) => (
              <section key={team} aria-label={`Time ${team}`} className="space-y-1.5">
                <h3 className="flex min-h-6 items-center justify-between text-[11px] font-bold tracking-[0.18em] text-zinc-300 uppercase">
                  <span>Time {team}</span>
                  {lookup.winningTeam === team && <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-amber-200">Vencedor</span>}
                </h3>
                <ul className="space-y-1.5">
                  {lookup.players.filter((pl) => pl.team === team).map((pl) => {
                    const h = heroById(pl.heroId);
                    const on = pl.accountId === picked?.accountId;
                    return (
                      <li key={pl.accountId}>
                        <button type="button" aria-pressed={on} onClick={() => setPicked(pl)} title={`ID ${pl.accountId}`}
                          className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl border bg-zinc-950/60 p-1.5 pr-3 text-left transition-colors hover:border-zinc-200/60 hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 ${on ? "border-dl-text bg-zinc-900" : "border-zinc-200/10"}`}>
                          {pl.avatar ? <img src={pl.avatar} alt="" loading="lazy" className="size-8 shrink-0 rounded-full object-cover" /> : <span aria-hidden="true" className="size-8 shrink-0 rounded-full bg-zinc-800" />}
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-100">{pl.name ?? `ID ${pl.accountId}`}</span>
                          {h?.icon ? <img src={h.icon} alt={h.name} title={h.name} loading="lazy" className="size-8 shrink-0 rounded-lg object-cover" /> : <span className="shrink-0 text-xs text-zinc-500">{h?.name ?? `#${pl.heroId}`}</span>}
                          <span className="w-16 shrink-0 text-right text-xs font-bold text-zinc-300 tabular-nums">{pl.kills}/{pl.deaths}/{pl.assists}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}

      {step === 2 && picked && (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/5 p-4">
            {picked.avatar ? <img src={picked.avatar} alt="" className="size-16 shrink-0 rounded-full object-cover" /> : <span aria-hidden="true" className="flex size-16 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xl text-zinc-400">?</span>}
            <div className="min-w-40 flex-1">
              <p className="truncate text-xl font-extrabold text-zinc-100">{picked.name ?? `ID ${picked.accountId}`}</p>
              <p className="text-sm text-zinc-400 tabular-nums">ID {picked.accountId}</p>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-zinc-950/60 p-2 pr-3">
              {hero?.icon ? <img src={hero.icon} alt="" className="size-10 rounded-lg object-cover" /> : null}
              <div className="text-sm">
                <p className="font-semibold text-zinc-100">{hero?.name ?? `Herói #${picked.heroId}`}</p>
                <p className="text-xs text-zinc-400 tabular-nums">{picked.kills}/{picked.deaths}/{picked.assists} na partida {lookup?.matchId}</p>
              </div>
            </div>
          </div>
          <p className="rounded-xl border border-amber-200/20 bg-amber-200/5 p-3 text-sm text-amber-100">
            Vincular só marca este perfil no editor da carta. Depois, clique em <strong>Salvar carta</strong> para gravar.
          </p>
        </>
      )}
    </StepModal>
  );
}

function BackfillModal({ player, accountId, nick, onClose }: { player: string; accountId: number; nick: string; onClose: () => void }) {
  const { teams, reload } = useData();
  const [list, setList] = useState<BackfillCandidate[] | null>(null);
  const [err, setErr] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [step, setStep] = useState(0);
  const [applying, setApplying] = useState(false);
  const [result, setResult] = useState<BackfillResult | null>(null);

  const load = () => {
    setErr("");
    setList(null);
    api.backfillCandidates(player).then(setList).catch((e: Error) => setErr(e.message));
  };
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const blocked = (c: BackfillCandidate) => c.accountId !== undefined;
  const free = (list ?? []).filter((c) => !blocked(c));
  const chosen = free.filter((c) => picked.has(c.playerId));
  const allOn = free.length > 0 && chosen.length === free.length;
  const teamOf = (id: string) => teams.find((t) => t.id === id);
  const nameOf = (id: string) => list?.find((c) => c.playerId === id)?.name ?? id;

  const apply = async () => {
    setApplying(true);
    setErr("");
    try {
      const r = await api.backfillApply(player, chosen.map((c) => c.playerId));
      await reload();
      setResult(r);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setApplying(false);
    }
  };

  const info = result ? "Concluído." : applying ? "Aplicando…" : !list ? (err ? "" : "Procurando cartas…") : plural(chosen.length, "carta marcada", "cartas marcadas");
  const next = result ? { label: "Fechar", onClick: onClose }
    : step === 0 ? { label: "Avançar", onClick: () => setStep(1), disabled: chosen.length === 0 }
    : { label: applying ? "Aplicando…" : "Aplicar perfil", onClick: apply, disabled: applying || chosen.length === 0 };

  return (
    <StepModal title="Aplicar nas outras versões" steps={["Cartas encontradas", "Confirmar"]} step={result ? 1 : step} onStep={(i) => !result && !applying && i < step && setStep(i)} onClose={onClose} info={info} next={next} hideBack={!!result}>
      {!list && !err && <p role="status" className="rounded-xl border border-zinc-200/10 bg-zinc-950/40 p-5 text-sm text-zinc-300">Procurando outras versões e cartas com o mesmo nome…</p>}
      {err && !result && (
        <div role="alert" className="space-y-3 rounded-xl border border-red-300/20 bg-red-400/5 p-4">
          <p className="text-sm text-red-200">Erro: {err}</p>
          {!list && <button type="button" className={`${ghost} min-h-11`} onClick={load}>Tentar de novo</button>}
        </div>
      )}

      {list && !result && step === 0 && (
        <>
          <p className="text-sm text-zinc-400">Variações são cartas separadas e não herdam o perfil. Marque as que são do mesmo jogador; nada vem marcado.</p>
          {list.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-200/15 p-4 text-sm text-zinc-400">Nenhuma outra carta com este nome ou ligada a esta como variação. Se a versão antiga tem outro nome, edite a carta e vincule o perfil nela.</p>
          ) : (
            <>
              {free.length > 1 && <button type="button" className={`${ghost} min-h-11`} onClick={() => setPicked(allOn ? new Set() : new Set(free.map((c) => c.playerId)))}>{allOn ? "Desmarcar todas" : "Marcar todas"}</button>}
              <ul className="space-y-2">
                {list.map((c) => {
                  const t = teamOf(c.teamId);
                  const off = blocked(c);
                  const body = (
                    <>
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-bold text-zinc-100">{c.name}</span>
                        {c.inactive && <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">versão guardada</span>}
                        <span className="text-xs text-zinc-500">{c.by === "variant" ? "variação desta carta" : "mesmo nome"}</span>
                      </span>
                      {t && <span className="mt-1 flex items-center gap-2 text-xs text-zinc-300"><span className="team-logo-frame size-6"><TeamLogo team={t} /></span>{t.name} ({t.tag})</span>}
                      {off && <span className="mt-1 block text-xs text-amber-200/90">{c.accountId === accountId ? "Já tem este perfil." : `Vinculada a outro perfil: ID ${c.accountId}. Não dá para sobrescrever.`}</span>}
                    </>
                  );
                  return (
                    <li key={c.playerId}>
                      {off ? (
                        <div className="flex items-start gap-3 rounded-xl border border-zinc-200/10 bg-zinc-950/30 p-3 opacity-80"><span aria-hidden="true" className="mt-2 ml-1.5 size-2 shrink-0 rounded-full bg-zinc-600" /><span className="min-w-0 flex-1">{body}</span></div>
                      ) : (
                        <label className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-zinc-100 ${picked.has(c.playerId) ? "border-dl-text/60 bg-zinc-900" : "border-zinc-200/10 bg-zinc-950/50 hover:border-zinc-200/30"}`}>
                          <input type="checkbox" checked={picked.has(c.playerId)} onChange={(e) => setPicked((s) => { const n = new Set(s); if (e.target.checked) n.add(c.playerId); else n.delete(c.playerId); return n; })} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-dl-text" />
                          <span className="min-w-0 flex-1">{body}</span>
                        </label>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </>
      )}

      {list && !result && step === 1 && (
        <>
          <p className="text-base text-zinc-200">Aplicar o perfil <strong className="text-dl-text">{nick}</strong> <span className="text-zinc-400 tabular-nums">(ID {accountId})</span> em {plural(chosen.length, "carta", "cartas")}:</p>
          <ul className="list-inside list-disc space-y-1 rounded-xl border border-zinc-200/10 bg-zinc-950/40 p-4 text-sm text-zinc-200">
            {chosen.map((c) => <li key={c.playerId}>{c.name}{c.inactive && <span className="text-zinc-400"> (versão guardada)</span>}{teamOf(c.teamId) && <span className="text-zinc-400"> · {teamOf(c.teamId)!.tag}</span>}</li>)}
          </ul>
          <p className="rounded-xl border border-amber-200/20 bg-amber-200/5 p-3 text-sm text-amber-100">Grava direto nessas cartas, sem passar por Salvar carta.</p>
        </>
      )}

      {result && (
        <>
          <div className="rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-4 text-sm text-emerald-100">
            <p className="font-bold">{plural(result.updated.length, "carta atualizada", "cartas atualizadas")}</p>
            {result.updated.length > 0 && <p className="mt-1 text-emerald-100/90">{result.updated.map(nameOf).join(", ")}</p>}
          </div>
          {result.skipped.length > 0 && (
            <div role="alert" className="rounded-xl border border-amber-200/20 bg-amber-200/5 p-4 text-sm text-amber-100">
              <p className="font-bold">{plural(result.skipped.length, "carta pulada", "cartas puladas")}</p>
              <ul className="mt-1.5 space-y-0.5">{result.skipped.map((s) => <li key={s.item}><strong>{nameOf(s.item)}</strong>: {s.reason}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </StepModal>
  );
}

function LinkProfile({ d, saved, onAccount }: { d: Player; saved?: number; onAccount: (id: number | undefined) => void }) {
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<{ matchId: number | null; lookup: MatchLookup | null } | null>(null);
  const [backfill, setBackfill] = useState(false);
  const [picked, setPicked] = useState<MatchLookupPlayer | null>(null);
  const [state, setState] = useState<{ busy: "" | "lookup" | "sync"; msg: string; ok: boolean }>({ busy: "", msg: "", ok: true });
  const matchId = parseMatchId(query);
  const linked = picked && picked.accountId === d.accountId ? picked : null;

  if (!isMainCard(d)) {
    return (
      <div className="rounded-2xl border border-zinc-200/10 p-4">
        <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Vincular perfil</span>
        <p className="mt-1.5 text-sm text-zinc-400">Herda o perfil da carta base.</p>
      </div>
    );
  }

  // Busca direta por ID: a partida já abre na etapa do jogador.
  const search = async () => {
    if (!matchId) return setState({ busy: "", msg: "Informe o ID da partida (ou cole o link).", ok: false });
    setState({ busy: "lookup", msg: "", ok: true });
    try {
      const lookup = await api.matchLookup(matchId);
      setState({ busy: "", msg: "", ok: true });
      setModal({ matchId, lookup });
    } catch (e) {
      setState({ busy: "", msg: `Erro: ${(e as Error).message}`, ok: false });
    }
  };
  const unlink = () => { setPicked(null); onAccount(undefined); setState({ busy: "", msg: "", ok: true }); };
  const sync = async () => {
    setState({ busy: "sync", msg: "", ok: true });
    try {
      const { added } = await api.syncMatches(d.id);
      setState({ busy: "", msg: added ? `${added} partida${added > 1 ? "s" : ""} nova${added > 1 ? "s" : ""}.` : "Nenhuma partida nova.", ok: true });
    } catch (e) {
      setState({ busy: "", msg: `Erro: ${(e as Error).message}`, ok: false });
    }
  };

  const searching = state.busy === "lookup";
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-200/10 p-4">
      <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Vincular perfil</span>

      {d.accountId !== undefined && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-emerald-300/20 bg-emerald-300/5 p-3">
          {linked?.avatar ? <img src={linked.avatar} alt="" className="size-10 shrink-0 rounded-full object-cover" /> : <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">?</span>}
          <div className="min-w-40 flex-1">
            <p className="truncate font-bold text-zinc-100">{linked?.name ?? "Perfil vinculado"}</p>
            <p className="text-xs text-zinc-400 tabular-nums">ID {d.accountId}{d.accountId !== saved && " · salve a carta para confirmar"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghost} onClick={() => setModal({ matchId: null, lookup: null })}>Trocar</button>
            <button type="button" className={ghost} onClick={unlink}>Desvincular</button>
            {d.id && d.accountId === saved && <button type="button" className={ghost} aria-haspopup="dialog" onClick={() => setBackfill(true)}>Aplicar nas outras versões</button>}
            <button type="button" className={ghost} disabled={state.busy === "sync" || !d.id || d.accountId !== saved} onClick={sync} title={d.id && d.accountId === saved ? undefined : "Salve a carta com este perfil antes de sincronizar"}>
              {state.busy === "sync" ? "Sincronizando…" : "Sincronizar partidas"}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1">
          <Field label="ID da partida">
            <input id="match-id" className={input} inputMode="numeric" value={query} placeholder="Ex.: 12345678 ou link da partida" onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), search())} />
          </Field>
        </div>
        <button type="button" id="edl-toggle" className={`${ghost} min-h-11`} aria-haspopup="dialog" onClick={() => setModal({ matchId, lookup: null })}>Escolher do EDL</button>
        <button type="button" className={`${primary} min-h-11`} disabled={searching || !query.trim()} onClick={search}>{searching ? "Buscando…" : "Buscar"}</button>
      </div>
      <p className="text-xs text-zinc-500">Cole o ID de uma partida do jogador ou escolha uma do EDL, depois marque quem é ele entre os 12 participantes.</p>

      <p role="status" aria-live="polite" className={`text-sm ${state.msg ? (state.ok ? "text-emerald-300" : "text-red-300") : "sr-only"}`}>{state.msg}</p>

      {backfill && d.accountId !== undefined && <BackfillModal player={d.id} accountId={d.accountId} nick={linked?.name ?? `ID ${d.accountId}`} onClose={() => setBackfill(false)} />}
      {modal && (
        <PlayerLinkModal initial={modal} current={d.accountId} onClose={() => setModal(null)}
          onLink={(pl) => { setPicked(pl); onAccount(pl.accountId); setModal(null); }} />
      )}
    </div>
  );
}

function TierPulse({ tier, children }: { tier: Tier; children: ReactNode }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const id = `${tier.key}:${tier.frame ?? ""}`;
  const prev = useRef(id);
  useEffect(() => {
    if (prev.current === id) return;
    prev.current = id;
    animate(scope.current, { scale: [1, 1.04, 1] }, { duration: 0.4, ease: [0.22, 1, 0.36, 1] });
    animate("[data-glow]", { opacity: [0, 0.6, 0] }, { duration: 0.3 });
  }, [id, animate, scope]);
  return (
    <div ref={scope} className="relative">
      {children}
      <div data-glow aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0" style={{ boxShadow: `0 0 48px 12px ${tier.c}` }} />
    </div>
  );
}

function TeamsForm() {
  const { teams, players, reload } = useData();
  const [d, setD] = useState<Team | null>(null);
  const { busy, msg, run } = useSaver(reload);
  const set = (patch: Partial<Team>) => setD((t) => (t ? { ...t, ...patch } : t));

  const save = () => {
    if (!d || !d.name.trim() || !d.tag.trim()) return;
    const id = d.id || newId("t");
    const t = { ...d, id, name: d.name.trim(), tag: d.tag.trim().toUpperCase().slice(0, 6) };
    const pull = !d.id && !!d.edlSlug;
    // edlSlug null desliga; ausente manteria o vínculo antigo.
    run(async () => {
      await api.save("teams", id, { ...t, edlSlug: d.edlSlug ?? null });
      // Time novo ligado ao EDL abre a importação já com o time criado; os demais seguem abertos para editar.
      setD(d.id || pull ? t : null);
      if (pull) setImporting(t);
    }, `Time "${t.name}" salvo!`);
  };
  const [importing, setImporting] = useState<Team | null>(null);
  // Anti-duplicação: o servidor recusa slug repetido (409); nome/tag iguais só pedem confirmação.
  const [okKey, setOkKey] = useState("");
  const squash = (s: string) => s.replace(/\s+/g, "").toLowerCase();
  const dups = !d ? [] : teams.filter((t) => t.id !== d.id).flatMap((t) => {
    const slug = !!d.edlSlug && t.edlSlug === d.edlSlug;
    const why = [slug && "já está ligado a este time do EDL", !!squash(d.name) && squash(t.name) === squash(d.name) && "mesmo nome", !!squash(d.tag) && squash(t.tag) === squash(d.tag) && "mesma tag"].filter(Boolean);
    return why.length ? [{ t, slug, why: why.join(" · ") }] : [];
  });
  const dupKey = dups.map((x) => x.t.id).join();
  const blocked = dups.some((x) => x.slug);
  const needsOk = !blocked && dups.length > 0 && okKey !== dupKey;
  // Depois de importar, o formulário aberto recebe os campos aplicados sem perder o resto da edição.
  const [applied, setApplied] = useState<EdlImportResult["applied"]["fields"]>([]);
  const imported = (r: EdlImportResult) => setApplied(r.applied.fields);
  useEffect(() => {
    if (!applied.length) return;
    const fresh = teams.find((t) => t.id === d?.id);
    if (fresh) setD((t) => t && { ...t, ...Object.fromEntries(applied.map((f) => (f === "logo" ? ["logo", fresh.logo] : [f, fresh[f]]))) });
    setApplied([]);
  }, [applied, teams]); // eslint-disable-line react-hooks/exhaustive-deps
  // Time novo: escolher no EDL preenche nome, tag e região (a logo vem na importação, que grava no R2).
  const onSlug = (edlSlug?: string, t?: EdlTeam) => set({ edlSlug, ...(t && !d?.id && { name: t.name.slice(0, 40), tag: (t.tag ?? d?.tag ?? "").slice(0, 6), region: t.region && REGIONS.includes(t.region) ? t.region : d?.region }) });
  const edlBlock = d && <EdlTeamBlock team={d} savedSlug={teams.find((t) => t.id === d.id)?.edlSlug} onSlug={onSlug} onImported={imported} />;
  const remove = (t: Team) => {
    run(() => api.remove("teams", t.id), "Time excluído.");
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
      <div className="space-y-2">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Times ({teams.length})</h2>
          <button type="button" className={primary} onClick={() => setD({ id: "", name: "", tag: "", region: "Europa" })}>+ Novo time</button>
        </div>
        {teams.map((t) => (
          <motion.div layout key={t.id} className="flex items-center gap-3 rounded-xl border border-zinc-200/10 bg-zinc-950/50 p-2.5">
            <div className="team-logo-frame size-10"><TeamLogo team={t} /></div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-zinc-100">{t.name} <span className="text-zinc-400">({t.tag})</span></p>
              <p className="text-xs text-zinc-400">{t.region} · {players.filter((p) => p.teamId === t.id).length} cartas</p>
            </div>
            <button type="button" className={ghost} onClick={() => setD(structuredClone(t))}>Editar</button>
            <HoldButton className={danger} disabled={busy} onConfirm={() => remove(t)} label={`Excluir ${t.name} e suas ${players.filter((p) => p.teamId === t.id).length} cartas`}>✕</HoldButton>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {d && (
          <motion.div key={d.id || "new"} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="space-y-4 border-t border-zinc-200/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <h3 className="text-lg font-black tracking-[0.12em] text-white uppercase">{d.id ? `Editar ${d.name}` : "Novo time"}</h3>
            {!d.id && edlBlock}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome"><input className={input} value={d.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="Tag"><input className={input} value={d.tag} maxLength={6} onChange={(e) => set({ tag: e.target.value })} /></Field>
              <Field label="Região">
                <select className={input} value={d.region} onChange={(e) => set({ region: e.target.value })}>
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <div className="flex items-end gap-3">
                {d.logo && <div className="team-logo-frame size-12"><TeamLogo team={d} /></div>}
                <ImagePick folder="teams" label="Logo" onUrl={(logo) => set({ logo })} />
                {d.logo && <button type="button" className={ghost} onClick={() => set({ logo: undefined })}>Remover</button>}
              </div>
            </div>
            {d.id && edlBlock}
            <BgFields bg={d.bg} onChange={(bg) => set({ bg })} folder="teams" title="Fundo do time" />
            <AnimatePresence initial={false}>
              {dups.length > 0 && (
                <motion.div key={dupKey} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} role="alert" className="space-y-3 rounded-2xl border border-amber-200/25 bg-amber-200/5 p-4">
                  <p className="text-sm font-bold text-amber-100">{blocked ? "Este time do EDL já está cadastrado." : "Já existe um time parecido."}</p>
                  <ul className="space-y-2">
                    {dups.map(({ t, why }) => (
                      <li key={t.id} className="flex flex-wrap items-center gap-3">
                        <div className="team-logo-frame size-10"><TeamLogo team={t} /></div>
                        <p className="min-w-40 flex-1 text-sm text-amber-100/90"><strong className="text-zinc-100">{t.name}</strong> ({t.tag}): {why}.</p>
                        <button type="button" className={`${ghost} min-h-11`} onClick={() => setD(structuredClone(t))}>Editar {t.name}</button>
                      </li>
                    ))}
                  </ul>
                  {blocked ? <p className="text-xs text-amber-100/80">Salvar está desabilitado: edite o time existente em vez de criar outro.</p> : (
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-zinc-100 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-zinc-100">
                      <input type="checkbox" className="size-5 shrink-0 cursor-pointer accent-dl-text" checked={okKey === dupKey} onChange={(e) => setOkKey(e.target.checked ? dupKey : "")} />
                      {d.id ? "Salvar mesmo assim" : "Criar mesmo assim"}
                    </label>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={busy || !d.name.trim() || !d.tag.trim() || blocked || needsOk} onClick={save}>{busy ? "Salvando…" : "Salvar time"}</button>
              <button type="button" className={ghost} onClick={() => setD(null)}>Cancelar</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="lg:col-span-2"><Toast msg={msg} /></div>
      {importing && <EdlImportModal team={importing} onClose={() => setImporting(null)} onApplied={imported} />}
    </div>
  );
}

const DEFAULT_BG: BgSettings = { enabled: true, color: "#09090b", imageOpacity: 60, overlayOpacity: 55, blur: 0, size: "cover" };

function BgFields({ bg, onChange, folder, title }: { bg?: BgSettings; onChange: (bg: BgSettings | undefined) => void; folder: "teams"; title: string }) {
  const b = bg ?? DEFAULT_BG;
  const set = (patch: Partial<BgSettings>) => onChange({ ...b, ...patch });
  return (
    <div className="space-y-3 border-l border-zinc-200/15 pl-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">{title}</span>
        <div className="flex gap-2">
          <ImagePick folder={folder} label="Imagem" onUrl={(imageUrl) => set({ imageUrl })} />
          {b.imageUrl && <button type="button" className={ghost} onClick={() => set({ imageUrl: undefined })}>Sem imagem</button>}
          {bg && <button type="button" className={ghost} onClick={() => onChange(undefined)}>Padrão</button>}
        </div>
      </div>
      {b.imageUrl && <img src={b.imageUrl} alt="" className="h-20 rounded-lg object-cover" />}
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        <Field label="Cor"><input type="color" className="h-10 w-full cursor-pointer rounded-lg bg-transparent" value={b.color} onChange={(e) => set({ color: e.target.value })} /></Field>
        <Field label="Ajuste">
          <select className={input} value={b.size} onChange={(e) => set({ size: e.target.value })}>
            <option value="cover">Cobrir</option><option value="contain">Conter</option><option value="auto">Original</option>
          </select>
        </Field>
        <Range label="Opacidade da imagem" value={b.imageOpacity} min={0} max={100} onChange={(v) => set({ imageOpacity: v })} />
        <Range label="Escurecer" value={b.overlayOpacity} min={0} max={100} onChange={(v) => set({ overlayOpacity: v })} />
        <Range label="Desfoque" value={b.blur} min={0} max={20} onChange={(v) => set({ blur: v })} />
      </div>
    </div>
  );
}

function HeroesForm() {
  const { heroNames, heroes, heroArt, heroIcon, players, teams, reload } = useData();
  const [name, setName] = useState(heroNames[0] ?? "Abrams");
  const [art, setArt] = useState(() => heroArt(name));
  const { busy, msg, run } = useSaver(reload);
  const sample: Player = { ...(players[0] ?? { id: "x", teamId: teams[0]?.id ?? "", position: "Flex", stats: { MIR: 85, MAC: 85, SUP: 85, MOV: 85, POL: 85, CON: 85 }, c1: "#0e7490", c2: "#082f49", history: [] }), name: name.toUpperCase(), hero: name, art: art ?? undefined, special: undefined };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="space-y-5">
        <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Arte dos heróis</h2>
        <div className="grid max-h-52 grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-10">
          {heroNames.map((h) => {
            const icon = heroIcon(h);
            return (
              <button key={h} type="button" onClick={() => { setName(h); setArt(heroArt(h)); }} title={h} aria-pressed={name === h}
                className={`relative aspect-square cursor-pointer overflow-hidden rounded-lg border bg-zinc-900 ${name === h ? "border-white" : "border-zinc-200/10 opacity-70 hover:opacity-100"}`}>
                {icon ? <img src={icon} alt={h} className="size-full object-cover" loading="lazy" /> : <span className="text-[9px] text-zinc-300">{h}</span>}
                {heroes[h] && <span className="absolute top-0.5 right-0.5 size-2 rounded-full bg-emerald-400" aria-label="arte própria" />}
              </button>
            );
          })}
        </div>
        <p className="text-sm text-zinc-300"><b className="text-white">{name}</b> · {heroes[name] ? "arte própria salva" : "usando arte da deadlock-api"}</p>
        <div className="flex flex-wrap gap-2">
          <ImagePick folder="heroes" onUrl={(url) => setArt({ name, url, zoom: 100, x: 50, y: 30 })} />
          {heroes[name] && <button type="button" className={danger} disabled={busy} onClick={() => run(() => api.remove("heroes", name), "Arte própria removida.")}>Remover arte própria</button>}
        </div>
        {art && (
          <div className="grid gap-4 sm:grid-cols-3">
            <Range label="Zoom" value={art.zoom} min={50} max={300} onChange={(zoom) => setArt({ ...art, zoom })} />
            <Range label="X" value={art.x} min={0} max={100} onChange={(x) => setArt({ ...art, x })} />
            <Range label="Y" value={art.y} min={0} max={100} onChange={(y) => setArt({ ...art, y })} />
          </div>
        )}
        <div className="flex items-center gap-3">
          <button type="button" className={primary} disabled={busy || !art?.url.startsWith("/img/")} onClick={() => run(() => api.save("heroes", name, art), `Arte de ${name} salva!`)}>
            {busy ? "Salvando…" : "Salvar arte"}
          </button>
          <Toast msg={msg} />
        </div>
      </div>
      <div className="flex justify-center lg:sticky lg:top-28"><Card player={sample} variant="editor" /></div>
    </div>
  );
}

function LookForm() {
  const { settings, players, teams, reload } = useData();
  const [homeHero, setHomeHero] = useState(settings.homeHero);
  const [featured, setFeatured] = useState(() => Array.from({ length: HOME_FEATURED_MAX }, (_, i) => settings.homeFeatured?.[i] ?? ""));
  const [guide, setGuide] = useState(settings.homeGuide ?? "");
  const options = [...players].sort((a, b) => a.name.localeCompare(b.name));
  const tagOf = (p: Player) => teams.find((t) => t.id === p.teamId)?.tag ?? "FA";
  const [tiers, setTiers] = useState<TierBand[]>(() => structuredClone(settings.tierConfig ?? DEFAULT_TIER_CONFIG));
  const { busy, msg, run } = useSaver(reload);
  const setTier = (i: number, patch: Partial<TierBand>) => setTiers((t) => t.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  // mínimo e máximo andam juntos com a faixa vizinha: sem buraco nem sobreposição entre letras
  const setMin = (i: number, min: number) => setTiers((t) => t.map((x, j) => (j === i ? { ...x, min } : j === i + 1 ? { ...x, max: min - 1 } : x)));
  const setMax = (i: number, max: number) => setTiers((t) => t.map((x, j) => (j === i ? { ...x, max } : j === i - 1 ? { ...x, min: max + 1 } : x)));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
      <div className="space-y-5">
        <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Capa</h2>
        <div className="space-y-3 border-l border-zinc-200/15 pl-4">
          <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Imagem da capa (Home)</span>
          {homeHero && <img src={homeHero} alt="" className="h-28 rounded-lg object-cover" />}
          <div className="flex gap-2">
            <ImagePick folder="home" onUrl={setHomeHero} />
            {homeHero && <button type="button" className={ghost} onClick={() => setHomeHero(undefined)}>Remover</button>}
          </div>
        </div>
        <fieldset className="space-y-3 border-l border-zinc-200/15 pl-4">
          <legend className="px-1 text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Conheça o competitivo (Home)</legend>
          <p className="text-xs text-zinc-400">As cartas do palco no topo da Home, na ordem em que giram. Sem nenhuma escolhida, a Home mostra as maiores OVR.</p>
          {featured.map((id, i) => (
            <select key={i} className={input} value={id} aria-label={`Destaque ${i + 1}`} onChange={(e) => setFeatured((f) => f.map((x, j) => (j === i ? e.target.value : x)))}>
              <option value="">{i + 1}. —</option>
              {options.map((p) => (
                <option key={p.id} value={p.id} disabled={p.id !== id && featured.includes(p.id)}>
                  {i + 1}. {p.name} · {tagOf(p)} · {getPlayerOvr(p)}{p.special ? " · especial" : ""}
                </option>
              ))}
            </select>
          ))}
        </fieldset>
        <label className="block space-y-2 border-l border-zinc-200/15 pl-4">
          <span className="block text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Como ler uma carta (Home)</span>
          <span className="block text-xs text-zinc-400">A carta usada para explicar cada parte. Sem escolha, usa a primeira do palco.</span>
          <select className={input} value={guide} onChange={(e) => setGuide(e.target.value)}>
            <option value="">— A primeira do palco</option>
            {options.map((p) => (
              <option key={p.id} value={p.id}>{p.name} · {tagOf(p)} · {getPlayerOvr(p)}{p.special ? " · especial" : ""}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="space-y-3 border-t border-zinc-200/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Tier List</h2>
          <button type="button" className={ghost} onClick={() => setTiers(structuredClone(DEFAULT_TIER_CONFIG))}>Padrão</button>
        </div>
        {tiers.map((t, i) => (
          <div key={t.key} className="grid grid-cols-[3rem_1fr_1fr_2.5rem_2.5rem] items-center gap-2">
            <span className="flex h-9 items-center justify-center rounded-lg font-black" style={{ background: t.bg, color: t.text }}>{t.key}</span>
            <input type="number" className={input} value={t.min} aria-label={`Mínimo ${t.key}`} onChange={(e) => setMin(i, Number(e.target.value))} />
            <input type="number" className={input} value={t.max} aria-label={`Máximo ${t.key}`} onChange={(e) => setMax(i, Number(e.target.value))} />
            <input type="color" className="h-9 w-full cursor-pointer rounded-sm bg-transparent" value={t.bg} aria-label={`Cor ${t.key}`} onChange={(e) => setTier(i, { bg: e.target.value })} />
            <input type="color" className="h-9 w-full cursor-pointer rounded-sm bg-transparent" value={t.text} aria-label={`Texto ${t.key}`} onChange={(e) => setTier(i, { text: e.target.value })} />
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 lg:col-span-2">
        <button type="button" className={primary} disabled={busy} onClick={() => run(() => api.save("settings", "app", { homeHero: homeHero ?? null, homeFeatured: featured.filter(Boolean), homeGuide: guide || null, tierConfig: tiers }), "Aparência salva!")}>
          {busy ? "Salvando…" : "Salvar aparência"}
        </button>
        <Toast msg={msg} />
      </div>
    </div>
  );
}

const KIND_LABEL: Record<PackKind, string> = { alt: "Herói jogado", signature: "Herói de assinatura", special: "Especial e outras versões" };
const pct = (n: number) => `${(n * 100).toLocaleString("pt-BR", { maximumFractionDigits: n < 0.01 ? 2 : 1 })}%`;

const KIND_SHORT: Record<PackKind, string> = { alt: "Herói jogado", signature: "Assinatura", special: "Especial" };
const filterChip = (on: boolean) => `${chip} shrink-0 whitespace-nowrap ${on ? "bg-zinc-100 text-zinc-950" : "border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white"}`;

/** Grade de cartas para escolher a dedo o que sai no pack: busca, filtros e um toque para marcar. */
function CardPicker({ value, onChange, rarityOf }: { value: string[]; onChange: (ids: string[]) => void; rarityOf: RarityOf }) {
  const { players, teams, heroArt } = useData();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<PackKind | null>(null);
  const [rar, setRar] = useState<RarityKey | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const on = new Set(value);
  const tagOf = (p: Player) => teams.find((t) => t.id === p.teamId)?.tag ?? "";
  const term = q.trim().toLowerCase();
  // escolhida aparece mesmo inativa, para dar para desmarcar
  const visible = players.filter((p) => (showInactive || !p.inactive || on.has(p.id)) && (!kind || packKind(p) === kind) && (!rar || rarityOf(p) === rar)
    && (!term || `${p.name} ${p.hero} ${tagOf(p)}`.toLowerCase().includes(term)));
  const pickable = visible.filter((p) => !isRetired(p) && !on.has(p.id));
  const missing = value.filter((id) => !players.some((p) => p.id === id));
  const inactive = players.filter((p) => p.inactive).length;
  const clear = () => { setQ(""); setKind(null); setRar(null); };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <input type="search" className={`${input} min-h-11 sm:max-w-xs`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome, herói ou time" aria-label="Buscar carta" />
        <span className="flex-1 text-sm text-zinc-300" aria-live="polite"><b className="text-zinc-100">{value.length - missing.length}</b> escolhidas</span>
        <button type="button" className={`${ghost} min-h-11 sm:min-h-0`} disabled={!pickable.length} onClick={() => onChange([...value, ...pickable.map((p) => p.id)])}>
          Marcar visíveis ({pickable.length})
        </button>
        <HoldButton className={`${ghost} min-h-11 sm:min-h-0`} disabled={!value.length} onConfirm={() => onChange([])} label="Segure para desmarcar todas">Desmarcar todas</HoldButton>
      </div>

      <div className="flex shrink-0 gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0" role="group" aria-label="Filtros">
        {PACK_KINDS.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? null : k)} className={filterChip(kind === k)}>{KIND_SHORT[k]}</button>)}
        {RARITY_TIERS.map((tier) => {
          const r = tier.key as RarityKey;
          return (
            <button key={r} type="button" aria-pressed={rar === r} onClick={() => setRar(rar === r ? null : r)} className={`${filterChip(rar === r)} flex items-center gap-1.5`}>
              <span aria-hidden="true" className="size-2 rounded-full" style={{ background: tier.c }} />{tier.name}
            </button>
          );
        })}
        {inactive > 0 && <button type="button" aria-pressed={showInactive} onClick={() => setShowInactive(!showInactive)} className={filterChip(showInactive)}>Mostrar inativas ({inactive})</button>}
      </div>

      {missing.length > 0 && (
        <p className="flex flex-wrap items-center gap-2 text-xs text-amber-300">
          {missing.length === 1 ? "1 carta escolhida foi apagada." : `${missing.length} cartas escolhidas foram apagadas.`}
          <button type="button" className="cursor-pointer font-bold underline hover:text-amber-200" onClick={() => onChange(value.filter((id) => !missing.includes(id)))}>Tirar da lista</button>
        </p>
      )}
      {value.length === 0 && <p className="text-sm text-amber-300">Nenhuma carta escolhida: toque nas cartas abaixo para colocar no pack.</p>}

      {/* quem rola é o contêiner: grade com altura limitada espreme as linhas e os blocos se sobrepõem */}
      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-zinc-950/40 p-2">
      <div role="group" aria-label="Cartas" className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
        {visible.map((p) => {
          const sel = on.has(p.id);
          const retired = isRetired(p);
          const tier = RARITY_TIERS.find((x) => x.key === rarityOf(p))!;
          const art = p.art?.url ? { url: p.art.url, x: p.art.x ?? 50, y: p.art.y ?? 50 } : heroArt(p.hero);
          const tag = retired ? "aposentada" : p.exclusive ? "exclusiva" : p.inactive ? "inativa" : null;
          return (
            <button key={p.id} type="button" aria-pressed={sel} disabled={retired && !sel} onClick={() => onChange(sel ? value.filter((x) => x !== p.id) : [...value, p.id])}
              title={`${p.name} · ${p.hero} · ${tagOf(p)}${retired ? " · herói aposentado, não sai em pack" : ""}`}
              className={`relative flex aspect-4/5 cursor-pointer flex-col justify-end overflow-hidden rounded-xl bg-zinc-900 text-left transition duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-30 ${sel ? "ring-2 ring-zinc-100" : "opacity-60 hover:opacity-100"}`}>
              {art && <img src={art.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${art.x}% ${art.y}%` }} />}
              <span aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/50 to-transparent" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1" style={{ background: tier.c }} />
              {tag && <span className="absolute top-2 left-2 rounded-md bg-zinc-950/80 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-200 uppercase">{tag}</span>}
              {sel && <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-zinc-100 text-zinc-950"><Icon name="check" className="size-4" /></span>}
              <span className="relative flex min-w-0 flex-col gap-0.5 p-2.5 pb-3">
                <span className="flex items-baseline gap-1.5">
                  <span className="font-display text-2xl leading-none" style={{ color: tier.c }}>{getPlayerOvr(p)}</span>
                  <span className="text-[10px] font-bold tracking-wider text-zinc-300 uppercase">{tier.name}</span>
                </span>
                <span className="truncate text-sm font-bold text-zinc-100">{p.name}</span>
                <span className="truncate text-xs text-zinc-400">{p.hero} · {KIND_SHORT[packKind(p)]} · {tagOf(p)}</span>
              </span>
            </button>
          );
        })}
        {!visible.length && (
          <div className="col-span-full flex flex-col items-center gap-3 p-8 text-center text-sm text-zinc-400">
            Nenhuma carta com esses filtros.
            <button type="button" className={ghost} onClick={clear}>Limpar filtros</button>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

/** Tipos de pack: nome, arte, chances por tipo de carta e times do pool, com a prévia das chances reais. */
// pack salvo sem chances por raridade abre com as padrão (salvar passa a gravá-las)
const editable = (t: PackType | undefined): PackType | null => (t ? { ...structuredClone(t), rarity: t.rarity ? { ...t.rarity } : { ...DEFAULT_RARITY_ODDS } } : null);

function PacksForm() {
  const { players, teams, settings } = useData();
  const [types, setTypes] = useState<PackType[]>([]);
  const [d, setD] = useState<PackType | null>(null);
  // dia de cada pack na jornada do resgate diário: a lista vai na ordem da escada
  const [journey, setJourney] = useState<Map<string, number>>(new Map());
  useEffect(() => {
    api.daily().then((s) => setJourney(new Map([...s.rewards].reverse().map((r) => [r.packTypeId, r.day])))).catch(() => {});
  }, []);
  const picker = useRef<HTMLDialogElement>(null);
  const [sim, setSim] = useState<{ kind: Record<PackKind, number>; rarity: Record<RarityKey, number>; top: [string, number][] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const load = (pick?: string) => api.packTypes().then((t) => {
    setTypes(t);
    setD((cur) => editable(t.find((x) => x.id === (pick ?? cur?.id)) ?? t[0]));
  }).catch((e: Error) => setMsg(`Erro: ${e.message}`));
  useEffect(() => { load(); }, []);

  const blank = (): PackType => ({ id: newId("pack"), name: "Novo pack", cards: 1, odds: { ...DEFAULT_PACK_ODDS }, rarity: { ...DEFAULT_RARITY_ODDS }, teams: [] });
  const set = (patch: Partial<PackType>) => { setD((p) => (p ? { ...p, ...patch } : p)); setSim(null); };
  const run = async (fn: () => Promise<unknown>, ok: string, pick?: string) => {
    setBusy(true);
    setMsg("");
    try { await fn(); await load(pick); setMsg(ok); } catch (e) { setMsg(`Erro: ${(e as Error).message}`); } finally { setBusy(false); }
  };

  // prévia para quem ainda não tem nenhuma carta do pool; raridade pelas faixas de overall do Editor
  const rarityOf: RarityOf = (p) => rarityKeyOf(getPlayerOvr(p), settings.tierConfig ?? []);
  const pool = d ? packPool(players, d, new Set()) : [];
  const chances = d ? chanceSummary(pool, cardChances(pool, d, rarityOf), rarityOf) : null;
  const inPool = Object.fromEntries(RARITY_KEYS.map((r) => [r, pool.filter((p) => rarityOf(p) === r).length])) as Record<RarityKey, number>;
  const sum = d ? PACK_KINDS.reduce((a, k) => a + d.odds[k], 0) : 0;
  const rarity = d?.rarity ?? DEFAULT_RARITY_ODDS;
  const raritySum = RARITY_KEYS.reduce((a, r) => a + rarity[r], 0);
  const valid = sum === 100 && raritySum === 100;
  const isDefault = !!d && PACK_KINDS.every((k) => d.odds[k] === DEFAULT_PACK_ODDS[k]) && RARITY_KEYS.every((r) => rarity[r] === DEFAULT_RARITY_ODDS[r]);
  const simulate = () => {
    if (!d) return;
    const kind = { alt: 0, signature: 0, special: 0 } as Record<PackKind, number>;
    const rarity = Object.fromEntries(RARITY_KEYS.map((r) => [r, 0])) as Record<RarityKey, number>;
    const hits = new Map<string, number>();
    const N = 1000;
    for (let i = 0; i < N; i++) {
      const c = drawCard(pool, d, rarityOf);
      if (!c) break;
      kind[packKind(c)]++;
      rarity[rarityOf(c)]++;
      hits.set(c.id, (hits.get(c.id) ?? 0) + 1);
    }
    const name = (id: string) => { const p = players.find((x) => x.id === id); return p ? `${p.name} · ${p.hero}` : id; };
    setSim({ kind, rarity, top: [...hits].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => [name(id), n]) });
  };

  return (
    <div className="flex flex-col gap-6 xl:flex-row xl:items-start xl:gap-8">
    <PackList types={types} journey={journey} current={d} onPick={(t) => { setD(editable(t)); setSim(null); }} onNew={() => { setD(blank()); setSim(null); }} />
    <div className="grid min-w-0 flex-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
      <div className="space-y-6">

        {d && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome"><input className={input} value={d.name} maxLength={PACK_NAME_MAX} onChange={(e) => set({ name: e.target.value })} /></Field>
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Arte da embalagem</span>
                <div className="flex flex-wrap items-center gap-2">
                  <ImagePick folder="packs" onUrl={(url) => set({ art: url })} />
                  {d.art && <button type="button" className={ghost} onClick={() => set({ art: undefined })}>Usar padrão</button>}
                </div>
              </div>
            </div>

            <FinishFields finish={d.finish} onChange={(finish) => set({ finish })} />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">
                  Chances por tipo de carta <span className={sum === 100 ? "text-emerald-300" : "text-red-300"}>{sum}/100</span>
                </span>
                <button type="button" className={`${ghost} min-h-11 sm:min-h-0`} disabled={isDefault} title="Volta tipo e raridade para as chances padrão"
                  onClick={() => set({ odds: { ...DEFAULT_PACK_ODDS }, rarity: { ...DEFAULT_RARITY_ODDS } })}>
                  Restaurar % padrão
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {PACK_KINDS.map((k) => (
                  <Field key={k} label={KIND_LABEL[k]}>
                    <input type="number" min={0} max={100} className={input} value={d.odds[k]} onChange={(e) => set({ odds: { ...d.odds, [k]: Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))) } })} />
                  </Field>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">
                Chances por raridade <span className={raritySum === 100 ? "text-emerald-300" : "text-red-300"}>{raritySum}/100</span>
              </span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {RARITY_TIERS.map((tier) => {
                  const r = tier.key as RarityKey;
                  return (
                    <Field key={r} label={`${tier.name} (${inPool[r]})`}>
                      <input type="number" min={0} max={100} className={input} value={rarity[r]} style={{ borderColor: tier.c }}
                        onChange={(e) => set({ rarity: { ...rarity, [r]: Math.max(0, Math.min(100, Math.round(Number(e.target.value) || 0))) } })} />
                    </Field>
                  );
                })}
              </div>
              <p className="text-xs text-zinc-500">Vale dentro do tipo sorteado. Raridade sem carta naquele tipo sai da conta e divide a chance entre as outras; 0 = nunca sai.</p>
            </div>

            <div className="space-y-3">
              <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Cartas que podem sair</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Como escolher as cartas">
                <button type="button" aria-pressed={!d.players} onClick={() => set({ players: undefined })} className={filterChip(!d.players)}>Por time</button>
                {/* começa com o pool que já saía por time, para nada mudar até você mexer */}
                <button type="button" aria-pressed={!!d.players} onClick={() => d.players || set({ players: pool.map((p) => p.id) })} className={filterChip(!!d.players)}>Cartas escolhidas</button>
              </div>
              {d.players ? (
                <>
                  <p className="text-xs text-zinc-500">Só as cartas marcadas saem neste pack, até exclusivas e inativas. Os times deixam de valer.</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className={ghost} onClick={() => picker.current?.showModal()}>Escolher cartas</button>
                    <span className="text-sm text-zinc-300"><b className="text-zinc-100">{pool.length}</b> {pool.length === 1 ? "carta pode sair" : "cartas podem sair"}</span>
                  </div>
                  <dialog ref={picker} aria-labelledby="pick-title" closedby="any"
                    className="m-auto h-[min(52rem,calc(100dvh-2rem))] w-[min(80rem,calc(100%-2rem))] max-w-none rounded-3xl bg-zinc-900 p-0 text-zinc-100 backdrop:bg-zinc-950/80">
                    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
                      <div className="flex items-center gap-3">
                        <h2 id="pick-title" className="flex-1 truncate text-lg font-extrabold tracking-[0.12em] uppercase">Cartas de {d.name || "pack"}</h2>
                        <button type="button" className={primary} onClick={() => picker.current?.close()}>Pronto</button>
                      </div>
                      <CardPicker value={d.players} onChange={(players) => set({ players })} rarityOf={rarityOf} />
                    </div>
                  </dialog>
                </>
              ) : (
                <>
                  <span className="block text-xs text-zinc-500">Times do pool {d.teams.length === 0 && <span className="text-zinc-100">· todos</span>}</span>
                  <div className="flex flex-wrap gap-2">
                    {teams.map((t) => {
                      const on = d.teams.includes(t.id);
                      return (
                        <button key={t.id} type="button" aria-pressed={on} onClick={() => set({ teams: on ? d.teams.filter((x) => x !== t.id) : [...d.teams, t.id] })}
                          className={`${chip} ${on ? "bg-amber-300 text-zinc-950 hover:bg-amber-200" : "border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white"}`}>{t.tag}</button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {chances && (
              <div className="space-y-2 rounded-2xl bg-zinc-950/40 p-4">
                <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Chances reais para quem não tem nenhuma carta · {pool.length} cartas no pool</span>
                {pool.length === 1 && <p className="text-xs text-amber-300">Só uma carta: quem já tem ela não consegue abrir este pack.</p>}
                <span className="block pt-1 text-[11px] font-bold tracking-[0.18em] text-zinc-500 uppercase">Por tipo</span>
                <ul className="grid gap-1 text-sm text-zinc-200">
                  {PACK_KINDS.map((k) => {
                    const c = chances.kind[k];
                    return (
                      <li key={k} className="flex flex-wrap justify-between gap-2">
                        <span>{KIND_LABEL[k]} <span className="text-zinc-500">({c.cards})</span></span>
                        <span className="font-bold">{pct(c.chance)}{c.cards > 0 && !d.rarity && <span className="font-normal text-zinc-400"> · cada carta {pct(c.chance / c.cards)}</span>}</span>
                      </li>
                    );
                  })}
                </ul>
                <span className="block pt-2 text-[11px] font-bold tracking-[0.18em] text-zinc-500 uppercase">Por raridade</span>
                <ul className="grid gap-1 text-sm text-zinc-200">
                  {RARITY_TIERS.map((tier) => {
                    const c = chances.rarity[tier.key as RarityKey];
                    return (
                      <li key={tier.key} className="flex flex-wrap justify-between gap-2">
                        <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: tier.c }} />{tier.name} <span className="text-zinc-500">({c.cards})</span></span>
                        <span className="font-bold">{pct(c.chance)}{c.cards > 0 && <span className="font-normal text-zinc-400"> · cada carta {pct(c.chance / c.cards)}</span>}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button type="button" onClick={simulate} disabled={!pool.length || !valid} className={ghost}>Simular 1000 aberturas</button>
                  {sim && (
                    <p className="text-xs text-zinc-300">
                      {PACK_KINDS.map((k) => `${KIND_LABEL[k]}: ${sim.kind[k]}`).join(" · ")}
                      <span className="block">{RARITY_TIERS.map((tier) => `${tier.name}: ${sim.rarity[tier.key as RarityKey]}`).join(" · ")}</span>
                      <span className="block text-zinc-500">Mais saíram: {sim.top.map(([n, c]) => `${n} (${c})`).join(", ")}</span>
                    </p>
                  )}
                </div>
                <p className="text-xs text-zinc-500">Quem já tem cartas do pool não tira repetida: a chance delas passa para as outras. O pack de teste fica no seu inventário na aba Resgatar.</p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={primary} disabled={busy || !valid || !d.name.trim() || !pool.length}
                onClick={() => run(() => api.savePackType(d.id, { name: d.name.trim(), art: d.art, finish: d.finish, odds: d.odds, rarity: d.rarity, teams: d.teams, players: d.players }), `Pack "${d.name.trim()}" salvo!`, d.id)}>Salvar pack</button>
              {!pool.length && <span className="text-xs text-amber-300">Nenhuma carta pode sair: escolha cartas ou times.</span>}
              {types.some((t) => t.id === d.id) && (
                <button type="button" className={danger} disabled={busy}
                  onClick={() => { if (confirm(`Apagar o pack "${d.name}"?`)) run(() => api.removePackType(d.id), "Pack apagado.", ""); }}>Apagar</button>
              )}
              <Toast msg={msg} />
            </div>
          </>
        )}
        {!d && <Toast msg={msg} />}
      </div>
      {d && (
        <div className="flex flex-col items-center gap-3 lg:sticky lg:top-24">
          <PackArt name={d.name || "Pack"} art={d.art} finish={d.finish} size="lg" />
          <span className="text-xs text-zinc-400">1 carta por pack</span>
        </div>
      )}
    </div>
    </div>
  );
}

/**
 * Packs do Editor: os da jornada do resgate diário na ordem da escada (com o dia), depois os de fora.
 * Do xl em diante é uma coluna fixa; abaixo, o pack escolhido num botão que abre a lista.
 */
function PackList({ types, journey, current, onPick, onNew }: { types: PackType[]; journey: Map<string, number>; current: PackType | null; onPick: (t: PackType) => void; onNew: () => void }) {
  const [open, setOpen] = useState(false);
  const inJourney = types.filter((t) => journey.has(t.id)).sort((a, b) => journey.get(a.id)! - journey.get(b.id)!);
  const others = types.filter((t) => !journey.has(t.id)).sort((a, b) => a.name.localeCompare(b.name, "pt"));
  const isNew = !!current && !types.some((t) => t.id === current.id);
  const row = (t: PackType) => (
    <button key={t.id} type="button" aria-current={current?.id === t.id ? "true" : undefined} onClick={() => { onPick(t); setOpen(false); }}
      className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl py-1 pr-3 pl-1.5 text-left text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 ${current?.id === t.id ? "bg-zinc-100/10 text-white shadow-[inset_0_0_0_1.5px_rgb(244_244_245)]" : "text-zinc-300 hover:bg-zinc-100/5 hover:text-white active:bg-zinc-100/10"}`}>
      <span aria-hidden="true" className="w-12 shrink-0"><PackArt name={t.name} art={t.art} finish={t.finish} size="road" /></span>
      <span className="min-w-0 flex-1 truncate">{t.name}</span>
      {journey.has(t.id) && <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums">dia {journey.get(t.id)}</span>}
    </button>
  );
  const heading = (text: string) => <h3 className="px-2 pt-2 text-[10px] font-bold tracking-[0.2em] text-zinc-500 uppercase">{text}</h3>;
  const list = (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={() => { onNew(); setOpen(false); }} className={`${primaryBtn} mb-2 gap-2`}><Icon name="x" className="size-4 rotate-45" />Novo pack</button>
      {inJourney.length > 0 && <>{heading("Jornada · em ordem de força")}{inJourney.map(row)}</>}
      {others.length > 0 && <>{heading(inJourney.length ? "Fora da jornada" : "Packs")}{others.map(row)}</>}
    </div>
  );
  return (
    <>
      <div className="hidden w-64 shrink-0 xl:sticky xl:top-24 xl:block">{list}</div>
      <div className="flex flex-col gap-2 xl:hidden">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
          className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl bg-zinc-900/70 py-1.5 pr-4 pl-2 text-left font-bold text-zinc-100 transition-colors hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-800">
          {current && <span aria-hidden="true" className="w-14 shrink-0"><PackArt name={current.name} art={current.art} finish={current.finish} size="road" /></span>}
          <span className="min-w-0 flex-1 truncate">{current ? (isNew ? `${current.name} (novo)` : current.name) : "Escolha um pack"}</span>
          {current && journey.has(current.id) && <span className="text-xs text-zinc-500 tabular-nums">dia {journey.get(current.id)}</span>}
          <Icon name="chevron-down" className={`size-5 shrink-0 text-zinc-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
        {open && <div className="noir-glass-strong rounded-2xl p-2">{list}</div>}
      </div>
    </>
  );
}

/** Acabamento da maleta: preset, cores do corpo, do metal e do papel, e o carimbo da etiqueta. */
function FinishFields({ finish, onChange }: { finish?: PackFinish; onChange: (f: PackFinish) => void }) {
  const f = resolveFinish(finish);
  const cur: PackFinish = finish ?? { preset: "leather" };
  const tuned = !!(cur.body || cur.metal || cur.paper);
  const color = (k: "body" | "metal" | "paper", label: string) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-zinc-200/20 bg-zinc-900/60 py-1.5 pr-3 pl-1.5 text-xs font-bold tracking-wider text-zinc-300 uppercase focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white hover:text-white">
      <input type="color" value={f[k]} onChange={(e) => onChange({ ...cur, [k]: e.target.value === f.look[k] ? undefined : e.target.value })}
        className="size-8 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
      {label}
    </label>
  );
  return (
    <div className="space-y-3">
      <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">Acabamento da maleta</span>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Material da maleta">
        {FINISH_PRESETS.map((p) => {
          const look = FINISH_LOOKS[p];
          return (
            <button key={p} type="button" aria-pressed={f.preset === p} onClick={() => onChange({ preset: p, stamp: cur.stamp })}
              className={`${filterChip(f.preset === p)} inline-flex items-center gap-2`}>
              <span aria-hidden="true" className="size-3.5 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.25)]" style={{ background: `linear-gradient(135deg, ${look.body} 55%, ${look.metal} 55%)` }} />
              {look.label}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {color("body", "Corpo")}
        {color("metal", "Metal")}
        {color("paper", "Papel")}
        <button type="button" className={`${ghost} min-h-11 sm:min-h-0`} disabled={!tuned} onClick={() => onChange({ preset: cur.preset, stamp: cur.stamp })}>Voltar às cores do preset</button>
      </div>
      <Field label={`Carimbo da etiqueta (opcional, até ${STAMP_MAX})`}>
        <input className={input} value={cur.stamp ?? ""} maxLength={STAMP_MAX} placeholder="Ex.: Edição limitada"
          onChange={(e) => onChange({ ...cur, stamp: e.target.value || undefined })} />
      </Field>
    </div>
  );
}

/** Resgate diário: marcos (dia do ciclo → pack). O último marco define o tamanho do ciclo; sem marcos, o resgate some do site. */
function DailyForm() {
  const [types, setTypes] = useState<PackType[]>([]);
  const [rows, setRows] = useState<{ key: string; day: number; packTypeId: string }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    Promise.all([api.packTypes(), api.daily()]).then(([t, s]) => {
      setTypes(t);
      setRows(s.rewards.map((r) => ({ key: newId("m"), day: r.day, packTypeId: r.packTypeId })));
    }).catch((e: Error) => setMsg(`Erro: ${e.message}`));
  }, []);
  if (!rows) return <Toast msg={msg} />;

  const set = (key: string, patch: Partial<{ day: number; packTypeId: string }>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const dayError = (r: { day: number }) => !Number.isInteger(r.day) || r.day < 1 || r.day > DAILY_MAX_DAY || rows.filter((x) => x.day === r.day).length > 1;
  const packOf = (id: string) => types.find((t) => t.id === id);
  const invalid = rows.some((r) => dayError(r) || !packOf(r.packTypeId));
  const length = rows.reduce((m, r) => Math.max(m, Number.isInteger(r.day) ? r.day : 0), 0);
  const add = () => setRows([...rows, { key: newId("m"), day: Math.min(DAILY_MAX_DAY, length + 1), packTypeId: types[0]?.id ?? "" }]);
  const save = async () => {
    setBusy(true);
    setMsg("");
    try {
      const saved = (await api.saveDailyRewards(rows.map(({ day, packTypeId }) => ({ day, packTypeId })))).rewards;
      setRows(saved.map((r) => ({ key: newId("m"), day: r.day, packTypeId: r.packTypeId })));
      setMsg(saved.length ? "Marcos salvos!" : "Resgate diário desligado.");
    } catch (e) { setMsg(`Erro: ${(e as Error).message}`); } finally { setBusy(false); }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <p className="text-sm text-pretty text-zinc-300">
        Cada marco dá um pack no dia do ciclo escolhido. O último marco fecha o ciclo e, no dia seguinte, ele recomeça no dia 1. Faltou um dia, a pessoa volta ao dia 1.
        {length > 0 && <span className="text-zinc-100"> Ciclo atual: {length} {length === 1 ? "dia" : "dias"}.</span>}
      </p>
      {rows.length === 0 && <p className="rounded-2xl bg-zinc-950/40 p-4 text-sm text-zinc-300">Nenhum marco. Sem marcos, o resgate diário fica escondido no site.</p>}
      <ul className="flex flex-col gap-3">
        {/* a ordem por dia vem ao carregar e ao salvar; enquanto digita, a linha não pula de lugar */}
        {rows.map((r) => {
          const pack = packOf(r.packTypeId);
          const bad = dayError(r);
          return (
            <li key={r.key} className="flex flex-wrap items-end gap-3 rounded-2xl bg-zinc-950/40 p-3">
              {pack ? <PackArt name={pack.name} art={pack.art} finish={pack.finish} size="xs" /> : <span className="flex aspect-3/2 w-24 items-center justify-center rounded-xl bg-red-950/50 text-[10px] font-bold text-red-300 uppercase">sem pack</span>}
              <div className="w-24">
                <Field label="Dia">
                  <input type="number" min={1} max={DAILY_MAX_DAY} className={`${input} ${bad ? "border-red-400" : ""}`} value={Number.isNaN(r.day) ? "" : r.day} aria-invalid={bad}
                    onChange={(e) => set(r.key, { day: e.target.value === "" ? Number.NaN : Math.round(Number(e.target.value)) })} />
                </Field>
              </div>
              <div className="min-w-48 flex-1">
                <Field label="Pack">
                  <select className={`${input} ${pack ? "" : "border-red-400"}`} value={pack ? r.packTypeId : ""} aria-invalid={!pack} onChange={(e) => set(r.key, { packTypeId: e.target.value })}>
                    {!pack && <option value="">Pack apagado: escolha outro</option>}
                    {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </Field>
              </div>
              <button type="button" className={`${ghost} min-h-11`} onClick={() => setRows(rows.filter((x) => x.key !== r.key))}>Tirar</button>
              {bad && <p className="w-full text-xs text-red-300">Dia de 1 a {DAILY_MAX_DAY}, sem repetir.</p>}
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={`${ghost} min-h-11 sm:min-h-0`} onClick={add} disabled={rows.length >= DAILY_MAX_REWARDS || !types.length}>+ Marco</button>
        <button type="button" className={primary} onClick={save} disabled={busy || invalid}>{busy ? "Salvando…" : "Salvar marcos"}</button>
        {rows.length >= DAILY_MAX_REWARDS && <span className="text-xs text-zinc-400">Até {DAILY_MAX_REWARDS} marcos.</span>}
        <Toast msg={msg} />
      </div>
    </div>
  );
}

type Code = { code: string; player_id: string | null; pack_type_id: string | null; max_uses: number; uses: number; starts_at: number | null; expires_at: number | null };

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ALPHABET[b % ALPHABET.length]).join("");
const toTs = (v: string) => (v ? Math.floor(new Date(v).getTime() / 1000) : null);
const localInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const fmtTs = (ts: number | null) => (ts ? new Date(ts * 1000).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "sem limite");

function codeStatus(c: Code, now: number) {
  if (c.uses >= c.max_uses) return { label: "esgotado", cls: "text-zinc-400" };
  if (c.expires_at && c.expires_at <= now) return { label: "expirado", cls: "text-red-300" };
  if (c.starts_at && c.starts_at > now) return { label: "agendado", cls: "text-amber-300" };
  return { label: "ativo", cls: "text-emerald-300" };
}

function CodesForm() {
  const { players, teams } = useData();
  const [codes, setCodes] = useState<Code[]>([]);
  const [now, setNow] = useState(0);
  const [code, setCode] = useState(randomCode);
  const [pick, setPick] = useState("");
  // o código dá uma carta ou um pack (que vai fechado para o inventário)
  const [gives, setGives] = useState<"card" | "pack">("card");
  const [packTypes, setPackTypes] = useState<PackType[]>([]);
  const [packPick, setPackPick] = useState("");
  const [maxUses, setMaxUses] = useState(1);
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const label = (p: Player) => `${p.name} · ${p.hero} · ${teams.find((t) => t.id === p.teamId)?.tag ?? ""}`;
  const byLabel = new Map(players.filter((p) => !isRetired(p)).map((p) => [label(p), p.id]));
  const nameOf = (id: string) => players.find((p) => p.id === id)?.name ?? id;
  const giftOf = (c: Code) => (c.pack_type_id ? `Pack · ${packTypes.find((t) => t.id === c.pack_type_id)?.name ?? c.pack_type_id}` : nameOf(c.player_id ?? ""));

  const load = () =>
    fetch("/api/codes")
      .then((r) => (r.ok ? (r.json() as Promise<Code[]>) : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((c) => { setCodes(c); setNow(Math.floor(Date.now() / 1000)); })
      .catch((e: Error) => setMsg(`Erro: ${e.message}`));

  useEffect(() => {
    load();
    api.packTypes().then((t) => { setPackTypes(t); setPackPick((cur) => cur || t[0]?.id || ""); }).catch(() => setPackTypes([]));
  }, []);

  const expireIn = (ms: number | null) => setExpiresAt(ms === null ? "" : localInput(new Date(Date.now() + ms)));

  const create = async () => {
    const playerId = gives === "card" ? byLabel.get(pick) : undefined;
    if (gives === "card" && !playerId) return setMsg("Erro: escolha uma carta da lista");
    if (gives === "pack" && !packPick) return setMsg("Erro: crie um pack na seção Packs");
    setBusy(true);
    setMsg("");
    try {
      await api.createCode({ code, ...(gives === "card" ? { playerId } : { packTypeId: packPick }), maxUses, startsAt: toTs(startsAt), expiresAt: toTs(expiresAt) });
      setMsg(`Código ${code} criado`);
      setCode(randomCode());
      await load();
    } catch (e) {
      setMsg(`Erro: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: string) => {
    if (!confirm(`Apagar o código ${c}?`)) return;
    try {
      await api.removeCode(c);
      await load();
    } catch (e) {
      setMsg(`Erro: ${(e as Error).message}`);
    }
  };

  const quick = "px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider border border-zinc-200/20 text-zinc-300 hover:text-white bg-zinc-900/60 cursor-pointer";

  return (
    <div className="space-y-6">
      <div className="space-y-6">
        <div>
          <h2 className="text-lg font-extrabold tracking-[0.12em] text-zinc-100 uppercase">Novo código</h2>
          <p className="mt-1 text-xs text-zinc-400">Quem digitar o código na aba Resgatar ganha a carta escolhida, ou o pack, que fica fechado no inventário até a pessoa abrir.</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Field label="1. Código">
            <div className="flex gap-2">
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className={`${input} font-bold tracking-[0.15em]`} />
              <button type="button" onClick={() => setCode(randomCode())} className={ghost}>Gerar</button>
            </div>
          </Field>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold tracking-[0.18em] text-zinc-400 uppercase">2. Dá</span>
              {(["card", "pack"] as const).map((g) => (
                <button key={g} type="button" aria-pressed={gives === g} onClick={() => setGives(g)}
                  className={`${quick} ${gives === g ? "border-zinc-100 bg-zinc-100 text-zinc-950 hover:text-zinc-950" : ""}`}>{g === "card" ? "Carta" : "Pack"}</button>
              ))}
            </div>
            {gives === "card" ? (
              <>
                <input list="codes-players" value={pick} onChange={(e) => setPick(e.target.value)} placeholder="Digite o nome do jogador…" aria-label="Carta" className={input} />
                <datalist id="codes-players">
                  {players.filter((p) => !isRetired(p)).sort((a, b) => a.name.localeCompare(b.name)).map((p) => <option key={p.id} value={label(p)} />)}
                </datalist>
              </>
            ) : (
              <select value={packPick} onChange={(e) => setPackPick(e.target.value)} aria-label="Pack" className={input}>
                {packTypes.length === 0 && <option value="">Nenhum pack: crie na seção Packs</option>}
                {packTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            )}
          </div>

          <Field label="3. Quantas pessoas podem resgatar">
            <div className="flex items-center gap-2">
              <input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(Number(e.target.value))} className={`${input} w-28`} />
              {[1, 10, 100].map((n) => <button key={n} type="button" onClick={() => setMaxUses(n)} className={quick}>{n}</button>)}
            </div>
          </Field>

          <Field label="4. Validade">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => expireIn(null)} className={quick}>Sem prazo</button>
              <button type="button" onClick={() => expireIn(3600000)} className={quick}>1 hora</button>
              <button type="button" onClick={() => expireIn(86400000)} className={quick}>1 dia</button>
              <button type="button" onClick={() => expireIn(7 * 86400000)} className={quick}>7 dias</button>
            </div>
          </Field>

          <Field label="Começa em (opcional)">
            <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className={input} />
          </Field>

          <Field label="Expira em (opcional)">
            <input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className={input} />
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button type="button" onClick={create} disabled={busy || !code || (gives === "card" ? !pick : !packPick)} className={primary}>{busy ? "Criando…" : "Criar código"}</button>
          <Toast msg={msg} />
        </div>
      </div>

      <div className="space-y-3 border-t border-zinc-200/15 pt-6">
        <h2 className="text-lg font-extrabold tracking-[0.12em] text-zinc-100 uppercase">Códigos criados</h2>
        {codes.length === 0 && <p className="text-xs text-zinc-400">Nenhum código ainda.</p>}
        {codes.map((c) => {
          const st = codeStatus(c, now);
          return (
            <div key={c.code} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-zinc-200/10 bg-zinc-900/60 px-4 py-3 text-xs text-zinc-200">
              <span className="font-extrabold tracking-[0.15em] text-zinc-100">{c.code}</span>
              <span className="max-w-48 truncate">{giftOf(c)}</span>
              <span>{c.uses}/{c.max_uses} usos</span>
              <span className="text-zinc-400">{fmtTs(c.starts_at)} → {fmtTs(c.expires_at)}</span>
              <span className={`font-bold tracking-wider uppercase ${st.cls}`}>{st.label}</span>
              <button type="button" onClick={() => remove(c.code)} className="ml-auto cursor-pointer rounded-lg px-3 py-1.5 text-red-300 hover:bg-red-950/40">Apagar</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Todos os sons da abertura de pack, para ouvir um por um e baixar os que ainda são gerados no navegador. */
function SoundsForm() {
  const ids = Object.keys(PACK_SOUNDS) as PackSoundId[];
  const [msg, setMsg] = useState("");
  // um som por vez: tocar outro (ou sair da aba) corta o anterior, como o riser de 17 s
  const playing = useRef<SoundHandle | null>(null);
  useEffect(() => () => playing.current?.stop(), []);
  const play = (id: PackSoundId) => { playing.current?.stop(); playing.current = previewPackSound(id); };
  const download = async (id: PackSoundId) => {
    const wav = await renderPackSoundWav(id).catch(() => null);
    if (wav) downloadBlob(wav, `${id}.wav`);
    else setMsg(`Erro: não deu para gerar ${id}.wav`);
  };
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-lg font-extrabold tracking-[0.12em] text-zinc-100 uppercase">Sons da abertura de pack</h2>
        <p className="text-sm text-zinc-400">
          Na ordem em que tocam. Para trocar um som, o arquivo vai em <code className="text-zinc-200">src/assets/sounds/pack/&lt;id&gt;.mp3</code>. Toca mesmo com o mudo ligado.
        </p>
      </div>
      <ul className="grid gap-2">
        {ids.map((id) => {
          const file = hasPackFile(id);
          return (
            <li key={id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-zinc-950/50 p-3">
              <button type="button" onClick={() => play(id)} aria-label={`Tocar ${id}`} className={`${chip} bg-zinc-100 text-zinc-950 hover:bg-white`}>Tocar</button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <code className="text-sm font-bold text-zinc-100">{id}</code>
                  <span className={`text-[11px] font-bold tracking-wider uppercase ${file ? "text-emerald-300" : "text-amber-300"}`}>{file ? "arquivo" : "gerado no navegador"}</span>
                </div>
                <p className="text-xs text-zinc-400">{PACK_SOUNDS[id].when}</p>
              </div>
              {!file && (
                <button type="button" onClick={() => void download(id)} className={`${chip} border border-zinc-200/20 bg-zinc-900/60 text-zinc-300 hover:text-white`}>Baixar WAV</button>
              )}
            </li>
          );
        })}
      </ul>
      <Toast msg={msg} />
    </div>
  );
}

/** Hora "HH:MM" no fuso de quem edita; o banco guarda segundos UTC. */
const pad2 = (n: number) => String(n).padStart(2, "0");
const hhmm = (sec: number) => { const d = new Date(sec * 1000); return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
const atTime = (day: Day, v: string) => {
  const [h, m] = v.split(":").map(Number);
  return v && Number.isFinite(h) && Number.isFinite(m) ? Math.round(new Date(day.y, day.m, day.d, h, m).getTime() / 1000) : null;
};
const checkbox = "size-5 cursor-pointer accent-br-green";
const HAGIZAO_LIVE = "https://www.youtube.com/@hagizao/live";

/** Campeonatos: nome, logo, descrição e link. Criados aqui, marcados no calendário acima. */
function TournamentsForm() {
  const { tournaments, schedule, reload } = useData();
  const [d, setD] = useState<Tournament | null>(null);
  const { busy, msg, run } = useSaver(reload);
  const set = (patch: Partial<Tournament>) => setD((t) => (t ? { ...t, ...patch } : t));
  const [now] = useState(() => Date.now() / 1000);
  const upcoming = (id: string) => schedule.filter((s) => s.tournamentId === id && s.startsAt >= now - 86400).length;

  const save = () => {
    if (!d || !d.name.trim()) return;
    const id = d.id || newId("tour");
    run(async () => { await api.save("tournaments", id, { ...d, id }); setD(null); }, `Campeonato "${d.name.trim()}" salvo!`);
  };

  return (
    <div className="flex flex-col gap-4 border-t border-zinc-200/15 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Campeonatos ({tournaments.length})</h2>
          <p className="text-sm text-zinc-400">Crie o campeonato uma vez, com logo e descrição. Depois é só clicar num dia do calendário e escolher ele.</p>
        </div>
        {!d && <button type="button" className={primary} onClick={() => setD({ id: "", name: "", description: "" })}>+ Novo campeonato</button>}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-2">
          {tournaments.map((t) => (
            <motion.div layout key={t.id} className={`flex items-center gap-3 rounded-xl p-2.5 transition-colors ${d?.id === t.id ? "bg-zinc-100/10" : "bg-zinc-950/50"}`}>
              <TournamentLogo t={t} className="size-12 text-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-zinc-100">{t.name}</p>
                <p className="text-xs text-zinc-400">{upcoming(t.id)} {upcoming(t.id) === 1 ? "dia marcado" : "dias marcados"} daqui em diante</p>
              </div>
              <button type="button" className={ghost} onClick={() => setD(structuredClone(t))}>Editar</button>
              <HoldButton className={danger} disabled={busy} onConfirm={() => run(async () => { await api.remove("tournaments", t.id); if (d?.id === t.id) setD(null); }, "Campeonato e dias excluídos.")} label={`Excluir ${t.name} e todos os dias dele`}>✕</HoldButton>
            </motion.div>
          ))}
          {!tournaments.length && <p className="text-sm text-zinc-400">Nenhum campeonato ainda.</p>}
        </div>

        <AnimatePresence mode="wait">
          {d && (
            <motion.div key={d.id || "new"} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="flex flex-col gap-4 rounded-2xl bg-zinc-950/60 p-5">
              <h3 className="text-base font-black tracking-[0.12em] text-white uppercase">{d.id ? `Editar ${d.name}` : "Novo campeonato"}</h3>
              <div className="flex items-center gap-4">
                <TournamentLogo t={{ ...d, name: d.name || "?" }} className="size-20 text-xl" />
                <div className="flex flex-col gap-2">
                  <ImagePick folder="events" label={d.logo ? "Trocar logo" : "Enviar logo"} onUrl={(logo) => set({ logo })} />
                  {d.logo && <button type="button" className={ghost} onClick={() => set({ logo: undefined })}>Remover logo</button>}
                  <span className="text-xs text-zinc-500">Quadrada e com fundo transparente fica melhor.</span>
                </div>
              </div>
              <Field label="Nome"><input className={input} value={d.name} maxLength={TOURNAMENT_NAME_MAX} placeholder="Ex.: Copa Brasil" onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label={`Descrição: aparece no painel do dia na Home (${d.description.length}/${TOURNAMENT_DESC_MAX})`}>
                <textarea className={input} rows={3} maxLength={TOURNAMENT_DESC_MAX} value={d.description} onChange={(e) => set({ description: e.target.value })} />
              </Field>
              <Field label="Transmissão oficial (padrão dos dias novos)"><input className={input} type="url" placeholder="https://www.youtube.com/@canal/live" value={d.stream ?? ""} maxLength={200} onChange={(e) => set({ stream: e.target.value || undefined })} /></Field>
              <div className="flex flex-col gap-2">
                <Field label="Watchparty Hagizao (padrão dos dias novos)"><input className={input} type="url" placeholder={HAGIZAO_LIVE} value={d.watch ?? ""} maxLength={200} onChange={(e) => set({ watch: e.target.value || undefined })} /></Field>
                {d.watch !== HAGIZAO_LIVE && <button type="button" className={`${ghost} w-fit`} onClick={() => set({ watch: HAGIZAO_LIVE })}>Usar o canal do Hagizao</button>}
              </div>
              <span className="text-xs text-zinc-500">Esses links já vêm preenchidos ao marcar um dia, e cada dia pode mudar ou tirar. Com "/live" no fim, o YouTube abre direto a live que estiver no ar.</span>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={primary} disabled={busy || !d.name.trim()} onClick={save}>{busy ? "Salvando…" : d.id ? "Salvar" : "Criar campeonato"}</button>
                <button type="button" className={ghost} onClick={() => setD(null)}>Cancelar</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Toast msg={msg} />
    </div>
  );
}

/** Calendário do Editor: o mesmo mês da Home. Clicar num dia mostra à esquerda o que tem nele e onde marcar um campeonato. */
function CalendarEditor() {
  const { tournaments, schedule } = useData();
  const [now] = useState(() => new Date());
  const today = dayOf(now);
  const [selected, setSelected] = useState<Day>(today);
  const [month, setMonth] = useState({ y: today.y, m: today.m });
  const byDay = groupByDay([...schedule].sort((a, b) => a.startsAt - b.startsAt));
  const tourOf = (id: string) => tournaments.find((t) => t.id === id);
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" }).format(new Date(month.y, month.m, 1));
  const longDay = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" }).format(dateOf(selected));
  const shift = (dir: number) => setMonth(({ y, m }) => { const d = new Date(y, m + dir, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const pick = (day: Day) => { setSelected(day); if (day.y !== month.y || day.m !== month.m) setMonth({ y: day.y, m: day.m }); };
  const dayEntries = byDay.get(dayKey(selected)) ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-black tracking-[0.12em] text-white uppercase">Calendário</h2>
        <p className="text-sm text-zinc-400">Clique num dia para ver e marcar campeonatos. A hora é a do seu fuso; cada visitante vê no dele.</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-10">
        {/* o dia escolhido: o que já tem e onde marcar mais */}
        <div className="order-2 flex flex-col gap-5 lg:order-1 lg:border-r lg:border-zinc-200/15 lg:pr-10">
          <div className="flex flex-col gap-1">
            {sameDay(selected, today) && <span className="text-xs font-bold tracking-widest text-area uppercase">Hoje</span>}
            <h3 className="font-display text-2xl font-extrabold tracking-wide text-white first-letter:uppercase">{longDay}</h3>
            <span className="text-xs text-zinc-400">{dayEntries.length ? `${dayEntries.length} ${dayEntries.length === 1 ? "campeonato" : "campeonatos"}` : "Nada marcado"}</span>
          </div>
          {dayEntries.map((e) => <DayEntry key={`${e.id}:${e.startsAt}:${e.label}:${e.tournamentId}:${e.brazil}`} entry={e} day={selected} tournaments={tournaments} />)}
          {tournaments.length
            ? <AddToDay key={dayKey(selected)} day={selected} tournaments={tournaments} />
            : <p className="text-sm text-zinc-400">Crie um campeonato logo abaixo para marcar dias.</p>}
        </div>

        {/* o mês: número do dia, logos dos campeonatos e a borda verde e amarela quando o Brasil joga */}
        <div className="order-1 flex flex-col gap-3 lg:order-2">
          <div className="flex items-center justify-between gap-3">
            <p className="font-display text-xl font-extrabold tracking-wider text-white uppercase" aria-live="polite">{monthName}</p>
            <div className="flex gap-2">
              <button type="button" className={arrowBtn} aria-label="Mês anterior" onClick={() => shift(-1)}><Icon name="chevron-left" className="size-5" /></button>
              <button type="button" className={arrowBtn} aria-label="Próximo mês" onClick={() => shift(1)}><Icon name="chevron-right" className="size-5" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold tracking-wider text-zinc-500 uppercase" aria-hidden="true">
            {weekdayNames("pt-BR").map((w) => <span key={w}>{w}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {monthCells(month.y, month.m).map((day) => {
              const k = dayKey(day);
              const evs = byDay.get(k) ?? [];
              const logos = [...new Map(evs.flatMap((e) => { const t = tourOf(e.tournamentId); return t ? [[t.id, t] as const] : []; })).values()];
              const isSel = sameDay(day, selected);
              const isToday = sameDay(day, today);
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => pick(day)}
                  aria-pressed={isSel}
                  aria-label={[new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" }).format(dateOf(day)), ...evs.map((e) => `${tourOf(e.tournamentId)?.name ?? ""} ${e.label}`.trim())].join(". ")}
                  className={`flex min-h-16 cursor-pointer flex-col items-center gap-1 rounded-lg p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-100 active:bg-zinc-100/15 sm:min-h-20 ${
                    isSel ? "bg-zinc-100/10 shadow-[inset_0_-2px_0_var(--color-zinc-100)]" : "hover:bg-zinc-100/5"} ${evs.some((e) => e.brazil) ? "br-frame" : ""}`}
                >
                  <span className={`flex size-6 items-center justify-center rounded-full text-xs tabular-nums ${
                    isToday ? "bg-zinc-100 font-black text-zinc-950" : day.m !== month.m ? "text-zinc-600" : "font-bold text-zinc-300"}`}>{day.d}</span>
                  {logos.length > 0 && (
                    <span className="flex flex-wrap items-center justify-center gap-0.5">
                      {logos.slice(0, 2).map((t) => <TournamentLogo key={t.id} t={t} className="size-5 text-[8px] sm:size-7 sm:text-[10px]" />)}
                      {logos.length > 2 && <span className="text-[10px] font-bold text-zinc-400">+{logos.length - 2}</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Um campeonato já marcado no dia: troca campeonato, hora, edição e Brasil, ou exclui. */
function DayEntry({ entry, day, tournaments }: { entry: ScheduleEntry; day: Day; tournaments: Tournament[] }) {
  const { reload } = useData();
  const { busy, msg, run } = useSaver(reload);
  const [tour, setTour] = useState(entry.tournamentId);
  const [time, setTime] = useState(() => hhmm(entry.startsAt));
  const [label, setLabel] = useState(entry.label);
  const [brazil, setBrazil] = useState(entry.brazil);
  const [stream, setStream] = useState(entry.stream ?? "");
  const [watch, setWatch] = useState(!!entry.watch);
  const at = atTime(day, time);
  const changed = tour !== entry.tournamentId || at !== entry.startsAt || label.trim() !== entry.label || brazil !== entry.brazil
    || stream.trim() !== (entry.stream ?? "") || watch !== !!entry.watch;
  const t = tournaments.find((x) => x.id === tour);
  return (
    <div className={`flex flex-col gap-3 rounded-xl bg-zinc-950/60 p-3 ${brazil ? "br-frame" : ""}`}>
      <div className="flex items-center gap-3">
        {t && <TournamentLogo t={t} className="size-11 text-xs" />}
        <select aria-label="Campeonato" className={`${input} min-w-0 flex-1`} value={tour} onChange={(e) => setTour(e.target.value)}>
          {tournaments.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Hora"><input className={`${input} w-32`} type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <Field label="Edição"><input className={`${input} w-32`} value={label} maxLength={SCHEDULE_LABEL_MAX} placeholder="EU #67" onChange={(e) => setLabel(e.target.value)} /></Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold text-zinc-200"><input type="checkbox" checked={brazil} onChange={(e) => setBrazil(e.target.checked)} className={checkbox} />Brasil joga</label>
      </div>
      <WatchFields stream={stream} onStream={setStream} watch={watch} onWatch={setWatch} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={primary} disabled={busy || !changed || at === null}
          onClick={() => run(() => api.save("schedule", entry.id, { tournamentId: tour, startsAt: at, label: label.trim(), brazil, stream: stream.trim(), watch: watch ? (entry.watch ?? HAGIZAO_LIVE) : "" }), "Salvo.")}>Salvar</button>
        <HoldButton className={danger} disabled={busy} onConfirm={() => run(() => api.remove("schedule", entry.id), "Excluído do dia.")} label="Tirar do dia">Tirar do dia</HoldButton>
        <Toast msg={msg} />
      </div>
    </div>
  );
}

/** Marcar um campeonato no dia escolhido: escolhe pela logo, põe a hora e pronto. */
function AddToDay({ day, tournaments }: { day: Day; tournaments: Tournament[] }) {
  const { reload } = useData();
  const { busy, msg, run } = useSaver(reload);
  const [tour, setTour] = useState(tournaments[0]?.id ?? "");
  const [time, setTime] = useState("18:00");
  const [label, setLabel] = useState("");
  const [brazil, setBrazil] = useState(false);
  // os links vêm do campeonato escolhido e dá para mudar só neste dia
  const [stream, setStream] = useState(tournaments[0]?.stream ?? "");
  const [watch, setWatch] = useState(!!tournaments[0]?.watch);
  const choose = (t: Tournament) => { setTour(t.id); setStream(t.stream ?? ""); setWatch(!!t.watch); };
  const at = atTime(day, time);
  const add = () => {
    if (at === null || !tour) return;
    const watchUrl = watch ? (tournaments.find((t) => t.id === tour)?.watch ?? HAGIZAO_LIVE) : "";
    run(async () => { await api.save("schedule", newId("day"), { tournamentId: tour, startsAt: at, label: label.trim(), brazil, stream: stream.trim(), watch: watchUrl }); setLabel(""); setBrazil(false); }, "Marcado!");
  };
  return (
    <div className="flex flex-col gap-3 rounded-xl bg-zinc-100/5 p-4">
      <p className="text-xs font-black tracking-[0.12em] text-zinc-300 uppercase">Marcar neste dia</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Campeonato">
        {tournaments.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tour === t.id}
            onClick={() => choose(t)}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl py-1.5 pr-3 pl-1.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:opacity-80 ${
              tour === t.id ? "bg-zinc-100 text-zinc-950" : "bg-zinc-950/60 text-zinc-300 hover:text-white"}`}
          >
            <TournamentLogo t={t} className="size-8 text-[10px]" />
            {t.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Hora"><input className={`${input} w-32`} type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field>
        <Field label="Edição (opcional)"><input className={`${input} w-32`} value={label} maxLength={SCHEDULE_LABEL_MAX} placeholder="EU #67" onChange={(e) => setLabel(e.target.value)} /></Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold text-zinc-200"><input type="checkbox" checked={brazil} onChange={(e) => setBrazil(e.target.checked)} className={checkbox} />Brasil joga</label>
      </div>
      <WatchFields stream={stream} onStream={setStream} watch={watch} onWatch={setWatch} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primary} disabled={busy || at === null || !tour} onClick={add}>{busy ? "Marcando…" : "+ Marcar"}</button>
        <Toast msg={msg} />
      </div>
    </div>
  );
}

/** Onde assistir naquele dia: a transmissão oficial e a watchparty do Hagizao, que liga e desliga. */
function WatchFields({ stream, onStream, watch, onWatch }: { stream: string; onStream: (v: string) => void; watch: boolean; onWatch: (v: boolean) => void }) {
  return (
    <div className="flex flex-col gap-3">
      <Field label="Transmissão oficial"><input className={input} type="url" placeholder="https://www.youtube.com/@canal/live" value={stream} maxLength={200} onChange={(e) => onStream(e.target.value)} /></Field>
      <button
        type="button"
        role="switch"
        aria-checked={watch}
        onClick={() => onWatch(!watch)}
        className={`flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-xl py-2 pr-4 pl-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:opacity-80 ${
          watch ? "bg-red-600/30 text-red-50 hover:bg-red-600/40" : "bg-zinc-950/60 text-zinc-400 hover:text-zinc-200"}`}
      >
        <span className={`flex h-6 w-10 items-center rounded-full p-0.5 transition-colors ${watch ? "bg-red-600" : "bg-zinc-700"}`}>
          <span className={`size-5 rounded-full bg-white shadow-sm transition-transform duration-200 motion-reduce:transition-none ${watch ? "translate-x-4" : ""}`} />
        </span>
        Watchparty Hagizao
      </button>
    </div>
  );
}

// Entre lotes seguidos: a rota de metadata em lote da deadlock-api aceita 30 req/min por IP, então no máximo ~24 por minuto.
const RUN_GAP_MS = 2500;
const STUCK_RUNS = 3;
const ROUTE_NAMES: Record<string, string> = {
  "/v1/matches/metadata": "metadata de partidas (deadlock-api)",
  "edl.gg": "edl.gg",
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fmtTime = (ts: number) => new Date(ts * 1000).toLocaleTimeString("pt-BR", { timeStyle: "short" });

function SyncForm() {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [state, setState] = useState<{ busy: "" | "load" | "one" | "all"; msg: string; ok: boolean }>({ busy: "load", msg: "", ok: true });
  const [progress, setProgress] = useState<{ run: number; total: number } | null>(null);
  const stop = useRef(false);

  useEffect(() => {
    api.syncStatus().then((s) => { setStatus(s); setState({ busy: "", msg: "", ok: true }); }).catch((e: Error) => setState({ busy: "", msg: `Erro: ${e.message}`, ok: false }));
    return () => { stop.current = true; };
  }, []);

  const left = (s: SyncStatus) => s.staleAccounts + s.pendingEdlMatches;
  const summary = (s: SyncStatus) => `${plural(s.staleAccounts, "conta atrasada", "contas atrasadas")} e ${plural(s.pendingEdlMatches, "partida do EDL pendente", "partidas do EDL pendentes")}`;
  const pausedText = (s: SyncStatus) => s.paused.map((p) => `${ROUTE_NAMES[p.route] ?? p.route} até ${fmtTime(p.until)}`).join("; ");

  const one = async () => {
    stop.current = false;
    setState({ busy: "one", msg: "", ok: true });
    try {
      const { status: s, done } = await api.syncRun();
      setStatus(s);
      setState({ busy: "", msg: s.paused.length ? `Rota em pausa: ${pausedText(s)}` : done ? "Tudo em dia" : `Lote concluído: ${summary(s)}`, ok: !s.paused.length });
    } catch (e) {
      setState({ busy: "", msg: `Erro: ${(e as Error).message}`, ok: false });
    }
  };

  // Cada chamada é uma execução separada do Worker (limite de subrequests por execução); para sozinho se uma rota entrar em pausa ou nada mais andar.
  const all = async () => {
    stop.current = false;
    const total = status ? left(status) : 0;
    let same = 0, prev = "";
    for (let run = 1; ; run++) {
      setState({ busy: "all", msg: `Rodando o lote ${run}…`, ok: true });
      setProgress({ run, total });
      try {
        const { status: s, done } = await api.syncRun();
        setStatus(s);
        const sig = `${s.staleAccounts}/${s.pendingEdlMatches}/${s.scannedEvents}`;
        same = sig === prev ? same + 1 : 0;
        prev = sig;
        const end = done ? "Tudo em dia" : s.paused.length ? `Parou: rota em pausa, ${pausedText(s)}` : stop.current ? `Parado: ${summary(s)}` : same >= STUCK_RUNS ? `Parou sem progresso: ${summary(s)}` : "";
        if (end) return setState({ busy: "", msg: end, ok: done || stop.current });
      } catch (e) {
        return setState({ busy: "", msg: `Erro no lote ${run}: ${(e as Error).message}`, ok: false });
      }
      await wait(RUN_GAP_MS);
      if (stop.current) return setState({ busy: "", msg: "Parado", ok: true });
    }
  };

  const busy = state.busy !== "";
  const pct = progress && status && progress.total ? Math.min(100, Math.round(((progress.total - left(status)) / progress.total) * 100)) : 0;
  const stat = (label: string, value: string) => (
    <div className="rounded-2xl border border-zinc-200/10 bg-zinc-900/60 px-4 py-3">
      <dt className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">{label}</dt>
      <dd className="mt-1 text-base font-extrabold text-zinc-100 sm:text-lg">{value}</dd>
    </div>
  );

  return (
    <div className="noir-glass space-y-6 rounded-3xl p-5 sm:p-7">
      <div>
        <h2 className="text-lg font-extrabold tracking-[0.12em] text-zinc-100 uppercase">Sincronização</h2>
        <p className="mt-1 text-xs text-zinc-400">Roda sozinho toda madrugada (3h–6h de Brasília), em lotes pequenos para respeitar os limites da deadlock-api e do edl.gg. Use os botões para adiantar.</p>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stat("Última execução", status ? (status.lastRunAt ? fmtTs(status.lastRunAt) : "nunca") : "…")}
        {stat("Contas atrasadas", status ? `${status.staleAccounts} de ${status.accounts}` : "…")}
        {stat("Partidas do EDL pendentes", status ? String(status.pendingEdlMatches) : "…")}
        {stat("Eventos do EDL varridos", status ? String(status.scannedEvents) : "…")}
      </dl>

      {status && status.paused.length > 0 && (
        <p className="rounded-2xl border border-amber-300/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-200">
          Rota em pausa por limite de requisições: {pausedText(status)}. Os próximos lotes pulam essa rota até lá.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={`${ghost} min-h-11`} disabled={busy || !status} onClick={one}>{state.busy === "one" ? "Rodando…" : "Rodar um lote"}</button>
        {state.busy === "all"
          ? <button type="button" className={`${danger} min-h-11`} onClick={() => { stop.current = true; setState((s) => ({ ...s, msg: "Parando depois do lote atual…" })); }}>Parar</button>
          : <button type="button" className={`${primary} min-h-11`} disabled={busy || !status} onClick={all}>Atualizar tudo</button>}
      </div>

      {state.busy === "all" && progress && (
        <div className="space-y-1.5">
          <div role="progressbar" aria-label="Progresso da atualização" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="h-2 overflow-hidden rounded-full bg-zinc-800">
            <motion.div className="h-full rounded-full bg-zinc-100" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.25 }} />
          </div>
          <p className="text-xs text-zinc-400">Lote {progress.run}{status ? ` · ${summary(status)}` : ""}</p>
        </div>
      )}

      <p role="status" aria-live="polite" className={`text-sm ${state.busy ? "text-zinc-400" : state.ok ? "text-emerald-300" : "text-red-300"} ${state.msg || state.busy ? "" : "sr-only"}`}>
        {state.busy === "load" ? "Carregando…" : state.msg}
      </p>
    </div>
  );
}

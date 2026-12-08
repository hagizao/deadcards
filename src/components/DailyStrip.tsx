import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { areaStyle } from "../lib/areas";
import { api, useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { LAST_CHANCE_HOURS, cycleDay, fuzzyChance, hoursToMidnight, type DailyMilestone, type DailyStatus } from "../lib/daily";
import { easeOut, primaryBtn } from "../lib/ui";
import { Icon } from "./Icon";
import { PackArt } from "./Pack";
import { StreakFlame } from "./StreakFlame";

const days = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const S = strings({
  pt: {
    title: "Resgate diário",
    dayOf: (n: number, l: number) => `Dia ${n} de ${l}`,
    claim: (n: number) => `Resgatar dia ${n}`,
    claimShort: "Resgatar",
    claiming: "Resgatando…",
    ready: "Resgate o dia de hoje para manter a sequência.",
    readyPack: "Hoje é dia de pack: resgate e ele vai para os seus packs.",
    start: "Entre todo dia e ganhe packs. Faltou um dia, a sequência volta ao dia 1.",
    done: (n: number) => `Feito por hoje. Volte amanhã para o dia ${n}.`,
    cycleDone: "Ciclo completo! Amanhã começa um novo, no dia 1.",
    lastChance: "Ainda dá tempo hoje: o dia vira à meia-noite de Brasília.",
    lost: (n: number) => `Sua sequência de ${n} dias terminou. Hoje começa de novo no dia 1.`,
    best: (n: number) => `Recorde: ${days(n, "dia", "dias")}`,
    streak: (n: number) => days(n, "dia seguido", "dias seguidos"),
    next: (day: number, name: string) => `Dia ${day}: ${name}`,
    when: (n: number) => (n === 0 ? "hoje" : n === 1 ? "amanhã" : `em ${n} dias`),
    gone: "pack indisponível",
    free: "Packs são grátis e nunca serão vendidos.",
    signedOut: "Entre todo dia e ganhe packs de graça.",
    signIn: "Entrar",
    more: "Ver o resgate diário",
    got: (name: string) => `${name} foi para os seus packs. Abra quando quiser.`,
    seePacks: "Ver meus packs",
    failed: "Não deu para resgatar agora.",
    loadFailed: "Não deu para carregar o resgate diário.",
    retry: "Tentar de novo",
    here: "hoje",
    roadNext: "Ver o resto da jornada",
    roadPrev: "Voltar na jornada",
    dayN: (n: number) => `dia ${n}`,
    mile: (d: number, name: string, got: boolean) => `Dia ${d}: ${name}${got ? " (resgatado)" : ""}`,
    peekDay: (d: number) => `Dia ${d} do resgate diário`,
    claimed: "Resgatado",
    eternus: "Carta Eternus",
    special: "Carta especial",
    above: (n: number) => `mais de ${n}%`,
    below: (n: number) => `menos de ${n}%`,
    never: "não vem",
    oddsNote: "Chance aproximada para a carta deste pack.",
    close: "Fechar",
  },
  en: {
    title: "Daily reward",
    dayOf: (n: number, l: number) => `Day ${n} of ${l}`,
    claim: (n: number) => `Claim day ${n}`,
    claimShort: "Claim",
    claiming: "Claiming…",
    ready: "Claim today to keep your streak.",
    readyPack: "Today is a pack day: claim it and it goes to your packs.",
    start: "Sign in every day and earn packs. Miss a day and the streak goes back to day 1.",
    done: (n: number) => `Done for today. Come back tomorrow for day ${n}.`,
    cycleDone: "Cycle complete! A new one starts tomorrow, on day 1.",
    lastChance: "There's still time today: the day turns at midnight Brasília time.",
    lost: (n: number) => `Your ${n}-day streak ended. Today starts again on day 1.`,
    best: (n: number) => `Best: ${days(n, "day", "days")}`,
    streak: (n: number) => days(n, "day in a row", "days in a row"),
    next: (day: number, name: string) => `Day ${day}: ${name}`,
    when: (n: number) => (n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`),
    gone: "pack unavailable",
    free: "Packs are free and will never be sold.",
    signedOut: "Sign in every day and earn free packs.",
    signIn: "Sign in",
    more: "See the daily reward",
    got: (name: string) => `${name} went to your packs. Open it whenever you want.`,
    seePacks: "See my packs",
    failed: "Couldn't claim right now.",
    loadFailed: "Couldn't load the daily reward.",
    retry: "Try again",
    here: "today",
    roadNext: "See the rest of the journey",
    roadPrev: "Go back on the journey",
    dayN: (n: number) => `day ${n}`,
    mile: (d: number, name: string, got: boolean) => `Day ${d}: ${name}${got ? " (claimed)" : ""}`,
    peekDay: (d: number) => `Day ${d} of the daily reward`,
    claimed: "Claimed",
    eternus: "Eternus card",
    special: "Special card",
    above: (n: number) => `over ${n}%`,
    below: (n: number) => `under ${n}%`,
    never: "never",
    oddsNote: "Approximate chance for this pack's card.",
    close: "Close",
  },
  es: {
    title: "Recompensa diaria",
    dayOf: (n: number, l: number) => `Día ${n} de ${l}`,
    claim: (n: number) => `Reclamar día ${n}`,
    claimShort: "Reclamar",
    claiming: "Reclamando…",
    ready: "Reclama hoy para mantener la racha.",
    readyPack: "Hoy toca pack: reclámalo y va a tus packs.",
    start: "Entra cada día y gana packs. Si faltas un día, la racha vuelve al día 1.",
    done: (n: number) => `Listo por hoy. Vuelve mañana para el día ${n}.`,
    cycleDone: "¡Ciclo completo! Mañana empieza uno nuevo, en el día 1.",
    lastChance: "Aún hay tiempo hoy: el día cambia a medianoche de Brasilia.",
    lost: (n: number) => `Tu racha de ${n} días terminó. Hoy empieza de nuevo en el día 1.`,
    best: (n: number) => `Récord: ${days(n, "día", "días")}`,
    streak: (n: number) => days(n, "día seguido", "días seguidos"),
    next: (day: number, name: string) => `Día ${day}: ${name}`,
    when: (n: number) => (n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`),
    gone: "pack no disponible",
    free: "Los packs son gratis y nunca se venderán.",
    signedOut: "Entra cada día y gana packs gratis.",
    signIn: "Entrar",
    more: "Ver la recompensa diaria",
    got: (name: string) => `${name} fue a tus packs. Ábrelo cuando quieras.`,
    seePacks: "Ver mis packs",
    failed: "No se pudo reclamar ahora.",
    loadFailed: "No se pudo cargar la recompensa diaria.",
    retry: "Reintentar",
    here: "hoy",
    roadNext: "Ver el resto del recorrido",
    roadPrev: "Volver en el recorrido",
    dayN: (n: number) => `día ${n}`,
    mile: (d: number, name: string, got: boolean) => `Día ${d}: ${name}${got ? " (reclamado)" : ""}`,
    peekDay: (d: number) => `Día ${d} de la recompensa diaria`,
    claimed: "Reclamado",
    eternus: "Carta Eternus",
    special: "Carta especial",
    above: (n: number) => `más de ${n}%`,
    below: (n: number) => `menos de ${n}%`,
    never: "nunca sale",
    oddsNote: "Probabilidad aproximada para la carta de este pack.",
    close: "Cerrar",
  },
});

/** Carrega o estado do resgate e recarrega quando a pessoa entra ou sai. */
function useDaily() {
  const { me } = useData();
  const [status, setRaw] = useState<DailyStatus | null>(null);
  // últimas horas do dia: medido quando o estado chega, não a cada render
  const [late, setLate] = useState(false);
  const [failed, setFailed] = useState(false);
  const setStatus = useCallback((s: DailyStatus) => { setRaw(s); setLate(hoursToMidnight(Date.now()) <= LAST_CHANCE_HOURS); }, []);
  const load = useCallback(() => api.daily().then((s) => { setStatus(s); setFailed(false); }).catch(() => setFailed(true)), [setStatus]);
  useEffect(() => { void load(); }, [load, me?.id]);
  return { status, setStatus, late, failed, load, signedIn: !!me };
}

/** Dia do ciclo já feito (0 a length), o dia de hoje no ciclo e o próximo marco. */
function progress(s: DailyStatus) {
  const me = s.me;
  const L = s.length;
  let done = 0;
  if (me && me.streak > 0) {
    const c = cycleDay(me.streak, L);
    done = c === L && !me.claimedToday ? 0 : c;
  }
  const from = me?.nextDay ?? 1;
  const next = s.rewards.find((r) => r.day >= from) ?? s.rewards[0];
  const inDays = next ? next.day - from + (me?.claimedToday ? 1 : 0) : 0;
  const today = me && !me.claimedToday ? me.nextDay : 0;
  return { done, next, inDays, today, todayIsPack: !!today && s.rewards.some((r) => r.day === today) };
}

/**
 * Faixa do resgate diário. `compact`: a manchete da Home (uma linha, abre a maleta ali mesmo);
 * sem ele, a versão da aba Resgatar com a trilha de maletas do ciclo, recorde e o aviso de que packs são grátis.
 */
export function DailyStrip({ compact = false, onPack, onMore }: { compact?: boolean; onPack?: (packId: string) => void; onMore?: () => void }) {
  const t = useT(S);
  const reduce = useReducedMotion();
  const { status, setStatus, late, failed, load, signedIn } = useDaily();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  // pack de marco resgatado agora: vai fechado para "Seus packs", e a pessoa abre lá
  const [got, setGot] = useState<string | null>(null);
  // marco aberto grande ao clicar na maleta da trilha
  const [peek, setPeek] = useState<DailyMilestone | null>(null);

  const claim = async () => {
    setBusy(true);
    setError(false);
    setGot(null);
    try {
      const r = await api.claimDaily();
      setStatus(r.status);
      if (r.pack) {
        setGot(r.pack.type.name);
        onPack?.(r.pack.id);
      }
    } catch (e) {
      // já resgatou (outra aba): só atualiza
      if ((e as { code?: string }).code === "claimed") void load();
      else setError(true);
    } finally {
      setBusy(false);
    }
  };

  if (failed && !compact) {
    return (
      <p role="status" className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
        {t.loadFailed}
        <button type="button" onClick={() => void load()} className="min-h-11 cursor-pointer font-bold text-dl-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dl-text sm:min-h-0">{t.retry}</button>
      </p>
    );
  }
  if (!status || !status.length) return null;

  const me = status.me;
  const { done, next, inDays, today, todayIsPack } = progress(status);
  const cycleComplete = !!me?.claimedToday && done === status.length;
  const lastChance = !!me && !me.claimedToday && me.streak > 0 && late;
  const line = !me ? t.start
    : me.claimedToday ? (cycleComplete ? t.cycleDone : t.done(me.nextDay))
    : me.lost ? t.lost(me.lost)
    : todayIsPack ? t.readyPack : t.ready;

  const button = me && !me.claimedToday && (
    <button type="button" onClick={claim} disabled={busy} className={`${primaryBtn} shrink-0`}>
      {/* os dois textos ocupam o mesmo lugar: o botão não muda de tamanho ao resgatar */}
      <span className="grid">
        <span className={`col-start-1 row-start-1 ${busy ? "invisible" : ""}`}>{compact ? t.claimShort : t.claim(today)}</span>
        <span className={`col-start-1 row-start-1 ${busy ? "" : "invisible"}`} aria-hidden={!busy}>{t.claiming}</span>
      </span>
    </button>
  );
  const check = me?.claimedToday && (
    <motion.span key="ok" initial={reduce ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.22, ease: easeOut }}
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300 sm:size-9">
      <Icon name="check" className="size-5" />
    </motion.span>
  );
  const notes = (
    <>
      {lastChance && <p className="text-xs text-zinc-300">{t.lastChance}</p>}
      {error && (
        <p role="alert" className="flex flex-wrap items-center gap-3 text-xs text-red-300">
          {t.failed}
          <button type="button" onClick={claim} className="min-h-11 cursor-pointer font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 sm:min-h-0">{t.retry}</button>
        </p>
      )}
      {got && (
        <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-emerald-300">
          {t.got(got)}
          {compact && onMore && (
            <button type="button" onClick={onMore} className="min-h-11 cursor-pointer text-xs font-extrabold tracking-widest text-dl-text uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dl-text active:opacity-80 sm:min-h-0">{t.seePacks}</button>
          )}
        </p>
      )}
    </>
  );
  if (compact) {
    if (!signedIn) {
      return (
        <section aria-label={t.title} className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-2 text-sm font-bold text-zinc-200"><Icon name="flame" className="size-4 text-area" />{t.signedOut}</span>
          <a href="/login" className="min-h-11 content-center text-xs font-extrabold tracking-widest text-dl-text uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dl-text sm:min-h-0">{t.signIn}</a>
        </section>
      );
    }
    return (
      <section aria-label={t.title} className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {next?.pack && <PackArt name={next.pack.name} art={next.pack.art} finish={next.pack.finish} size="xs" />}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-extrabold tracking-widest text-area uppercase">
              {t.title}
              {me && me.streak > 0 && <span className="flex items-center gap-1 text-zinc-300">{me.streak >= 3 ? <StreakFlame days={me.streak} /> : <Icon name="flame" className="size-3.5" />}{t.streak(me.streak)}</span>}
            </span>
            <span className="text-sm text-pretty text-zinc-200">{line}</span>
            {next && !todayIsPack && <NextLine m={next} inDays={inDays} />}
          </div>
          <div className="flex items-center gap-3">
            {button}
            {check}
            {onMore && (
              <button type="button" onClick={onMore} aria-label={t.more} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100/5 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/10 sm:size-9">
                <Icon name="chevron-right" className="size-5" />
              </button>
            )}
          </div>
        </div>
        {notes}
      </section>
    );
  }

  return (
    <section aria-labelledby="daily-title" className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="daily-title" className="text-lg font-extrabold tracking-[0.2em] text-area uppercase title-depth">{t.title}</h2>
          <span className="text-xs font-bold tracking-widest text-zinc-300 uppercase tabular-nums">{t.dayOf(Math.max(done, today || 0) || 1, status.length)}</span>
        </div>
        <Road length={status.length} done={done} marker={today || (me?.claimedToday ? done : 0)} live={todayIsPack} rewards={status.rewards} onOpen={setPeek} />
        <p className="text-lg text-pretty text-zinc-200">{line}</p>
        {next && !todayIsPack && <NextLine m={next} inDays={inDays} />}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {button}
          {check}
          {me && me.best > 0 && <span className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-zinc-400 uppercase"><Icon name="trophy" className="size-4" />{t.best(me.best)}</span>}
        </div>
        {notes}
        <p className="text-xs text-zinc-500">{t.free}</p>
      {createPortal(
        <AnimatePresence>
          {peek?.pack && (
            <PackPeek key={peek.day} m={peek} when={peek.day <= done ? t.claimed : t.when(peek.day - (me?.nextDay ?? 1) + (me?.claimedToday ? 1 : 0))} onClose={() => setPeek(null)} />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}

function NextLine({ m, inDays }: { m: DailyMilestone; inDays: number }) {
  const t = useT(S);
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
      <Icon name="ticket" className="size-3.5 text-zinc-500" />
      {t.next(m.day, m.pack?.name ?? t.gone)}
      <span className="font-bold text-zinc-300">· {t.when(inDays)}</span>
    </span>
  );
}

const CASE_MAX = 124; // maleta da trilha no máximo (30% maior que a de 96 px)
const CASE_MIN = 96; // no celular a maleta pode encolher até aqui; abaixo disso a trilha rola de lado
const HALO = 28; // folga das pontas para o brilho das últimas maletas não ser cortado pela borda da rolagem
const ROOM = 30; // folga acima das maletas: brilho, flutuar e o destaque do hover

/**
 * Trilha de maletas: um ponto por dia do ciclo e a maleta de verdade em cada dia de pack.
 * A maleta cresce até CASE_MAX se couber na largura sem encostar na vizinha; se nem CASE_MIN couber
 * (celular), a trilha rola de lado (arrastando no mouse, deslizando no toque, sem barra) e abre centrada em `marker` (hoje).
 */
function Road({ length, done, marker, live, rewards, onOpen }: { length: number; done: number; marker: number; live: boolean; rewards: DailyMilestone[]; onOpen: (m: DailyMilestone) => void }) {
  const t = useT(S);
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // menor distância entre dois marcos: as maletas desses dois dias são as que podem se encostar
  const gap = Math.max(1, rewards.reduce((g, r, i) => (i ? Math.min(g, r.day - rewards[i - 1].day) : g), length));
  const n = Math.max(1, length - 1);
  // maior maleta c com gap * passo - 8 >= c, sendo passo = (largura - c - 2 * HALO) / n
  const fit = (gap * (width - 2 * HALO) - 8 * n) / (gap + n);
  // do sm em diante a maleta fica sempre no tamanho cheio: se não couber, a trilha rola e a seta aparece
  const caseW = Math.round(Math.min(CASE_MAX, Math.max(width >= 640 ? CASE_MAX : CASE_MIN, fit)));
  const caseH = Math.round((caseW * 2) / 3);
  const pad = caseW / 2 + HALO;
  const step = length > 1 ? Math.max((caseW + 8) / gap, (width - 2 * pad) / n) : 0;
  const x = (d: number) => pad + (d - 1) * step;
  const full = 2 * pad + (length - 1) * step;
  const lineY = ROOM + caseH + 16;
  const scrolls = full > width + 1;
  useLayoutEffect(() => {
    const el = wrap.current;
    if (el && marker && el.scrollWidth > el.clientWidth) el.scrollLeft = pad + (marker - 1) * step - el.clientWidth / 2;
  }, [marker, step, pad]);

  // setas: aparecem quando há trilha escondida daquele lado
  const [edges, setEdges] = useState({ start: true, end: true });
  const measure = useCallback(() => {
    const el = wrap.current;
    if (el) setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useLayoutEffect(measure, [measure, full, width, marker]);
  // a borda do lado com trilha escondida some aos poucos, sinal de que continua
  const fade = `linear-gradient(to right, ${edges.start ? "black" : "transparent"}, black 56px, black calc(100% - 56px), ${edges.end ? "black" : "transparent"})`;

  // arrastar com o mouse rola a trilha; um arrasto não conta como clique na maleta
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && scrolls && wrap.current) drag.current = { x: e.clientX, left: wrap.current.scrollLeft, moved: false };
  };
  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || !wrap.current) return;
    if (Math.abs(e.clientX - d.x) > 4) d.moved = true;
    wrap.current.scrollLeft = d.left - (e.clientX - d.x);
  };
  const onUp = () => {
    dragged.current = !!drag.current?.moved;
    drag.current = null;
  };

  return (
    <div className="relative">
    <div ref={wrap} onScroll={measure} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerLeave={onUp}
      onClickCapture={(e) => { if (dragged.current) { e.stopPropagation(); dragged.current = false; } }}
      className={`scrollbar-none overflow-x-auto overscroll-x-contain select-none [&::-webkit-scrollbar]:hidden ${scrolls ? "cursor-grab active:cursor-grabbing" : ""}`}
      style={scrolls ? { maskImage: fade, WebkitMaskImage: fade } : undefined}>
      <div className="relative" style={{ width: full, height: lineY + 42 }}>
        <div aria-hidden="true">
          <div className="absolute inset-x-0 h-1 rounded-full bg-zinc-800" style={{ top: lineY }} />
          {done > 0 && <div className="absolute left-0 h-1 rounded-full bg-area transition-[width] duration-300 motion-reduce:transition-none" style={{ top: lineY, width: x(done) }} />}
          {/* dia de pack: bolinha maior com anel, ligada à maleta; hoje: anel na cor da área */}
          {Array.from({ length }, (_, i) => i + 1).map((d) => {
            const mile = rewards.some((r) => r.day === d);
            const cls = d === marker ? "size-5 bg-dl-black ring-3 ring-area"
              : mile ? (d <= done ? "size-4 bg-area ring-2 ring-area/40" : "size-4 bg-zinc-900 ring-2 ring-zinc-400")
              : (d <= done ? "size-2.5 bg-area" : "size-2.5 bg-zinc-700");
            return <span key={d} className={`absolute -translate-1/2 rounded-full ${cls}`} style={{ left: x(d), top: lineY + 2 }} />;
          })}
          {/* o dia de cada marco numa etiqueta; a de um marco colado no "hoje" sai para as duas não se encostarem */}
          {rewards.map((r) => (!marker || Math.abs(r.day - marker) * step >= 64) && (
            <span key={r.day} className={`absolute flex -translate-x-1/2 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold tracking-wider whitespace-nowrap uppercase tabular-nums ${r.day <= done ? "bg-area/15 text-area" : "bg-zinc-800/90 text-zinc-100"}`} style={{ left: x(r.day), top: lineY + 16 }}>
              {r.day <= done && <Icon name="check" className="size-3.5" />}{t.dayN(r.day)}
            </span>
          ))}
          {marker > 0 && <span className="absolute -translate-x-1/2 rounded-full bg-area px-2.5 py-1 text-xs font-extrabold tracking-wider whitespace-nowrap text-dl-black uppercase tabular-nums" style={{ left: x(marker), top: lineY + 16 }}>{t.here}</span>}
        </div>
        {/* maletas: passar o mouse destaca, clicar abre grande com as chances */}
        {rewards.map((r, i) => {
          // as duas últimas são os prêmios grandes do ciclo: brilham e chacoalham; as outras só flutuam de leve
          const big = i >= rewards.length - 2;
          const waiting = r.day > done;
          return (
            <button key={r.day} type="button" disabled={!r.pack} onClick={() => onOpen(r)} aria-label={t.mile(r.day, r.pack?.name ?? t.gone, r.day <= done)}
              className={`absolute flex -translate-x-1/2 cursor-pointer items-start rounded-md transition-[translate,scale,opacity] duration-200 hover:z-10 hover:-translate-y-1 hover:scale-108 hover:opacity-100 focus-visible:z-10 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:scale-100 disabled:cursor-default motion-reduce:transition-none ${r.day <= done ? "opacity-45" : ""}`}
              style={{ left: x(r.day), top: ROOM, width: caseW, height: caseH }}>
              {r.pack && (
                <span className={`relative block w-full ${waiting ? "road-bob" : ""}`} style={{ animationDelay: `${-i * 0.7}s` }}>
                  {waiting && big && <span aria-hidden="true" className="absolute -inset-4 road-halo rounded-full" style={{ animationDelay: `${-i * 0.7}s` }} />}
                  <PackArt name={r.pack.name} art={r.pack.art} finish={r.pack.finish} size="road" alive={waiting && (big || (live && r.day === marker))} delay={i * 1.3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
    {scrolls && !edges.start && <RoadArrow dir={-1} scroller={wrap} top={ROOM + caseH / 2} />}
    {scrolls && !edges.end && <RoadArrow dir={1} scroller={wrap} top={ROOM + caseH / 2} />}
    </div>
  );
}

/** Seta da trilha: tocar avança uma tela; segurar corre a trilha até soltar. */
function RoadArrow({ dir, scroller, top }: { dir: 1 | -1; scroller: RefObject<HTMLDivElement | null>; top: number }) {
  const t = useT(S);
  const reduce = useReducedMotion();
  const hold = useRef<{ raf: number; t: number } | null>(null);
  const page = () => scroller.current?.scrollBy({ left: dir * scroller.current.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  const press = (e: PointerEvent) => {
    e.preventDefault();
    const t0 = performance.now();
    const tick = () => {
      if (!hold.current || !scroller.current) return;
      if (performance.now() - t0 > 250) scroller.current.scrollLeft += dir * 12;
      hold.current.raf = requestAnimationFrame(tick);
    };
    hold.current = { raf: requestAnimationFrame(tick), t: t0 };
  };
  const release = () => {
    const h = hold.current;
    if (!h) return;
    cancelAnimationFrame(h.raf);
    hold.current = null;
    if (performance.now() - h.t <= 250) page();
  };
  return (
    <button type="button" aria-label={dir > 0 ? t.roadNext : t.roadPrev}
      onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
      // teclado (Enter/Espaço) chega como clique sem ponteiro
      onClick={(e) => { if (e.detail === 0) page(); }} onContextMenu={(e) => e.preventDefault()}
      className={`absolute z-20 flex size-11 -translate-y-1/2 cursor-pointer touch-none items-center justify-center rounded-full bg-zinc-900/85 text-zinc-100 shadow-[0_6px_18px_rgb(0_0_0/0.5)] ring-1 ring-zinc-100/10 backdrop-blur-sm transition hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:scale-95 ${dir > 0 ? "right-0" : "left-0"}`}
      style={{ top }}>
      <Icon name={dir > 0 ? "chevron-right" : "chevron-left"} className="size-6" />
    </button>
  );
}

/** Maleta de um marco aberta grande, com a chance de Eternus e de carta especial em faixas (sem número exato). */
function PackPeek({ m, when, onClose }: { m: DailyMilestone; when: string; onClose: () => void }) {
  const t = useT(S);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); back?.focus(); };
  }, [onClose]);
  if (!m.pack) return null;
  const chance = (p: number | undefined) => {
    if (p === undefined) return null;
    const f = fuzzyChance(p);
    return f.n === 0 ? t.never : f.more ? t.above(f.n) : t.below(f.n);
  };
  const rows = [
    { label: t.eternus, value: chance(m.odds?.eternus), high: (m.odds?.eternus ?? 0) >= 10 },
    { label: t.special, value: chance(m.odds?.special), high: (m.odds?.special ?? 0) >= 10 },
  ].filter((r) => r.value);
  return (
    <motion.div role="dialog" aria-modal="true" aria-labelledby="peek-title" className="fixed inset-0 z-50 flex items-center justify-center p-4" style={areaStyle("redeem")}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
      {/* o painel sai da página (portal): a cor da área vem do style acima, não do <main> */}
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-black/75 backdrop-blur-md" />
      <motion.div className="noir-glass-strong relative flex w-full max-w-md flex-col items-center gap-6 rounded-3xl p-6 sm:p-8"
        initial={reduce ? false : { opacity: 0, scale: 0.94, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25, ease: easeOut }}>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={t.close}
          className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-full bg-zinc-800/60 text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-700 sm:size-9">
          <Icon name="x" />
        </button>
        <PackArt name={m.pack.name} art={m.pack.art} finish={m.pack.finish} size="lg" alive />
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex flex-wrap items-center justify-center gap-x-2 text-xs font-bold tracking-widest text-zinc-400 uppercase">
            {t.peekDay(m.day)}<span className="text-area">· {when}</span>
          </span>
          <h2 id="peek-title" className="font-display text-2xl font-black tracking-[0.08em] text-balance text-dl-text uppercase">{m.pack.name}</h2>
        </div>
        {rows.length > 0 && (
          <div className="flex w-full flex-col gap-2">
            <dl className="flex flex-col gap-1 rounded-2xl bg-black/30 p-2">
              {rows.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-4 rounded-xl px-3 py-2">
                  <dt className="text-sm text-zinc-300">{r.label}</dt>
                  <dd className={`text-sm font-extrabold tracking-wider uppercase tabular-nums ${r.high ? "text-area" : "text-zinc-100"}`}>{r.value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-center text-xs text-zinc-500">{t.oddsNote}</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

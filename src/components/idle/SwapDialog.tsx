import { useEffect, useMemo, useState } from "react";
import { getPlayerOvr, useLabel } from "../../lib/cards";
import { strings, useT } from "../../lib/i18n";
import { heroPower, type HeroBuild } from "../../lib/idle/engine";
import { GAUGES } from "../../lib/idle/keywords";
import { Term } from "./Effect";
import type { HeroInfo } from "../../lib/idle/game";
import { drawBeam, drawCase, drawLeather } from "../../lib/idle/furnitureArt";
import { levelColor, levelOf } from "../../lib/idle/level";
import { short } from "../../lib/idle/render";
import { buildOf, trainedOf, startPlace, type Save } from "../../lib/idle/save";
import { CAUSES, choices, powerGap, type Cause, type Choice } from "../../lib/idle/swap";
import { peopleIn } from "../../lib/idle/loan";
import { IDLE } from "../../lib/idle/text";
import type { Player } from "../../lib/types";
import { ScaledCard } from "../CardPicker";
import { PixelButton, pixelBtn } from "./pixel";
import { Texture } from "./Texture";
import { LevelBar, LevelLeft } from "./TreeDialog";
import type { SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

const S = strings({
  pt: {
    why: "De onde vem a diferença", same: "O poder não muda.", kept: "O equipamento é da vaga e vale para as duas.",
    causes: { level: "Nível", tree: "Habilidades", stats: "Atributos", role: "Função" },
    title: "Trocar carta", out: "Sai", in: "Entra", pick: "Escolha uma carta", list: "Sua coleção", search: "Buscar nome ou herói", role: "Função", sort: "Ordem", byLevel: "Nível", byOvr: "OVR",
    confirm: (n: string) => `Colocar ${n} no time`, move: (n: string) => `Trocar de lugar com ${n}`, inTeam: "No time", taken: "Jogador já no time", lent: "Emprestada", keep: "O equipamento fica na vaga. O nível vai com a carta. Cada jogador entra com uma carta só.",
    leaves: (n: string) => `${n} não está na sua coleção. Se sair do time, só volta quando você resgatar essa carta.`, loading: "Abrindo sua coleção...", failed: "Nenhuma carta com esse filtro.",
    empty: "Sua coleção ainda não tem três jogadores. Até lá, cartas emprestadas completam o time.", redeem: "Resgatar cartas", guest: "Entre na sua conta para jogar com as cartas da sua coleção.", login: "Entrar", more: (n: number) => `Mostrar mais ${n}`,
  },
  en: {
    why: "Where the difference comes from", same: "Power stays the same.", kept: "The gear belongs to the slot and counts for both.",
    causes: { level: "Level", tree: "Skills", stats: "Attributes", role: "Role" },
    title: "Change card", out: "Leaves", in: "Joins", pick: "Pick a card", list: "Your collection", search: "Search name or hero", role: "Role", sort: "Order", byLevel: "Level", byOvr: "OVR",
    confirm: (n: string) => `Put ${n} in the team`, move: (n: string) => `Swap places with ${n}`, inTeam: "In the team", taken: "Player already in", lent: "On loan", keep: "The gear stays in the slot. The level goes with the card. Each player joins with one card only.",
    leaves: (n: string) => `${n} is not in your collection. If it leaves the team, it only comes back once you redeem that card.`, loading: "Opening your collection...", failed: "No card matches this filter.",
    empty: "Your collection doesn't have three players yet. Until then, cards on loan complete the team.", redeem: "Redeem cards", guest: "Sign in to play with the cards in your collection.", login: "Sign in", more: (n: number) => `Show ${n} more`,
  },
  es: {
    why: "De dónde viene la diferencia", same: "El poder no cambia.", kept: "El equipamiento es del puesto y vale para las dos.",
    causes: { level: "Nivel", tree: "Habilidades", stats: "Atributos", role: "Función" },
    title: "Cambiar carta", out: "Sale", in: "Entra", pick: "Elige una carta", list: "Tu colección", search: "Buscar nombre o héroe", role: "Función", sort: "Orden", byLevel: "Nivel", byOvr: "OVR",
    confirm: (n: string) => `Poner a ${n} en el equipo`, move: (n: string) => `Cambiar de lugar con ${n}`, inTeam: "En el equipo", taken: "Jugador ya en el equipo", lent: "Prestada", keep: "El equipamiento se queda en el puesto. El nivel va con la carta. Cada jugador entra con una sola carta.",
    leaves: (n: string) => `${n} no está en tu colección. Si sale del equipo, solo vuelve cuando canjees esa carta.`, loading: "Abriendo tu colección...", failed: "Ninguna carta con este filtro.",
    empty: "Tu colección todavía no tiene tres jugadores. Hasta entonces, cartas prestadas completan el equipo.", redeem: "Canjear cartas", guest: "Inicia sesión para jugar con las cartas de tu colección.", login: "Entrar", more: (n: number) => `Mostrar ${n} más`,
  },
});

const beam = (g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawBeam(g, box.w, box.h, time, calm);
const leather = (g: CanvasRenderingContext2D, box: SceneBox) => drawLeather(g, box.w, box.h);
const velvet = (g: CanvasRenderingContext2D, box: SceneBox) => drawCase(g, box.w, box.h);
const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Cartas por vez: cada uma é desenhada inteira, com arte e moldura. */
const PAGE = 24;
/** Todas as funções, da frente para trás. */
const ROLES = ["Frontline", "Flex", "OffCarry", "Carry", "Suporte"];

type Props = { seat: number; info: HeroInfo; leaver?: Player; players: Player[]; /** Cartas da conta; null para visitante ou enquanto chegam. */ owned: ReadonlySet<string> | null; guest: boolean; team: string[]; save: Save; onPick: (id: string) => void; onClose: () => void };

/** O estojo de cartas, em tela cheia: a coleção com o nível embaixo de cada carta e, do lado, quem sai e quem entra. Nada muda até confirmar. */
export function SwapDialog({ seat, info, leaver, players, owned, guest, team, save, onPick, onClose }: Props) {
  const t = useT(IDLE), s = useT(S), role = useLabel();
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox();
  useEffect(() => { el?.showModal(); }, [el]);
  const [picked, setPicked] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState("");
  const [byOvr, setByOvr] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const loading = !owned && !guest;
  const all = useMemo(() => choices(players, owned, team, seat, save), [players, owned, team, seat, save]);
  const q = normalize(query.trim());
  const found = all.filter((c) => (!position || c.card.position === position) && (!q || normalize(`${c.card.name} ${c.card.hero}`).includes(q)));
  const list = byOvr ? [...found].sort((a, b) => Number(!!a.taken) - Number(!!b.taken) || getPlayerOvr(b.card) - getPlayerOvr(a.card)) : found;
  const entry = all.find((c) => c.card.id === picked), entering = entry?.card;
  const few = !!owned && peopleIn(players, owned) < 3;
  const strays = !!leaver && !guest && !!owned && !owned.has(leaver.id) && entry && entry.seat === undefined;
  // o poder já com o equipamento desta vaga, que é como a carta vai lutar
  const power = (card: HeroInfo) => short(heroPower(buildOf(save, card, seat)));
  const { xp } = trainedOf(save, info.id);
  const filter = (set: () => void) => () => { set(); setLimit(PAGE); };

  return (
    <dialog ref={setEl} onClose={onClose} aria-label={t.pickCard(info.name)} data-loose={box && ""} style={box} className={`m-0 hidden size-full max-h-none max-w-none flex-col bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex ${box ? "pixel-panel overflow-hidden" : ""}`}>
      <header className="relative isolate z-10 flex items-center justify-between gap-4 px-3 pt-3 pb-7 sm:px-4">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel">{s.title}</h2>
        <PixelButton onClick={() => el?.close()}>{t.close}</PixelButton>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row-reverse">
        <div className="relative isolate flex min-h-0 flex-1 flex-col">
          <Texture still draw={velvet} />
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-6 sm:gap-5 sm:p-9">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <h3 className="font-pixel-display text-pixel-title text-shadow-pixel max-sm:sr-only">{s.list}</h3>
              <input type="search" aria-label={s.search} placeholder={s.search} value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
                className="h-11 min-w-0 flex-1 basis-52 px-3 text-dl-text pixel-slot placeholder:text-px-dim focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 sm:max-w-80" />
              {/* no celular os filtros correm numa linha só, para sobrar tela para as cartas */}
              <div className="flex max-w-full gap-x-6 gap-y-3 max-sm:overflow-x-auto max-sm:p-1 sm:flex-wrap">
              <div role="group" aria-label={s.role} className="flex gap-3 sm:flex-wrap">
                {ROLES.map((p) => <PixelButton key={p} pressed={position === p} disabled={!all.some((c) => c.card.position === p)} onClick={filter(() => setPosition(position === p ? "" : p))}>{role(p)}</PixelButton>)}
              </div>
              <div role="group" aria-label={s.sort} className="flex gap-3">
                <PixelButton pressed={!byOvr} onClick={filter(() => setByOvr(false))}>{s.byLevel}</PixelButton>
                <PixelButton pressed={byOvr} onClick={filter(() => setByOvr(true))}>{s.byOvr}</PixelButton>
              </div>
              </div>
            </div>

            {(guest || few) && (
              <p className="flex flex-wrap items-center gap-x-5 gap-y-3 text-pretty">
                <span className="max-w-xl">{guest ? s.guest : s.empty}</span>
                <a href={guest ? "/login" : "/redeem"} className={`${pixelBtn} pixel-btn-gold text-px-ink`}>{guest ? s.login : s.redeem}</a>
              </p>
            )}
            {loading ? <p role="status">{s.loading}</p> : !list.length && all.length > 0 && <p role="status">{s.failed}</p>}

            {!loading && (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-5 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] sm:gap-x-6">
                {list.slice(0, limit).map((c) => <Slot key={c.card.id} choice={c} on={c.card.id === picked} note={c.seat !== undefined ? s.inTeam : c.taken ? s.taken : c.own ? undefined : s.lent} onPick={() => setPicked(c.card.id === picked ? null : c.card.id)} />)}
              </ul>
            )}
            {!loading && list.length > limit && <PixelButton className="self-center px-5" onClick={() => setLimit((l) => l + PAGE)}>{s.more(Math.min(PAGE, list.length - limit))}</PixelButton>}
          </div>
        </div>

        <aside className="relative isolate shrink-0 lg:flex lg:w-md lg:flex-col">
          <Texture still draw={leather} />
          <div className="flex flex-col gap-3 px-9 py-6 lg:min-h-0 lg:flex-1 lg:justify-center lg:gap-5">
            <div className="flex flex-col gap-3 lg:min-h-0 lg:justify-center-safe lg:gap-5 lg:overflow-y-auto">
            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 lg:gap-4" aria-live="polite">
              <Side place={startPlace(save)} title={s.out} card={leaver} name={info.name} xp={leaver && xp} power={power(info)} small={!!entering} />
              <svg viewBox="0 0 9 9" aria-hidden className="size-7 fill-px-gold" shapeRendering="crispEdges"><path d="M4 0h1v1h1v1h1v1h1v1h1v1H8v1H7v1H6v1H5v1H4V6H0V3h4z" /></svg>
              <Side place={startPlace(save)} title={s.in} card={entering} name={entering?.name} xp={entry?.xp} power={entering && power(entering)} small={!!entering} empty={s.pick} />
            </div>
            {entering && <Why from={buildOf(save, info, seat)} to={buildOf(save, entering, seat)} ovr={[leaver && getPlayerOvr(leaver), getPlayerOvr(entering)]} />}
            <p className={`text-pretty ${strays ? "text-px-gold" : "text-px-dim max-lg:sr-only"} ${entering && !strays ? "sr-only" : ""}`}>{strays ? s.leaves(leaver.name) : s.keep}</p>
            </div>
            <PixelButton gold className="w-full shrink-0" disabled={!entering} onClick={() => { if (!entering) return; el?.close(); onPick(entering.id); }}>{!entering ? s.pick : entry.seat !== undefined ? s.move(entering.name) : s.confirm(entering.name)}</PixelButton>
          </div>
        </aside>
      </div>
    </dialog>
  );
}

/** Uma carta no estojo, com a plaquinha do nível embaixo. O botão cobre as duas. */
function Slot({ choice: { card, xp, level, taken }, on, note, onPick }: { choice: Choice; on: boolean; note?: string; onPick: () => void }) {
  const t = useT(IDLE);
  return (
    <li className={`relative flex min-w-0 flex-col gap-3 transition-transform duration-150 motion-reduce:transition-none ${on ? "-translate-y-1" : ""}`}>
      <div className={taken ? "opacity-40" : ""}><ScaledCard player={card} /></div>
      {note && <span className="absolute top-3 right-0 max-w-full bg-px-ink px-2 text-px-gold">{note}</span>}
      <div className={`flex flex-col gap-1.5 px-2.5 pt-1 pb-2.5 pixel-slot ${on ? "bg-px-face" : ""}`} style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
        <p style={{ color: levelColor(level) }}>{t.level.name(level)}</p>
        <LevelBar xp={xp} />
      </div>
      <button type="button" disabled={taken} aria-pressed={on} aria-label={[card.name, card.hero, `OVR ${getPlayerOvr(card)}`, t.level.name(level), note].filter(Boolean).join(", ")} onClick={onPick}
        className={`absolute -inset-1.5 z-10 cursor-pointer transition-colors focus-visible:outline-4 focus-visible:outline-zinc-100 enabled:hover:bg-px-gold/10 enabled:active:bg-px-gold/20 disabled:cursor-not-allowed ${on ? "ring-4 ring-px-gold" : ""}`} />
    </li>
  );
}

/** Um lado da troca. No celular fica só o texto, para a coleção ter espaço. */
function Side({ title, card, name, xp, place = 0, power, empty, small }: { /** Local em que a próxima run começa: dele sai o tempo que falta. */ place?: number; /** Carta menor, para a explicação caber embaixo. */ small?: boolean; title: string; card?: Player; name?: string; xp?: number; power?: string; empty?: string }) {
  const t = useT(IDLE), gauge = useT(GAUGES), level = levelOf(xp ?? 0);
  return (
    <div className="flex min-w-0 flex-col gap-1 self-stretch lg:gap-2">
      <h3 className="text-px-dim">{title}</h3>
      <div className={`max-lg:hidden ${small ? "w-24" : ""}`}>{card ? <ScaledCard player={card} /> : <div className="flex aspect-295/430 w-full items-center justify-center p-3 text-center text-pretty text-px-dim pixel-slot">{empty ?? "?"}</div>}</div>
      <p className="truncate" title={name}>{name ?? <span className="text-px-dim lg:hidden">{empty}</span>}</p>
      {xp !== undefined ? <>
        <p style={{ color: levelColor(level) }}>{t.level.name(level)}</p>
        <LevelBar xp={xp} />
        {!small && <span className="max-lg:hidden"><LevelLeft xp={xp} place={place} /></span>}
      </> : <p aria-hidden className="lg:h-20" />}
      {power && <p className="text-px-dim"><Term word={gauge.hero}>{t.power}</Term> <span className="text-px-gold">{power}</span></p>}
    </div>
  );
}

/** Por que o poder sobe ou desce: a diferença repartida em nível, habilidades, atributos e função. */
function Why({ from, to, ovr }: { from: HeroBuild; to: HeroBuild; ovr: [number | undefined, number] }) {
  const s = useT(S), role = useLabel(), gap = powerGap(from, to), total = gap.to - gap.from, most = Math.max(1, ...CAUSES.map((c) => Math.abs(gap.by[c])));
  const sign = (n: number) => (n ? `${n > 0 ? "+" : "−"}${short(Math.abs(n))}` : "0"), tone = (n: number) => (n > 0 ? "text-emerald-400" : n < 0 ? "text-px-apple-light" : "text-px-dim");
  const was: Record<Cause, [string | number, string | number]> = { level: [from.level ?? 1, to.level ?? 1], tree: [from.tree?.length ?? 0, to.tree?.length ?? 0], stats: [ovr[0] === undefined ? "?" : `OVR ${ovr[0]}`, ovr[0] === ovr[1] ? `OVR ${ovr[1]}` : ovr[1]], role: [role(from.position), role(to.position)] };
  const changed = CAUSES.filter((c) => gap.by[c]).sort((a, b) => Math.abs(gap.by[b]) - Math.abs(gap.by[a]));
  return (
    // no celular começa fechada, para as cartas terem espaço
    <details open={matchMedia("(min-width: 64rem)").matches} className="shrink-0 bg-px-ink/80 px-4 py-2">
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-x-3 focus-visible:outline-4 focus-visible:outline-zinc-100"><span className="min-w-0 text-px-gold">{s.why}</span><span className={`shrink-0 ${tone(total)}`}>{sign(total)}</span></summary>
      <div className="flex flex-col gap-2 pb-1">
      {changed.length ? (
        <dl className="flex flex-col gap-1.5">
          {changed.map((c) => { const v = gap.by[c], [a, b] = was[c]; return (
            <div key={c} className="flex flex-col gap-0.5">
              <div className="flex items-baseline justify-between gap-3"><dt className="min-w-0">{s.causes[c]} <span className="text-px-dim">{a === b ? a : <>{a} <span aria-hidden>→</span> {b}</>}</span></dt><dd className={`shrink-0 ${tone(v)}`}>{sign(v)}</dd></div>
              <span aria-hidden className="block h-1.5 bg-px-well"><span className={`block h-full origin-left ${v < 0 ? "bg-px-apple-light" : "bg-emerald-400"}`} style={{ transform: `scaleX(${Math.abs(v) / most})` }} /></span>
            </div>
          ); })}
        </dl>
      ) : <p>{s.same}</p>}
      <p className="text-pretty text-px-dim">{s.kept}</p>
      </div>
    </details>
  );
}

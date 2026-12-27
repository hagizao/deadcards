import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { HeroFace, Picker } from "../components/CardPicker";
import { HoldButton } from "../components/HoldButton";
import { RoleIcon } from "../components/RoleIcon";
import { STAT_KEYS } from "../lib/cardKinds";
import { getPlayerOvr, isMainCard, isRetired, useLabel } from "../lib/cards";
import { useData } from "../lib/data";
import { useLocale, useT } from "../lib/i18n";
import { FAVOR, FORMATIONS, SEATS as SPOTS, heroPower, orderOf, type FormationKey } from "../lib/idle/engine";
import { Game, type HeroInfo, type View } from "../lib/idle/game";
import { SLOTS, activeSet, itemBonus, itemPower, relicOf, scrapValue, setOf, slotOf, upgradeCost, type Bonus, type Item, type Slot } from "../lib/idle/items";
import { createRenderer, short, type HeroSkin } from "../lib/idle/render";
import { BAG_MAX, equip, equipBest, loadSave, relicTaken, scrap, unequip, upgrade } from "../lib/idle/save";
import { itemIcon, shade } from "../lib/idle/sprites";
import { IDLE } from "../lib/idle/text";
import { RARITY_TIERS } from "../lib/rarity";
import type { RarityKey } from "../lib/rarityBands";
import { STAT_NAMES } from "../lib/statNames";
import type { Player, Stats } from "../lib/types";
import { pageTitle, primaryBtn } from "../lib/ui";

/**
 * Protótipo do jogo idle (/idle, sem link no site): três cartas viram bonecos em pixel e lutam sozinhas contra ondas sem fim.
 * O progresso fica só neste navegador. Regras em lib/idle.
 */

const SEATS = ["Frontline", "Carry", "Suporte"];
const SKINS = ["#f0c39a", "#d99a6c", "#a86b45", "#7a4a32", "#f3d3b8", "#9fb8c9"];
const HAIRS = ["#2a1c1a", "#5a3420", "#a8662f", "#d9b25a", "#8c2f2a", "#e8e2da", "#3d4a78"];
const rarityOf = (k: RarityKey) => RARITY_TIERS.find((r) => r.key === k)!;
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const smallBtn = "inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-zinc-100/10 px-3 text-sm font-bold text-zinc-100 transition-colors hover:bg-zinc-100/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/25 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-9";

/** Time de saída: a melhor carta especial numa vaga (para ver o efeito dela) e o maior OVR nas outras. */
function firstTeam(players: Player[]): string[] {
  const pool = players.filter((p) => !p.inactive && !isRetired(p)).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a));
  const star = pool.find((p) => p.special && SEATS.includes(p.position));
  const used = new Set<string>(star ? [star.variantOf || star.id] : []);
  return SEATS.map((role) => {
    if (star?.position === role) return star.id;
    const p = pool.find((c) => c.position === role && isMainCard(c) && !used.has(c.id));
    if (p) used.add(p.id);
    return p?.id ?? "";
  });
}

export function Idle() {
  const t = useT(IDLE);
  const { players } = useData();
  const [game] = useState(() => new Game(loadSave()));
  const view = useSyncExternalStore(game.subscribe, game.getView);
  const { save } = view;
  const [picked, setPicked] = useState<{ hero: number; slot: Slot }>({ hero: 0, slot: "weapon" });
  const [swapping, setSwapping] = useState<number | null>(null);

  const starters = useMemo(() => firstTeam(players), [players]);
  const cards = useMemo(() => SEATS.map((_, i) => players.find((p) => p.id === save.team[i]) ?? players.find((p) => p.id === starters[i])), [players, save.team, starters]);
  // vaga sem carta (site sem dados) vira um recruta básico, para o jogo nunca ficar sem time
  const heroes = useMemo(() => cards.map((p, i): HeroInfo => (p
    ? { id: p.id, name: p.name, position: p.position, stats: p.stats, hero: p.hero }
    : { id: `recruit-${i}`, name: t.recruit, position: SEATS[i], stats: { MIR: 60, MAC: 60, SUP: 60, MOV: 60, POL: 60, CON: 60 } })), [cards, t.recruit]);
  useEffect(() => { game.setHeroes(heroes); }, [game, heroes]);

  const skins = useMemo(() => cards.map((p, i): HeroSkin => {
    const h = hash(p?.id ?? String(i)), gear = save.gear[i], c1 = p?.c1 ?? "#7a7f8a", c2 = p?.c2 ?? "#cfd3da";
    return {
      hero: p?.hero, ring: shade(c1, 0.25),
      look: {
        skin: SKINS[h % SKINS.length], hair: HAIRS[(h >> 4) % HAIRS.length], cloth: c1, trim: c2, role: heroes[i].position,
        gear: Object.fromEntries(SLOTS.slice(0, 4).map((k) => [k, gear[k] ? setOf(gear[k]) : null])), glow: gear.weapon && rarityOf(gear.weapon.rarity).c,
      },
      light: p?.special ? [p.frame?.c1 || c1, p.frame?.c2 || c2] : undefined,
    };
  }), [cards, heroes, save.gear]);

  const camp = view.phase === "dead";
  const builds = heroes.map((h, i) => ({ ...h, gear: save.gear[i] }));
  const leader = swapping !== null ? cards[swapping] : undefined;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className={pageTitle}>{t.title}</h1>
          <span className="rounded-md bg-dl-text px-2 py-1 text-xs font-extrabold tracking-widest text-dl-black uppercase">{t.prototype}</span>
        </div>
        <p className="max-w-2xl text-lg text-pretty text-zinc-300">{t.intro}</p>
      </header>

      {view.away && (
        <div role="status" className="noir-glass flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3">
          <p className="text-base text-zinc-200"><strong className="text-white">{t.away(Math.round(view.away.seconds / 60))}.</strong> {t.awayText(view.away.runs, view.away.items, short(view.away.souls), view.away.best)}</p>
          <button type="button" className={smallBtn} onClick={() => game.closeAway()}>{t.close}</button>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Stage game={game} view={view} skins={skins} />
          <FormationPanel game={game} view={view} cards={cards} heroes={heroes} />
        </div>
        <section className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-3 xl:grid-cols-1" aria-label={t.team}>
          {builds.map((b, i) => (
            <HeroPanel key={i} card={cards[i]} view={view} hero={i} power={heroPower(b)} name={b.name} position={b.position} stats={b.stats} picked={picked.hero === i ? picked.slot : null}
              onPick={(slot) => { setPicked({ hero: i, slot }); game.hold(); }} onSwap={() => { game.hold(); setSwapping(i); }} />
          ))}
        </section>
      </div>

      <Bag game={game} view={view} builds={builds} picked={picked} heroes={heroes} />

      <section className="flex flex-wrap items-center gap-3" aria-label={t.tools}>
        <span className="text-sm text-zinc-400">{t.tools}</span>
        <HoldButton label={t.resetLabel} className={smallBtn} onConfirm={() => game.restart()}>{t.reset}</HoldButton>
      </section>

      {swapping !== null && camp && (
        <SwapDialog title={t.pickCard(leader?.name ?? t.recruit)} value={leader?.id ?? ""} onClose={() => setSwapping(null)}
          onChange={(id) => game.edit((s) => {
            const team = SEATS.map((_, i) => s.team[i] || starters[i]);
            // a mesma carta não fica em duas vagas: as duas trocam de lugar
            const other = team.indexOf(id);
            if (other >= 0) team[other] = team[swapping];
            team[swapping] = id;
            return { ...s, team };
          })} />
      )}
    </div>
  );
}

function Stage({ game, view, skins }: { game: Game; view: View; skins: HeroSkin[] }) {
  const t = useT(IDLE);
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  const skinsRef = useRef(skins);
  useEffect(() => { skinsRef.current = skins; }, [skins]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const renderer = createRenderer(el, { calm, text: { bosses: t.bosses, skills: t.skills, exposed: t.exposed, cut: t.cut, returned: t.returned } });
    let raf = 0, last = performance.now(), sim = game.getSim();
    const loop = (now: number) => {
      // o horário do primeiro quadro pode ser um pouco antes do início: nunca anda para trás
      const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, gap);
      last = now;
      // navegador lento ou janela coberta: a luta segue o relógio de verdade, só o desenho perde quadros
      if (gap >= 5) game.catchUp(gap);
      const events = game.advance(gap >= 5 ? 0 : gap);
      if (sim !== game.getSim()) { sim = game.getSim(); renderer.reset(); }
      renderer.frame(sim, events, dt, skinsRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // aba escondida não desenha: na volta, o tempo que passou é jogado de uma vez
    let hiddenAt = document.hidden ? Date.now() : 0;
    const onVisible = () => {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (hiddenAt) { game.catchUp((Date.now() - hiddenAt) / 1000); hiddenAt = 0; last = performance.now(); }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", onVisible); };
  }, [game, calm, t]);

  const { boss, save, run } = view, camp = view.phase === "dead";
  return (
    <section aria-label={t.field} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="flex flex-col">
          <span className="font-display text-3xl font-black tracking-wider text-white tabular-nums sm:text-4xl">{t.wave(view.wave)}</span>
          <span className="text-base text-zinc-400">{t.scenes[view.scene]}</span>
        </div>
        <dl className="flex gap-6 text-right">
          <Fact label={t.best} value={String(save.best)} />
          <Fact label={t.souls} value={short(save.souls)} />
          <Fact label={t.run} value={String(save.runs)} />
        </dl>
      </div>

      <div className="relative aspect-5/4 w-full overflow-hidden rounded-xl bg-black shadow-2xl ring-4 ring-dl-black sm:aspect-video">
        <canvas ref={ref} role="img" aria-label={t.field} className="absolute inset-0 size-full" />

        {/* a barra do chefão é desenhada no palco, em pixels; aqui fica a versão para leitor de tela */}
        {boss && (
          <div className="sr-only">
            <Meter label={t.bosses[boss.key]} value={boss.hp} max={boss.maxHp} className="h-3 w-full" color="bg-red-400" />
            {boss.maxShield > 0 && <Meter label={t.shield} value={boss.shield} max={boss.maxShield} className="h-1.5 w-full" color="bg-violet-300" />}
          </div>
        )}
        {view.rare && !boss && !camp && !view.omen && <p role="status" className="absolute inset-x-0 top-5 px-4 text-center font-display text-lg font-black tracking-wider text-amber-200 text-shadow-lg sm:text-2xl">{t.rares[view.rare]}</p>}
        {view.omen && !boss && !camp && <p role="status" className="absolute inset-x-0 top-6 text-center font-display text-xl font-black tracking-widest text-red-200 uppercase text-shadow-lg sm:text-3xl">{t.omen}</p>}

        {!camp && (
          <ul className="absolute bottom-3 left-3 flex flex-col gap-1.5" aria-live="polite">
            {view.loot.map((item) => (
              <li key={item.uid} className="flex items-center gap-2 rounded-md bg-black/75 py-1 pr-3 pl-1">
                <ItemIcon item={item} className="size-7" />
                <span className="text-sm font-bold" style={{ color: rarityOf(item.rarity).c }}><ItemName item={item} /></span>
              </li>
            ))}
          </ul>
        )}

        {camp && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45 p-4 text-center">
            <p className="font-display text-2xl font-black tracking-wider text-balance text-white uppercase text-shadow-lg sm:text-4xl">{t.fell(run.to)}</p>
            <p className="text-base text-zinc-200 text-shadow-lg sm:text-lg">{run.bossDown > 0 && <strong className="text-dl-text">{t.bossDown}. </strong>}{t.summary(run.items, short(run.souls))}</p>
            <button type="button" className={`${primaryBtn} sm:min-h-11`} onClick={() => game.start()}>{t.back}</button>
            <p className="text-sm text-zinc-300 tabular-nums text-shadow-lg">{view.back === null ? t.held : t.backIn(view.back)}</p>
          </div>
        )}
      </div>
    </section>
  );
}

const Fact = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col-reverse">
    <dt className="text-sm text-zinc-400">{label}</dt>
    <dd className="text-2xl font-bold text-zinc-100 tabular-nums">{value}</dd>
  </div>
);

function Meter({ label, value, max, color, className }: { label: string; value: number; max: number; color: string; className: string }) {
  const k = max ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(k * 100)} className={`overflow-hidden rounded-sm bg-black/70 ${className}`}>
      <div className={`h-full origin-left ${color}`} style={{ transform: `scaleX(${k})` }} />
    </div>
  );
}

function ItemIcon({ item, className }: { item: Item; className: string }) {
  return <img src={itemIcon(item.def, rarityOf(item.rarity).c)} alt="" className={`shrink-0 pixelated ${className}`} />;
}

function ItemName({ item }: { item: Item }) {
  const t = useT(IDLE);
  const relic = relicOf(item), set = setOf(item), slot = slotOf(item);
  return <>{relic ? t.relics[relic] : set && slot !== "relic" ? t.pieces[set][slot] : ""}{item.lvl > 0 && ` +${item.lvl}`}</>;
}

function HeroPanel({ card, view, hero, power, name, position, stats, picked, onPick, onSwap }: { card?: Player; view: View; hero: number; power: number; name: string; position: string; stats: Stats; picked: Slot | null; onPick: (s: Slot) => void; onSwap: () => void }) {
  const t = useT(IDLE);
  const role = useLabel();
  const names = useT(STAT_NAMES);
  const gear = view.save.gear[hero], state = view.heroes[hero], camp = view.phase === "dead";
  const set = activeSet(gear);
  const sets = Object.values(gear).map((i) => i && setOf(i)).filter((s) => !!s);
  const lead = set ?? sets.sort((a, b) => sets.filter((s) => s === b).length - sets.filter((s) => s === a).length)[0];
  return (
    <article className="noir-glass flex min-w-0 flex-col gap-3 rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <HeroFace hero={card?.hero ?? "?"} className="size-12 ring-1 ring-zinc-200/15" />
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate text-xl font-bold text-white">{name}</h2>
          <p className="flex items-center gap-1.5 text-sm text-zinc-400"><RoleIcon position={position} className="size-4 shrink-0" /><span className="truncate">{role(position)}{card?.special ? ` · ${t.special}` : ""}</span></p>
        </div>
        <div className="flex flex-col items-end">
          <span className="font-display text-2xl font-black text-dl-text tabular-nums">{short(power)}</span>
          <span className="text-xs text-zinc-400">{t.power}</span>
        </div>
      </div>
      {state?.dead && !camp && <p role="status" className="text-sm font-bold text-amber-200">{t.returnsIn(state.back)}</p>}
      <Meter label={`${name}: ${t.stats.hp}`} value={state?.hp ?? 0} max={state?.maxHp ?? 1} color="bg-emerald-400" className="h-2 w-full" />

      <dl className="grid grid-cols-6 gap-1 rounded-lg bg-black/30 px-1 py-2 text-center" aria-label={t.cardStats} title={t.cardStats}>
        {STAT_KEYS.map((k) => (
          <div key={k} className="flex flex-col-reverse" title={`${names[k]}: ${t.traits[k]}`}>
            <dt className={`text-xs ${FAVOR[position] === k ? "font-bold text-dl-text" : "text-zinc-400"}`}><abbr title={`${names[k]}: ${t.traits[k]}`} className="no-underline">{k}</abbr></dt>
            <dd className={`text-base font-bold tabular-nums ${FAVOR[position] === k ? "text-dl-text" : "text-zinc-200"}`}>{stats[k]}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-5 gap-2">
        {SLOTS.map((slot) => {
          const item = gear[slot], on = picked === slot;
          return (
            <button key={slot} type="button" aria-pressed={on} aria-label={`${name}, ${t.slots[slot]}`} title={t.slots[slot]} onClick={() => onPick(slot)}
              className={`flex aspect-square min-h-11 cursor-pointer items-center justify-center rounded-lg bg-black/45 transition-colors hover:bg-zinc-100/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/15 ${on ? "ring-2 ring-dl-text" : ""}`}
              style={item && { boxShadow: `inset 0 -3px 0 ${rarityOf(item.rarity).c}` }}>
              {item ? <ItemIcon item={item} className="size-3/4" /> : <span className="text-xs font-bold text-zinc-400">{t.slots[slot]}</span>}
            </button>
          );
        })}
      </div>

      <div className="flex min-h-11 items-center justify-between gap-3">
        <p className="text-sm text-zinc-300">
          {lead && <><strong className={set ? "text-dl-text" : "text-zinc-200"}>{t.sets[lead]}</strong> <span className="text-zinc-400">{set ? t.setOn : t.setCount(sets.filter((s) => s === lead).length)}</span></>}
        </p>
        <button type="button" className={smallBtn} disabled={!camp} onClick={onSwap}>{t.swap}</button>
      </div>
    </article>
  );
}

/** Bolinhas da formação, com a frente à direita, como no palco. */
const Dots = ({ shape }: { shape: FormationKey }) => (
  <span aria-hidden className="flex flex-row-reverse items-center gap-1.5">
    {shape.split("-").map((n, line) => (
      <span key={line} className="flex flex-col gap-1.5">{Array.from({ length: Number(n) }, (_, i) => <span key={i} className={`size-2.5 rounded-full ${line === 0 ? "bg-dl-text" : "bg-zinc-400"}`} />)}</span>
    ))}
  </span>
);

/** Quem fica em qual linha. Só muda com o time no acampamento. */
function FormationPanel({ game, view, cards, heroes }: { game: Game; view: View; cards: (Player | undefined)[]; heroes: HeroInfo[] }) {
  const t = useT(IDLE);
  const [picked, setHeld] = useState<number | null>(null);
  const camp = view.phase === "dead", held = camp ? picked : null, formation = view.save.formation ?? { key: "1-1-1" as const }, order = orderOf(heroes, formation), spots = SPOTS[formation.key], lines = formation.key.split("-").length;
  const tap = (seat: number) => {
    if (held === null) { setHeld(seat); game.hold(); return; }
    setHeld(null);
    if (held === seat) return;
    const next = [...order];
    [next[held], next[seat]] = [next[seat], next[held]];
    game.edit((s) => ({ ...s, formation: { key: formation.key, order: next } }));
  };
  return (
    <section className="noir-glass flex flex-col gap-4 rounded-2xl p-4 sm:p-6" aria-labelledby="idle-formation">
      <div className="flex flex-col gap-1">
        <h2 id="idle-formation" className="text-xl font-bold text-white">{t.formation}</h2>
        <p className="max-w-2xl text-base text-pretty text-zinc-400">{camp ? t.formationHint : t.locked}</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
        <div role="group" aria-label={t.formation} className="grid grid-cols-3 gap-2">
          {FORMATIONS.map((key) => (
            <button key={key} type="button" aria-pressed={formation.key === key} disabled={!camp} onClick={() => { setHeld(null); game.edit((s) => ({ ...s, formation: { ...s.formation, key } })); }}
              className={`flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg bg-black/45 p-2 text-center transition-colors hover:bg-zinc-100/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/15 disabled:cursor-not-allowed disabled:opacity-60 ${formation.key === key ? "ring-2 ring-dl-text" : ""}`}>
              <span className="flex h-8 items-center"><Dots shape={key} /></span>
              <span className="text-sm font-bold text-zinc-100">{t.formations[key]}</span>
              <span className="text-xs text-zinc-400 tabular-nums">{key}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-row-reverse items-center justify-center gap-2 sm:gap-4">
          {Array.from({ length: lines }, (_, line) => (
            <div key={line} className="flex min-w-0 flex-1 flex-col items-center gap-2 sm:flex-none">
              {spots.map((s, seat) => s.line === line && (
                <button key={seat} type="button" aria-pressed={held === seat} aria-label={t.seat(heroes[order[seat]].name, t.lines(line, lines))} disabled={!camp} onClick={() => tap(seat)}
                  className={`flex w-full min-w-0 cursor-pointer flex-col items-center gap-1 rounded-lg p-2 transition-colors hover:bg-zinc-100/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:bg-zinc-100/15 disabled:cursor-not-allowed disabled:opacity-60 sm:w-28 ${held === seat ? "bg-zinc-100/10 ring-2 ring-dl-text" : ""}`}>
                  <HeroFace hero={cards[order[seat]]?.hero ?? "?"} className="size-12 ring-1 ring-zinc-200/15" />
                  <span className="w-full truncate text-center text-sm font-bold text-zinc-100">{heroes[order[seat]].name}</span>
                </button>
              ))}
              <span className={`text-sm ${line === 0 ? "font-bold text-dl-text" : "text-zinc-400"}`}>{t.lines(line, lines)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Bag({ game, view, builds, picked, heroes }: { game: Game; view: View; builds: ReturnType<Game["builds"]>; picked: { hero: number; slot: Slot }; heroes: HeroInfo[] }) {
  const t = useT(IDLE);
  const { save } = view, camp = view.phase === "dead", { hero, slot } = picked;
  const worn = save.gear[hero][slot];
  const now = heroPower(builds[hero]);
  const options = save.bag.filter((i) => slotOf(i) === slot).map((item) => ({ item, delta: heroPower({ ...builds[hero], gear: { ...save.gear[hero], [slot]: item } }) - now })).sort((a, b) => b.delta - a.delta || itemPower(b.item) - itemPower(a.item));
  // fracos: peças mais fracas que as três equipadas no mesmo espaço (relíquia nunca entra, o efeito dela pode interessar)
  const weak = save.bag.filter((i) => slotOf(i) !== "relic" && save.gear.every((g) => { const cur = g[slotOf(i)]; return cur && itemPower(cur) >= itemPower(i); })).map((i) => i.uid);
  return (
    <section className="noir-glass flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-white tabular-nums">{t.bag(save.bag.length, BAG_MAX)}</h2>
        <div className="flex flex-wrap gap-2">
          {weak.length > 0 && <button type="button" className={smallBtn} disabled={!camp} onClick={() => game.edit((s) => scrap(s, weak))}>{t.scrapWeak(weak.length)}</button>}
          <button type="button" className={primaryBtn} disabled={!camp} onClick={() => game.edit((s) => equipBest(s, heroes))}>{t.equipBest}</button>
        </div>
      </div>
      {!camp && <p className="text-base text-zinc-400">{t.locked}</p>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-3">
          <h3 className="text-base font-bold text-zinc-200">{heroes[hero].name} · {t.slots[slot]}</h3>
          {worn ? (
            <ItemRow item={worn} souls={save.souls} camp={camp} onUpgrade={() => game.edit((s) => upgrade(s, worn.uid))}>
              <button type="button" className={smallBtn} disabled={!camp} onClick={() => game.edit((s) => unequip(s, hero, slot))}>{t.remove}</button>
            </ItemRow>
          ) : <p className="text-base text-zinc-400">{t.empty}</p>}
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <h3 className="text-base font-bold text-zinc-200">{t.options(t.slots[slot])}</h3>
          {options.length ? (
            <ul className="flex max-h-120 flex-col gap-4 overflow-y-auto overscroll-contain pr-2">
              {options.map(({ item, delta }) => {
                const taken = relicTaken(save, hero, item);
                return (
                  <li key={item.uid}>
                    <ItemRow item={item} delta={delta} souls={save.souls} camp={camp} note={taken ? t.taken : undefined} onUpgrade={() => game.edit((s) => upgrade(s, item.uid))}>
                      <button type="button" className={smallBtn} disabled={!camp || taken} onClick={() => game.edit((s) => equip(s, hero, item.uid))}>{t.equip}</button>
                      <button type="button" className={smallBtn} disabled={!camp} onClick={() => game.edit((s) => scrap(s, [item.uid]))}>{t.scrap} <span className="text-teal-300 tabular-nums">+{short(scrapValue(item))}</span></button>
                    </ItemRow>
                  </li>
                );
              })}
            </ul>
          ) : <p className="text-base text-zinc-400">{t.none}</p>}
        </div>
      </div>
    </section>
  );
}

function ItemRow({ item, delta, souls, camp, note, onUpgrade, children }: { item: Item; delta?: number; souls: number; camp: boolean; note?: string; onUpgrade: () => void; children: React.ReactNode }) {
  const t = useT(IDLE);
  const locale = useLocale();
  const tier = rarityOf(item.rarity), bonus = itemBonus(item), relic = relicOf(item), set = setOf(item), cost = upgradeCost(item);
  const line = (Object.keys(bonus) as (keyof Bonus)[]).map((k) => {
    const v = bonus[k] ?? 0;
    return `+${v < 1 ? v.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }) : short(v)} ${t.stats[k]}`;
  }).join(" · ");
  return (
    <div className="@container">
      <div className="flex flex-col gap-3 @lg:flex-row @lg:items-center">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-black/45" style={{ boxShadow: `inset 0 -3px 0 ${tier.c}` }}><ItemIcon item={item} className="size-10" /></span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="flex flex-wrap items-baseline gap-x-2 text-base font-bold" style={{ color: tier.c }}>
            <ItemName item={item} />
            {delta !== undefined && delta !== 0 && <span className={`text-sm tabular-nums ${delta > 0 ? "text-emerald-300" : "text-red-300"}`}>{delta > 0 ? "+" : "−"}{short(Math.abs(delta))} {t.power.toLowerCase()}</span>}
          </p>
          <p className="text-sm text-zinc-400">{tier.name} · {set ? t.sets[set] : t.slots.relic} · {t.foundAt(item.wave)}</p>
          <p className="text-sm text-zinc-300">{line}</p>
          {(relic || set) && <p className="text-sm text-pretty text-zinc-400">{relic ? t.relicText[relic] : set && `${t.setCount(3)}: ${t.setBonus[set]}`}</p>}
          {note && <p className="text-sm text-amber-200">{note}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 @lg:max-w-60 @lg:justify-end">
        {children}
        <button type="button" className={smallBtn} disabled={!camp || cost > souls} onClick={onUpgrade}>{t.upgrade} <span className="text-teal-300 tabular-nums">{short(cost)}</span></button>
      </div>
      </div>
    </div>
  );
}

function SwapDialog({ title, value, onChange, onClose }: { title: string; value: string; onChange: (id: string) => void; onClose: () => void }) {
  const t = useT(IDLE);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="noir-glass-strong m-auto max-h-[90dvh] w-[min(56rem,calc(100vw-2rem))] rounded-2xl p-4 text-zinc-100 backdrop:bg-black/70 sm:p-6">
      <div className="flex flex-col gap-4">
        <Picker label={title} value={value} onChange={onChange} />
        <button type="button" className={`${primaryBtn} self-end`} onClick={() => ref.current?.close()}>{t.close}</button>
      </div>
    </dialog>
  );
}

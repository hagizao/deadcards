import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { createSim, heroPower, step as tick } from "../../lib/idle/engine";
import type { HeroInfo } from "../../lib/idle/game";
import { drawBeam } from "../../lib/idle/furnitureArt";
import { dealer, drawHideout } from "../../lib/idle/hideoutArt";
import type { Item } from "../../lib/idle/items";
import { PLACES } from "../../lib/idle/places";
import { POSTCARD, drawPostcard } from "../../lib/idle/postcard";
import { usePrefs } from "../../lib/idle/prefs";
import { createRenderer, short, type HeroSkin } from "../../lib/idle/render";
import { HUD_H, TEAM_H, WIDE_H } from "../../lib/idle/hud";
import { VIEW_H } from "../../lib/idle/scenes";
import { playSound, soundOf } from "../../lib/idle/sound";
import { IDLE, bossName } from "../../lib/idle/text";
import { drawBurst, drawCheer, drawDesk, drawNight } from "../../lib/idle/trainingArt";
import { TRAINING } from "../../lib/idle/trainingText";
import type { Arm } from "../../lib/idle/tree";
import { rarityOf } from "../../lib/idle/view";
import { Cart, ChestIcon, Podium, Portrait, Scroll } from "./DrawerTab";
import { ItemIcon, ItemName, PixelButton } from "./pixel";
import { Stand } from "./TeamPanel";
import { Texture } from "./Texture";
import { TreeTour } from "./TreeTour";
import { canMini } from "./useMini";
import { usePixelScene, type SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

/**
 * O treino da primeira visita: nove passos curtos em que a pessoa faz cada coisa do jogo uma vez. É um ensaio com o time de verdade,
 * mas à parte: nada daqui entra no progresso nem no Baú de Aventura.
 */
const STEPS = ["team", "road", "panel", "fight", "gear", "level", "leave", "chest", "rest"] as const;
type Step = (typeof STEPS)[number];
/** As partes do painel do herói, na ordem em que são explicadas. */
const PARTS = ["damage", "life", "special", "level"] as const;
type Part = (typeof PARTS)[number];
const GIFT: Item = { uid: 1, def: "baxter:weapon", rarity: "oracle", wave: 1, lvl: 0 };
type Draw = (g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => void;

export function Training({ heroes, skins, names, home, onClose, onStart, lent }: { /** Há carta emprestada no time, e a primeira fala avisa. */ lent: boolean; heroes: HeroInfo[]; skins: HeroSkin[]; names: string[]; /** No Esconderijo, o fim do treino já começa a primeira run. */ home: boolean; onClose: () => void; onStart: () => void }) {
  const t = useT(TRAINING), idle = useT(IDLE), less = usePrefs().calm, calm = !!useReducedMotion() || less;
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox(true);
  useEffect(() => { el?.showModal(); }, [el]);
  const [step, setStep] = useState<Step>("team"), at = STEPS.indexOf(step);
  const [dropped, setDropped] = useState(false), [taken, setTaken] = useState(false), [worn, setWorn] = useState(false), [node, setNode] = useState<Arm | null>(null), [touring, setTouring] = useState(true);
  const [away, setAway] = useState<"tab" | "mini" | null>(null), [tried, setTried] = useState<string[]>([]);
  const [night, setNight] = useState<"before" | "running" | "full" | "open">("before"), [hours, setHours] = useState(0);
  const [more, setMore] = useState<"shop" | "goals" | "rank" | "profile" | null>(null), [ride, setRide] = useState(true);
  const [part, setPart] = useState<Part>("damage");
  const next = () => setStep(STEPS[at + 1]);
  const go = useRef(false);
  const finish = () => { go.current = home; el?.close(); };

  // oito horas em quatro segundos
  useEffect(() => {
    if (night !== "running") return;
    const from = performance.now(), timer = setInterval(() => {
      const h = Math.min(8, ((performance.now() - from) / 4000) * 8);
      setHours(h);
      if (h >= 8) { setNight("full"); playSound("loot"); }
    }, 50);
    return () => clearInterval(timer);
  }, [night]);
  const items = Math.floor((hours + 0.001) / 0.8);

  const power = useMemo(() => [{}, { weapon: GIFT }].map((gear) => heroPower({ ...heroes[1], gear })), [heroes]);
  const wear = () => { setWorn(true); playSound("cosmetic"); };
  const pick = () => { setTaken(true); playSound("loot"); };

  const says: Record<Step, string> = {
    team: lent ? t.lent : t.team,
    road: ride ? t.road : t.prize,
    panel: t.panel[part],
    fight: taken ? t.doom : dropped ? t.drop : t.fight,
    gear: worn ? t.stronger : t.fell,
    level: node ? t.learned : touring ? t.level : t.branch,
    leave: away ? (away === "tab" ? t.tabSays : t.miniSays) : t.leave,
    chest: { before: t.off, running: t.filling, full: t.full, open: t.opened }[night],
    rest: more ? t.more[more] : t.rest,
  };
  // um botão só, sempre no mesmo lugar: ele é a próxima coisa a fazer
  const act: Record<Step, [string, () => void, boolean?]> = {
    team: [t.start, () => { next(); playSound("flip"); }],
    road: ride ? [t.next, () => setRide(false)] : [t.here, () => { next(); playSound("special"); }],
    panel: [t.next, () => { const i = PARTS.indexOf(part) + 1; if (i < PARTS.length) setPart(PARTS[i]); else next(); }],
    fight: [t.pick, pick, !dropped || taken],
    gear: worn ? [t.next, next] : [t.equip, wear],
    level: [t.next, next],
    leave: tried.length < 2 ? [t.both, () => {}, true] : [t.next, next],
    chest: night === "before" ? [t.shut, () => { setNight("running"); playSound("down"); }] : night === "open" ? [t.next, next] : [t.open, () => { setNight("open"); playSound("cosmetic"); }, night === "running"],
    rest: [home ? t.play : t.close, finish],
  };
  const leaveBy = (k: "tab" | "mini") => { setAway(k); setTried((v) => (v.includes(k) ? v : [...v, k])); playSound("coin"); };
  // clicar na cena faz a próxima coisa, e o que ainda estava acontecendo termina na hora
  const nudge = (e: React.MouseEvent) => {
    if ((e.target as Element).closest("button") || step === "rest") return;
    if (step === "fight") { if (taken) next(); else if (dropped) pick(); else setDropped(true); }
    else if (step === "level" && touring && !node) setTouring(false);
    else if (step === "leave" && tried.length < 2) leaveBy(tried.includes("tab") ? "mini" : "tab");
    else if (step === "chest" && night === "running") { setHours(8); setNight("full"); playSound("loot"); }
    else act[step][1]();
  };
  const [label, run, off] = act[step], speech = says[step];
  const seated = useMemo(() => heroes.map(({ position }) => ({ position })), [heroes]);
  const hideout = useCallback<Draw>((g, box, time, still) => drawHideout(g, box.w, box.h, time, { skins, roles: seated, sign: idle.shop.sign, calm: still, cover: 0 }), [skins, seated, idle]);
  const desk = useCallback<Draw>((g, box, time, still) => drawDesk(g, box.w, box.h, still ? 0 : time, { mode: away, skins }), [away, skins]);
  const sky = useCallback<Draw>((g, box, time, still) => drawNight(g, box.w, box.h, time, { hours, items, open: night === "open", calm: still }), [hours, items, night]);

  const cheer = useCallback<Draw>((g, box, time, still) => drawCheer(g, box.w, box.h, still ? 0 : time, { skins, calm: still }), [skins]);

  return (
    <dialog ref={setEl} onClose={() => { onClose(); if (go.current) onStart(); }} aria-label={t.title} data-cover data-loose={box && ""} style={box && { ...box, height: `min(42rem, ${box.maxHeight}px)` }} className="pixel-panel m-auto hidden h-[min(42rem,94dvh)] max-h-none w-[min(56rem,calc(100vw-1.5rem))] max-w-none flex-col overflow-hidden bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/80 open:flex">
      <header className="relative isolate z-10 flex shrink-0 items-center gap-4 px-4 pt-3 pb-7">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel max-sm:sr-only">{t.title}</h2>
        <Bulbs at={at} label={t.step(at + 1, STEPS.length)} />
        {/* pula só este passo; Esc sai do treino */}
        <PixelButton onClick={() => (at === STEPS.length - 1 ? el?.close() : next())}>{at === STEPS.length - 1 ? t.close : t.skip}</PixelButton>
      </header>

      <div role="presentation" onClick={nudge} className={`relative min-h-0 flex-1 overflow-hidden ${step === "rest" ? "" : "cursor-pointer"}`}>
        {step === "team" && <Scene tall={205} wide={212} draw={hideout} />}
        {step === "road" && <Road riding={ride} calm={calm} onArrive={() => setRide(false)} />}
        {step === "panel" && <Fight heroes={heroes} skins={skins} names={names} calm={calm} part={part} />}
        {step === "fight" && <>
          <Fight heroes={heroes} skins={skins} names={names} calm={calm} doomed={taken} onDrop={() => setDropped(true)} onFall={next} />
          {dropped && !taken && (
            <button type="button" onClick={pick} className="absolute top-1/4 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-3 py-1 pr-4 pl-1 pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 motion-safe:animate-bounce" style={tint(GIFT)}>
              <ItemIcon item={GIFT} className="size-13.5" /><span style={{ color: rarityOf(GIFT.rarity).c }}><ItemName item={GIFT} /></span>
            </button>
          )}
        </>}
        {step === "gear" && (
          <div className="flex size-full items-center justify-center gap-4 bg-radial from-px-leather to-px-ink p-4 sm:gap-12">
            <div className="relative isolate h-full max-h-72 w-40 sm:w-52"><Stand skin={skins[1]} down={false} />{worn && <Burst />}</div>
            <div className="flex w-36 flex-col items-center gap-5 text-center sm:w-44">
              <span className="max-w-full truncate text-px-gold">{names[1]}</span>
              <button type="button" disabled={worn} onClick={wear} aria-label={t.equip} className={`flex size-22 cursor-pointer items-center justify-center pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 disabled:cursor-default disabled:hover:brightness-100 ${worn ? "" : "motion-safe:animate-pulse"}`} style={tint(GIFT)}><ItemIcon item={GIFT} className={`size-18 transition-opacity motion-reduce:transition-none ${worn ? "" : "opacity-40"}`} /></button>
              <span className="text-px-dim">{idle.power} <span className={worn ? "text-px-soul" : "text-px-gold"}>{short(power[worn ? 1 : 0])}</span>{worn && <span className="text-px-soul"> (+{short(power[1] - power[0])})</span>}</span>
            </div>
          </div>
        )}
        {step === "level" && <TreeTour touring={touring} calm={calm} picked={node} onArrive={() => setTouring(false)} onPick={(arm) => { setNode(arm); playSound("cosmetic"); }} />}
        {step === "level" && node && <Burst />}
        {step === "leave" && <div className="flex size-full flex-col">
          <div className="relative min-h-0 flex-1"><Scene tall={130} wide={170} draw={desk} /></div>
          <div className="flex min-h-34 shrink-0 flex-col items-center justify-between gap-3 bg-px-ink p-3 max-sm:min-h-46">
            {!away ? <span /> : <Facts list={[[true, t.facts.fight], [true, t.facts.levels], [true, t.facts.site]]} note={away === "mini" && !canMini() ? t.miniOnly : undefined} />}
            <div className="grid w-full max-w-md grid-cols-2 gap-4">
              {(["tab", "mini"] as const).map((k) => <PixelButton key={k} pressed={away === k} className={`${tried.includes(k) || calm ? "" : "animate-pulse"}`} onClick={() => leaveBy(k)}>{t[k]}</PixelButton>)}
            </div>
          </div>
        </div>}
        {step === "chest" && <div className="flex size-full flex-col">
          <div className="relative min-h-0 flex-1">
            <Scene tall={120} wide={170} draw={sky} />
            {night === "open" && <Burst />}
            {night !== "before" && <p className="absolute inset-x-0 top-3 flex justify-center gap-6 text-shadow-pixel"><span>{t.hours(Math.floor(hours))}</span><span className="text-px-gold">{idle.chest.count(items, 10)}</span></p>}
          </div>
          <div className="flex min-h-16 shrink-0 items-center justify-center bg-px-ink p-3 max-sm:min-h-20">
            <Facts list={[[false, t.facts.paused], [false, t.facts.noLevels], [true, t.facts.items]]} />
          </div>
        </div>}
        {step === "rest" && (
          <div className="flex size-full flex-col">
            <div className="relative min-h-0 flex-1"><Scene tall={104} wide={150} draw={cheer} /></div>
            <div className="flex shrink-0 flex-col items-center gap-2 bg-px-ink p-3">
              <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {([["shop", idle.shop.tab, <Cart key="i" />], ["goals", idle.goals.tab, <Scroll key="i" />], ["rank", idle.rank.short, <Podium key="i" />], ["profile", t.profile, <Portrait key="i" />]] as const).map(([k, name, icon]) => (
                  <PixelButton key={k} pressed={more === k} className="min-h-16 flex-col px-1! sm:min-h-24" onClick={() => { setMore(k); playSound("coin"); }}><span className="flex h-9 items-center max-sm:hidden">{icon}</span>{name}</PixelButton>
                ))}
              </div>
              <p className="text-center text-pretty text-px-dim">{t.replay}</p>
            </div>
          </div>
        )}
        {/* a cortina abre a cada cena nova */}
        {!calm && <Curtain key={step} />}
      </div>

      <footer className="grid shrink-0 grid-cols-[5.25rem_minmax(0,1fr)] items-center gap-x-4 gap-y-3 bg-px-panel p-4 sm:grid-cols-[5.25rem_minmax(0,1fr)_auto]">
        {/* em celular baixinho o Mercador sai, para a cena caber */}
        <div className="relative isolate h-33 w-21 overflow-hidden max-sm:[@media(max-height:44rem)]:hidden"><Guide key={speech} speech={speech} /></div>
        <p role="status" className="relative flex min-h-38 items-center bg-dl-text px-4 py-2.5 text-pretty text-px-ink sm:min-h-24 max-sm:[@media(max-height:44rem)]:col-span-2 max-sm:[@media(max-height:44rem)]:min-h-26"><span aria-hidden className="absolute top-1/2 right-full h-4 w-2 bg-dl-text max-sm:[@media(max-height:44rem)]:hidden" /><Say key={speech} speech={speech} calm={calm} /></p>
        <PixelButton gold className="min-h-14 min-w-48 max-sm:col-span-2" disabled={off} onClick={run}>{step === "chest" && night === "full" && <ChestIcon />}{label}</PixelButton>
      </footer>
    </dialog>
  );
}

/** A cortina de cada cena. Ela sai da página pelo relógio, e não pelo fim da animação: num navegador que parou de animar, ela ficava fechada na frente do treino. */
function Curtain() {
  const [shut, setShut] = useState(true);
  useEffect(() => { const timer = setTimeout(() => setShut(false), 480); return () => clearTimeout(timer); }, []);
  return shut && [0, 1].map((side) => <span key={side} aria-hidden className={`pointer-events-none absolute inset-y-0 w-1/2 training-curtain ${side ? "right-0" : "left-0"}`} style={{ "--away": side ? "101%" : "-101%" } as CSSProperties} />);
}

const beam: Draw = (g, box, time, calm) => drawBeam(g, box.w, box.h, time, calm);

/** O caminho do treino: um fio de lâmpadas que acende a cada passo. */
const Bulbs = ({ at, label }: { at: number; label: string }) => (
  <ol aria-label={label} className="relative flex flex-1 items-center justify-between before:absolute before:inset-x-1 before:h-1 before:bg-px-ink">
    {STEPS.map((s, i) => (
      <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex size-4 items-center justify-center bg-px-ink sm:size-5">
        <span className={`size-2 transition-colors duration-300 motion-reduce:transition-none sm:size-3 ${i < at ? "bg-px-gold shadow-[0_0_12px_2px_#ffb84a90]" : i === at ? "bg-dl-text shadow-[0_0_14px_4px_#ffe6a8b0] motion-safe:animate-pulse" : "bg-px-gold-dark/50"}`} />
      </li>
    ))}
  </ol>
);

/** A fala aparece letra por letra, com as palavras entre asteriscos em destaque. Quem usa leitor de tela recebe a frase inteira de uma vez. */
function Say({ speech, calm }: { speech: string; calm: boolean }) {
  const plain = speech.replaceAll("*", ""), [shown, setShown] = useState(calm ? plain.length : 0);
  useEffect(() => {
    if (calm) return;
    const from = performance.now(), timer = setInterval(() => {
      const n = Math.min(plain.length, Math.floor((performance.now() - from) / 24));
      setShown(n);
      if (n >= plain.length) clearInterval(timer); else if (plain[n] !== " ") playSound("talk");
    }, 72);
    return () => clearInterval(timer);
  }, [plain, calm]);
  // o espaço da frase inteira já fica reservado: a caixa não cresce enquanto ela é dita
  const parts = speech.split("*").map((text, i, all) => ({ text, strong: i % 2 === 1, from: all.slice(0, i).join("").length }));
  return <><span className="sr-only">{plain}</span><span aria-hidden>{parts.map(({ text, strong, from }, i) => {
    const cut = Math.max(0, Math.min(text.length, shown - from));
    return <span key={i} className={strong ? "text-px-apple-dark underline decoration-px-apple decoration-2 underline-offset-4" : ""}>{text.slice(0, cut)}<span className="opacity-0">{text.slice(cut)}</span></span>;
  })}</span></>;
}

/** Festa curta por cima da cena, uma vez só. */
const burst: Draw = (g, box, time) => drawBurst(g, box.w, box.h, time);
const Burst = () => <Texture draw={burst} className="z-20" />;

/** A Jornada em cartões-postais: passa pelos dez lugares e volta para o primeiro, onde a pessoa vai lutar. */
function Road({ riding, calm, onArrive }: { riding: boolean; calm: boolean; onArrive: () => void }) {
  const idle = useT(IDLE), ref = useRef<HTMLCanvasElement>(null), arrive = useRef(onArrive), { w, h } = POSTCARD.wide, last = 9;
  const [place, setPlace] = useState(0), here = riding ? place : 0;
  useEffect(() => { arrive.current = onArrive; }, [onArrive]);
  useEffect(() => {
    if (!riding || calm) return;
    const timer = setTimeout(() => { if (place === last) arrive.current(); else { setPlace(place + 1); playSound("flip"); } }, place ? 620 : 1700);
    return () => clearTimeout(timer);
  }, [riding, calm, place]);
  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    let n = 0;
    const paint = () => drawPostcard(g, w, h, here, { open: true, seen: here === 0, step: n++ });
    paint();
    if (calm) return;
    const timer = setInterval(paint, 260);
    return () => clearInterval(timer);
  }, [here, calm, w, h]);
  return (
    <div className="flex size-full flex-col items-center gap-4 bg-radial from-px-leather to-px-ink p-4">
      <div className="relative min-h-0 w-full max-w-2xl flex-1 overflow-hidden pixel-slot">
        <canvas key={here} ref={ref} width={w} height={h} aria-hidden className="absolute inset-0 size-full object-cover object-bottom transition-[translate,opacity] duration-200 ease-out pixelated motion-reduce:transition-none starting:translate-x-12 starting:opacity-0" />
        <p className="absolute top-3 left-3 bg-px-ink/85 px-3 py-1 text-px-gold">{here + 1}. {idle.scenes[PLACES[here].scene]}</p>
      </div>
      <ol aria-hidden className="flex w-full max-w-2xl shrink-0 items-center justify-between">
        {PLACES.slice(0, last + 1).map((p, i) => <li key={p.scene} className={`flex size-7 items-center justify-center transition-colors duration-200 motion-reduce:transition-none sm:size-9 ${i === here ? "bg-px-gold text-px-ink" : riding && i < place ? "bg-px-leather text-px-gold" : "bg-px-ink text-px-dim"}`}>{i + 1}</li>)}
      </ol>
    </div>
  );
}

const tint = (item: Item) => ({ "--px-edge": rarityOf(item.rarity).c, "--px-tint": rarityOf(item.rarity).c }) as React.CSSProperties;

/** O que vale em cada jeito de sair, com sinal e palavra: não depende só da cor. */
const Facts = ({ list, note }: { list: [boolean, string][]; note?: string }): ReactNode => (
  <div className="flex flex-col items-center gap-1">
    <ul className="flex flex-wrap justify-center gap-x-5">{list.map(([ok, text]) => (
      <li key={text} className={`flex items-center gap-2 ${ok ? "text-px-soul" : "text-px-apple-light"}`}>
        <svg viewBox="0 0 7 7" aria-hidden className="size-3.5 shrink-0 fill-current" shapeRendering="crispEdges"><path d={ok ? "M0 3h1v1h1v1h1V4h1V3h1V2h1V1h1v2H6v1H5v1H4v1H3v1H2V6H1V5H0z" : "M0 0h2v1h1v1h1V1h1V0h2v2H6v1H5v1h1v1h1v2H5V6H4V5H3v1H2v1H0V5h1V4h1V3H1V2H0z"} /></svg>{text}
      </li>
    ))}</ul>
    {note && <p className="text-center text-balance text-px-gold">{note}</p>}
  </div>
);

/** Cenário de pixel que toma a área toda. */
function Scene({ tall, wide, draw }: { tall: number; wide: number; draw: Draw }) {
  const ref = useRef<HTMLCanvasElement>(null), { box } = usePixelScene(ref, tall, wide, draw);
  return <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="absolute bottom-0 left-0 max-w-none pixelated" style={box ? { width: box.w * box.dot, height: box.h * box.dot } : undefined} />;
}

/** O Mercador, que conta tudo. Montado de novo a cada fala, para a boca mexer só enquanto ele diz. */
function Guide({ speech }: { speech: string }) {
  const draw = useCallback<Draw>((g, box, time, calm) => { g.clearRect(0, 0, box.w, box.h); dealer(g, Math.round(box.w / 2) + 1, box.h, calm ? 0 : time, !calm && time < Math.min(3, speech.length * 0.045), 1); }, [speech]);
  return <Texture draw={draw} />;
}

const still = () => {};
/** Uma luta de verdade, só que ensaiada: a primeira onda é segura e solta o item; depois que ele é pego, o time cai. */
function Fight({ heroes, skins, names, calm, part, doomed = false, onDrop = still, onFall = still }: { heroes: HeroInfo[]; skins: HeroSkin[]; names: string[]; calm: boolean; /** Mostra o painel e aponta esta parte dele; assim a luta só segue, sem item nem queda. */ part?: Part; doomed?: boolean; onDrop?: () => void; onFall?: () => void }) {
  const idle = useT(IDLE), panel = !!part, ref = useRef<HTMLCanvasElement>(null), live = useRef({ skins, names, doomed, onDrop, onFall });
  useEffect(() => { live.current = { skins, names, doomed, onDrop, onFall }; }, [skins, names, doomed, onDrop, onFall]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hud = panel ? { wave: idle.wave, scenes: idle.scenes, best: idle.best, souls: idle.souls, secs: idle.secs, level: idle.level.name, lv: idle.sheet.short } : undefined;
    const renderer = createRenderer(el, { calm, text: { hud, boss: (kind: string) => bossName(idle, kind), theft: (n: string) => n, skills: idle.skills, exposed: idle.exposed, cut: idle.cut, taunt: idle.taunt, rebirth: idle.rebirth, returned: idle.returned, level: idle.level.up, omen: idle.omen, rares: idle.rares } });
    const sim = createSim(7, heroes.map((h) => ({ ...h, gear: {} })));
    sim.bossAt = 99;
    let raf = 0, last = performance.now(), debt = 0, ticks = 0, doom = 0, ended = 0, left = false, dropped = panel;
    const play = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)), { doomed, onDrop, onFall } = live.current;
      last = now;
      debt += dt * 13;
      while (debt >= 1) {
        debt--;
        const ours = sim.units.filter((u) => u.side === "hero" && !u.dead), foes = sim.units.filter((u) => u.side === "enemy" && !u.dead);
        ticks++;
        // time forte ou fraco, o ritmo é o mesmo: o item cai em uns dez segundos e, pego ele, o time cai um por um em uns seis
        if (!doomed) {
          for (const u of ours) u.hp = Math.max(u.hp, u.maxHp * 0.45);
          // na primeira onda vem só o primeiro grupo
          if (!dropped && sim.fightTicks === 0 && foes.length) sim.units = sim.units.filter((u) => u.side === "hero" || u.line < 5);
          if (!dropped && ticks > 85 && ticks % 4 === 0 && foes.length) foes.reduce((a, u) => (u.x < a.x ? u : a)).hp = 1;
        } else if (sim.phase === "fight" && ++doom >= 40 && doom % 14 === 0 && ours.length) {
          const u = ours.reduce((a, h) => (h.x > a.x ? h : a));
          Object.assign(u, { dead: true, hp: 0, back: 300 });
          sim.events.push({ t: "die", id: u.id });
        }
        tick(sim);
      }
      const events = sim.events.splice(0), mine = (id: number) => sim.units.some((u) => u.id === id && u.side === "hero");
      for (const e of events) { const key = soundOf(e, mine); if (key) playSound(key); if (e.t === "loot" && !dropped) { dropped = true; onDrop(); } }
      renderer.frame(sim, events, dt, live.current.skins, { best: "1-1", souls: 0, names: live.current.names, levels: panel ? [12, 12, 12] : [], shares: [0.65, 0.4, 0.8] });
      if (sim.phase === "dead" && !ended) ended = now;
      if (ended && now - ended > 1600 && !left) { left = true; onFall(); }
    };
    let drawn = performance.now();
    const loop = (now: number) => { raf = requestAnimationFrame(loop); drawn = performance.now(); play(now); };
    raf = requestAnimationFrame(loop);
    // navegador que parou de desenhar: o relógio toca a luta, e o treino chega ao fim do mesmo jeito
    const backup = setInterval(() => { const now = performance.now(); if (now - drawn > 400) play(now); }, 80);
    return () => { cancelAnimationFrame(raf); clearInterval(backup); };
  }, [heroes, calm, idle, panel]);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !panel) return;
    const eye = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    eye.observe(el);
    return () => eye.disconnect();
  }, [panel]);
  if (part) {
    // a placa do meio, na medida de hud.ts: o que é apontado cresce, e o resto escurece
    const wide = !box || box.w / box.h > 1.5, tall = VIEW_H + (wide ? WIDE_H : HUD_H), vw = box ? (tall * box.w) / box.h : tall, each = Math.floor((vw - 8) / 3), x = 2 + each + 2, row = wide ? 0 : 11, pad = wide ? 2 : 0;
    const [top, high] = { damage: [0, wide ? WIDE_H : TEAM_H], life: [17 + row, 5], special: [21 + row, 5], level: [25 + row, 4] }[part];
    const spot = part === "damage" ? { x, y: VIEW_H, w: each, h: high } : { x: x + 23 + pad, y: VIEW_H + top - 1, w: each - 26 - pad * 2, h: high + 2 };
    const zoom = part === "damage" ? 1 : Math.min(2.4, (vw * 0.94) / each);
    const at = (n: number, of: number) => `${(n / of) * 100}%`;
    return (
      <div className="flex size-full items-center justify-center overflow-hidden bg-px-ink">
        <div className="relative aspect-225/253 max-h-full w-full transition-transform duration-500 motion-reduce:transition-none sm:aspect-400/212" style={{ transform: `scale(${zoom})`, transformOrigin: `${at(x + each / 2, vw)} 100%` }}>
          <canvas ref={ref} role="img" aria-label={idle.field} className="absolute inset-0 size-full pixelated" />
          {box && <span aria-hidden className={`pointer-events-none absolute outline-2 outline-px-gold transition-all duration-300 motion-reduce:transition-none ${part === "damage" ? "" : "shadow-[0_0_0_100vmax_rgb(0_0_0/0.6)]"}`} style={{ left: at(spot.x, vw), top: at(spot.y, tall), width: at(spot.w, vw), height: at(spot.h, tall) }} />}
        </div>
      </div>
    );
  }
  return <div className="flex size-full items-center justify-center bg-px-ink"><canvas ref={ref} role="img" aria-label={idle.field} className="aspect-225/180 max-h-full w-full sm:aspect-400/180" /></div>;
}

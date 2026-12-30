import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { drawAstral, drawBeam, drawFrame, drawLeather, onPaper } from "../../lib/idle/furnitureArt";
import { TOP_LEVEL, levelColor, levelOf, levelShare, pointsAt, xpAt } from "../../lib/idle/level";
import { heroFace, type HeroSkin } from "../../lib/idle/render";
import { BUILDS, buildCost, forget, saveBuild, trainedOf, useBuild as applyBuild, type Trained } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { guideFor, nextNode, type Guide } from "../../lib/idle/guides";
import { GUIDES } from "../../lib/idle/guidesText";
import { IDLE, nodeName } from "../../lib/idle/text";
import { ARM_COLOR, ARM_KEYS, TREE, barrier, mastery, resetCost, resetPrice, spent, talentsOf, treeNode, treePerks, type Arm, type TreeNode } from "../../lib/idle/tree";
import { REACH, nodeArt, nodeSize, treeMap, type Look } from "../../lib/idle/treeArt";
import { PixelButton, Perks, pixelBtn, Soul } from "./pixel";
import { Restart } from "./Restart";
import { Paper, Texture } from "./Texture";
import { countdown } from "./useNow";
import type { SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

const beam = (g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawBeam(g, box.w, box.h, time, calm);
const leather = (g: CanvasRenderingContext2D, box: SceneBox) => drawLeather(g, box.w, box.h);
const astral = (g: CanvasRenderingContext2D, box: SceneBox) => drawAstral(g, box.w, box.h);
const frame = (g: CanvasRenderingContext2D, box: SceneBox) => drawFrame(g, box.w, box.h);

const armCost = Object.fromEntries(ARM_KEYS.map((a) => [a, TREE.reduce((n, t) => n + (t.arm === a ? t.cost : 0), 0)])) as Record<Arm, number>;
const MAX_ZOOM = 1.5;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Árvore de habilidades em tela cheia: o mapa para arrastar e aproximar e, ao lado (embaixo no celular), a ficha do que foi escolhido. */
export function TreeDialog({ game, view, heroes, skins, hero, onHero, onClose }: { game: Game; view: View; heroes: HeroInfo[]; skins: HeroSkin[]; hero: number; onHero: (i: number) => void; onClose: () => void }) {
  const t = useT(IDLE);
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox();
  useEffect(() => { el?.showModal(); }, [el]);
  const [picked, setPicked] = useState<string | null>(null), [goal, setGoal] = useState<{ arm: Arm } | { node: string } | null>(null);
  const info = heroes[hero], recruit = info.id.startsWith("recruit-"), { xp, tree } = trainedOf(view.save, info.id), level = levelOf(xp), points = pointsAt(level), free = points - spent(tree), camp = view.phase === "dead";
  const node = picked ? treeNode(picked) : undefined, why = node && barrier(tree, node, points);
  const guide = guideFor(view.save, info.hero);
  const learn = () => { if (node && !why && !recruit) { game.teach(info.id, node.id); playSound("loot"); } };
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={t.tree.title} data-loose={box && ""} style={box} className={`m-0 hidden size-full max-h-none max-w-none flex-col bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex ${box ? "pixel-panel overflow-hidden" : ""}`}>
      <header className="relative isolate z-10 flex flex-wrap items-center gap-x-6 gap-y-3 px-3 pt-3 pb-7 sm:px-4">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel max-sm:sr-only">{t.tree.title}</h2>
        <div className="flex min-w-0 flex-1 gap-3" role="group" aria-label={t.team}>
          {heroes.map((h, i) => {
            const own = trainedOf(view.save, h.id), l = levelOf(own.xp), left = pointsAt(l) - spent(own.tree), on = i === hero;
            return (
              <button key={i} type="button" aria-pressed={on} aria-label={`${h.name}, ${t.level.name(l)}, ${t.tree.free(left)}`} onClick={() => { onHero(i); }}
                className={`relative flex min-h-11 min-w-0 cursor-pointer items-center gap-3 pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${left > 0 ? "pr-7" : "pr-3"} ${on ? "bg-px-face" : ""}`} style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
                <img src={heroFace(skins[i])} alt="" className="h-12 w-10.5 shrink-0 pixelated" style={{ backgroundColor: `color-mix(in oklab, ${skins[i].ring} 55%, var(--color-px-well))` }} />
                <span className="flex min-w-0 flex-col text-left"><span className="truncate max-md:sr-only">{h.name}</span><span style={{ color: levelColor(l) }}><span className="max-md:hidden">{t.level.name(l)}</span><span aria-hidden className="md:hidden">{l}</span></span></span>
                {left > 0 && <span aria-hidden className="absolute -top-2 -right-2 min-w-6 bg-px-gold px-1 text-center text-px-ink">{left}</span>}
              </button>
            );
          })}
        </div>
        <PixelButton onClick={() => el?.close()}>{t.close}</PixelButton>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <TreeView key={info.id} tree={tree} points={points} picked={picked} onPick={setPicked} goal={goal} wanted={guide && nextNode(guide, tree)} />

        <aside className="relative isolate flex max-h-[46%] shrink-0 flex-col lg:max-h-none lg:w-md xl:w-sm 2xl:w-md">
          <Texture still draw={leather} />
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-8 py-6">
          {recruit ? <p className="text-pretty text-px-dim">{t.tree.recruit}</p> : <>
            {/* no celular a ficha do nó vem antes: é por ela que a pessoa veio */}
            <div className="flex flex-col gap-2 max-lg:order-2">
              <p className="flex items-baseline justify-between gap-3"><span className="truncate">{info.name}</span><span className="shrink-0" style={{ color: levelColor(level) }}>{t.level.name(level)}</span></p>
              <LevelBar xp={xp} />
              <LevelLeft xp={xp} />
              <p className={free > 0 ? "text-px-gold" : "text-px-dim"}>{free > 0 ? t.tree.free(free) : t.tree.none}</p>
              {/* só no servidor local, para montar uma árvore inteira na hora */}
              {import.meta.env.DEV && camp && <PixelButton onClick={() => game.devLevel()}>{t.test.level}</PixelButton>}
              <Reset key={info.id} game={game} card={info.id} own={trainedOf(view.save, info.id)} camp={camp} souls={view.save.souls} paid={view.save.resets ?? 0} />
            </div>

            <Paper seal={node ? ARM_COLOR[node.arm] : "#d9a040"} className="shrink-0">
              {node ? <NodeSheet node={node} on={why === "owned"} /> : <p className="text-pretty">{t.tree.pick}</p>}
              {node && why === "owned" && <p className="text-px-paper-dim">{t.tree.learned}</p>}
              {node && why && why !== "owned" && <p className="text-pretty text-px-apple-dark">{why === "points" ? t.tree.missing(node.cost - free) : t.tree.blocked[why]}</p>}
              {node && why !== "owned" && <PixelButton gold disabled={!!why} onClick={learn}>{t.tree.learn(t.tree.points(node.cost))}</PixelButton>}
            </Paper>

            {guide && <Guided guide={guide} tree={tree} onShow={(id) => { setPicked(id); setGoal({ node: id }); }} />}
            <Arms tree={tree} onGo={(arm) => setGoal({ arm })} />
            {tree.length > 0 && (
              <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-4 max-lg:order-3">
                <h3 className="text-px-dim">{t.tree.sum}</h3>
                {talentsOf(tree).length > 0 && <ul className="flex flex-wrap gap-x-4 text-px-gold">{talentsOf(tree).map((k) => <li key={k}>{t.talents[k][0]}</li>)}</ul>}
                <p className="text-pretty"><Perks perks={treePerks(tree)} /></p>
              </div>
            )}
            <Builds key={info.id} game={game} card={info.id} own={trainedOf(view.save, info.id)} camp={camp} souls={view.save.souls} paid={view.save.resets ?? 0} />
            <Restart key={`again${info.id}`} game={game} card={info.id} name={info.name} save={view.save} camp={camp} />
            <p className="mt-auto text-pretty text-px-dim max-lg:order-5">{t.tree.hint}</p>
          </>}
          </div>
        </aside>
      </div>
    </dialog>
  );
}

/** A build que este herói segue: o que já foi aprendido dela e a próxima. */
function Guided({ guide, tree, onShow }: { guide: Guide; tree: string[]; onShow: (id: string) => void }) {
  const t = useT(IDLE), g = useT(GUIDES), next = nextNode(guide, tree), left = guide.tree.filter((id) => !tree.includes(id)).length;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 pixel-slot max-lg:order-1" style={{ "--px-edge": "var(--color-px-gold)" } as React.CSSProperties}>
      <span className="flex min-w-40 flex-1 flex-col"><span className="wrap-break-word text-px-gold">{g.following}: {guide.name}</span><span className="text-pretty">{next ? g.nextIs(nodeName(t, treeNode(next)!)) : left ? g.astray : g.done}</span></span>
      {next && <PixelButton label={`${g.show}: ${nodeName(t, treeNode(next)!)}`} onClick={() => onShow(next)}>{g.show}</PixelButton>}
    </div>
  );
}

/** Os seis braços: quanto já foi gasto em cada um e o 1% por habilidade que ele rendeu. Clicar leva o mapa até lá. */
function Arms({ tree, onGo }: { tree: string[]; onGo: (arm: Arm) => void }) {
  const t = useT(IDLE);
  return (
    <ul className="grid grid-cols-2 gap-x-4 border-t-2 border-px-rim pt-2 max-lg:order-3">
      {ARM_KEYS.map((arm) => {
        const grown = Math.round(mastery(tree, arm) * 100);
        return (
          <li key={arm} className="min-w-0">
            <button type="button" onClick={() => onGo(arm)} title={grown ? `+${grown}% ${t.tree.mastery[arm]}` : undefined} className="flex min-h-14 w-full cursor-pointer flex-col justify-center text-left transition-[filter,background-color] hover:bg-px-well hover:brightness-130 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 sm:px-2">
              <span style={{ color: ARM_COLOR[arm] }}>{t.arms[arm]}</span>
              <span className="flex gap-3 text-px-dim">{t.tree.spent(spent(tree, arm), armCost[arm])}{grown > 0 && <span key={grown} className="animate-[achPop_260ms_ease-out] text-dl-text motion-reduce:animate-none">+{grown}%<span className="sr-only"> {t.tree.mastery[arm]}</span></span>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

type Bill = { game: Game; card: string; own: Trained; camp: boolean; souls: number; /** Resets já pagos, de todas as cartas. */ paid: number };
/** A pergunta antes de esquecer a árvore: o preço de agora e o que ele faz com o próximo. */
function Confirm({ text, yes, cost, paid, onYes, onNo }: { text: string; yes: string; cost: number; paid: number; onYes: () => void; onNo: () => void }) {
  const t = useT(IDLE).tree, locale = useLocale();
  return (
    <div role="group" aria-label={text} className="flex w-full flex-col gap-3 bg-px-well p-4">
      <p className="text-pretty">{text}</p>
      <p className="text-pretty text-px-gold">{cost ? t.resetNext(resetPrice(paid + 1).toLocaleString(locale)) : t.resetSafe}</p>
      <div className="flex flex-wrap gap-4"><PixelButton gold onClick={onYes}>{cost > 0 && <Soul />}{yes}</PixelButton><PixelButton onClick={onNo}>{t.cancel}</PixelButton></div>
    </div>
  );
}

function Reset({ game, card, own, camp, souls, paid }: Bill) {
  const t = useT(IDLE).tree, locale = useLocale(), [asking, setAsking] = useState(false);
  if (!own.tree.length) return null;
  const cost = resetCost(levelOf(own.xp), paid), short = cost - souls, label = cost ? t.resetFor(cost.toLocaleString(locale)) : t.resetFree;
  if (asking && camp && short <= 0) return <Confirm text={t.resetAsk(spent(own.tree))} yes={label} cost={cost} paid={paid} onNo={() => setAsking(false)} onYes={() => { game.edit((s) => forget(s, card)); playSound("down"); setAsking(false); }} />;
  return (
    <>
      <PixelButton disabled={!camp || short > 0} label={`${t.reset}: ${label}`} onClick={() => setAsking(true)}>{cost > 0 && <Soul />}{label}</PixelButton>
      {(!camp || short > 0) && <p className="text-pretty text-px-dim">{camp ? t.poor(short.toLocaleString(locale)) : t.resetLocked}</p>}
    </>
  );
}

/** As três árvores guardadas da carta. Guardar pode a qualquer hora; trocar, só com o time parado. */
function Builds({ game, card, own, camp, souls, paid }: Bill) {
  const t = useT(IDLE), b = t.builds, locale = useLocale(), [asking, setAsking] = useState<number | null>(null);
  if (!own.tree.length && !own.builds) return null;
  const same = (x: readonly string[]) => x.length === own.tree.length && x.every((id) => own.tree.includes(id));
  return (
    <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-4 max-lg:order-4">
      <h3 className="text-px-dim">{b.title}</h3>
      <ul className="flex flex-col gap-3">
        {Array.from({ length: BUILDS }, (_, i) => {
          const kept = own.builds?.[i], on = !!kept?.length && same(kept), cost = kept?.length ? buildCost(own, kept, paid) : 0, use = () => { game.edit((s) => applyBuild(s, card, i)); playSound("loot"); setAsking(null); };
          return (
            <li key={i} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 pixel-slot" style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
              <span className="flex min-w-28 flex-1 flex-col"><span>{b.slot(i + 1)}</span><span className={on ? "text-px-gold" : "text-px-dim"}>{on ? b.on : kept?.length ? b.points(spent(kept)) : b.empty}</span></span>
              {!!kept?.length && !on && <PixelButton gold disabled={!camp || cost > souls} label={`${b.slot(i + 1)}: ${cost ? b.useFor(cost.toLocaleString(locale)) : b.use}`} onClick={() => (cost ? setAsking(i) : use())}>{cost ? <>{b.use} <Soul />{cost.toLocaleString(locale)}</> : b.use}</PixelButton>}
              {!on && own.tree.length > 0 && <PixelButton label={`${b.slot(i + 1)}: ${kept?.length ? b.over : b.save}`} onClick={() => game.tidy((s) => saveBuild(s, card, i))}>{kept?.length ? b.over : b.save}</PixelButton>}
              {asking === i && !on && cost > 0 && camp && cost <= souls && <Confirm text={t.tree.swapAsk} yes={b.useFor(cost.toLocaleString(locale))} cost={cost} paid={paid} onNo={() => setAsking(null)} onYes={use} />}
            </li>
          );
        })}
      </ul>
      <p className="text-pretty text-px-dim">{b.hint}</p>
    </div>
  );
}

/** Quanto falta para o próximo nível. Conta em tempo de luta, que é o que a pessoa sente. */
export function LevelBar({ xp, thin }: { xp: number; thin?: boolean }) {
  const t = useT(IDLE), level = levelOf(xp), share = levelShare(xp);
  return (
    <span className={`block w-full bg-px-ink ring-1 ring-px-rim ${thin ? "h-1.5" : "h-3"}`} role="progressbar" aria-label={t.level.name(Math.min(TOP_LEVEL, level + 1))} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(share * 100)}>
      <span className="block h-full origin-left" style={{ backgroundColor: levelColor(level), transform: `scaleX(${share})` }} />
    </span>
  );
}

/** O que falta para o próximo nível, por extenso. */
export function LevelLeft({ xp }: { xp: number }) {
  const t = useT(IDLE);
  if (levelOf(xp) >= TOP_LEVEL) return <span className="block text-px-gold">{t.level.top}</span>;
  return <span className="block text-px-dim">{t.level.next(countdown((xpAt(levelOf(xp) + 1) - xp) * 60_000))}</span>;
}

export function NodeSheet({ node, on }: { node: TreeNode; on: boolean }) {
  const t = useT(IDLE), talent = node.talent && t.talents[node.talent], perk = Object.keys(node.perks)[0] as keyof typeof t.small, color = ARM_COLOR[node.arm];
  return (
    <>
      <div className="flex items-center gap-4">
        <img src={nodeArt(node, on ? "on" : "ready")} alt="" className="shrink-0 pixelated" style={{ width: nodeSize(node.kind), height: nodeSize(node.kind) }} />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="font-pixel-display text-pixel-title text-balance" style={{ color: onPaper(color) }}>{talent ? talent[0] : node.name ? t.named[node.name] : t.small[perk]}</h3>
          <p className="text-px-paper-dim">{t.arms[node.arm]}, {t.kinds[node.kind].toLowerCase()}</p>
        </div>
      </div>
      <p className="text-pretty">{talent ? talent[1] : <Perks perks={node.perks} />}</p>
      {talent?.[2] && <p className="text-pretty text-px-apple-dark">{t.tree.price}: {talent[2]}</p>}
    </>
  );
}

type Pose = { x: number; y: number; k: number };
export function TreeView({ tree, points, picked, onPick, onPress, wanted, goal }: { /** Só no clique, e não ao andar com as setas. */ onPress?: (id: string) => void; /** A próxima da build que o herói segue. */ wanted?: string | null; tree: string[]; points: number; picked: string | null; onPick: (id: string) => void; /** Braço ou habilidade que a ficha ao lado pediu para mostrar. */ goal: { arm: Arm } | { node: string } | null }) {
  const t = useT(IDLE), g = useT(GUIDES);
  const box = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), wood = useRef<HTMLCanvasElement>(null);
  const pose = useRef<Pose>({ x: 0, y: 0, k: 0 });
  const fit = useCallback(() => { const b = box.current!; return Math.min(b.clientWidth, b.clientHeight) / (REACH * 2 + 190); }, []);
  /** Põe o mapa no lugar pedido, sem deixar ele sumir da tela. */
  const place = useCallback((p: Pose, glide = false) => {
    const b = box.current!, w = world.current!, k = Math.max(Math.min(fit(), 1), Math.min(MAX_ZOOM, p.k)), lim = REACH * k * 0.92, room = (size: number) => Math.max(0, lim - size / 2 + 60);
    pose.current = { k, x: Math.max(-room(b.clientWidth), Math.min(room(b.clientWidth), p.x)), y: Math.max(-room(b.clientHeight), Math.min(room(b.clientHeight), p.y)) };
    w.style.transition = glide && !calm() ? "transform 220ms ease-out" : "none";
    w.style.transform = `translate(${b.clientWidth / 2 + pose.current.x}px, ${b.clientHeight / 2 + pose.current.y}px) scale(${k})`;
    w.style.setProperty("--label", String(Math.max(0.9, Math.min(2.2, 0.9 / k))));
  }, [fit]);
  /** Aproxima em volta de um ponto da tela (o cursor, os dedos ou o meio). */
  const zoom = useCallback((by: number, cx = 0, cy = 0, glide = false) => {
    const { x, y, k } = pose.current, next = Math.max(Math.min(fit(), 1), Math.min(MAX_ZOOM, k * by)), q = next / k;
    place({ k: next, x: cx - (cx - x) * q, y: cy - (cy - y) * q }, glide);
  }, [fit, place]);

  useEffect(() => {
    const b = box.current!;
    const seen = new ResizeObserver(() => { const small = b.clientWidth < 700; place(pose.current.k ? pose.current : { x: 0, y: 0, k: small ? 0.62 : Math.max(fit(), 0.5) }); });
    seen.observe(b);
    const fromMiddle = (e: { clientX: number; clientY: number }) => { const r = b.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2] as const; };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0014), ...fromMiddle(e)); };
    b.addEventListener("wheel", onWheel, { passive: false });
    // arrastar com um dedo ou o mouse, e pinça com dois; só vira arrasto depois de andar um pouco, para o clique no nó continuar valendo
    const down = new Map<number, readonly [number, number]>();
    let moved = 0;
    const onDown = (e: PointerEvent) => { if (!down.size) moved = 0; down.set(e.pointerId, fromMiddle(e)); };
    const onMove = (e: PointerEvent) => {
      const was = down.get(e.pointerId);
      if (!was) return;
      const now = fromMiddle(e), other = [...down].find(([id]) => id !== e.pointerId)?.[1];
      moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
      if (moved < 6) return;
      if (!b.hasPointerCapture(e.pointerId)) b.setPointerCapture(e.pointerId);
      down.set(e.pointerId, now);
      const p = pose.current;
      if (other) { const far = (q: readonly [number, number]) => Math.hypot(q[0] - other[0], q[1] - other[1]); zoom(far(now) / Math.max(1, far(was)), (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); }
      else place({ ...p, x: p.x + now[0] - was[0], y: p.y + now[1] - was[1] });
    };
    const onUp = (e: PointerEvent) => { down.delete(e.pointerId); };
    const onClick = (e: MouseEvent) => { if (moved >= 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } };
    b.addEventListener("pointerdown", onDown); b.addEventListener("pointermove", onMove); b.addEventListener("pointerup", onUp); b.addEventListener("pointercancel", onUp); b.addEventListener("click", onClick, true);
    return () => { seen.disconnect(); b.removeEventListener("wheel", onWheel); b.removeEventListener("pointerdown", onDown); b.removeEventListener("pointermove", onMove); b.removeEventListener("pointerup", onUp); b.removeEventListener("pointercancel", onUp); b.removeEventListener("click", onClick, true); };
  }, [fit, place, zoom]);

  useEffect(() => {
    const art = treeMap(tree), out = wood.current!;
    out.width = art.width; out.height = art.height;
    out.getContext("2d")!.drawImage(art, 0, 0);
  }, [tree]);

  useEffect(() => {
    if (!goal) return;
    const hub = treeNode("arm" in goal ? `${goal.arm}-hub1` : goal.node)!, k = Math.max(pose.current.k, 0.5);
    place({ k, x: -hub.x * k, y: -hub.y * k }, true);
  }, [goal, place]);
  /** Traz o nó para perto do meio quando ele está fora da vista. */
  const show = (n: TreeNode) => {
    const b = box.current!, { x, y, k } = pose.current, near = (at: number, size: number) => Math.abs(at) < size / 2 - 60;
    if (!near(n.x * k + x, b.clientWidth) || !near(n.y * k + y, b.clientHeight)) place({ k, x: -n.x * k, y: -n.y * k }, true);
  };
  // setas andam para o nó mais próximo naquela direção; só um nó entra na ordem do Tab
  const onKey = (e: React.KeyboardEvent, from: TreeNode) => {
    const way = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, readonly [number, number] | undefined>)[e.key];
    if (!way) return;
    e.preventDefault();
    const score = (n: TreeNode) => { const dx = n.x - from.x, dy = n.y - from.y, ahead = dx * way[0] + dy * way[1], aside = Math.abs(dx * way[1]) + Math.abs(dy * way[0]); return ahead > 4 ? ahead + aside * 2 : Infinity; };
    const next = TREE.reduce((a, n) => (score(n) < score(a) ? n : a), from);
    if (next !== from) { onPick(next.id); show(next); box.current!.querySelector<HTMLElement>(`[data-node="${next.id}"]`)?.focus({ preventScroll: true }); }
  };
  const states = useMemo(() => new Map(TREE.map((n): [string, Look] => { const b = barrier(tree, n, points); return [n.id, b === "owned" ? "on" : b === null ? "ready" : "off"]; })), [tree, points]);
  const focusable = picked ?? "MIR-root";
  return (
    <div ref={box} role="group" aria-label={t.tree.map} className="relative isolate min-h-0 flex-1 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing">
      <Texture still draw={astral} />
      <div ref={world} className="absolute top-0 left-0 size-0 origin-top-left">
        <canvas ref={wood} aria-hidden className="absolute max-w-none pixelated" style={{ left: -REACH, top: -REACH, width: REACH * 2, height: REACH * 2 }} />
        {ARM_KEYS.map((arm, a) => {
          const turn = ((-90 + a * 60) * Math.PI) / 180;
          return (
            <p key={arm} className="pointer-events-none absolute flex flex-col items-center whitespace-nowrap text-shadow-pixel" style={{ left: Math.cos(turn) * 1030, top: Math.sin(turn) * (Math.abs(Math.sin(turn)) > 0.9 ? 1096 : 1030), transformOrigin: `${50 - Math.sign(Math.round(Math.cos(turn) * 9)) * 50}% 50%`, transform: `translate(${-50 + Math.sign(Math.round(Math.cos(turn) * 9)) * 50}%, -50%) scale(var(--label))`, color: ARM_COLOR[arm] }}>
              {t.arms[arm]}<span className="text-dl-text">{t.tree.spent(spent(tree, arm), armCost[arm])}</span>
            </p>
          );
        })}
        {TREE.map((n) => {
          const look = states.get(n.id)!, size = nodeSize(n.kind), name = nodeName(t, n);
          return (
            <button key={n.id} type="button" data-node={n.id} tabIndex={n.id === focusable ? 0 : -1} aria-pressed={picked === n.id} aria-label={`${name}, ${t.arms[n.arm]}, ${t.tree.cost(n.cost)}, ${t.tree.state[look]}${wanted === n.id ? `, ${g.next}` : ""}`} title={name}
              onClick={() => { onPick(n.id); onPress?.(n.id); show(n); }} onKeyDown={(e) => onKey(e, n)}
              className={`absolute flex -translate-1/2 cursor-pointer items-center justify-center transition-[filter,scale] duration-150 before:absolute before:-inset-2.5 hover:scale-110 hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:scale-95 motion-reduce:transition-none ${picked === n.id ? "z-10 scale-115 drop-shadow-[0_0_0_#fff]" : ""}`}
              style={{ left: n.x, top: n.y, width: size, height: size }}>
              {look === "ready" && <span aria-hidden className="absolute -inset-2 animate-pulse opacity-70 motion-reduce:animate-none" style={{ background: `radial-gradient(closest-side, ${ARM_COLOR[n.arm]}, transparent)` }} />}
              {wanted === n.id && <span aria-hidden className="absolute -inset-3.5 animate-pulse border-4 border-dashed border-px-gold motion-reduce:animate-none" />}
              {picked === n.id && <span aria-hidden className="absolute -inset-2 border-4 border-dl-text" />}
              <img src={nodeArt(n, look)} alt="" draggable={false} className="relative size-full pixelated" />
            </button>
          );
        })}
      </div>
      <Texture still draw={frame} className="" />
      <div className="absolute bottom-9 left-9 flex gap-3">
        <button type="button" aria-label={t.tree.zoomOut} title={t.tree.zoomOut} onClick={() => zoom(1 / 1.4, 0, 0, true)} className={`${pixelBtn} w-11`}><Sign d="M0 4h9v2H0z" /></button>
        <button type="button" aria-label={t.tree.zoomIn} title={t.tree.zoomIn} onClick={() => zoom(1.4, 0, 0, true)} className={`${pixelBtn} w-11`}><Sign d="M4 0h2v4h4v2H6v4H4V6H0V4h4z" /></button>
        <button type="button" aria-label={t.tree.fit} title={t.tree.fit} onClick={() => place({ x: 0, y: 0, k: 0 }, true)} className={`${pixelBtn} w-11`}><Sign d="M0 0h4v2H2v2H0zM6 0h4v4H8V2H6zM0 6h2v2h2v2H0zM8 6h2v4H6V8h2z" /></button>
      </div>
    </div>
  );
}
const Sign = ({ d }: { d: string }) => <svg viewBox="0 0 10 10" aria-hidden className="size-5 fill-current" shapeRendering="crispEdges"><path d={d} /></svg>;

import { useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { lineup } from "../../lib/idle/engine";
import type { Game, View } from "../../lib/idle/game";
import { HUD_H, TEAM_H, WIDE_H } from "../../lib/idle/hud";
import { createRenderer, short, type HeroSkin } from "../../lib/idle/render";
import { usePrefs } from "../../lib/idle/prefs";
import { VIEW_H } from "../../lib/idle/scenes";
import { playSound, soundOf } from "../../lib/idle/sound";
import { ENDLESS, PLACES, spotLabel } from "../../lib/idle/places";
import { IDLE, bossName, placeNames, runSpot } from "../../lib/idle/text";
import { lookTier, rarityOf, slotFrame } from "../../lib/idle/view";
import { cosmetic } from "../../lib/idle/cosmetics";
import { lookIcon } from "../../lib/idle/sprites";
import { bagRoom, copiesOf } from "../../lib/idle/save";
import { Backpack } from "./DrawerTab";
import { PackDialog } from "./PackDialog";
import { Iron, ItemIcon, ItemName, PixelButton, Shard } from "./pixel";

/** Largura das placas do menu, com o respiro delas. */
const MENU = 144;

/**
 * O palco, numa moldura de pixel. Onda, vida, carga do especial, almas e recorde são desenhados
 * nele, em pixels (lib/idle/hud.ts); aqui ficam a versão para leitor de tela e o acampamento, que tem botão.
 */
export function Stage({ game, view, skins, names, levels, shares, aside, menu = false, full, mini, onHero }: { game: Game; view: View; skins: HeroSkin[]; names: string[]; aside: boolean; /** Placas do menu abertas por cima do palco, à direita. */ menu?: boolean; /** Nível da carta de cada vaga; recruta não tem. */ levels: (number | undefined)[]; /** Quanto da barra de nível já encheu, de 0 a 1. */ shares: (number | undefined)[]; /** Em tela cheia, o palco toma a altura toda. */ full: boolean; /** Na janelinha por cima dos outros programas: toma ela inteira, com os números maiores. */ mini?: boolean; /** Clicou num herói da barra: abre a ficha da vaga dele. */ onHero?: (slot: number) => void }) {
  const t = useT(IDLE);
  const less = usePrefs().calm, calm = !!useReducedMotion() || less;
  const ref = useRef<HTMLCanvasElement>(null);
  const { goal: aim } = view, goal = aim && t.goal[aim.kind](t.waves(aim.left));
  const live = useRef({ skins, names, levels, shares, aside, menu, goal });
  useEffect(() => { live.current = { skins, names, levels, shares, aside, menu, goal }; }, [skins, names, levels, shares, aside, menu, goal]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // na janelinha, os quadros, o relógio e a visibilidade são os dela: a página pode estar escondida atrás
    const doc = el.ownerDocument, win = doc.defaultView!;
    const renderer = createRenderer(el, { calm, mini, text: { boss: (kind: string) => bossName(t, kind), theft: (n: string) => `-${n} ${t.souls.toLocaleLowerCase()}`, skills: t.skills, exposed: t.exposed, cut: t.cut, taunt: t.taunt, rebirth: t.rebirth, returned: t.returned, level: t.level.up, omen: t.omen, rares: t.rares, hud: { wave: t.wave, scenes: placeNames(t), best: t.best, souls: t.souls, waves: t.waves, level: t.level.name, lv: t.sheet.short } } });
    let raf = 0, last = win.performance.now(), sim = game.getSim();
    const loop = (now: number) => {
      // o horário do primeiro quadro pode ser um pouco antes do início: nunca anda para trás
      const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, gap);
      last = now;
      // navegador lento ou janela coberta: a luta segue o relógio de verdade, só o desenho perde quadros
      if (gap >= 5) { game.leave(); game.catchUp(gap); }
      const events = game.advance(gap >= 5 ? 0 : gap);
      if (sim !== game.getSim()) { sim = game.getSim(); renderer.reset(); }
      const heroes = sim.units;
      for (const e of events) { const key = soundOf(e, (id) => heroes.some((u) => u.id === id && u.side === "hero")); if (key) playSound(key); }
      const { far, endless, souls } = game.save;
      renderer.frame(sim, events, dt, live.current.skins, { best: sim.place === ENDLESS ? String(endless ?? 0) : spotLabel(far ?? 0), souls, names: live.current.names, levels: live.current.levels, shares: live.current.shares, goal: live.current.goal ?? undefined, covered: live.current.aside && win.matchMedia("(min-width: 80rem)").matches ? 496 / el.clientWidth : 0, menu: live.current.menu && win.matchMedia("(min-width: 80rem)").matches ? MENU / el.clientWidth : 0 });
      raf = win.requestAnimationFrame(loop);
    };
    raf = win.requestAnimationFrame(loop);
    // aba escondida não desenha, mas a luta segue: um relógio joga o que passou (o navegador o deixa correr a cada segundo e, depois de um tempo, a cada minuto)
    let hiddenAt = doc.hidden ? Date.now() : 0;
    const play = () => { if (hiddenAt) { const now = Date.now(); game.catchUp((now - hiddenAt) / 1000); hiddenAt = now; } };
    const timer = win.setInterval(play, 1000);
    const onVisible = () => {
      if (doc.hidden) { game.leave(); hiddenAt = Date.now(); return; }
      play();
      hiddenAt = 0;
      last = win.performance.now();
    };
    doc.addEventListener("visibilitychange", onVisible);
    return () => { win.cancelAnimationFrame(raf); win.clearInterval(timer); doc.removeEventListener("visibilitychange", onVisible); };
  }, [game, calm, t, mini]);

  // os heróis são desenhados no palco; por cima de cada placa fica um botão de verdade. A forma da barra segue a mesma regra de render.ts
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const eye = new ResizeObserver(([e]) => { if (e.contentRect.height) setWide(e.contentRect.width / e.contentRect.height > 1.5); });
    eye.observe(el);
    return () => eye.disconnect();
  }, []);
  const whole = VIEW_H + (wide ? WIDE_H : HUD_H);

  const locale = useLocale(), { boss, save, run } = view, camp = view.phase === "dead", at = runSpot(t, run), [pack, setPack] = useState(false), room = bagRoom(save), last = view.loot.at(-1)?.uid;
  return (
    <section data-stage={mini ? undefined : ""} aria-label={t.field} className={mini ? "relative size-full" : `pixel-panel relative aspect-225/253 w-full sm:aspect-320/253 xl:aspect-auto xl:max-h-none ${full ? "max-h-[calc(100dvh-6.5rem)] xl:h-[calc(100dvh-1rem)]" : "max-h-[max(20rem,calc(100dvh-9rem))] xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]"}`} style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} role="img" aria-label={t.field} className="absolute inset-0 size-full" />

      <dl className="sr-only">
        <dt>{t.wave(view.wave)}</dt><dd>{t.scenes[view.scene]}</dd>
        <dt>{t.best}</dt><dd>{view.place === ENDLESS ? t.wave(save.endless ?? 0) : spotLabel(save.far ?? 0)}</dd>
        <dt>{t.souls}</dt><dd>{save.souls}{goal && !camp && `. ${goal}`}</dd>
        {names.map((name, i) => levels[i] && <Fragment key={i}><dt>{name}</dt><dd>{t.level.name(levels[i])}, {Math.floor((shares[i] ?? 0) * 100)}%</dd></Fragment>)}
        {boss && <><dt>{bossName(t, boss.key)}</dt><dd>{Math.round((boss.hp / boss.maxHp) * 100)}%{boss.maxShield > 0 && `, ${t.shield} ${Math.round((boss.shield / boss.maxShield) * 100)}%`}</dd></>}
      </dl>
      <p role="status" className="sr-only">{camp ? "" : view.omen && !boss ? t.omen : view.rare && !boss ? t.rares[view.rare] : ""}</p>

      {onHero && !(camp && wide) && (
        <div className={`absolute left-1 grid grid-cols-3 gap-1 ${menu ? "right-37" : "right-1"}`} style={{ top: `${(VIEW_H / whole) * 100}%`, height: `${((wide ? WIDE_H : TEAM_H) / whole) * 100}%` }}>
          {lineup(game.getSim()).map((u) => (
            <button key={u.slot} type="button" aria-haspopup="dialog" aria-label={t.sheet.open(names[u.slot] ?? "")} title={t.sheet.open(names[u.slot] ?? "")} onClick={() => onHero(u.slot)}
              className="cursor-pointer transition-colors hover:bg-px-gold/15 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-zinc-100 active:bg-px-gold/30" />
          ))}
        </div>
      )}

      {!camp && !view.victory && (
        <ul className="absolute top-1/3 left-3 flex flex-col gap-3" aria-live="polite">
          {view.found.map(({ id, key, souls }) => { const look = cosmetic(key)!, tier = lookTier(look); return (
            <li key={`look${id}`} className="flex items-center gap-3 py-1 pr-3 pl-1 pixel-slot" {...slotFrame(tier.c)}>
              <span className="flex size-22 items-center justify-center overflow-hidden"><img src={lookIcon(look)} alt="" className="size-22 max-w-none pixelated" /></span>
              <span className="flex flex-col font-pixel text-pixel"><span className="text-px-gold">{souls ? t.look.again(short(souls)) : t.look.fresh}</span><span style={{ color: tier.c }}>{t.looks[key]}</span><span className="text-dl-text">{tier.name}</span></span>
            </li>
          ); })}
          {view.loot.map((item) => (
            <li key={item.uid} className="flex items-center gap-2 py-1 pr-3 pl-1 pixel-slot" {...slotFrame(rarityOf(item.rarity).c)}>
              <ItemIcon item={item} className="size-9" />
              <span className="flex flex-col font-pixel text-pixel"><span style={{ color: rarityOf(item.rarity).c }}><ItemName item={item} /></span><span className="text-dl-text">{t.store.have(copiesOf(save, item.def).all)}</span></span>
            </li>
          ))}
        </ul>
      )}

      {/* a mochila recolhe tudo sozinha; aberta, a luta segue atrás. A cada item que entra, ela dá um pulo */}
      {(!camp || mini) && (
        <div style={{ bottom: `calc(${(1 - VIEW_H / whole) * 100}% + 0.5rem)` }} className="absolute left-2 flex flex-col items-start font-pixel text-pixel text-dl-text text-shadow-pixel max-sm:flex-row-reverse max-sm:items-center max-sm:gap-4">
          {/* o que o desmanche rende, à vista durante a luta; a cada ganho o número dá um pulo */}
          <dl className="flex flex-col gap-1.5 max-sm:flex-row max-sm:gap-4">
            {([[t.ore.iron, save.iron ?? 0, Iron], [t.ore.shard, save.shards ?? 0, Shard]] as const).map(([name, n, Icon]) => (
              <div key={name} title={`${name}: ${n.toLocaleString(locale)}. ${t.ore.from}`} className="grid grid-cols-[2.25rem_auto] items-center gap-2 max-sm:flex"><dt className="flex justify-center drop-shadow-pixel sm:[&>svg]:h-5.25"><Icon /><span className="sr-only">{name}</span></dt><dd key={n} className="transition-transform duration-300 motion-safe:starting:-translate-y-1.5">{n.toLocaleString(locale)}</dd></div>
            ))}
          </dl>
          <button type="button" aria-haspopup="dialog" aria-label={t.pack.open(save.bag.length, room)} title={t.pack.open(save.bag.length, room)} onClick={() => setPack(true)}
            className="group grid min-h-11 cursor-pointer grid-cols-[2.25rem_auto] items-center gap-2 text-left transition-[filter] text-shadow-pixel hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90">
            <span key={last} className="drop-shadow-pixel transition-transform duration-300 group-hover:-translate-y-0.5 motion-safe:starting:-translate-y-3 motion-safe:starting:scale-125"><Backpack /></span>
            <span className={save.bag.length >= room ? "text-amber-200" : ""}>{save.bag.length}/{room}</span>
          </button>
        </div>
      )}
      {pack && <PackDialog game={game} view={view} onClose={() => setPack(false)} />}

      {view.victory && (
        <div className="absolute inset-x-0 top-0 flex h-[71%] flex-col items-center justify-center gap-4 bg-px-ink/85 px-4 text-center xl:hidden">
          <p className="font-pixel-display text-pixel-title text-balance text-px-gold text-shadow-pixel sm:text-pixel-hero">{t.outcome.won(t.scenes[PLACES[view.victory.place].scene])}</p>
          <PixelButton gold className="px-5" onClick={() => game.goOn()}>{t.outcome.go}</PixelButton>
          {mini && <p aria-hidden className="font-pixel text-pixel text-dl-text text-shadow-pixel">{t.outcome.soon(view.victory.left)}</p>}
        </div>
      )}

      {/* no celular o palco é baixo: aqui fica só o aviso, e o resumo vem logo embaixo */}
      {camp && (
        <div className="absolute inset-x-0 top-0 flex h-[71%] flex-col items-center justify-center gap-4 px-4 text-center xl:hidden">
          <p className="font-pixel-display text-pixel-title text-balance text-dl-text text-shadow-pixel sm:text-pixel-hero">{view.home ? t.home.title : run.quit ? t.quit(at) : t.fell(at)}</p>
          <PixelButton gold className="px-5" onClick={() => (!mini ? game.goHome() : view.home ? game.start() : game.again())}>{!mini ? t.home.go : view.home ? t.home.start : t.home.again}</PixelButton>
        </div>
      )}
    </section>
  );
}

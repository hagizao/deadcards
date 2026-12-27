import { useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef } from "react";
import { useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { createRenderer, short, type HeroSkin } from "../../lib/idle/render";
import { usePrefs } from "../../lib/idle/prefs";
import { playSound, soundOf } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { lookTier, rarityOf } from "../../lib/idle/view";
import { cosmetic } from "../../lib/idle/cosmetics";
import { lookIcon } from "../../lib/idle/sprites";
import { ItemIcon, ItemName, PixelButton } from "./pixel";

/**
 * O palco, numa moldura de pixel. Onda, vida, carga do especial, almas e recorde são desenhados
 * nele, em pixels (lib/idle/hud.ts); aqui ficam a versão para leitor de tela e o acampamento, que tem botão.
 */
export function Stage({ game, view, skins, names, powers, aside, full }: { game: Game; view: View; skins: HeroSkin[]; names: string[]; /** Poder de cada vaga, já escrito. */ powers: string[]; aside: boolean; /** Em tela cheia, o palco toma a altura toda. */ full: boolean }) {
  const t = useT(IDLE);
  const less = usePrefs().calm, calm = !!useReducedMotion() || less;
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ skins, names, powers, aside });
  useEffect(() => { live.current = { skins, names, powers, aside }; }, [skins, names, powers, aside]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const renderer = createRenderer(el, { calm, text: { bosses: t.bosses, skills: t.skills, exposed: t.exposed, cut: t.cut, returned: t.returned, omen: t.omen, rares: t.rares, hud: { wave: t.wave, scenes: t.scenes, best: t.best, souls: t.souls, waves: t.waves } } });
    let raf = 0, last = performance.now(), sim = game.getSim();
    const loop = (now: number) => {
      // o horário do primeiro quadro pode ser um pouco antes do início: nunca anda para trás
      const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, gap);
      last = now;
      // navegador lento ou janela coberta: a luta segue o relógio de verdade, só o desenho perde quadros
      if (gap >= 5) game.catchUp(gap);
      const events = game.advance(gap >= 5 ? 0 : gap);
      if (sim !== game.getSim()) { sim = game.getSim(); renderer.reset(); }
      const heroes = sim.units;
      for (const e of events) { const key = soundOf(e, (id) => heroes.some((u) => u.id === id && u.side === "hero")); if (key) playSound(key); }
      const { best, souls } = game.save;
      renderer.frame(sim, events, dt, live.current.skins, { best, souls, names: live.current.names, powers: live.current.powers, covered: live.current.aside && matchMedia("(min-width: 80rem)").matches ? 496 / el.clientWidth : 0 });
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
    <section aria-label={t.field} className={`pixel-panel relative aspect-225/253 w-full sm:aspect-320/253 xl:aspect-auto ${full ? "xl:h-[calc(100dvh-1rem)]" : "xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]"}`} style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} role="img" aria-label={t.field} className="absolute inset-0 size-full" />

      <dl className="sr-only">
        <dt>{t.wave(view.wave)}</dt><dd>{t.scenes[view.scene]}</dd>
        <dt>{t.best}</dt><dd>{save.best}</dd>
        <dt>{t.souls}</dt><dd>{save.souls}</dd>
        {names.map((name, i) => <Fragment key={i}><dt>{name}, {t.power}</dt><dd>{powers[i]}</dd></Fragment>)}
        {boss && <><dt>{t.bosses[boss.key]}</dt><dd>{Math.round((boss.hp / boss.maxHp) * 100)}%{boss.maxShield > 0 && `, ${t.shield} ${Math.round((boss.shield / boss.maxShield) * 100)}%`}</dd></>}
      </dl>
      <p role="status" className="sr-only">{camp ? "" : view.omen && !boss ? t.omen : view.rare && !boss ? t.rares[view.rare] : ""}</p>

      {!camp && (
        <ul className="absolute top-1/3 left-3 flex flex-col gap-3" aria-live="polite">
          {view.found.map(({ id, key, souls }) => { const look = cosmetic(key)!, tier = lookTier(look); return (
            <li key={`look${id}`} className="flex items-center gap-3 py-1 pr-3 pl-1 pixel-slot" style={{ "--px-edge": tier.c, "--px-tint": tier.c } as React.CSSProperties}>
              <span className="flex size-22 items-center justify-center overflow-hidden"><img src={lookIcon(look)} alt="" className="size-22 max-w-none pixelated" /></span>
              <span className="flex flex-col font-pixel text-pixel"><span className="text-px-gold">{souls ? t.look.again(short(souls)) : t.look.fresh}</span><span style={{ color: tier.c }}>{t.looks[key]}</span><span className="text-dl-text">{tier.name}</span></span>
            </li>
          ); })}
          {view.loot.map((item) => (
            <li key={item.uid} className="flex items-center gap-2 py-1 pr-3 pl-1 pixel-slot" style={{ "--px-edge": rarityOf(item.rarity).c, "--px-tint": rarityOf(item.rarity).c } as React.CSSProperties}>
              <ItemIcon item={item} className="size-9" />
              <span className="font-pixel text-pixel" style={{ color: rarityOf(item.rarity).c }}><ItemName item={item} /></span>
            </li>
          ))}
        </ul>
      )}

      {/* no celular o palco é baixo: aqui fica só o aviso, e o resumo vem logo embaixo */}
      {camp && (
        <div className="absolute inset-x-0 top-0 flex h-[71%] flex-col items-center justify-center gap-4 px-4 text-center xl:hidden">
          <p className="font-pixel-display text-pixel-title text-balance text-dl-text text-shadow-pixel sm:text-pixel-hero">{run.quit ? t.quit(run.to) : t.fell(run.to)}</p>
          <PixelButton gold className="px-5" onClick={() => game.start()}>{t.back}</PixelButton>
        </div>
      )}
    </section>
  );
}

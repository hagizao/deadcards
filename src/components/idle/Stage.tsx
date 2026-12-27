import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { createRenderer, short, type HeroSkin } from "../../lib/idle/render";
import { IDLE } from "../../lib/idle/text";
import { rarityOf } from "../../lib/idle/view";
import { ItemIcon, ItemName, PixelButton } from "./pixel";

/**
 * O palco, numa moldura de pixel. Onda, vida, carga do especial, almas e recorde são desenhados
 * nele, em pixels (lib/idle/hud.ts); aqui ficam a versão para leitor de tela e o acampamento, que tem botão.
 */
export function Stage({ game, view, skins, names, aside, onTeam }: { game: Game; view: View; skins: HeroSkin[]; names: string[]; aside: boolean; onTeam: () => void }) {
  const t = useT(IDLE);
  const calm = !!useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ skins, names, aside });
  useEffect(() => { live.current = { skins, names, aside }; }, [skins, names, aside]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const renderer = createRenderer(el, { calm, text: { bosses: t.bosses, skills: t.skills, exposed: t.exposed, cut: t.cut, returned: t.returned, omen: t.omen, rares: t.rares, hud: { wave: t.wave, scenes: t.scenes, best: t.best, souls: t.souls, run: t.run, waves: t.waves } } });
    let raf = 0, last = performance.now(), sim = game.getSim();
    const loop = (now: number) => {
      // o horário do primeiro quadro pode ser um pouco antes do início: nunca anda para trás
      const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, gap);
      last = now;
      // navegador lento ou janela coberta: a luta segue o relógio de verdade, só o desenho perde quadros
      if (gap >= 5) game.catchUp(gap);
      const events = game.advance(gap >= 5 ? 0 : gap);
      if (sim !== game.getSim()) { sim = game.getSim(); renderer.reset(); }
      const { best, souls, runs } = game.save;
      renderer.frame(sim, events, dt, live.current.skins, { best, souls, runs, names: live.current.names, covered: live.current.aside && matchMedia("(min-width: 80rem)").matches ? 496 / el.clientWidth : 0 });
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
    <section aria-label={t.field} className="pixel-panel relative aspect-225/242 w-full sm:aspect-320/242 xl:aspect-auto xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]" style={{ "--px-frame": "var(--color-px-gold)" } as React.CSSProperties}>
      <canvas ref={ref} role="img" aria-label={t.field} className="absolute inset-0 size-full" />

      <dl className="sr-only">
        <dt>{t.wave(view.wave)}</dt><dd>{t.scenes[view.scene]}</dd>
        <dt>{t.best}</dt><dd>{save.best}</dd>
        <dt>{t.souls}</dt><dd>{save.souls}</dd>
        <dt>{t.run}</dt><dd>{save.runs}</dd>
        {boss && <><dt>{t.bosses[boss.key]}</dt><dd>{Math.round((boss.hp / boss.maxHp) * 100)}%{boss.maxShield > 0 && `, ${t.shield} ${Math.round((boss.shield / boss.maxShield) * 100)}%`}</dd></>}
      </dl>
      <p role="status" className="sr-only">{camp ? "" : view.omen && !boss ? t.omen : view.rare && !boss ? t.rares[view.rare] : ""}</p>

      {!camp && (
        <ul className="absolute top-1/3 left-3 flex flex-col gap-3" aria-live="polite">
          {view.loot.map((item) => (
            <li key={item.uid} className="flex items-center gap-2 py-1 pr-3 pl-1 pixel-slot" style={{ "--px-edge": rarityOf(item.rarity).c, "--px-tint": rarityOf(item.rarity).c } as React.CSSProperties}>
              <ItemIcon item={item} className="size-9" />
              <span className="font-pixel text-pixel" style={{ color: rarityOf(item.rarity).c }}><ItemName item={item} /></span>
            </li>
          ))}
        </ul>
      )}

      {camp && (
        <div className={`absolute inset-x-0 top-0 flex h-[74%] flex-col items-center justify-center gap-3 px-4 text-center sm:gap-4 xl:h-[85%] ${aside ? "xl:right-124" : ""}`}>
          <p className="font-pixel-display text-pixel-title text-balance text-dl-text text-shadow-pixel sm:text-pixel-hero">{t.fell(run.to)}</p>
          <p className="font-pixel text-pixel text-balance text-dl-text text-shadow-pixel">{run.bossDown > 0 && <strong className="font-normal text-px-gold">{t.bossDown}. </strong>}{t.summary(run.items, short(run.souls))}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <PixelButton gold className="px-5" onClick={() => game.start()}>{t.back}</PixelButton>
            {!aside && <PixelButton className="px-5 max-xl:hidden" onClick={onTeam}>{t.showCards}</PixelButton>}
          </div>
        </div>
      )}
    </section>
  );
}

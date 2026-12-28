import { useEffect, useRef, useState } from "react";
import type { Lang } from "../lib/i18n";
import { WIDGET_PATH, type LivePhase, type WidgetGet } from "../lib/idle/live";
import { Viewer } from "../lib/idle/liveRun";
import { createRenderer } from "../lib/idle/render";
import { stageText } from "../lib/idle/stageText";
import { IDLE, runSpot } from "../lib/idle/text";
import { WIDGET } from "../lib/idle/widgetText";

/** Com a run andando sozinha, basta conferir de vez em quando; parado, a próxima precisa aparecer logo. */
const CALM = 15_000, SOON = 5000;
type Screen = { phase: LivePhase | "gone" | null; lang: Lang; place: number; wave: number };
const browser = (): Lang => { const l = navigator.language.slice(0, 2); return l === "pt" || l === "es" ? l : "en"; };

/** Página que vai como fonte de navegador no OBS: só o palco da run e, entre uma e outra, como a última terminou. */
export default function Widget({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null), [screen, setScreen] = useState<Screen>(() => ({ phase: null, lang: browser(), place: 0, wave: 1 }));
  const { phase, lang } = screen;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    document.documentElement.lang = lang;
    document.title = WIDGET[lang].title;
    const viewer = new Viewer(), text = stageText(IDLE[lang]), renderer = createRenderer(el, { calm: matchMedia("(prefers-reduced-motion: reduce)").matches, mini: true, text });
    let raf = 0, last = performance.now(), rev = 0, timer: ReturnType<typeof setTimeout>, on = true;
    const show = (next: Partial<Screen>) => setScreen((s) => (Object.entries(next).some(([k, v]) => s[k as keyof Screen] !== v) ? { ...s, ...next } : s));

    const pull = async () => {
      let wait = SOON;
      try {
        const res = await fetch(`${WIDGET_PATH}/${id}?rev=${rev}`, { signal: AbortSignal.timeout(8000) });
        if (!on) return;
        if (res.status === 404) { viewer.sim = viewer.live = null; rev = 0; show({ phase: "gone" }); wait = 60_000; }
        else if (res.ok) {
          const got = (await res.json()) as WidgetGet;
          if (!on) return;
          if (got.live) {
            // o idioma refaz o palco inteiro, que busca a foto de novo
            if (got.live.lang !== lang) { show({ lang: got.live.lang }); return; }
            if (viewer.take(got.live, got.age)) renderer.reset();
            last = performance.now();
          } else if (got.live === null) show({ phase: null });
          rev = got.rev;
        }
      } catch { /* sem rede ou foto estragada: segue com o que tem e tenta de novo */ }
      if (on) timer = setTimeout(() => void pull(), viewer.phase === "run" ? CALM : wait);
    };
    const loop = (now: number) => {
      const gap = Math.max(0, (now - last) / 1000), { live } = viewer;
      last = now;
      const events = viewer.advance(gap), { sim } = viewer;
      if (sim && live) {
        renderer.frame(sim, events, Math.min(0.1, gap), live.skins, { best: live.best, souls: live.souls, names: live.names, levels: live.levels.map((n) => n ?? undefined), shares: live.shares.map((n) => n ?? undefined) });
        show({ phase: viewer.phase, place: sim.place, wave: Math.max(1, sim.wave) });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    void pull();
    return () => { on = false; cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [id, lang]);

  const t = WIDGET[lang], g = IDLE[lang], at = runSpot(g, { place: screen.place, to: screen.wave });
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-px-ink">
      <canvas ref={ref} role="img" aria-label={t.title} className="absolute inset-0 size-full" />
      {phase !== "run" && (
        <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-px-ink/60 p-4 text-center font-pixel text-pixel text-dl-text text-shadow-pixel">
          {(phase === "won" || phase === "lost") && <p className={`font-pixel-display text-pixel-title text-balance ${phase === "won" ? "text-px-gold" : "text-px-apple-light"}`}>{phase === "won" ? t.won : g.fell(at)}</p>}
          <p className="text-balance">{phase === "gone" ? t.gone : phase === "off" ? t.off : phase === null ? t.idle : t.next}</p>
        </div>
      )}
    </main>
  );
}

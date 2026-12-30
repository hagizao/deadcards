import { useEffect, useRef, useState } from "react";
import type { Lang } from "../lib/i18n";
import { drawHideout } from "../lib/idle/hideoutArt";
import { WIDGET_PATH, type LivePhase, type WidgetGet } from "../lib/idle/live";
import { Viewer } from "../lib/idle/liveRun";
import { createRenderer } from "../lib/idle/render";
import { VIEW_H } from "../lib/idle/scenes";
import { stageText } from "../lib/idle/stageText";
import { IDLE, runSpot } from "../lib/idle/text";
import { WIDGET } from "../lib/idle/widgetText";

/** Com a run andando sozinha, basta conferir de vez em quando; parado, a próxima precisa aparecer logo. */
const CALM = 15_000, SOON = 5000;
type Screen = { phase: LivePhase | "gone" | null; lang: Lang; place: number; wave: number; best: string };
const browser = (): Lang => { const l = navigator.language.slice(0, 2); return l === "pt" || l === "es" ? l : "en"; };
/** A onda aparece, a menos que o link diga que não. */
const showWave = () => new URLSearchParams(location.search).get("wave") !== "0";

/** Página que vai como fonte de navegador no OBS, com o fundo transparente: o chão e os bonecos da run e, entre uma e outra, o time no Esconderijo. */
export default function Widget({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null), rest = useRef<HTMLCanvasElement>(null);
  const [screen, setScreen] = useState<Screen>(() => ({ phase: null, lang: browser(), place: 0, wave: 1, best: "" }));
  const { phase, lang, best } = screen;

  // o fundo escuro do site taparia a live
  useEffect(() => { for (const el of [document.documentElement, document.body]) el.style.background = "transparent"; }, []);

  useEffect(() => {
    const el = ref.current, home = rest.current;
    if (!el || !home) return;
    document.documentElement.lang = lang;
    document.title = WIDGET[lang].title;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, viewer = new Viewer(), text = stageText(IDLE[lang]), renderer = createRenderer(el, { calm, mini: true, clear: { wave: showWave() }, text });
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
    /** O time parado no Esconderijo, com a mesma escala da luta. */
    const camp = (skins: NonNullable<Viewer["live"]>["skins"], roles: { position: string }[], t: number) => {
      const { width, height } = home.getBoundingClientRect(), vw = Math.max(200, Math.round((VIEW_H * width) / Math.max(1, height)));
      if (home.width !== vw || home.height !== VIEW_H) { home.width = vw; home.height = VIEW_H; }
      const g = home.getContext("2d")!;
      g.imageSmoothingEnabled = false; g.clearRect(0, 0, vw, VIEW_H);
      drawHideout(g, vw, VIEW_H, t, { skins, roles, sign: ["", ""], calm, cover: 0, clear: true });
    };
    const loop = (now: number) => {
      const gap = Math.max(0, (now - last) / 1000), { live } = viewer;
      last = now;
      const events = viewer.advance(gap), { sim } = viewer;
      if (sim && live) {
        if (viewer.phase === "rest" || viewer.phase === "off") camp(live.skins, sim.units.filter((u) => u.side === "hero").sort((a, b) => a.slot - b.slot).map((u) => ({ position: u.role })), now / 1000);
        else renderer.frame(sim, events, Math.min(0.1, gap), live.skins, { best: live.best, souls: live.souls, names: live.names, levels: live.levels.map((n) => n ?? undefined), shares: live.shares.map((n) => n ?? undefined) });
        show({ phase: viewer.phase, place: sim.place, wave: Math.max(1, sim.wave), best: live.best });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    void pull();
    return () => { on = false; cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [id, lang]);

  const t = WIDGET[lang], g = IDLE[lang], at = runSpot(g, { place: screen.place, to: screen.wave });
  const resting = phase === "rest" || phase === "off", lost = phase === "lost";
  return (
    <main className="relative h-dvh w-full overflow-hidden font-pixel text-pixel text-dl-text text-shadow-pixel">
      {/* time caído: a rua perde a cor, para dar para ver de relance na live */}
      <canvas ref={ref} role="img" aria-label={t.title} className={`absolute inset-0 size-full transition-[filter] duration-700 motion-reduce:transition-none ${lost ? "brightness-50 grayscale" : ""} ${resting || phase === "gone" ? "hidden" : ""}`} />
      <canvas ref={rest} aria-hidden className={`absolute inset-0 size-full pixelated ${resting ? "" : "hidden"}`} />
      <div role="status">
        {lost && (
          <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 border-y-4 border-px-apple bg-px-ink/85 p-3 text-center transition-[scale,opacity] duration-300 motion-reduce:transition-none starting:scale-125 starting:opacity-0">
            <p className="font-pixel-display text-pixel-hero text-px-apple-light">{t.fell}</p>
            <p>{at}</p>
          </div>
        )}
        {phase === "won" && <p className="absolute inset-x-0 top-1/4 text-center font-pixel-display text-pixel-hero text-px-gold">{t.won}</p>}
        {resting && (
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-baseline justify-center gap-x-4 bg-px-ink/85 px-4 py-2 text-center">
            <p className="font-pixel-display text-pixel-title text-px-gold">{phase === "off" ? t.off : t.rest}</p>
            {best && <p>{g.best}: {best}</p>}
          </div>
        )}
        {(phase === null || phase === "gone") && <p className="absolute inset-x-0 bottom-0 bg-px-ink/85 p-3 text-center text-balance">{phase === "gone" ? t.gone : t.idle}</p>}
      </div>
    </main>
  );
}

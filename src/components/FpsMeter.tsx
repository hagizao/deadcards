import { useEffect, useState } from "react";
import { strings, useT } from "../lib/i18n";
import { fxLevel, onFps, setFxLevel } from "../lib/perf";

const S = strings({
  pt: { title: "Quadros por segundo", levels: ["Completo", "Leve", "Mínimo"], hint: "Alt+Shift+F esconde", measuring: "medindo…" },
  en: { title: "Frames per second", levels: ["Full", "Light", "Minimal"], hint: "Alt+Shift+F hides", measuring: "measuring…" },
  es: { title: "Cuadros por segundo", levels: ["Completo", "Ligero", "Mínimo"], hint: "Alt+Shift+F oculta", measuring: "midiendo…" },
});

/**
 * Medidor de FPS só para admin: Alt+Shift+F mostra no canto da tela os quadros por segundo (medidos com cartas na tela)
 * e o nível de efeitos, que dá para trocar na mão para comparar.
 */
export function FpsMeter() {
  const t = useT(S);
  const [open, setOpen] = useState(false);
  const [fps, setFps] = useState(0);
  const [fx, setFx] = useState(fxLevel);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.altKey && e.shiftKey && e.code === "KeyF") setOpen((o) => !o); };
    window.addEventListener("keydown", key);
    const off = onFps((level, f) => { setFx(level); setFps(f); });
    return () => { window.removeEventListener("keydown", key); off(); };
  }, []);

  if (!open) return null;
  const tone = !fps ? "text-zinc-400" : fps >= 55 ? "text-emerald-300" : fps >= 45 ? "text-amber-300" : "text-red-300";
  return (
    <div className="noir-glass-strong fixed right-3 bottom-20 z-50 flex flex-col gap-2 rounded-xl p-3 text-xs text-zinc-300 sm:bottom-3" role="status" aria-label={t.title}>
      <p className="flex items-baseline gap-1.5">
        <b className={`font-display text-2xl leading-none ${tone}`}>{fps || "—"}</b>
        <span>{fps ? "FPS" : t.measuring}</span>
      </p>
      <div className="flex gap-1">
        {t.levels.map((name, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={fx === i}
            onClick={() => setFxLevel(i)}
            className="min-h-11 cursor-pointer rounded-md bg-zinc-900/80 px-2 font-bold text-zinc-300 transition hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80 aria-pressed:bg-zinc-100 aria-pressed:text-zinc-950 sm:min-h-8"
          >
            {name}
          </button>
        ))}
      </div>
      <p className="text-zinc-500">{t.hint}</p>
    </div>
  );
}

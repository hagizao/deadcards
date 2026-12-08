const OUTER = "M12 2.5c1.2 3.8 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.6 1.2-4.2 2.5-5.5.3 1.8 1.2 2.9 2.6 3.1C11 8.4 11 5.6 12 2.5z";
const MID = "M12 7.5c.9 2.6 3.6 4.1 3.6 7.3a3.6 3.6 0 0 1-7.2 0c0-1.7.8-2.8 1.6-3.6.2 1.2.8 1.9 1.7 2.1C11.3 11.7 11.4 9.7 12 7.5z";
const CORE = "M12 12c.6 1.6 2.4 2.6 2.4 4.6a2.4 2.4 0 0 1-4.8 0c0-1 .5-1.8 1.1-2.3.2.6.6 1 1 1.1C11.6 14.3 11.7 13.2 12 12z";

/** Nível do foguinho pela sequência: 3 dias acende, 5 pega fogo, 7 ou mais arde (e anima). */
const flameLevel = (days: number): 0 | 1 | 2 | 3 => (days >= 7 ? 3 : days >= 5 ? 2 : days >= 3 ? 1 : 0);

/** Foguinho da sequência do resgate diário, em três níveis. Decorativo: o número vai no texto ao lado. */
export function StreakFlame({ days }: { days: number }) {
  const lvl = flameLevel(days);
  if (lvl === 0) return null;
  if (lvl === 1) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 text-amber-200/80">
        <path d={OUTER} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lvl === 2) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 shrink-0 drop-shadow-[0_0_4px_rgb(251_191_36/0.55)]">
        <path d={OUTER} className="fill-amber-400" />
        <path d={CORE} className="fill-amber-100" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 streak-flame drop-shadow-[0_0_7px_rgb(249_115_22/0.75)]">
      <path d={OUTER} className="fill-orange-500" />
      <path d={MID} className="fill-amber-400" />
      <path d={CORE} className="streak-core fill-amber-100" />
    </svg>
  );
}

import { useEffect, useState } from "react";

/** A hora, de segundo em segundo, para contagens na tela. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  return now;
}
/** Quanto falta, em horas e minutos; na última hora, em minutos e segundos. */
export function countdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000)), two = (n: number) => String(n).padStart(2, "0"), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
  return h ? `${h}h ${two(m)}min` : `${m}min ${two(s % 60)}s`;
}

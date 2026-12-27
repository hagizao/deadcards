import { useSyncExternalStore } from "react";

/** Ajustes do jogo, guardados neste aparelho e separados do progresso: recomeçar do zero não mexe neles. */
export type Prefs = { sound: boolean; /** 0 a 10. */ volume: number; /** Sem tremor de tela nem partículas. */ calm: boolean };
const KEY = "cardslock-idle-prefs", BASE: Prefs = { sound: true, volume: 5, calm: false };

export function parsePrefs(raw: string | null): Prefs {
  try {
    const p = JSON.parse(raw ?? "") as Partial<Prefs> | null, v = Number(p?.volume ?? BASE.volume);
    return { sound: p?.sound !== false, volume: Number.isFinite(v) ? Math.max(0, Math.min(10, Math.round(v))) : BASE.volume, calm: p?.calm === true };
  } catch { return BASE; }
}
let now: Prefs | undefined;
const listeners = new Set<() => void>();
export const getPrefs = (): Prefs => { try { return (now ??= parsePrefs(localStorage.getItem(KEY))); } catch { return (now = BASE); } };
export function setPrefs(change: Partial<Prefs>) {
  now = { ...getPrefs(), ...change };
  try { localStorage.setItem(KEY, JSON.stringify(now)); } catch { /* sem storage: vale só até fechar */ }
  for (const fn of listeners) fn();
}
export const usePrefs = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, getPrefs);

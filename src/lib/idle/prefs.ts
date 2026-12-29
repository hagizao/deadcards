import { useSyncExternalStore } from "react";

/** Ajustes do jogo, guardados neste aparelho e separados do progresso: recomeçar do zero não mexe neles. */
export type Prefs = { sound: boolean; /** 0 a 10. */ volume: number; /** Música do menu. */ music: boolean; /** 0 a 10. */ musicVolume: number; runMusic: boolean; /** 0 a 10. */ runVolume: number; /** Sem tremor de tela nem partículas. */ calm: boolean; /** Abas da direita recolhidas. */ folded: boolean; /** Avisar quando o time cai com a pessoa em outra janela. */ alert: boolean; /** Já viu, ou pulou, o treino da primeira visita. */ taught: boolean; /** Já leu o aviso das cartas emprestadas. */ lent: boolean };
const KEY = "cardslock-idle-prefs", BASE: Prefs = { sound: true, volume: 5, music: true, musicVolume: 5, runMusic: true, runVolume: 5, calm: false, folded: false, alert: true, taught: false, lent: false };

export function parsePrefs(raw: string | null): Prefs {
  try {
    const p = JSON.parse(raw ?? "") as Partial<Prefs> | null;
    const level = (v: unknown, base: number) => { const n = Number(v ?? base); return Number.isFinite(n) ? Math.max(0, Math.min(10, Math.round(n))) : base; };
    return { sound: p?.sound !== false, volume: level(p?.volume, BASE.volume), music: p?.music !== false, musicVolume: level(p?.musicVolume, BASE.musicVolume),
      // quem ajustou a música quando só havia uma leva o ajuste para as duas
      runMusic: (p?.runMusic ?? p?.music) !== false, runVolume: level(p?.runVolume ?? p?.musicVolume, BASE.runVolume), calm: p?.calm === true, folded: p?.folded === true, alert: p?.alert !== false, taught: p?.taught === true, lent: p?.lent === true };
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

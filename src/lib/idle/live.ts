import type { Sim } from "./engine";
import { IDLE_PATH } from "./fair";
import type { Lang } from "../i18n";
import type { HeroSkin } from "./render";
import { HOLD, PLACES } from "./places";

/**
 * Widget para o OBS. O navegador do OBS é outro, sem login, então a run passa pela conta: o jogo manda uma foto da luta
 * de vez em quando e o widget continua dela sozinho, porque a mesma luta com o mesmo sorteio dá sempre no mesmo.
 */
export const WIDGET_PATH = `${IDLE_PATH}/widget`;
/** Endereço da página que vai no OBS. */
export const widgetUrl = (key: string) => `/widget/${key}`;

const PHASES = ["run", "lost", "won", "off", "rest"] as const;
/** `off`: a página do jogo fechou no meio da run, que espera a pessoa voltar. `rest`: o time está no Esconderijo. */
export type LivePhase = (typeof PHASES)[number];
export type LiveLook = { lang: Lang; skins: HeroSkin[]; names: string[]; levels: (number | null)[]; shares: (number | null)[]; best: string; souls: number };
export type Live = LiveLook & { run: string; phase: LivePhase; /** Segundos que a tela de vitória do local ainda segura a run. */ wait: number; sim: Sim };
export type WidgetGet = { rev: number; /** Há quantos segundos a foto foi tirada. */ age: number; /** Ausente quando o widget já tem esta. */ live?: Live | null };

/** Uma foto tem perto de 15 kB; e o aviso de página fechando não pode passar de 64. */
export const LIVE_MAX = 60_000;
const list = (v: unknown, ok: (x: unknown) => boolean) => Array.isArray(v) && v.length <= 3 && v.every(ok);
const short = (v: unknown) => typeof v === "string" && v.length <= 60;
const part = (v: unknown) => v === null || (Number.isFinite(v) && (v as number) >= 0 && (v as number) <= 1000);
const object = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v);
/** Confere no servidor o que o jogo mandou, e guarda só os campos conhecidos. */
export function cleanLive(raw: unknown): Live | null {
  if (!object(raw)) return null;
  const l = raw as Live, s = l.sim;
  if (!short(l.run) || !PHASES.includes(l.phase) || !["pt", "en", "es"].includes(l.lang) || !short(l.best) || !Number.isFinite(l.souls)) return null;
  if (!list(l.skins, object) || !list(l.names, short) || !list(l.levels, part) || !list(l.shares, part) || !(l.wait >= 0 && l.wait <= HOLD)) return null;
  if (!object(s) || !PLACES[s.place] || ![s.wave, s.tick, s.curve, s.timer].every(Number.isFinite) || !object(s.rng) || !Array.isArray(s.units) || s.units.length > 80 || !s.units.every(object)) return null;
  return { run: l.run, phase: l.phase, lang: l.lang, best: l.best, souls: l.souls, wait: l.wait, skins: l.skins, names: l.names, levels: l.levels, shares: l.shares, sim: { ...s, events: [] } };
}

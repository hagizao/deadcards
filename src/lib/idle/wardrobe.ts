import { BACKS, FACES, HATS, type Back, type Face, type Hat } from "./cosmetics";
import type { SetKey, Slot } from "./items";

/** O armário: como a carta se veste dentro do jogo. Regras e listas, sem desenho, porque o worker também valida por aqui. */

export const PARTS = ["top", "sleeves", "legs", "shoes", "detail", "hair", "hat", "skin"] as const;
/** Pedaço do boneco que troca de cor. Cada herói tem só os que o desenho dele usa. */
export type Part = (typeof PARTS)[number];
/** O que o editor guarda na carta. O que falta fica como o herói é. A aura não entra: ela vem da borda da carta. */
export type Wardrobe = { colors?: Partial<Record<Part, string>>; hat?: Hat; face?: Face; back?: Back; hatColor?: string; faceColor?: string; backColor?: string };

/** Equipamento da mochila que aparece no boneco: o conjunto, a raridade (0 a 5) e a cor dela. A arma não aparece: na mão fica a do herói. */
export type Kit = Partial<Record<Exclude<Slot, "relic" | "weapon">, { set: SetKey; rank: number; rim: string }>>;
/** O armário mais o equipamento: tudo o que muda o desenho do herói. */
export type Dress = Wardrobe & { kit?: Kit };

const HEX = /^#[0-9a-f]{6}$/i;
/** Confere um armário vindo de fora: `undefined` é vazio e `null` é inválido. */
export function cleanWardrobe(raw: unknown): Wardrobe | undefined | null {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw !== "object" || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>, out: Record<string, unknown> = {};
  for (const [key, list] of [["hat", HATS], ["face", FACES], ["back", BACKS]] as const) {
    if (o[key] === undefined) continue;
    if (!(list as readonly unknown[]).includes(o[key])) return null;
    out[key] = o[key];
  }
  const color = (v: unknown) => typeof v === "string" && HEX.test(v);
  for (const key of ["hatColor", "faceColor", "backColor"]) {
    if (o[key] === undefined) continue;
    if (!color(o[key])) return null;
    out[key] = o[key];
  }
  if (o.colors !== undefined) {
    if (typeof o.colors !== "object" || o.colors === null) return null;
    const colors = Object.entries(o.colors).filter(([, v]) => v !== undefined);
    if (colors.some(([k, v]) => !(PARTS as readonly string[]).includes(k) || !color(v))) return null;
    if (colors.length) out.colors = Object.fromEntries(colors);
  }
  return Object.keys(out).length ? (out as Wardrobe) : undefined;
}

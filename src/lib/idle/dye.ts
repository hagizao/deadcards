import { mix } from "./brush";
import type { Part, Wardrobe } from "./wardrobe";

/** Troca de cor das roupas: descobre a que pedaço do boneco uma cor pertence e pinta guardando claro e escuro. */

/** As cores que cada pedaço usa no desenho original; a primeira é a principal. */
export type Palette = { own: Map<string, Part>; main: Partial<Record<Part, string>>; /** Olhos, boca e o que nunca muda. */ keep: Set<string>; /** De que pedaço é cada membro, mesmo quando duas roupas têm a mesma cor. */ limb: Partial<Record<Limb, Part>> };
type Limb = "body" | "sleeve" | "fore" | "hand" | "pants" | "shin" | "shoe";
export type Outfit = { wear: Wardrobe; /** Anota as cores de cada pedaço, para o armário mostrar só o que o herói tem. */ seen?: Map<Part, Map<string, number>> };

const rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const lum = (hex: string) => { const [r, g, b] = rgb(hex); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const tint = (hex: string) => {
  const [r, g, b] = rgb(hex), M = Math.max(r, g, b), d = M - Math.min(r, g, b);
  return { hue: !d ? 0 : (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60, sat: M ? d / M : 0 };
};
/** Mesma família de cor: um tom mais claro ou mais escuro do mesmo pano. */
export function akin(a: string, b: string) {
  const x = tint(a), y = tint(b), gray = x.sat < 0.22 && y.sat < 0.22;
  if (gray) return Math.abs(lum(a) - lum(b)) < 0.2;
  const d = Math.abs(x.hue - y.hue);
  return Math.min(x.sat, y.sat) >= 0.22 && Math.min(d, 360 - d) < 20 && Math.abs(lum(a) - lum(b)) < 0.35;
}
/** A cor nova no mesmo claro-escuro da antiga. */
export function redye(to: string, main: string, c: string) {
  const d = lum(c) - lum(main);
  return d > 0 ? mix(to, "#ffffff", Math.min(0.8, d * 1.1)) : mix(to, "#120c18", Math.min(0.8, -d * 1.6));
}

type RigColors = { body: string; sleeve: string; fore?: string; hand: string; pants: string; shin?: string; shoe: string; head: { colors: Record<string, string> } };
const cache = new WeakMap<object, Palette>();
export function paletteOf(r: RigColors): Palette {
  const old = cache.get(r);
  if (old) return old;
  const own = new Map<string, Part>(), main: Palette["main"] = {}, keep = new Set<string>(), limb: Palette["limb"] = {}, h = r.head.colors;
  const put = (part: Part, c?: string) => { if (c && !own.has(c)) { own.set(c, part); main[part] ??= c; } };
  // a pele vem primeiro: braço de fora e perna descoberta não são roupa
  put("skin", h.s); put("skin", h.S);
  const bare = (c: string) => !!h.s && Math.hypot(...rgb(c).map((v, i) => v - rgb(h.s)[i])) < 46;
  const cloth = (at: Limb, part: Part) => { const c = r[at]; if (!c) return; limb[at] = part; put(part, c); main[part] ??= c; };
  // corpo da cor da mão é bicho sem camisa
  cloth("body", r.body === r.hand ? "skin" : "top");
  const arm = (c: string): Part => (akin(c, r.body) ? limb.body! : bare(c) ? "skin" : "sleeves");
  cloth("sleeve", arm(r.sleeve)); if (r.fore) cloth("fore", arm(r.fore));
  cloth("pants", "legs"); if (r.shin) cloth("shin", r.shin === r.hand || (bare(r.shin) && !akin(r.shin, r.pants)) ? "skin" : akin(r.shin, r.shoe) && !akin(r.shin, r.pants) ? "shoes" : "legs"); cloth("shoe", "shoes");
  cloth("hand", bare(r.hand) || r.hand === r.body ? "skin" : akin(r.hand, r.fore ?? r.sleeve) ? limb[r.fore ? "fore" : "sleeve"]! : "detail");
  put("hair", h.h); put("hair", h.H);
  if (h.d) put(h.s && Math.abs(lum(h.d) - lum(h.s)) < 0.3 ? "skin" : "hair", h.d);
  for (const k of ["k", "w", "W", "y", "m", "r"]) if (h[k]) keep.add(h[k]);
  for (const c of Object.values(h)) if (!keep.has(c)) put("hat", c);
  const made = { own, main, keep, limb };
  cache.set(r, made);
  return made;
}

/** Pinta as cores de um herói. `loose` diz se cor desconhecida conta como detalhe da roupa. */
export function dyer(p: Palette, { wear, seen }: Outfit) {
  const colors = wear.colors ?? {}, done = new Map<string, string>();
  const partOf = (c: string, loose: boolean): Part | undefined => {
    const own = p.own.get(c);
    if (own) return own;
    if (!loose) return undefined;
    for (const part of ["top", "legs", "sleeves", "shoes", "hair"] as const) { const m = p.main[part]; if (m && akin(m, c)) return part; }
    return "detail";
  };
  return (c: string, loose: boolean, sure?: Part): string => {
    const flat = c[0] === "!", base = flat ? c.slice(1) : c, key = `${base}${loose}${sure ?? ""}`;
    let out = done.get(key);
    if (out === undefined) {
      const part = sure ?? (p.keep.has(base) && !p.own.has(base) ? undefined : partOf(base, loose)), to = part && colors[part];
      if (part && seen) { const m = seen.get(part) ?? new Map<string, number>(); seen.set(part, m); m.set(base, (m.get(base) ?? 0) + (p.main[part] === base ? 99 : 1)); }
      // contorno e sombra quase pretos seguram o desenho: não viram cor
      out = !to || (loose && !sure && !p.own.has(base) && lum(base) < 0.1) ? base : redye(to, part === "detail" ? "#8a8a8a" : p.main[part] ?? base, base);
      done.set(key, out);
    }
    return flat ? `!${out}` : out;
  };
}
/** Cores de um herói de corpo próprio, já vestidas: cada chave da tabela dele aponta para um pedaço. */
export function dressed<T extends Record<string, string>>(table: T, parts: Partial<Record<keyof T, Part>>, outfit: Outfit | null): T {
  if (!outfit) return table;
  const own = new Map<string, Part>(), main: Palette["main"] = {};
  for (const [k, part] of Object.entries(parts) as [string, Part][]) { own.set(table[k], part); main[part] ??= table[k]; }
  const paint = dyer({ own, main, keep: new Set(), limb: {} }, outfit);
  return Object.fromEntries(Object.entries(table).map(([k, c]) => [k, parts[k as keyof T] ? paint(c, false) : c])) as T;
}

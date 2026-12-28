import type { CardMount } from "./flair";
import { glow } from "./render";
import { box, disc, noise, stroke } from "./scenes";
import { shade } from "./sprites";

/** Molduras da carta no perfil: ficam por fora do contorno dela, como um quadro. A borda e a aura das cartas especiais continuam só delas. */
type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const INK = "#0b0910";

type Side = "top" | "left" | "right" | "foot";
type Spot = { x: number; y: number; /** Para fora da carta. */ nx: number; ny: number; i: number; side: Side };
/** Contorno da carta em % da largura e da altura, como em `cardOutline` (lib/rarity). */
export type Outline = readonly (readonly [number, number])[];
const SHIELD: Outline = [[0, 0], [100, 0], [100, 88], [50, 100], [0, 88]];

/** O menor contorno sem reentrâncias em volta dos pontos, igual dos dois lados, no sentido do relógio e a partir do alto da lateral esquerda. */
function hull(points: Outline): [number, number][] {
  const all = [...points, ...points.map(([x, y]) => [100 - x, y] as const)].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const chain = (list: typeof all) => { const out: [number, number][] = []; for (const [x, y] of list) { for (;;) { const a = out.at(-2), b = out.at(-1); if (!a || !b || (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) > 1e-6) break; out.pop(); } out.push([x, y]); } return out; };
  return [...chain(all).slice(0, -1), ...chain(all.reverse()).slice(0, -1)];
}
function trace(w: number, h: number, gap: number, outline: Outline) {
  const L = gap, R = w - gap, top = gap, tip = h - gap, half = (R - L) / 2, cx = w / 2;
  const px = (x: number) => L + ((R - L) * x) / 100, py = (y: number) => top + ((tip - top) * y) / 100;
  const v = hull(outline).map(([x, y]): [number, number] => [px(x), py(y)]), n = v.length;
  const edges = v.map(([x, y], k) => { const [x1, y1] = v[(k + 1) % n], long = Math.hypot(x1 - x, y1 - y); return { long, nx: (y1 - y) / long, ny: (x - x1) / long }; }), round = edges.reduce((a, e) => a + e.long, 0);
  /** Para onde cada canto anda a cada ponto de afastamento. */
  const push = edges.map((e, k) => { const b = edges[(k + n - 1) % n], q = 1 + e.nx * b.nx + e.ny * b.ny; return [(e.nx + b.nx) / q, (e.ny + b.ny) / q]; });
  const corner = (k: number, o: number): [number, number] => [v[k % n][0] + push[k % n][0] * o, v[k % n][1] + push[k % n][1] * o];
  const right = v.filter(([x]) => x > R - 0.01).map(([, y]) => y), ys = (o: number) => v.map((_, k) => corner(k, o)[1]);
  /** Onde as laterais começam e terminam. */
  const high = Math.min(...right), low = Math.max(...right), rise = top - Math.min(...ys(1)), stretch = Math.max(...ys(1)) - tip;
  /** Meia largura na linha `y`, com o contorno afastado `o` pontos. */
  const wide = (y: number, o: number) => {
    let out = 0; if (y < top - o * rise || y >= tip + o * stretch) return 0;
    for (let k = 0; k < n; k++) { const [x0, y0] = corner(k, o), [x1, y1] = corner(k + 1, o); if (y < Math.min(y0, y1) || y > Math.max(y0, y1)) continue; out = Math.max(out, y0 === y1 ? Math.max(x0, x1) - cx : x0 + ((x1 - x0) * (y - y0)) / (y1 - y0) - cx); }
    return out;
  };
  /** O ponto na fração `u` da volta, afastado `o`. */
  const at = (u: number, o: number): [number, number] => { let p = (((u % 1) + 1) % 1) * round, k = 0; while (k < n - 1 && p > edges[k].long) p -= edges[k++].long; const a = corner(k, o), b = corner(k + 1, o), q = p / edges[k].long; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
  /** Pontos a cada `each` em volta, afastados `o`, a partir do alto da lateral esquerda e no sentido do relógio. */
  const walk = (o: number, each: number): Spot[] => {
    const out: Spot[] = []; let left = 0;
    // a sobra de um lado passa para o próximo: numa curva de muitos lados curtos os pontos não se amontoam
    edges.forEach(({ nx, ny }, k) => {
      const [x0, y0] = corner(k, o), [x1, y1] = corner(k + 1, o), long = Math.hypot(x1 - x0, y1 - y0), side: Side = ny < -0.3 ? "top" : ny > 0.3 ? "foot" : nx > 0 ? "right" : "left";
      if (long < each * 1.5) { for (; left < long; left += each) out.push({ x: x0 + ((x1 - x0) * left) / long, y: y0 + ((y1 - y0) * left) / long, nx, ny, side, i: out.length }); left -= long; return; }
      const count = Math.max(1, Math.round((long - left) / each)); for (let i = 0; i < count; i++) { const q = (left + ((long - left) * i) / count) / long; out.push({ x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q, nx, ny, side, i: out.length }); } left = 0;
    });
    return out;
  };
  /** O alto da carta de verdade na coluna `x`, com as reentrâncias que o contorno da moldura não segue. */
  const roof = (x: number) => { let y = tip; outline.forEach(([a, b], k) => { const [c, d] = outline[(k + 1) % outline.length], x0 = px(a), x1 = px(c); if (x0 !== x1 && x >= Math.min(x0, x1) && x <= Math.max(x0, x1)) y = Math.min(y, py(b) + ((py(d) - py(b)) * (x - x0)) / (x1 - x0)); }); return y === tip ? top : y; };
  return { L, R, top, tip, high, low, cx, half, rise, stretch, wide, walk, at, roof };
}
const traced = new Map<string, Shape>();
/** O contorno da carta numa tela com `gap` pontos de sobra em volta. Sem `outline`, um escudo: reto até 88% da altura, depois a ponta. */
export function shield(w: number, h: number, gap: number, outline: Outline = SHIELD): Shape {
  const id = `${w}|${h}|${gap}|${outline.join()}`; let s = traced.get(id);
  if (!s) { if (traced.size > 40) traced.clear(); s = trace(w, h, gap, outline); traced.set(id, s); }
  return s;
}
type Shape = ReturnType<typeof trace>;

/** Faixa em volta da carta, de `o` a `o + w` pontos para fora. */
function band(g: G, s: Shape, o: number, w: number, c: string | ((side: Side) => string)) {
  const paint = typeof c === "string" ? () => c : c, a = o + w;
  for (let y = Math.floor(s.top - a * s.rise); y <= Math.ceil(s.tip + a * s.stretch); y++) {
    const out = Math.round(s.wide(y, a)), hole = Math.round(s.wide(y, o)); if (out <= hole) continue;
    if (!hole) box(g, s.cx - out, y, out * 2, 1, paint(y < s.top ? "top" : "foot"));
    else { const end = y < s.high - o ? "top" : y > s.low + o ? "foot" : null; box(g, s.cx - out, y, out - hole, 1, paint(end ?? "left")); box(g, s.cx + hole, y, out - hole, 1, paint(end ?? "right")); }
  }
}
/** Faixa com relevo: luz de cima e da esquerda, sombra do outro lado e contorno escuro. */
function bevel(g: G, s: Shape, o: number, w: number, c: string) {
  band(g, s, o, w + 1, INK); band(g, s, o, w, c);
  band(g, s, o + w - 1, 1, (k) => shade(c, k === "top" ? 0.45 : k === "left" ? 0.28 : -0.35)); band(g, s, o, 1, (k) => shade(c, k === "foot" ? 0.3 : k === "right" ? 0.15 : -0.4));
}
const flame = (g: G, x: number, y: number, r: number, t: number, c: string, hot: string) => { const k = Math.sin(t * 9 + x) * 0.8; for (let j = 0; j < r * 2.4; j++) { const q = j / (r * 2.4), a = Math.max(1, r * Math.sin(Math.PI * Math.min(1, q * 0.8 + 0.25))); box(g, x - a / 2 + k * q, y - j, a, 1, q < 0.45 ? hot : c); } glow(g, x, y - r, r * 4, c, 0.4); };
const bone = "#e6dac0";
/** Três dedos agarrando a borda, do lado de fora para dentro. */
const grip = (g: G, x: number, y: number, d: number, c: string, nail: string) => { const at = (from: number, w: number) => (d > 0 ? x + from : x - from - w); box(g, at(-7, 6), y - 2, 6, 17, INK); box(g, at(-6, 4), y - 1, 4, 15, shade(c, -0.25)); for (let i = 0; i < 3; i++) { const long = i === 1 ? 2 : 0, j = y + i * 5 - 1; box(g, at(-4, 9 + long), j, 9 + long, 5, INK); box(g, at(-5, 8 + long), j + 1, 8 + long, 3, c); box(g, at(-5, 8 + long), j + 1, 8 + long, 1, shade(c, 0.3)); box(g, at(2 + long, 3), j + 2, 3, 2, nail); } };

type Mount = { /** Parte parada, desenhada uma vez por tamanho. */ still?: (g: G, s: Shape) => void; /** O que se mexe. */ live?: (g: G, s: Shape, t: number) => void; /** O que passa por cima da borda da carta: pouca coisa, para não tapar a arte. */ front?: (g: G, s: Shape, t: number) => void };
const MOUNTS: Record<CardMount, Mount> = {
  // tábuas de caixote pregadas
  planks: {
    still: (g, s) => {
      const wood = (x: number, y: number, w: number, h: number, c: string) => { box(g, x - 1, y - 1, w + 2, h + 2, INK); box(g, x, y, w, h, c); const flat = w > h; box(g, x, y, flat ? w : 1, flat ? 1 : h, shade(c, 0.35)); for (let i = 0; i < (flat ? w : h); i += 9) { const q = noise(i + x + y); if (flat) box(g, x + i, y + 2 + q * (h - 4), 5 + q * 5, 1, shade(c, -0.3)); else box(g, x + 2 + q * (w - 4), y + i, 1, 5 + q * 5, shade(c, -0.3)); } };
      box(g, s.L, s.top - 1, s.half * 2, s.high - s.top + 1, INK); band(g, s, 1, 8, (k) => (k === "foot" ? "#6b4426" : INK)); band(g, s, 9, 1, INK); for (const p of s.walk(5, 9)) if (p.side === "foot") { box(g, p.x - 2, p.y, 5, 1, "#4c2e18"); box(g, p.x, p.y - 3, 1, 1, "#a87a4a"); }
      wood(s.L - 9, s.top - 12, 8, s.low - s.top + 20, "#7d5230"); wood(s.R + 1, s.top - 9, 8, s.low - s.top + 15, "#6f4728"); wood(s.L - 14, s.top - 9, s.R - s.L + 26, 8, "#8d6038");
      for (const [x, y] of [[s.L - 6, s.top - 6], [s.R + 4, s.top - 6], [s.L - 6, s.low + 2], [s.R + 4, s.low + 1], [s.cx, s.top - 6]]) { disc(g, x, y, 2, 2, "#2a2430"); box(g, x - 1, y - 1, 1, 1, "#d8d0c8"); }
    },
  },
  // corda trançada, pendurada num prego
  rope: {
    still: (g, s) => {
      stroke(g, s.L + 6, s.roof(s.L + 6) - 5, s.cx, s.top - 17, 2, "#8a6a40"); stroke(g, s.R - 6, s.roof(s.R - 6) - 5, s.cx, s.top - 17, 2, "#6a4e2c"); disc(g, s.cx, s.top - 17, 3, 3, INK); disc(g, s.cx, s.top - 17, 2, 2, "#b8b4c0"); box(g, s.cx - 1, s.top - 18, 1, 1, "#ffffff");
      for (const p of s.walk(5, 2)) disc(g, p.x, p.y, 4, 4, INK);
      for (const p of s.walk(5, 2)) disc(g, p.x, p.y, 3, 3, ["#c8a468", "#b48c52", "#8f6a3a"][p.i % 3]);
      for (const p of s.walk(5, 6)) { box(g, p.x - p.nx * 2, p.y - p.ny * 2, 2, 2, "#ecd29a"); box(g, p.x + p.nx * 2, p.y + p.ny * 2, 2, 1, "#6a4a26"); }
    },
    live: (g, s, t) => { for (const [x, y, k] of [[s.L - 5, s.high - 5, 0], [s.R + 5, s.high - 5, 1], [s.L - 5, s.low, 2], [s.R + 5, s.low, 3]]) { disc(g, x, y, 6, 6, INK); disc(g, x, y, 5, 5, "#b48c52"); stroke(g, x - 4, y + 2, x + 3, y - 3, 2, "#ecd29a"); stroke(g, x - 2, y + 4, x + 4, y, 1, "#7a5730"); for (let j = 0; j < 9; j++) box(g, x + Math.sin(t * 1.4 + k) * j * 0.3 - 1, y + 5 + j, j > 6 ? 4 : 2, 1, j > 6 ? "#ecd29a" : "#a07a44"); } },
  },
  // art déco: laca preta, filetes de ouro e leque no alto
  deco: {
    still: (g, s) => {
      for (let i = -7; i <= 7; i++) { const a = (i / 7) * 1.25, r = i % 2 ? 13 : 17; stroke(g, s.cx + Math.sin(a) * 4, s.top - 4 - Math.cos(a) * 3, s.cx + Math.sin(a) * r, s.top - 3 - Math.cos(a) * r, 2, i % 2 ? "#8a6224" : "#e8bc5c"); }
      band(g, s, 0, 11, INK); band(g, s, 1, 1, "#e8bc5c"); band(g, s, 3, 4, "#1d1a26"); band(g, s, 7, 1, (k) => (k === "top" || k === "left" ? "#ffe6a0" : "#c8943c")); band(g, s, 9, 1, "#8a6224");
      for (const p of s.walk(5, 12)) { box(g, p.x - 1, p.y - 1, 2, 2, "#c8943c"); }
      for (const [x, d] of [[s.L - 5, -1], [s.R + 5, 1]] as const) { for (const [k, c] of [[8, INK], [7, "#e8bc5c"], [5, "#1d1a26"], [3, "#e8bc5c"], [1, "#3fc8a8"]] as const) box(g, x - k, s.high - 5 - k, k * 2, k * 2, c); for (let i = 0; i < 4; i++) box(g, d > 0 ? x + 6 + i * 2 : x - 7 - i * 2, s.high + 6 + i * 5, 2, 16 - i * 3, i % 2 ? "#8a6224" : "#e8bc5c"); }
      disc(g, s.cx, s.top - 5, 6, 6, INK); disc(g, s.cx, s.top - 5, 5, 5, "#e8bc5c"); disc(g, s.cx, s.top - 5, 3, 3, "#3fc8a8"); box(g, s.cx - 2, s.top - 7, 2, 1, "#d8fff0");
      for (let k = 7; k > 0; k -= 2) for (let j = -k; j <= k; j++) box(g, s.cx - (k - Math.abs(j)), s.tip + 9 + j, (k - Math.abs(j)) * 2 + 1, 1, k === 7 ? INK : k === 5 ? "#e8bc5c" : k === 3 ? "#1d1a26" : "#3fc8a8");
    },
    live: (g, s, t) => { const all = s.walk(7, 2), at = Math.floor(t * 34) % (all.length * 2); for (let i = 0; i < 12; i++) { const p = all[at + i]; if (p) { g.globalAlpha = 1 - Math.abs(i - 6) / 7; box(g, p.x, p.y, 2, 2, "#ffffff"); g.globalAlpha = 1; } } },
  },
  // portão de ferro com pontas de lança e lampiões
  iron: {
    still: (g, s) => {
      for (const p of s.walk(8, 9)) if (p.side === "top" && p.x > s.L - 6) { box(g, p.x - 1, p.y - 7, 3, 8, INK); box(g, p.x, p.y - 7, 1, 8, "#7a7f92"); for (let j = 0; j < 4; j++) box(g, p.x - j / 2, p.y - 10 + j, j + 1, 1, "#a8aec2"); }
      band(g, s, 1, 3, INK); band(g, s, 2, 1, "#6a6f84"); band(g, s, 7, 4, INK); band(g, s, 8, 2, (k) => (k === "top" || k === "left" ? "#8f95aa" : "#4a4e60"));
      for (const p of s.walk(6, 9)) { disc(g, p.x, p.y, 3, 3, INK); disc(g, p.x, p.y, 2, 2, "#5c6176"); box(g, p.x - 1, p.y - 1, 1, 1, "#c0c6da"); }
      for (const [x, y] of [[s.L - 6, s.high - 6], [s.R + 6, s.high - 6]]) { box(g, x - 5, y - 5, 10, 10, INK); box(g, x - 4, y - 4, 8, 8, "#5c6176"); box(g, x - 4, y - 4, 8, 1, "#a8aec2"); disc(g, x, y - 8, 4, 4, INK); disc(g, x, y - 8, 3, 3, "#7a7f92"); box(g, x - 2, y - 10, 1, 1, "#e8ecf8"); }
    },
    live: (g, s, t) => { for (const x of [s.L - 9, s.R + 9]) { const y = s.high + 24, k = Math.sin(t * 1.3 + x) * 1.2; box(g, x - 1, y - 9, 2, 5, "#7a7f92"); box(g, x - 5 + k, y - 5, 10, 3, INK); box(g, x - 4 + k, y - 2, 8, 11, INK); box(g, x - 3 + k, y - 2, 6, 10, "#ffb84a"); box(g, x - 1 + k, y, 2, 6, "#fff2c0"); box(g, x - 5 + k, y + 8, 10, 2, "#4a4e60"); glow(g, x + k, y + 3, 17, "#ffb04a", 0.45 + Math.sin(t * 6 + x) * 0.07); } },
  },
  // letreiro da Broadway
  marquee: {
    still: (g, s) => {
      bevel(g, s, 1, 8, "#a3222f"); band(g, s, 1, 1, "#ffd278"); band(g, s, 8, 1, "#ffd278");
      const w = Math.min(28, s.half); box(g, s.cx - w - 2, s.top - 20, w * 2 + 4, 18, INK); box(g, s.cx - w, s.top - 18, w * 2, 14, "#ffd278"); box(g, s.cx - w + 2, s.top - 16, w * 2 - 4, 10, "#2a1020");
      for (const d of [-1, 0, 1]) { const x = s.cx + d * w * 0.55, y = s.top - 11, r = d ? 3 : 4; for (let j = -r; j <= r; j++) { const a = r - Math.abs(j); box(g, x - a / 2, y + j, a + 1, 1, "#ffe9a8"); } box(g, x - r, y, r * 2 + 1, 1, "#ffe9a8"); }
    },
    live: (g, s, t) => {
      const w = Math.min(28, s.half); for (const p of s.walk(5, 8)) { if (p.side === "top" && Math.abs(p.x - s.cx) < w + 3) continue; const on = (p.i + Math.floor(t * 5)) % 3 !== 0; disc(g, p.x, p.y, 3, 3, "#4a0e18"); disc(g, p.x, p.y, 2, 2, on ? "#fff4c4" : "#a85a2c"); if (on) glow(g, p.x, p.y, 7, "#ffc04a", 0.5); }
      for (let i = 0; i <= 8; i++) { const x = s.cx - w + (i * w) / 4, on = (i + Math.floor(t * 5)) % 2; for (const y of [s.top - 18, s.top - 5]) { box(g, x - 1, y, 2, 2, on ? "#ffffff" : "#c87a2a"); if (on) glow(g, x, y + 1, 5, "#ffd27a", 0.4); } } glow(g, s.cx, s.top - 11, 26, "#ff7a4a", 0.22);
    },
  },
  // palco: cortina de veludo, bambolina e luzes no chão
  stage: {
    still: (g, s) => { box(g, s.L, s.top - 1, s.half * 2, s.high - s.top + 1, INK); band(g, s, 0, 8, (k) => (k === "foot" ? "#6a3f28" : INK)); band(g, s, 8, 1, INK); band(g, s, 6, 2, (k) => (k === "foot" ? "#9a6440" : INK)); for (const p of s.walk(3, 7)) if (p.side === "foot") box(g, p.x, p.y - 2, 1, 6, "#472616"); },
    live: (g, s, t) => {
      const y0 = s.top - 8, y1 = s.low + 7, tie = y0 + (y1 - y0) * 0.62;
      for (const d of [-1, 1]) for (let y = y0; y < y1; y++) {
        // a cortina aperta na amarra e abre embaixo
        const q = (y - tie) / (y1 - y0), w = Math.round(7 + Math.min(10, Math.abs(q) * 26)), edge = d < 0 ? s.L - 1 : s.R + 1;
        for (let i = 0; i < w; i++) { const fold = Math.sin((i / w) * 11 + Math.sin(t * 0.9 + y * 0.03) * 0.8), c = i === w - 1 ? INK : fold > 0.55 ? "#d8354a" : fold > -0.35 ? "#a31f35" : "#651226"; box(g, edge + d * i - (d < 0 ? 1 : 0), y, 1, 1, c); }
      }
      for (const [x, d] of [[s.L - 5, -1], [s.R + 4, 1]]) { box(g, x - 5, tie - 2, 10, 4, INK); box(g, x - 4, tie - 1, 8, 2, "#ffd278"); const k = Math.sin(t * 1.5 + d); disc(g, x + d * 4 + k * 0.5, tie + 3, 2, 2, "#ffd278"); for (let i = 0; i < 3; i++) box(g, x + d * 4 - 2 + i * 2 + k, tie + 5, 1, 5, i % 2 ? "#ffe9a8" : "#c8943c"); }
      for (const p of s.walk(6, 11)) if (p.side === "foot") { const on = 0.7 + Math.sin(t * 2.5 + p.i) * 0.3; disc(g, p.x, p.y, 2, 2, "#fff0c0"); glow(g, p.x, p.y, 9, "#ffd070", on * 0.55); }
    },
    front: (g, s, t) => {
      const n = Math.max(4, Math.round((s.half * 2 + 28) / 15)), w = (s.half * 2 + 28) / n; box(g, s.L - 15, s.top - 13, s.half * 2 + 30, 5, INK); box(g, s.L - 14, s.top - 12, s.half * 2 + 28, 3, "#ffd278"); box(g, s.L - 14, s.top - 12, s.half * 2 + 28, 1, "#fff0bc");
      for (let i = 0; i < n; i++) { const x0 = s.L - 14 + i * w; for (let x = 0; x < w; x++) { const q = Math.sin(((x + 0.5) / w) * Math.PI), dip = 4 + q * 7 + Math.sin(t * 1.1 + i) * 0.7; box(g, x0 + x, s.top - 9, 1, dip, q > 0.9 ? "#d8354a" : q > 0.5 ? "#a31f35" : "#651226"); box(g, x0 + x, s.top - 9 + dip, 1, 2, x % 2 ? "#ffd278" : "#c8943c"); } }
    },
  },
  // cripta: blocos de pedra, caveira e velas verdes
  crypt: {
    still: (g, s) => {
      bevel(g, s, 1, 9, "#5d6272"); for (const p of s.walk(1, 11)) { stroke(g, p.x, p.y, p.x + p.nx * 9, p.y + p.ny * 9, 1, "#2c2f3a"); if (p.i % 3 === 0) box(g, p.x + p.nx * 5 + p.ny * 3, p.y + p.ny * 5 + p.nx * 3, 3, 2, "#7e8496"); if (p.i % 5 === 1) { disc(g, p.x + p.nx * 7, p.y + p.ny * 7, 4, 2, "#3f6a44"); box(g, p.x + p.nx * 7, p.y + p.ny * 7, 2, 4, "#5a8c54"); } }
      for (const x of [s.L - 6, s.R + 6]) { box(g, x - 8, s.high - 12, 16, 13, INK); box(g, x - 7, s.high - 11, 14, 11, "#747a8c"); box(g, x - 7, s.high - 11, 14, 2, "#a4aabc"); box(g, x - 7, s.high - 2, 14, 2, "#434756"); for (const [d, h] of [[-4, 3], [0, 5], [4, 2]]) { box(g, x + d - 1, s.high - 11 - h, 3, h, "#e8e2c8"); box(g, x + d + 1, s.high - 11 - h, 1, h, "#b0a88a"); } }
      for (const d of [-1, 1]) for (let i = 0; i < 6; i++) box(g, s.cx + d * (9 + i * 3) - 1, s.top - 9 + i * 0.7, 3, 4 - i * 0.4, i % 2 ? bone : "#b8aa8a");
      disc(g, s.cx, s.top - 9, 10, 9, INK); disc(g, s.cx, s.top - 10, 8, 7, bone); box(g, s.cx - 5, s.top - 5, 10, 5, bone); disc(g, s.cx - 3, s.top - 13, 3, 2, "#fff8e4"); for (const d of [-4, 3]) disc(g, s.cx + d + 0.5, s.top - 9, 2, 2, INK); box(g, s.cx - 1, s.top - 6, 2, 2, INK); for (let i = -4; i < 5; i += 2) box(g, s.cx + i, s.top - 2, 1, 2, INK);
    },
    live: (g, s, t) => { for (const x of [s.L - 6, s.R + 6]) for (const [d, h] of [[-4, 3], [0, 5], [4, 2]]) flame(g, x + d + 0.5, s.high - 12 - h, 1.6, t + d, "#4ae88a", "#e8ffd8"); const k = 0.6 + Math.sin(t * 2) * 0.4; for (const d of [-3.5, 3.5]) { g.globalAlpha = k; box(g, s.cx + d - 1, s.top - 10, 2, 2, "#7dffb0"); g.globalAlpha = 1; glow(g, s.cx + d, s.top - 9, 6, "#4ae88a", k * 0.6); } },
    front: (g, s) => { grip(g, s.L, s.top + (s.low - s.top) * 0.68, 1, bone, "#fff8e4"); grip(g, s.R, s.top + (s.low - s.top) * 0.4, -1, bone, "#fff8e4"); },
  },
  // tubos de neon
  neon: {
    still: (g, s) => { band(g, s, 0, 12, "#0d0a16"); band(g, s, 11, 1, "#2a2440"); for (const p of s.walk(6, 14)) { box(g, p.x - 1 - Math.abs(p.nx) * 4, p.y - 1 - Math.abs(p.ny) * 4, 2 + Math.abs(p.nx) * 8, 2 + Math.abs(p.ny) * 8, "#3a3450"); } },
    live: (g, s, t) => {
      const dead = noise(Math.floor(t * 11)) > 0.9 && Math.sin(t * 0.7) > 0.2, tube = (o: number, c: string, on: boolean) => { band(g, s, o, 2, on ? c : shade(c, -0.7)); if (on) { band(g, s, o, 1, "#ffffff"); for (const p of s.walk(o, 12)) glow(g, p.x, p.y, 13, c, 0.34); } };
      tube(3, "#ff3f9a", true); tube(8, "#35e0ff", !dead);
      // a maçã do jogo, no alto
      const x = s.cx, y = s.top - 11; disc(g, x, y, 10, 8, "#0d0a16"); for (let i = 0; i < 34; i++) { const a = (i / 34) * TAU, r = 6 - Math.max(0, -Math.sin(a) - 0.7) * 7; box(g, x + Math.cos(a) * (r + 1), y + Math.sin(a) * r, 2, 2, "#ff4a5a"); } stroke(g, x, y - 5, x + 3, y - 9, 1, "#7dff9a"); box(g, x + 3, y - 9, 4, 2, "#7dff9a"); glow(g, x, y, 17, "#ff4a5a", 0.5);
    },
  },
  // o dragão do festival enrolado na carta
  dragon: {
    live: (g, s, t) => {
      const ring = s.walk(6, 2.5), n = ring.length, corner = ring.findIndex((p) => p.side === "right"), len = Math.round(n * 0.93);
      // do rabo, na lateral direita, até o pescoço, no canto de cima à direita
      const body = Array.from({ length: len }, (_, i) => { const p = ring[(corner + n - len + i + n) % n], q = i / len, sway = Math.sin(i * 0.3 - t * 2) * 2.6; return { x: p.x + p.nx * sway, y: p.y + p.ny * sway, nx: p.nx, ny: p.ny, r: Math.min(6, 1 + q * 12) }; });
      for (const p of body) disc(g, p.x, p.y, p.r + 1, p.r + 1, INK);
      body.forEach((p, i) => { if (i % 4 === 0 && p.r > 2) { box(g, p.x + p.nx * (p.r + 1) - 1, p.y + p.ny * (p.r + 1) - 1, 3, 3, "#ffc83a"); box(g, p.x + p.nx * (p.r + 3), p.y + p.ny * (p.r + 3), 1, 1, "#fff0a0"); } });
      body.forEach((p, i) => { disc(g, p.x, p.y, p.r, p.r, i % 4 < 2 ? "#d8322c" : "#b0221f"); disc(g, p.x - p.nx * p.r * 0.55, p.y - p.ny * p.r * 0.55, p.r * 0.5, p.r * 0.5, i % 3 ? "#ffd86a" : "#d8952a"); if (i % 4 === 0) box(g, p.x + p.nx * p.r * 0.3, p.y + p.ny * p.r * 0.3, 2, 2, "#ff7a5a"); });
      const tail = body[0]; for (let i = 0; i < 7; i++) disc(g, tail.x + Math.sin(t * 3 + i * 0.5) * 2, tail.y - i * 1.6, 3 - i * 0.35, 2, i % 2 ? "#ffc83a" : "#ff8a2a");
    },
    front: (g, s, t) => {
      grip(g, s.L, s.top + (s.low - s.top) * 0.42, 1, "#d8322c", "#ffe08a"); grip(g, s.R, s.top + (s.low - s.top) * 0.72, -1, "#b0221f", "#ffe08a");
      const x = s.R + 1, y = s.high - 7 + Math.sin(t * 1.6), open = 1 + Math.max(0, Math.sin(t * 0.9)) * 3;
      for (let i = 0; i < 9; i++) { const a = 1.7 + i * 0.36, r = 11 + Math.sin(t * 3 + i) * 1.4; stroke(g, x, y, x + Math.cos(a) * -r, y - Math.sin(a) * r * 0.9, 2, i % 2 ? "#ffc83a" : "#ff8a2a"); }
      disc(g, x, y, 10, 8, INK); disc(g, x, y, 9, 7, "#d8322c"); disc(g, x - 2, y - 3, 5, 3, "#ff6a4a"); box(g, x + 4, y - 3, 13, 7, INK); box(g, x + 5, y - 2, 11, 5, "#d8322c"); box(g, x + 5, y - 2, 11, 1, "#ff6a4a"); box(g, x + 13, y - 4, 3, 3, "#ffc83a"); box(g, x + 4, y + 3 + open, 11, 4, INK); box(g, x + 4, y + 3 + open, 10, 3, "#b0221f"); box(g, x + 5, y + 3, 9, open, "#4a0a14"); for (let i = 0; i < 4; i++) box(g, x + 6 + i * 3, y + 3, 1, 2, "#fffaf0");
      for (const d of [0, 5]) { stroke(g, x - 3 + d, y - 6, x - 8 + d, y - 12, 2, INK); stroke(g, x - 3 + d, y - 6, x - 7 + d, y - 11, 1, "#ffe08a"); } box(g, x + 1, y - 4, 5, 4, INK); box(g, x + 2, y - 3, 3, 2, "#ffee8a"); box(g, x + 4, y - 3, 1, 2, INK); glow(g, x + 3, y - 2, 7, "#ffd84a", 0.5);
      for (const d of [0, 3]) for (let i = 0; i < 12; i++) box(g, x + 14 - i * 0.2 + Math.sin(t * 2 + i * 0.4 + d) * 1.6, y + 2 + i + d * 0.5, 1, 1, "#ffc83a");
      if (open > 2.6) for (let i = 0; i < 7; i++) { const q = (t * 2 + i / 7) % 1; g.globalAlpha = 1 - q; disc(g, x + 13 + q * 5, y + 5 + q * 16, 1 + q * 2, 1 + q * 2, q < 0.4 ? "#fff0a0" : "#ff7a2a"); g.globalAlpha = 1; }
    },
  },
  // boca de bueiro: tijolo do esgoto, canos com válvula e a gosma do Mid-Boss
  sewer: {
    still: (g, s) => {
      band(g, s, 1, 10, "#4a423c"); band(g, s, 11, 1, INK); for (const p of s.walk(1, 8)) { stroke(g, p.x, p.y, p.x + p.nx * 9, p.y + p.ny * 9, 1, "#2a2422"); if (p.i % 3 === 0) box(g, p.x + p.nx * 4 + p.ny * 2, p.y + p.ny * 4 + p.nx * 2, 3, 2, "#6c6056"); } band(g, s, 5, 1, "#2a2422");
      for (const [x, y0, y1] of [[s.L - 8, s.high + 8, s.low - 14], [s.R + 8, s.top + 22, s.low]] as const) { box(g, x - 4, y0, 8, y1 - y0, INK); box(g, x - 3, y0, 6, y1 - y0, "#5c6a5a"); box(g, x - 2, y0, 1, y1 - y0, "#94a68c"); box(g, x + 1, y0, 2, y1 - y0, "#3e483e"); for (const y of [y0, (y0 + y1) / 2, y1 - 4]) { box(g, x - 5, y - 1, 10, 6, INK); box(g, x - 4, y, 8, 4, "#74836e"); box(g, x - 4, y, 8, 1, "#a8b89e"); } }
      disc(g, s.cx, s.top - 6, 13, 10, INK); disc(g, s.cx, s.top - 6, 12, 9, "#5a5e62"); disc(g, s.cx, s.top - 6, 9, 6, "#3a3e42"); for (let i = -8; i <= 8; i += 4) box(g, s.cx + i, s.top - 11, 2, 11, "#74787c"); box(g, s.cx - 12, s.top - 7, 24, 2, "#74787c"); box(g, s.cx - 9, s.top - 15, 18, 1, "#9ca2a6");
    },
    live: (g, s, t) => {
      const drip = (x: number, y: number, len: number, i: number) => { const l = len + Math.sin(t * 0.8 + i * 1.9) * 2; box(g, x - 2, y, 5, 2, "#5a9a3e"); box(g, x - 1, y, 3, l, "#5a9a3e"); box(g, x - 1, y, 1, l, "#a4d468"); disc(g, x, y + l, 2, 2, "#74b44a"); const q = (t * 0.5 + i * 0.37) % 1; if (q < 0.6) box(g, x, y + l + 2 + q * 26, 2, 3, "#74b44a"); };
      drip(s.L - 8, s.top + 30, 9, 0); drip(s.R + 8, s.top + 50, 12, 1); drip(s.L - 5, s.low - 10, 7, 2); drip(s.R + 5, s.low - 30, 8, 3); glow(g, s.cx, s.top - 6, 18, "#6ab03a", 0.16 + Math.sin(t * 1.3) * 0.08);
      for (const [x, y, d] of [[s.L - 8, s.top + (s.low - s.top) * 0.4, 1], [s.R + 8, s.top + (s.low - s.top) * 0.62, -1]] as const) { const a = Math.sin(t * 0.5) * 1.2 * d; disc(g, x, y, 7, 7, INK); for (let i = 0; i < 30; i++) box(g, x + Math.cos((i / 30) * TAU) * 5.4 - 0.5, y + Math.sin((i / 30) * TAU) * 5.4 - 0.5, 2, 2, "#a83c34"); for (let i = 0; i < 4; i++) stroke(g, x, y, x + Math.cos(a + (i * TAU) / 4) * 5, y + Math.sin(a + (i * TAU) / 4) * 5, 1, "#d0604c"); disc(g, x, y, 2, 2, "#d8c8a0"); }
    },
    front: (g, s, t) => { for (let i = 0; i < 9; i++) { const x = s.L + 6 + ((s.half * 2 - 12) * i) / 8, l = 2 + noise(i * 3) * 6 + Math.sin(t * 0.7 + i) * 1, y = Math.round(s.roof(x)); box(g, x - 3, y - 1, 7, 2, "#5a9a3e"); box(g, x - 1, y, 3, l, "#5a9a3e"); box(g, x - 1, y, 1, l, "#a4d468"); } },
  },
  // couro, presas e trilho: o jacaré da última estação
  gator: {
    still: (g, s) => {
      bevel(g, s, 1, 9, "#4c6a3c"); for (const p of s.walk(3, 4)) { disc(g, p.x + p.nx * 2, p.y + p.ny * 2, 2, 2, p.i % 2 ? "#5e8048" : "#3c5630"); box(g, p.x + p.nx * 2 - 1, p.y + p.ny * 2 - 1, 1, 1, "#8cac68"); }
      for (const p of s.walk(9, 7)) if (p.side !== "top") for (let j = 0; j < 5; j++) { const a = 2.5 - j * 0.5; box(g, p.x + p.nx * j - Math.abs(p.ny) * a, p.y + p.ny * j - Math.abs(p.nx) * a, 1 + Math.abs(p.ny) * a * 2, 1 + Math.abs(p.nx) * a * 2, j > 2 ? "#a8c47c" : "#3c5630"); }
    },
    live: (g, s, t) => { const open = 2 + Math.max(0, Math.sin(t * 0.8)) * 3, y = s.top - 8 - open * 0.5; box(g, s.cx - 27, y - 1, 54, 11, INK); disc(g, s.cx, y, 26, 7, "#4c6a3c", -1, 0); box(g, s.cx - 26, y, 52, 7, "#4c6a3c"); box(g, s.cx - 26, y, 52, 1, "#8cac68"); box(g, s.cx - 24, y + 7, 48, 1 + open, "#5a1c24"); for (let i = 0; i < 9; i++) { const x = s.cx - 22 + i * 5.4; for (let j = 0; j < 4; j++) box(g, x + j * 0.5, y + 7 + j, 4 - j, 1, "#f0e8cc"); } for (const d of [-1, 1]) { const x = s.cx + d * 14; disc(g, x, y - 5, 6, 6, INK); disc(g, x, y - 5, 5, 5, "#5e8048"); disc(g, x, y - 5, 3, 3, Math.sin(t * 0.7) > 0.97 ? "#5e8048" : "#e8c040"); if (Math.sin(t * 0.7) <= 0.97) box(g, x + Math.sin(t * 0.6), y - 8, 1, 6, INK); glow(g, x, y - 5, 9, "#e8c040", 0.4); box(g, s.cx + d * 4 - 1, y - 2, 2, 2, "#26361e"); } },
    front: (g, s) => { for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const y = s.high + 12 + (s.low - s.high - 24) * (i / 6), x = d < 0 ? s.L : s.R; for (let j = 0; j < 6; j++) box(g, x - d * j - (d > 0 ? 1 : 0), y - 2 + j * 0.5, 1, 5 - j * 0.8, j ? "#f0e8cc" : "#b8a880"); } },
  },
  // asas, chifres e brasas: o Diabo de Jersey segurando a carta
  jersey: {
    still: (g, s) => {
      bevel(g, s, 1, 7, "#4a2630"); for (const p of s.walk(3, 5)) box(g, p.x, p.y, 2, 2, p.i % 2 ? "#6a3440" : "#34181f");
      for (const d of [-1, 1]) for (let j = 0; j < 22; j++) { const k = j / 22, x = s.cx + d * (10 + Math.sin(k * 1.9) * 17), y = s.top - 7 - k * 13, r = 4 - k * 3.2; disc(g, x, y, r + 1, r + 1, INK); } for (const d of [-1, 1]) for (let j = 0; j < 22; j++) { const k = j / 22, x = s.cx + d * (10 + Math.sin(k * 1.9) * 17), y = s.top - 7 - k * 13, r = 4 - k * 3.2; disc(g, x, y, r, r, j % 4 ? "#c4b090" : "#8a7658"); box(g, x - 1, y - r, 1, 1, "#ecdcbc"); }
      disc(g, s.cx, s.top - 6, 11, 9, INK); disc(g, s.cx, s.top - 6, 9, 7, "#5a2e38"); disc(g, s.cx, s.top - 1, 5, 5, "#6e3a42"); disc(g, s.cx - 3, s.top - 10, 4, 2, "#8a4a52"); for (const d of [-2, 1]) box(g, s.cx + d, s.top, 1, 2, INK);
    },
    live: (g, s, t) => {
      // a asa abre e fecha devagar, com os dedos marcados na membrana
      const flap = Math.sin(t * 1.1) * 3, y0 = s.high + 6, tall = (s.low - s.top) * 0.66;
      for (const d of [-1, 1]) { const x = d < 0 ? s.L - 1 : s.R + 1; for (let y = 0; y < tall; y++) { const k = y / tall, scallop = Math.abs(Math.sin(k * Math.PI * 3)) * 5, w = Math.max(0, Math.min(17, 9 + (1 - k) * 9 + flap * (1 - k)) - (1 - scallop / 5) * 5 * k); box(g, d < 0 ? x - w - 1 : x, y0 + y, w + 1, 1, INK); box(g, d < 0 ? x - w : x, y0 + y, w, 1, k < 0.35 ? "#8a3a42" : k < 0.7 ? "#743039" : "#5c2630"); } for (let f = 0; f < 4; f++) stroke(g, x, y0 + 3 + f * tall * 0.16, x + d * (15 + flap - f * 2), y0 + f * tall * 0.31, 1, "#b86a60"); const ty = y0 - 5; for (let j = 0; j < 8; j++) box(g, x + d * (14 + flap) - (d > 0 ? 0 : 1), ty + j, Math.ceil(j / 3), 1, "#ecdcbc"); }
      for (let i = 0; i < 16; i++) { const k = (noise(i) + t * 0.22) % 1, side = i % 2 ? s.L - 7 : s.R + 7; g.globalAlpha = 1 - k; box(g, side + Math.sin(t + i) * 7, s.tip - 14 - k * (s.tip - s.top), i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? "#f08a3c" : "#f8d070"); } g.globalAlpha = 1;
      for (const d of [-1, 1]) { box(g, s.cx + d * 4 - 1, s.top - 8, 3, 2, "#f8c040"); glow(g, s.cx + d * 4, s.top - 7, 8, "#f08a3c", 0.55 + Math.sin(t * 2) * 0.15); }
    },
    front: (g, s) => { grip(g, s.L, s.top + (s.low - s.top) * 0.78, 1, "#7a3a42", "#ecdcbc"); grip(g, s.R, s.top + (s.low - s.top) * 0.78, -1, "#7a3a42", "#ecdcbc"); },
  },
  // casco afundado e os braços do Adversário
  abyss: {
    still: (g, s) => {
      bevel(g, s, 1, 8, "#2c4650"); for (const p of s.walk(5, 10)) { disc(g, p.x, p.y, 2, 2, INK); disc(g, p.x, p.y, 1, 1, "#8aa8a8"); if (p.i % 4 === 0) { disc(g, p.x + p.ny * 4, p.y + p.nx * 4, 3, 2, "#8a7458"); box(g, p.x + p.ny * 4, p.y + p.nx * 4, 1, 1, "#d8c8a0"); } if (p.i % 5 === 2) box(g, p.x - 1, p.y + 1, 2, 5, "#7a4a34"); }
    },
    live: (g, s, t) => {
      // cada braço corre pela borda e solta a ponta para fora
      const n = 150, arms = [[0.02, 1], [0.52, 1], [0.3, -1], [0.8, -1]] as const;
      arms.forEach(([from, d], a) => { const at = Array.from({ length: 44 }, (_, i) => { const k = i / 44, wave = Math.sin(k * 9 - t * 1.6 + a * 2) * (1 + k * 3.5), [x, y] = s.at(from + (d * i * 0.62) / n, 6 + wave + k * k * 7); return [x, y, 4.6 * (1 - k) + 1] as const; }); for (const [x, y, r] of at) disc(g, x, y, r + 1, r + 1, INK); at.forEach(([x, y, r], i) => { disc(g, x, y, r, r, "#2f7a78"); disc(g, x - r * 0.3, y - r * 0.4, r * 0.5, r * 0.4, "#5cb0a4"); if (i % 3 === 0 && r > 1.6) box(g, x, y + r * 0.35, 2, 1, "#e0b8a8"); }); });
      const y = s.top - 7, look = Math.sin(t * 0.7) * 4, shut = Math.sin(t * 0.55) > 0.96; disc(g, s.cx, y, 15, 9, INK); disc(g, s.cx, y, 14, 8, "#2f7a78"); disc(g, s.cx, y, 11, shut ? 1 : 6, "#e8d890"); if (!shut) { disc(g, s.cx + look, y, 4, 5, "#c07a2c"); box(g, s.cx + look - 1, y - 5, 2, 10, INK); box(g, s.cx + look - 3, y - 4, 2, 1, "#fff8e0"); } for (let i = -3; i <= 3; i++) box(g, s.cx + i * 4, y - 9 - (3 - Math.abs(i)), 1, 3, "#5cb0a4"); glow(g, s.cx, y, 22, "#e8d890", 0.25);
      for (let i = 0; i < 12; i++) { const k = (noise(i) + t * 0.13) % 1, x = (i % 2 ? s.L - 8 : s.R + 8) + Math.sin(t * 1.4 + i) * 4; g.globalAlpha = Math.min(1, (1 - k) * 2); box(g, x, s.tip - 10 - k * (s.tip - s.top), 2, 2, "#a8dcd8"); } g.globalAlpha = 1;
    },
    front: (g, s, t) => { for (const [x, y, d] of [[s.L, s.top + (s.low - s.top) * 0.55, 1], [s.R, s.top + (s.low - s.top) * 0.3, -1]] as const) for (let p = 0; p < 2; p++) for (let i = 0; i < 13; i++) { const k = i / 13, r = 3.6 * (1 - k) + 0.8, px = x + d * (i * 0.9 - 4), py = y + Math.sin(k * 5 + t * 1.3) * 3 * k + i * 0.4; if (p) { disc(g, px, py, r, r, "#2f7a78"); box(g, px, py - r * 0.6, 1, 1, "#5cb0a4"); } else disc(g, px, py, r + 1, r + 1, INK); } },
  },
  // véu, lírios e mãos: a Mãe do Rei Oculto
  mother: {
    still: (g, s) => {
      bevel(g, s, 1, 7, "#3c2c48"); band(g, s, 4, 1, "#c8a45a"); for (const p of s.walk(4, 9)) { box(g, p.x - 1, p.y - 1, 3, 3, "#c8a45a"); box(g, p.x, p.y, 1, 1, "#f4e4b0"); }
      // auréola de raios atrás da cabeça
      for (let i = -8; i <= 8; i++) { const a = (i / 8) * 1.45, r = i % 2 ? 16 : 20; stroke(g, s.cx + Math.sin(a) * 9, s.top - 6 - Math.cos(a) * 6, s.cx + Math.sin(a) * r, s.top - 4 - Math.cos(a) * (r - 4), 1, i % 2 ? "#a8854c" : "#e8cc88"); }
      disc(g, s.cx, s.top - 5, 12, 12, INK); disc(g, s.cx, s.top - 5, 11, 11, "#5c4668"); disc(g, s.cx, s.top - 3, 7, 9, "#d8ccc4"); disc(g, s.cx - 2, s.top - 7, 3, 3, "#f0e8e0"); for (const d of [-4, 2]) { box(g, s.cx + d, s.top - 5, 3, 1, "#2a1e30"); } box(g, s.cx - 1, s.top + 1, 2, 1, "#8a4a58"); for (const x of [-10, 9]) box(g, s.cx + x, s.top - 8, 2, 12, "#7c6288");
      for (const [x, y, k] of [[s.L - 7, s.high - 4, 1], [s.R + 7, s.high - 4, 1], [s.L - 7, s.low - 2, 0.9], [s.R + 7, s.low - 2, 0.9], [s.L - 4, s.high - 13, 0.7], [s.R + 4, s.high - 13, 0.7]] as const) { stroke(g, x, y, x, y + 12, 1, "#5a7a5a"); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; disc(g, x + Math.cos(a) * 5 * k, y + Math.sin(a) * 5 * k, 3.5 * k, 3.5 * k, INK); } for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; disc(g, x + Math.cos(a) * 4.6 * k, y + Math.sin(a) * 4.6 * k, 2.6 * k, 2.6 * k, i % 2 ? "#e8dcd8" : "#c8b4c8"); } disc(g, x, y, 1.6, 1.6, "#e0b850"); }
    },
    live: (g, s, t) => {
      for (const d of [-1, 1]) for (let y = Math.round(s.high) + 10; y < s.low - 10; y++) { const k = (y - s.top) / (s.low - s.top), w = 5 + k * 4 + Math.sin(y * 0.09 + t * 1.1 + d) * 2, x = d < 0 ? s.L - 8 - w : s.R + 8; g.globalAlpha = 0.62; box(g, x, y, w, 1, y % 6 === 0 ? "#8a74a0" : "#4e3c60"); g.globalAlpha = 1; box(g, d < 0 ? x : x + w, y, 1, 1, "#b8a4c8"); }
      const k = 0.5 + Math.sin(t * 1.2) * 0.5; for (const d of [-1, 1]) { box(g, s.cx + d * 3 - 1, s.top - 4, 1, 3 + k * 6, "#a878d8"); glow(g, s.cx + d * 3, s.top - 4, 5, "#a878d8", 0.25 * k + 0.1); } glow(g, s.cx, s.top - 18, 20, "#e8cc88", 0.14 + k * 0.06);
      for (let i = 0; i < 12; i++) { const q = (noise(i) + t * 0.08) % 1, x = (i % 2 ? s.L - 9 : s.R + 9) + Math.sin(t * 1.2 + i) * 6; g.globalAlpha = Math.sin(q * Math.PI); box(g, x, s.top - 8 + q * (s.tip - s.top), 3, 2, i % 3 ? "#e8dcd8" : "#c8b4c8"); } g.globalAlpha = 1;
    },
    front: (g, s) => { grip(g, s.L, s.top + (s.low - s.top) * 0.34, 1, "#d8ccc4", "#5c4668"); grip(g, s.R, s.top + (s.low - s.top) * 0.34, -1, "#d8ccc4", "#5c4668"); },
  },
  // o trono do Rei Oculto: madeira queimada, galhada e a máscara no alto
  antlers: {
    still: (g, s) => {
      const limbs: [number, number, number, number, number][] = [], limb = (x: number, y: number, x1: number, y1: number, w: number) => { stroke(g, x, y, x1, y1, w + 2, INK); limbs.push([x, y, x1, y1, w]); };
      for (const d of [-1, 1]) { const x = s.cx + d * 9; limb(x, s.top - 5, x + d * 16, s.top - 12, 3); limb(x + d * 16, s.top - 12, x + d * Math.min(34, s.half), s.top - 10, 2); limb(x + d * 7, s.top - 8, x + d * 8, s.top - 19, 2); limb(x + d * 16, s.top - 12, x + d * 19, s.top - 19, 1); limb(x + d * 25, s.top - 11, x + d * 30, s.top - 18, 1); }
      for (const [x, y, x1, y1, w] of limbs) { stroke(g, x, y, x1, y1, w, "#c4a67c"); stroke(g, x, y - 1, x1, y1 - 1, 1, "#f2e0ba"); }
      bevel(g, s, 1, 8, "#2b2026"); for (const p of s.walk(5, 6)) box(g, p.x + p.ny * 2, p.y + p.nx * 2, Math.abs(p.ny) > 0.5 ? 5 : 1, Math.abs(p.ny) > 0.5 ? 1 : 5, p.i % 2 ? "#161016" : "#44333a");
      for (const [x, y] of [[s.L - 5, s.high - 5], [s.R + 5, s.high - 5], [s.L - 5, s.low], [s.R + 5, s.low]]) { disc(g, x, y, 6, 6, INK); disc(g, x, y, 5, 5, "#c88a2c"); disc(g, x, y, 3, 3, "#2b2026"); box(g, x - 3, y - 4, 3, 1, "#ffe08a"); }
      disc(g, s.cx, s.top - 7, 10, 11, INK); disc(g, s.cx, s.top - 7, 8, 9, "#241a2c"); disc(g, s.cx - 3, s.top - 11, 3, 3, "#463552"); for (let i = -2; i < 3; i++) { box(g, s.cx + i * 3 - 1, s.top - 17 - (i % 2 ? 0 : 2), 2, 4, "#ffc83a"); } box(g, s.cx - 8, s.top - 15, 16, 2, "#c88a2c"); box(g, s.cx - 8, s.top - 15, 16, 1, "#ffe08a");
    },
    live: (g, s, t) => {
      for (const p of s.walk(4, 13)) { const k = 0.5 + Math.sin(t * 2.2 + p.i * 1.7) * 0.5; g.globalAlpha = 0.35 + k * 0.65; stroke(g, p.x, p.y, p.x + p.nx * 3 + p.ny * 3, p.y + p.ny * 3 + p.nx * 3, 1, "#ff7a2a"); box(g, p.x, p.y, 1, 1, "#ffd86a"); g.globalAlpha = 1; glow(g, p.x, p.y, 7, "#ff5a1e", k * 0.3); }
      for (const p of s.walk(8, 6)) if (p.side === "foot") flame(g, p.x, p.y + 2, 2 + noise(p.i) * 2, t + p.i, "#ff6a24", "#ffd86a");
      const k = 0.7 + Math.sin(t * 1.7) * 0.3; for (const d of [-1, 1]) { stroke(g, s.cx + d * 2, s.top - 7, s.cx + d * 5, s.top - 9, 2, "#ff8a2a"); box(g, s.cx + d * 3, s.top - 8, 1, 1, "#fff0a0"); glow(g, s.cx + d * 4, s.top - 8, 8, "#ff7a2a", k * 0.7); }
    },
    front: (g, s) => { grip(g, s.L, s.top + 26, 1, "#5a4668", "#ffc83a"); grip(g, s.R, s.top + 26, -1, "#5a4668", "#ffc83a"); },
  },
};

const kept = new Map<string, HTMLCanvasElement>();
/** Desenha a moldura numa tela com `gap` pontos de sobra. `front` é a parte que passa por cima da carta. */
export function drawMount(g: G, w: number, h: number, t: number, m: CardMount, gap: number, front = false, outline?: Outline) {
  const s = shield(w, h, gap, outline), art = MOUNTS[m];
  if (front) { art.front?.(g, s, t); return; }
  const id = `${m}|${w}|${h}|${gap}|${outline?.join() ?? ""}`; let pic = kept.get(id);
  if (!pic) {
    if (kept.size > 40) kept.clear();
    pic = document.createElement("canvas"); pic.width = w; pic.height = h; const q = pic.getContext("2d")!;
    // fundo escuro no lugar da carta: tapa as reentrâncias do topo dela, que a moldura não acompanha
    if (outline) for (let y = s.top; y < s.tip; y++) { const a = Math.round(s.wide(y, 0)) - 1; box(q, s.cx - a, y, a * 2, 1, INK); }
    art.still?.(q, s); kept.set(id, pic);
  }
  g.drawImage(pic, 0, 0);
  art.live?.(g, s, t);
}

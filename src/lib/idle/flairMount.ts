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
/** O contorno da carta (um escudo: reto até 88% da altura, depois a ponta) numa tela com `gap` pontos de sobra em volta. */
export function shield(w: number, h: number, gap: number) {
  const L = gap, R = w - gap, top = gap, tip = h - gap, half = (R - L) / 2, low = top + (tip - top) * 0.88, cx = w / 2, m = (tip - low) / half, s = Math.hypot(1, m);
  /** Meia largura na linha `y`, com o contorno afastado `o` pontos. */
  const wide = (y: number, o: number) => (y < top - o ? 0 : Math.max(0, Math.min(half + o, (tip + o * s - y) / m)));
  /** Os cinco cantos, voltando ao primeiro. A lateral encontra a ponta mais embaixo quanto maior o afastamento. */
  const corners = (o: number): [number, number][] => { const y1 = tip + o * s - m * (half + o); return [[L - o, top - o], [R + o, top - o], [R + o, y1], [cx, tip + o * s], [L - o, y1], [L - o, top - o]]; };
  const sides = [half * 2, low - top, half * s, half * s, low - top], round = sides.reduce((a, b) => a + b);
  /** O ponto na fração `u` da volta, afastado `o`. */
  const at = (u: number, o: number): [number, number] => { let p = (((u % 1) + 1) % 1) * round, k = 0; while (k < 4 && p > sides[k]) p -= sides[k++]; const c = corners(o), q = p / sides[k]; return [c[k][0] + (c[k + 1][0] - c[k][0]) * q, c[k][1] + (c[k + 1][1] - c[k][1]) * q]; };
  /** Pontos a cada `each` em volta, afastados `o`, a partir do canto de cima à esquerda e no sentido do relógio. */
  const walk = (o: number, each: number): Spot[] => {
    const c = corners(o), n: [number, number, Side][] = [[0, -1, "top"], [1, 0, "right"], [m / s, 1 / s, "foot"], [-m / s, 1 / s, "foot"], [-1, 0, "left"]], out: Spot[] = [];
    n.forEach(([nx, ny, side], k) => { const [x0, y0] = c[k], [x1, y2] = c[k + 1], count = Math.max(1, Math.round(Math.hypot(x1 - x0, y2 - y0) / each)); for (let i = 0; i < count; i++) out.push({ x: x0 + ((x1 - x0) * i) / count, y: y0 + ((y2 - y0) * i) / count, nx, ny, side, i: out.length }); });
    return out;
  };
  return { L, R, top, tip, low, cx, half, stretch: s, wide, walk, at };
}
type Shape = ReturnType<typeof shield>;

/** Faixa em volta da carta, de `o` a `o + w` pontos para fora. */
function band(g: G, s: Shape, o: number, w: number, c: string | ((side: Side) => string)) {
  const paint = typeof c === "string" ? () => c : c, a = o + w;
  for (let y = Math.floor(s.top - a); y <= Math.ceil(s.tip + a * s.stretch); y++) {
    const out = Math.round(s.wide(y, a)), hole = Math.round(s.wide(y, o)); if (out <= hole) continue;
    if (!hole) box(g, s.cx - out, y, out * 2, 1, paint(y < s.top ? "top" : "foot"));
    else { const foot = y > s.low + o; box(g, s.cx - out, y, out - hole, 1, paint(foot ? "foot" : "left")); box(g, s.cx + hole, y, out - hole, 1, paint(foot ? "foot" : "right")); }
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
      band(g, s, 1, 8, (k) => (k === "foot" ? "#6b4426" : INK)); band(g, s, 9, 1, INK); for (const p of s.walk(5, 9)) if (p.side === "foot") { box(g, p.x - 2, p.y, 5, 1, "#4c2e18"); box(g, p.x, p.y - 3, 1, 1, "#a87a4a"); }
      wood(s.L - 9, s.top - 12, 8, s.low - s.top + 20, "#7d5230"); wood(s.R + 1, s.top - 9, 8, s.low - s.top + 15, "#6f4728"); wood(s.L - 14, s.top - 9, s.R - s.L + 26, 8, "#8d6038");
      for (const [x, y] of [[s.L - 6, s.top - 6], [s.R + 4, s.top - 6], [s.L - 6, s.low + 2], [s.R + 4, s.low + 1], [s.cx, s.top - 6]]) { disc(g, x, y, 2, 2, "#2a2430"); box(g, x - 1, y - 1, 1, 1, "#d8d0c8"); }
    },
  },
  // corda trançada, pendurada num prego
  rope: {
    still: (g, s) => {
      stroke(g, s.L + 6, s.top - 5, s.cx, s.top - 17, 2, "#8a6a40"); stroke(g, s.R - 6, s.top - 5, s.cx, s.top - 17, 2, "#6a4e2c"); disc(g, s.cx, s.top - 17, 3, 3, INK); disc(g, s.cx, s.top - 17, 2, 2, "#b8b4c0"); box(g, s.cx - 1, s.top - 18, 1, 1, "#ffffff");
      for (const p of s.walk(5, 2)) disc(g, p.x, p.y, 4, 4, INK);
      for (const p of s.walk(5, 2)) disc(g, p.x, p.y, 3, 3, ["#c8a468", "#b48c52", "#8f6a3a"][p.i % 3]);
      for (const p of s.walk(5, 6)) { box(g, p.x - p.nx * 2, p.y - p.ny * 2, 2, 2, "#ecd29a"); box(g, p.x + p.nx * 2, p.y + p.ny * 2, 2, 1, "#6a4a26"); }
    },
    live: (g, s, t) => { for (const [x, y, k] of [[s.L - 5, s.top - 5, 0], [s.R + 5, s.top - 5, 1], [s.L - 5, s.low, 2], [s.R + 5, s.low, 3]]) { disc(g, x, y, 6, 6, INK); disc(g, x, y, 5, 5, "#b48c52"); stroke(g, x - 4, y + 2, x + 3, y - 3, 2, "#ecd29a"); stroke(g, x - 2, y + 4, x + 4, y, 1, "#7a5730"); for (let j = 0; j < 9; j++) box(g, x + Math.sin(t * 1.4 + k) * j * 0.3 - 1, y + 5 + j, j > 6 ? 4 : 2, 1, j > 6 ? "#ecd29a" : "#a07a44"); } },
  },
  // art déco: laca preta, filetes de ouro e leque no alto
  deco: {
    still: (g, s) => {
      for (let i = -7; i <= 7; i++) { const a = (i / 7) * 1.25, r = i % 2 ? 13 : 17; stroke(g, s.cx + Math.sin(a) * 4, s.top - 4 - Math.cos(a) * 3, s.cx + Math.sin(a) * r, s.top - 3 - Math.cos(a) * r, 2, i % 2 ? "#8a6224" : "#e8bc5c"); }
      band(g, s, 0, 11, INK); band(g, s, 1, 1, "#e8bc5c"); band(g, s, 3, 4, "#1d1a26"); band(g, s, 7, 1, (k) => (k === "top" || k === "left" ? "#ffe6a0" : "#c8943c")); band(g, s, 9, 1, "#8a6224");
      for (const p of s.walk(5, 12)) { box(g, p.x - 1, p.y - 1, 2, 2, "#c8943c"); }
      for (const [x, d] of [[s.L - 5, -1], [s.R + 5, 1]] as const) { for (const [k, c] of [[8, INK], [7, "#e8bc5c"], [5, "#1d1a26"], [3, "#e8bc5c"], [1, "#3fc8a8"]] as const) box(g, x - k, s.top - 5 - k, k * 2, k * 2, c); for (let i = 0; i < 4; i++) box(g, d > 0 ? x + 6 + i * 2 : x - 7 - i * 2, s.top + 6 + i * 5, 2, 16 - i * 3, i % 2 ? "#8a6224" : "#e8bc5c"); }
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
      for (const [x, y] of [[s.L - 6, s.top - 6], [s.R + 6, s.top - 6]]) { box(g, x - 5, y - 5, 10, 10, INK); box(g, x - 4, y - 4, 8, 8, "#5c6176"); box(g, x - 4, y - 4, 8, 1, "#a8aec2"); disc(g, x, y - 8, 4, 4, INK); disc(g, x, y - 8, 3, 3, "#7a7f92"); box(g, x - 2, y - 10, 1, 1, "#e8ecf8"); }
    },
    live: (g, s, t) => { for (const x of [s.L - 9, s.R + 9]) { const y = s.top + 24, k = Math.sin(t * 1.3 + x) * 1.2; box(g, x - 1, y - 9, 2, 5, "#7a7f92"); box(g, x - 5 + k, y - 5, 10, 3, INK); box(g, x - 4 + k, y - 2, 8, 11, INK); box(g, x - 3 + k, y - 2, 6, 10, "#ffb84a"); box(g, x - 1 + k, y, 2, 6, "#fff2c0"); box(g, x - 5 + k, y + 8, 10, 2, "#4a4e60"); glow(g, x + k, y + 3, 17, "#ffb04a", 0.45 + Math.sin(t * 6 + x) * 0.07); } },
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
    still: (g, s) => { band(g, s, 0, 8, (k) => (k === "foot" ? "#6a3f28" : INK)); band(g, s, 8, 1, INK); band(g, s, 6, 2, (k) => (k === "foot" ? "#9a6440" : INK)); for (const p of s.walk(3, 7)) if (p.side === "foot") box(g, p.x, p.y - 2, 1, 6, "#472616"); },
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
      for (const x of [s.L - 6, s.R + 6]) { box(g, x - 8, s.top - 12, 16, 13, INK); box(g, x - 7, s.top - 11, 14, 11, "#747a8c"); box(g, x - 7, s.top - 11, 14, 2, "#a4aabc"); box(g, x - 7, s.top - 2, 14, 2, "#434756"); for (const [d, h] of [[-4, 3], [0, 5], [4, 2]]) { box(g, x + d - 1, s.top - 11 - h, 3, h, "#e8e2c8"); box(g, x + d + 1, s.top - 11 - h, 1, h, "#b0a88a"); } }
      for (const d of [-1, 1]) for (let i = 0; i < 6; i++) box(g, s.cx + d * (9 + i * 3) - 1, s.top - 9 + i * 0.7, 3, 4 - i * 0.4, i % 2 ? bone : "#b8aa8a");
      disc(g, s.cx, s.top - 9, 10, 9, INK); disc(g, s.cx, s.top - 10, 8, 7, bone); box(g, s.cx - 5, s.top - 5, 10, 5, bone); disc(g, s.cx - 3, s.top - 13, 3, 2, "#fff8e4"); for (const d of [-4, 3]) disc(g, s.cx + d + 0.5, s.top - 9, 2, 2, INK); box(g, s.cx - 1, s.top - 6, 2, 2, INK); for (let i = -4; i < 5; i += 2) box(g, s.cx + i, s.top - 2, 1, 2, INK);
    },
    live: (g, s, t) => { for (const x of [s.L - 6, s.R + 6]) for (const [d, h] of [[-4, 3], [0, 5], [4, 2]]) flame(g, x + d + 0.5, s.top - 12 - h, 1.6, t + d, "#4ae88a", "#e8ffd8"); const k = 0.6 + Math.sin(t * 2) * 0.4; for (const d of [-3.5, 3.5]) { g.globalAlpha = k; box(g, s.cx + d - 1, s.top - 10, 2, 2, "#7dffb0"); g.globalAlpha = 1; glow(g, s.cx + d, s.top - 9, 6, "#4ae88a", k * 0.6); } },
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
      const x = s.R + 1, y = s.top - 7 + Math.sin(t * 1.6), open = 1 + Math.max(0, Math.sin(t * 0.9)) * 3;
      for (let i = 0; i < 9; i++) { const a = 1.7 + i * 0.36, r = 11 + Math.sin(t * 3 + i) * 1.4; stroke(g, x, y, x + Math.cos(a) * -r, y - Math.sin(a) * r * 0.9, 2, i % 2 ? "#ffc83a" : "#ff8a2a"); }
      disc(g, x, y, 10, 8, INK); disc(g, x, y, 9, 7, "#d8322c"); disc(g, x - 2, y - 3, 5, 3, "#ff6a4a"); box(g, x + 4, y - 3, 13, 7, INK); box(g, x + 5, y - 2, 11, 5, "#d8322c"); box(g, x + 5, y - 2, 11, 1, "#ff6a4a"); box(g, x + 13, y - 4, 3, 3, "#ffc83a"); box(g, x + 4, y + 3 + open, 11, 4, INK); box(g, x + 4, y + 3 + open, 10, 3, "#b0221f"); box(g, x + 5, y + 3, 9, open, "#4a0a14"); for (let i = 0; i < 4; i++) box(g, x + 6 + i * 3, y + 3, 1, 2, "#fffaf0");
      for (const d of [0, 5]) { stroke(g, x - 3 + d, y - 6, x - 8 + d, y - 12, 2, INK); stroke(g, x - 3 + d, y - 6, x - 7 + d, y - 11, 1, "#ffe08a"); } box(g, x + 1, y - 4, 5, 4, INK); box(g, x + 2, y - 3, 3, 2, "#ffee8a"); box(g, x + 4, y - 3, 1, 2, INK); glow(g, x + 3, y - 2, 7, "#ffd84a", 0.5);
      for (const d of [0, 3]) for (let i = 0; i < 12; i++) box(g, x + 14 - i * 0.2 + Math.sin(t * 2 + i * 0.4 + d) * 1.6, y + 2 + i + d * 0.5, 1, 1, "#ffc83a");
      if (open > 2.6) for (let i = 0; i < 7; i++) { const q = (t * 2 + i / 7) % 1; g.globalAlpha = 1 - q; disc(g, x + 13 + q * 5, y + 5 + q * 16, 1 + q * 2, 1 + q * 2, q < 0.4 ? "#fff0a0" : "#ff7a2a"); g.globalAlpha = 1; }
    },
  },
  // o trono do Rei Oculto: madeira queimada, galhada e a máscara no alto
  antlers: {
    still: (g, s) => {
      const limbs: [number, number, number, number, number][] = [], limb = (x: number, y: number, x1: number, y1: number, w: number) => { stroke(g, x, y, x1, y1, w + 2, INK); limbs.push([x, y, x1, y1, w]); };
      for (const d of [-1, 1]) { const x = s.cx + d * 9; limb(x, s.top - 5, x + d * 16, s.top - 12, 3); limb(x + d * 16, s.top - 12, x + d * Math.min(34, s.half), s.top - 10, 2); limb(x + d * 7, s.top - 8, x + d * 8, s.top - 19, 2); limb(x + d * 16, s.top - 12, x + d * 19, s.top - 19, 1); limb(x + d * 25, s.top - 11, x + d * 30, s.top - 18, 1); }
      for (const [x, y, x1, y1, w] of limbs) { stroke(g, x, y, x1, y1, w, "#c4a67c"); stroke(g, x, y - 1, x1, y1 - 1, 1, "#f2e0ba"); }
      bevel(g, s, 1, 8, "#2b2026"); for (const p of s.walk(5, 6)) box(g, p.x + p.ny * 2, p.y + p.nx * 2, Math.abs(p.ny) > 0.5 ? 5 : 1, Math.abs(p.ny) > 0.5 ? 1 : 5, p.i % 2 ? "#161016" : "#44333a");
      for (const [x, y] of [[s.L - 5, s.top - 5], [s.R + 5, s.top - 5], [s.L - 5, s.low], [s.R + 5, s.low]]) { disc(g, x, y, 6, 6, INK); disc(g, x, y, 5, 5, "#c88a2c"); disc(g, x, y, 3, 3, "#2b2026"); box(g, x - 3, y - 4, 3, 1, "#ffe08a"); }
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
export function drawMount(g: G, w: number, h: number, t: number, m: CardMount, gap: number, front = false) {
  const s = shield(w, h, gap), art = MOUNTS[m];
  if (front) { art.front?.(g, s, t); return; }
  if (art.still) {
    const id = `${m}|${w}|${h}|${gap}`; let pic = kept.get(id);
    if (!pic) { if (kept.size > 40) kept.clear(); pic = document.createElement("canvas"); pic.width = w; pic.height = h; art.still(pic.getContext("2d")!, s); kept.set(id, pic); }
    g.drawImage(pic, 0, 0);
  }
  art.live?.(g, s, t);
}

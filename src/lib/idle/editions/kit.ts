import type { Part } from "../wardrobe";

/**
 * Peças comuns das skins: o que cada herói usa para pintar o cenário atrás dele, as partículas e o brilho do corpo.
 * O ponto (0, 0) fica entre os pés e o y sobe negativo.
 */

type G = CanvasRenderingContext2D;
export type Glow = (g: G, x: number, y: number, r: number, color: string, a: number) => void;
export type Pt = readonly [number, number];
/** Como as partículas andam: subindo, caindo, em volta do corpo ou em espiral. */
export type Flow = "up" | "fall" | "orbit" | "swirl";
/** O que se mexe por dentro do corpo do herói. */
export type Body = "stars" | "lava" | "shine" | "scan" | "ghost" | "liquid" | "frost" | "circuit" | "runes" | "ink" | "static" | "dapple" | "prism" | "pulse" | "rage";
export type Tones = readonly [string, string, string];

export type Edition = {
  /** As três cores da skin: a principal, a clara e a escura. */
  c: Tones;
  /** A roupa da skin, por pedaço do boneco. O que o Editor escolheu na carta vale mais. */
  wear: Partial<Record<Part, string>>;
  body: Body;
  /** A partícula dele, ponto a ponto: `a`, `b` e `c` são as cores da skin, `w` é branco e `k`, quase preto. */
  mote: string[]; flow: Flow; motes?: number;
  back: (k: Kit) => void; front?: (k: Kit) => void;
};

export type Kit = {
  t: number; /** Meia largura e altura do cenário. Crescem enquanto o especial acontece. */ R: number; H: number; A: string; B: string; C: string;
  px: (u: number, v: number, w: number, h: number, c: string, a?: number) => void;
  line: (u0: number, v0: number, u1: number, v1: number, c: string, a?: number, w?: number) => void;
  disc: (u: number, v: number, rx: number, ry: number, c: string, a?: number) => void;
  /** Aro, inteiro ou só de um ângulo ao outro. */
  hoop: (u: number, v: number, rx: number, ry: number, c: string, a?: number, w?: number, from?: number, to?: number) => void;
  poly: (pts: Pt[], c: string, a?: number) => void;
  art: (u: number, v: number, rows: string[], a?: number, flip?: boolean, s?: number) => void;
  glow: (u: number, v: number, r: number, c: string, a: number) => void;
};

export const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
export const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
/** Vai de 0 a 1 e recomeça a cada `every` segundos. */
export const loop = (t: number, every: number, from = 0) => { const v = t / every + from; return v - Math.floor(v); };
/** Aparece e some sem pular nas pontas do caminho. */
export const fade = (k: number) => Math.max(0, Math.min(1, k * 6, (1 - k) * 3));

/** `power` é a força de tudo, de 0 a 1, e `surge` diz quanto o especial está aceso. */
export function kitOf(g: G, glow: Glow, [A, B, C]: Tones, x: number, y: number, tall: number, wide: number, t: number, power = 1, surge = 0): Kit {
  const X = Math.round(x), Y = Math.round(y), tone: Record<string, string> = { a: A, b: B, c: C, w: "#ffffff", k: "#15101e" };
  const set = (c: string, a: number) => { g.globalAlpha = Math.max(0, Math.min(1, a * power)); g.fillStyle = c; };
  const px: Kit["px"] = (u, v, w, h, c, a = 1) => { set(c, a); g.fillRect(X + Math.round(u), Y + Math.round(v), Math.round(w), Math.round(h)); g.globalAlpha = 1; };
  return {
    t, R: (wide + 14) * (1 + surge * 0.3), H: (tall + 9) * (1 + surge * 0.2), A, B, C, px,
    line(u0, v0, u1, v1, c, a = 1, w = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0)))); set(c, a); for (let i = 0; i <= n; i++) g.fillRect(X + Math.round(u0 + ((u1 - u0) * i) / n - (w - 1) / 2), Y + Math.round(v0 + ((v1 - v0) * i) / n - (w - 1) / 2), w, w); g.globalAlpha = 1; },
    disc(u, v, rx, ry, c, a = 1) { set(c, a); const cy = Math.round(v), n = Math.floor(ry); for (let j = -n; j <= n; j++) { const h = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.4)) ** 2))); g.fillRect(X + Math.round(u) - h, Y + cy + j, h * 2 + 1, 1); } g.globalAlpha = 1; },
    hoop(u, v, rx, ry, c, a = 1, w = 1, from = 0, to = TAU) { set(c, a); const n = Math.max(6, Math.ceil(((rx + ry) * 3.4 * (to - from)) / TAU)); let was = ""; for (let i = 0; i <= n; i++) { const q = from + ((to - from) * i) / n, px = X + Math.round(u + cos(q) * rx - (w - 1) / 2), py = Y + Math.round(v + sin(q) * ry - (w - 1) / 2), key = `${px},${py}`; if (key !== was) g.fillRect(px, py, w, w); was = key; } g.globalAlpha = 1; },
    poly(pts, c, a = 1) {
      set(c, a);
      const ys = pts.map((p) => p[1]), top = Math.round(Math.min(...ys)), end = Math.round(Math.max(...ys));
      for (let v = top; v < end; v++) {
        const m = v + 0.5, cross = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return p[1] <= m !== q[1] <= m ? [p[0] + ((m - p[1]) / (q[1] - p[1])) * (q[0] - p[0])] : []; }).sort((p, q) => p - q);
        for (let i = 0; i + 1 < cross.length; i += 2) { const u = Math.round(cross[i]), w = Math.round(cross[i + 1]) - u; if (w > 0) g.fillRect(X + u, Y + v, w, 1); }
      }
      g.globalAlpha = 1;
    },
    art(u, v, rows, a = 1, flip = false, s = 1) {
      const w = rows[0].length, x0 = X + Math.round(u - (w * s) / 2), y0 = Y + Math.round(v - (rows.length * s) / 2);
      rows.forEach((row, j) => { for (let i = 0; i < w; i++) { const c = tone[row[flip ? w - 1 - i : i]]; if (c) { set(c, a); g.fillRect(x0 + i * s, y0 + j * s, s, s); } } });
      g.globalAlpha = 1;
    },
    glow: (u, v, r, c, a) => glow(g, X + Math.round(u), Y + Math.round(v), r, c, a * power),
  };
}

/** Árvore seca, galho por galho; balança de leve. */
export function twig(k: Kit, u: number, v: number, a: number, l: number, w: number, c: string) {
  const n = u + cos(a) * l, m = v + sin(a) * l;
  k.line(u, v, n, m, c, 1, w);
  if (w > 1) { twig(k, n, m, a - 0.5 + sin(k.t * 0.7 + u) * 0.03, l * 0.74, w - 1, c); twig(k, n, m, a + 0.55, l * 0.66, w - 1, c); }
}

/** As partículas da skin em volta do corpo. Uma parte passa na frente dele. */
export function drift(k: Kit, { mote, flow, motes = 7 }: Edition, front: boolean, surge = 0) {
  const { t, R, H } = k, n = Math.round(motes * (1 + surge * 0.8));
  for (let i = 0; i < n; i++) {
    if (flow === "orbit") { const q = t * 1.15 + (i * TAU) / n; if (sin(q) > 0 === front) k.art(cos(q) * (R + 1), -H * 0.46 + sin(q) * 7 + cos(q + 1) * 5, mote, 0.95, cos(q) < 0); continue; }
    const p = loop(t, 3.4 + rnd(i) * 2.4, rnd(i + 20)), turn = Math.floor(t / (3.4 + rnd(i) * 2.4) + rnd(i + 20)) * 7 + i;
    if (flow === "swirl") { const q = t * 2.2 + i * 2.4; if (sin(q) > 0 === front) k.art(cos(q) * R * (0.45 + p * 0.6), -2 - p * H, mote, fade(p), cos(q) < 0); continue; }
    if (i % 3 === 0 !== front) continue;
    const u = (rnd(turn) - 0.5) * R * 2.1 + sin(t * 1.7 + i) * 3;
    k.art(u, flow === "up" ? -2 - p * (H + 2) : -H - 6 + p * (H + 5), mote, fade(p), i % 2 === 0);
  }
}

/** O brilho que corre por dentro do corpo, já na cor da skin. Quem chama corta no contorno do herói. */
export function drawBody(k: Kit, body: Body, tall: number, wide: number) {
  const { t, px, line, disc, A, B, C } = k, W = wide + 16, T = tall + 14;
  switch (body) {
    case "stars": for (let i = 0; i < 26; i++) { const a = 0.35 + 0.65 * sin(t * 2.4 + i * 1.9); if (a > 0) { const u = ((rnd(i) * 2 * W + t * 2.5) % (2 * W)) - W, v = -rnd(i + 50) * T; px(u, v, 1, 1, i % 3 ? B : "#ffffff", a); if (i % 5 === 0) { px(u - 1, v, 3, 1, A, a * 0.7); px(u, v - 1, 1, 3, A, a * 0.7); } } } for (let v = 0; v < T; v++) px(sin(v * 0.17 + t * 0.7) * wide * 0.7 - 5, -v, 9, 1, A, 0.16); break;
    case "lava": for (let i = 0; i < 6; i++) { let u = -wide - 2 + i * ((wide * 2 + 4) / 5); for (let j = 0; j < T / 4; j++) { const n = u + (rnd(i * 13 + j) - 0.5) * 7, a = 0.35 + 0.45 * sin(t * 3 - j * 0.7 + i); if (a > 0.05) line(u, -j * 4, n, -j * 4 - 4, j % 3 ? A : B, a); u = n; } } for (let v = 0; v < T * 0.4; v++) px(-W, -v, W * 2, 1, A, 0.26 * (1 - v / (T * 0.4))); break;
    case "shine": { const s = loop(t, 2.8) * 2.2; if (s < 1) for (let v = 0; v < T; v++) { const u = -W - 12 + s * (W * 2 + 24 + T / 2) - v / 2 + 6; px(u, -v, 5, 1, B, 0.55); px(u + 7, -v, 2, 1, "#ffffff", 0.45); } for (let v = 0; v < T; v++) px(-W, -v, W * 2, 1, A, 0.08 + 0.05 * sin(t * 1.6)); break; }
    case "scan": for (let v = 0; v < T; v += 3) px(-W, -v, W * 2, 1, A, 0.2); { const v = loop(t, 1.9) * (T + 8); px(-W, -v, W * 2, 2, B, 0.6); px(-W, -v + 2, W * 2, 3, A, 0.25); } break;
    case "ghost": for (let v = 0; v < T; v++) { const a = 0.13 + 0.15 * sin(v * 0.4 - t * 3); px(-W, -v, W * 2, 1, A, Math.max(0, a) + Math.max(0, 0.32 - v / T)); } for (let i = 0; i < 4; i++) { const p = loop(t, 2.2, i / 4); px((rnd(i) - 0.5) * wide * 2, -p * T, 2, 7, B, fade(p) * 0.5); } break;
    case "liquid": for (let v = 0; v < T; v++) { px(sin(v * 0.24 + t * 2.2) * wide * 0.8 - 2, -v, 4, 1, A, 0.4); px(sin(v * 0.19 - t * 1.7 + 2) * wide * 0.9 - 1, -v, 2, 1, B, 0.5); } for (let i = 0; i < 6; i++) { const p = loop(t, 2.6, rnd(i)); disc((rnd(i + 4) - 0.5) * wide * 2, -p * T, 1, 1, "#ffffff", fade(p) * 0.6); } break;
    case "frost": for (let i = -W; i < W; i += 2) { const h = 6 + rnd(i + 99) * T * 0.36; px(i, -h, 2, h, A, 0.32); px(i, -h, 1, 2, "#ffffff", 0.7); } for (let i = 0; i < 9; i++) { const a = sin(t * 2 + i * 2.3); if (a > 0.2) { const u = (rnd(i) - 0.5) * wide * 2.2, v = -rnd(i + 7) * T; px(u - 1, v, 3, 1, B, a); px(u, v - 1, 1, 3, B, a); } } break;
    case "circuit": for (let i = 0; i < 7; i++) { const u = -wide + i * (wide / 3), v = -rnd(i + 3) * T * 0.5, h = 10 + rnd(i) * 14, p = loop(t, 1.3, rnd(i + 8)); px(u, v - h, 1, h, A, 0.45); px(u, v - h, 4, 1, A, 0.45); px(u - 1, v - h * p, 3, 3, B, 0.8); } break;
    case "runes": for (let i = 0; i < 11; i++) { const a = sin(t * 1.8 + i * 2.1); if (a > 0) { const u = (rnd(i) - 0.5) * wide * 2.2, v = -4 - rnd(i + 30) * T * 0.9; px(u, v, 1, 5, B, a); px(u - 1, v + (i % 3), 3, 1, A, a); if (i % 2) px(u + 1, v + 3, 2, 1, B, a); } } for (let v = 0; v < T; v++) px(-W, -v, W * 2, 1, A, 0.1 + 0.06 * sin(t * 2)); break;
    case "ink": for (let i = 0; i < 9; i++) { const u = -wide - 1 + i * ((wide * 2 + 2) / 8), p = loop(t, 2.4 + rnd(i), rnd(i + 5)), h = 5 + rnd(i) * 9; px(u, -T + p * (T + 8), 2, h, [A, B, C][i % 3], 0.55); px(u - 1, -T + p * (T + 8) + h - 2, 4, 3, [A, B, C][i % 3], 0.65); } break;
    case "static": for (let j = 0; j < 2; j++) { const f = Math.floor(t * 9 + j * 0.5) + j * 31; if (rnd(f) < 0.35) continue; let u = (rnd(f + 1) - 0.5) * wide * 1.6; for (let i = 0; i < T / 5; i++) { const n = u + (rnd(f + i * 3) - 0.5) * 9; line(u, -T + i * 5, n, -T + i * 5 + 5, i % 2 ? B : "#ffffff", 0.75); u = n; } } for (let v = 0; v < T; v++) px(-W, -v, W * 2, 1, A, 0.12 + 0.08 * sin(t * 13)); break;
    case "dapple": for (let i = 0; i < 9; i++) { const p = loop(t, 5 + rnd(i) * 3, rnd(i + 2)); disc(-W + p * W * 2, -rnd(i + 11) * T + p * 9, 3, 2, i % 2 ? A : B, 0.34 * fade(p)); } break;
    case "prism": for (let v = 0; v < T; v++) for (let i = -3; i < 5; i++) px(i * 12 + ((t * 9 + v * 0.7) % 12) - 6, -v, 3, 1, [A, B, C][((i % 3) + 3) % 3], 0.3); break;
    case "pulse": { const b = loop(t, 1.1), beat = Math.max(0, 1 - b * 5) + Math.max(0, 1 - Math.abs(b - 0.28) * 9) * 0.7, r = b * T; for (let v = 0; v < T; v++) px(-W, -v, W * 2, 1, A, 0.1 + beat * 0.32); disc(0, -tall * 0.6, r, r, B, 0.3 * (1 - b)); break; }
    case "rage": for (let v = 0; v < T; v++) px(-W, -v, W * 2, 1, A, Math.max(0, 0.42 - v / T / 1.8) * (0.75 + 0.25 * sin(t * 7))); for (let i = 0; i < 5; i++) { const p = loop(t, 0.8, i / 5), u = (rnd(i) - 0.5) * wide * 2.4; line(u, -p * T, u + 3, -p * T - 6, B, 0.8 * (1 - p)); } break;
  }
}

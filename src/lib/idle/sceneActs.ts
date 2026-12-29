import type { SceneKey } from "./places";
import { EYE, eclipse, maelstrom, sheen, wet } from "./scenePark";
import { GROUND, TILE, VIEW_H, box, bricks, disc, glow, mist, noise, placeArt, pool, stroke, taper, tower, type Layer, type Scene } from "./scenes";
import { canvas, shade } from "./sprites";

/**
 * O caminho até o chefão: cada local tem três atos. O primeiro é o lugar como ele é; no segundo algo mudou; no terceiro já é a vizinhança do chefão.
 * Cada ato pinta por cima das camadas do lugar e acende coisas que se mexem.
 */
type G = CanvasRenderingContext2D;
/** O que se mexe: desenhado a cada quadro, em cima das camadas e atrás de quem luta. `t` em segundos. */
export type Live = (g: G, w: number, t: number, scroll: number) => void;
type Act = { tint: string; far: number; near: number; dust: string; back?: (g: G) => void; mid?: (g: G) => void; foot?: (g: G) => void; live?: Live };

// ---------- o que se mexe ----------

/** Uma luz macia em cima do que já está pintado. */
export const halo = (g: G, x: number, y: number, r: number, c: string, a: number) => { g.globalCompositeOperation = "lighter"; const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c + Math.round(Math.min(1, a) * 255).toString(16).padStart(2, "0")); k.addColorStop(1, c + "00"); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over"; };
/** Repete um ponto do cenário ao longo do palco, andando com a camada dele. */
const along = (w: number, scroll: number, speed: number, at: number, draw: (x: number) => void) => { for (let x = (((at - Math.floor(scroll * speed)) % TILE) + TILE) % TILE - TILE; x < w + 60; x += TILE) if (x > -60) draw(x); };
export const rain = (c: string, many = 46, wind = 0.35): Live => (g, w, t) => { g.fillStyle = c; for (let i = 0; i < many; i++) { const v = 170 + noise(i) * 90, y = (noise(i * 3) * VIEW_H + t * v) % VIEW_H, x = (((noise(i * 7) * (w + 60) - y * wind) % (w + 60)) + w + 60) % (w + 60); g.globalAlpha = 0.3 + noise(i * 5) * 0.4; for (let k = 0; k < 4; k++) g.fillRect(Math.round(x - k * wind * 2), Math.round(y + k * 2), 1, 2); } g.globalAlpha = 1; };
/** Coisas que sobem devagar: brasa, bolha, lanterna. */
export const rise = (many: number, draw: (g: G, x: number, y: number, k: number, i: number) => void, speed = 0.12): Live => (g, w, t) => { for (let i = 0; i < many; i++) { const k = (noise(i * 11) + t * speed * (0.6 + noise(i * 5) * 0.8)) % 1; draw(g, noise(i * 3) * w + Math.sin(t * 0.8 + i) * 6, GROUND + 6 - k * (GROUND + 10), k, i); } g.globalAlpha = 1; };
export const embers = (c: string, many = 26) => rise(many, (g, x, y, k, i) => { g.globalAlpha = Math.min(1, (1 - k) * 2) * 0.9; g.fillStyle = i % 3 ? c : "#fff0b8"; g.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }, 0.16);
/** Chama de tocha ou de incêndio, em degraus. */
export const fire = (g: G, x: number, y: number, h: number, t: number, a = "#ff6a1e", b = "#ffc04a", c = "#fff4c0") => { for (const [k, col] of [[1, a], [0.66, b], [0.34, c]] as const) for (let i = 0; i < h * k; i += 2) { const q = i / (h * k), w = Math.round(h * 0.42 * k * (1 - q) * (0.8 + 0.2 * Math.sin(t * 11 + x))) + 1; box(g, x - w / 2 + Math.sin(t * 9 + i * 0.5 + x) * q * 3, y - i - 2, w, 2, col); } };
const bolt = (g: G, x: number, h: number, seed: number, c: string) => { let at = x; for (let y = 0; y < h; y += 7) { const to = at + (noise(seed + y) - 0.5) * 16; stroke(g, at, y, to, y + 7, y < h * 0.5 ? 2 : 1, c); at = to; } };
/** Raio de tempos em tempos, com o clarão. */
export const storm = (c: string, every = 5): Live => (g, w, t) => { const n = Math.floor(t / every), k = (t % every) / 0.45; if (k > 1) return; g.globalAlpha = (1 - k) * 0.28; g.fillStyle = c; g.fillRect(0, 0, w, VIEW_H); g.globalAlpha = 1 - k; bolt(g, 30 + noise(n * 9) * (w - 60), 96, n, "#ffffff"); g.globalAlpha = 1; };
/** Olhos que piscam no escuro, sempre no mesmo lugar do cenário. */
const eyes = (g: G, w: number, scroll: number, t: number, c: string, spots: [number, number, number?][], speed = 0.6) => spots.forEach(([x, y, r = 1], i) => { if ((t * 0.5 + i * 0.37) % 1 < 0.12) return; along(w, scroll, speed, x, (at) => { box(g, at, y, r + 1, r, c); box(g, at + 4 + r, y, r + 1, r, c); }); });
export const many = (...all: Live[]): Live => (g, w, t, s) => { for (const f of all) f(g, w, t, s); };
/** Névoa baixa que corre em faixas. */
export const fog = (c: string, a = 0.22, y = GROUND - 12): Live => (g, w, t) => { g.fillStyle = c; for (let k = 0; k < 3; k++) for (let i = -1; i < 5; i++) { const x = (((i * 110 + t * (7 + k * 5) + k * 40) % (w + 220)) + w + 220) % (w + 220) - 110; g.globalAlpha = a * (0.6 + k * 0.2); for (let j = 0; j < 7; j++) g.fillRect(Math.round(x + j * j * 0.7), y + k * 13 + j - 3, Math.round(100 - Math.abs(j - 3) * 18), 1); } g.globalAlpha = 1; };

// ---------- peças pintadas ----------

/** Folhas secas que sobem girando para o céu. */
const leaves = (n: number) => rise(n, (g, x, y, k, i) => { g.globalAlpha = Math.min(1, (1 - k) * 2) * 0.85; g.fillStyle = i % 3 ? "#8a6a68" : "#a88470"; const flat = Math.sin(k * 40 + i) > 0; g.fillRect(Math.round(x), Math.round(y), flat ? 3 : 1, flat ? 1 : 2); }, 0.09);
/** Pedaço do parque solto no ar: grama, terra e, nos grandes, um poste ou uma árvore. */
const islet = (g: G, x: number, y: number, r: number, full = false) => { for (let i = 0; i < r; i++) { const w = r * 2 * (1 - (i / r) ** 1.6) + noise(x + i) * 3; box(g, x - w / 2 + noise(i + x) * 2, y + i, w, 1, i < 3 ? "#565b84" : i % 4 === 1 ? "#3c4068" : "#34375e"); } disc(g, x, y, r, 2, "#4a6078"); box(g, x - r * 0.8, y - 2, r, 1, "#64809a"); if (full && r > 10) { stroke(g, x - 3, y, x - 4, y - 13, 2, "#1f2144"); disc(g, x - 4, y - 16, 8, 5, "#2c3058"); disc(g, x - 6, y - 18, 5, 3, "#3c4170"); box(g, x + 5, y - 7, 6, 6, "#686d8f"); box(g, x + 5, y - 7, 6, 1, "#8a90b0"); } };

export const pine = (g: G, x: number, h: number, c: string, foot = GROUND) => { box(g, x - 2, foot - h * 0.3, 4, h * 0.3, shade(c, -0.4)); for (let k = 0; k < 5; k++) taper(g, x, Math.round(foot - h + k * h * 0.17), 1, h * (0.18 + k * 0.075), Math.round(h * 0.24), shade(c, k % 2 ? 0 : 0.1)); };
export const shroom = (g: G, x: number, h: number, cap: string, foot = GROUND) => { const r = h * 0.62; box(g, x - h * 0.1, foot - h * 0.7, h * 0.2, h * 0.7, "#d8d0b0"); box(g, x + h * 0.02, foot - h * 0.7, h * 0.08, h * 0.7, "#a89a80"); disc(g, x, foot - h * 0.6, r, h * 0.42, cap, -1, 0.1); disc(g, x - r * 0.2, foot - h * 0.72, r * 0.6, h * 0.16, shade(cap, 0.3)); for (let i = 0; i < 4; i++) disc(g, x - r * 0.6 + i * r * 0.4, foot - h * 0.66 - (i % 2) * h * 0.14, 2, 2, "#fff8d0"); glow(g, x, foot - h * 0.55, h * 1.1, cap, 0.4); };
const crack = (g: G, x: number, y: number, n: number, c: string, down = 1) => { let a = x, b = y; for (let i = 0; i < n; i++) { const u = a + (noise(x + i * 3) - 0.5) * 12, v = b + (4 + noise(i + y) * 5) * down; stroke(g, a, b, u, v, 1, c); if (i % 2) stroke(g, a, b, a + (noise(i * 9 + x) - 0.5) * 16, b + 5 * down, 1, c); a = u; b = v; } };
export const banner = (g: G, x: number, y: number, w: number, h: number, c: string, mark: string) => { box(g, x - 2, y - 2, w + 4, 2, "#c8a45a"); box(g, x, y, w, h, c); box(g, x, y, 1, h, shade(c, 0.3)); box(g, x + w - 2, y, 2, h, shade(c, -0.3)); for (let i = 0; i < w / 2; i++) box(g, x + i, y + h, 1, i, c); for (let i = 0; i < w / 2; i++) box(g, x + w - 1 - i, y + h, 1, i, c); disc(g, x + w / 2, y + h * 0.4, w * 0.28, w * 0.28, mark); disc(g, x + w / 2, y + h * 0.4, w * 0.12, w * 0.12, c); };
export const bones = (g: G, x: number, y: number, n = 1) => { for (let i = 0; i < n; i++) { const u = x + i * 9, v = y - (i % 2) * 4; disc(g, u, v - 4, 4, 4, "#d8cfb4"); box(g, u - 3, v - 1, 6, 3, "#b8ad90"); box(g, u - 3, v - 5, 2, 2, "#17121c"); box(g, u + 1, v - 5, 2, 2, "#17121c"); } };
export const chain = (g: G, x: number, h: number, c = "#4a4a58") => { for (let y = 0; y < h; y += 4) { box(g, x, y, 2, 3, c); box(g, x, y, 1, 3, shade(c, 0.35)); } };
const wreck = (g: G, x: number, w: number, c: string) => { for (let i = 0; i < 9; i++) { const h = 4 + noise(x + i) * 13; box(g, x + (i * w) / 9, GROUND - h, w / 8, h, shade(c, (noise(i + x) - 0.5) * 0.5)); } for (let i = 0; i < 3; i++) stroke(g, x + (i * w) / 3 + 4, GROUND - 4, x + (i * w) / 3 + 14, GROUND - 24 - noise(i) * 8, 1, "#1a1620"); };
export const torch = (g: G, x: number, y: number) => { box(g, x - 1, y, 3, 14, "#5a3a22"); box(g, x - 3, y - 2, 7, 3, "#8a6a3a"); };
const vines = (g: G, xs: number[], top: number, c: string) => { for (const x of xs) for (let i = 0; i < 3; i++) { const h = 14 + noise(x + i) * 34; box(g, x + i * 5, top, 1, h, c); for (let y = 4; y < h; y += 6) box(g, x + i * 5 - 1 + (y % 4 ? 2 : 0), top + y, 2, 2, shade(c, 0.25)); } };
const water = (g: G, c: string, pale: string, top = GROUND + 2) => { for (let y = top; y < VIEW_H; y++) box(g, 0, y, TILE, 1, shade(c, -((y - top) / 60))); for (let i = 0; i < 60; i++) box(g, noise(i * 3) * TILE, top + 2 + noise(i * 7) * (VIEW_H - top - 3), 6 + noise(i) * 22, 1, noise(i * 5) > 0.7 ? "#ffffff" : pale); };
const strings = (g: G, y: number, c: string[]) => { for (let i = 0; i < 24; i++) { const x = i * 16, d = Math.sin((i / 6) * Math.PI) ** 2 * 10; box(g, x, y + d - 3, 16, 1, "#2a1a20"); disc(g, x + 6, y + d + 3, 4, 5, c[i % c.length]); box(g, x + 4, y + d - 2, 5, 1, "#ffd86b"); glow(g, x + 6, y + d + 3, 16, c[i % c.length], 0.4); } };

const ripple = (c: string): Live => (g, w, t, s) => { g.fillStyle = c; for (let i = 0; i < 16; i++) { const y = GROUND + 6 + noise(i) * 32, len = 8 + Math.sin(t * 1.7 + i) * 6; g.globalAlpha = 0.35 + 0.3 * Math.sin(t * 2 + i * 1.3); along(w, s, 1, noise(i * 5) * TILE, (x) => g.fillRect(Math.round(x), Math.round(y), Math.round(len), 1)); } g.globalAlpha = 1; };
const flicker = (spots: [number, number][], h: number, speed = 0.6, tones?: [string, string, string]): Live => (g, w, t, s) => { for (const [x, y] of spots) along(w, s, speed, x, (at) => { fire(g, at, y, h, t, ...(tones ?? [])); halo(g, at, y - h * 0.4, h * 2.4, tones?.[0] ?? "#ff8a2a", 0.28 + 0.06 * Math.sin(t * 13 + x)); }); };
const GREEN: [string, string, string] = ["#1f9c58", "#6fe88a", "#e8ffe0"];

/** Os atos 2 e 3 de cada local. O 1 é o próprio lugar. */
const ACTS: Record<SceneKey, [Act, Act]> = {
  // esgoto: galeria alagada com cogumelos, e depois as ruínas do templo do Midboss
  sewer: [
    { tint: "#1f7a4a", far: 0.3, near: 0.16, dust: "#b8ff8a",
      back: (g) => { for (const x of [20, 150, 278]) shroom(g, x, 34, "#7ad04a", 140); vines(g, [0, 110, 236, 352], 30, "#3f8a48"); },
      mid: (g) => { for (const [x, h] of [[60, 30], [78, 20], [190, 38], [246, 22], [318, 34]] as const) shroom(g, x, h, x % 4 ? "#5fe0a0" : "#c8e05a"); for (const x of [100, 300]) { box(g, x, 52, 30, 12, "#54706f"); box(g, x, 53, 30, 2, "#8aa8a4"); box(g, x + 28, 50, 4, 16, "#33474a"); } },
      foot: (g) => water(g, "#1c6a50", "#6fe8b8"),
      live: many((g, w, t, s) => { for (const x of [130, 330]) along(w, s, 0.6, x, (at) => { for (let i = 0; i < 12; i++) { const k = (t * 1.6 + i / 12) % 1; box(g, at + k * 16, 58 + k * k * 86, 4, 7, i % 3 ? "#3fc79c" : "#c8ffe8"); } }); }, ripple("#b8ffe0"), (g, w, t, s) => eyes(g, w, s, t, "#ff6a4a", [[36, 130], [172, 134], [290, 128]])) },
    { tint: "#4a2a8a", far: 0.46, near: 0.24, dust: "#c79aff",
      back: (g) => { for (let i = 0; i < 6; i++) { const x = 32 + i * 64; box(g, x - 9, 34, 18, 22, "#3a3350"); disc(g, x, 45, 6, 6, "#c08cff"); disc(g, x, 45, 3, 3, "#2a1a44"); box(g, x - 1, 38, 2, 14, "#c08cff"); glow(g, x, 45, 26, "#b06aff", 0.6); } },
      mid: (g) => { for (const x of [92, 220, 348]) { box(g, x - 10, 96, 20, GROUND - 96, "#4a4560"); box(g, x - 13, 92, 26, 6, "#6a6488"); box(g, x - 13, GROUND - 8, 26, 8, "#6a6488"); for (let y = 102; y < 130; y += 7) box(g, x - 6, y, 12, 2, "#2c2840"); torch(g, x, 78); } for (const x of [30, 156, 284]) { bones(g, x, GROUND - 1, 4); chain(g, x + 12, 70); chain(g, x + 40, 48); } },
      foot: (g) => { for (const x of [60, 190, 320]) { pool(g, x, 160, 44, 12, "#a05aff", 0.7); crack(g, x, GROUND + 4, 6, "#c08cff"); } },
      live: many(flicker([[92, 78], [220, 78], [348, 78]], 16, 0.6, ["#8a3aff", "#c79aff", "#ffffff"]), embers("#b98aff", 16)) },
  ],
  // Times Square: chuva e apagão, e depois a rua tomada pelos Troopers
  square: [
    { tint: "#1a2a5a", far: 0.42, near: 0.26, dust: "#8ac8ff",
      back: (g) => { mist(g, 0, 0, TILE, 60, "#3a4a78", 0.5, 0); for (const x of [30, 160, 290]) disc(g, x, 6, 70, 12, "#1c2444"); },
      mid: (g) => { for (const x of [150, 330]) { for (const d of [0, 34]) { stroke(g, x + d, GROUND, x + d + 5, GROUND - 16, 2, "#c8ccd8"); stroke(g, x + d + 10, GROUND, x + d + 5, GROUND - 16, 2, "#8a90a4"); } box(g, x, GROUND - 17, 44, 6, "#e8e4d8"); for (let i = 0; i < 6; i++) box(g, x + i * 8, GROUND - 17, 4, 6, "#e0503a"); } },
      foot: (g) => { for (const [x, c] of [[40, "#7a68a0"], [150, "#6890b8"], [262, "#c89a68"]] as const) { disc(g, x, 165, 32, 4, "#232845"); wet(g, x, 40, c, 0.3, 162); } },
      live: many(rain("#a8c8ff"), storm("#8ab0ff", 7), (g, w, t, s) => along(w, s, 0.6, 352, (x) => { const on = Math.sin(t * 9) > 0; halo(g, x, GROUND - 18, 26, on ? "#ff3a3a" : "#3a6aff", 0.7); })) },
    { tint: "#6a2e2c", far: 0.4, near: 0.24, dust: "#e0a868",
      back: (g) => { glow(g, 300, 28, 64, "#d08050", 0.4); disc(g, 300, 28, 20, 20, "#e0b080"); disc(g, 300, 28, 18, 18, "#24141e"); for (const x of [70, 190]) for (let i = 0; i < 8; i++) disc(g, x + i * 5, 60 - i * 8, 12 + i * 2, 9, shade("#3a2430", i * 0.03)); },
      mid: (g) => { for (const [x, c, m] of [[104, "#34506a", "#a0c0d0"], [236, "#7a4c30", "#d8b068"], [352, "#34506a", "#a0c0d0"]] as const) banner(g, x, 34, 20, 52, c, m); wreck(g, 40, 50, "#5a4a52"); wreck(g, 180, 64, "#6a5048"); wreck(g, 300, 44, "#5a4a52"); for (const x of [20, 160, 280]) crack(g, x, 60, 8, "#160c18"); },
      foot: (g) => { for (const x of [70, 210, 330]) { disc(g, x, 162, 30, 5, "#241a28"); disc(g, x, 163, 23, 3, "#17111c"); sheen(g, x, 160, 44, 10, "#d87848", 0.07); } },
      live: many(flicker([[62, GROUND - 6], [210, GROUND - 10], [322, GROUND - 6]], 24), embers("#ff8a3a", 34)) },
  ],
  // estação: o túnel, com trem passando, e depois a plataforma que a água tomou
  station: [
    { tint: "#1c3a4a", far: 0.42, near: 0.28, dust: "#ffd98a",
      back: (g) => { for (let x = 0; x < TILE; x += 48) { box(g, x, 40, 6, 102, "#1c2430"); box(g, x, 40, 1, 102, "#4a5a68"); } },
      mid: (g) => { for (const [x, c] of [[70, "#ff4a3a"], [198, "#4ae88a"], [326, "#ffb03a"]] as const) { box(g, x - 5, 58, 12, 30, "#14181f"); disc(g, x + 1, 66, 4, 4, c); disc(g, x + 1, 80, 4, 4, "#2a3038"); box(g, x, 88, 2, GROUND - 88, "#2a3038"); glow(g, x + 1, 66, 32, c, 0.6); } for (const x of [120, 250]) { box(g, x, GROUND - 22, 34, 22, "#3a4654"); box(g, x, GROUND - 22, 34, 3, "#6a7a8a"); box(g, x + 14, GROUND - 14, 6, 6, "#ffd23a"); } },
      live: (g, w, t) => { const k = (t % 9) / 1.7; if (k > 1) return; const x = w + 40 - k * (w + 620); for (let c = 0; c < 4; c++) { const u = x + c * 138; box(g, u, 62, 134, 62, "#8a949c"); box(g, u, 62, 134, 3, "#c8d0d8"); box(g, u, 98, 134, 5, "#c8342c"); for (let i = 0; i < 6; i++) box(g, u + 8 + i * 21, 72, 15, 18, i % 3 ? "#fff0b0" : "#e8c878"); } halo(g, x, 96, 60, "#fff4c0", 0.8); g.fillStyle = "#ffffff"; for (let i = 0; i < 12; i++) { g.globalAlpha = 0.3; g.fillRect(noise(i + Math.floor(t * 20)) * w, 60 + noise(i * 3) * 70, 40, 1); } g.globalAlpha = 1; } },
    { tint: "#1a5a4a", far: 0.5, near: 0.32, dust: "#a8ffd8",
      back: (g) => { vines(g, [20, 90, 170, 240, 320], 36, "#4a8a5a"); for (const x of [60, 200, 330]) crack(g, x, 40, 9, "#0e1a1c"); },
      mid: (g) => { for (const x of [36, 164, 292]) { for (let i = 0; i < 5; i++) stroke(g, x + i * 6, GROUND, x + i * 8 - 12, 60 + noise(i + x) * 30, 3 - (i % 2), "#4a3a2a"); } for (const x of [110, 238, 366]) { bones(g, x - 10, GROUND, 3); box(g, x, GROUND - 10, 28, 10, "#5a6a70"); } vines(g, [64, 140, 268], 46, "#5fa86a"); },
      foot: (g) => water(g, "#2a5a58", "#8fd8c8"),
      live: many(ripple("#d0fff0"), (g, w, t, s) => { for (let i = 0; i < 9; i++) { const k = (t * 0.9 + noise(i)) % 1; along(w, s, 0.6, noise(i * 7) * TILE, (x) => { box(g, x, 44 + k * k * 104, 1, 3, "#c8fff0"); if (k > 0.93) { g.globalAlpha = 0.6; box(g, x - 5, 150, 11, 1, "#ffffff"); g.globalAlpha = 1; } }); } }, (g, w, t, s) => eyes(g, w, s, t, "#ff8aa0", [[88, 132, 2], [214, 136, 2], [340, 131, 2]])) },
  ],
  // teatro: a coxia, e depois a casa cheia de fantasmas
  theater: [
    { tint: "#3a2418", far: 0.5, near: 0.3, dust: "#ffd08a",
      back: (g) => { for (let i = 0; i < 12; i++) { box(g, i * 32 + 6, 0, 1, 90 + noise(i) * 40, "#8a6a48"); if (i % 2) { disc(g, i * 32 + 6, 92 + noise(i) * 34, 6, 8, "#a8845a"); box(g, i * 32 + 3, 84 + noise(i) * 34, 7, 2, "#5a3a22"); } } },
      mid: (g) => { box(g, 90, 50, 70, GROUND - 50, "#5a3a24"); box(g, 94, 54, 62, GROUND - 54, "#24406a"); disc(g, 136, 74, 11, 11, "#ffe9a0"); disc(g, 132, 72, 9, 9, "#24406a"); for (let i = 0; i < 3; i++) disc(g, 104 + i * 18, 130, 16, 14, "#e8e0d0"); for (const x of [92, 156]) stroke(g, x, 60, x + (x < 100 ? -14 : 14), GROUND, 2, "#8a6038"); box(g, 250, 60, 60, GROUND - 60, "#5a3a24"); box(g, 254, 64, 52, GROUND - 64, "#6a6478"); for (let i = 0; i < 4; i++) box(g, 254 + i * 14, 58, 8, 8, "#6a6478"); box(g, 270, 100, 20, 42, "#2a2030"); disc(g, 280, 100, 10, 10, "#2a2030", -1, 0); box(g, 206, GROUND - 24, 30, 24, "#8a6038"); box(g, 206, GROUND - 24, 30, 2, "#c8985a"); box(g, 212, GROUND - 38, 18, 14, "#6a4628"); box(g, 40, 100, 2, 42, "#c8ccd8"); disc(g, 41, 96, 4, 5, "#fff8d0"); glow(g, 41, 96, 50, "#fff0b0", 0.7); },
      live: (g, w, t, s) => { along(w, s, 0.6, 41, (x) => halo(g, x, 96, 44, "#fff0b0", 0.4 + 0.12 * Math.sin(t * 7))); for (let i = 0; i < 6; i++) along(w, s, 0.25, 22 + i * 64, (x) => { const d = Math.sin(t * 0.9 + i) * 3; stroke(g, x, 0, x + d, 30, 1, "#a8845a"); }); } },
    { tint: "#0e4a4a", far: 0.56, near: 0.3, dust: "#8fffe0",
      back: (g) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 16; i++) { const x = i * 24 + (r % 2) * 12, y = 92 + r * 17; disc(g, x, y, 5, 6, "#2f8a80"); disc(g, x, y + 13, 9, 9, "#1f6a64", -1, 0.6); box(g, x - 3, y - 1, 2, 2, "#d8fff4"); box(g, x + 1, y - 1, 2, 2, "#d8fff4"); } mist(g, 0, 80, TILE, 62, "#5fe8c8", 0, 0.35); },
      mid: (g) => { for (const x of [84, 212, 340]) { for (let i = 0; i < 10; i++) { const h = 40 + noise(x + i) * 60; box(g, x + i * 4 - 20, 24, 4, h, shade("#7a1a2a", (i % 2 ? -0.2 : 0.05))); } } disc(g, 150, GROUND - 6, 36, 7, "#8a6a2a"); for (let i = 0; i < 7; i++) { stroke(g, 150, GROUND - 14, 122 + i * 9, GROUND - 22 - (i % 2) * 8, 2, "#e8bd5c"); } wreck(g, 270, 40, "#6a4a2a"); },
      foot: (g) => { for (const x of [60, 190, 320]) pool(g, x, 158, 48, 12, "#3fd8b8", 0.6); },
      live: many(fog("#8fffe0", 0.2, GROUND - 20), (g, w, t, s) => { for (let i = 0; i < 4; i++) along(w, s, 0.25, 50 + i * 96, (x) => { const y = 52 + Math.sin(t * 0.8 + i * 2) * 12; g.globalAlpha = 0.5; disc(g, x, y, 7, 8, "#a8fff0"); for (let k = 0; k < 3; k++) box(g, x - 6 + k * 5, y + 7 + Math.sin(t * 4 + k) * 2, 3, 7, "#a8fff0"); box(g, x - 3, y - 2, 2, 3, "#0e2a2c"); box(g, x + 2, y - 2, 2, 3, "#0e2a2c"); g.globalAlpha = 1; }); }) },
  ],
  // Chinatown: a noite do festival, e depois o portão do templo
  chinatown: [
    { tint: "#4a1a4a", far: 0.3, near: 0.12, dust: "#ffb04a",
      back: (g) => { for (let i = 0; i < 20; i++) box(g, noise(i) * TILE, noise(i * 3) * 50, 1, 1, "#ffe9a0"); },
      mid: (g) => { strings(g, 20, ["#ff4a3a", "#ffb03a", "#ff6a8a"]); strings(g, 44, ["#ffb03a", "#4ad0a0", "#ff4a3a"]); for (const x of [30, 206, 330]) { box(g, x, GROUND - 26, 34, 26, "#7a2a22"); for (let i = 0; i < 6; i++) box(g, x - 3 + i * 7, GROUND - 34, 7, 8, i % 2 ? "#ffe9c0" : "#e0403a"); box(g, x + 4, GROUND - 20, 26, 8, "#ffd98a"); disc(g, x + 10, GROUND - 14, 5, 3, "#8a5a30"); disc(g, x + 23, GROUND - 14, 5, 3, "#8a5a30"); } },
      live: (g, w, t) => { for (let i = 0; i < 3; i++) { const n = Math.floor(t / 2.6 + i / 3), k = (t / 2.6 + i / 3) % 1, x = noise(n * 7 + i) * w, y = 18 + noise(n * 3 + i) * 40, c = ["#ffd86b", "#ff6a8a", "#7af0d0", "#ff9a3a"][(n + i) % 4]; if (k < 0.25) { box(g, x, GROUND - (GROUND - y) * (k / 0.25), 1, 5, "#fff0b0"); continue; } const q = (k - 0.25) / 0.75; g.globalAlpha = 1 - q; for (let j = 0; j < 18; j++) { const a = (j / 18) * 6.28, d = (j % 2 ? 26 : 17) * Math.sqrt(q); box(g, x + Math.cos(a) * d, y + Math.sin(a) * d + q * q * 14, 2, 2, c); } g.globalAlpha = 1; halo(g, x, y, 40, c, 0.5 * (1 - q)); } } },
    { tint: "#6a1e14", far: 0.5, near: 0.24, dust: "#ffd08a",
      back: (g) => { disc(g, 190, 46, 40, 40, "#ffd98a"); disc(g, 184, 42, 34, 34, "#ffe9b8"); for (const [x, y, r] of [[176, 36, 6], [204, 54, 8], [190, 64, 4]] as const) disc(g, x, y, r, r, "#f0c47a"); glow(g, 190, 46, 100, "#ffb04a", 0.5); for (let k = 0; k < 6; k++) tower(g, k * 66, 44, 30 + noise(k) * 24, "#2a1018", "#ff9a4a", k + 5, { on: 0.2 }); },
      mid: (g) => { for (const x of [0, 192]) { for (const d of [24, 74, 124, 160]) { box(g, x + d, 54, 8, GROUND - 54, "#c8342c"); box(g, x + d, 54, 2, GROUND - 54, "#ff7a5a"); box(g, x + d - 3, GROUND - 8, 14, 8, "#8a8078"); } box(g, x + 14, 60, 164, 8, "#2a5a4a"); box(g, x + 14, 60, 164, 2, "#6ad0a0"); for (let i = 0; i < 12; i++) box(g, x + 18 + i * 13, 70, 8, 5, i % 2 ? "#e8bd5c" : "#2a7a6a"); for (const [y, o] of [[44, 0], [30, 26]] as const) { for (let i = 0; i < 8; i++) box(g, x + 4 + o + i * 2, y + i, 184 - o * 2 - i * 4, 1, shade("#1f6a5a", 0.3 - i * 0.07)); box(g, x + 2 + o, y - 4, 5, 5, "#e8bd5c"); box(g, x + 185 - o, y - 4, 5, 5, "#e8bd5c"); } } for (const x of [100, 292]) { disc(g, x, GROUND - 14, 13, 9, "#6a5a4a"); box(g, x - 11, GROUND - 24, 22, 4, "#8a7a64"); box(g, x - 14, GROUND - 6, 5, 6, "#6a5a4a"); box(g, x + 9, GROUND - 6, 5, 6, "#6a5a4a"); for (let i = 0; i < 4; i++) box(g, x - 7 + i * 5, GROUND - 38, 1, 14, "#c8604a"); } },
      live: many((g, w, t, s) => { for (const x of [100, 292]) for (let i = 0; i < 9; i++) { const k = (t * 0.22 + i / 9) % 1; along(w, s, 0.6, x, (at) => { g.globalAlpha = (1 - k) * 0.4; disc(g, at + Math.sin(k * 7 + i) * 8 * k, GROUND - 40 - k * 80, 3 + k * 7, 2 + k * 4, "#e8d8d0"); }); } g.globalAlpha = 1; }, embers("#ffb04a", 18)) },
  ],
  // terreno: os cogumelos tomaram tudo, e depois os pinheiros de Jersey
  lot: [
    { tint: "#3a6a1e", far: 0.34, near: 0.18, dust: "#d8ff8a",
      back: (g) => { for (const [x, h] of [[40, 66], [120, 48], [214, 78], [300, 56], [356, 40]] as const) shroom(g, x, h, x % 5 ? "#8ad04a" : "#c86ad0", 142); },
      mid: (g) => { for (const [x, h] of [[12, 40], [150, 30], [166, 44], [260, 34], [344, 48]] as const) shroom(g, x, h, x % 4 ? "#a8e05a" : "#e08ae0"); },
      live: rise(30, (g, x, y, k, i) => { g.globalAlpha = Math.sin(k * 3.14) * 0.8; box(g, x, y, 2, 2, i % 3 ? "#d8ff8a" : "#ffb0f0"); }, 0.07) },
    { tint: "#1c2a2a", far: 0.6, near: 0.4, dust: "#c8d8c8",
      back: (g) => { for (let i = 0; i < 16; i++) pine(g, i * 24 + 10, 78 + noise(i) * 36, "#1f3a34"); mist(g, 0, 84, TILE, 58, "#a8c8b8", 0, 0.45); },
      mid: (g) => { for (const [x, h] of [[24, 104], [96, 84], [190, 112], [262, 90], [346, 106]] as const) pine(g, x, h, "#16302a"); for (const x of [60, 226]) { for (let i = 0; i < 3; i++) { stroke(g, x + i * 7, 92, x + i * 7 - 10, 120, 3, "#e0503a"); } } for (const x of [140, 310]) { box(g, x, GROUND - 34, 3, 34, "#6a4a2a"); box(g, x - 12, GROUND - 36, 28, 13, "#8a6038"); box(g, x - 9, GROUND - 32, 20, 2, "#2a1a14"); box(g, x - 9, GROUND - 28, 14, 2, "#2a1a14"); } },
      foot: (g) => { for (let i = 0; i < 9; i++) { const x = 20 + i * 42; for (const d of [0, 7]) { disc(g, x + d, 156 + (i % 2) * 12, 3, 2, "#0e1614"); box(g, x + d - 3, 153 + (i % 2) * 12, 2, 2, "#0e1614"); } } },
      live: many(fog("#c8e0d0", 0.26, GROUND - 24), (g, w, t, s) => eyes(g, w, s, t, "#ffcf3a", [[52, 74, 2], [150, 60, 2], [230, 82, 2], [330, 68, 2]], 0.25), flicker([[172, GROUND]], 18)) },
  ],
  // avenida: a noite dos vampiros, e depois os portões do castelo
  avenue: [
    { tint: "#4a1a5a", far: 0.38, near: 0.22, dust: "#ff9ad0",
      back: (g) => { disc(g, 60, 26, 18, 18, "#ffd8e0"); glow(g, 60, 26, 60, "#ff8ab0", 0.5); },
      mid: (g) => { for (const [x, c] of [[118, "#ff3a6a"], [286, "#b04aff"]] as const) { box(g, x, 30, 50, 22, "#160c1c"); box(g, x + 4, 34, 42, 2, c); box(g, x + 4, 46, 42, 2, c); box(g, x + 14, 38, 6, 6, c); box(g, x + 24, 38, 3, 6, c); box(g, x + 32, 38, 6, 6, c); glow(g, x + 25, 41, 54, c, 0.6); } },
      foot: (g) => { box(g, 172, GROUND + 1, 62, 37, "#8a1626"); box(g, 172, GROUND + 1, 3, 37, "#e8bd5c"); box(g, 231, GROUND + 1, 3, 37, "#e8bd5c"); for (let i = 0; i < 4; i++) { box(g, 176 + i * 16, GROUND - 20, 3, 20, "#e8bd5c"); disc(g, 177 + i * 16, GROUND - 21, 3, 3, "#ffe9a0"); if (i < 3) for (let k = 0; k < 13; k++) box(g, 179 + i * 16 + k, GROUND - 17 + Math.sin((k / 13) * 3.14) * 5, 1, 2, "#b8202e"); } pool(g, 60, 160, 40, 10, "#ff3a6a", 0.6); pool(g, 310, 160, 40, 10, "#b04aff", 0.6); },
      live: (g, w, t) => { for (let i = 0; i < 9; i++) { const x = w + 20 - ((t * (26 + noise(i) * 20) + noise(i * 3) * 500) % (w + 60)), y = 22 + noise(i * 5) * 50 + Math.sin(t * 2 + i) * 6, up = Math.sin(t * 14 + i) > 0 ? -2 : 1; box(g, x - 1, y, 3, 3, "#1a0c18"); box(g, x - 5, y + up, 4, 2, "#1a0c18"); box(g, x + 2, y + up, 4, 2, "#1a0c18"); } } },
    { tint: "#5a0c1c", far: 0.56, near: 0.34, dust: "#ff8a94",
      back: (g) => { disc(g, 210, 44, 36, 36, "#ff5a4a"); disc(g, 204, 40, 30, 30, "#ff8a6a"); glow(g, 210, 44, 110, "#ff3a3a", 0.6); for (const [x, h] of [[90, 96], [130, 118], [160, 90], [262, 104], [300, 88]] as const) { box(g, x, GROUND - h, 22, h, "#1c0e1c"); taper(g, x + 11, GROUND - h - 26, 1, 28, 26, "#1c0e1c"); for (let y = 14; y < h - 20; y += 20) box(g, x + 8, GROUND - h + y, 5, 9, "#ff9a5a"); } box(g, 90, GROUND - 60, 230, 60, "#1c0e1c"); },
      mid: (g) => { for (let x = 0; x < TILE; x += 9) { box(g, x, 84, 2, GROUND - 84, "#0c0810"); taper(g, x + 1, 76, 1, 5, 8, "#0c0810"); } box(g, 0, 92, TILE, 3, "#0c0810"); box(g, 0, 128, TILE, 3, "#0c0810"); for (const x of [30, 158, 286]) { bricks(g, x, 66, 22, GROUND - 66, "#4a3a48"); box(g, x - 3, 62, 28, 6, "#6a5868"); disc(g, x + 11, 52, 8, 9, "#5a4a5c"); box(g, x + 1, 42, 4, 10, "#5a4a5c"); box(g, x + 17, 42, 4, 10, "#5a4a5c"); box(g, x + 6, 50, 3, 2, "#ff4a3a"); box(g, x + 13, 50, 3, 2, "#ff4a3a"); stroke(g, x + 2, 56, x - 12, 44, 3, "#4a3a4c"); stroke(g, x + 20, 56, x + 34, 44, 3, "#4a3a4c"); } },
      live: many(fog("#ff8a94", 0.14, GROUND - 14), (g, w, t, s) => eyes(g, w, s, t, "#ff3a3a", [[74, 116, 2], [206, 108, 2], [334, 118, 2]], 0.6)) },
  ],
  // docas: a tempestade, e depois a maré que cobre o cais
  docks: [
    { tint: "#1a2a44", far: 0.62, near: 0.4, dust: "#a8d0ff",
      back: (g) => { for (let i = 0; i < 9; i++) disc(g, i * 46, 10 + noise(i) * 18, 44, 15, i % 2 ? "#2a3850" : "#1e2a40"); for (let i = 0; i < 24; i++) { const x = i * 16; disc(g, x + 8, 128, 12, 9, "#2f5a78", -1, 0); box(g, x + 3, 119, 8, 1, "#c8e8f8"); } },
      mid: (g) => { for (const x of [60, 250]) { stroke(g, x, 90, x + 30, 104, 2, "#8a6a48"); box(g, x + 26, 100, 18, 14, "#a83a2c"); } },
      foot: (g) => { for (const x of [50, 170, 300]) { disc(g, x, 162, 34, 5, "#101c2c"); pool(g, x, 161, 30, 4, "#8ac8ff", 0.6); } },
      live: many(rain("#c8e0ff", 70, 0.7), storm("#a8d0ff", 4.4), (g, w, t, s) => { for (let i = 0; i < 6; i++) { const k = (t * 0.5 + noise(i)) % 1; if (k < 0.4) along(w, s, 1, noise(i * 3) * TILE, (x) => { for (let j = 0; j < 9; j++) box(g, x + (j - 4) * 4 * k * 3, GROUND + 4 - Math.sin((k / 0.4) * 3.14) * (22 - Math.abs(j - 4) * 4), 2, 3, "#d8f0ff"); }); } }) },
    { tint: "#0a2a44", far: 0.7, near: 0.5, dust: "#7ad8e8",
      back: (g) => { for (const x of [50, 190, 330]) { let a = x, b = 142; for (let i = 0; i < 26; i++) { const r = 9 - i * 0.32; disc(g, a, b, r, r, i % 3 ? "#143a4a" : "#1f5a68"); a += Math.sin(i * 0.3 + x) * 3.2; b -= 4; } } mist(g, 0, 90, TILE, 52, "#3fa8b8", 0, 0.5); },
      mid: (g) => { for (const x of [100, 290]) { for (let i = 0; i < 5; i++) stroke(g, x + i * 12 - 20, GROUND, x + i * 9 - 30, 92 + i * 6, 3, "#3a2a20"); stroke(g, x - 34, 108, x + 34, 122, 4, "#4a3626"); } for (const x of [30, 214, 352]) for (let i = 0; i < 5; i++) { disc(g, x + i * 5, GROUND - 3 - (i % 3) * 5, 4, 4, "#2f6a6a"); disc(g, x + i * 5, GROUND - 4 - (i % 3) * 5, 2, 2, "#c8f0d8"); } },
      foot: (g) => water(g, "#163f58", "#6ab8d0"),
      live: many(ripple("#a8f0ff"), (g, w, t, s) => { for (const [i, x] of [40, 150, 262, 350].entries()) { const k = Math.max(0, Math.sin(t * 0.5 + i * 1.7)); along(w, s, 0.6, x, (at) => { for (let j = 0; j < 12 * k; j++) { const v = j / 12; disc(g, at + Math.sin(v * 3 + t * 2 + i) * 9 * v, GROUND + 2 - j * 4, 5 - v * 4, 3, j % 2 ? "#0c2230" : "#1c4a58"); } }); } }, (g, w, t, s) => eyes(g, w, s, t, "#ffe14a", [[84, 118, 3], [230, 110, 4]], 0.25)) },
  ],
  // cemitério: as covas abertas, e depois as catacumbas
  cemetery: [
    { tint: "#1a5a3a", far: 0.36, near: 0.2, dust: "#a8ffb0",
      back: (g) => mist(g, 0, 70, TILE, 72, "#6fe88a", 0, 0.34),
      mid: (g) => { for (const x of [40, 130, 236, 330]) { disc(g, x, GROUND, 24, 7, "#3a2a20", -1, 0); disc(g, x + 14, GROUND - 3, 14, 11, "#5a4230", -1, 0.3); box(g, x - 16, GROUND - 3, 22, 3, "#07060b"); stroke(g, x - 6, GROUND, x - 10, GROUND - 14, 2, "#d8cfb4"); for (const d of [-13, -10, -7]) stroke(g, x - 10, GROUND - 13, x + d, GROUND - 19, 1, "#d8cfb4"); glow(g, x - 6, GROUND - 6, 28, "#6fe88a", 0.6); } },
      live: many(flicker([[84, GROUND - 4], [190, GROUND - 4], [286, GROUND - 4]], 13, 0.6, GREEN), fog("#a8ffb8", 0.2)) },
    { tint: "#0e2a1c", far: 0.7, near: 0.46, dust: "#8fffa0",
      back: (g) => { bricks(g, 0, 0, TILE, GROUND, "#2a3430"); for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const x = i * 15 + (r % 2) * 7, y = 44 + r * 20; disc(g, x, y, 5, 5, shade("#a89f84", -0.25 + noise(i + r * 9) * 0.3)); box(g, x - 3, y - 1, 2, 2, "#0c100e"); box(g, x + 1, y - 1, 2, 2, "#0c100e"); box(g, x - 2, y + 4, 4, 2, "#6a6450"); } for (let x = 0; x < TILE; x += 128) { box(g, x, 0, 18, GROUND, "#3a4640"); box(g, x, 0, 2, GROUND, "#5a6a60"); } },
      mid: (g) => { for (const x of [0, 128, 256]) { box(g, x + 50, 20, 14, GROUND - 20, "#44524a"); box(g, x + 50, 20, 2, GROUND - 20, "#7a8c80"); box(g, x + 46, 16, 22, 6, "#5a6a60"); box(g, x + 46, GROUND - 8, 22, 8, "#5a6a60"); for (let k = 0; k < 14; k++) { const a = Math.PI + (k / 13) * Math.PI; box(g, x + 121 + Math.cos(a) * 64, 34 + Math.sin(a) * 30, 6, 6, "#5a6a60"); } torch(g, x + 57, 70); bones(g, x + 84, GROUND, 5); box(g, x + 12, GROUND - 18, 34, 18, "#5a5a54"); box(g, x + 9, GROUND - 21, 40, 4, "#7a7a70"); box(g, x + 26, GROUND - 14, 6, 9, "#3a3a38"); } },
      foot: (g) => { for (const x of [57, 185, 313]) pool(g, x, 158, 44, 12, "#6fe88a", 0.6); },
      live: many(flicker([[57, 70], [185, 70], [313, 70]], 18, 0.6, GREEN), fog("#8fffa0", 0.12)) },
  ],
  // Central Park: fendas pelo chão, e depois o parque solto no vazio
  park: [
    { tint: "#2c2860", far: 0.16, near: 0.12, dust: "#c4bce8",
      back: (g) => { maelstrom(g, 0.12, "#8a70b8", "#a8d4d0", ["#130f2e", "#2e2452", "#64507e"]); eclipse(g, 19, "#dce6ec", 0.5); },
      mid: (g) => { for (const [x, y, k] of [[196, 58, 8], [346, 76, 6], [20, 66, 5]] as const) islet(g, x, y, k); },
      foot: (g) => { for (const x of [60, 200, 330]) crack(g, x, GROUND + 4, 6, "#23264a"); },
      live: many(storm("#a8a4e0", 8), leaves(20)) },
    { tint: "#14284a", far: 0.3, near: 0.2, dust: "#b8d4e0",
      back: (g) => { maelstrom(g, 0.17, "#5f86ac", "#b8e4dc", ["#0a0f26", "#1c2a4c", "#417082"]); for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2, r = 31 + noise(k) * 5; stroke(g, EYE.x + Math.cos(a) * 29, EYE.y + Math.sin(a) * 29, EYE.x + Math.cos(a) * r, EYE.y + Math.sin(a) * r, 1, "#a8bcd4"); } eclipse(g, 27, "#e4eef0", 0.55); },
      // a água do lago sobe para o céu, e pedaços do parque vão junto
      mid: (g) => { for (const x of [168, 172, 222, 262, 266, 338]) for (let y = 14; y < 122; y += y % 7 ? 2 : 5) { const k = (122 - y) / 108; g.globalAlpha = 0.3 * (1 - k); box(g, x + Math.sin(y * 0.13 + x) * 2, y, 1, 2, "#a8dcd8"); } g.globalAlpha = 1; for (const [x, y, k] of [[34, 74, 16], [206, 60, 13], [350, 84, 17], [130, 46, 8]] as const) islet(g, x, y, k, true); },
      foot: (g) => { for (const x of [48, 168, 292]) { sheen(g, x + 6, 160, 34, 9, "#8fa8d0", 0.07); crack(g, x, GROUND + 3, 7, "#93a8cc"); } },
      live: many(leaves(34), storm("#a8dcd8", 6)) },
  ],
};

const paint = (s: Scene, act: Act, wipe: boolean): Scene => ({
  glow: s.glow, dust: act.dust, live: act.live,
  layers: s.layers.map(({ img, speed }, i): Layer => {
    const { c, g } = canvas(TILE, VIEW_H), last = i === s.layers.length - 1, k = act.near + (act.far - act.near) * (1 - speed), add = i === 0 ? act.back : last ? act.foot : i === 1 ? act.mid : undefined;
    if (!(wipe && i > 0 && !last)) g.drawImage(img, 0, 0);
    g.globalCompositeOperation = "source-atop"; g.globalAlpha = k; g.fillStyle = act.tint; g.fillRect(0, 0, TILE, VIEW_H); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    if (add) for (const dx of [-TILE, TILE, 0]) { g.save(); g.translate(dx, 0); add(g); g.restore(); }
    return { img: c, speed };
  }),
});
const made = new Map<string, Scene>();
/** O lugar em um dos três atos: 0 é ele como é, 2 já é a vizinhança do chefão. As catacumbas trocam a frente inteira. */
export const sceneArt = (k: SceneKey, act = 0): Scene => { const id = `${k}${act}`; let s = made.get(id); if (!s) made.set(id, (s = act ? paint(sceneArt(k), ACTS[k][act - 1], k === "cemetery" && act === 2) : placeArt(k))); return s; };

import type { SceneKey } from "./foes";
import { canvas, shade } from "./sprites";

/**
 * Cenários do palco, desenhados em código e inspirados nos lugares do mapa do Deadlock. Cada um tem camadas que emendam nas pontas
 * e rolam em velocidades diferentes. O recorte com o teto rasgado (stageCut) é do widget; na página a janela é inteira.
 */

export const VIEW_H = 180;
export const GROUND = 142;
export const TILE = 384;
type G = CanvasRenderingContext2D;
export type Layer = { img: HTMLCanvasElement; speed: number };
export type Scene = { layers: Layer[]; glow: string; dust: string };

/** Sorteio fixo: o mesmo desenho em toda visita. */
export const noise = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

// ---------- traços ----------

export const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** Elipse cheia, linha por linha, sem borda borrada. */
export function disc(g: G, cx: number, cy: number, rx: number, ry: number, c: string, from = -1, to = 1) {
  g.fillStyle = c;
  for (let y = Math.round(from * ry); y <= Math.round(to * ry); y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2))); if (w > 0) g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2, 1); }
}
/** Trapézio em pé: telhado, torre, cone de luz. */
export function taper(g: G, cx: number, y: number, top: number, bottom: number, h: number, c: string) { g.fillStyle = c; for (let i = 0; i < h; i++) { const w = Math.round(top + ((bottom - top) * i) / Math.max(1, h - 1)); if (w > 0) g.fillRect(Math.round(cx - w / 2), y + i, w, 1); } }
function stroke(g: G, x0: number, y0: number, x1: number, y1: number, w: number, c: string) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2), w, w); }
/** Degradê em pontos: some de `a` para `b` ao longo da altura. */
export function mist(g: G, x: number, y: number, w: number, h: number, c: string, a: number, b: number) { g.fillStyle = c; for (let j = 0; j < h; j++) { const k = a + ((b - a) * j) / h; for (let i = 0; i < w; i++) if (bayer(x + i, y + j) < k) g.fillRect(x + i, y + j, 1, 1); } }
/** Facho de luz em pontos, abrindo para baixo. */
export function beam(g: G, cx: number, y: number, top: number, bottom: number, h: number, c: string, a: number, b = 0) { g.fillStyle = c; for (let j = 0; j < h; j++) { const k = j / h, w = top + (bottom - top) * k, x0 = Math.round(cx - w / 2); for (let i = 0; i < w; i++) if (bayer(x0 + i, y + j) < a + (b - a) * k) g.fillRect(x0 + i, y + j, 1, 1); } }
/** Luz deitada no chão: uma elipse que se desfaz para a borda. */
export function pool(g: G, cx: number, cy: number, rx: number, ry: number, c: string, a: number) { g.fillStyle = c; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x / rx) ** 2 + (y / ry) ** 2; if (d < 1 && bayer(cx + x, cy + y) < a * (1 - d)) g.fillRect(cx + x, cy + y, 1, 1); } }
function glow(g: G, x: number, y: number, r: number, color: string, a: number) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color + Math.round(a * 255).toString(16).padStart(2, "0"));
  grad.addColorStop(1, color + "00");
  // só ilumina o que já está pintado: luz sobre o vazio viraria um quadrado cinza fora do palco
  g.globalCompositeOperation = "source-atop"; g.fillStyle = grad; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = "source-over";
}
function bricks(g: G, x: number, y: number, w: number, h: number, base: string) {
  box(g, x, y, w, h, shade(base, -0.35));
  for (let r = 0; r * 6 < h; r++) for (let c = -1; c * 12 < w; c++) {
    const bx = x + c * 12 + (r % 2) * 6, n = noise(r * 57 + c * 13 + x), x0 = Math.max(x, bx), x1 = Math.min(x + w, bx + 11);
    if (x1 <= x0) continue;
    box(g, x0, y + r * 6, x1 - x0, Math.min(5, h - r * 6), shade(base, n > 0.8 ? 0.12 : n < 0.25 ? -0.18 : 0));
    if (n > 0.6) box(g, x0, y + r * 6, x1 - x0, 1, shade(base, 0.2));
  }
}
/** Prédio com janelas acesas em sorteio; `cap` põe topo em degraus e agulha. */
export function tower(g: G, x: number, w: number, h: number, wall: string, lit: string, seed: number, o: { cap?: boolean; on?: number; foot?: number } = {}) {
  const foot = o.foot ?? GROUND, top = foot - h, on = o.on ?? 0.4;
  box(g, x, top, w, h, wall); box(g, x, top, 1, h, shade(wall, 0.18)); box(g, x + w - 2, top, 2, h, shade(wall, -0.25)); box(g, x - 1, top, w + 2, 2, shade(wall, 0.12));
  if (o.cap) { box(g, x + w * 0.18, top - 8, w * 0.64, 8, wall); box(g, x + w * 0.32, top - 15, w * 0.36, 7, wall); taper(g, x + w / 2, top - 30, 1, w * 0.26, 15, shade(wall, 0.08)); box(g, x + w / 2 - 0.5, top - 38, 1, 9, shade(wall, 0.2)); }
  for (let r = 0; r * 8 < h - 12; r++) for (let c = 0; c * 6 < w - 7; c++) { const n = noise(seed * 31 + r * 17 + c * 7); box(g, x + 4 + c * 6, top + 6 + r * 8, 3, 4, n < on ? (n < on * 0.35 ? shade(lit, 0.35) : lit) : shade(wall, -0.32)); }
}
function floor(g: G, base: string, line: string, marks = 70) {
  for (let y = GROUND; y < VIEW_H; y++) box(g, 0, y, TILE, 1, shade(base, -((y - GROUND) / (VIEW_H - GROUND)) * 0.5));
  box(g, 0, GROUND, TILE, 1, shade(base, 0.28));
  for (let i = 0; i < marks; i++) box(g, noise(i + 3) * TILE, GROUND + 3 + noise(i * 3 + 1) * 34, 2 + noise(i * 7) * 7, 1, line);
}
function lamp(g: G, x: number, h: number, metal: string, light: string) {
  const y = GROUND - h;
  box(g, x - 1, y, 3, h, metal); box(g, x - 1, y, 1, h, shade(metal, 0.3)); box(g, x - 4, GROUND - 5, 9, 5, metal); box(g, x - 3, GROUND - 9, 7, 4, metal);
  box(g, x - 4, y - 12, 9, 12, metal); box(g, x - 3, y - 11, 7, 10, light); box(g, x - 1, y - 9, 3, 6, "#ffffff"); box(g, x - 5, y - 14, 11, 2, metal); box(g, x - 1, y - 17, 3, 3, metal);
  glow(g, x, y - 6, 54, light, 0.42);
}
function candle(g: G, x: number, y: number, h: number) { box(g, x, y - h, 2, h, "#e8dcc0"); box(g, x, y - h - 3, 2, 3, "#ffb03a"); box(g, x, y - h - 2, 1, 2, "#fff4c0"); glow(g, x + 1, y - h - 2, 16, "#ffb03a", 0.5); }

/** Uma camada que emenda: o desenho sai também um campo para cada lado. */
function layer(speed: number, draw: (g: G) => void): Layer {
  const { c, g } = canvas(TILE, VIEW_H);
  for (const dx of [-TILE, TILE, 0]) { g.save(); g.translate(dx, 0); draw(g); g.restore(); }
  return { img: c, speed };
}

// ---------- lugares ----------

const ART: Record<SceneKey, () => Scene> = {
  // esgoto embaixo da Broadway: arcos de tijolo, cano jorrando e água verde
  sewer: () => ({
    glow: "#3fe0a0", dust: "#7dffcf",
    layers: [
      layer(0.25, (g) => {
        bricks(g, 0, 0, TILE, GROUND, "#22343a");
        for (let i = 0; i < 3; i++) {
          const cx = 64 + i * 128;
          disc(g, cx, 88, 48, 48, "#41595c", -1, 0); box(g, cx - 48, 88, 96, 60, "#41595c"); disc(g, cx, 88, 48, 48, "#5d797a", -1, -0.96);
          for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI; stroke(g, cx + Math.cos(a) * 41, 88 + Math.sin(a) * 41, cx + Math.cos(a) * 47, 88 + Math.sin(a) * 47, 1, "#26393c"); }
          disc(g, cx, 88, 40, 40, "#0a1417", -1, 0); box(g, cx - 40, 88, 80, 60, "#0a1417");
          disc(g, cx, 100, 24, 26, "#10262a", -1, 0); box(g, cx - 24, 100, 48, 44, "#10262a"); disc(g, cx, 108, 13, 15, "#1d4a48", -1, 0); box(g, cx - 13, 108, 26, 36, "#1d4a48");
          mist(g, cx - 40, 112, 80, 30, "#1f9c78", 0, 0.75); glow(g, cx, 128, 60, "#2fd6a0", 0.4);
          if (i !== 1) for (let k = -3; k <= 3; k++) { box(g, cx + k * 11 - 1, 50 + Math.abs(k) * 5, 2, 94, "#2c4144"); box(g, cx + k * 11 - 1, 50 + Math.abs(k) * 5, 1, 94, "#4a6568"); }
          else { box(g, cx - 14, 74, 28, 14, "#33474a"); disc(g, cx, 80, 12, 9, "#54706f"); disc(g, cx, 80, 9, 7, "#07100f"); box(g, cx - 7, 82, 14, 60, "#2fae88"); for (let k = 0; k < 5; k++) box(g, cx - 6 + k * 3, 84 + (k % 2) * 9, 1, 48, k % 2 ? "#8fffdc" : "#1a7d62"); mist(g, cx - 20, 126, 40, 16, "#bfffe8", 0.05, 0.6); }
        }
      }),
      layer(0.6, (g) => {
        for (const [y, h] of [[20, 9], [33, 5]]) { box(g, 0, y, TILE, h, "#2e4246"); box(g, 0, y + 1, TILE, 2, "#5b7779"); box(g, 0, y + h - 2, TILE, 2, "#18262a"); }
        for (let i = 0; i < 6; i++) { box(g, 20 + i * 64, 17, 6, 15, "#6e4c26"); box(g, 20 + i * 64, 17, 2, 15, "#b98a48"); }
        disc(g, 160, 40, 8, 8, "#a33a2c"); disc(g, 160, 40, 5, 5, "#1a272a"); stroke(g, 153, 40, 167, 40, 2, "#a33a2c"); stroke(g, 160, 33, 160, 47, 2, "#a33a2c");
        for (const x of [0, 128, 256]) { bricks(g, x, 28, 18, GROUND - 28, "#30454a"); box(g, x - 2, 28, 22, 5, "#54706f"); box(g, x - 2, GROUND - 9, 22, 9, "#41595c"); box(g, x - 2, GROUND - 9, 22, 1, "#7d9a98"); for (let k = 0; k < 4; k++) box(g, x + 2 + k * 4, 33, 2, 5 + noise(x + k) * 14, "#3f8a58"); }
        for (const x of [74, 202, 330]) { box(g, x, 28, 1, 14, "#18262a"); taper(g, x + 1, 42, 5, 13, 5, "#54706f"); box(g, x - 4, 47, 9, 3, "#eafff4"); beam(g, x, 50, 10, 42, 44, "#6fffd0", 0.3); glow(g, x, 48, 48, "#58ffc0", 0.35); }
        for (const [x, y] of [[36, 134], [40, 134], [290, 137], [294, 137]]) box(g, x, y, 2, 2, "#ff6a4a");
        box(g, 214, GROUND - 16, 22, 16, "#5a4024"); box(g, 214, GROUND - 16, 22, 2, "#8a6638"); box(g, 224, GROUND - 16, 2, 16, "#3a2814");
      }),
      layer(1, (g) => { floor(g, "#304c4c", "#4a7a70"); for (let i = 0; i < 9; i++) { const x = Math.floor(noise(i + 40) * 340), y = 153 + (i % 3) * 9; disc(g, x + 20, y, 22, 3, "#1f8f70"); disc(g, x + 20, y - 1, 16, 1, "#3fc79c"); box(g, x + 10, y - 1, 11, 1, "#b8ffe6"); } }),
    ],
  }),

  // teatro: cortina, camarotes dourados, lustre e ribalta
  theater: () => ({
    glow: "#ffb347", dust: "#ffd98a",
    layers: [
      layer(0.25, (g) => {
        for (let x = 0; x < TILE; x += 4) { const n = (Math.sin((x / TILE) * Math.PI * 24) + 1) / 2; box(g, x, 0, 4, GROUND, shade("#a3202f", -0.62 + n * 0.5)); }
        mist(g, 0, 96, TILE, 46, "#2a0a14", 0, 0.7);
        for (let i = 0; i < 6; i++) { const cx = 32 + i * 64; disc(g, cx, 26, 33, 25, "#6d1220", 0, 1); disc(g, cx, 26, 29, 19, "#8f1d2c", 0, 1); for (let k = -4; k <= 4; k++) box(g, cx + k * 7, 26 + Math.sqrt(1 - (k / 4.8) ** 2) * 25, 2, 5, k % 2 ? "#ffd98a" : "#d8a13f"); }
        box(g, 0, 18, TILE, 9, "#5a3018"); box(g, 0, 18, TILE, 2, "#e0ad4e"); box(g, 0, 25, TILE, 1, "#8a5a26");
        for (const x of [96, 288]) { taper(g, x, 26, 14, 90, 116, "#b8483a"); mist(g, x - 45, 26, 90, 116, "#7a1522", 0.62, 0.5); glow(g, x, 84, 80, "#ff9a5c", 0.3); }
      }),
      layer(0.6, (g) => {
        for (const x of [0, 192]) {
          box(g, x, 8, 28, GROUND - 8, "#4a2c1c"); box(g, x + 3, 8, 4, GROUND - 8, "#8a5a30"); box(g, x + 12, 8, 3, GROUND - 8, "#6b4426"); box(g, x + 21, 8, 3, GROUND - 8, "#6b4426"); box(g, x - 3, 8, 34, 7, "#d8a13f"); box(g, x - 3, 8, 34, 2, "#ffe0a0"); box(g, x - 2, 15, 32, 3, "#8a5a26");
          for (const y of [54, 104]) { box(g, x + 4, y - 28, 46, 28, "#1a0b10"); disc(g, x + 27, y - 24, 23, 11, "#1a0b10", -1, 0); box(g, x + 4, y - 28, 7, 28, "#7a1826"); box(g, x + 43, y - 28, 7, 28, "#7a1826"); for (const [k, c] of [[16, "#3a2030"], [30, "#2c1a28"]] as const) { disc(g, x + k, y - 13, 4, 5, c); disc(g, x + k, y - 3, 7, 7, c, -1, 0); } box(g, x, y, 56, 12, "#8a5a26"); box(g, x, y, 56, 2, "#ffd98a"); box(g, x, y + 10, 56, 2, "#5a3018"); for (let k = 0; k < 6; k++) { box(g, x + 3 + k * 9, y + 4, 5, 5, "#e0ad4e"); box(g, x + 4 + k * 9, y + 5, 2, 2, "#fff0c0"); } glow(g, x + 27, y - 12, 34, "#ffb347", 0.32); }
        }
        // lustre
        box(g, 128, 0, 1, 26, "#8a5a26"); taper(g, 128, 26, 8, 34, 7, "#d8a13f"); box(g, 110, 33, 37, 2, "#ffe0a0"); for (let k = 0; k < 6; k++) { box(g, 111 + k * 7, 28, 2, 5, "#fff4d0"); box(g, 111 + k * 7, 35, 1, 4 + (k % 2) * 3, "#ffe9b0"); } glow(g, 128, 32, 56, "#ffcf7a", 0.6);
        box(g, 0, GROUND - 9, TILE, 9, "#5a341e"); box(g, 0, GROUND - 9, TILE, 1, "#e0ad4e"); for (let i = 0; i < 12; i++) { disc(g, 16 + i * 32, GROUND - 9, 5, 5, "#e0ad4e", -1, 0); box(g, 14 + i * 32, GROUND - 13, 5, 3, "#fff4d0"); glow(g, 16 + i * 32, GROUND - 12, 22, "#ffb347", 0.45); }
      }),
      layer(1, (g) => { floor(g, "#7a4a2c", "#4a2a14", 30); for (let y = GROUND + 7; y < VIEW_H; y += 8) box(g, 0, y, TILE, 1, "#41230f"); for (let i = 0; i < 24; i++) box(g, noise(i + 9) * TILE, GROUND + 1 + (i % 5) * 8, 1, 7, "#41230f"); for (const x of [96, 288]) pool(g, x, 158, 58, 13, "#e09a58", 0.75); }),
    ],
  }),

  // Haunted Lot: terreno abandonado, posto fechado, táxi largado e fungos que brilham
  lot: () => ({
    glow: "#a6e84a", dust: "#d8ff7a",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#25323c", -0.35 + (y / GROUND) * 0.5));
        mist(g, 0, 70, TILE, 72, "#5a6a3a", 0, 0.55);
        disc(g, 270, 46, 17, 17, "#e6f2c4"); disc(g, 264, 42, 4, 3, "#c5d6a0"); disc(g, 276, 52, 3, 2, "#c5d6a0"); glow(g, 270, 46, 70, "#cfe88a", 0.4);
        for (let i = 0; i < 13; i++) tower(g, i * 30, 26 + noise(i + 5) * 4, 40 + noise(i * 3) * 46, "#18242d", "#d9b65a", i, { cap: i % 4 === 1, on: 0.22 });
      }),
      layer(0.6, (g) => {
        bricks(g, 14, 50, 108, GROUND - 50, "#5a3a34"); box(g, 10, 46, 116, 6, "#7d574c"); box(g, 10, 46, 116, 1, "#a67d6c"); for (const x of [18, 96]) { box(g, x, 34, 12, 12, "#4a302c"); box(g, x - 1, 32, 14, 3, "#7d574c"); }
        for (let i = 0; i < 6; i++) { const x = 24 + (i % 3) * 32, y = 60 + Math.floor(i / 3) * 34; box(g, x - 2, y - 2, 22, 27, "#7d574c"); box(g, x, y, 18, 22, "#10171a"); box(g, x + 1, y + 1, 7, 9, "#6f8a3a"); box(g, x + 10, y + 1, 7, 9, i % 2 ? "#a6c85a" : "#2a3626"); stroke(g, x - 1, y + 5, x + 19, y + 13, 3, "#8a5c36"); if (i % 2) stroke(g, x + 19, y + 9, x - 1, y + 18, 3, "#6e4828"); }
        for (const [x, y] of [[14, 70], [118, 58], [60, 50]]) for (let k = 0; k < 5; k++) box(g, x + k * 2, y, 1, 10 + noise(x + k) * 30, "#4a6a34");
        // posto e placa
        box(g, 150, 78, 124, 9, "#8f9a92"); box(g, 150, 78, 124, 2, "#cfd8cf"); box(g, 150, 85, 124, 2, "#b34a34"); for (const x of [166, 256]) { box(g, x, 87, 6, GROUND - 87, "#69787a"); box(g, x, 87, 2, GROUND - 87, "#93a3a4"); } beam(g, 212, 87, 96, 120, 50, "#d8ff9a", 0.2);
        for (const x of [196, 224]) { box(g, x, 112, 13, 30, "#a8442e"); box(g, x, 112, 13, 2, "#d8705a"); box(g, x + 2, 116, 9, 7, "#e8e4d0"); box(g, x + 13, 120, 2, 16, "#1a1a1c"); disc(g, x + 6, 109, 5, 4, "#e8e4d0"); }
        box(g, 300, 58, 3, GROUND - 58, "#7b8587"); disc(g, 301, 50, 15, 12, "#cfd8cf"); disc(g, 301, 50, 12, 9, "#b34a34"); box(g, 294, 49, 15, 3, "#fff4e0");
        // táxi enferrujado
        box(g, 312, 126, 52, 10, "#b98a2c"); disc(g, 338, 126, 18, 12, "#b98a2c", -1, 0); disc(g, 338, 126, 14, 9, "#18242a", -1, 0); box(g, 337, 116, 3, 10, "#b98a2c"); box(g, 312, 130, 52, 2, "#2a2418"); for (let k = 0; k < 13; k++) box(g, 312 + k * 4, 130, 2, 1, "#f0d890"); box(g, 332, 111, 13, 4, "#e8d8a0"); for (const x of [322, 354]) { disc(g, x, 137, 6, 5, "#14141a"); disc(g, x, 137, 2, 2, "#69787a"); }
        for (const [x, y, s] of [[8, 126, 11], [30, 133, 7], [126, 122, 12], [138, 134, 7], [282, 130, 9], [374, 128, 10], [312, 136, 5]]) { box(g, x - 1, y, 3, GROUND - y, "#a8b87a"); disc(g, x + 0.5, y, s, s * 0.7, "#9bd63a", -1, 0); disc(g, x - 1, y - 1, s * 0.6, s * 0.35, "#e4ff9c", -1, 0); box(g, x - s + 1, y, s * 2 - 1, 1, "#5a8a24"); glow(g, x, y, 30, "#9be03a", 0.5); }
      }),
      layer(1, (g) => { floor(g, "#434e42", "#5e6c54"); for (let i = 0; i < 46; i++) { const x = noise(i + 80) * TILE, y = GROUND + noise(i + 20) * 36; box(g, x, y - 2, 1, 3, "#7d9a44"); box(g, x + 2, y - 3, 1, 4, "#a6c85a"); } for (const x of [60, 250]) { disc(g, x, 162, 26, 4, "#2a3630"); disc(g, x - 4, 161, 14, 1, "#8ab05a"); } }),
    ],
  }),

  // estação de trem: azulejos, trem parado de janelas acesas, pilares verdes e faixa amarela
  station: () => ({
    glow: "#ffe08a", dust: "#fff0c0",
    layers: [
      layer(0.25, (g) => {
        box(g, 0, 0, TILE, GROUND, "#6a6450"); for (let y = 0; y < GROUND; y += 5) for (let x = -(y % 2) * 5; x < TILE; x += 10) box(g, x, y, 9, 4, shade("#8d866c", noise(x * 3 + y) * 0.16 - 0.3));
        box(g, 0, 44, TILE, 11, "#2f5a4a"); for (let x = 0; x < TILE; x += 8) { box(g, x + 1, 46, 6, 7, (x / 8) % 2 ? "#3f7a60" : "#d8a13f"); box(g, x + 3, 48, 2, 3, "#1e3a30"); }
        // trem
        box(g, 0, 62, TILE, 74, "#3a5a56"); box(g, 0, 62, TILE, 5, "#6d918a"); box(g, 0, 60, TILE, 2, "#1e2c2c"); box(g, 0, 110, TILE, 4, "#c8483a"); box(g, 0, 114, TILE, 1, "#7a2a24"); box(g, 0, 134, TILE, 8, "#10181a");
        for (let i = 0; i < 4; i++) {
          const x = i * 96; box(g, x + 1, 60, 3, 76, "#1e2c2c");
          box(g, x + 38, 70, 24, 64, "#2c4644"); box(g, x + 49, 70, 1, 64, "#10181a"); for (const k of [41, 52]) { box(g, x + k, 76, 7, 24, "#ffe9a8"); box(g, x + k, 76, 7, 2, "#fffbe0"); }
          for (const k of [10, 68]) { box(g, x + k - 2, 74, 24, 28, "#22383a"); box(g, x + k, 76, 20, 24, "#ffd98a"); box(g, x + k, 76, 20, 4, "#fff4c8"); box(g, x + k + 9, 76, 2, 24, "#22383a"); if ((i + k) % 3 !== 0) { disc(g, x + k + 6, 90, 3, 4, "#5a3a30"); disc(g, x + k + 6, 100, 6, 7, "#5a3a30", -1, 0); } glow(g, x + k + 10, 88, 30, "#ffd98a", 0.3); }
        }
        mist(g, 0, 118, TILE, 24, "#14181a", 0.05, 0.8);
      }),
      layer(0.6, (g) => {
        box(g, 0, 26, TILE, 10, "#2c4a3c"); box(g, 0, 26, TILE, 2, "#5d8a70"); box(g, 0, 34, TILE, 2, "#16261f"); for (let x = 6; x < TILE; x += 12) box(g, x, 30, 2, 2, "#7dab8c");
        for (const x of [20, 148, 276]) { box(g, x, 36, 12, GROUND - 36, "#2f5a46"); box(g, x + 1, 36, 3, GROUND - 36, "#6aa886"); box(g, x + 9, 36, 3, GROUND - 36, "#1a3428"); taper(g, x + 6, 36, 30, 12, 9, "#2f5a46"); box(g, x - 3, GROUND - 8, 18, 8, "#1a3428"); for (let y = 52; y < GROUND - 10; y += 14) { box(g, x + 5, y, 2, 2, "#9ad0b0"); } }
        for (const x of [84, 212, 340]) { box(g, x - 14, 36, 1, 10, "#16261f"); box(g, x + 14, 36, 1, 10, "#16261f"); box(g, x - 20, 46, 41, 4, "#4a5a50"); box(g, x - 19, 49, 39, 3, "#fffbe0"); beam(g, x, 52, 38, 66, 40, "#fff0b0", 0.26); glow(g, x, 51, 48, "#fff0b0", 0.4); }
        // cartazes, banco e placa
        for (const [x, c, d] of [[48, "#c8b48a", "#2a2420"], [180, "#8a2a2c", "#ffd98a"], [312, "#2c4a6a", "#e8dcc0"]] as const) { box(g, x - 1, 83, 24, 34, "#1a1814"); box(g, x, 84, 22, 32, c); box(g, x + 3, 87, 16, 3, d); disc(g, x + 11, 100, 6, 6, d); disc(g, x + 11, 100, 3, 3, c); box(g, x + 4, 110, 14, 2, d); }
        box(g, 96, 122, 40, 4, "#8a5c36"); box(g, 96, 122, 40, 1, "#c08a54"); box(g, 98, 126, 3, 16, "#22302c"); box(g, 131, 126, 3, 16, "#22302c"); box(g, 230, 128, 14, 14, "#a8622c"); box(g, 230, 128, 14, 2, "#e0944c"); box(g, 236, 128, 2, 14, "#6e3e1a");
      }),
      layer(1, (g) => { floor(g, "#7d7662", "#5a5444"); box(g, 0, GROUND + 1, TILE, 4, "#e0b02c"); for (let x = 0; x < TILE; x += 6) box(g, x, GROUND + 2, 3, 2, "#a87a14"); for (let x = 0; x < TILE; x += 48) stroke(g, x, GROUND + 6, x - 14, VIEW_H, 1, "#5a5444"); box(g, 0, 160, TILE, 1, "#5f5846"); for (const x of [84, 212, 340]) pool(g, x, 158, 46, 10, "#e8dcb0", 0.6); }),
    ],
  }),

  // cemitério atrás da igreja: vitral aceso, grades, lápides e velas
  cemetery: () => ({
    glow: "#7fe8d0", dust: "#b8fff0",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#1f3f4c", -0.35 + (y / GROUND) * 0.5));
        mist(g, 0, 60, TILE, 82, "#3f8a84", 0, 0.6);
        for (let i = 0; i < 10; i++) if (i < 3 || i > 6) tower(g, i * 39, 30, 38 + noise(i * 5) * 34, "#1a3440", "#7fd8c8", i + 40, { cap: i % 3 === 0, on: 0.12 });
        // igreja, contra a claridade da lua
        disc(g, 190, 62, 78, 62, "#2f6670"); pool(g, 190, 62, 100, 80, "#5aa8a4", 0.85);
        const c = "#12222c", hi = "#3f6672"; box(g, 130, 66, 116, 76, c); taper(g, 188, 40, 2, 124, 28, c); box(g, 130, 66, 116, 1, hi);
        for (const x of [134, 226]) { box(g, x, 40, 20, 102, c); box(g, x, 40, 2, 102, hi); taper(g, x + 10, 6, 1, 24, 34, c); box(g, x + 9, 0, 2, 8, hi); box(g, x + 6, 3, 8, 2, hi); disc(g, x + 10, 56, 4, 6, "#ffcf7a", -1, 0); box(g, x + 6, 56, 8, 8, "#ffcf7a"); box(g, x + 9, 50, 1, 14, c); }
        disc(g, 190, 70, 15, 15, hi); disc(g, 190, 70, 13, 13, "#e08a3a"); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; disc(g, 190 + Math.cos(a) * 9, 70 + Math.sin(a) * 9, 3, 3, k % 2 ? "#ffe08a" : "#d84a5a"); stroke(g, 190, 70, 190 + Math.cos(a + 0.4) * 13, 70 + Math.sin(a + 0.4) * 13, 1, c); } disc(g, 190, 70, 3, 3, "#fff4c8"); glow(g, 190, 70, 54, "#ffb05a", 0.45);
        disc(g, 190, 112, 13, 16, hi, -1, 0); box(g, 177, 112, 27, 30, hi); disc(g, 190, 113, 10, 13, "#0a1218", -1, 0); box(g, 180, 113, 21, 29, "#0a1218");
      }),
      layer(0.4, (g) => {
        for (const [x, r] of [[30, 26], [66, 18], [280, 24], [330, 30]]) { box(g, x - 2, 90, 5, 52, "#14221f"); disc(g, x, 84, r, r * 0.72, "#1c4038"); disc(g, x - r * 0.3, 78, r * 0.6, r * 0.42, "#2c5f50"); disc(g, x + r * 0.4, 88, r * 0.5, r * 0.3, "#255044"); }
        for (let x = 0; x < TILE; x += 8) { box(g, x, 106, 2, 36, "#0e1a1c"); box(g, x, 106, 1, 36, "#33524f"); taper(g, x + 1, 101, 1, 4, 5, "#33524f"); } box(g, 0, 112, TILE, 2, "#1a2e2e"); box(g, 0, 132, TILE, 2, "#1a2e2e"); for (const x of [92, 284]) { box(g, x, 92, 14, 50, "#4a6664"); box(g, x, 92, 3, 50, "#6f8f8a"); box(g, x - 2, 88, 18, 5, "#5d7c78"); disc(g, x + 7, 84, 5, 5, "#5d7c78"); }
      }),
      layer(0.6, (g) => {
        // árvore seca
        const t = "#241c22", h = "#4a3a40"; taper(g, 62, 70, 9, 20, 72, t); box(g, 57, 74, 2, 66, h); for (const [a, b, c, d, w] of [[62, 76, 34, 44, 5], [34, 44, 18, 40, 3], [40, 50, 34, 26, 3], [62, 72, 82, 34, 5], [82, 34, 104, 24, 3], [78, 44, 98, 50, 3], [82, 34, 78, 14, 2], [18, 40, 8, 48, 2], [104, 24, 116, 30, 2], [34, 26, 26, 16, 2]]) { stroke(g, a, b, c, d, w, t); stroke(g, a - 1, b - 1, c - 1, d - 1, 1, h); } for (const [x, y] of [[98, 51], [22, 42]]) { box(g, x, y, 1, 12, "#6a5a4a"); box(g, x - 3, y + 12, 7, 9, "#3a2c20"); box(g, x - 2, y + 13, 5, 7, "#ffcf7a"); glow(g, x, y + 16, 34, "#ffb03a", 0.55); }
        // lápides e estátua da coruja
        const st = "#6a8480", sh = "#3a504e"; for (const [x, w, hh, kind] of [[112, 18, 22, 0], [142, 14, 28, 1], [168, 20, 18, 0], [318, 18, 24, 0], [348, 14, 30, 1], [372, 16, 16, 0]] as const) { const y = GROUND - hh; if (kind) { box(g, x + w / 2 - 2, y, 5, hh, st); box(g, x, y + 7, w + 1, 5, st); box(g, x + w / 2 + 1, y, 2, hh, sh); } else { disc(g, x + w / 2, y + 7, w / 2, 7, st, -1, 0); box(g, x, y + 7, w, hh - 7, st); box(g, x + w - 3, y + 7, 3, hh - 7, sh); box(g, x + 4, y + 9, w - 9, 1, sh); box(g, x + 4, y + 12, w - 11, 1, sh); } box(g, x - 2, GROUND - 4, w + 5, 4, sh); for (let k = 0; k < 4; k++) box(g, x + k * 4, GROUND - 5 - noise(x + k) * 5, 2, 5, "#4f8a5a"); }
        box(g, 218, 116, 34, 26, st); box(g, 214, 112, 42, 5, "#86a29c"); box(g, 246, 117, 6, 25, sh); disc(g, 235, 94, 13, 19, "#7d9893"); disc(g, 240, 96, 7, 17, sh); disc(g, 235, 78, 11, 9, "#86a29c"); taper(g, 227, 64, 1, 7, 9, "#86a29c"); taper(g, 243, 64, 1, 7, 9, sh); for (const x of [230, 240]) { disc(g, x, 78, 4, 4, sh); disc(g, x, 78, 2, 2, "#8affea"); } taper(g, 235, 81, 4, 1, 4, "#c8b46a"); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) box(g, 227 + k * 4 + (r % 2) * 2, 90 + r * 5, 2, 1, sh); glow(g, 235, 78, 28, "#8affea", 0.35);
        for (const [x, k] of [[106, 6], [134, 9], [137, 5], [258, 8], [262, 5], [210, 6], [342, 7]]) candle(g, x, GROUND, k);
      }),
      layer(1, (g) => { floor(g, "#2f4a42", "#44685a"); for (let i = 0; i < 60; i++) { const x = noise(i + 80) * TILE, y = GROUND + noise(i + 20) * 37; box(g, x, y - 2, 1, 3, "#4f8a5a"); box(g, x + 2, y - 1, 1, 2, "#7ab87a"); } for (let i = 0; i < 9; i++) disc(g, i * 43 + 12, 160 + (i % 2) * 7, 15, 3, i % 2 ? "#4a5f5a" : "#56706a"); mist(g, 0, GROUND, TILE, 16, "#9fe8d8", 0.22, 0); }),
    ],
  }),

  // Chinatown: beco vermelho, letreiros em pé, lanternas e o pagode ao fundo
  chinatown: () => ({
    glow: "#ff6a4a", dust: "#ffb08a",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#4a1e2c", -0.4 + (y / GROUND) * 0.6));
        mist(g, 0, 50, TILE, 92, "#c8583a", 0, 0.6); disc(g, 90, 52, 15, 15, "#ffd0a0"); glow(g, 90, 52, 60, "#ffb070", 0.4);
        for (let i = 0; i < 12; i++) if (i < 5 || i > 7) tower(g, i * 32, 28, 34 + noise(i * 7 + 1) * 44, "#3a1a26", "#ffb05a", i + 70, { cap: i % 5 === 1, on: 0.3 });
        // pagode
        for (let k = 0; k < 4; k++) { const y = 108 - k * 24, w = 62 - k * 11; box(g, 208 - w / 2, y, w, 34 - (k ? 10 : 0), "#5a1c22"); for (let j = 0; j < 5 - k; j++) box(g, 208 - w / 2 + 6 + j * 11, y + 6, 6, 10, "#ffc86a"); taper(g, 208, y - 7, w * 0.6, w + 20, 7, "#1f4a4a"); box(g, 208 - w / 2 - 12, y - 1, w + 24, 1, "#4f9a8a"); box(g, 208 - w / 2 - 14, y - 4, 4, 3, "#4f9a8a"); box(g, 208 + w / 2 + 10, y - 4, 4, 3, "#4f9a8a"); } taper(g, 208, 10, 1, 6, 20, "#d8a13f"); glow(g, 208, 90, 60, "#ff9a5a", 0.3);
      }),
      layer(0.6, (g) => {
        for (const [x, w, top, c] of [[0, 92, 30, "#8a2c26"], [92, 70, 48, "#6e2428"], [252, 76, 40, "#9a3428"], [328, 56, 54, "#6a2830"]] as const) {
          bricks(g, x, top, w, GROUND - top, c); box(g, x - 2, top - 5, w + 4, 6, shade(c, 0.2)); box(g, x - 2, top - 5, w + 4, 1, shade(c, 0.45));
          for (let i = 0; i < Math.floor((w - 8) / 22); i++) { const wx = x + 8 + i * 22; for (let y = top + 10; y < 88; y += 26) { const on = noise(wx + y) > 0.45; box(g, wx - 2, y - 2, 15, 20, shade(c, 0.25)); box(g, wx, y, 11, 16, on ? "#ffcf7a" : "#241018"); box(g, wx + 5, y, 1, 16, "#4a1c1c"); box(g, wx, y + 7, 11, 1, "#4a1c1c"); if (on) glow(g, wx + 5, y + 8, 18, "#ffb05a", 0.35); } }
        }
        // escada de incêndio
        for (const y of [62, 88]) { box(g, 34, y, 52, 2, "#1c0e14"); for (let k = 0; k < 11; k++) box(g, 34 + k * 5, y - 9, 1, 9, "#1c0e14"); box(g, 34, y - 9, 52, 1, "#3a2028"); } stroke(g, 40, 86, 62, 64, 2, "#1c0e14");
        // lojas
        for (const [x, w, c, d] of [[8, 74, "#1f5a4a", "#e8dcc0"], [98, 58, "#a8322c", "#ffd98a"], [260, 60, "#b8862c", "#8a2420"], [334, 46, "#2c4a7a", "#e8dcc0"]] as const) { box(g, x, 104, w, 38, "#1c0e14"); box(g, x + 4, 110, w - 24, 26, "#ffb86a"); box(g, x + 4, 110, w - 24, 3, "#fff0c0"); for (let k = 0; k < Math.floor((w - 28) / 9); k++) { box(g, x + 7 + k * 9, 124, 6, 12, ["#8a3a2c", "#3a6a4a", "#5a3a6a"][k % 3]); disc(g, x + 10 + k * 9, 122, 2, 2, "#ffe9b0"); } box(g, x + w - 16, 110, 12, 32, "#5a2a1c"); box(g, x + w - 14, 113, 8, 13, "#ffcf7a"); for (let k = 0; k * 6 < w; k++) { box(g, x + k * 6, 97, Math.min(6, w - k * 6), 9, k % 2 ? c : d); box(g, x + k * 6, 106, Math.min(6, w - k * 6), 2, k % 2 ? shade(c, -0.3) : shade(d, -0.3)); } glow(g, x + w / 2 - 6, 122, 36, "#ffa85a", 0.4); }
        // letreiros em pé, com traços soltos que lembram escrita
        for (const [x, y, h, c, d] of [[88, 40, 46, "#c8241e", "#ffe9b0"], [160, 58, 40, "#1f6a3a", "#ffe08a"], [246, 34, 50, "#e0a82c", "#6a1414"], [326, 50, 40, "#c8241e", "#ffe9b0"]] as const) { box(g, x - 2, y + 4, 4, 2, "#1c0e14"); box(g, x, y, 14, h, "#1c0e14"); box(g, x + 1, y + 1, 12, h - 2, c); for (let k = 0; k * 11 < h - 9; k++) { const s = noise(x + k), ky = y + 4 + k * 11; box(g, x + 3, ky, 8, 1, d); box(g, x + 6, ky - 1, 1, 8, d); box(g, x + 3, ky + 3 + (s > 0.5 ? 1 : 0), 8, 1, d); box(g, x + (s > 0.5 ? 3 : 10), ky + 3, 1, 4, d); } glow(g, x + 7, y + h / 2, 32, c, 0.5); }
        // varal de lanternas
        for (const [a, b] of [[170, 250], [40, 96], [290, 384]]) { const n = Math.round((b - a) / 20); for (let i = 0; i <= n * 6; i++) { const k = i / (n * 6); box(g, a + (b - a) * k, 26 + Math.sin(k * Math.PI) * 12, 1, 1, "#1c0e14"); } for (let i = 1; i < n; i++) { const k = i / n, x = a + (b - a) * k, y = 28 + Math.sin(k * Math.PI) * 12; box(g, x - 2, y, 5, 2, "#d8a13f"); disc(g, x + 0.5, y + 6, 6, 5, "#e0382c"); disc(g, x - 1, y + 5, 3, 3, "#ff8a5a"); box(g, x - 2, y + 11, 5, 1, "#d8a13f"); box(g, x, y + 12, 1, 4, "#ffd98a"); glow(g, x, y + 6, 24, "#ff5a3a", 0.6); } }
        for (const x of [176, 192]) { box(g, x, 128, 14, 14, "#7a4a28"); box(g, x, 128, 14, 2, "#b87c4a"); box(g, x + 6, 128, 2, 14, "#4a2a14"); } box(g, 184, 115, 14, 13, "#8a5630"); box(g, 184, 115, 14, 2, "#c88a54");
      }),
      layer(1, (g) => { floor(g, "#4a2c34", "#6a3c40"); for (let i = 0; i < 10; i++) { const x = i * 40 + 10; pool(g, x + 8, 156 + (i % 2) * 8, 17, 6, i % 3 ? "#ff6a4a" : "#ffc86a", 0.75); } for (const x of [80, 230, 330]) { disc(g, x, 164, 24, 3, "#2a1620"); disc(g, x - 3, 163, 13, 1, "#ff9a6a"); } }),
    ],
  }),

  // docas: navio atracado, guindaste, ponte e a estátua contra o fim de tarde
  docks: () => ({
    glow: "#ff9a4a", dust: "#ffd0a0",
    layers: [
      layer(0.12, (g) => {
        const sky = ["#2a3048", "#3a3450", "#5a3c50", "#8a4c48", "#c0683c", "#e88a3c"]; sky.forEach((c, i) => { box(g, 0, i * 20, TILE, 24, c); if (i) mist(g, 0, i * 20 - 14, TILE, 14, c, 0, 1); }); box(g, 0, 118, TILE, 24, "#4a3440");
        disc(g, 236, 118, 26, 26, "#ffd98a", -1, 0); glow(g, 236, 112, 100, "#ffb05a", 0.5); for (let i = 0; i < 40; i++) box(g, 190 + noise(i) * 92, 120 + noise(i + 9) * 20, 4 + noise(i * 3) * 9, 1, "#ffb86a");
        // estátua
        const s = "#33303f"; taper(g, 60, 96, 26, 34, 24, s); box(g, 48, 90, 24, 7, s); taper(g, 60, 52, 9, 20, 38, s); disc(g, 60, 47, 4, 5, s); for (let k = -2; k <= 2; k++) stroke(g, 60 + k * 2, 42, 60 + k * 4, 37 + Math.abs(k), 1, s); stroke(g, 64, 56, 72, 32, 3, s); disc(g, 73, 28, 3, 4, "#ffcf6a"); box(g, 71, 31, 5, 2, s); glow(g, 73, 28, 16, "#ffcf6a", 0.6);
        // ponte
        for (const x of [138, 330]) { box(g, x, 44, 7, 80, s); box(g, x + 15, 44, 7, 80, s); box(g, x - 2, 42, 26, 5, s); box(g, x, 66, 22, 4, s); disc(g, x + 11, 58, 6, 8, "#8a4c48", -1, 0); } box(g, 120, 100, 264, 5, s); box(g, 0, 100, 20, 5, s); for (let i = 0; i <= 40; i++) { const k = i / 40, x = 149 + k * 192, y = 46 + Math.sin(k * Math.PI) * 48; box(g, x, y, 5, 1, s); if (i % 3 === 0) box(g, x, y, 1, 100 - y, s); }
      }),
      layer(0.35, (g) => {
        // navio
        const h = "#2c2834", r = "#8a2f2a"; for (let y = 0; y < 44; y++) { box(g, 40 + y * 0.55, 98 + y, 214 - y * 0.8, 1, y > 30 ? r : y < 3 ? "#e8dcc0" : h); } box(g, 40, 97, 214, 2, "#5a5262"); for (let k = 0; k < 13; k++) { disc(g, 66 + k * 14, 110, 2, 2, "#ffcf7a"); }
        box(g, 88, 76, 112, 21, "#d8ccb4"); box(g, 88, 76, 112, 2, "#fff4dc"); for (let k = 0; k < 11; k++) box(g, 93 + k * 10, 82, 5, 7, k % 3 ? "#ffcf7a" : "#4a4252"); box(g, 108, 62, 62, 14, "#c0b49c"); for (let k = 0; k < 6; k++) box(g, 113 + k * 10, 66, 6, 5, "#5a5262"); for (const x of [122, 148]) { box(g, x, 34, 13, 28, "#b8442e"); box(g, x, 34, 3, 28, "#e0705a"); box(g, x, 34, 13, 6, "#1c1a24"); } for (const [x, y] of [[128, 26], [136, 18], [154, 24], [164, 14], [176, 8]]) disc(g, x, y, 8, 5, "#5a4a58");
        box(g, 70, 28, 2, 70, "#1c1a24"); box(g, 218, 34, 2, 64, "#1c1a24"); stroke(g, 71, 30, 44, 97, 1, "#1c1a24"); stroke(g, 71, 30, 110, 62, 1, "#1c1a24"); stroke(g, 219, 36, 250, 97, 1, "#1c1a24"); stroke(g, 219, 36, 170, 62, 1, "#1c1a24");
      }),
      layer(0.6, (g) => {
        // guindaste e galpão
        const c = "#c07a2c"; box(g, 300, 30, 6, GROUND - 30, c); box(g, 316, 30, 6, GROUND - 30, shade(c, -0.25)); for (let y = 34; y < GROUND - 12; y += 16) { stroke(g, 304, y, 317, y + 14, 2, shade(c, -0.3)); box(g, 300, y, 22, 2, c); } box(g, 238, 26, 104, 6, c); box(g, 238, 26, 104, 1, "#ffc06a"); for (let x = 240; x < 338; x += 10) stroke(g, x, 31, x + 5, 27, 1, shade(c, -0.35)); stroke(g, 311, 10, 244, 27, 1, "#2a2028"); stroke(g, 311, 10, 340, 27, 1, "#2a2028"); taper(g, 311, 10, 2, 22, 18, shade(c, -0.15)); box(g, 250, 32, 1, 34, "#2a2028"); box(g, 240, 66, 22, 14, "#6a3a24"); box(g, 240, 66, 22, 2, "#a8683c"); box(g, 250, 66, 2, 14, "#3a1e12"); box(g, 322, 32, 14, 14, "#4a4252"); box(g, 324, 34, 8, 7, "#ffcf7a");
        for (const [x, y, w, k] of [[8, 118, 26, "#7a4a28"], [36, 124, 20, "#5a3a4a"], [12, 98, 20, "#8a5630"], [96, 120, 24, "#6a4a2c"], [350, 116, 28, "#7a4a28"], [356, 98, 18, "#5a5262"]] as const) { const hh = y < 110 ? 20 : GROUND - y; box(g, x, y, w, hh, k); box(g, x, y, w, 2, shade(k, 0.35)); box(g, x, y, 2, hh, shade(k, 0.15)); stroke(g, x + 2, y + 3, x + w - 3, y + hh - 3, 2, shade(k, -0.3)); box(g, x + w - 2, y, 2, hh, shade(k, -0.35)); }
        for (const x of [66, 80, 180, 270]) { disc(g, x, 132, 7, 10, "#6a3a24"); box(g, x - 7, 126, 14, 1, "#c0884a"); box(g, x - 7, 136, 14, 1, "#c0884a"); disc(g, x, 123, 6, 2, "#8a5630"); }
        for (const x of [146, 212]) { box(g, x, 128, 8, 14, "#22202c"); disc(g, x + 4, 128, 7, 3, "#4a4658"); } for (let i = 0; i <= 30; i++) { const k = i / 30; box(g, 150 + k * 66, 131 + Math.sin(k * Math.PI) * 8, 3, 2, "#b89a68"); }
        lamp(g, 130, 60, "#2a2432", "#ffcf7a");
      }),
      layer(1, (g) => { floor(g, "#6e4a34", "#4a2e20", 24); for (let x = 0; x < TILE; x += 24) { stroke(g, x + 8, GROUND, x - 4, VIEW_H, 1, "#3a2218"); for (const y of [146, 170]) box(g, x + 11 - (y - GROUND) * 0.3, y, 1, 1, "#c08a5a"); } box(g, 0, GROUND, TILE, 3, "#8a5c3e"); pool(g, 136, 158, 84, 12, "#e89a5a", 0.6); }),
    ],
  }),

  // avenida do New York Oracle: o prédio do olho, bar de néon rosa, táxi e o feixe da torre
  avenue: () => ({
    glow: "#5ab8ff", dust: "#b8e0ff",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#1e2c4c", -0.4 + (y / GROUND) * 0.6));
        mist(g, 0, 66, TILE, 76, "#5a5a8a", 0, 0.5);
        // redemoinho e feixe sobre a torre
        for (let k = 0; k < 4; k++) { disc(g, 200, 18 + k * 3, 66 - k * 15, 7 - k, ["#1f4a5a", "#246a68", "#2f9a80", "#8affd0"][k]); }
        box(g, 197, 20, 7, 40, "#2fd6a0"); box(g, 199, 16, 3, 46, "#d8fff0"); glow(g, 200, 34, 60, "#3fe0a8", 0.5);
        for (let i = 0; i < 12; i++) tower(g, i * 32, 29, 44 + noise(i * 3 + 2) * 42, i % 2 ? "#1a2540" : "#212f4e", i % 3 ? "#ffd98a" : "#8ac8ff", i + 110, { cap: i % 4 === 2 && i !== 6, on: 0.36 });
        tower(g, 184, 33, 64, "#263a56", "#7dffd0", 200, { cap: true, on: 0.5 });
      }),
      layer(0.6, (g) => {
        // prédio do Oracle, de quina
        const w = "#7a98b8", d = "#3a5474"; box(g, 112, 22, 116, GROUND - 22, d); box(g, 140, 16, 60, GROUND - 16, w); box(g, 136, 12, 68, 6, "#a8c8e0"); box(g, 108, 20, 32, 5, "#5a7a9a"); box(g, 200, 20, 32, 5, "#5a7a9a");
        for (let y = 30; y < 100; y += 15) for (const x of [115, 125, 206, 216]) { const on = noise(x * 3 + y) > 0.5; box(g, x, y, 7, 10, on ? "#ffd98a" : "#16243a"); box(g, x, y + 10, 7, 1, "#8ab0cc"); } for (const x of [145, 157, 177, 189]) for (const y of [22, 88]) { box(g, x, y, 7, 10, noise(x + y) > 0.4 ? "#ffe9b0" : "#16243a"); box(g, x - 1, y + 10, 9, 1, "#c8e0f0"); }
        disc(g, 170, 60, 28, 20, "#a8c8e0"); disc(g, 170, 60, 24, 16, "#4a6a8a"); disc(g, 170, 60, 21, 11, "#e0f0fa"); disc(g, 170, 60, 10, 10, "#3a7ab8"); disc(g, 170, 60, 7, 7, "#7ad0ff"); disc(g, 170, 60, 3, 4, "#0a1424"); box(g, 165, 54, 3, 3, "#ffffff"); for (let k = 0; k < 9; k++) { const a = Math.PI + ((k + 0.5) / 9) * Math.PI; stroke(g, 170 + Math.cos(a) * 26, 60 + Math.sin(a) * 18, 170 + Math.cos(a) * 34, 60 + Math.sin(a) * 25, 2, "#e0c06a"); } glow(g, 170, 60, 64, "#7ad0ff", 0.45);
        box(g, 146, 108, 48, 34, "#22344e"); box(g, 150, 112, 40, 30, "#ffe0a0"); box(g, 169, 112, 2, 30, "#22344e"); box(g, 140, 102, 60, 7, "#e0c06a"); box(g, 140, 102, 60, 1, "#fff0b8"); glow(g, 170, 124, 44, "#ffd98a", 0.45);
        // bar com néon
        bricks(g, 246, 38, 96, GROUND - 38, "#6a2c34"); box(g, 243, 33, 102, 6, "#8a4448"); for (let k = 0; k < 4; k++) for (const y of [48, 74]) { const x = 254 + k * 22; box(g, x - 2, y - 2, 16, 20, "#8a4448"); box(g, x, y, 12, 16, (k + y) % 3 ? "#ffc86a" : "#1c1420"); box(g, x + 5, y, 1, 16, "#4a1c24"); } box(g, 246, 104, 96, 38, "#22304a"); box(g, 252, 112, 30, 22, "#ffd08a"); box(g, 306, 112, 30, 22, "#ffd08a"); box(g, 287, 110, 14, 32, "#101828"); taper(g, 294, 95, 42, 54, 13, "#e8e4d8"); box(g, 267, 107, 54, 2, "#b8b4a8"); for (let k = 0; k < 4; k++) box(g, 280 + k * 8, 99, 5, 5, "#33303a"); glow(g, 294, 122, 46, "#ffc87a", 0.4);
        box(g, 330, 18, 17, 78, "#1a1020"); for (let k = 0; k < 6; k++) { const y = 23 + k * 12; box(g, 334, y, 9, 2, "#ff5ab8"); box(g, k % 2 ? 341 : 334, y, 2, 8, "#ff5ab8"); if (k % 3) box(g, 334, y + 6, 9, 2, "#ff8ad0"); } box(g, 330, 18, 17, 1, "#ffb8e0"); box(g, 330, 95, 17, 1, "#ffb8e0"); glow(g, 338, 56, 54, "#ff4ab0", 0.6);
        // fachada da ponta, lampião, hidrante e táxi
        bricks(g, 0, 58, 96, GROUND - 58, "#4a3a4e"); box(g, -2, 53, 100, 6, "#6a5a70"); for (let k = 0; k < 4; k++) { const x = 8 + k * 22; box(g, x - 2, 66, 16, 22, "#6a5a70"); box(g, x, 68, 12, 18, k % 2 ? "#ffd98a" : "#1a1828"); } box(g, 6, 98, 84, 7, "#b8322c"); box(g, 6, 98, 84, 1, "#ff8a7a"); box(g, 10, 108, 50, 26, "#8ac8e0"); box(g, 10, 108, 50, 3, "#e0f8ff"); box(g, 66, 108, 16, 34, "#1a1828"); glow(g, 36, 120, 40, "#8ac8ff", 0.35);
        lamp(g, 234, 66, "#1c2436", "#ffe0a0"); lamp(g, 104, 66, "#1c2436", "#ffe0a0"); box(g, 356, 128, 8, 14, "#c8342c"); disc(g, 360, 128, 4, 4, "#c8342c", -1, 0); box(g, 353, 131, 14, 3, "#e85a4a");
        const t = "#f0b41e"; box(g, 24, 126, 58, 10, t); disc(g, 52, 126, 20, 13, t, -1, 0); disc(g, 52, 126, 16, 10, "#1a2438", -1, 0); box(g, 51, 115, 3, 11, t); box(g, 24, 126, 58, 1, "#ffe07a"); for (let k = 0; k < 29; k++) box(g, 24 + k * 2, 129 + (k % 2), 2, 1, "#1a1828"); box(g, 45, 109, 15, 4, "#fff4c8"); box(g, 79, 128, 3, 3, "#fff8d8"); box(g, 24, 128, 2, 3, "#e0342c"); for (const x of [36, 70]) { disc(g, x, 137, 6, 5, "#0e0e16"); disc(g, x, 137, 2, 2, "#c8ccd8"); } glow(g, 86, 131, 26, "#fff0b0", 0.5);
      }),
      layer(1, (g) => { floor(g, "#3c4358", "#535c74"); box(g, 0, GROUND, TILE, 4, "#7a8298"); box(g, 0, GROUND + 4, TILE, 1, "#22283a"); for (let k = 0; k < 7; k++) for (let y = GROUND + 6; y < VIEW_H; y++) box(g, 200 + k * 16 - (y - GROUND) * 0.4, y, 8, 1, shade("#b8bccb", -((y - GROUND) / 40) * 0.5)); pool(g, 338, 160, 30, 11, "#ff5ab8", 0.75); pool(g, 170, 157, 46, 10, "#ffd98a", 0.7); for (const x of [40, 120, 350]) { disc(g, x, 166, 22, 3, "#232a40"); disc(g, x - 2, 165, 12, 1, "#8ac8ff"); } }),
    ],
  }),
};
const made = new Map<SceneKey, Scene>();
export const sceneArt = (k: SceneKey): Scene => { let s = made.get(k); if (!s) made.set(k, (s = ART[k]())); return s; };

/** O rasgo do teto: onde ele passa em cada ponto da largura, de 0 a 1, e a altura em pontos do palco. */
const TEAR: [number, number][] = [[0, 1], [0.05, 15], [0.1, 32], [0.155, 40], [0.19, 34], [0.225, 17], [0.27, 8], [0.31, 21], [0.355, 42], [0.39, 45], [0.43, 34], [0.47, 21], [0.51, 18], [0.56, 24], [0.61, 32], [0.66, 34], [0.7, 26], [0.75, 11], [0.805, 5], [0.85, 15], [0.89, 29], [0.93, 31], [0.965, 21], [1, 7]];
function tearAt(k: number): number {
  const i = Math.max(1, TEAR.findIndex(([x]) => x >= k)), [x0, y0] = TEAR[i - 1], [x1, y1] = TEAR[i], t = (k - x0) / (x1 - x0);
  return y0 + (y1 - y0) * (t * t * (3 - 2 * t));
}
type Cut = { /** Teto rasgado, laterais e base. */ mask: HTMLCanvasElement; /** Só laterais e base: quem luta não é cortado pelo teto. */ sides: HTMLCanvasElement; /** Fibra clara do papel rasgado, na beira. */ rim: HTMLCanvasElement };
const cuts = new Map<number, Cut>();
/** Recorte do palco: um cartaz com as laterais e a base inteiras e o alto rasgado à mão. */
export function stageCut(vw: number): Cut {
  let cut = cuts.get(vw);
  if (!cut) {
    const mask = canvas(vw, VIEW_H), sides = canvas(vw, VIEW_H), rim = canvas(vw, VIEW_H);
    // dentes do papel: degraus de dois a quatro pontos, e uma ou outra lasca mais funda
    const tooth = (x: number) => (noise(Math.floor(x / 3) + 11) - 0.5) * 5 + (noise(Math.floor(x / 7) + 31) - 0.5) * 4 + (noise(x + 5) > 0.93 ? 3 : 0);
    const left = (y: number) => Math.floor(noise(Math.floor(y / 9) + 3) * 2.4), right = (y: number) => Math.floor(noise(Math.floor(y / 8) + 57) * 2.4), foot = (x: number) => Math.floor(noise(Math.floor(x / 11) + 23) * 2.4);
    for (let x = 0; x < vw; x++) {
      const top = Math.max(0, Math.round(tearAt(x / (vw - 1)) + tooth(x))), low = VIEW_H - foot(x);
      for (let y = 0; y < low; y++) {
        if (x < left(y) || x >= vw - right(y)) continue;
        box(sides.g, x, y, 1, 1, "#000");
        if (y >= top) box(mask.g, x, y, 1, 1, "#000");
      }
      const thick = 1 + (noise(Math.floor(x / 4) + 71) > 0.55 ? 1 : 0);
      box(rim.g, x, top, 1, thick, "#e8dcc0"); box(rim.g, x, top + thick, 1, 1, "rgba(14,12,20,0.55)");
    }
    cuts.set(vw, (cut = { mask: mask.c, sides: sides.c, rim: rim.c }));
  }
  return cut;
}

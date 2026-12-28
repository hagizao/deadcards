import { glow } from "./render";
import { VIEW_H, box, disc, mist, noise, stroke, tower } from "./scenes";
import { canvas } from "./sprites";

/** O fundo lendário do perfil: o olho do Maelstrom aberto sobre a cidade, com o redemoinho girando e pedaços dela subindo. */
type G = CanvasRenderingContext2D;

/** Desenha a parte de baixo de um quadro alto num pedaço menor. */
export function drawAt(g: G, w: number, h: number, draw: (g: G) => void) { g.save(); g.translate(0, h - VIEW_H + 56); draw(g); g.restore(); }

type Kept = { c: HTMLCanvasElement; w: number; h: number };
let back: Kept | null = null, front: Kept | null = null;
const keep = (old: Kept | null, w: number, h: number, draw: (g: G) => void): Kept => { if (old?.w === w && old.h === h) return old; const { c, g } = canvas(w, h); draw(g); return { c, w, h }; };

export function vortexNight(g: G, w: number, h: number, t: number) {
  // o olho fica à direita da carta, onde a página tem mais espaço
  const cx = w > 220 ? Math.round(w * 0.62) : Math.round(w / 2), cy = Math.round(h * 0.36), R = Math.max(w * 0.56, 120);
  back = keep(back, w, h, (b) => {
    const grad = b.createLinearGradient(0, 0, 0, h); grad.addColorStop(0, "#0a0420"); grad.addColorStop(0.55, "#241050"); grad.addColorStop(1, "#125a5c"); b.fillStyle = grad; b.fillRect(0, 0, w, h);
    mist(b, 0, Math.round(h * 0.45), w, Math.round(h * 0.4), "#2fae98", 0, 0.4);
    for (let i = 0; i < 90; i++) box(b, noise(i + 3) * w, noise(i * 3 + 1) * h * 0.6, 1, 1, i % 3 ? "#a890e8" : "#ffffff");
  });
  g.drawImage(back.c, 0, 0);
  // braços do redemoinho: os de fora giram devagar e os de dentro, depressa
  const flash = noise(Math.floor(t * 1.7)) > 0.82 && (t * 1.7) % 1 < 0.3;
  for (let arm = 0; arm < 7; arm++) for (let i = 0; i < 130; i++) {
    const k = i / 130, r = 24 + Math.pow(k, 1.5) * R, a = arm * 0.8976 + k * 3.8 - t * (0.34 - k * 0.2), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.42;
    if (x < -6 || x > w + 6 || y < -4 || y > h || noise(i * 3 + arm * 7) < k * 0.5) continue;
    const s = 4 + k * 7;
    g.globalAlpha = 0.8 - k * 0.55;
    disc(g, x, y, s, s * 0.5, k < 0.16 ? "#d8fff0" : k < 0.38 ? "#5ae8c0" : k < 0.68 ? "#3a8ab8" : "#7a4ad0");
  }
  g.globalAlpha = 1;
  glow(g, cx, cy, 92, "#8fffdc", 0.5 + Math.sin(t * 1.3) * 0.08);
  // o olho
  disc(g, cx, cy, 25, 14, "#f0fff8"); disc(g, cx, cy, 22, 12, "#8fffdc"); disc(g, cx, cy, 19, 10, "#0a0618"); disc(g, cx + Math.sin(t * 0.5) * 4, cy, 4, 9, "#c89aff"); disc(g, cx + Math.sin(t * 0.5) * 4, cy, 1, 7, "#ffffff");
  // raios que saem dele
  for (let i = 0; i < 3; i++) { const beat = Math.floor(t * 1.3 + i * 0.41), q = (t * 1.3 + i * 0.41) % 1; if (q > 0.32) continue; let x = cx + (noise(beat + i) - 0.5) * 50, y = cy + 10; g.globalAlpha = 1 - q * 2.4; for (let j = 0; j < 9 && y < h * 0.86; j++) { const nx = x + (noise(beat * 5 + j * 3 + i) - 0.5) * 34, ny = y + 8 + noise(j + beat) * 7; stroke(g, x, y, nx, ny, 2, "#b88aff"); stroke(g, x, y, nx, ny, 1, "#ffffff"); x = nx; y = ny; } glow(g, x, y, 24, "#c89aff", 0.8); }
  g.globalAlpha = 1;
  // pedaços da cidade puxados para cima
  for (let i = 0; i < 18; i++) { const k = (noise(i) + t * (0.018 + noise(i * 7) * 0.02)) % 1, a = noise(i * 5) * 6.28 + k * 3, r = (1 - k) * R * 0.8 + 26, x = cx + Math.cos(a) * r, y = cy + 20 + (1 - k) * h * 0.4 + Math.sin(a) * r * 0.14, s = 2 + (1 - k) * (2 + (i % 4)); box(g, x, y, s * 1.6, s, "#1a0e34"); box(g, x, y, s * 1.6, 1, "#7a5ac8"); if (i % 3 === 0) box(g, x + 1, y + 1, 1, 1, "#ffd98a"); }
  front = keep(front, w, h, (f) => {
    for (let i = 0; i * 26 < w + 20; i++) tower(f, i * 26 - 6, 24, 34 + noise(i * 7 + 2) * 44, i % 2 ? "#120a28" : "#1a1036", i % 3 ? "#ffd08a" : "#8fffdc", i + 910, { cap: i % 4 === 1, on: 0.3, foot: h - 20 });
    mist(f, 0, h - 62, w, 42, "#2fae98", 0, 0.34);
    for (let i = 0; i * 34 < w + 30; i++) tower(f, i * 34 - 14, 33, 20 + noise(i * 5 + 8) * 24, "#0a0618", "#ffb86a", i + 960, { on: 0.24, foot: h });
  });
  g.drawImage(front.c, 0, 0);
  if (flash) { g.globalAlpha = 0.12; box(g, 0, 0, w, h, "#d8c8ff"); g.globalAlpha = 1; }
}

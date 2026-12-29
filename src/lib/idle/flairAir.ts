import type { PlaceBg } from "./flair";
import { glow } from "./render";
import { GROUND, box, disc, noise } from "./scenes";

/** O que se mexe nos locais da jornada quando eles são fundo do perfil: pouca coisa e devagar, porque o cenário fica parado atrás do texto. */
type G = CanvasRenderingContext2D;
type Air = (g: G, w: number, t: number) => void;

/** `n` pontos espalhados, cada um dando a volta na tela sem sumir de repente. `vx` e `vy` em pontos por segundo. */
function drift(g: G, w: number, t: number, n: number, vx: number, vy: number, draw: (x: number, y: number, i: number) => void) {
  const W = w + 20, H = GROUND + 10, turn = (v: number, of: number) => ((v % of) + of) % of;
  for (let i = 0; i < n; i++) { const k = 0.6 + noise(i * 5 + 2) * 0.8; draw(turn(noise(i * 7 + 1) * W + t * vx * k + Math.sin(t * 0.7 + i * 1.9) * 5, W) - 10, turn(noise(i * 3 + 4) * H + t * vy * k, H) - 5, i); }
  g.globalAlpha = 1;
}
/** Neblina rente ao chão: manchas largas e fracas que passam bem devagar. */
function fog(g: G, w: number, t: number, c: string, a: number) {
  for (let i = 0; i < 7; i++) { const W = w + 160, x = ((noise(i * 9) * W + t * (2 + noise(i) * 2)) % W) - 80; for (let j = 0; j < 4; j++) { g.globalAlpha = a * (0.4 + j * 0.2); disc(g, x, GROUND - 4 + (i % 3) * 7, 62 - j * 12, 7 - j, c); } }
  g.globalAlpha = 1;
}
/** Vaga-lumes e almas: acendem e apagam sem sair muito do lugar. */
function sparks(g: G, w: number, t: number, n: number, c: string, low: number, high: number) {
  for (let i = 0; i < n; i++) {
    const on = Math.max(0, Math.sin(t * (0.5 + noise(i) * 0.5) + i * 2.4)), x = noise(i * 7 + 3) * w + Math.sin(t * 0.4 + i) * 9, y = low - noise(i * 3 + 1) * (low - high) + Math.sin(t * 0.6 + i * 1.7) * 5;
    if (on < 0.05) continue;
    glow(g, x, y, 9, c, 0.45 * on); g.globalAlpha = on; box(g, x, y, 1, 1, "#ffffff"); g.globalAlpha = on * 0.7; box(g, x - 1, y, 1, 1, c); box(g, x + 1, y, 1, 1, c); g.globalAlpha = 1;
  }
}
const motes = (c: string, n: number): Air => (g, w, t) => drift(g, w, t, n, 1.5, -2.5, (x, y, i) => { g.globalAlpha = 0.25 + Math.max(0, Math.sin(t * 1.3 + i * 2)) * 0.45; box(g, x, y, i % 7 ? 1 : 2, i % 7 ? 1 : 2, c); });

export const AIR: Record<PlaceBg, Air> = {
  // goteiras: a gota cai sempre do mesmo ponto e abre um anel na água
  sewer: (g, w, t) => {
    for (let i = 0; i < 9; i++) {
      const every = 2.6 + noise(i * 3) * 2.4, q = ((t + noise(i) * every) % every), x = Math.round(noise(i * 7 + 2) * w), fall = 0.9, foot = GROUND + 8 + (i % 4) * 6;
      if (q < fall) { const y = (q / fall) ** 2 * foot; g.globalAlpha = 0.7; box(g, x, y - 3, 1, 3, "#8fe0c0"); }
      else if (q < fall + 0.8) { const k = (q - fall) / 0.8, r = 2 + k * 9; g.globalAlpha = (1 - k) * 0.6; box(g, x - r, foot, r * 0.7, 1, "#8fe0c0"); box(g, x + r * 0.3, foot, r * 0.7, 1, "#8fe0c0"); box(g, x - r * 0.5, foot + 1, r, 1, "#8fe0c0"); }
    }
    g.globalAlpha = 1; fog(g, w, t, "#4a9a80", 0.05);
  },
  // papel picado de fim de festa
  square: (g, w, t) => drift(g, w, t, 30, 3, 7, (x, y, i) => { const flat = Math.sin(t * 2.2 + i * 1.7) > 0; g.globalAlpha = 0.75; box(g, x, y, flat ? 2 : 1, flat ? 1 : 2, ["#f0b83a", "#e0605a", "#6ac0c8", "#e8d8c0"][i % 4]); }),
  // vapor que sobe dos trilhos
  station: (g, w, t) => {
    for (let i = 0; i < 16; i++) { const k = (noise(i * 3) + t * (0.07 + noise(i) * 0.04)) % 1, x = noise(Math.floor(i / 4) * 11 + 2) * w + Math.sin(t * 0.5 + i) * 5 + k * 12, r = 3 + k * 11; g.globalAlpha = Math.sin(k * Math.PI) * 0.13; disc(g, x, GROUND + 4 - k * 66, r, r * 0.7, "#d8e4dc"); }
    g.globalAlpha = 1; motes("#e8dcb8", 18)(g, w, t);
  },
  theater: motes("#ffd98a", 46),
  // fagulhas de incenso e uma ou outra lanterna subindo
  chinatown: (g, w, t) => {
    drift(g, w, t, 26, 1, -7, (x, y, i) => { g.globalAlpha = Math.min(1, y / 60) * 0.8; box(g, x, y, 1, 1, i % 3 ? "#ff9a4a" : "#ffd86b"); });
    drift(g, w, t, 5, 1.5, -3, (x, y, i) => { g.globalAlpha = 1; glow(g, x, y, 13, "#ff8a3a", 0.35 + Math.sin(t * 2 + i) * 0.06); disc(g, x, y, 3, 4, "#d8452e"); box(g, x - 1, y - 2, 1, 3, "#ffd08a"); box(g, x, y + 4, 1, 2, "#e8b050"); });
  },
  lot: (g, w, t) => { fog(g, w, t, "#8a9a78", 0.05); sparks(g, w, t, 26, "#c8e060", GROUND + 8, GROUND - 74); },
  // folhas secas
  avenue: (g, w, t) => drift(g, w, t, 26, 7, 6, (x, y, i) => { const flat = Math.sin(t * 1.9 + i * 1.3) > 0, c = ["#c86a30", "#d89a40", "#9a4028"][i % 3]; g.globalAlpha = 0.85; box(g, x, y, flat ? 3 : 2, flat ? 1 : 2, c); box(g, x + (flat ? 1 : 0), y + (flat ? 1 : 2), 1, 1, c); }),
  docks: (g, w, t) => { fog(g, w, t, "#a8c0c8", 0.09); drift(g, w, t, 40, -6, 46, (x, y, i) => { g.globalAlpha = 0.28; for (let j = 0; j < 3 + (i % 2); j++) box(g, x - j * 0.2, y + j, 1, 1, "#a8c8d8"); }); },
  cemetery: (g, w, t) => { fog(g, w, t, "#8aa8a0", 0.08); sparks(g, w, t, 18, "#6ae8c0", GROUND + 4, GROUND - 60); },
};
/** Fumaça das duas chaminés do telhado, que estão em `x` na camada do meio. */
export function smoke(g: G, x: number, y: number, t: number, seed: number) {
  for (let i = 0; i < 9; i++) { const k = (i / 9 + t * 0.06) % 1, r = 2 + k * 8; g.globalAlpha = Math.sin(Math.min(1, k * 1.2 + 0.08) * Math.PI) * 0.2; disc(g, x + k * 26 + Math.sin(t * 0.6 + i + seed) * 3 * k, y - k * 52, r, r * 0.8, "#d8b0b8"); }
  g.globalAlpha = 1;
}
export const airOf = (k: string): Air | undefined => (AIR as Record<string, Air>)[k];

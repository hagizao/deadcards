import { mix } from "./brush";
import { GROUND, TILE, VIEW_H, box, disc, glow, layer, noise, stroke, taper, type Scene } from "./scenes";

/**
 * Central Park na noite do Maelstrom: o Terraço Bethesda, com a fonte do anjo, o lago e a Bow Bridge ao fundo.
 * A cena toda fica em azuis próximos e só três coisas brilham: o eclipse, os lampiões quentes e o fio de água.
 */
type G = CanvasRenderingContext2D;

const STONE = { lit: "#8a90b0", mid: "#686d8f", low: "#4b4f70", deep: "#34375a" };
const TREE = "#191b36";

/** Luz deitada no chão, em três degraus lisos: não vira pontinhos coloridos. */
export function sheen(g: G, x: number, y: number, rx: number, ry: number, c: string, a = 0.12) {
  g.globalAlpha = a;
  for (const k of [1, 0.72, 0.42]) disc(g, x, y, rx * k, ry * k, c);
  g.globalAlpha = 1;
}
/** Reflexo no asfalto molhado: riscos deitados que se desfazem para baixo. */
export function wet(g: G, x: number, w: number, c: string, a = 0.4, top = GROUND + 6) {
  g.fillStyle = c;
  for (let j = 0; j < 15; j++) { const y = top + j * 2, k = 1 - j / 15, len = w * (0.45 + noise(x + j * 3) * 0.55) * (0.6 + k * 0.4); g.globalAlpha = a * k; g.fillRect(Math.round(x - len / 2 + (noise(x * 2 + j) - 0.5) * w * 0.3), y, Math.round(len), 1); }
  g.globalAlpha = 1;
}

/** Onde fica o olho do Maelstrom no céu. */
export const EYE = { x: 240, y: 38 };
/** Céu em faixas, com as nuvens girando em volta do eclipse. `force` é o quanto o redemoinho aparece. */
export function maelstrom(g: G, force: number, cloud: string, core: string, stops = ["#0f1230", "#22284e", "#4a6480"]) {
  for (let y = 0; y < GROUND; y++) {
    const q = Math.floor(y / 5) / (GROUND / 5), base = q < 0.55 ? mix(stops[0], stops[1], q / 0.55) : mix(stops[1], stops[2], (q - 0.55) / 0.45);
    box(g, 0, y, TILE, 1, base);
    let from = 0, last = "";
    for (let x = 0; x <= TILE; x += 2) {
      let c = "";
      if (x < TILE) {
        const dx = ((x - EYE.x + TILE * 1.5) % TILE) - TILE / 2, dy = (y - EYE.y) * 1.9, r = Math.hypot(dx, dy), fade = Math.max(0, 1 - r / 160);
        const v = Math.sin(2 * Math.atan2(dy, dx) + Math.log(r / 9 + 1) * 5 + Math.sin(dx * 0.045 + y * 0.09) * 0.5) * 0.5 + 0.5, step = Math.floor(v * Math.min(1, fade * 1.7) * 4.99);
        if (step > 0) c = mix(base, mix(cloud, core, Math.max(0, 1 - r / 70)), step * force);
      }
      if (c !== last) { if (last) box(g, from, y, x - from, 1, last); from = x; last = c; }
    }
  }
}
/** O eclipse: disco escuro com um crescente claro de um lado só. */
export function eclipse(g: G, r: number, light: string, a = 0.4) {
  glow(g, EYE.x, EYE.y, r * 4.2, light, a);
  disc(g, EYE.x, EYE.y, r, r, light); disc(g, EYE.x + r * 0.16, EYE.y - r * 0.12, r * 0.9, r * 0.9, "#0b0c1e");
}

/** Árvore de copa rala: tronco torto, galhos e tufos de folha escuros, com a luz de um lado. */
function oak(g: G, x: number, h: number, seed: number, leaf: string, trunk = TREE) {
  const limb = (x0: number, y0: number, len: number, a: number, w: number, s: number): void => {
    const x1 = x0 + Math.cos(a) * len, y1 = y0 - Math.sin(a) * len;
    stroke(g, x0, y0, x1, y1, Math.max(1, Math.round(w)), trunk);
    if (len < 9) { const r = 5 + noise(s) * 5; disc(g, x1, y1, r + 2, r * 0.7, mix(leaf, trunk, 0.55)); disc(g, x1 - 1, y1 - 2, r, r * 0.45, leaf); return; }
    const n = noise(s);
    limb(x1, y1, len * (0.64 + n * 0.12), a + 0.36 + n * 0.3, w * 0.66, s * 1.7 + 1);
    limb(x1, y1, len * (0.62 + noise(s + 5) * 0.14), a - 0.4 - noise(s + 2) * 0.3, w * 0.66, s * 2.3 + 2);
  };
  box(g, x - 5, GROUND - 4, 11, 4, trunk);
  limb(x, GROUND, h, Math.PI / 2 + (noise(seed) - 0.5) * 0.25, 7, seed);
}
/** Lampião antigo do parque, de luz quente. `lit` apagado some com a luz. */
export function post(g: G, x: number, lit = true) {
  box(g, x - 1, 92, 3, GROUND - 92, "#1c1e3a"); box(g, x - 3, GROUND - 6, 7, 6, "#1c1e3a"); box(g, x - 2, 104, 5, 2, "#2c2f52");
  box(g, x - 3, 80, 7, 12, "#1c1e3a"); box(g, x - 2, 82, 5, 8, lit ? "#f2c98a" : "#3a3e62"); if (lit) box(g, x - 1, 83, 2, 5, "#fff0cc");
  taper(g, x + 0.5, 76, 1, 9, 4, "#1c1e3a"); if (lit) glow(g, x, 86, 34, "#e8b070", 0.42);
}
/** O anjo das águas, no alto da fonte. */
function angel(g: G, x: number, y: number) {
  // asas abertas, com as penas em degraus
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const c = d < 0 ? STONE.lit : STONE.mid, len = 15 - i * 1.1; stroke(g, x + d * 2, y + 7 + i * 0.8, x + d * (5 + len), y + 3 - 9 + i * 2.7, 2, i % 3 === 2 ? STONE.low : c); }
  // túnica, braço estendido e cabeça
  taper(g, x, y + 5, 6, 12, 21, STONE.mid); for (let i = 0; i < 20; i++) box(g, x - 3 - i * 0.15, y + 6 + i, 2, 1, STONE.lit);
  for (const k of [0, 3]) stroke(g, x + k, y + 13, x + k + 1, y + 25, 1, STONE.low);
  stroke(g, x - 2, y + 8, x - 8, y + 13, 2, STONE.lit); disc(g, x, y + 2, 3, 3, STONE.lit); box(g, x + 1, y, 2, 5, STONE.low);
}
/** A fonte inteira: bacia larga, coluna, prato e o anjo. */
function fountain(g: G, x: number) {
  angel(g, x, 48);
  box(g, x - 7, 74, 14, 3, STONE.lit); taper(g, x, 77, 10, 14, 9, STONE.mid); box(g, x - 5, 77, 2, 9, STONE.lit);
  // prato de cima, com a água caindo em fios
  disc(g, x, 88, 25, 5, STONE.low); disc(g, x, 86, 26, 3, STONE.lit); disc(g, x, 86, 23, 2, "#5f7ba0"); taper(g, x, 92, 24, 8, 6, STONE.deep);
  box(g, x - 5, 96, 10, 34, STONE.mid); box(g, x - 5, 96, 2, 34, STONE.lit); box(g, x + 3, 96, 2, 34, STONE.low);
  g.globalAlpha = 0.5; for (const d of [-24, -17, 16, 23]) for (let k = 0; k < 40; k += 3) box(g, x + d + Math.sign(d) * k * 0.05, 89 + k, 1, 2, "#a8c4dc"); g.globalAlpha = 1;
  // bacia
  disc(g, x, 130, 57, 5, STONE.lit); disc(g, x, 130, 53, 3, "#3f5a80"); g.globalAlpha = 0.7; for (const d of [-30, -12, 10, 27]) box(g, x + d, 130 + (d % 3 ? 0 : 1), 9, 1, "#a8c4dc"); g.globalAlpha = 1;
  box(g, x - 57, 131, 114, 11, STONE.mid); disc(g, x, 131, 57, 4, STONE.mid, 0, 1); disc(g, x, 130, 57, 5, STONE.lit, 0.72, 1); box(g, x - 57, 131, 3, 11, STONE.lit); box(g, x + 40, 134, 17, 8, STONE.low); for (let i = 0; i < 8; i++) box(g, x - 50 + i * 14, 137, 8, 3, STONE.low); box(g, x - 60, GROUND - 2, 120, 2, STONE.deep);
}

export const park = (): Scene => ({
  glow: "#8a94d8", dust: "#c8d0f0",
  layers: [
    layer(0.12, (g) => {
      maelstrom(g, 0.085, "#7468ac", "#98ccc8");
      for (let i = 0; i < 34; i++) { const x = noise(i + 71) * TILE, y = noise(i * 3 + 5) * 80; if (Math.hypot(x - EYE.x, (y - EYE.y) * 1.6) > 70) box(g, x, y, 1, 1, i % 4 ? "#6a70a4" : "#c0c8ec"); }
      eclipse(g, 15, "#d4e2e8");
    }),
    layer(0.25, (g) => {
      // prédios da Quinta Avenida, quase da cor do céu, com poucas janelas
      for (let i = 0; i < 13; i++) { const h = 40 + noise(i * 7 + 4) * 28, x = i * 30 - 4, c = i % 2 ? "#2b2e58" : "#31345f"; box(g, x, 118 - h, 26, h, c); box(g, x, 118 - h, 26, 1, "#454a78"); if (i % 3 === 0) { box(g, x + 6, 112 - h, 14, 6, c); taper(g, x + 13, Math.round(102 - h), 1, 7, 10, c); } for (let r = 0; r < h / 8 - 1; r++) for (let k = 0; k < 4; k++) if (noise(i * 31 + r * 17 + k * 7) > 0.86) box(g, x + 4 + k * 5, 123 - h + r * 8, 2, 3, "#c49a78"); }
      // o mato da outra margem
      for (let i = 0; i < 28; i++) disc(g, i * 14, 113 + noise(i) * 4, 13, 10 + noise(i * 3) * 6, "#20234a"); for (let i = 0; i < 28; i++) disc(g, i * 14 + 5, 117 + noise(i + 9) * 3, 12, 7, "#1b1e40");
      // o lago
      for (let y = 118; y < GROUND; y++) box(g, 0, y, TILE, 1, mix("#39406c", "#262b50", (y - 118) / 24));
      for (let i = 0; i < 34; i++) box(g, noise(i * 7 + 1) * TILE, 120 + noise(i * 3) * 20, 8 + noise(i) * 16, 1, "#4a5280"); for (let j = 0; j < 9; j++) box(g, EYE.x - 9 + noise(j) * 7, 120 + j * 2.4, 14 - noise(j * 3) * 7, 1, "#9fb0c8");
      // Bow Bridge, baixa e comprida
      for (let i = 0; i <= 118; i++) { const x = 16 + i, k = Math.sin((i / 118) * Math.PI), y = 120 - k * 15; box(g, x, y, 1, 4 + (1 - k) * 5, "#565b84"); box(g, x, y, 1, 1, "#868cb2"); if (i % 6 === 0) box(g, x, y - 6, 1, 6, "#6b7098"); box(g, x, y - 7, 1, 1, "#868cb2"); }
    }),
    layer(0.6, (g) => {
      for (const [x, h, s] of [[46, 33, 3], [308, 34, 13], [364, 28, 21]] as const) oak(g, x, h, s, "#33365f");
      // balaustrada do terraço
      box(g, 0, 118, TILE, 4, STONE.mid); box(g, 0, 118, TILE, 1, STONE.lit); box(g, 0, 137, TILE, 5, STONE.low); box(g, 0, 137, TILE, 1, STONE.mid);
      for (let x = 2; x < TILE; x += 8) { box(g, x, 122, 3, 15, STONE.low); box(g, x, 122, 1, 15, STONE.mid); box(g, x - 1, 128, 5, 4, STONE.low); }
      for (const x of [10, 106, 250, 334]) { box(g, x, 112, 14, 30, STONE.mid); box(g, x, 112, 2, 30, STONE.lit); box(g, x + 11, 112, 3, 30, STONE.low); box(g, x - 2, 110, 18, 3, STONE.lit); disc(g, x + 7, 105, 5, 5, STONE.mid); disc(g, x + 5, 103, 2, 2, STONE.lit); }
      fountain(g, 178);
      for (const x of [88, 276]) post(g, x);
    }),
    layer(1, (g) => {
      // calçada em tijolo deitado, com as juntas quase da mesma cor
      for (let y = GROUND; y < VIEW_H; y++) box(g, 0, y, TILE, 1, mix("#41456a", "#282b4a", (y - GROUND) / (VIEW_H - GROUND)));
      box(g, 0, GROUND, TILE, 2, "#5d628a"); box(g, 0, GROUND + 2, TILE, 1, "#2c2f50");
      for (let r = 0; r < 5; r++) { const y = GROUND + 5 + r * r * 1.4 + r * 3; box(g, 0, y, TILE, 1, "#2b2e4e"); for (let i = 0; i < 16; i++) box(g, i * 24 + (r % 2) * 12, y, 1, 4 + r * 2, "#2b2e4e"); }
      // folhas caídas e a luz dos lampiões
      for (let i = 0; i < 26; i++) box(g, noise(i * 5) * TILE, GROUND + 5 + noise(i * 9) * 30, 2, 1, i % 3 ? "#7a5a5a" : "#96705c");
      for (const x of [88, 276]) sheen(g, x, 156, 40, 8, "#e8b070", 0.08);
    }),
  ],
});

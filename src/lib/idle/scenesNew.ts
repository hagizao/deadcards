import type { SceneKey } from "./places";
import { GROUND, TILE, VIEW_H, beam, box, bricks, disc, floor, glow, lamp, layer, mist, noise, pool, stroke, tower, type Scene } from "./scenes";
import { shade } from "./sprites";

/** Os dois lugares que entraram com a jornada: Times Square e o Central Park na noite do Maelstrom. */
type G = CanvasRenderingContext2D;

/** Painel de propaganda: moldura, lâmpadas em volta e um desenho simples dentro. */
function screen(g: G, x: number, y: number, w: number, h: number, back: string, ink: string, art: number, light = back) {
  box(g, x - 2, y - 2, w + 4, h + 4, "#0c0d18"); box(g, x, y, w, h, back); box(g, x, y, w, 1, shade(back, 0.4));
  for (let i = 0; i < w; i += 4) { box(g, x + i, y - 2, 2, 1, "#fff0b8"); box(g, x + i, y + h + 1, 2, 1, "#fff0b8"); }
  const cx = x + w / 2, cy = y + h / 2;
  if (art === 0) { // maçã
    disc(g, cx - 3, cy + 1, 5, 6, ink); disc(g, cx + 3, cy + 1, 5, 6, ink); box(g, cx, cy - 9, 1, 5, "#1c1420"); box(g, cx + 1, cy - 8, 4, 2, "#8fe8a8"); box(g, cx - 5, cy - 2, 2, 3, "#ffffff");
  } else if (art === 1) { // olho
    disc(g, cx, cy, w * 0.36, h * 0.26, "#f6f0e0"); disc(g, cx, cy, h * 0.22, h * 0.22, ink); disc(g, cx, cy, h * 0.1, h * 0.12, "#0c0d18"); box(g, cx - 3, cy - 3, 2, 2, "#ffffff");
  } else if (art === 2) { // letreiro em linhas
    for (let r = 0; r * 6 < h - 6; r++) for (let i = 0; i < (w - 8) / 5; i++) if (noise(r * 9 + i + w) > 0.28) box(g, x + 4 + i * 5, y + 3 + r * 6, 3 + noise(i + r) * 2, 3, r % 2 ? ink : "#ffffff");
  } else if (art === 3) { // cartola e bigode
    box(g, cx - 5, cy - h * 0.34, 10, h * 0.3, ink); box(g, cx - 9, cy - h * 0.06, 18, 2, ink); disc(g, cx - 4, cy + h * 0.2, 5, 3, ink); disc(g, cx + 4, cy + h * 0.2, 5, 3, ink);
  } else { // raio
    for (let k = 0; k < h - 8; k++) box(g, cx + (k < h * 0.4 ? 4 - k * 0.5 : k < h * 0.5 ? 4 - (h * 0.5 - k) : 6 - (k - h * 0.4) * 0.5), y + 4 + k, 4, 1, ink);
  }
  glow(g, cx, cy, Math.max(w, h) * 1.1, light, 0.34);
}
function taxi(g: G, x: number, c = "#f0b41e") {
  box(g, x, 126, 58, 10, c); disc(g, x + 28, 126, 20, 13, c, -1, 0); disc(g, x + 28, 126, 16, 10, "#1a2438", -1, 0); box(g, x + 27, 115, 3, 11, c); box(g, x, 126, 58, 1, shade(c, 0.45)); for (let k = 0; k < 29; k++) box(g, x + k * 2, 129 + (k % 2), 2, 1, "#1a1828");
  box(g, x + 21, 109, 15, 4, "#fff4c8"); box(g, x + 55, 128, 3, 3, "#fff8d8"); box(g, x, 128, 2, 3, "#e0342c"); for (const w of [12, 46]) { disc(g, x + w, 137, 6, 5, "#0e0e16"); disc(g, x + w, 137, 2, 2, "#c8ccd8"); } glow(g, x + 62, 131, 26, "#fff0b0", 0.5);
}
/** Árvore sem folhas, com galhos que se dividem. */
export function tree(g: G, x: number, y: number, len: number, a: number, w: number, c: string, seed: number) {
  const x1 = x + Math.cos(a) * len, y1 = y - Math.sin(a) * len;
  stroke(g, x, y, x1, y1, Math.max(1, Math.round(w)), c);
  if (len < 7) return;
  const n = noise(seed);
  tree(g, x1, y1, len * (0.66 + n * 0.12), a + 0.34 + n * 0.3, w * 0.66, c, seed * 1.7 + 1);
  tree(g, x1, y1, len * (0.62 + noise(seed + 5) * 0.14), a - 0.38 - noise(seed + 2) * 0.3, w * 0.66, c, seed * 2.3 + 2);
}

export const NEW_SCENES: Partial<Record<SceneKey, () => Scene>> = {
  // Times Square: a torre da bola no meio, telões acesos, arquibancada vermelha, táxis e chão molhado
  square: () => ({
    glow: "#ff8ac0", dust: "#ffd0e8",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#2a1f4a", -0.42 + (y / GROUND) * 0.75));
        mist(g, 0, 50, TILE, 92, "#a84a8a", 0, 0.5);
        for (let i = 0; i < 40; i++) box(g, noise(i + 9) * TILE, noise(i * 3 + 2) * 40, 1, 1, i % 3 ? "#8f86c9" : "#fff3cf");
        for (let i = 0; i < 12; i++) tower(g, i * 32, 29, 58 + noise(i * 5 + 1) * 58, i % 2 ? "#221a40" : "#2c2350", i % 3 ? "#ffd98a" : "#ff9ad0", i + 310, { cap: i % 4 === 1, on: 0.42 });
      }),
      layer(0.25, (g) => {
        // a torre da esquina, com a bola no mastro
        box(g, 166, 26, 44, GROUND - 26, "#3a3358"); box(g, 166, 26, 2, GROUND - 26, "#5e5488"); box(g, 160, 24, 56, 4, "#6a6098"); box(g, 172, 18, 32, 6, "#4c4474"); box(g, 187, 0, 2, 18, "#a8a0d0");
        disc(g, 188, 9, 6, 6, "#ffffff"); disc(g, 188, 9, 5, 5, "#ffe08a"); for (const [x, y] of [[185, 6], [190, 8], [187, 12]]) box(g, x, y, 2, 2, "#ffffff"); glow(g, 188, 9, 40, "#ffe9a8", 0.6);
        screen(g, 171, 32, 34, 26, "#d0313c", "#ffd98a", 0, "#ff5a5a"); screen(g, 171, 64, 34, 18, "#1d3f8a", "#7ad0ff", 2, "#4a8aff"); screen(g, 171, 88, 34, 24, "#e8a020", "#7a1522", 1, "#ffc04a");
        // prédios dos dois lados
        for (const [x, w, h, c, s] of [[18, 62, 108, "#2e2850", 1], [88, 66, 92, "#382c56", 2], [222, 66, 98, "#30284e", 3], [296, 70, 114, "#2a2448", 4]] as const) tower(g, x, w, h, c, "#ffd98a", s + 330, { on: 0.3 });
        screen(g, 24, 44, 22, 52, "#8a2fb8", "#ffd0ff", 2, "#c05aff"); screen(g, 52, 56, 24, 30, "#0f8a7a", "#0c2430", 3, "#3fe0c0"); screen(g, 94, 60, 54, 26, "#ff6a3a", "#fff3cf", 4, "#ff8a4a");
        screen(g, 228, 54, 26, 44, "#1f6ad0", "#ffffff", 0, "#5aa8ff"); screen(g, 260, 62, 22, 22, "#f0b41e", "#5a2c10", 1, "#ffd05a"); screen(g, 302, 40, 58, 28, "#d02a7a", "#ffe0f0", 2, "#ff5ab0"); screen(g, 308, 76, 44, 22, "#2a2448", "#8fffdc", 1, "#6fffdc");
        mist(g, 0, 112, TILE, 30, "#ff9ac8", 0, 0.45);
      }),
      layer(0.6, (g) => {
        // arquibancada vermelha
        for (let k = 0; k < 7; k++) { const w = 104 - k * 9; box(g, 138 + k * 4.5, GROUND - 6 - k * 6, w, 6, k % 2 ? "#a8202c" : "#c8303a"); box(g, 138 + k * 4.5, GROUND - 6 - k * 6, w, 1, "#ff8a7a"); }
        for (const [x, y, c] of [[152, 128, "#2a2030"], [170, 116, "#3a2a40"], [204, 122, "#241c30"], [186, 104, "#30263c"]] as const) { disc(g, x, y - 8, 3, 3, c); box(g, x - 3, y - 5, 7, 6, c); }
        // teatro com marquise
        bricks(g, 262, 50, 92, GROUND - 50, "#5a3048"); box(g, 258, 46, 100, 5, "#8a5070"); box(g, 256, 88, 104, 18, "#1c1428"); box(g, 256, 88, 104, 2, "#ffd98a"); box(g, 256, 104, 104, 2, "#ffd98a"); box(g, 262, 92, 92, 10, "#fff4d8"); for (let i = 0; i < 15; i++) if (i % 5 !== 4) box(g, 266 + i * 6, 95, 4, 4, "#7a1522");
        for (let i = 0; i < 26; i++) box(g, 257 + i * 4, 106, 2, 2, i % 2 ? "#ffe9a8" : "#ffb347"); box(g, 272, 110, 24, 32, "#ffd08a"); box(g, 283, 110, 2, 32, "#1c1428"); box(g, 318, 110, 24, 32, "#ffd08a"); box(g, 329, 110, 2, 32, "#1c1428"); glow(g, 308, 112, 56, "#ffd98a", 0.5);
        for (let k = 0; k < 4; k++) box(g, 270 + k * 21, 58, 12, 18, k % 2 ? "#ffc86a" : "#1c1428");
        // placa vertical de néon
        box(g, 246, 30, 14, 70, "#120c1c"); for (let k = 0; k < 6; k++) { box(g, 249, 34 + k * 11, 8, 2, "#5affe0"); box(g, k % 2 ? 249 : 255, 34 + k * 11, 2, 8, "#5affe0"); } glow(g, 253, 64, 46, "#3fe0d0", 0.55);
        // entrada do metrô
        box(g, 92, 112, 34, 30, "#0c1018"); for (let k = 0; k < 5; k++) box(g, 94 + k * 3, 122 + k * 4, 30 - k * 3, 2, "#4a5468"); for (let k = 0; k < 6; k++) box(g, 90 + k * 7, 118, 2, 24, "#1f6a4a"); box(g, 88, 116, 42, 3, "#2f8a60"); for (const x of [88, 128]) { box(g, x, 98, 2, 20, "#1f6a4a"); disc(g, x + 1, 95, 4, 4, "#8fffc0"); glow(g, x + 1, 95, 24, "#5affa0", 0.5); }
        taxi(g, 16); lamp(g, 80, 70, "#241c36", "#ffe0b0"); lamp(g, 372, 70, "#241c36", "#ffe0b0");
      }),
      layer(1, (g) => {
        floor(g, "#37324e", "#4e4868"); box(g, 0, GROUND, TILE, 4, "#6e6890"); box(g, 0, GROUND + 4, TILE, 1, "#1e1a30");
        for (let k = 0; k < 6; k++) for (let y = GROUND + 6; y < VIEW_H; y++) box(g, 26 + k * 16 - (y - GROUND) * 0.4, y, 8, 1, shade("#c0b8d4", -((y - GROUND) / 40) * 0.5));
        for (const [x, w, c] of [[188, 34, "#ff5a6a"], [306, 40, "#ffd98a"], [252, 16, "#5affe0"], [60, 24, "#c05aff"], [128, 22, "#5aa8ff"]] as const) pool(g, x, 160, w, 12, c, 0.72);
        for (let i = 0; i < 8; i++) box(g, noise(i * 5) * TILE, 150 + noise(i * 9) * 26, 5, 2, i % 2 ? "#e8e4d8" : "#c9a86e");
      }),
    ],
  }),

  // Central Park na noite do Maelstrom: o eclipse e o redemoinho no céu, o Portal Astral, o lago e as árvores secas
  park: () => ({
    glow: "#b87aff", dust: "#8fffdc",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#2c1452", -0.62 + (y / GROUND) * 0.85));
        mist(g, 0, 60, TILE, 82, "#1f8f7a", 0, 0.42);
        for (let i = 0; i < 60; i++) box(g, noise(i + 71) * TILE, noise(i * 3 + 5) * 96, 1, 1, i % 4 ? "#a890e8" : "#ffffff");
        // braços do redemoinho, em volta do eclipse
        for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 150; i++) { const r = 22 + i * 0.86, a = arm * (Math.PI / 2) + i * 0.034, x = 192 + Math.cos(a) * r * 1.25, y = 46 + Math.sin(a) * r * 0.46; if (y < GROUND && noise(i * 3 + arm) > i / 210) disc(g, x, y, 3.4 - i * 0.014, 1.8, i < 34 ? "#8fffdc" : i < 80 ? "#3fb8a0" : "#6a3fb0"); }
        glow(g, 192, 46, 96, "#8fffdc", 0.42); disc(g, 192, 46, 23, 23, "#ffffff"); disc(g, 192, 46, 21, 21, "#c8fff0"); disc(g, 192, 46, 19, 19, "#07040f"); disc(g, 190, 44, 14, 14, "#120a22");
        for (const [x0, y0, x1, y1] of [[58, 0, 70, 24], [70, 24, 62, 40], [62, 40, 76, 66], [322, 0, 310, 20], [310, 20, 322, 38], [322, 38, 312, 60]]) { stroke(g, x0, y0, x1, y1, 1, "#e8d8ff"); glow(g, (x0 + x1) / 2, (y0 + y1) / 2, 26, "#b87aff", 0.3); }
      }),
      layer(0.25, (g) => {
        for (let i = 0; i < 13; i++) tower(g, i * 30 - 4, 27, 40 + noise(i * 7 + 4) * 44, i % 2 ? "#191032" : "#21153f", i % 3 ? "#ffd98a" : "#8fffdc", i + 410, { cap: i % 3 === 0, on: 0.26, foot: 118 });
        // copas ao longe e o lago
        for (let i = 0; i < 26; i++) disc(g, i * 15, 112 + noise(i) * 5, 13, 11 + noise(i * 3) * 5, i % 2 ? "#12182c" : "#161f36");
        box(g, 0, 114, TILE, 28, "#14304a"); mist(g, 0, 114, TILE, 28, "#3fb8a0", 0.5, 0.08); disc(g, 192, 126, 30, 4, "#c8fff0"); disc(g, 192, 126, 20, 2, "#0c1424"); for (let i = 0; i < 26; i++) box(g, noise(i * 7 + 1) * TILE, 116 + noise(i * 3) * 24, 6 + noise(i) * 14, 1, i % 3 ? "#2a5a78" : "#8fffdc");
        // ponte em arco
        for (let i = 0; i <= 84; i++) { const y = 121 - Math.sin((i / 84) * Math.PI) * 17; box(g, 268 + i, y, 1, 5, "#8a7fa8"); box(g, 268 + i, y, 1, 1, "#c8bce0"); if (i % 5 === 0) box(g, 268 + i, y - 7, 1, 7, "#b0a4cc"); box(g, 268 + i, y - 8, 1, 1, "#d8ccf0"); }
      }),
      layer(0.6, (g) => {
        // o Portal Astral: arco de pedra com a fenda acesa dentro
        disc(g, 190, 84, 46, 50, "#5a5070", -1, 0); box(g, 144, 84, 92, 58, "#5a5070"); disc(g, 190, 84, 42, 46, "#746a90", -1, 0); box(g, 148, 84, 84, 58, "#746a90");
        for (let k = 0; k < 13; k++) { const a = Math.PI + (k / 12) * Math.PI; stroke(g, 190 + Math.cos(a) * 33, 84 + Math.sin(a) * 37, 190 + Math.cos(a) * 43, 84 + Math.sin(a) * 47, 1, "#3c3450"); }
        disc(g, 190, 84, 32, 36, "#0d0620", -1, 0); box(g, 158, 84, 64, 58, "#0d0620");
        for (const [r, c] of [[29, "#2f1a6a"], [24, "#5a2fb8"], [18, "#2f9a90"], [11, "#8fffdc"], [5, "#ffffff"]] as const) disc(g, 190, 94, r, r * 1.35, c);
        for (let i = 0; i < 40; i++) { const a = i * 0.55, r = 4 + i * 0.6; box(g, 190 + Math.cos(a) * r, 94 + Math.sin(a) * r * 1.3, 2, 1, i % 2 ? "#e8fff8" : "#b87aff"); }
        for (const x of [140, 224]) { box(g, x, 128, 16, 14, "#4a4260"); box(g, x, 128, 16, 2, "#9a90b8"); } for (const y of [70, 96, 118]) for (const x of [148, 224]) { box(g, x, y, 6, 8, "#2a2440"); box(g, x + 2, y + 1, 2, 6, "#8fffdc"); } disc(g, 190, 36, 7, 6, "#746a90"); disc(g, 190, 36, 4, 3, "#ffd98a"); disc(g, 190, 36, 1, 2, "#1c1030");
        glow(g, 190, 94, 88, "#6fffdc", 0.55);
        for (const [x, l, s] of [[34, 30, 3], [102, 26, 8], [286, 28, 13], [346, 32, 21]]) { tree(g, x, GROUND, l, Math.PI / 2 + (noise(s) - 0.5) * 0.3, 6, "#0e0a1c", s); box(g, x - 5, GROUND - 3, 11, 3, "#0e0a1c"); }
        for (const x of [68, 316]) lamp(g, x, 58, "#1c1630", "#b8ffe8");
        // banco e pedras soltas no ar
        box(g, 250, 130, 26, 2, "#6e4c34"); box(g, 250, 124, 26, 2, "#6e4c34"); box(g, 252, 132, 2, 10, "#1c1630"); box(g, 272, 132, 2, 10, "#1c1630");
        for (const [x, y, r] of [[128, 78, 5], [252, 66, 6], [118, 52, 3], [262, 96, 4], [240, 44, 3]]) { disc(g, x, y, r, r * 0.7, "#4a4260"); disc(g, x - 1, y - 1, r * 0.6, r * 0.3, "#8a80a8"); beam(g, x, y + r * 0.7, 2, 6, 12, "#8fffdc", 0.35); }
      }),
      layer(1, (g) => {
        floor(g, "#26304a", "#3a5a5c"); for (let i = 0; i < 90; i++) box(g, noise(i * 3) * TILE, GROUND + 1 + noise(i * 7) * 36, 1, 3, i % 3 ? "#2f5a58" : "#1a2438");
        // rachaduras acesas
        for (const [x, y] of [[40, 160], [152, 152], [256, 166], [338, 154]]) { let px = x, py = y; for (let k = 0; k < 7; k++) { const nx = px + 5 + noise(x + k) * 5, ny = py + (noise(x * 2 + k) - 0.5) * 7; stroke(g, px, py, nx, ny, 2, "#6fffdc"); px = nx; py = ny; } pool(g, x + 22, y, 32, 9, "#3fd0b0", 0.5); }
        pool(g, 190, 150, 50, 9, "#6fffdc", 0.7);
      }),
    ],
  }),
};

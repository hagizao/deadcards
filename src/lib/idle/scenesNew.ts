import type { SceneKey } from "./places";
import { GROUND, TILE, VIEW_H, box, bricks, disc, floor, glow, lamp, layer, mist, noise, stroke, tower, type Scene } from "./scenes";
import { park, wet } from "./scenePark";
import { shade } from "./sprites";

/** Os dois lugares que entraram com a jornada: Times Square e o Central Park na noite do Maelstrom. */
type G = CanvasRenderingContext2D;

/** Painel de propaganda: moldura, lâmpadas em volta e um desenho simples dentro. */
function screen(g: G, x: number, y: number, w: number, h: number, back: string, ink: string, art: number, light = back) {
  box(g, x - 2, y - 2, w + 4, h + 4, "#0c0d18"); box(g, x, y, w, h, back); box(g, x, y, w, 1, shade(back, 0.4));
  for (let i = 0; i < w; i += 4) { box(g, x + i, y - 2, 2, 1, "#c8ac80"); box(g, x + i, y + h + 1, 2, 1, "#c8ac80"); }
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
  glow(g, cx, cy, Math.max(w, h) * 1.1, light, 0.22);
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
    glow: "#e0a890", dust: "#f0d8d0",
    layers: [
      layer(0.12, (g) => {
        for (let y = 0; y < GROUND; y++) box(g, 0, y, TILE, 1, shade("#2a1f4a", -0.42 + (y / GROUND) * 0.75));
        mist(g, 0, 50, TILE, 92, "#6a4a78", 0, 0.45);
        for (let i = 0; i < 40; i++) box(g, noise(i + 9) * TILE, noise(i * 3 + 2) * 40, 1, 1, i % 3 ? "#8f86c9" : "#fff3cf");
        for (let i = 0; i < 12; i++) tower(g, i * 32, 29, 58 + noise(i * 5 + 1) * 58, i % 2 ? "#221a40" : "#2c2350", i % 3 ? "#c8a070" : "#9a7a90", i + 310, { cap: i % 4 === 1, on: 0.26 });
      }),
      layer(0.25, (g) => {
        // a torre da esquina, com a bola no mastro
        box(g, 166, 26, 44, GROUND - 26, "#3a3358"); box(g, 166, 26, 2, GROUND - 26, "#5e5488"); box(g, 160, 24, 56, 4, "#6a6098"); box(g, 172, 18, 32, 6, "#4c4474"); box(g, 187, 0, 2, 18, "#a8a0d0");
        disc(g, 188, 9, 6, 6, "#ffffff"); disc(g, 188, 9, 5, 5, "#ffe08a"); for (const [x, y] of [[185, 6], [190, 8], [187, 12]]) box(g, x, y, 2, 2, "#ffffff"); glow(g, 188, 9, 40, "#ffe9a8", 0.6);
        screen(g, 171, 32, 34, 26, "#9c3a42", "#ecc894", 0, "#c86a60"); screen(g, 171, 64, 34, 18, "#2b4470", "#9cbcd8", 2, "#5a80b0"); screen(g, 171, 88, 34, 24, "#b98a48", "#6a2a30", 1, "#d8a860");
        // prédios dos dois lados
        for (const [x, w, h, c, s] of [[18, 62, 108, "#2e2850", 1], [88, 66, 92, "#382c56", 2], [222, 66, 98, "#30284e", 3], [296, 70, 114, "#2a2448", 4]] as const) tower(g, x, w, h, c, "#ffd98a", s + 330, { on: 0.3 });
        screen(g, 24, 44, 22, 52, "#54407a", "#c4b0d8", 2, "#8068a8"); screen(g, 52, 56, 24, 30, "#356a74", "#16283a", 3, "#5a98a0"); screen(g, 94, 60, 54, 26, "#b8664c", "#f0dcbc", 4, "#c88460");
        screen(g, 228, 54, 26, 44, "#365c8c", "#d4e0ec", 0, "#6890b8"); screen(g, 260, 62, 22, 22, "#b98a48", "#5a3420", 1, "#d0a868"); screen(g, 302, 40, 58, 28, "#8a4460", "#e4c8d0", 2, "#b07088"); screen(g, 308, 76, 44, 22, "#2a2a48", "#8cc0c0", 1, "#6aa0a4");
        mist(g, 0, 112, TILE, 30, "#8a6488", 0, 0.3);
      }),
      layer(0.6, (g) => {
        // arquibancada vermelha
        for (let k = 0; k < 7; k++) { const w = 104 - k * 9; box(g, 138 + k * 4.5, GROUND - 6 - k * 6, w, 6, k % 2 ? "#7c2c38" : "#8e3640"); box(g, 138 + k * 4.5, GROUND - 6 - k * 6, w, 1, "#b87068"); }
        for (const [x, y, c] of [[152, 128, "#2a2030"], [170, 116, "#3a2a40"], [204, 122, "#241c30"], [186, 104, "#30263c"]] as const) { disc(g, x, y - 8, 3, 3, c); box(g, x - 3, y - 5, 7, 6, c); }
        // teatro com marquise
        bricks(g, 262, 50, 92, GROUND - 50, "#5a3048"); box(g, 258, 46, 100, 5, "#8a5070"); box(g, 256, 88, 104, 18, "#1c1428"); box(g, 256, 88, 104, 2, "#ffd98a"); box(g, 256, 104, 104, 2, "#ffd98a"); box(g, 262, 92, 92, 10, "#e8d8b8"); for (let i = 0; i < 15; i++) if (i % 5 !== 4) box(g, 266 + i * 6, 95, 4, 4, "#7a1522");
        for (let i = 0; i < 26; i++) box(g, 257 + i * 4, 106, 2, 2, i % 2 ? "#d8bc88" : "#a87a4c"); box(g, 272, 110, 24, 32, "#d8a870"); box(g, 283, 110, 2, 32, "#1c1428"); box(g, 318, 110, 24, 32, "#d8a870"); box(g, 329, 110, 2, 32, "#1c1428"); glow(g, 308, 112, 56, "#e0b078", 0.42);
        for (let k = 0; k < 4; k++) box(g, 270 + k * 21, 58, 12, 18, k % 2 ? "#ffc86a" : "#1c1428");
        // placa vertical de néon
        box(g, 246, 30, 14, 70, "#120c1c"); for (let k = 0; k < 6; k++) { box(g, 249, 34 + k * 11, 8, 2, "#7cbcb8"); box(g, k % 2 ? 249 : 255, 34 + k * 11, 2, 8, "#7cbcb8"); } glow(g, 253, 64, 46, "#5aa0a4", 0.4);
        // entrada do metrô
        box(g, 92, 112, 34, 30, "#0c1018"); for (let k = 0; k < 5; k++) box(g, 94 + k * 3, 122 + k * 4, 30 - k * 3, 2, "#4a5468"); for (let k = 0; k < 6; k++) box(g, 90 + k * 7, 118, 2, 24, "#1f6a4a"); box(g, 88, 116, 42, 3, "#2f8a60"); for (const x of [88, 128]) { box(g, x, 98, 2, 20, "#1f6a4a"); disc(g, x + 1, 95, 4, 4, "#a8dcb8"); glow(g, x + 1, 95, 24, "#78b890", 0.4); }
        taxi(g, 16); lamp(g, 80, 70, "#241c36", "#ffe0b0"); lamp(g, 372, 70, "#241c36", "#ffe0b0");
      }),
      layer(1, (g) => {
        floor(g, "#37324e", "#4e4868"); box(g, 0, GROUND, TILE, 4, "#6e6890"); box(g, 0, GROUND + 4, TILE, 1, "#1e1a30");
        for (let k = 0; k < 6; k++) for (let y = GROUND + 6; y < VIEW_H; y++) box(g, 26 + k * 16 - (y - GROUND) * 0.4, y, 8, 1, shade("#918ba8", -((y - GROUND) / 40) * 0.5));
        for (const [x, w, c, a] of [[308, 62, "#e0b078", 0.42], [188, 70, "#a8504c", 0.4], [121, 34, "#b8704c", 0.26], [35, 24, "#7a68a0", 0.26], [241, 26, "#5a80b0", 0.3]] as const) wet(g, x, w, c, a);
        for (let i = 0; i < 8; i++) box(g, noise(i * 5) * TILE, 150 + noise(i * 9) * 26, 5, 2, i % 2 ? "#e8e4d8" : "#c9a86e");
      }),
    ],
  }),

  // em outro arquivo: a função adia a leitura, porque um importa o outro
  park: () => park(),
};

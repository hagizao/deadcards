import { glow } from "./render";
import { GROUND, TILE, VIEW_H, beam, box, bricks, disc, floor, lamp, layer, mist, noise, pool, stroke, taper, tower, type Layer } from "./scenes";
import { tree } from "./scenesNew";
import { shade } from "./sprites";

/** Fundos que só existem no perfil. Cada um tem as camadas paradas e, em `live`, o que se mexe, nas medidas da camada do meio. */
type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
export type Back = { layers: Layer[]; /** Coisas presas ao cenário, desenhadas uma vez por repetição dele. */ live?: (g: G, t: number) => void; /** O que cai ou voa por cima de tudo, na largura da tela. */ over?: (g: G, w: number, t: number) => void };
export type SceneBg = "diner" | "blossom" | "beacon" | "library" | "fair" | "deep";

const sky = (g: G, stops: string[], h = GROUND) => { const n = stops.length - 1; for (let i = 0; i < n; i++) { const y = Math.round((h * i) / n), tall = Math.ceil(h / n); box(g, 0, y, TILE, tall + 1, stops[i]); mist(g, 0, y, TILE, tall, stops[i + 1], 0, 1); } };
const stars = (g: G, n: number, seed: number, c = "#b8c0e0", low = 80) => { for (let i = 0; i < n; i++) box(g, noise(i + seed) * TILE, noise(i * 3 + seed) * low, 1, 1, i % 5 ? c : "#ffffff"); };
/** Linhas claras que tremem na água ou no chão molhado, embaixo de uma luz. */
const shimmer = (g: G, x: number, y: number, w: number, h: number, c: string, t: number, seed: number) => { for (let j = 0; j < h; j += 2) { const k = 1 - j / h, a = Math.sin(t * 2.2 + j * 1.3 + seed) * 2; g.globalAlpha = 0.5 * k; box(g, x - (w * (0.5 + noise(j + seed) * 0.5)) / 2 + a, y + j, w * (0.5 + noise(j + seed) * 0.5), 1, c); } g.globalAlpha = 1; };
const drops = (c: string, many: number, lean: number) => (g: G, w: number, t: number) => { for (let i = 0; i < many; i++) { const y = (noise(i * 3) * VIEW_H + t * (150 + noise(i) * 80)) % VIEW_H, x = (((noise(i * 7) * (w + 60) - y * lean) % (w + 60)) + w + 60) % (w + 60); g.globalAlpha = 0.18 + noise(i * 5) * 0.3; for (let j = 0; j < 5; j++) box(g, x - j * lean, y + j, 1, 1, c); } g.globalAlpha = 1; };
/** Letras de três por cinco. */
const FONT: Record<string, number[]> = { D: [6, 5, 5, 5, 6], I: [7, 2, 2, 2, 7], N: [5, 7, 7, 7, 5], E: [7, 4, 6, 4, 7], R: [6, 5, 6, 5, 5] };
const word = (g: G, s: string, x: number, y: number, z: number, c: string) => [...s].forEach((l, i) => FONT[l].forEach((bits, r) => { for (let b = 0; b < 3; b++) if (bits & (4 >> b)) box(g, x + i * 4 * z + b * z, y + r * z, z, z, c); }));

// ---------- a roda-gigante e o farol giram: as medidas valem para o desenho parado e para o vivo ----------
const WHEEL = { x: 236, y: 66, r: 50 }, LIGHT = { x: 250, y: 45 };

export const SCENE_BGS: Record<SceneBg, () => Back> = {
  // lanchonete aberta de madrugada, com a rua molhada
  diner: () => ({
    layers: [
      layer(0.12, (g) => { sky(g, ["#0b1020", "#141a30", "#2a2a44", "#4a3a50"]); stars(g, 26, 14, "#8a94b8", 50); }),
      layer(0.3, (g) => { for (let i = 0; i < 13; i++) tower(g, i * 30 - 3, 28, 42 + noise(i * 5 + 4) * 52, i % 2 ? "#171b30" : "#1c2038", "#d8b078", i + 410, { cap: i % 4 === 2, on: 0.26 }); mist(g, 0, 92, TILE, 50, "#4a4460", 0, 0.5); }),
      layer(0.6, (g) => {
        bricks(g, 0, 60, 70, GROUND - 60, "#33262e"); box(g, 0, 56, 74, 5, "#4a3840"); for (const [x, y, on] of [[10, 72, 1], [40, 72, 0], [10, 100, 0], [40, 100, 1]] as const) { box(g, x, y, 16, 20, "#1a141c"); box(g, x + 2, y + 2, 12, 16, on ? "#c89a5a" : "#20202e"); box(g, x + 7, y + 2, 1, 16, "#1a141c"); }
        bricks(g, 316, 48, 68, GROUND - 48, "#2e2634"); box(g, 312, 44, 72, 5, "#44384a"); for (const [x, y, on] of [[328, 60, 0], [356, 60, 1], [328, 88, 1], [356, 88, 0]] as const) { box(g, x, y, 16, 20, "#16121c"); box(g, x + 2, y + 2, 12, 16, on ? "#b88a5c" : "#1e2030"); box(g, x + 7, y + 2, 1, 16, "#16121c"); }
        for (let i = 0; i < 5; i++) box(g, 326, 80 + i * 14, 50, 1, "#17141e");
        // o vagão cromado
        box(g, 96, 88, 190, 54, "#20242e"); for (let i = 0; i < 4; i++) box(g, 97, 122 + i * 5, 188, 3, i % 2 ? "#8a94a8" : "#5e687c"); box(g, 92, 82, 198, 7, "#7a8498"); box(g, 92, 82, 198, 1, "#c0cad8"); box(g, 92, 89, 198, 2, "#8a3a44"); box(g, 100, 78, 182, 4, "#4a5264");
        for (let i = 0; i < 7; i++) { const x = 102 + i * 26; if (i === 3) continue; box(g, x, 94, 23, 25, "#141820"); box(g, x + 1, 95, 21, 23, "#e0b070"); box(g, x + 1, 95, 21, 6, "#f0cc90"); box(g, x + 1, 112, 21, 6, "#a87044"); box(g, x + 11, 95, 1, 23, "#5a4434"); }
        // porta e gente no balcão
        box(g, 180, 93, 22, 49, "#141820"); box(g, 182, 95, 18, 44, "#d8a464"); box(g, 184, 97, 14, 26, "#f0cc90"); box(g, 196, 118, 1, 6, "#3a3440");
        for (const [x, c] of [[114, "#3a2a34"], [141, "#2a2c3c"], [216, "#40302a"], [244, "#2c2836"]] as const) { disc(g, x, 104, 3, 3, c); box(g, x - 4, 107, 9, 11, c); } box(g, 111, 100, 7, 1, "#2a1e26"); box(g, 112, 98, 5, 2, "#2a1e26");
        // letreiro no alto
        for (const x of [160, 224]) box(g, x, 62, 2, 17, "#2a2e3a"); box(g, 148, 42, 90, 24, "#12141c"); box(g, 148, 42, 90, 1, "#4a5264");
        // carro parado
        box(g, 20, 124, 58, 11, "#1e3440"); box(g, 32, 114, 32, 11, "#1e3440"); box(g, 35, 116, 12, 8, "#5a7480"); box(g, 50, 116, 11, 8, "#5a7480"); box(g, 20, 124, 58, 1, "#4a707c"); box(g, 32, 114, 32, 1, "#4a707c"); for (const x of [32, 66]) { disc(g, x, 136, 6, 6, "#0c0e14"); disc(g, x, 136, 2, 2, "#6a7480"); } box(g, 77, 127, 3, 3, "#d8604a");
        lamp(g, 300, 62, "#1a1e2a", "#e8c080");
      }),
      layer(1, (g) => { floor(g, "#1c1e2a", "#262a38", 60); box(g, 0, GROUND, TILE, 4, "#3a3e4e"); for (let i = 0; i < 14; i++) disc(g, noise(i * 3) * TILE, GROUND + 12 + noise(i) * 24, 16 + noise(i * 5) * 18, 2, "#2a3044"); }),
    ],
    live: (g, t) => { const on = noise(Math.floor(t * 9)) > 0.06 || Math.sin(t * 0.5) < 0.4; word(g, "DINER", 164, 46, 3, on ? "#e87a70" : "#5a3038"); if (on) { glow(g, 193, 54, 58, "#e0605a", 0.26); shimmer(g, 193, GROUND + 6, 54, 28, "#d8605a", t, 1); } for (const x of [128, 254]) { glow(g, x, 108, 46, "#e8b070", 0.16); shimmer(g, x, GROUND + 5, 40, 22, "#d8a468", t, x); } glow(g, 300, 82, 34, "#e8c080", 0.3); shimmer(g, 300, GROUND + 5, 12, 26, "#e8c080", t, 7); for (let i = 0; i < 9; i++) { const k = (noise(i) + t * 0.16) % 1; g.globalAlpha = (1 - k) * 0.22; disc(g, 270 + Math.sin(t + i) * 3 + k * 9, 76 - k * 30, 3 + k * 6, 2 + k * 4, "#a8a8b8"); } g.globalAlpha = 1; },
    over: drops("#a8bcd8", 70, 0.22),
  }),
  // cerejeiras no fim da tarde, com ponte de pedra
  blossom: () => ({
    layers: [
      layer(0.12, (g) => { sky(g, ["#2a2850", "#5a4474", "#9a6484", "#d09a92"]); stars(g, 24, 61, "#c8b8d8", 40); disc(g, 232, 50, 17, 17, "#f0dcc0"); for (let i = 0; i < 8; i++) { const x = noise(i * 9 + 1) * TILE, y = 46 + noise(i * 2) * 42; disc(g, x, y, 28 + noise(i) * 20, 3, "#7e5480"); disc(g, x + 10, y - 2, 16, 2, "#b07c90"); } }),
      layer(0.28, (g) => { for (let i = 0; i < 13; i++) tower(g, i * 30 - 4, 26, 30 + noise(i * 9 + 5) * 44, i % 2 ? "#4c3e68" : "#54446e", "#e8c090", i + 510, { cap: i % 3 === 0, on: 0.28, foot: 116 }); mist(g, 0, 74, TILE, 44, "#b07c90", 0, 0.62); for (let i = 0; i < 30; i++) { const c = i % 3 ? "#7a5478" : "#8e6084"; disc(g, i * 13, 114 + noise(i) * 4, 12, 9 + noise(i * 3) * 5, c); disc(g, i * 13 - 2, 109 + noise(i) * 4, 7, 3, "#a87694"); } }),
      layer(0.6, (g) => {
        box(g, 0, 118, TILE, 24, "#4a4a62"); for (let i = 0; i < 40; i++) box(g, noise(i * 3) * TILE, 119 + noise(i * 7) * 22, 6 + noise(i) * 16, 1, i % 3 ? "#5e5874" : "#a07c90");
        // a ponte e o vão dela na água
        for (let i = 0; i <= 124; i++) { const k = i / 124, y = 112 - Math.sin(k * Math.PI) * 20, arch = Math.abs(k - 0.5) < 0.31 ? Math.sqrt(1 - ((k - 0.5) / 0.31) ** 2) * 24 : 0; box(g, 150 + i, y, 1, 142 - y - arch, "#5a5264"); box(g, 150 + i, y - 7, 1, 7, i % 6 < 4 ? "#6e6476" : "#4a4256"); box(g, 150 + i, y - 8, 1, 2, "#8c8090"); if (arch) box(g, 150 + i, 142 - arch, 1, 2, "#8c8090"); if (i % 9 === 0) box(g, 150 + i, y + 3, 1, 5, "#4a4256"); }
        for (const [x, l, s, lean] of [[52, 34, 4, 0.12], [316, 37, 9, -0.1], [122, 26, 13, 0]] as const) {
          tree(g, x, GROUND, l, Math.PI / 2 + lean, 7, "#3a2836", s);
          for (let i = 0; i < 44; i++) { const a = noise(i * 3 + s) * TAU, r = Math.sqrt(noise(i * 7 + s)) * l * 1.35, px = x + Math.cos(a) * r * 1.25, py = GROUND - l * 1.95 + Math.sin(a) * r * 0.62; disc(g, px, py, 5 + noise(i) * 5, 4 + noise(i * 5) * 3, py > GROUND - l * 1.75 ? "#a8647e" : i % 3 ? "#c8849a" : "#d8a0ae"); }
          for (let i = 0; i < 60; i++) { const a = noise(i * 5 + s) * TAU, r = Math.sqrt(noise(i * 11 + s)) * l * 1.35; box(g, x + Math.cos(a) * r * 1.25, GROUND - l * 2.05 + Math.sin(a) * r * 0.6, 2, 1, "#ecc4c8"); }
        }
        for (const x of [90, 286, 366]) { box(g, x, GROUND - 20, 8, 20, "#6a6272"); box(g, x - 3, GROUND - 23, 14, 3, "#8c8090"); box(g, x, GROUND - 31, 8, 8, "#e8c898"); box(g, x + 3, GROUND - 31, 1, 8, "#5a5264"); taper(g, x + 4, GROUND - 36, 4, 16, 5, "#5a5264"); }
      }),
      layer(1, (g) => { floor(g, "#4a4452", "#5a5060", 60); box(g, 0, GROUND, TILE, 4, "#6e6070"); for (let i = 0; i < 150; i++) box(g, noise(i * 3) * TILE, GROUND + 1 + noise(i * 7) * 36, 2, 1, i % 3 ? "#b87c90" : "#d8a8b0"); }),
    ],
    live: (g, t) => { for (const x of [94, 290, 370]) glow(g, x, GROUND - 27, 26, "#f0c890", 0.34 + Math.sin(t * 1.7 + x) * 0.05); for (const x of [178, 212, 244]) shimmer(g, x, 130, 18, 11, "#e8c0b8", t, x); },
    over: (g, w, t) => { for (let i = 0; i < 46; i++) { const y = (noise(i * 3) * VIEW_H + t * (7 + noise(i) * 9)) % VIEW_H, x = (noise(i * 7) * (w + 40) + t * (5 + noise(i * 5) * 5) + Math.sin(t * 1.2 + i) * 6) % (w + 40) - 20, flat = Math.sin(t * 2.4 + i) > 0; box(g, x, y, flat ? 3 : 2, flat ? 1 : 2, i % 3 ? "#d8a0ae" : "#f0d0d0"); } },
  }),
  // farol no meio da tempestade
  beacon: () => ({
    layers: [
      layer(0.12, (g) => { sky(g, ["#0c1420", "#18242f", "#2c3c46", "#48585c"], 112); for (let i = 0; i < 26; i++) { const x = noise(i * 9 + 1) * TILE, y = 6 + noise(i * 2) * 60; disc(g, x, y, 34 + noise(i) * 30, 5 + noise(i * 4) * 7, i % 3 ? "#1a2630" : "#22303a"); disc(g, x + 12, y - 4, 20, 3, "#2e3e48"); } }),
      layer(0.3, (g) => { box(g, 0, 104, TILE, 40, "#1c2e38"); mist(g, 0, 98, TILE, 10, "#48585c", 0, 0.6); for (let i = 0; i < 60; i++) box(g, noise(i * 3) * TILE, 105 + noise(i * 7) * 34, 5 + noise(i) * 15, 1, i % 3 ? "#2a404a" : "#4a646a"); /* cargueiro ao longe */ box(g, 60, 99, 48, 6, "#141c24"); box(g, 66, 105, 38, 2, "#141c24"); box(g, 92, 90, 11, 9, "#1c2630"); box(g, 95, 84, 4, 7, "#1c2630"); for (const x of [70, 78, 86]) box(g, x, 95, 5, 4, "#1c2630"); box(g, 94, 93, 2, 2, "#d8b070"); box(g, 99, 93, 2, 2, "#d8b070"); }),
      layer(0.6, (g) => {
        // a pedra
        for (let i = 0; i < 40; i++) { const k = i / 40; disc(g, 200 + i * 3 + noise(i) * 6, 146 - Math.sin(k * Math.PI) * 22, 15 + noise(i * 3) * 8, 17, i % 3 ? "#363c46" : "#424954"); } for (let i = 0; i < 26; i++) box(g, 200 + noise(i * 5) * 116, 124 + noise(i * 9) * 16, 5 + noise(i) * 7, 1, "#5e6874");
        // casa e torre
        box(g, 276, 106, 34, 20, "#545a60"); taper(g, 293, 96, 14, 42, 11, "#5a3034"); box(g, 283, 112, 6, 7, "#e0b070"); box(g, 297, 112, 6, 7, "#e0b070"); box(g, 301, 90, 5, 10, "#4a3036");
        for (let y = 0; y < 70; y++) { const w = 13 + y * 0.12, c = Math.floor(y / 14) % 2 ? "#7a3a3c" : "#b4b0a4"; box(g, LIGHT.x - w / 2, 56 + y, w, 1, c); box(g, LIGHT.x - w / 2, 56 + y, 2, 1, shade(c, 0.2)); box(g, LIGHT.x + w / 2 - 4, 56 + y, 4, 1, shade(c, -0.35)); }
        for (const y of [72, 94]) box(g, LIGHT.x - 2, y, 3, 6, "#1c2028"); box(g, LIGHT.x - 3, 116, 7, 10, "#1c2028");
        box(g, LIGHT.x - 11, 53, 22, 3, "#2a3038"); for (let i = 0; i < 6; i++) box(g, LIGHT.x - 11 + i * 4, 48, 1, 5, "#4a525c"); box(g, LIGHT.x - 11, 48, 22, 1, "#4a525c"); box(g, LIGHT.x - 6, 38, 12, 15, "#2a3038"); box(g, LIGHT.x - 5, 40, 10, 11, "#f0dca0"); taper(g, LIGHT.x, 31, 2, 16, 8, "#7a3a3c"); box(g, LIGHT.x - 1, 27, 2, 5, "#4a525c");
      }),
      layer(1, (g) => { for (let y = GROUND - 2; y < VIEW_H; y++) box(g, 0, y, TILE, 1, shade("#1e343e", -((y - GROUND) / 40) * 0.5)); for (let i = 0; i < 70; i++) box(g, noise(i * 3) * TILE, GROUND + noise(i * 7) * 36, 6 + noise(i) * 18, 1, i % 4 ? "#2c4650" : "#5a767a"); }),
    ],
    live: (g, t) => {
      // o facho dá a volta: para o lado ele alonga, de frente ele encolhe e clareia
      const a = t * 0.55; for (const d of [0, Math.PI]) { const x = Math.cos(a + d), near = Math.sin(a + d), len = 190 * Math.abs(x); g.fillStyle = "#f0e4b8"; for (let i = 6; i < len; i += 2) { const k = i / 190, tall = 2 + i * 0.16; g.globalAlpha = 0.2 * (1 - k) * (near > 0 ? 1 : 0.55); g.fillRect(Math.round(LIGHT.x + Math.sign(x) * i), Math.round(LIGHT.y - tall / 2 + i * 0.02), 2, Math.round(tall)); } if (near > 0.9) glow(g, LIGHT.x, LIGHT.y, 60, "#f0e4b8", (near - 0.9) * 5); }
      g.globalAlpha = 1; glow(g, LIGHT.x, LIGHT.y, 26, "#f0dca0", 0.5); glow(g, 293, 116, 24, "#e0b070", 0.24);
      // ondas batendo na pedra
      for (let k = 0; k < 3; k++) for (let x = 0; x < TILE; x += 2) { const q = Math.sin(x * 0.0491 * (k + 1) + t * (0.9 + k * 0.3) + k * 2) * 3 + Math.sin(x * 0.0982 - t * 1.4) * 1.5, y = 134 + k * 8 + q; box(g, x, y, 2, 11, ["#22363f", "#1e323b", "#192b34"][k]); if (q < -1.6) box(g, x, y, 2, 1, "#8ea6a6"); }
      for (let i = 0; i < 26; i++) { const k = (t * 0.45 + noise(i) * 0.25) % 1, side = i % 2 ? 1 : -1; g.globalAlpha = Math.max(0, 1 - k * 1.5); box(g, 258 + side * (56 + noise(i * 3) * 16 + k * 9), 138 - Math.sin(k * Math.PI) * (10 + noise(i * 5) * 20), 2, 2, "#c4d4d0"); } g.globalAlpha = 1;
    },
    over: drops("#9ab0b8", 90, 0.5),
  }),
  // biblioteca de ocultismo, com livros que se soltam da estante
  library: () => ({
    layers: [
      layer(0.2, (g) => {
        box(g, 0, 0, TILE, VIEW_H, "#1c1418"); for (let x = 0; x < TILE; x += 96) { box(g, x, 0, 96, GROUND, "#241a1e"); box(g, x, 0, 8, GROUND, "#38261f"); box(g, x, 0, 1, GROUND, "#5a3e2c"); box(g, x + 7, 0, 1, GROUND, "#150e12"); }
        const spines = ["#5a2c2c", "#2e4038", "#3a3450", "#6a4c2c", "#28384a", "#4a2a40", "#54502e"];
        for (let x = 0; x < TILE; x += 96) for (let r = 0; r < 7; r++) { const y = 4 + r * 20; box(g, x + 8, y + 17, 88, 3, "#3e2a20"); box(g, x + 8, y + 17, 88, 1, "#64462e"); for (let p = x + 10, i = 0; p < x + 92; i++) { const s = noise(p * 3 + r * 17), w = 3 + Math.floor(s * 4), h = 10 + Math.floor(noise(p + r) * 6); if (s > 0.08) { const c = spines[Math.floor(noise(p * 7 + r) * spines.length)]; box(g, p, y + 17 - h, w, h, c); box(g, p, y + 17 - h, 1, h, shade(c, 0.22)); if (s > 0.4) box(g, p + 1, y + 20 - h, Math.max(1, w - 2), 1, "#a8854c"); } p += w + (s > 0.9 ? 5 : 0); } }
        mist(g, 0, 0, TILE, 60, "#120c10", 0.75, 0);
      }),
      layer(0.6, (g) => {
        // janela em arco com a lua
        for (let y = -34; y <= 74; y++) { const half = y < 0 ? Math.sqrt(1 - (y / 34) ** 2) * 34 : 34; box(g, 210 - half - 4, 42 + y, half * 2 + 8, 1, "#4a3428"); box(g, 210 - half, 42 + y, half * 2, 1, shade("#26345a", Math.max(-0.4, -y / 180))); } stars(g, 0, 0); for (let i = 0; i < 16; i++) box(g, 182 + noise(i) * 56, 20 + noise(i * 3) * 60, 1, 1, "#a8b4d8"); disc(g, 221, 40, 12, 12, "#d8dcc8"); disc(g, 217, 37, 3, 2, "#b8bcac"); for (let i = 0; i < 5; i++) tower(g, 178 + i * 13, 12, 14 + noise(i * 3) * 18, "#141a30", "#c89a5a", i + 90, { on: 0.3, foot: 116 });
        for (const x of [198, 221]) box(g, x, 10, 2, 107, "#4a3428"); for (const y of [42, 78]) box(g, 176, y, 68, 2, "#4a3428"); box(g, 170, 116, 80, 4, "#5e4230");
        // escada de correr
        for (const x of [106, 124]) box(g, x, 6, 2, GROUND - 6, "#6e4e30"); for (let y = 14; y < GROUND; y += 11) box(g, 108, y, 16, 2, "#58402a"); box(g, 0, 6, 170, 2, "#8a6a3a"); box(g, 250, 6, 134, 2, "#8a6a3a");
        // mesa com globo, crânio, velas e livro aberto
        box(g, 272, 118, 84, 5, "#6a4630"); box(g, 272, 118, 84, 1, "#94683f"); for (const x of [276, 346]) box(g, x, 123, 6, 19, "#4a3022"); box(g, 282, 123, 64, 8, "#3e281e"); disc(g, 288, 106, 8, 8, "#3a5a5c"); disc(g, 286, 104, 3, 3, "#7a8a54"); box(g, 287, 114, 3, 4, "#a8854c"); box(g, 312, 114, 20, 3, "#d8caa4"); box(g, 321, 113, 2, 4, "#8a7a5c"); disc(g, 344, 112, 5, 5, "#cabe9c"); box(g, 341, 115, 6, 3, "#cabe9c"); box(g, 341, 111, 2, 2, "#1c1418"); box(g, 345, 111, 2, 2, "#1c1418"); for (const x of [302, 336]) { box(g, x, 108, 3, 10, "#d8caa4"); box(g, x - 2, 117, 7, 1, "#a8854c"); }
        // poltrona e pilhas de livros
        disc(g, 52, 112, 18, 20, "#5a2a2e"); box(g, 34, 112, 36, 24, "#5a2a2e"); box(g, 38, 122, 28, 7, "#7a3c3c"); box(g, 32, 118, 6, 20, "#6a3234"); box(g, 66, 118, 6, 20, "#6a3234"); for (const x of [35, 66]) box(g, x, 138, 3, 4, "#2a1a16"); for (let i = 0; i < 7; i++) box(g, 86 + noise(i) * 3, GROUND - 4 - i * 4, 15, 4, ["#2e4038", "#5a2c2c", "#6a4c2c", "#3a3450"][i % 4]);
      }),
      layer(1, (g) => { floor(g, "#2e201c", "#3e2a22", 40); for (let x = 0; x < TILE; x += 24) box(g, x, GROUND, 1, 38, "#1e1412"); for (let y = 0; y < 26; y++) { box(g, 60 - y, GROUND + 5 + y, 200 + y * 2, 1, "#4a2228"); } for (let y = 2; y < 24; y += 21) box(g, 62 - y, GROUND + 5 + y, 196 + y * 2, 1, "#a8854c"); }),
    ],
    live: (g, t) => {
      beam(g, 196, 44, 50, 118, 104, "#8a98c0", 0.07); pool(g, 176, 156, 64, 9, "#6a78a4", 0.24);
      for (const [x, y] of [[303, 104], [337, 104]] as const) { const k = Math.sin(t * 8 + x) * 0.6; box(g, x + k, y, 1, 3, "#f0c070"); box(g, x, y + 1, 2, 3, "#f8e4b0"); glow(g, x, y, 32, "#e0a050", 0.32 + Math.sin(t * 5 + x) * 0.05); }
      // livros soltos no ar, abrindo e fechando
      for (let i = 0; i < 6; i++) { const x = 34 + i * 62 + Math.sin(t * 0.4 + i * 2) * 9, y = 54 + (i % 3) * 19 + Math.sin(t * 0.9 + i * 1.7) * 5, open = 3 + Math.abs(Math.sin(t * 1.6 + i)) * 4, c = ["#7a3c3c", "#3e5a4e", "#8a6438"][i % 3]; for (let j = 0; j < 6; j++) { const w = open - Math.abs(j - 3) * 0.2; box(g, x - w, y + j - (6 - j) * 0.2, w, 1, j === 5 ? c : "#d8caa4"); box(g, x + 1, y + j - (6 - j) * 0.2, w, 1, j === 5 ? c : "#c4b48c"); } box(g, x, y, 1, 7, c); glow(g, x, y + 3, 15, "#b8a0e0", 0.16); }
    },
    over: (g, w, t) => { for (let i = 0; i < 34; i++) { const y = (noise(i * 3) * VIEW_H - t * (2 + noise(i) * 3) + 9999 * VIEW_H) % VIEW_H; g.globalAlpha = 0.2 + Math.sin(t * 1.4 + i * 2) * 0.18; box(g, noise(i * 7) * w + Math.sin(t * 0.5 + i) * 5, y, 1, 1, "#e8d0a0"); } g.globalAlpha = 1; },
  }),
  // parque de diversões à beira-mar, com a roda girando
  fair: () => ({
    layers: [
      layer(0.12, (g) => { sky(g, ["#141632", "#282650", "#4e3a68", "#8a5a72"]); stars(g, 50, 22, "#a8a8d0", 70); }),
      layer(0.3, (g) => {
        // montanha-russa de madeira
        for (let x = 0; x < TILE; x++) { const y = 84 + Math.sin((x / TILE) * TAU * 2) * 20 + Math.sin((x / TILE) * TAU * 3 + 1) * 11; box(g, x, y, 1, 2, "#6a5272"); if (x % 8 === 0) box(g, x, y, 1, GROUND - y, "#3a305a"); if (x % 8 === 4) for (let j = y + 8; j < GROUND; j += 14) stroke(g, x - 4, j, x + 4, j + 12, 1, "#332a50"); } mist(g, 0, 100, TILE, 42, "#5e4470", 0, 0.5);
      }),
      layer(0.6, (g) => {
        // pés da roda
        for (const d of [-1, 1]) { stroke(g, WHEEL.x, WHEEL.y, WHEEL.x + d * 28, GROUND, 4, "#2a2444"); stroke(g, WHEEL.x, WHEEL.y, WHEEL.x + d * 28 - 1, GROUND, 1, "#6a6090"); } box(g, WHEEL.x - 18, 108, 36, 2, "#2a2444");
        // tendas listradas
        for (const [x, w, a] of [[46, 68, "#8a3c48"], [132, 54, "#3e6a70"], [340, 64, "#8a6a3c"]] as const) { const top = GROUND - 44; for (let y = 0; y < 20; y++) { const half = (y / 20) * (w / 2 + 5); for (let i = -half; i < half; i++) box(g, x + i, top + y, 1, 1, Math.floor(((i + half) / (half * 2)) * 8) % 2 ? a : "#c8bca4"); } for (let i = 0; i < w; i++) { const k = Math.floor((i / w) * 8) % 2; box(g, x - w / 2 + i, top + 20, 1, 24, shade(k ? a : "#c8bca4", -0.26)); } for (let i = 0; i < 9; i++) disc(g, x - w / 2 - 4 + i * ((w + 8) / 8), top + 20, 4, 3, i % 2 ? a : "#c8bca4", 0, 1); box(g, x, top - 9, 1, 10, "#a8a0b8"); box(g, x + 1, top - 9, 7, 4, a); box(g, x - 7, GROUND - 19, 14, 19, "#17142a"); }
        // barraca de tiro
        box(g, 172, 116, 26, 26, "#4a3a5a"); box(g, 170, 110, 30, 7, "#a85048"); box(g, 174, 119, 22, 10, "#e0b070"); for (let i = 0; i < 3; i++) disc(g, 179 + i * 6, 125, 2, 2, "#5a3a5a");
      }),
      layer(1, (g) => { box(g, 0, GROUND, TILE, 38, "#3a2e3e"); for (let y = 0; y < 38; y += 7) box(g, 0, GROUND + y, TILE, 1, "#241c2c"); for (let i = 0; i < 40; i++) box(g, noise(i * 3) * TILE, GROUND + Math.floor(noise(i) * 5) * 7, 1, 7, "#241c2c"); box(g, 0, GROUND, TILE, 1, "#5e4a5c"); }),
    ],
    live: (g, t) => {
      const { x, y, r } = WHEEL, turn = t * 0.12;
      for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU; box(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, "#6a6090"); if (i % 2) box(g, x + Math.cos(a) * (r - 6), y + Math.sin(a) * (r - 6), 1, 1, "#544a78"); }
      for (let i = 0; i < 12; i++) { const a = turn + (i / 12) * TAU, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r, c = ["#e08a70", "#e0c080", "#7ab8b0"][i % 3]; stroke(g, x, y, ex, ey, 1, "#544a78"); for (let k = 1; k < 6; k++) if ((k + Math.floor(t * 3)) % 3) box(g, x + Math.cos(a) * r * (k / 6), y + Math.sin(a) * r * (k / 6), 1, 1, c); box(g, ex - 1, ey, 2, 3, "#8a80a8"); box(g, ex - 4, ey + 3, 9, 3, c); box(g, ex - 4, ey + 6, 9, 4, shade(c, -0.4)); glow(g, ex, ey + 4, 11, c, 0.25); }
      disc(g, x, y, 5, 5, "#e0c080"); disc(g, x, y, 3, 3, "#8a5a50"); glow(g, x, y, 72, "#e0a080", 0.14);
      // varal de lâmpadas entre as tendas
      for (let i = 0; i < 48; i++) { const k = (i % 12) / 12, lx = i * 8, ly = 92 + Math.sin(k * Math.PI) * 9; box(g, lx, ly - 1, 8, 1, "#2a2444"); const on = (i + Math.floor(t * 2)) % 3; box(g, lx, ly, 2, 2, on ? "#f0d090" : "#8a6a58"); if (on) glow(g, lx + 1, ly + 1, 6, "#e8b870", 0.24); }
      for (const [bx, w] of [[185, 30], [46, 40], [340, 40]] as const) glow(g, bx, 124, w, "#e8b070", 0.2);
    },
    over: (g, w, t) => { for (let i = 0; i < 7; i++) { const k = (noise(i) + t * 0.022) % 1, x = noise(i * 7) * w + Math.sin(t * 0.6 + i) * 8, y = GROUND - k * 160, c = ["#c86a5c", "#6aa8a4", "#d0a860"][i % 3]; disc(g, x, y, 4, 5, c); box(g, x - 2, y - 3, 1, 2, "#f0e0d0"); for (let j = 0; j < 9; j++) box(g, x + Math.sin(j * 0.6 + t * 2) * 1.2, y + 5 + j, 1, 1, "#8a80a8"); } },
  }),
  // a parte da cidade que afundou
  deep: () => ({
    layers: [
      layer(0.12, (g) => { sky(g, ["#2a7a84", "#1c5a70", "#123e58", "#0c2842"], VIEW_H); }),
      layer(0.3, (g) => { for (let i = 0; i < 12; i++) { const h = 40 + noise(i * 5 + 2) * 66; tower(g, i * 32 - 3, 26, h, i % 2 ? "#124860" : "#154e66", "#4a9a98", i + 330, { cap: i % 3 === 1, on: 0.12 }); } mist(g, 0, 30, TILE, GROUND - 30, "#1c5a70", 0.5, 0.2); }),
      layer(0.6, (g) => {
        // prédios tortos com algas
        for (const [x, w, h, lean, c] of [[24, 50, 86, 0.1, "#0e3246"], [120, 40, 58, -0.14, "#103850"], [214, 58, 104, -0.05, "#0d3044"], [322, 44, 72, 0.16, "#113a50"]] as const) {
          for (let y = 0; y < h; y++) { const ox = x + y * lean, yy = GROUND - y; box(g, ox, yy, w, 1, c); box(g, ox, yy, 2, 1, "#2a6a78"); box(g, ox + w - 4, yy, 4, 1, shade(c, -0.3)); if (y > h - 4) box(g, ox - 2, yy, w + 4, 1, "#1c566a"); const r = y % 15; if (r > 4 && r < 13 && y < h - 8) for (let k = 7; k < w - 8; k += 11) box(g, ox + k, yy, 6, 1, noise(Math.floor(y / 15) * 7 + k + x) > 0.82 ? "#7ac8b0" : "#08202e"); }
          for (let i = 0; i < 8; i++) { const ox = x + (h - 2) * lean + noise(i + x) * w; for (let j = 0; j < 8 + noise(i * 3) * 16; j++) box(g, ox + Math.sin(j * 0.5 + i) * 1.5, GROUND - h + 2 + j, 2, 1, j % 3 ? "#2e6a58" : "#3f8468"); }
        }
        // táxi e poste no fundo do mar
        box(g, 82, GROUND - 8, 34, 8, "#8a7a3c"); box(g, 89, GROUND - 15, 18, 8, "#7a6c36"); box(g, 91, GROUND - 13, 6, 5, "#0a2636"); box(g, 99, GROUND - 13, 6, 5, "#0a2636"); disc(g, 90, GROUND, 4, 4, "#0a1e2c"); disc(g, 108, GROUND, 4, 4, "#0a1e2c"); for (let i = 0; i < 6; i++) box(g, 84 + i * 5, GROUND - 9, 2, 2 + (i % 3), "#3f8468");
        stroke(g, 292, GROUND, 298, GROUND - 48, 3, "#0a2434"); disc(g, 299, GROUND - 51, 4, 4, "#8ad0b8");
      }),
      layer(1, (g) => { for (let y = GROUND - 2; y < VIEW_H; y++) box(g, 0, y, TILE, 1, shade("#22525a", -((y - GROUND) / 40) * 0.5)); for (let i = 0; i < 26; i++) disc(g, noise(i * 3) * TILE, GROUND + 4 + noise(i) * 32, 14 + noise(i * 5) * 16, 2, i % 2 ? "#2c6266" : "#1a444e"); for (let i = 0; i < 18; i++) { const x = noise(i * 9 + 4) * TILE, c = ["#8a5060", "#a8744c", "#5a7a80"][i % 3]; for (let b = -2; b <= 2; b++) for (let j = 0; j < 9 - Math.abs(b) * 2; j++) box(g, x + b * (1 + j * 0.3), GROUND + 6 - j, 1, 1, c); } }),
    ],
    live: (g, t) => {
      for (let i = 0; i < 16; i++) { const x = noise(i * 13 + 2) * TILE, tall = 18 + noise(i) * 30; for (let j = 0; j < tall; j++) box(g, x + Math.sin(t * 0.9 + j * 0.14 + i) * (j / tall) * 5, GROUND + 6 - j, j > tall - 5 ? 1 : 2, 1, j % 5 ? "#2e6a58" : "#4a8a6a"); }
      glow(g, 299, GROUND - 51, 30, "#8ad0b8", 0.4 + Math.sin(t * 1.3) * 0.08);
    },
    over: (g, w, t) => {
      // luz da superfície
      g.fillStyle = "#a8e0d0"; for (let i = 0; i < 6; i++) { const x = ((i + 0.5) / 6) * w * 1.2 + Math.sin(t * 0.2 + i * 2) * 12, wide = 9 + noise(i) * 16; for (let y = 0; y < 128; y += 2) { g.globalAlpha = (0.075 + Math.sin(t * 0.5 + i) * 0.025) * (1 - y / 128); g.fillRect(Math.round(x - y * 0.42), y, Math.round(wide + y * 0.12), 2); } }
      g.globalAlpha = 1;
      // a baleia passa devagar, ao fundo
      { const span = w + 260, x = ((t * 5 + span * 0.62) % span) - 130, y = 50 + Math.sin(t * 0.3) * 6, c = "#194f66", belly = "#2c6a7c"; for (let i = 0; i < 96; i++) { const k = i / 96, r = 15 * Math.pow(Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.62 + 0.12), 1.1) * (k > 0.86 ? 1 - (k - 0.86) * 3.2 : 1), yy = y + Math.sin(t * 0.9 + k * 3) * (1 - k) * 5; box(g, x + i, yy - r, 1, r * 2, c); box(g, x + i, yy + r * 0.35, 1, r * 0.65, belly); if (k > 0.55 && i % 4 === 0) box(g, x + i, yy + r * 0.4, 1, r * 0.5, c); } const tail = y + Math.sin(t * 0.9) * 5; for (let i = 0; i < 17; i++) box(g, x - i, tail - 2 - i * 0.55 + Math.sin(t * 0.9) * i * 0.2, 1, 5 - i * 0.2, c); stroke(g, x + 62, y + 9, x + 48, y + 25, 5, c); box(g, x + 80, y - 1, 2, 2, "#0a2434"); }
      // cardume e águas-vivas
      for (let i = 0; i < 22; i++) { const x = w + 40 - ((t * 11 + noise(i) * 46) % (w + 110)), y = 98 + noise(i * 3) * 20 + Math.sin(t * 1.4 + i) * 2; box(g, x, y, 4, 2, "#8ac0b8"); box(g, x + 4, y - 1 + (Math.sin(t * 9 + i) > 0 ? 1 : 0), 1, 3, "#5a98a0"); }
      for (let i = 0; i < 6; i++) { const beat = Math.sin(t * 1.5 + i * 2), x = noise(i * 7 + 3) * w + Math.sin(t * 0.25 + i) * 10, y = (noise(i * 5) * 150 - t * 2.2 + 9999 * 190) % 190 - 10, c = i % 2 ? "#b88ac0" : "#7ac0c8", r = 6 + (i % 3) * 2; g.globalAlpha = 0.8; disc(g, x, y, r + beat, r * 0.8, c, -1, 0.1); disc(g, x - 1, y - 2, r * 0.5, r * 0.35, "#e0e8f0", -1, 0); g.globalAlpha = 0.5; for (let k = -2; k <= 2; k++) for (let j = 0; j < 9 + r; j++) box(g, x + k * r * 0.36 + Math.sin(t * 2 + j * 0.5 + k) * 1.4, y + 1 + j, 1, 1, c); g.globalAlpha = 1; glow(g, x, y, r * 3.2, c, 0.3); }
      for (let i = 0; i < 30; i++) { const k = (noise(i) + t * (0.05 + noise(i * 3) * 0.05)) % 1; box(g, noise(i * 9) * w + Math.sin(t * 2 + i) * 2, VIEW_H - k * VIEW_H, i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#a8dcd8"); }
    },
  }),
};

import { TILE, beam, box, disc, mist, noise, pool, taper, tower } from "./scenes";
import { canvas, shade } from "./sprites";

/** Fundo da página do jogo: Nova York de noite em pixel art, com a maçã no lugar da lua. Desenhado uma vez por tamanho de janela; quem anda são as camadas, por CSS. */

/** Cada ponto do desenho vale 3 px da tela. */
export const DOT = 3;
/** Largura em que as nuvens se repetem. */
export const DRIFT = TILE * 2;
const SKY = ["#07131a", "#091a22", "#0c232d", "#112f3a", "#183f49", "#245255", "#3d5f56"];

/** Céu, lua e as duas filas de prédios de trás. */
export function night(w: number, h: number) {
  const { c, g } = canvas(w, h), foot = h - 24, band = Math.ceil((h * 0.8) / SKY.length);
  SKY.forEach((color, i) => { box(g, 0, i * band, w, h, color); if (SKY[i + 1]) mist(g, 0, i * band, w, band, SKY[i + 1], 0, 1); });
  // brasa da cidade no horizonte
  mist(g, 0, Math.round(h * 0.62), w, Math.round(h * 0.3), "#8a6234", 0, 0.45);
  // no celular a lua fica atrás do texto: aparece mais apagada
  g.globalAlpha = w < 260 ? 0.45 : 1; moon(g, Math.round(w * 0.82), Math.round(h * 0.2)); g.globalAlpha = 1;
  // a torre do ritual, com o feixe de almas
  const tx = Math.round(w * 0.06) + 4;
  beam(g, tx, 0, 26, 8, foot - Math.round(h * 0.34), "#2f9a80", 0.04, 0.4); beam(g, tx, 0, 8, 3, foot - Math.round(h * 0.34), "#8affd0", 0, 0.6);
  for (let x = -8, i = 0; x < w; i++) { const tw = 20 + Math.round(noise(i + 4) * 14); tower(g, x, tw, Math.round(h * (0.2 + noise(i * 3 + 1) * 0.16)), i % 2 ? "#1f474e" : "#1a3f48", "#b98f4c", i + 300, { cap: i % 4 === 1, on: 0.2, foot }); x += tw + 2; }
  mist(g, 0, foot - Math.round(h * 0.16), w, Math.round(h * 0.16), "#2a565a", 0, 0.5);
  tower(g, tx - 13, 26, Math.round(h * 0.26), "#17363f", "#7dffd0", 900, { cap: true, on: 0.4, foot });
  for (let x = 24, i = 0; x < w; i++) { const tw = 26 + Math.round(noise(i + 40) * 18); if (noise(i * 5 + 9) > 0.25) tower(g, x, tw, Math.round(h * (0.1 + noise(i * 7 + 2) * 0.13)), i % 2 ? "#102a33" : "#0e252d", "#d9a24c", i + 500, { cap: i % 5 === 2, on: 0.24, foot }); x += tw + 5; }
  return c;
}

/** A lua é a maçã mordida, com o halo em pontos. */
function moon(g: CanvasRenderingContext2D, x: number, y: number) {
  pool(g, x, y, 58, 52, "#2f5a58", 0.7); pool(g, x, y, 38, 36, "#56795f", 0.75);
  const a = canvas(64, 64), m = a.g;
  disc(m, 23, 34, 16, 19, "#9db582"); disc(m, 38, 34, 16, 19, "#9db582"); disc(m, 30, 40, 18, 15, "#9db582");
  disc(m, 41, 41, 9, 11, "#86a072"); disc(m, 18, 29, 4, 5, "#86a072"); disc(m, 28, 46, 5, 3, "#789266"); disc(m, 19, 27, 3, 3, "#c4d6a2"); disc(m, 36, 26, 3, 2, "#86a072");
  m.globalCompositeOperation = "destination-out"; disc(m, 56, 29, 7, 7, "#000"); disc(m, 54, 37, 5, 5, "#000"); disc(m, 30, 15, 5, 4, "#000"); m.globalCompositeOperation = "source-over";
  box(m, 30, 10, 2, 11, "#6b5c3a"); disc(m, 38, 10, 6, 3, "#5f9a72"); box(m, 33, 11, 9, 1, "#3f7258");
  g.drawImage(a.c, x - 31, y - 34);
}

/** Nuvens baixas, que se repetem a cada DRIFT pontos. */
export function clouds(h: number) {
  const { c, g } = canvas(DRIFT * 2, h);
  for (let i = 0; i < 9; i++) {
    const x = (i * DRIFT) / 9 + noise(i + 70) * 40, y = Math.round(h * (0.1 + noise(i * 3 + 71) * 0.42)), r = 26 + noise(i + 72) * 34;
    for (const at of [x - DRIFT, x, x + DRIFT, x + DRIFT * 2]) for (const [color, dy, k] of [["#1c444e", 0, 1], ["#2a5a62", -2, 0.72]] as const) for (let n = 0; n < 4; n++) disc(g, at + (n - 1.5) * r * 0.55 * k, y + dy - (n % 2) * 3, r * 0.5 * k, (5 - (n % 2)) * k, color, -1, 0.35);
  }
  return c;
}

export function stars(w: number, h: number, seed: number) {
  const { c, g } = canvas(w, h);
  for (let i = 0; i < w / 12; i++) { const x = noise(i * 3 + seed) * w, y = noise(i * 5 + seed + 1) ** 1.4 * h * 0.55, big = noise(i + seed + 2) > 0.88; box(g, x, y, 1, 1, "#d8f0e4"); if (big) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) box(g, x + dx, y + dy, 1, 1, "#5f938f"); }
  return c;
}

/** Os telhados da frente: quase lisos, para o rodapé da página ler bem em cima deles. */
export function roofs(w: number, h: number) {
  const { c, g } = canvas(w, h), ink = "#071015", edge = "#1c3a43";
  for (let x = -6, i = 0; x < w; i++) {
    const rw = 44 + Math.round(noise(i + 20) * 40), top = h - 62 - Math.round(noise(i * 3 + 21) * 16), mid = x + rw / 2;
    if (i % 3 === 0) { // caixa d'água
      for (const lx of [-7, 6]) box(g, mid + lx, top - 12, 1, 12, ink);
      box(g, mid - 8, top - 26, 16, 15, ink); box(g, mid - 8, top - 26, 1, 15, edge); taper(g, mid, top - 33, 2, 20, 7, ink); box(g, mid - 8, top - 20, 16, 1, "#0f2229");
    } else if (i % 3 === 1) { box(g, mid - 1, top - 20, 1, 20, ink); box(g, mid - 5, top - 17, 9, 1, ink); box(g, mid - 4, top - 13, 7, 1, ink); box(g, mid + 8, top - 7, 8, 7, ink); }
    else { box(g, mid - 10, top - 10, 13, 10, ink); box(g, mid - 10, top - 10, 13, 1, edge); box(g, mid - 6, top - 7, 4, 4, shade("#d9a24c", -0.25)); }
    box(g, x, top, rw, h, ink); box(g, x, top, rw, 1, edge); box(g, x - 1, top + 2, rw + 2, 2, "#0d1f26");
    x += rw;
  }
  return c;
}

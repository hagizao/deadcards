import { night } from "./backdrop";
import type { Tier } from "./foes";
import { BASE, kept, pointer, stake } from "./hideoutArt";
import { labelWidth } from "./pixelLabel";
import { glow } from "./render";
import { box, disc, mist, noise, pool, stroke, taper } from "./scenes";
import { canvas, foeSprite, shade, type Sprite } from "./sprites";

/**
 * A Oficina, o andar de baixo do Esconderijo: um galpão de tijolo com a fornalha, a prensa do jornal, o quadro de caça do bestiário,
 * a planta das builds, a mesa de guerra da formação e o espelho do perfil. Em tela estreita ela tem duas paradas, e a câmera anda entre elas.
 */
type G = CanvasRenderingContext2D;
export const POSTS = ["forge", "news", "beasts", "builds", "table", "mirror", "back"] as const;
export type Post = (typeof POSTS)[number];
export type PostHeat = Record<Post, number>;

/** Largura em que tudo cabe sem encostar. Com menos que isso, a câmera anda. */
const WHOLE = 352, TIGHT = 300;
/** Onde cada coisa fica, em pontos do cenário, e quanto a câmera anda de uma parada para a outra. */
export function posts(width: number, vh: number, cover = 0) {
  const vw = width - cover, W = vw < TIGHT ? WHOLE : vw, k = (x: number) => Math.round((x / WHOLE) * W);
  return { floor: vh - 44, W, pan: W - vw, forge: Math.max(46, k(47)), news: k(125), window: k(196), table: k(266), mirror: k(328), team: k(186) };
}

const BRICK = "#3a2a30", IRON = "#3c3a44", STEEL = "#6a6c7a", OAK = "#6b4426", PINE = "#b98046", BRASS = "#d9a040", PAPER = "#e6d3a4", INK = "#0a0708";

function room(g: G, W: number, vh: number, floor: number, win: number) {
  const top = floor - 12;
  box(g, 0, 0, W, vh, BRICK);
  for (let r = 0; r * 7 < top; r++) for (let c = -1; c < W / 15; c++) { const n = noise(r * 31 + c * 7); box(g, c * 15 + (r % 2) * 7, r * 7, 14, 6, shade(BRICK, n * 0.2 - 0.12)); if (n > 0.82) box(g, c * 15 + (r % 2) * 7 + 1, r * 7, 12, 1, shade(BRICK, 0.22)); }
  mist(g, 0, 0, W, Math.round(top * 0.55), "#120c12", 0.85, 0);
  // pilares, sempre longe da janela
  for (const bx of [5, win - 47, win + 41, W - 12]) { box(g, bx, 0, 7, top, "#241a20"); box(g, bx, 0, 1, top, "#4a3840"); }
  // janelão com a cidade, a mesma do telhado
  const w = 62, h = 86, x = win - w / 2, y = floor - 122;
  box(g, x - 4, y - 4, w + 8, h + 8, INK); box(g, x - 3, y - 3, w + 6, h + 6, "#4a3c42");
  const city = night(Math.max(260, W), vh); g.drawImage(city, Math.round(city.width * 0.82) - 34, Math.round(vh * 0.2) - 26, w, h, x, y, w, h);
  for (const bx of [w / 3, (w * 2) / 3]) box(g, x + bx - 1, y, 2, h, "#2a2228"); for (const by of [h / 3, (h * 2) / 3]) box(g, x, y + by - 1, w, 2, "#2a2228");
  box(g, x - 6, y + h + 2, w + 12, 4, OAK); box(g, x - 6, y + h + 2, w + 12, 1, "#a8703e");
  // viga, cano e trilho das lâmpadas
  box(g, 0, 0, 5, top, INK);
  box(g, 0, 8, W, 8, "#2e2024"); box(g, 0, 8, W, 1, "#5a4248"); box(g, 0, 15, W, 1, INK); box(g, 0, 22, W, 3, "#3c3238"); box(g, 0, 22, W, 1, "#63545a");
  // chão de tábua
  box(g, 0, top, W, 3, "#5c3a24"); box(g, 0, top, W, 1, "#8a5a34"); box(g, 0, top + 3, W, vh, "#2c1f1d");
  for (let r = 0, y0 = top + 4; y0 < vh; r++, y0 += 6 + r) { box(g, 0, y0, W, 1, "#1b1213"); for (let i = 0; i < W / 40; i++) box(g, noise(r * 11 + i) * 40 + i * 40, y0, 1, 6 + r, "#1b1213"); for (let i = 0; i < W / 26; i++) box(g, noise(r * 7 + i * 3) * W, y0 + 3, 6 + noise(i) * 12, 1, "#3a2a26"); }
  mist(g, 0, top + 3, W, 8, "#0e0a0c", 0.7, 0);
}

/** Fornalha de tijolo com coifa, a bigorna na frente e a parede de ferramentas. */
function forge(g: G) {
  const x = 47, y = 130;
  // coifa e chaminé
  box(g, x - 22, 0, 22, 40, IRON); box(g, x - 22, 0, 3, 40, shade(IRON, 0.3)); box(g, x - 4, 0, 4, 40, shade(IRON, -0.35)); for (const v of [10, 26]) box(g, x - 23, v, 24, 2, shade(IRON, 0.2));
  taper(g, x - 11, 40, 24, 62, 18, IRON); taper(g, x - 16, 40, 6, 20, 18, shade(IRON, 0.16)); box(g, x - 43, 58, 64, 4, shade(IRON, 0.28)); box(g, x - 43, 61, 64, 1, INK);
  // corpo de tijolo
  box(g, x - 41, 62, 60, y - 62, "#4a2a26"); for (let r = 0; r < 12; r++) for (let c = 0; c < 7; c++) { const bx = x - 41 + c * 10 - (r % 2) * 5, l = Math.max(x - 41, bx), w = Math.min(x + 19, bx + 9) - l; if (w > 0) box(g, l, 62 + r * 6, w, 5, shade("#6e3a2e", noise(r * 9 + c) * 0.24 - 0.16)); }
  // boca em arco
  disc(g, x - 11, 88, 20, 16, "#2a1614"); box(g, x - 31, 88, 40, 28, "#2a1614"); disc(g, x - 11, 88, 17, 13, "#120a0b"); box(g, x - 28, 88, 34, 26, "#120a0b");
  for (let i = -3; i <= 3; i++) { const a = (i / 3.4) * 1.35; box(g, x - 13 + Math.sin(a) * 19, 86 - Math.cos(a) * 15, 5, 4, i % 2 ? "#8a5442" : "#7a4638"); }
  box(g, x - 33, 114, 44, 4, STEEL); box(g, x - 33, 114, 44, 1, "#a8acba"); box(g, x - 41, y - 6, 60, 6, "#2e1a18");
  // fole e martelos pendurados
  box(g, x + 22, 74, 22, 2, OAK); for (const [dx, h, c] of [[2, 12, STEEL], [9, 16, "#8a5c26"], [16, 10, STEEL]] as const) { box(g, x + 22 + dx, 76, 1, h, "#8a5a30"); box(g, x + 20 + dx, 76 + h, 6, 3, c); box(g, x + 20 + dx, 76 + h, 6, 1, shade(c, 0.35)); }
  // cepo e bigorna
  box(g, x + 23, y - 12, 18, 12, OAK); box(g, x + 23, y - 12, 18, 1, "#a8703e"); for (const dx of [4, 9, 14]) box(g, x + 23 + dx, y - 10, 1, 9, "#4a2d1c");
  box(g, x + 27, y - 16, 10, 4, shade(STEEL, -0.35)); box(g, x + 29, y - 20, 6, 4, shade(STEEL, -0.25)); box(g, x + 22, y - 26, 20, 6, STEEL); box(g, x + 22, y - 26, 20, 1, "#c4c8d6"); box(g, x + 17, y - 26, 5, 3, STEEL); box(g, x + 17, y - 26, 5, 1, "#c4c8d6"); box(g, x + 22, y - 21, 20, 1, shade(STEEL, -0.4));
}

/** Prensa do jornal, com a pilha da edição do dia do lado. */
function press(g: G) {
  const x = 28, y = 60;
  box(g, x - 19, 6, 5, y - 6, IRON); box(g, x + 9, 6, 5, y - 6, IRON); box(g, x - 19, 6, 1, y - 6, "#7c7a8a"); box(g, x + 9, 6, 1, y - 6, "#7c7a8a"); box(g, x - 22, 3, 39, 6, IRON); box(g, x - 22, 3, 39, 1, "#8a8898"); box(g, x - 6, 0, 8, 3, BRASS);
  box(g, x - 24, y - 3, 14, 3, shade(IRON, -0.2)); box(g, x + 5, y - 3, 14, 3, shade(IRON, -0.2));
  box(g, x - 21, 36, 38, 8, OAK); box(g, x - 21, 36, 38, 1, PINE); box(g, x - 21, 43, 38, 1, "#3a2418"); box(g, x - 15, 33, 26, 3, PAPER); box(g, x - 15, 33, 26, 1, "#fff6dc");
  // a capa que acabou de sair, pendurada na frente
  box(g, x - 14, 42, 26, 21, INK); box(g, x - 13, 42, 24, 20, "#f1e2b8"); box(g, x - 11, 44, 20, 3, "#3a2a20"); box(g, x - 11, 48, 20, 1, "#8a7448"); box(g, x - 11, 50, 9, 8, "#6b5636"); disc(g, x - 7, 53, 2, 2, "#d8c08a"); for (let i = 0; i < 4; i++) box(g, x, 50 + i * 2, 9 - (i % 2) * 2, 1, "#8a7448");
  // pilha amarrada
  for (let i = 0; i < 5; i++) { box(g, x + 17 + (i % 2), y - 4 - i * 4, 20, 4, i % 2 ? "#cbb684" : PAPER); box(g, x + 17 + (i % 2), y - 1 - i * 4, 20, 1, "#8a7448"); }
  box(g, x + 26, y - 20, 2, 20, "#7d1f28"); box(g, x + 19, y - 19, 6, 1, "#6b5636"); box(g, x + 29, y - 19, 6, 1, "#6b5636");
}

const HUNT: [string, Tier, number, number][] = [["ghoul", 1, 15, 11], ["gargoyle", 2, 40, 9], ["risen", 3, 28, 31]];
/** O vulto de um inimigo, numa cor só e cortado rente. */
function shadow(img: HTMLCanvasElement) {
  const { width: w, height: h } = img, { data } = img.getContext("2d")!.getImageData(0, 0, w, h);
  let l = w, t = h, r = 0, b = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 20) { const x = ((i - 3) / 4) % w, y = Math.floor((i - 3) / 4 / w); l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  const { c, g } = canvas(Math.max(1, r - l), Math.max(1, b - t));
  g.drawImage(img, -l, -t); g.globalCompositeOperation = "source-in"; box(g, 0, 0, c.width, c.height, "#33201c");
  return c;
}
/** Quadro de caça: cortiça com os vultos presos por tachinhas e o fio vermelho entre eles. */
function hunt(g: G, foes: HTMLCanvasElement[]) {
  box(g, 0, 0, 62, 54, INK); box(g, 1, 1, 60, 52, OAK); box(g, 1, 1, 60, 1, PINE); box(g, 4, 4, 54, 46, "#9a6e40"); for (let i = 0; i < 70; i++) box(g, 4 + noise(i) * 53, 4 + noise(i + 40) * 45, 1, 1, i % 2 ? "#7c542e" : "#b98a56");
  const pins: [number, number][] = [];
  HUNT.forEach(([, , x, y], i) => { const w = 19, h = 20; box(g, x - 7, y - 3, w, h, "#4a3018"); box(g, x - 8, y - 4, w, h, PAPER); box(g, x - 8, y - 4, w, 1, "#fff6dc"); const f = foes[i], s = Math.min(17 / f.width, 14 / f.height); g.drawImage(f, x - 8 + (w - f.width * s) / 2, y - 2 + (13 - f.height * s) / 2, f.width * s, f.height * s); box(g, x - 5, y + 13, 13, 1, "#8a7448"); pins.push([x + 1, y - 4]); });
  pins.forEach(([a, b], i) => { const [c, d] = pins[(i + 1) % 3]; stroke(g, a, b, c, d, 1, "#c22a3e"); }); for (const [a, b] of pins) { box(g, a - 1, b - 1, 3, 3, "#7d1f28"); box(g, a - 1, b - 1, 1, 1, "#ff9c86"); }
}

/** Planta das builds: papel azul com os três ramos de uma árvore a giz. */
function plan(g: G) {
  box(g, 0, 3, 58, 46, INK); box(g, 1, 4, 56, 44, "#28506a"); mist(g, 1, 4, 56, 44, "#1a3650", 0, 0.7);
  for (let i = 1; i < 6; i++) { g.globalAlpha = 0.35; box(g, 1 + i * 9, 4, 1, 44, "#5a8aa6"); box(g, 1, 4 + i * 8, 56, 1, "#5a8aa6"); g.globalAlpha = 1; }
  box(g, 0, 0, 58, 5, PINE); box(g, 0, 0, 58, 1, "#e8b878"); box(g, 0, 47, 58, 4, PINE); box(g, 0, 47, 58, 1, "#e8b878"); box(g, 28, -4, 2, 5, INK);
}
const NODES = [[29, 41], [29, 30], [16, 24], [42, 24], [10, 13], [22, 13], [36, 13], [48, 13]] as const, LINKS = [[0, 1], [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7]] as const;

/** Mesa de guerra com o mapa aberto. */
function warTable(g: G) {
  for (const [x, w] of [[4, 5], [55, 5]] as const) { box(g, x, 16, w, 20, OAK); box(g, x, 16, 1, 20, "#a8703e"); } box(g, 8, 26, 48, 3, "#4a2d1c");
  box(g, 0, 8, 64, 10, INK); box(g, 1, 9, 62, 5, OAK); box(g, 1, 9, 62, 1, PINE); box(g, 1, 14, 62, 3, "#4a2d1c");
  box(g, 5, 5, 54, 5, "#a8895a"); box(g, 5, 5, 54, 4, PAPER); box(g, 5, 5, 54, 1, "#fff6dc"); for (let i = 0; i < 9; i++) box(g, 9 + i * 5, 7, 3, 1, i === 8 ? "#c22a3e" : "#9a7a48");
}

/** Espelho de corpo inteiro, de moldura de latão. */
function mirror(g: G) {
  box(g, 2, 70, 38, 3, INK); box(g, 3, 68, 9, 4, OAK); box(g, 30, 68, 9, 4, OAK); box(g, 5, 30, 3, 40, OAK); box(g, 34, 30, 3, 40, OAK);
  disc(g, 21, 18, 17, 17, INK); box(g, 4, 18, 35, 46, INK); disc(g, 21, 18, 16, 16, BRASS); box(g, 5, 18, 33, 45, BRASS); disc(g, 21, 18, 15, 15, "#fff0c0"); disc(g, 21, 19, 14, 14, "#8a5c26"); box(g, 7, 18, 29, 43, "#8a5c26");
  disc(g, 21, 19, 13, 13, "#1c3640"); box(g, 8, 19, 27, 41, "#1c3640"); mist(g, 8, 30, 27, 30, "#4a7a80", 0, 0.8);
  disc(g, 21, 2, 4, 3, BRASS); box(g, 20, 0, 2, 2, "#c22a3e");
}

export type WorkshopView = { calm: boolean; cover: number; /** De 0 a 1: em que parada a câmera está. */ stop: number; heat: PostHeat; names: Record<Exclude<Post, "back">, string> & { back: string }; /** Boneco que aparece no espelho. */ face?: Sprite; /** Há peça pronta para forjar. */ ready: boolean; /** Com a placa em seta que volta ao terraço; no celular ela é um botão. */ arrow: boolean };

/** Um quadro da Oficina, sem o time. `front` desenha as placas, que ficam na frente dele. */
export function drawWorkshop(g: G, width: number, vh: number, t: number, v: WorkshopView) {
  const s = posts(width, vh, v.cover), beat = v.calm ? 0 : t, { heat } = v, { floor } = s, live = (i: number, f = 3) => (v.calm ? 0.5 : 0.5 + Math.sin(t * f + i * 2.1) * 0.3 + Math.sin(t * f * 2.7 + i) * 0.2);
  g.save(); g.translate(-Math.round(s.pan * v.stop), 0);
  const all = s.W + v.cover;
  g.drawImage(kept(`room|${all}x${vh}|${s.window}`, all, vh, (c) => room(c, all, vh, floor, s.window)), 0, 0);

  // lâmpadas penduradas
  for (const [x, i] of [[s.news - 2, 0], [s.window, 1], [s.table, 2], [s.mirror, 3]]) { const y = 34 + (i % 2) * 5; box(g, x, 24, 1, y - 24, INK); taper(g, x, y, 4, 13, 5, "#3f6a5a"); box(g, x - 6, y + 5, 13, 1, "#7ab39a"); box(g, x - 2, y + 6, 4, 2, "#fff0b8"); glow(g, x, y + 16, 40, "#ffb84a", 0.22); }

  // fornalha
  const fx = s.forge - 11, fy = floor + 6;
  pool(g, s.forge, floor + 8, 50, 9, "#c8602a", 0.3 + heat.forge * 0.24);
  const roof = fy - 130; if (roof > 0) { box(g, s.forge - 22, 0, 22, roof, IRON); box(g, s.forge - 22, 0, 3, roof, shade(IRON, 0.3)); box(g, s.forge - 4, 0, 4, roof, shade(IRON, -0.35)); }
  g.drawImage(kept("forge", 100, 130, forge), s.forge - 47, roof);
  for (let i = 0; i < 9; i++) { const h = 6 + live(i, 6) * (v.ready ? 17 : 12) * (1 - Math.abs(i - 4) / 7) + heat.forge * 6, x = fx - 15 + i * 3.6; box(g, x, fy - 16 - h, 4, h, "#c8401e"); box(g, x + 1, fy - 16 - h * 0.7, 2, h * 0.7, "#ff9a3c"); if (i % 2) box(g, x + 1, fy - 16 - h * 0.35, 2, h * 0.35, "#ffe9a0"); }
  glow(g, fx, fy - 26, 46, "#ff7a2c", 0.42 + live(1) * 0.12 + heat.forge * 0.2);
  if (!v.calm) for (let i = 0; i < 6; i++) { const k = (t * 0.45 + i / 6) % 1; g.globalAlpha = 1 - k; box(g, fx + Math.sin(i * 9 + k * 5) * 15, fy - 24 - k * 52, 1, 1, "#ffc86a"); g.globalAlpha = 1; }
  // com o ponteiro em cima, o martelo bate na bigorna
  const hit = heat.forge && !v.calm ? (t * 1.8) % 1 : 1, up = hit < 0.25 ? 0 : Math.min(1, (hit - 0.25) * 2.5) * 9, ax = s.forge + 34;
  box(g, ax - 2, fy - 28, 9, 2, heat.forge > 0.5 ? "#ffb04a" : "#8a4a2a");
  if (heat.forge > 0.05) { box(g, ax + 1, fy - 33 - up, 8, 5, STEEL); box(g, ax + 1, fy - 33 - up, 8, 1, "#c4c8d6"); box(g, ax + 9, fy - 32 - up, 9, 2, "#8a5a30"); if (hit < 0.2) for (let i = 0; i < 6; i++) box(g, ax + 3 + Math.cos(i * 1.1) * hit * 60, fy - 29 - Math.abs(Math.sin(i * 1.1)) * hit * 45, 1, 1, "#ffe9a0"); }

  // quadro de caça: com o ponteiro em cima, os vultos abrem os olhos
  const hx = s.news - 31, hy = floor - 128;
  g.drawImage(kept("hunt", 62, 54, (c) => hunt(c, HUNT.map(([k, tier]) => shadow(foeSprite(k, tier, "idle", 0).img)))), hx, hy);
  if (heat.beasts > 0.05) { glow(g, hx + 31, hy + 27, 40, "#ffb84a", heat.beasts * 0.3); g.globalAlpha = heat.beasts; if (beat % 2.6 > 0.14 || v.calm) for (const [, , x, y] of HUNT) for (const dx of [-1, 3]) box(g, hx + x + dx, hy + y + 3, 2, 1, "#ff5a4a"); g.globalAlpha = 1; }

  // o gato em cima do quadro, de rabo balançando
  const cx = s.news + 17, cy = hy, tail = Math.round(Math.sin(beat * 1.7) * 2);
  disc(g, cx, cy - 3, 6, 4, "#1a141a"); disc(g, cx - 6, cy - 7, 3, 3, "#1a141a"); box(g, cx - 9, cy - 12, 2, 3, "#1a141a"); box(g, cx - 5, cy - 12, 2, 3, "#1a141a"); box(g, cx + 5, cy - 1, 2, 5, "#1a141a"); box(g, cx + 5 + Math.sign(tail), cy + 4, 2, 4, "#1a141a"); box(g, cx + 5 + tail, cy + 8, 2, 3, "#1a141a");
  if (beat % 5 > 0.2 || v.calm) { box(g, cx - 8, cy - 8, 1, 1, "#ffd84a"); box(g, cx - 5, cy - 8, 1, 1, "#ffd84a"); }

  // prensa: a placa desce e o jornal sai
  const px = s.news - 34, py = floor - 52, down = v.calm ? 0 : Math.max(0, Math.sin(t * (heat.news > 0.5 ? 6 : 1.4))) * 6;
  pool(g, s.news, floor + 8, 40, 9, "#ffb347", 0.1 + heat.news * 0.26);
  g.drawImage(kept("press", 68, 64, press), px, py);
  box(g, px + 24, py + 9, 4, 12 + down, "#8a8898"); box(g, px + 10, py + 20 + down, 32, 5, STEEL); box(g, px + 10, py + 20 + down, 32, 1, "#c4c8d6"); box(g, px + 16, py + 4, 18, 2, BRASS);

  // planta das builds
  const bx = s.table - 29, by = floor - 118;
  g.drawImage(kept("plan", 58, 52, plan), bx, by);
  const drawn = v.calm || !heat.builds ? LINKS.length : ((t * 1.1) % 1.5) * LINKS.length;
  LINKS.forEach(([a, b], i) => { stroke(g, bx + NODES[a][0], by + NODES[a][1], bx + NODES[b][0], by + NODES[b][1], 1, i < drawn && heat.builds > 0.3 ? "#ffd66e" : "#8ab8d0"); });
  NODES.forEach(([x, y], i) => { const on = heat.builds > 0.3 && i <= drawn; box(g, bx + x - 2, by + y - 2, 5, 5, on ? "#ffd66e" : "#a8d0e4"); box(g, bx + x - 1, by + y - 1, 3, 3, on ? "#8a5a22" : "#28506a"); });
  if (heat.builds) glow(g, s.table, by + 26, 42, "#ffd66e", heat.builds * 0.22);

  // mesa de guerra e as três peças, que pulam uma de cada vez
  const tx = s.table - 32, ty = floor - 28;
  pool(g, s.table, floor + 9, 42, 9, "#ffb347", 0.1 + heat.table * 0.26);
  g.drawImage(kept("war", 64, 36, warTable), tx, ty);
  [["#d8604a", 44], ["#e0b050", 30], ["#5a9ab0", 16]].forEach(([c, x], i) => { const hop = heat.table && !v.calm ? Math.max(0, Math.sin(t * 5 - i * 1.1)) * 5 * heat.table : 0, y = ty + 7 - hop, X = tx + (x as number); box(g, X - 3, y - 2, 7, 2, shade(c as string, -0.35)); taper(g, X, y - 9, 3, 6, 7, c as string); disc(g, X, y - 11, 2, 2, c as string); box(g, X - 1, y - 12, 1, 1, "#fff6dc"); });
  glow(g, tx + 57, ty, 16, "#ffb84a", 0.35); box(g, tx + 56, ty + 3, 2, 5, "#fff0d0"); box(g, tx + 56, ty + 1 - (live(4, 9) > 0.5 ? 1 : 0), 2, 2, "#ffb84a");

  // espelho com o herói da frente dentro
  const mx = s.mirror - 21, my = floor - 66;
  pool(g, s.mirror, floor + 8, 30, 8, "#ffb347", 0.1 + heat.mirror * 0.26);
  g.drawImage(kept("mirror", 42, 74, mirror), mx, my);
  if (v.face) { g.save(); g.beginPath(); g.rect(mx + 8, my + 14, 27, 46); g.clip(); g.globalAlpha = 0.7 + heat.mirror * 0.3; g.translate(mx + 21, 0); g.scale(-1, 1); g.drawImage(v.face.img, -v.face.fx, my + 60 - v.face.fy); g.restore(); }
  g.globalAlpha = 0.35; const shine = v.calm ? 0.3 : (t * (heat.mirror > 0.3 ? 0.8 : 0.18)) % 1.6; for (let i = 0; i < 22; i++) { const x = Math.round(shine * 44 - 12 - i * 0.5); if (x > -4 && x < 22) box(g, mx + 11 + x, my + 20 + i * 1.7, 3, 2, "#dff6f0"); } g.globalAlpha = 1;
  if (heat.mirror) glow(g, s.mirror, my + 34, 38, "#bff0e4", heat.mirror * 0.2);
  g.restore();
}

/** Tamanho de cada placa, pelo nome. */
const plateW = (name: string) => labelWidth(name, "text") + 18;
/** As placas da Oficina, na frente do time: as do chão na linha de baixo e as da parede embaixo de cada quadro. */
export function drawPlates(g: G, width: number, vh: number, t: number, v: WorkshopView) {
  const s = posts(width, vh, v.cover), { heat, names, calm } = v, base = s.floor + BASE;
  g.save(); g.translate(-Math.round(s.pan * v.stop), 0);
  for (const [k, x, y] of [["forge", s.forge - 11, s.floor + 17], ["news", s.news, base], ["table", s.table, base], ["mirror", s.mirror, base]] as const) stake(g, x, y, plateW(names[k]), 20, [names[k]], heat[k] > 0.5, k === "forge" && v.ready);
  for (const [k, x, y] of [["beasts", s.news, s.floor - 66], ["builds", s.table, s.floor - 58]] as const) stake(g, x, y, plateW(names[k]), 20, [names[k]], heat[k] > 0.5, false, true);
  g.restore();
  if (v.arrow) pointer(g, 4, base, names.back, -1, heat.back, calm ? 0 : t);
}

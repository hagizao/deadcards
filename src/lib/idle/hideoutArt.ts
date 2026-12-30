import { halo, sceneTurn } from "./edition";
import { night } from "./backdrop";
import { SEATS, orderOf, type Formation } from "./engine";
import { drawChest } from "./furnitureArt";
import { artOf } from "./heroes";
import { labelWidth, pixelLabel } from "./pixelLabel";
import { glow, type HeroSkin } from "./render";
import { box, disc, mist, noise, pool, taper } from "./scenes";
import { skyLife } from "./nightSky";
import { artSprite, canvas, heroSprite, shade } from "./sprites";

/**
 * O Esconderijo, onde o time fica entre uma run e outra: um telhado à noite com a macieira das habilidades, o time em formação e o
 * carrinho do Mercador. O carrinho segue a Curiosity Shop do Deadlock: vagão com letreiro de lâmpadas, seta de neon verde, caldeira
 * acesa e o busto de turbante, bigode e cigarro atrás do balcão. Tudo em código, como os cenários.
 */
type G = CanvasRenderingContext2D;
export type Sign = readonly [string, string];

/** Largura do vagão e altura até o topo do letreiro, sem a seta. */
export const STALL = { w: 150, h: 142 };
/** Seta de neon que desce e vira para o balcão. O contorno sai da própria forma, então as quinas sempre fecham; o fundo tapa o que está atrás. */
function arrow(g: G, off?: boolean) {
  const inside = (x: number, y: number) => (x >= 0 && x < 11 && y >= 0 && y < 39) || (x >= 0 && x < 21 && y >= 28 && y < 39) || (x >= 20 && x < 34 && Math.abs(y - 33) <= 33 - x);
  /** A quantos pontos da borda: 0 é fora. */
  const deep = (x: number, y: number) => { if (!inside(x, y)) return 0; for (let r = 1; r < 4; r++) for (let u = -r; u <= r; u++) for (let v = -r; v <= r; v++) if (!inside(x + u, y + v)) return r; return 4; };
  for (let y = -1; y < 48; y++) for (let x = -1; x < 36; x++) {
    const d = deep(x, y), rim = !d && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => inside(x + u, y + v));
    if (d || rim) box(g, x + 2, y + 2, 1, 1, rim ? "#07120f" : d > 2 ? "#12352c" : off ? "#1d5a44" : d === 1 ? "#35e08c" : "#a8ffd2");
  }
}
const still = new Map<string, HTMLCanvasElement>();
/** O desenho parado é feito uma vez por tamanho; por cima dele só anda o que se mexe. */
export function kept(key: string, w: number, h: number, draw: (g: G) => void): HTMLCanvasElement {
  let c = still.get(key);
  if (!c) { const made = canvas(w, h); draw(made.g); c = made.c; if (still.size > 40) still.clear(); still.set(key, c); }
  return c;
}

// ---------- carrinho ----------

const WOOD = "#8a5a30", PINE = "#b98046", TIN = "#4a4438", BLUE = "#2b4a86", TRIM = "#d9a040";

function wagon(g: G) {
  const x = 20, y = STALL.h;
  // sombra e rodas
  box(g, x - 4, y - 3, STALL.w + 6, 3, "#05090c");
  for (const wx of [x + 22, x + 74, x + 124]) { disc(g, wx, y - 9, 9, 8, "#17120f"); disc(g, wx, y - 9, 7, 6, "#5c5046"); disc(g, wx, y - 9, 5, 4, "#2a221d"); disc(g, wx, y - 9, 2, 1, TRIM); }
  box(g, x, y - 16, STALL.w - 2, 4, "#3a2a20"); box(g, x, y - 16, STALL.w - 2, 1, "#6b4e36");
  // fundo: tijolo escuro, com a luz quente da caldeira
  box(g, x + 4, y - 96, STALL.w - 10, 50, "#3b1f1e");
  for (let r = 0; r < 9; r++) for (let c = 0; c < 15; c++) { const bx = x + 4 + c * 10 + (r % 2) * 5; if (bx < x + STALL.w - 14) box(g, bx, y - 96 + r * 6, 9, 5, shade("#5a2c26", noise(r * 9 + c) * 0.2 - 0.12)); }
  mist(g, x + 4, y - 96, STALL.w - 10, 18, "#1a0e12", 0.9, 0);
  // estante de frascos, pintada de verde pelo neon
  box(g, x + 4, y - 96, 26, 50, "#1f4a3c"); box(g, x + 4, y - 96, 2, 50, "#3c8a68"); box(g, x + 28, y - 96, 4, 50, "#7a6a48"); box(g, x + 29, y - 96, 1, 50, "#a8966a");
  for (const sy of [80, 64]) box(g, x + 6, y - sy, 22, 2, "#123026");
  [[8, 80, 6, "#5a8a3a"], [14, 80, 10, "#8a5a3a"], [20, 80, 7, "#3a7a8a"], [9, 64, 9, "#a8843a"], [15, 64, 6, "#7a3a5a"], [21, 64, 11, "#c89a4a"], [8, 48, 7, "#3a8a6a"], [14, 48, 10, "#8a3a3a"], [21, 48, 8, "#6a7a9a"]].forEach(([bx, by, h, c]) => {
    const X = x + (bx as number), Y = y - (by as number), H = h as number, C = c as string; box(g, X, Y - H, 5, H, C); box(g, X + 1, Y - H, 1, H, shade(C, 0.45)); box(g, X + 1, Y - H - 3, 3, 3, shade(C, -0.25)); box(g, X + 1, Y - H - 4, 3, 1, "#d8b27a");
  });
  // caldeira
  const bx = x + 56;
  box(g, bx - 17, y - 92, 34, 46, TIN); box(g, bx - 15, y - 95, 30, 3, shade(TIN, -0.2)); box(g, bx - 17, y - 92, 3, 46, shade(TIN, 0.28)); box(g, bx + 11, y - 92, 6, 46, shade(TIN, -0.35)); box(g, bx - 18, y - 84, 36, 2, shade(TIN, 0.2)); box(g, bx - 18, y - 52, 36, 2, shade(TIN, 0.12));
  box(g, bx - 11, y - 90, 20, 5, shade(TIN, -0.25)); box(g, bx - 13, y - 76, 26, 19, "#2c261f"); box(g, bx - 13, y - 76, 26, 1, shade(TIN, 0.35));
  for (let i = 0; i < 4; i++) { box(g, bx - 10 + i * 6, y - 73, 3, 13, "#ff8a2c"); box(g, bx - 9 + i * 6, y - 71, 1, 9, "#ffe08a"); }
  box(g, bx - 25, y - 70, 6, 24, shade(TIN, -0.1)); box(g, bx - 25, y - 70, 1, 24, shade(TIN, 0.3)); box(g, bx - 24, y - 75, 8, 5, shade(TIN, -0.1)); box(g, bx + 20, y - 96, 3, 50, "#8a6a34"); box(g, bx + 20, y - 96, 1, 50, TRIM);
  // balcão
  box(g, x - 3, y - 48, STALL.w + 4, 4, PINE); box(g, x - 3, y - 48, STALL.w + 4, 1, "#f0c07a"); box(g, x - 3, y - 45, STALL.w + 4, 1, "#5a3a20");
  box(g, x, y - 44, STALL.w - 2, 28, WOOD); mist(g, x, y - 44, STALL.w - 2, 12, "#c07a38", 0.7, 0);
  for (const [px, pw] of [[4, 40], [48, 52], [104, 40]]) { box(g, x + px, y - 40, pw, 20, "#5e3a1e"); box(g, x + px + 1, y - 39, pw - 1, 19, "#7c4e28"); box(g, x + px + 2, y - 37, pw - 5, 15, "#94602f"); box(g, x + px + 2, y - 37, pw - 5, 1, "#b87c40"); }
  // mercadoria em cima do balcão
  box(g, x + 118, y - 60, 12, 12, "#c9b58a"); box(g, x + 118, y - 60, 12, 1, "#efe0b8"); box(g, x + 122, y - 57, 4, 1, "#3a2a20"); box(g, x + 121, y - 55, 6, 3, "#3a2a20"); box(g, x + 123, y - 54, 2, 1, "#c9b58a"); box(g, x + 123, y - 52, 1, 3, "#3a2a20");
  disc(g, x + 137, y - 53, 5, 5, "#5a8ab8"); disc(g, x + 136, y - 55, 2, 2, "#cfe8ff"); box(g, x + 133, y - 49, 9, 2, TRIM);
  // colunas e toldo
  for (const cx of [x, x + STALL.w - 7]) { box(g, cx, y - 98, 5, 50, "#6b4426"); box(g, cx, y - 98, 1, 50, "#a8703e"); }
  for (let i = 0; i < 11; i++) { const w = STALL.w + 12 - Math.round((i * i) / 9), X = x + STALL.w / 2 - w / 2 - 1; box(g, X, y - 97 - i, w, 1, i > 8 ? shade(BLUE, 0.35) : i < 2 ? shade(BLUE, -0.35) : BLUE); }
  for (let i = 0; i < 7; i++) box(g, x - 2 + i * 25, y - 106, 1, 9, shade(BLUE, -0.3));
  box(g, x - 7, y - 98, STALL.w + 12, 3, "#9a5a28"); box(g, x - 7, y - 98, STALL.w + 12, 1, TRIM);
}

const EDGE = "#c8662a";
/** Letreiro inclinado, mais largo em cima. As lâmpadas são postas por cima, porque piscam. */
function sign(g: G, words: Sign) {
  const x = 20, y = STALL.h, cx = x + STALL.w / 2 - 1;
  for (const bx of [-40, 38]) box(g, cx + bx, y - 110, 3, 6, "#3a2a20");
  taper(g, cx, y - 142, 138, 122, 35, EDGE); taper(g, cx, y - 140, 134, 119, 31, "#6e2f1c"); taper(g, cx, y - 137, 126, 113, 25, "#3d1a18");
  words.forEach((w, i) => pixelLabel(g, w, cx, y - 130 + i * 12, labelWidth(w, "display") > 118 ? "text" : "display", i ? "#ffb347" : "#ffd98a"));
}

/** Quanto a seta de neon fica para fora do vagão. */
const ARROW = -15;
/** O carrinho inteiro. `x` é a esquerda da caixa do desenho e `y`, o chão. `look` é para onde ele olha: -1, 0 ou 1. */
export function stall(g: G, x: number, y: number, t: number, words: Sign, o: { calm: boolean; talk?: boolean; look?: number; /** De 0 a 1: as lâmpadas do letreiro acendem todas e a luz cresce. */ heat?: number }) {
  const W = STALL.w + 26, H = STALL.h;
  const X = Math.round(x), Y = Math.round(y), at = (u: number, v: number): [number, number] => [X + 20 + u, Y + v], beat = o.calm ? 0 : t, heat = o.heat ?? 0;
  g.drawImage(kept("wagon", W, H, wagon), X, Y - H);
  // brasa e lâmpada pendurada
  const [bx, by] = at(56, -66); glow(g, bx, by, 26, "#ff7a2c", 0.42 + Math.sin(beat * 3.1) * 0.07 + Math.sin(beat * 7.7) * 0.04);
  const sway = Math.round(Math.sin(beat * 1.3) * 1.4), [lx, ly] = at(108 + sway, -84);
  box(g, lx - sway, ly - 11, 1, 6, "#2a1c18"); box(g, lx - 2, ly - 6, 5, 4, "#e8dcc0"); disc(g, lx, ly, 2, 3, "#fff6d0"); glow(g, lx, ly, 34, "#ffd27a", 0.42 + heat * 0.2);
  dealer(g, ...at(90, -48), beat, !!o.talk, o.look ?? 0);
  // neon: a seta aponta para o balcão, e falha de vez em quando
  const flick = !o.calm && noise(Math.floor(t * 9)) > 0.955 ? 0.35 : 1, [ax, ay] = at(ARROW, -92);
  g.drawImage(kept("arrow", 40, 50, arrow), ax - 2, ay - 2);
  // apagada, ela mostra só o vidro
  if (flick < 1) { g.globalAlpha = 0.6; g.drawImage(kept("arrow-off", 40, 50, (s) => arrow(s, true)), ax - 2, ay - 2); }
  g.globalAlpha = 1;
  glow(g, ax + 10, ay + 26, 34, "#2fe08c", 0.36 * flick);
  // letreiro e lâmpadas, que correm em volta dele
  // o texto entra na chave: a fonte pode chegar depois do primeiro desenho
  g.drawImage(kept(`sign|${words.join("|")}|${labelWidth(words[1], "display")}`, W, H, (s) => sign(s, words)), X, Y - H);
  const cx = X + 20 + STALL.w / 2 - 1, n = 14, on = (i: number) => o.calm || heat > 0.5 || (Math.floor(t * 3) + i) % 3 !== 0;
  for (let i = 0; i <= n; i++) { const px = Math.round(cx - 67 + (i / n) * 134), lit = on(i); box(g, px - 1, Y - 141, 2, 2, lit ? "#fff0b8" : "#a85a24"); if (lit && i % 2 === 0) glow(g, px, Y - 140, 6, "#ffb84a", 0.4); }
  glow(g, cx, Y - 124, 60, "#ff9a3c", 0.16 + heat * 0.18);
}

/** O Mercador: um busto falante num pedestal de latão. (x, y) é o balcão embaixo dele. */
export function dealer(g: G, x: number, y: number, t: number, talk: boolean, look: number) {
  const bob = Math.round(Math.sin(t * 1.6) * 0.8 + (talk ? Math.sin(t * 14) * 0.7 : 0)), Y = y - bob, skin = "#e8a888", cloth = "#b04a5e";
  // pedestal
  box(g, x - 8, y - 3, 17, 3, "#8a6426"); box(g, x - 8, y - 3, 17, 1, "#e0b050"); box(g, x - 5, y - 9, 11, 6, "#a87c30"); box(g, x - 4, y - 9, 2, 6, "#f0c868"); box(g, x + 4, y - 9, 2, 6, "#6b4a1c");
  // pescoço e cabeça
  box(g, x - 3, Y - 14, 7, 6, shade(skin, -0.22)); box(g, x - 5, Y - 10, 11, 2, shade(skin, -0.1));
  disc(g, x, Y - 20, 8, 8, skin); box(g, x - 5, Y - 15, 11, 3, skin); box(g, x + 5, Y - 24, 3, 9, shade(skin, -0.18)); box(g, x - 7, Y - 24, 2, 7, shade(skin, 0.25));
  // orelha, nariz, olhos que brilham
  box(g, x + 7, Y - 21, 2, 4, shade(skin, -0.12)); box(g, x - 2 + look, Y - 21, 2, 4, shade(skin, 0.22)); box(g, x - 2 + look, Y - 18, 3, 1, shade(skin, -0.3));
  const shut = t > 0 && t % 4.3 < 0.14;
  for (const ex of [-6, 2]) { box(g, x + ex + look, Y - 24, 4, 1, "#f4ecdc"); box(g, x + ex + look, Y - 22, 4, shut ? 1 : 2, shut ? shade(skin, -0.35) : "#ffd84a"); if (!shut) { box(g, x + ex + 1 + look * 2, Y - 22, 1, 2, "#fffbe0"); glow(g, x + ex + 2, Y - 21, 6, "#ffc23a", 0.4); } }
  // bigode de pontas viradas e boca
  if (talk && Math.sin(t * 16) > 0) box(g, x - 2, Y - 14, 4, 2, "#4a1c20");
  box(g, x - 6 + look, Y - 16, 6, 2, "#fbf4e4"); box(g, x + look, Y - 16, 6, 2, "#e6dcc8"); box(g, x - 8 + look, Y - 18, 2, 2, "#fbf4e4"); box(g, x + 6 + look, Y - 18, 2, 2, "#e6dcc8");
  // cigarro e fumaça
  box(g, x - 9, Y - 13, 6, 1, "#fff6e8"); box(g, x - 10, Y - 13, 1, 1, "#ff6a2c");
  if (t > 0) for (let i = 0; i < 5; i++) { const k = (t * 0.35 + i / 5) % 1; g.globalAlpha = (1 - k) * 0.55; box(g, x - 11 - Math.sin(k * 7 + i) * 2.5, Y - 15 - k * 26, 1 + Math.round(k), 1 + Math.round(k), "#d8dce0"); g.globalAlpha = 1; }
  // turbante: três voltas de pano e a joia
  disc(g, x + 1, Y - 30, 10, 7, shade(cloth, -0.25)); disc(g, x, Y - 31, 9, 6, cloth);
  for (const [u, v, w] of [[-9, -28, 9], [-7, -31, 12], [-3, -34, 10]]) { box(g, x + u, Y + v, w, 1, shade(cloth, 0.32)); box(g, x + u + 3, Y + v + 1, w, 1, shade(cloth, -0.2)); }
  box(g, x - 8, Y - 26, 17, 2, shade(cloth, -0.12)); disc(g, x - 2, Y - 29, 2, 2, TRIM); box(g, x - 3, Y - 30, 2, 2, "#5affd0");
}

// ---------- telhado ----------

/** Onde cada coisa fica, em pontos do desenho. Em tela estreita sobra o carrinho, com o time na frente dele. */
export function spots(width: number, vh: number, /** Faixa da direita coberta por abas ou gaveta. */ cover = 0) {
  const vw = width - cover, wide = vw >= 350, mid = vw >= 250, floor = vh - 44;
  // árvore encostada na esquerda e carrinho na direita: o que sobra no meio é do placar, do time e do botão de começar
  const spare = Math.max(0, vw - 362), shop = vw - STALL.w - 28 - Math.round(spare * 0.16), tree = 50 + Math.round(spare * 0.12);
  return wide ? { floor, tree, team: Math.round((tree + 26 + shop + 20) / 2), shop }
    : mid ? { floor, tree: null, team: Math.round(vw * 0.2), shop: vw - STALL.w - 26 } : { floor, tree: null, team: Math.round(vw * 0.36), shop: Math.round((vw - STALL.w - 22) / 2) };
}

/** A cidade ao longe. Entre ela e o telhado é que passa o que voa. */
function skyline(g: G, vw: number, vh: number, floor: number) { g.drawImage(night(vw, vh), 0, 0); mist(g, 0, floor - 66, vw, 50, "#0a161c", 0, 0.8); }
function rooftop(g: G, vw: number, vh: number, floor: number) {
  const top = floor - 16;
  // mureta e chão de laje
  box(g, 0, top - 14, vw, 16, "#2a2430"); box(g, 0, top - 16, vw, 3, "#4a4150"); box(g, 0, top - 16, vw, 1, "#6a5e70");
  for (let c = 0; c * 14 < vw; c++) for (let r = 0; r < 2; r++) box(g, c * 14 + r * 7, top - 12 + r * 6, 12, 5, shade("#332b38", noise(c * 5 + r) * 0.16 - 0.06));
  box(g, 0, top + 2, vw, vh, "#231f29"); mist(g, 0, top + 2, vw, 10, "#0e0c12", 0.8, 0);
  for (let i = 0; i < vw / 16; i++) { const x = noise(i * 3 + 5) * vw, y = top + 6 + noise(i * 7 + 2) * (vh - top - 8); box(g, x, y, 5 + noise(i) * 14, 1, "#2f2936"); if (i % 3 === 0) box(g, x + 3, y + 2, 4, 1, "#1a171f"); }
  // chaminé e antena no fundo
  for (let i = 0, x = 12; x < vw; i++, x += 120 + noise(i) * 60) { box(g, x, top - 30, 12, 15, "#2e2430"); box(g, x - 1, top - 32, 14, 3, "#4a3c48"); box(g, x + 60, top - 44, 1, 28, "#1a2a30"); for (const v of [42, 37, 32]) box(g, x + 55, top - v, 11, 1, "#1a2a30"); }
}

/** Céu, o que voa nele e o telhado na frente. Sem `t`, nada voa. */
function backdrop(g: G, vw: number, vh: number, floor: number, t: number | null) {
  g.drawImage(kept(`sky|${vw}x${vh}|${floor}`, vw, vh, (c) => skyline(c, vw, vh, floor)), 0, 0);
  if (t !== null) skyLife(g, vw, floor - 16, t);
  g.drawImage(kept(`roof|${vw}x${vh}|${floor}`, vw, vh, (c) => rooftop(c, vw, vh, floor)), 0, 0);
}

const APPLES = [[-32, -76], [-15, -92], [10, -82], [33, -82], [2, -112], [24, -101], [-26, -100]] as const;
/** Com o ponteiro em cima, a copa balança de leve, as maçãs acendem uma depois da outra e caem umas folhas. */
function swayTree(g: G, x: number, y: number, t: number, heat: number) {
  const img = kept("tree", 124, 130, appleTree), CROWN = 72, BAND = 6, lean = (row: number) => (t ? Math.round(Math.sin(t * 2.6 - row * 0.03) * 1.5 * heat * (1 - row / CROWN)) : 0);
  if (!heat) { g.drawImage(img, x, y); return; }
  for (let row = 0; row < CROWN; row += BAND) g.drawImage(img, 0, row, 124, BAND, x + lean(row), y + row, 124, BAND);
  g.drawImage(img, 0, CROWN, 124, 130 - CROWN, x, y + CROWN, 124, 130 - CROWN);
  APPLES.forEach(([dx, dy], i) => glow(g, x + 62 + dx + lean(128 + dy), y + 128 + dy, 11, "#ff6a4a", heat * (0.4 + Math.sin(t * 3 - i * 0.9) * 0.25)));
  if (t) for (let i = 0; i < 4; i++) { const k = (t * 0.28 + i * 0.27) % 1; g.globalAlpha = heat * Math.min(1, (1 - k) * 3) * Math.min(1, k * 8); box(g, x + 24 + noise(i * 7 + 3) * 76 + Math.sin(k * 9 + i) * 5, y + 46 + k * 72, 3, 2, i % 2 ? "#4a9a80" : "#33786a"); g.globalAlpha = 1; }
}

/** A macieira, num vaso de tábuas. */
function appleTree(g: G) {
  const x = 62, y = 128, bark = "#6b4a38", limb = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let i = 0; i <= n; i++) { const k = i / n, w = w0 + (w1 - w0) * k, px = x0 + (x1 - x0) * k + Math.sin(k * 5) * 1.5, py = y0 + (y1 - y0) * k; box(g, px - w / 2, py, w, 2, bark); box(g, px - w / 2, py, Math.max(1, w / 4), 2, "#94664c"); box(g, px + w / 2 - w / 4, py, Math.max(1, w / 4), 2, "#3f2a24"); } };
  // copa em três massas, a de trás mais escura
  for (const [dx, dy, rx, ry, c] of [[-26, -84, 24, 17, "#17342f"], [26, -86, 25, 18, "#17342f"], [0, -100, 30, 20, "#17342f"], [-24, -87, 20, 13, "#22534a"], [24, -90, 21, 14, "#22534a"], [0, -104, 25, 15, "#22534a"], [-27, -91, 13, 7, "#33786a"], [20, -95, 14, 7, "#33786a"], [-3, -110, 17, 7, "#33786a"]] as const) disc(g, x + dx, y + dy, rx, ry, c);
  for (let i = 0; i < 70; i++) { const a = noise(i) * 6.28, r = Math.sqrt(noise(i + 90)), px = x + Math.cos(a) * r * 46, py = y - 95 + Math.sin(a) * r * 24; box(g, px, py, 3, 1, i % 3 ? "#1b3f38" : "#4a9a80"); }
  limb(x, y - 16, x - 1, y - 62, 13, 8); limb(x - 1, y - 58, x - 24, y - 84, 6, 2); limb(x, y - 60, x + 25, y - 86, 6, 2); limb(x, y - 62, x + 3, y - 100, 6, 2); limb(x - 12, y - 72, x - 30, y - 74, 3, 1);
  for (const [dx, w] of [[-9, 5], [7, 6]]) box(g, x + dx, y - 20, w, 4, bark);
  for (const [dx, dy] of APPLES) { disc(g, x + dx, y + dy, 4, 4, "#7d1f28"); disc(g, x + dx, y + dy, 3, 3, "#cf3a34"); box(g, x + dx - 2, y + dy - 2, 2, 2, "#ff9c86"); box(g, x + dx, y + dy - 6, 1, 3, "#94664c"); }
  // vaso
  taper(g, x, y - 17, 46, 40, 17, "#5a3a24"); for (let i = 0; i < 6; i++) box(g, x - 20 + i * 7, y - 15, 1, 14, "#3a2418"); box(g, x - 25, y - 19, 50, 4, "#7c5232"); box(g, x - 25, y - 19, 50, 1, "#b07c4a"); box(g, x - 21, y - 9, 42, 2, "#8a8a90");
}

/** O letreiro fica no meio, embaixo do time, sem encostar na placa da macieira. */
export const startAt = (s: ReturnType<typeof spots>, z: ReturnType<typeof signSizes>) => Math.max(Math.round((s.tree ?? 0) + z.tree.w / 2 + z.start.w / 2) + 5, s.team);

export type HideoutView = { skins: HeroSkin[]; formation?: Formation; roles: { position: string }[]; sign: Sign; calm: boolean; cover: number; /** `false` quando o time está em outro lugar. */ team?: boolean; /** Fundo transparente, para o OBS: só o chão, a macieira, as luzes e o time. */ clear?: boolean; /** Placas do cenário; no celular os botões ficam embaixo dele. */ signs?: Signs };
export type Spot = "start" | "tree" | "shop" | "rank" | "goals" | "chest" | "team" | "next";
/** Um contrato do dia no quadro: 0 em andamento, 1 pronto para receber e 2 pago. */
export type Deal = 0 | 1 | 2;
export type Signs = { /** Nome do cenário ao lado, na placa em seta. */ next?: string; start: string; tree: string; /** Pontos para gastar, já escritos. */ points?: string; board: Sign; /** Itens no baú, o nome dele e quanto já tem. */ chest: { items: number; label: Sign }; /** A tábua dos contratos, embaixo do placar. */ goals: { label: Sign; deals: Deal[] }; /** Pixels da tela por ponto do desenho: o placar é medido em pixels. */ dot: number; /** De 0 a 1, o quanto cada lugar está aceso pelo ponteiro ou pelo foco. */ heat: Record<Spot, number> };

export const MEDALS = ["#ffd86b", "#d5dde6", "#d99a6c"];
/** Medidas do placar em pixels da tela: a lista é escrita na letra do site, por cima do desenho. */
export const RANK_HEAD = 30, RANK_ROW = 20, RANK_FOOT = 30;
/** Canto do título da tela, em pixels. */
const TITLE = { w: 350, h: 124 };
/** Quanto o canto de baixo do placar entra atrás da copa da macieira, em pontos: dá a profundidade sem cobrir nenhum nome. */
const TUCK = 2, CANOPY = 60;
/** Onde fica o placar da semana, em pontos: ao lado do título e acima da seta do carrinho, com o canto de baixo atrás da macieira. Sem espaço ali, desce para baixo do título, entre a macieira e a seta; sem espaço para ler, some. */
export function boardAt(s: ReturnType<typeof spots>, dot: number) {
  if (s.tree === null) return null;
  const low = s.floor - 60 - PLANK, rows = Math.min(10, Math.floor((low * dot - 10 - RANK_HEAD - RANK_FOOT) / RANK_ROW)), h = Math.ceil((RANK_HEAD + rows * RANK_ROW + RANK_FOOT) / dot);
  if (rows < 3) return null;
  const put = (from: number, to: number, top: number) => { const w = Math.min(to - from, Math.round(320 / dot)), y = Math.min(Math.ceil(top / dot), low - h); return w * dot < 200 ? null : { x: Math.round((from + to - w) / 2), y, w, h, rows }; };
  const free = Math.ceil(38 / dot) + h < s.floor - 96;
  // o placar termina antes da seta de neon, com um respiro
  const side = s.shop + 20 + ARROW - 8, high = put(Math.max(s.tree + (free ? 20 : 47), Math.ceil(TITLE.w / dot)), free ? s.shop + 10 : side, 38);
  if (high && free) {
    // abaixo do título ele pode ir para a esquerda até a borda da copa; se não couber tão baixo, fica ao lado do título
    const under = Math.ceil(TITLE.h / dot);
    const left = s.tree + CANOPY - TUCK, w = Math.min(high.w, side - left);
    return under <= low - h && w * dot >= 200 ? { ...high, x: left, w, y: under } : high;
  }
  return high ?? put(s.tree + 47, side, TITLE.h);
}
/** Altura da tábua dos contratos, pendurada no andaime do placar. */
export const PLANK = 21;
export const plankAt = (b: NonNullable<ReturnType<typeof boardAt>>) => ({ x: b.x, y: b.y + b.h + 3, w: b.w, h: PLANK - 3 });
/** Os contratos do dia: três papéis pregados na tábua. O pronto brilha, e o pago leva o carimbo verde. */
function plank(g: G, { x, y, w, h }: ReturnType<typeof plankAt>, { label, deals }: Signs["goals"], heat: number, beat: number) {
  const lit = heat > 0.5, ready = deals.includes(1);
  for (const px of [x + 10, x + w - 12]) box(g, px, y - 4, 1, 5, "#8a8a90");
  box(g, x - 1, y - 1, w + 2, h + 2, "#0a0708"); box(g, x, y, w, h, lit ? "#a8703e" : "#7c4e28"); box(g, x, y, w, 1, lit ? "#ffe0a0" : "#c08a4e"); box(g, x, y + h - 2, w, 2, "#3f2616");
  for (let i = 0; i < w / 14; i++) box(g, x + 3 + noise(i * 5 + 1) * (w - 18), y + 3 + noise(i + 4) * (h - 7), 6 + noise(i) * 8, 1, "#5f3a1e");
  deals.forEach((deal, i) => {
    const px = x + 5 + i * 13, py = y + 2 + (i % 2), hop = deal === 1 && beat ? Math.round(Math.abs(Math.sin(beat * 3 + i))) : 0;
    if (deal === 1) glow(g, px + 5, py + 6, 12, "#ffd35a", 0.55 + Math.sin(beat * 3 + i) * 0.15);
    box(g, px - 1, py - 1 - hop, 12, 14, "#0a0708"); box(g, px, py - hop, 10, 12, deal === 2 ? "#b8a888" : "#f4e6c4"); box(g, px + 4, py - 1 - hop, 2, 2, "#d8404a");
    for (const [v, l] of [[3, 7], [5, 5]]) box(g, px + 1, py + v - hop, l, 1, "#8a7452");
    box(g, px + 5, py + 7 - hop, 4, 4, deal === 2 ? "#3f9a5c" : deal === 1 ? "#f0b83a" : "#c9b58a"); if (deal) box(g, px + 6, py + 8 - hop, 2, 2, deal === 2 ? "#b8ffd0" : "#fff3c0");
  });
  const from = x + 5 + deals.length * 13 + 3, one = labelWidth(label[0], "text") + labelWidth(label[1], "text") + 8 <= x + w - 5 - from;
  if (one) { pixelLabel(g, label[0], from, y + 9, "text", lit ? "#ffe6a8" : "#ffefd7", 1, "left"); pixelLabel(g, label[1], x + w - 5, y + 9, "text", ready ? "#ffd66e" : "#d8b88a", 1, "right"); }
  else pixelLabel(g, ready ? label[1] : label[0], (from + x + w - 3) / 2, y + 9, "text", ready ? "#ffd66e" : "#ffefd7");
}
/** Placar da semana num andaime: tábua escura com moldura de latão. Os nomes vêm por cima, na tela. */
function rankBoard(g: G, { x, y, w, h }: NonNullable<ReturnType<typeof boardAt>>, floor: number, dot: number, lit: boolean) {
  const legs = floor - 30 - y - h, head = Math.round(RANK_HEAD / dot), foot = Math.round(RANK_FOOT / dot);
  for (const px of [x + 10, x + w - 13]) { box(g, px, y + h, 3, legs, "#17121a"); box(g, px, y + h, 1, legs, "#4a3c48"); }
  for (let i = 0; i < 16; i++) { const k = i / 16; for (const px of [x + 12 + k * (w - 24), x + w - 12 - k * (w - 24)]) box(g, px, y + h + 2 + k * (legs - 4), 3, 1, "#2e2430"); }
  box(g, x - 1, y - 1, w + 2, h + 2, "#0a0708"); box(g, x, y, w, h, lit ? "#f0c068" : "#b07a30"); box(g, x, y, w, 1, "#ffe6a8"); box(g, x, y + h - 1, w, 1, "#5a3a1c"); box(g, x + 1, y + 1, w - 2, h - 2, "#0a0708");
  box(g, x + 2, y + 2, w - 4, h - 4, "#1f1216"); box(g, x + 2, y + 2, w - 4, head - 3, "#5c1c22"); mist(g, x + 2, y + 2, w - 4, head - 3, "#8a2f2a", 0.8, 0);
  box(g, x + 2, y + head - 1, w - 4, 1, "#d9a040"); box(g, x + 2, y + h - foot + 1, w - 4, 1, "#7c4e28");
}

/** Tapete e o time, na formação em que ele vai lutar. `step` é para onde ele anda: -1, 0 ou 1. */
export function drawTeam(g: G, cx: number, floor: number, t: number, v: Pick<HideoutView, "skins" | "formation" | "roles" | "calm">, heat = 0, step = 0) {
  const beat = v.calm ? 0 : t, seats = SEATS[v.formation?.key ?? "1-1-1"], across = seats.map((q) => q.x).sort((a, b) => a - b), order = orderOf(v.roles, v.formation), rowY = [floor + 1, floor + 8, floor + 15];
  if (!step) pool(g, cx, floor + 10, 58, 13, "#ffb347", 0.42 + heat * 0.3);
  // primeiro os cenários das cartas especiais, depois os bonecos: o de um nunca cobre o vizinho
  const stood = order.map((slot, i) => ({ slot, ...seats[i] })).sort((a, b) => a.row - b.row).map(({ slot, x: at, row }) => {
    const skin = v.skins[slot], x = cx + (across.indexOf(at) - 1) * SIDE, y = rowY[row], art = artOf(skin.hero), wide = art?.wide ?? 10, tall = art?.tall ?? 36;
    const around = step ? null : halo(g, glow, skin, x, y, tall, wide, beat + slot * 3, 1, 0, sceneTurn(v.skins, slot, v.calm ? 3 : beat));
    around?.back();
    return { slot, skin, x, y, art, wide, around };
  });
  stood.forEach(({ slot, skin, x, y, art, wide, around }) => {
    g.globalAlpha = 0.45; box(g, x - wide, y - 1, wide * 2, 3, "#000"); box(g, x - wide + 3, y - 2, wide * 2 - 6, 5, "#000"); g.globalAlpha = 1;
    const pose = step ? "run" : "idle", frame = step ? Math.floor(beat * 9 + slot) : 0;
    const spr = art && skin.hero ? artSprite(skin.hero, pose, step ? frame : Math.floor(beat * 4 + slot * 1.3) % 4, skin.wear) : heroSprite(skin.look, pose, step ? frame : Math.floor(beat * 2.4 + slot * 0.5));
    if (step < 0) { g.save(); g.translate(Math.round(x), 0); g.scale(-1, 1); g.drawImage(spr.img, -spr.fx, y - spr.fy); g.restore(); } else g.drawImage(spr.img, x - spr.fx, y - spr.fy);
    around?.front(art && spr);
  });
}

/** Um quadro do Esconderijo. */
export function drawHideout(g: G, vw: number, vh: number, t: number, v: HideoutView) {
  const s = v.clear ? { ...spots(vw, vh), tree: 62, team: Math.round(vw * 0.6) } : spots(vw, vh, v.cover), beat = v.calm ? 0 : t;
  g.save(); if (v.clear) { g.beginPath(); g.rect(0, s.floor - 8, vw, vh); g.clip(); }
  backdrop(g, vw, vh, s.floor, v.calm ? null : t); g.restore();
  // varal de lâmpadas de ponta a ponta
  const n = Math.ceil(vw / 22);
  if (!v.clear) {
    for (let x = 0; x < vw; x++) box(g, x, s.floor - 150 + Math.sin(((x % 88) / 88) * Math.PI) * 9, 1, 1, "#1a1418");
    for (let i = 0; i <= n; i++) { const x = i * 22 + 11, y = s.floor - 148 + Math.sin(((x % 88) / 88) * Math.PI) * 9, on = v.calm || noise(i + Math.floor(t * 0.7)) > 0.06; box(g, x - 1, y, 3, 3, on ? "#ffe2a0" : "#6b4a2c"); if (on) glow(g, x, y + 1, 12, "#ffb347", 0.32); }
  }

  const board = v.signs && boardAt(s, v.signs.dot);
  if (board && v.signs) {
    const { dot, heat } = v.signs, lit = heat.rank > 0.5;
    g.drawImage(kept(`rank|${JSON.stringify([board, dot, lit, vw, vh])}`, vw, vh, (c) => rankBoard(c, board, s.floor, dot, lit)), 0, 0);
    // duas luminárias de braço em cima dele
    plank(g, plankAt(board), v.signs.goals, heat.goals, beat);
    for (const k of [0.24, 0.76]) { const lx = Math.round(board.x + board.w * k); box(g, lx, board.y - 6, 1, 6, "#2a1c18"); box(g, lx - 3, board.y - 8, 7, 3, "#4a3c48"); box(g, lx - 2, board.y - 5, 5, 1, "#fff0b8"); glow(g, lx, board.y + 6, 34, "#ffb84a", 0.26 + heat.rank * 0.16); }
  }
  if (s.tree !== null) {
    glow(g, s.tree, s.floor - 74, 74, "#cf3a34", 0.15 + Math.sin(beat * 1.4) * 0.03);
    swayTree(g, s.tree - 62, s.floor - 126, beat, v.signs?.heat.tree ?? 0);
    // a maçã de cima brilha
    glow(g, s.tree + 2, s.floor - 110, 14, "#ff5a4a", 0.5 + Math.sin(beat * 2.2) * 0.15);
  }
  if (!v.clear) stall(g, s.shop, s.floor + 2, t, v.sign, { calm: v.calm, look: (v.signs?.heat.shop ?? 0) > 0.5 ? 0 : -1, heat: v.signs?.heat.shop });

  if (v.team !== false) drawTeam(g, s.team, s.floor, t, v, v.signs?.heat.team);
  if (v.signs) {
    const { heat, points, board } = v.signs, z = signSizes(v.signs);
    if (s.tree !== null) {
      const { items, label } = v.signs.chest, x = chestAtSpot(s, z, vw);
      pool(g, x, s.floor + 37, 30, 6, "#ffb347", items ? 0.4 : 0.2);
      hoard(g, x, s.floor + BASE - 1, beat, items);
      drawChest(g, x, s.floor + BASE - 1, beat, { items, lit: heat.chest > 0.5, peek: heat.chest });
      tag(g, x, s.floor + BASE - 6, label[1], items);
      // o nome só aparece com o ponteiro em cima
      if (heat.chest > 0.5) { const w = labelWidth(label[0], "text") + 10, y = s.floor + BASE - 41; box(g, x - w / 2 - 1, y - 1, w + 2, 14, "#0a0708"); box(g, x - w / 2, y, w, 12, "#6b4426"); box(g, x - w / 2, y, w, 1, "#ffe0a0"); pixelLabel(g, label[0], x, y + 6, "text", "#ffefd7"); }
      counter(g, s.shop + 94, s.floor - 28, board, heat.shop > 0.5);
    }
    if (s.tree !== null) stake(g, s.tree, s.floor + STAKE, z.tree.w, z.tree.h, points ? [v.signs.tree, points] : [v.signs.tree], heat.tree > 0.5, !!points);
    marquee(g, startAt(s, z), s.floor + BASE, z.start.w, z.start.h, v.signs.start, t, v.calm, heat.start);
    if (v.signs.next) pointer(g, vw - 4, s.floor + BASE, v.signs.next, 1, heat.next, beat);
  }
}
/** Placa em forma de seta para o outro cenário. `x` é a ponta de fora: a direita, com `way` 1, ou a esquerda. */
export function pointer(g: G, x: number, y: number, text: string, way: 1 | -1, heat: number, beat: number) {
  const w = pointerW(text), h = 22, l = way > 0 ? x - w : x, top = y - h - 1, lit = heat > 0.5, tip = 11, sway = Math.round(Math.sin(beat * 4) * heat);
  glow(g, l + w / 2, top + h / 2, w * 0.7, "#ffb347", 0.16 + heat * 0.24);
  for (const dx of [way > 0 ? 8 : tip + 6, way > 0 ? w - tip - 9 : w - 11]) box(g, l + dx, top + 4, 3, h - 2, "#3a2418");
  // a ponta sai da própria tábua, com contorno e fio de luz em cima
  for (let r = -1; r <= h - 4; r++) {
    const k = Math.abs(r - (h - 5) / 2) / ((h - 5) / 2), cut = Math.round(Math.min(1, k) * tip), x0 = l + (way < 0 ? cut : 0) + sway, x1 = l + w - (way > 0 ? cut : 0) + sway, edge = r < 0 || r > h - 5;
    box(g, x0 - 1, top + r, x1 - x0 + 2, 1, "#0a0708"); if (!edge) box(g, x0, top + r, x1 - x0, 1, r === 0 ? "#ffe0a0" : r > h - 7 ? "#3f2616" : lit ? "#a8703e" : "#7c4e28");
  }
  pixelLabel(g, text, l + (w + (way < 0 ? tip : -tip)) / 2 + sway, top + 6, "text", lit ? "#ffe6a8" : "#ffefd7");
}
export const pointerW = (text: string) => labelWidth(text, "text") + 26;

/** Linha do chão em que todas as placas de baixo se apoiam, a partir do piso do time. */
export const BASE = 41;
/** A placa das habilidades fica encostada no vaso da macieira, acima da linha das outras. */
export const STAKE = 23;
/** Pontos entre um herói e o vizinho: parados, os três ficam juntos, na ordem da formação. */
export const SIDE = 30;
/** Meia largura do baú com o que se junta em volta dele. */
export const CHEST_HALF = 26;
/** O meio do baú, na calçada da frente do carrinho, entre o letreiro de começar e a seta da Oficina, sem encostar em nenhum dos dois. */
export function chestAtSpot(s: ReturnType<typeof spots>, z: ReturnType<typeof signSizes>, vw: number) {
  const from = startAt(s, z) + z.start.w / 2 + 3 + CHEST_HALF, to = vw - 4 - z.next - 3 - CHEST_HALF;
  return Math.round(to < from ? (from + to) / 2 : Math.max(from, Math.min(to, s.shop + 94)));
}
/** O que o time vai trazendo se junta em volta do baú: um saco de moedas, uma espada com um rolo e, cheio, joias pelo chão. */
function hoard(g: G, x: number, y: number, t: number, items: number) {
  if (items >= 6) {
    box(g, x + 19, y - 21, 3, 17, "#0a0708"); box(g, x + 20, y - 20, 1, 13, "#dfe4ee"); box(g, x + 17, y - 8, 7, 2, "#d9a040"); box(g, x + 20, y - 6, 1, 5, "#7a2a30");
    box(g, x + 18, y - 4, 9, 5, "#0a0708"); box(g, x + 19, y - 3, 7, 3, "#f4e6c4"); box(g, x + 22, y - 3, 1, 3, "#d8404a");
  }
  if (items >= 3) {
    disc(g, x - 21, y - 4, 6, 5, "#0a0708"); disc(g, x - 21, y - 4, 5, 4, "#a8742e"); disc(g, x - 22, y - 5, 2, 2, "#d9a860"); box(g, x - 23, y - 11, 5, 3, "#0a0708"); box(g, x - 22, y - 10, 3, 2, "#c99a5b"); box(g, x - 23, y - 8, 5, 1, "#d8404a");
    for (const [u, v] of [[-14, -1], [-27, 0], [-16, 0]]) box(g, x + u, y + v, 2, 1, "#ffd35a");
  }
  if (items >= 10) for (const [u, v, c] of [[-17, 1, "#5affd0"], [14, 1, "#ff6a7a"], [27, 0, "#8ab8ff"], [6, 2, "#ffd35a"], [-5, 2, "#ffd35a"]] as const) { box(g, x + u - 1, y + v - 1, 4, 4, "#0a0708"); box(g, x + u, y + v, 2, 2, c); if (t && Math.floor(t * 2 + u) % 5 === 0) box(g, x + u, y + v, 1, 1, "#ffffff"); }
}
/** A plaqueta de latão na frente do baú, com quanto ele já tem. */
function tag(g: G, x: number, y: number, text: string, items: number) {
  const w = labelWidth(text, "text") + 6, l = Math.round(x - w / 2);
  box(g, l - 1, y - 6, w + 2, 12, "#0a0708"); box(g, l, y - 5, w, 10, "#b07a30"); box(g, l, y - 5, w, 1, "#ffe6a8"); box(g, l + 1, y - 4, w - 2, 8, "#2a1614");
  pixelLabel(g, text, l + w / 2, y, "text", items ? "#ffd66e" : "#c9b58a");
}
/** Quando a loja muda, escrito na frente do balcão. Uma linha se couber, senão duas. */
function counter(g: G, x: number, y: number, words: Sign, lit: boolean) {
  const [a, b] = words.map((s) => labelWidth(s, "text")), one = a + b + 5 <= 134, w = (one ? a + b + 5 : Math.max(a, b)) + 12, h = one ? 15 : 25, l = Math.round(x - w / 2), top = Math.round(y - h / 2);
  box(g, l - 1, top - 1, w + 2, h + 2, "#0a0708"); box(g, l, top, w, h, lit ? "#f0c068" : "#b07a30"); box(g, l, top, w, 1, "#ffe6a8"); box(g, l + 1, top + 1, w - 2, h - 2, lit ? "#6b2a24" : "#3d1a18");
  if (one) { pixelLabel(g, words[0], l + 6, top + 6, "text", "#ffefd7", 1, "left"); pixelLabel(g, words[1], l + w - 6, top + 6, "text", "#ffd66e", 1, "right"); }
  else { pixelLabel(g, words[0], x, top + 6, "text", "#ffefd7"); pixelLabel(g, words[1], x, top + 16, "text", "#ffd66e"); }
}
/** Chão embaixo do carrinho, na tela da loja. */
export const FRONT = 22;
/** Tamanho de cada placa, pelo texto dela. */
export function signSizes(s: Pick<Signs, "start" | "tree" | "points" | "next">) {
  const w = (a: string) => labelWidth(a, "text");
  return { start: { w: w(s.start) + 46, h: 23 }, tree: { w: Math.max(w(s.tree), w(s.points ?? "")) + 18, h: s.points ? 32 : 20 }, next: s.next ? pointerW(s.next) : 0 };
}
/** Placa de tábuas fincada no chão. (x, y) é o meio da base. */
export function stake(g: G, x: number, y: number, w: number, h: number, lines: string[], lit: boolean, gold: boolean, /** Pregada na parede, sem os pés. */ nailed = false) {
  const l = Math.round(x - w / 2), top = y - h, face = gold ? "#8a5a22" : "#6b4426";
  if (!nailed) for (const dx of [6, w - 9]) { box(g, l + dx, top + 3, 3, h, "#3a2418"); box(g, l + dx, top + 3, 1, h, "#7c5232"); }
  box(g, l - 1, top - 1, w + 2, h - 3, "#0a0708"); box(g, l, top, w, h - 5, lit ? shade(face, 0.22) : face); box(g, l, top, w, 1, lit ? "#ffe0a0" : "#c08a4e"); box(g, l, top + h - 7, w, 2, "#3f2616");
  const rows = lines.length; if (rows > 1) { box(g, l, top + 13, w, 1, "#3f2616"); box(g, l, top + 14, w, 1, "#9a6a3c"); }
  for (let i = 0; i < w / 12; i++) box(g, l + 3 + noise(i * 3 + w) * (w - 16), top + 2 + noise(i + 8) * (h - 11), 5 + noise(i) * 7, 1, shade(face, -0.2));
  for (const dx of [2, w - 4]) box(g, l + dx, top + 2, 2, 2, "#d9a040");
  lines.forEach((t, i) => pixelLabel(g, t, x, top + 6 + i * 13, "text", i === rows - 1 && gold ? "#ffd66e" : "#ffefd7"));
  if (gold) glow(g, x, top + h / 2, w * 0.6, "#ffc04a", 0.22);
}
/** Letreiro de começar: a peça mais acesa da cena, com lâmpadas correndo em volta. */
function marquee(g: G, x: number, y: number, w: number, h: number, text: string, t: number, calm: boolean, heat: number) {
  const l = Math.round(x - w / 2), top = y - h;
  glow(g, x, top + h / 2, w * 0.72, "#ffb347", 0.36 + heat * 0.24);
  for (const dx of [8, w - 11]) box(g, l + dx, y - 2, 3, 3, "#3a2418");
  box(g, l - 1, top - 1, w + 2, h, "#0a0708"); box(g, l, top, w, h - 2, "#d9a040"); box(g, l, top, w, 1, "#fff0c0"); box(g, l, top + h - 3, w, 1, "#8a5c26"); box(g, l + 5, top + 4, w - 10, h - 10, "#0a0708"); box(g, l + 6, top + 5, w - 12, h - 12, heat > 0.5 ? "#a83428" : "#7d1f28"); mist(g, l + 6, top + 5, w - 12, h - 12, "#3d0f18", 0, 0.7);
  const n = Math.round(w / 8); for (let i = 0; i < n; i++) for (const v of [2, h - 5]) { const on = calm || heat > 0.5 || (Math.floor(t * 4) + i + (v > 2 ? 1 : 0)) % 3 !== 0, bx = Math.round(l + ((i + 0.5) / n) * w); box(g, bx - 1, top + v, 2, 1, on ? "#fffbe0" : "#8a4a1c"); }
  pixelLabel(g, text, x - 6, top + 9, "text", "#ffe6a8");
  // seta apontando para a rua
  const ax = l + w - 19 + (calm ? 0 : Math.round(Math.sin(t * 4) * (0.8 + heat) + 0.5)), ay = top + 10; box(g, ax, ay - 1, 6, 3, "#ffe6a8"); for (let i = 0; i < 4; i++) box(g, ax + 5 + i, ay - 3 + i, 1, 7 - i * 2, "#ffe6a8");
}

/** O carrinho de perto, para a tela da loja: cabe a frente toda, com um pedaço do telhado. */
export function drawShopfront(g: G, vw: number, vh: number, t: number, o: { sign: Sign; calm: boolean; talk: boolean }) {
  const floor = vh - FRONT;
  backdrop(g, vw, vh, floor, null);
  pool(g, vw / 2, floor + 6, Math.round(vw * 0.45), 14, "#ffb347", 0.35);
  stall(g, Math.round((vw - STALL.w - 22) / 2), floor + 4, t, o.sign, { calm: o.calm, talk: o.talk });
}

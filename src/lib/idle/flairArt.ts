import type { AnyBg, Front } from "./front";
import { SCENES, type SceneKey } from "./places";
import { type Bg, type CardFx, type CardMount, type FlairId, type PhotoFrame, type PlaceBg, flair } from "./flair";
import { airOf, smoke } from "./flairAir";
import { drawAt, vortexNight } from "./flairNight";
import { drawMount, shield, type Outline } from "./flairMount";
import { SCENE_BGS, type Back, type SceneBg } from "./flairScenes";
import { glow } from "./render";
import { sceneArt } from "./sceneActs";
import { GROUND, TILE, VIEW_H, box, bricks, disc, floor, lamp, layer, mist, noise, stroke, taper, tower, type Layer, type Scene } from "./scenes";
import { tree } from "./scenesNew";
import { iconOf, shade } from "./sprites";

/** Desenho das peças de perfil: fundos, efeitos em volta da carta e molduras da foto. Tudo sai de `t`: com `t` parado, é uma imagem só. */
type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

// ---------- fundos ----------

const sky = (g: G, top: string, low: string) => { for (let y = 0; y < GROUND; y++) { const k = y / GROUND; box(g, 0, y, TILE, 1, k < 0.5 ? shade(top, k * 0.5) : shade(low, (k - 1) * 0.5)); } mist(g, 0, GROUND * 0.35, TILE, GROUND * 0.3, low, 0, 0.9); };
const stars = (g: G, n: number, seed: number, c = "#cfd8ff") => { for (let i = 0; i < n; i++) box(g, noise(i + seed) * TILE, noise(i * 3 + seed) * 90, 1, 1, i % 4 ? c : "#ffffff"); };
/** Caixa-d'água de telhado. */
function tank(g: G, x: number, y: number, k = 1) {
  for (const dx of [-8, 7]) box(g, x + dx * k, y - 14 * k, 2, 14 * k, "#1a1220");
  stroke(g, x - 8 * k, y - 12 * k, x + 8 * k, y - 1, 1, "#1a1220"); stroke(g, x + 8 * k, y - 12 * k, x - 8 * k, y - 1, 1, "#1a1220");
  box(g, x - 10 * k, y - 32 * k, 20 * k, 19 * k, "#5a3a30"); for (let i = 0; i < 20 * k; i += 4) box(g, x - 10 * k + i, y - 32 * k, 1, 19 * k, "#3a2422"); box(g, x - 10 * k, y - 32 * k, 2, 19 * k, "#8a5c44");
  for (const dy of [28, 20]) box(g, x - 10 * k, y - dy * k, 20 * k, 1, "#2a1a1c"); taper(g, x, y - 41 * k, 2, 24 * k, Math.round(9 * k), "#3c2a34"); box(g, x - 1, y - 43 * k, 2, 2, "#8a7a8a");
}
const OWN: Record<Exclude<Bg, "maelstrom" | SceneBg>, () => Layer[]> = {
  roof: () => [
    layer(0.12, (g) => { sky(g, "#1a1440", "#c85a6a"); stars(g, 40, 9); disc(g, 268, 40, 22, 22, "#ffe6b0"); disc(g, 261, 35, 5, 4, "#f0c890"); disc(g, 276, 48, 4, 3, "#f0c890"); for (let i = 0; i < 9; i++) { const x = noise(i * 7 + 2) * TILE, y = 64 + noise(i) * 34; disc(g, x, y, 26 + noise(i * 3) * 18, 3, "#8a3a5c"); disc(g, x + 8, y - 2, 14, 2, "#e88a7a"); } }),
    layer(0.3, (g) => { for (let i = 0; i < 13; i++) tower(g, i * 30 - 3, 28, 46 + noise(i * 5 + 1) * 48, i % 2 ? "#2c1c42" : "#38224c", "#ffc87a", i + 610, { cap: i % 4 === 1, on: 0.4 }); mist(g, 0, 96, TILE, 46, "#8a3a5c", 0, 0.55); }),
    layer(0.6, (g) => {
      for (const [x, w, h, c] of [[0, 118, 44, "#5a2c34"], [128, 96, 62, "#4a2a3e"], [236, 140, 36, "#63323a"]] as const) { bricks(g, x, GROUND - h, w, h, c); box(g, x - 3, GROUND - h - 5, w + 6, 6, shade(c, 0.24)); box(g, x - 3, GROUND - h - 5, w + 6, 1, shade(c, 0.5)); for (let k = 0; k * 22 < w - 20; k++) { const lit = noise(k + x) > 0.4; box(g, x + 9 + k * 22, GROUND - h + 10, 12, 16, shade(c, 0.3)); box(g, x + 11 + k * 22, GROUND - h + 12, 8, 13, lit ? "#ffd08a" : "#1a1226"); box(g, x + 14 + k * 22, GROUND - h + 12, 1, 13, "#2a1a24"); } }
      tank(g, 52, GROUND - 49, 1.25); tank(g, 330, GROUND - 41, 0.95);
      // letreiro, chaminés e varal
      for (const x of [146, 206]) box(g, x, GROUND - 92, 2, 27, "#1a1220"); box(g, 138, GROUND - 96, 78, 18, "#160e1e"); [[7, 4, 4, 4, 7], [7, 5, 7, 5, 5], [7, 5, 6, 5, 5], [6, 5, 5, 5, 6], [7, 4, 7, 1, 7]].forEach((rows, i) => rows.forEach((bits, r) => { for (let b = 0; b < 3; b++) if (bits & (4 >> b)) box(g, 153 + i * 10 + b * 2, GROUND - 92 + r * 2, 2, 2, r ? "#ff6a8a" : "#ffc0d0"); })); glow(g, 177, GROUND - 87, 46, "#ff6a8a", 0.4);
      for (const x of [252, 268]) { box(g, x, GROUND - 58, 8, 17, "#7a4038"); box(g, x - 1, GROUND - 60, 10, 3, "#a05a48"); }
      for (let i = 0; i <= 44; i++) box(g, 84 + i, GROUND - 74 + Math.sin((i / 44) * Math.PI) * 5, 1, 1, "#d8c8c0"); for (const [x, c] of [[92, "#e8dcc8"], [104, "#4a8a9a"], [116, "#d86a5a"]] as const) { box(g, x, GROUND - 70, 9, 11, c); box(g, x, GROUND - 70, 9, 1, shade(c, 0.3)); }
    }),
    layer(1, (g) => { floor(g, "#4a3340", "#5e4350", 90); box(g, 0, GROUND, TILE, 5, "#7a5560"); box(g, 0, GROUND + 5, TILE, 1, "#241620"); }),
  ],
  snow: () => [
    layer(0.12, (g) => { sky(g, "#13204a", "#7a90c8"); stars(g, 50, 31); disc(g, 96, 38, 17, 17, "#f4f6ff"); disc(g, 102, 34, 15, 15, "#24305e"); }),
    layer(0.28, (g) => { for (let i = 0; i < 13; i++) { const h = 38 + noise(i * 9 + 3) * 46; tower(g, i * 30 - 4, 27, h, i % 2 ? "#26335c" : "#2e3d6a", "#ffe0a0", i + 710, { cap: i % 3 === 0, on: 0.42, foot: 120 }); if (i % 3) box(g, i * 30 - 5, 118 - h, 29, 3, "#dfe8ff"); } mist(g, 0, 78, TILE, 42, "#a8bce8", 0, 0.6); for (let i = 0; i < 27; i++) { disc(g, i * 15, 116 + noise(i) * 4, 12, 9 + noise(i * 3) * 5, "#3a4c7a"); disc(g, i * 15 - 1, 110 + noise(i) * 4, 9, 4, "#c8d6f8"); } }),
    layer(0.6, (g) => {
      box(g, 0, 118, TILE, 24, "#d4e0fa"); for (let i = 0; i < 12; i++) disc(g, i * 34, 124 + noise(i * 5) * 8, 28, 7, i % 2 ? "#e8f0ff" : "#c0d0f2");
      disc(g, 206, 134, 66, 7, "#5a80b8"); disc(g, 206, 134, 60, 5, "#8ab4e0"); for (let i = 0; i < 9; i++) box(g, 156 + noise(i) * 90, 131 + noise(i * 3) * 6, 9, 1, "#d8f0ff");
      for (let i = 0; i <= 90; i++) { const y = 128 - Math.sin((i / 90) * Math.PI) * 24; box(g, 161 + i, y, 1, 6, "#7a86a8"); box(g, 161 + i, y - 8, 1, 2, "#f0f5ff"); if (i % 6 === 0) box(g, 161 + i, y - 6, 1, 6, "#a8b4d0"); }
      for (const [x, l, s] of [[40, 31, 3], [128, 25, 8], [300, 33, 5]] as const) { tree(g, x, GROUND, l, Math.PI / 2, 6, "#2a2440", s); tree(g, x - 1, GROUND - 1, l, Math.PI / 2, 2, "#e4ecff", s); }
      for (const x of [84, 268, 356]) { lamp(g, x, 50, "#1c2438", "#ffdf9a"); box(g, x - 5, GROUND - 65, 11, 2, "#ffffff"); }
      for (const x of [102, 330]) { box(g, x, GROUND - 12, 28, 2, "#6a4a3a"); box(g, x, GROUND - 19, 28, 2, "#6a4a3a"); box(g, x, GROUND - 21, 28, 2, "#ffffff"); box(g, x, GROUND - 14, 28, 2, "#ffffff"); for (const d of [2, 24]) box(g, x + d, GROUND - 19, 2, 19, "#2a2032"); }
    }),
    layer(1, (g) => { for (let y = GROUND; y < VIEW_H; y++) box(g, 0, y, TILE, 1, shade("#e4ecff", -((y - GROUND) / 40) * 0.42)); for (let i = 0; i < 24; i++) disc(g, noise(i + 4) * TILE, GROUND + 5 + noise(i * 5) * 30, 14 + noise(i) * 16, 2, i % 2 ? "#c4d2f2" : "#f6f9ff"); }),
  ],
  aurora: () => [
    layer(0.1, (g) => { sky(g, "#060a24", "#123c54"); stars(g, 90, 51); }),
    layer(0.3, (g) => {
      for (let i = 0; i < 14; i++) tower(g, i * 28 - 4, 25, 26 + noise(i * 3 + 9) * 42, i % 2 ? "#0c1430" : "#101a3a", i % 3 ? "#ffd28a" : "#8fffdc", i + 810, { cap: i % 5 === 2, on: 0.4, foot: 116 });
      box(g, 0, 116, TILE, 26, "#0c2238"); mist(g, 0, 116, TILE, 26, "#2fc49a", 0.42, 0.05); for (let i = 0; i < 46; i++) box(g, noise(i * 7 + 2) * TILE, 117 + noise(i * 3) * 24, 3 + noise(i) * 14, 1, ["#ffd28a", "#4ae0b0", "#8a6af0"][i % 3]);
    }),
    layer(0.6, (g) => {
      // ponte pênsil de um lado ao outro
      for (const x of [92, 284]) { box(g, x - 7, 34, 14, 108, "#141a34"); box(g, x - 7, 34, 2, 108, "#33406a"); box(g, x - 3, 52, 6, 22, "#0a1230"); disc(g, x, 52, 3, 4, "#0a1230"); box(g, x - 3, 88, 6, 24, "#0a1230"); disc(g, x, 88, 3, 4, "#0a1230"); box(g, x - 9, 30, 18, 5, "#33406a"); box(g, x - 1, 24, 2, 6, "#33406a"); box(g, x - 1, 22, 2, 2, "#ff5a5a"); glow(g, x, 23, 14, "#ff5a5a", 0.6); }
      box(g, 0, 112, TILE, 7, "#1c2648"); box(g, 0, 112, TILE, 1, "#465a90"); for (let x = 0; x < TILE; x++) { const d = Math.abs(((x - 92 + TILE) % 192) - 96) / 96, y = 40 + (1 - d * d) * 62; box(g, x, y, 1, 2, "#33406a"); if (x % 8 === 0) { box(g, x, y, 1, 112 - y, "#222e58"); box(g, x, y - 1, 1, 1, "#ffe6a8"); } } for (let x = 6; x < TILE; x += 24) glow(g, x, 111, 9, "#ffd28a", 0.55);
    }),
    layer(1, (g) => { floor(g, "#1c2444", "#2c3860", 60); box(g, 0, GROUND, TILE, 3, "#3a4a7a"); for (let x = 4; x < TILE; x += 32) { box(g, x, GROUND - 14, 3, 15, "#10162e"); box(g, x, GROUND - 14, 1, 15, "#465a90"); } for (const y of [12, 6]) box(g, 0, GROUND - y, TILE, 1, "#465a90"); }),
  ],
};
type View = AnyBg | SceneKey;
/** Um fundo pronto: as camadas, o que está preso ao cenário (`live`, por repetição), o que passa por cima de tudo (`over`) e a parte viva dos locais do jogo. */
type Ready = Back & { act?: Scene["live"] };
const kept = new Map<string, Ready>();
const isScene = (k: View): k is SceneKey => (SCENES as readonly string[]).includes(k);
const readyOf = (k: View): Ready => {
  let r = kept.get(k);
  if (!r) { if (isScene(k)) { const s = sceneArt(k); r = { layers: s.layers, act: s.live }; } else r = k in SCENE_BGS ? SCENE_BGS[k as SceneBg]() : { layers: OWN[k as keyof typeof OWN]() }; kept.set(k, r); }
  return r;
};

/** Trecho que aparece primeiro em cada fundo, na camada do meio, para o que ele tem de próprio cair à direita da carta. */
const FROM: Partial<Record<View, number>> = { square: 118, park: 96, avenue: 40, snow: 60, aurora: 20, diner: 40, beacon: 60, blossom: 20, library: 40, fair: 60, deep: 20 };
/** Velocidade da camada do meio: é nela que fica o que se mexe preso ao cenário. */
const MID = 0.6;
/** O fundo do perfil, com o chão na borda de baixo. O cenário fica parado, inteiro: só se mexe o que tem vida nele (chuva, luzes, bichos). */
export function drawBg(g: G, w: number, h: number, t: number, bg: View) {
  if (bg === "maelstrom") { vortexNight(g, w, h, t); return; }
  const low = h - VIEW_H, { layers, live, over, act } = readyOf(bg), scroll = (FROM[bg] ?? 30) / MID;
  layers.forEach(({ img, speed }, i) => {
    const run = Math.floor(scroll * speed) % TILE;
    // tela mais alta que o desenho: a primeira linha dele continua para cima
    if (low > 0 && !i) for (let x = -run; x < w; x += TILE) g.drawImage(img, 0, 0, TILE, 1, x, 0, TILE, low);
    for (let x = -run; x < w; x += TILE) g.drawImage(img, x, low);
    if (!i && bg === "aurora") curtains(g, w, Math.max(0, low), t);
    // o que é do cenário fica atrás do chão da frente
    if (live && speed === MID) for (let x = -run; x < w; x += TILE) { g.save(); g.translate(x, low); live(g, t); g.restore(); }
  });
  const air = airOf(bg);
  if (over || act || air) { g.save(); g.translate(0, low); over?.(g, w, t); act?.(g, w, t, scroll); air?.(g, w, t); g.restore(); g.globalAlpha = 1; }
  if (bg === "roof") for (let x = -(Math.floor(scroll * MID) % TILE); x < w; x += TILE) for (const at of [256, 272]) smoke(g, x + at, low + GROUND - 61, t, at);
  if (bg === "snow") flakes(g, w, h, t, 90);
  if (bg === "roof") for (let i = 0; i < 5; i++) { const x = ((i * 97 + t * 9) % (w + 40)) - 20, y = low + 44 + noise(i) * 26 + Math.sin(t + i) * 3, up = Math.sin(t * 7 + i) > 0 ? -1 : 1; box(g, x, y, 3, 1, "#1a1226"); box(g, x - 2, y + up, 2, 1, "#1a1226"); box(g, x + 3, y + up, 2, 1, "#1a1226"); }
}
/** Aurora: três cortinas que ondulam. */
function curtains(g: G, w: number, low: number, t: number) {
  g.globalCompositeOperation = "lighter";
  for (let c = 0; c < 3; c++) for (let x = 0; x < w; x += 2) {
    const y = low + 22 + c * 13 + Math.sin(x * 0.021 + t * 0.22 + c * 2) * 11 + Math.sin(x * 0.053 - t * 0.31 + c) * 5, tall = 30 + Math.sin(x * 0.037 + c * 3 + t * 0.4) * 13, ray = 0.55 + noise(Math.floor(x / 4) + c * 50) * 0.45;
    for (let j = 0; j < tall; j += 2) { const k = j / tall; g.globalAlpha = Math.sin(Math.min(1, k * 1.4) * Math.PI * 0.72) * (1 - k * 0.45) * 0.42 * ray; g.fillStyle = k < 0.4 ? ["#8a4af0", "#3a6af0", "#b04ad8"][c] : ["#3affb0", "#5affd8", "#4af08a"][c]; g.fillRect(x, Math.round(y + j), 2, 2); }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
}
function flakes(g: G, w: number, h: number, t: number, n: number, seed = 0, drift = 1) { for (let i = 0; i < n; i++) { const far = i % 3, x = (noise(i + seed) * (w + 30) + Math.sin(t * 0.8 + i) * 5 + drift * t * 3 + w * 9) % w, y = (noise(i * 3 + seed) * h + t * (9 + far * 6)) % h; box(g, x, y, far === 2 ? 2 : 1, far === 2 ? 2 : 1, far ? "#ffffff" : "#b8c8ec"); } }

// ---------- efeitos em volta da carta ----------

/** O efeito fica atrás da carta, então só aparece na sobra em volta dela (`gap`, em pontos). A borda e a aura das cartas especiais continuam só delas. */
export function drawFx(g: G, w: number, h: number, t: number, fx: CardFx, gap: number, outline?: Outline) {
  g.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, k = w / 130, many = (n: number) => Math.max(8, Math.round(n * Math.min(1, k)));
  const light = (x: number, y: number, r: number, c: string, a: number) => glow(g, x, y, r, c, a);
  const card = shield(w, h, gap, outline);
  /** Um ponto na volta da carta, com `u` de 0 a 1, afastado `out` da borda. */
  const rim = card.at;
  /** Queda ou subida em duas colunas, dos lados da carta e por cima dela. */
  const rain = (i: number, speed: number): [number, number] => [i % 4 ? (i % 2 ? w - gap - 3 : 0) + noise(i * 7 + 1) * (gap + 3) : noise(i * 7 + 1) * w, (((noise(i * 3 + 2) * h + t * speed) % h) + h) % h];
  if (fx === "dust") {
    light(cx, cy, h * 0.55, "#ffd98a", 0.16);
    for (let i = 0; i < many(60); i++) { const [x, y] = rain(i, -4 - noise(i) * 5), on = 0.5 + Math.sin(t * 2 + i * 2.1) * 0.5; g.globalAlpha = 0.3 + on * 0.7; box(g, x + Math.sin(t * 0.7 + i) * 3, y, i % 6 ? 1 : 2, i % 6 ? 1 : 2, i % 3 ? "#ffe6a8" : "#ffffff"); }
  } else if (fx === "leaves" || fx === "petals") {
    const cs = fx === "leaves" ? ["#d86a2a", "#f0a83a", "#a83a24", "#c8b84a"] : ["#ffb8d0", "#ff8ab0", "#ffe0ea", "#e86a98"];
    for (let i = 0; i < many(fx === "leaves" ? 40 : 52); i++) { const [x0, y] = rain(i, 10 + noise(i) * 8), x = x0 + Math.sin(t * 1.3 + i * 1.7) * 7, turn = Math.sin(t * 2.4 + i), c = cs[i % 4], s = Math.abs(turn) > 0.5; box(g, x, y, s ? 4 : 2, s ? 2 : 3, c); box(g, x + (s ? 1 : 0), y - 1, 2, 1, shade(c, 0.25)); if (fx === "leaves") box(g, x + (turn > 0 ? 4 : -1), y + 1, 1, 1, "#5a2c1a"); }
  } else if (fx === "rain") {
    light(cx, cy, h * 0.5, "#4a8ac8", 0.25);
    for (let i = 0; i < many(80); i++) { const [x, y] = rain(i, 120 + noise(i) * 60), l = 5 + (i % 4); g.globalAlpha = 0.45 + (i % 3) * 0.22; for (let j = 0; j < l; j++) box(g, x - j * 0.3 + y * -0.08, y - l + j, 1, 1, i % 3 ? "#8ac0f0" : "#d8f0ff"); }
    g.globalAlpha = 1; for (let i = 0; i < many(16); i++) { const q = (t * 1.6 + noise(i)) % 1, x = noise(i + Math.floor(t * 1.6 + noise(i)) * 9) * w, y = h - 3 - (i % 4) * 2; g.globalAlpha = 1 - q; box(g, x - 1 - q * 4, y - q * 3, 1, 1, "#d8f0ff"); box(g, x + 1 + q * 4, y - q * 3, 1, 1, "#d8f0ff"); }
  } else if (fx === "snowfall") {
    light(cx, cy, h * 0.52, "#a8c8ff", 0.2); flakes(g, w, h, t, many(60)); for (const x of [0, w - gap]) { g.save(); g.translate(x, 0); flakes(g, gap, h, t, many(26), x + 5, 0); g.restore(); }
    // cristais maiores
    for (let i = 0; i < many(9); i++) { const [x, y] = rain(i + 90, 7); for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]]) box(g, x + dx, y + dy, 1, 1, "#e8f4ff"); }
  } else if (fx === "embers") {
    light(cx, card.low, h - card.low + 2, "#ff5a1e", 0.6); light(cx, cy, h * 0.5, "#ff8a3a", 0.16);
    for (const p of card.walk(-2, 3)) if (p.side === "foot") { const f = (5 + Math.sin(t * 7 + p.i * 2.2) * 3 + noise(p.i) * 8) * Math.min(1, gap / 11); for (let j = 0; j < f; j++) { const q = j / f; box(g, p.x + p.nx * j - (1 - q) * 2.5, p.y + p.ny * 3 + j * 0.8, (1 - q) * 5 + 1, 1, q < 0.35 ? "#ffd86b" : q < 0.7 ? "#ff8a3a" : "#c83a1e"); } }
    for (let i = 0; i < many(62); i++) { const [x0, y] = rain(i, -18 - noise(i) * 26), life = y / h; g.globalAlpha = Math.min(1, life * 1.6); box(g, x0 + Math.sin(t * 2 + i) * 4, y, i % 5 ? 1 : 2, i % 5 ? 1 : 2, life > 0.7 ? "#ffe08a" : life > 0.35 ? "#ff8a3a" : "#c8402a"); }
  } else if (fx === "bats") {
    light(cx, cy, h * 0.52, "#8a2a5a", 0.32);
    for (let i = 0; i < many(16); i++) { const u = i / many(16) + t * (0.03 + noise(i) * 0.02), [x, y0] = rim(u, gap * (0.3 + noise(i * 5) * 0.5)), y = y0 + Math.sin(t * 2 + i) * 4, up = Math.sin(t * 13 + i * 2) > 0, big = k > 0.6 && i % 3 !== 2 ? 2 : 1, c = i % 2 ? "#e8588a" : "#b04a88"; for (const d of [-1, 1]) { box(g, x + (d > 0 ? 1 : -3 * big), y + (up ? -big : 0), 3 * big, big, c); box(g, x + d * 4 * big - (d < 0 ? 0 : big), y + (up ? -2 * big : big), 2 * big, big, c); } box(g, x - big / 2, y - 1, big + 1, big + 1, "#2a1024"); box(g, x, y - 1, 1, 1, "#ffd86b"); }
  } else if (fx === "souls") {
    light(cx, cy, h * 0.56, "#3fe0b0", 0.3);
    for (let i = 0; i < many(15); i++) {
      const u = i / many(15) + t * (0.03 + (i % 3) * 0.006), out = (j: number) => gap * (0.4 + (i % 3) * 0.16) + Math.sin(t * 2 + i - j * 0.22) * 2.5;
      for (let j = 22; j > 0; j--) { const [x, y] = rim(u - j * 0.0024, out(j)), r = Math.max(1, 4 - j * 0.16); g.globalAlpha = (1 - j / 23) ** 1.4; box(g, x - r / 2, y - r / 2, r, r, j < 5 ? "#8dffd8" : j < 12 ? "#46d0a8" : "#1f8a78"); }
      const [x, y] = rim(u, out(0)); g.globalAlpha = 1; light(x, y, 10, "#7dffd0", 0.45); disc(g, x, y, 3, 3, "#c8fff0"); box(g, x - 1, y - 1, 1, 1, "#0c3a34"); box(g, x + 1, y - 1, 1, 1, "#0c3a34");
    }
  } else if (fx === "notes") {
    // pauta que ondula em volta da carta, com as notas andando nela
    light(cx, cy, h * 0.54, "#e0a83a", 0.2);
    for (let l = 0; l < 3; l++) { g.globalAlpha = 0.5; for (let i = 0; i < 260; i++) { const [x, y] = rim(i / 260, gap * 0.28 + l * 3 + Math.sin(i * 0.17 + t * 1.2) * 2); box(g, x, y, 1, 1, l === 1 ? "#c8943c" : "#7a5a2c"); } }
    g.globalAlpha = 1; for (let i = 0; i < many(16); i++) { const u = i / many(16) + t * 0.022, [x, y] = rim(u, gap * 0.28 + (i % 3) * 3 + Math.sin(u * 260 * 0.17 + t * 1.2) * 2), c = ["#ffd86b", "#5ae0c8", "#ff8a7a"][i % 3]; disc(g, x, y, 2, 2, "#0b0910"); box(g, x - 2, y - 1, 4, 3, c); box(g, x + 1, y - 8, 1, 8, c); if (i % 2) box(g, x + 2, y - 8, 2, 2, c); else { box(g, x + 7, y - 8, 1, 7, c); box(g, x + 1, y - 9, 7, 2, c); box(g, x + 4, y - 2, 4, 3, c); } light(x, y - 3, 7, c, 0.25); }
  } else if (fx === "lanterns") {
    light(cx, cy, h * 0.5, "#ff7a3a", 0.3);
    for (let i = 0; i < many(20); i++) { const [x0, y] = rain(i, -5 - noise(i) * 5), x = x0 + Math.sin(t * 0.7 + i * 1.9) * 4, big = i % 3 ? 2 : 3, c = i % 4 === 1 ? "#ffc04a" : "#e8452e"; light(x, y, 8 + big * 3, "#ff8a3a", 0.5 + Math.sin(t * 4 + i) * 0.08); disc(g, x, y, big + 1, big + 1, shade(c, -0.35)); disc(g, x, y, big, big + 1, c); box(g, x - 1, y - big + 1, 1, big + 1, "#fff0b0"); box(g, x - big / 2, y - big - 2, big + 1, 1, "#ffd86b"); box(g, x, y + big + 1, 1, 3, "#ffd86b"); }
  } else if (fx === "storm") {
    light(cx, cy, h * 0.55, "#6a5af0", 0.3 + noise(Math.floor(t * 5)) * 0.14);
    for (let i = 0; i < 7; i++) { const beat = Math.floor(t * 2.4 + i * 0.37), q = (t * 2.4 + i * 0.37) % 1; if (q > 0.5) continue; const u = noise(beat * 7 + i), span = 0.08 + noise(beat + i) * 0.09, steps = Math.round(14 * Math.max(0.5, k)); let last: [number, number] | null = null; g.globalAlpha = 1 - q * 1.6; for (let j = 0; j <= steps; j++) { const p = rim(u + (span * j) / steps, gap * (0.12 + noise(beat * 3 + j * 5 + i) * 0.62)); if (last) { stroke(g, last[0], last[1], p[0], p[1], 2, "#8a7aff"); stroke(g, last[0], last[1], p[0], p[1], 1, "#f0f4ff"); } last = p; } }
    g.globalAlpha = 1; for (let i = 0; i < many(26); i++) { const [x, y] = rim(noise(i) + t * 0.05 * (i % 2 ? 1 : -1), gap * noise(i * 3 + Math.floor(t * 8))); box(g, x, y, 1, 1, i % 2 ? "#c8c0ff" : "#8afff0"); }
  } else {
    // corvos com penas caindo
    light(cx, cy, h * 0.55, "#4a7ab8", 0.3);
    for (let i = 0; i < many(24); i++) { const [x0, y] = rain(i, 9), x = x0 + Math.sin(t * 1.1 + i * 2) * 6; box(g, x, y, 1, 4, "#1a2a3a"); box(g, x + 1, y + 1, 1, 2, "#5a8aa8"); }
    for (let i = 0; i < many(11); i++) { const [x, y0] = rim(i / many(11) - t * 0.028, gap * (0.42 + noise(i) * 0.25)), y = y0 + Math.sin(t * 1.7 + i) * 3, f = Math.sin(t * 8 + i * 1.9), d = y < cy ? -1 : 1; box(g, x - 5, y, 10, 4, "#23384c"); box(g, x - 5, y, 10, 1, "#8ac0e8"); box(g, x + d * 5 - 1, y - 2, 4, 4, "#23384c"); box(g, x + (d > 0 ? 7 : -8), y, 2, 1, "#f0b83a"); box(g, x + d * 5, y - 1, 1, 1, "#ff5a4a"); box(g, x - d * 6 - 1, y + 1, 3, 1, "#0c141e"); for (let j = 0; j < 7; j++) box(g, x - 3 - j * 0.4 * d, y - f * j * 1.4, 7 - j * 0.7, 2, j > 4 ? "#8ac0e8" : "#35546e"); }
  }
  // some aos poucos na beira da tela, para o brilho não acabar num corte reto
  g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
  for (let i = 0; i < 5; i++) { g.globalAlpha = 1 - (i + 0.5) / 5; g.fillRect(i, 0, 1, h); g.fillRect(w - 1 - i, 0, 1, h); g.fillRect(0, i, w, 1); g.fillRect(0, h - 1 - i, w, 1); }
  g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
}

/** A parte do efeito que passa pela frente da carta. É pouca coisa e quase toda na borda, para a arte e os números seguirem livres. */
export function drawFxFront(g: G, w: number, h: number, t: number, fx: CardFx, gap: number, outline?: Outline) {
  const s = shield(w, h, gap, outline), tall = s.tip - s.top, big = s.half > 30, few = (n: number) => (big ? n : Math.ceil(n / 3));
  /** Algo que cruza a frente de cima para baixo (ou de baixo para cima) e some ao entrar no meio da carta. */
  const cross = (n: number, speed: number, f: (x: number, y: number, i: number) => void) => { for (let i = 0; i < few(n); i++) { const y = s.top - gap + ((((noise(i * 5 + 3) * (tall + gap * 2) + t * speed) % (tall + gap * 2)) + tall + gap * 2) % (tall + gap * 2)), side = i % 2 ? 1 : -1, x = s.cx + side * (s.half - 1 - noise(i * 9) * s.half * 0.1) + Math.sin(t * 1.2 + i * 2) * 2; if (y < s.low) f(x, y, i); } g.globalAlpha = 1; };
  if (fx === "snowfall") { for (let i = 0; i <= s.half * 2; i++) { const d = 1 + Math.round(noise(Math.floor(i / 5)) * 2 + Math.sin(i * 0.35) * 0.8), y = Math.round(s.roof(s.L + i)); box(g, s.L + i, y - d, 1, d + 1, "#eef5ff"); if (noise(i * 3) > 0.93) box(g, s.L + i, y, 1, 2 + noise(i) * 5, "#c8dcff"); } cross(10, 9, (x, y, i) => box(g, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#ffffff")); }
  else if (fx === "leaves") { for (let i = 0; i < s.half * 0.7; i++) { const x = s.L + noise(i * 3) ** 2 * s.half * 0.9; box(g, x, s.roof(x) - 1 - noise(i) * 4 * (1 - (x - s.L) / s.half), 3, 2, ["#d86a2a", "#f0a83a", "#a83a24", "#8a4a24"][i % 4]); } cross(8, 10, (x, y, i) => box(g, x, y, Math.sin(t * 2 + i) > 0 ? 3 : 2, 2, ["#d86a2a", "#f0a83a", "#a83a24"][i % 3])); }
  else if (fx === "petals") cross(12, 11, (x, y, i) => { box(g, x, y, Math.sin(t * 2 + i) > 0 ? 3 : 2, 2, i % 2 ? "#ffb8d0" : "#ff8ab0"); box(g, x, y, 1, 1, "#ffeef4"); });
  else if (fx === "embers") { cross(14, -26, (x, y, i) => { const k = (y - s.top) / tall; g.globalAlpha = Math.max(0, Math.min(1, k * 2)); box(g, x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, k > 0.6 ? "#ffe08a" : "#ff8a3a"); }); for (const p of s.walk(0, 3)) if (p.side === "foot") { const k = 0.5 + Math.sin(t * 3 + p.i * 1.3) * 0.5; g.globalAlpha = k * 0.9; box(g, p.x, p.y - 1, 2, 1, k > 0.7 ? "#ffd86b" : "#ff6a2a"); } }
  else if (fx === "rain") { for (let i = 0; i < few(18); i++) { const q = (t * 2.2 + noise(i * 3)) % 1, x = s.L + noise(i + Math.floor(t * 2.2 + noise(i * 3)) * 7) * s.half * 2; g.globalAlpha = 1 - q; for (const d of [-1, 1]) box(g, x + d * (1 + q * 4), s.roof(x) - 1 - Math.sin(q * 3) * 4, 1, 1, "#d8f0ff"); } cross(8, 26, (x, y, i) => { g.globalAlpha = 0.6; box(g, x, y, 1, 2 + (i % 2), "#c8e6ff"); }); }
  else if (fx === "dust") cross(10, -5, (x, y, i) => { g.globalAlpha = 0.4 + Math.sin(t * 2 + i) * 0.35; box(g, x, y, 1, 1, "#fff0c0"); });
  else if (fx === "souls") { for (let i = 0; i < few(3); i++) { const a = t * 0.7 + (i * TAU) / 3; for (let j = 14; j >= 0; j--) { const b = a - j * 0.05; if (Math.sin(b) < 0) continue; const x = s.cx + Math.cos(b) * (s.half + gap * 0.6), y = s.low - tall * 0.02 + Math.sin(b) * 9 + i * 2; g.globalAlpha = (1 - j / 15) * Math.min(1, Math.sin(b) * 3); disc(g, x, y, j ? Math.max(1, 3 - j * 0.2) : 3, j ? Math.max(1, 2 - j * 0.12) : 3, j < 2 ? "#d8fff4" : "#4ad8b0"); } } }
  else if (fx === "bats") { const q = (t * 0.16) % 1.6; if (q < 1) { const x = s.L - gap + q * (w + 8), y = s.top + 6 + Math.sin(q * 6) * 7, up = Math.sin(t * 13) > 0; for (const d of [-1, 1]) { box(g, x + (d > 0 ? 2 : -6), y + (up ? -2 : 1), 5, 2, "#b04a88"); box(g, x + (d > 0 ? 6 : -9), y + (up ? -4 : 3), 4, 2, "#e8588a"); } box(g, x - 1, y - 1, 3, 4, "#2a1024"); box(g, x, y, 1, 1, "#ffd86b"); } for (const [i, d] of [0.2, 0.32, 0.8].entries()) if (big) { const x = s.L + s.half * 2 * d, k = Math.sin(t * 1.4 + i), y = Math.round(s.roof(x)); box(g, x - 2, y - 1, 5, 2, "#1c0a18"); box(g, x - 3 + k * 0.5, y + 1, 6, 6, "#7a2f5c"); box(g, x - 1 + k * 0.5, y + 1, 2, 7, "#3a1430"); box(g, x - 1 + k * 0.5, y + 8, 3, 2, "#2a1024"); box(g, x - 1 + k * 0.5, y + 8, 1, 1, "#ffd86b"); box(g, x + 1 + k * 0.5, y + 8, 1, 1, "#ffd86b"); } }
  else if (fx === "storm") { const beat = Math.floor(t * 3), q = (t * 3) % 1; if (noise(beat) > 0.35 && q < 0.6) { let last: [number, number] | null = null; const u = noise(beat * 5); g.globalAlpha = 1 - q; for (let j = 0; j < 12; j++) { const p = s.at(u + j * 0.012, (noise(beat + j * 3) - 0.6) * 7); if (last) { stroke(g, last[0], last[1], p[0], p[1], 2, "#9a8aff"); stroke(g, last[0], last[1], p[0], p[1], 1, "#ffffff"); } last = p; } } }
  else if (fx === "ravens") { const x = s.R - Math.min(16, s.half * 0.5), y = Math.round(s.roof(x)), nod = Math.sin(t * 0.8) > 0.8 ? 1 : 0, c = "#2c465c"; if (big) { box(g, x - 5, y - 8, 11, 6, c); box(g, x - 3, y - 9, 8, 1, "#5a8aa8"); box(g, x + 5, y - 6, 6, 3, "#121d29"); box(g, x - 2, y - 7, 8, 4, "#2c4458"); box(g, x - 8, y - 13 + nod, 6, 6, c); box(g, x - 7, y - 13 + nod, 4, 1, "#5a8aa8"); box(g, x - 6, y - 8, 4, 3, c); box(g, x - 12, y - 11 + nod, 4, 2, "#f0b83a"); box(g, x - 7, y - 11 + nod, 1, 1, "#ff5a4a"); box(g, x - 2, y - 2, 1, 3, "#f0b83a"); box(g, x + 2, y - 2, 1, 3, "#f0b83a"); } cross(6, 9, (px, py) => { box(g, px, py, 1, 4, "#1a2a3a"); box(g, px + 1, py + 1, 1, 2, "#8ac0e8"); }); }
  else if (fx === "notes") cross(5, -9, (x, y, i) => { const c = i % 2 ? "#ffd86b" : "#5ae0c8"; box(g, x - 2, y, 3, 2, c); box(g, x, y - 5, 1, 6, c); box(g, x + 1, y - 5, 2, 1, c); });
  else cross(4, -6, (x, y) => { glow(g, x, y, 9, "#ff8a3a", 0.5); disc(g, x, y, 2, 3, "#e8452e"); box(g, x - 1, y - 1, 1, 2, "#fff0b0"); box(g, x, y + 3, 1, 2, "#ffd86b"); });
  g.globalAlpha = 1;
}

// ---------- molduras da foto ----------

/** Folga da moldura para fora da foto, em pontos. */
export const FRAME_PAD = 12;
/** Moldura em volta de um quadrado de `s` pontos, com o canto dele em (FRAME_PAD, FRAME_PAD). O miolo fica vazado. */
export function drawFrame(g: G, s: number, frame: PhotoFrame, t = 0) {
  const a = FRAME_PAD, b = a + s, mid = a + s / 2;
  /** Anel quadrado: `o` pontos para fora da foto, com `w` de grossura. */
  const ring = (o: number, w: number, c: string) => { const x = a - o, n = s + o * 2; box(g, x, x, n, w, c); box(g, x, x + n - w, n, w, c); box(g, x, x, w, n, c); box(g, x + n - w, x, w, n, c); };
  const corners = (o: number, f: (x: number, y: number, dx: number, dy: number) => void) => { for (const [x, dx] of [[a - o, -1], [b + o, 1]] as const) for (const [y, dy] of [[a - o, -1], [b + o, 1]] as const) f(x, y, dx, dy); };
  /** Pontos a cada `gap` pelos quatro lados. */
  const around = (o: number, gap: number, f: (x: number, y: number, i: number) => void) => { const n = Math.max(2, Math.round((s + o * 2) / gap)), at = (i: number) => a - o + ((s + o * 2) * i) / n; let k = 0; for (let i = 0; i < n; i++) f(at(i), a - o, k++); for (let i = 0; i < n; i++) f(b + o, at(i), k++); for (let i = n; i > 0; i--) f(at(i), b + o, k++); for (let i = n; i > 0; i--) f(a - o, at(i), k++); };
  const bevel = (o: number, w: number, c: string) => { ring(o + 1, 1, "#0e0a10"); ring(o, w, c); const x = a - o, n = s + o * 2; box(g, x, x, n, 1, shade(c, 0.4)); box(g, x, x, 1, n, shade(c, 0.25)); box(g, x, x + n - 1, n, 1, shade(c, -0.4)); box(g, x + n - 1, x, 1, n, shade(c, -0.4)); };
  if (frame === "wood") {
    bevel(6, 6, "#7a4a2a"); ring(1, 1, "#3a2014"); around(3, 7, (x, y) => box(g, x, y, 2, 1, "#5a3420")); corners(3, (x, y) => { box(g, x - 2, y - 2, 4, 4, "#9a6a3c"); box(g, x - 1, y - 1, 2, 2, "#e0c890"); });
  } else if (frame === "film") {
    bevel(7, 7, "#1c1a22"); ring(1, 1, "#4a4654"); for (let y = a - 5; y < b + 4; y += 6) for (const x of [a - 6, b + 2]) { box(g, x, y, 4, 3, "#e8e2d0"); box(g, x, y, 4, 1, "#ffffff"); }
  } else if (frame === "brass") {
    bevel(5, 5, "#b07a30"); ring(2, 1, "#6a4218"); corners(4, (x, y, dx, dy) => { disc(g, x, y, 5, 5, "#6a4218"); disc(g, x, y, 4, 4, "#dfb15e"); disc(g, x, y, 2, 2, "#8a5c26"); box(g, x - 1, y - 1, 1, 1, "#fff0c0"); box(g, x - dx * 9 - 2, y - 1, 4, 2, "#dfb15e"); box(g, x - 1, y - dy * 9 - 2, 2, 4, "#dfb15e"); });
  } else if (frame === "bulbs") {
    bevel(7, 7, "#8a1f2a"); ring(1, 1, "#ffd86b"); around(4, 7, (x, y, i) => { const on = (i + Math.floor(t * 3)) % 3 !== 0; box(g, x - 2, y - 2, 4, 4, "#4a0e18"); box(g, x - 1, y - 1, 2, 2, on ? "#fff4c0" : "#b06a30"); if (on) glow(g, x, y, 5, "#ffc85a", 0.55); });
  } else if (frame === "vine") {
    ring(3, 3, "#3a2a1c"); ring(3, 1, "#6a4a2c"); around(3, 5, (x, y, i) => { const v = Math.sin(i * 2.2) * 2; box(g, x + v, y - v, 4, 3, i % 3 ? "#3f8a44" : "#2c6a3a"); box(g, x + v, y - v, 2, 1, "#8fd86a"); if (i % 6 === 2) { disc(g, x, y, 3, 3, "#d83a4a"); box(g, x - 1, y - 2, 1, 1, "#ffc8c0"); } }); corners(4, (x, y, _, dy) => { if (dy < 0) { disc(g, x, y, 5, 4, "#2c6a3a"); disc(g, x, y, 3, 3, "#f0e0ea"); disc(g, x, y, 1, 1, "#ffd86b"); } });
  } else if (frame === "cogs") {
    bevel(4, 4, "#5a5f70"); ring(1, 1, "#20222c"); corners(4, (x, y, dx, dy) => { const r = 7, turn = t * 0.7 * dx * dy; for (let i = 0; i < 8; i++) { const q = turn + (i * TAU) / 8; box(g, x + Math.cos(q) * r - 1, y + Math.sin(q) * r - 1, 3, 3, "#a87a3a"); } disc(g, x, y, 6, 6, "#c8944a"); disc(g, x, y, 4, 4, "#8a5c26"); disc(g, x, y, 2, 2, "#20222c"); box(g, x - 3, y - 4, 3, 1, "#ffe0a0"); });
  } else if (frame === "bone") {
    for (const o of [3]) { box(g, a - 2, a - o - 3, s + 4, 5, "#1c1620"); box(g, a - 2, b + o - 2, s + 4, 5, "#1c1620"); box(g, a - o - 3, a - 2, 5, s + 4, "#1c1620"); box(g, b + o - 2, a - 2, 5, s + 4, "#1c1620"); box(g, a - 2, a - o - 2, s + 4, 3, "#e8dcc0"); box(g, a - 2, b + o - 1, s + 4, 3, "#c8b898"); box(g, a - o - 2, a - 2, 3, s + 4, "#e8dcc0"); box(g, b + o - 1, a - 2, 3, s + 4, "#c8b898"); }
    corners(3, (x, y, dx, dy) => { for (const [ex, ey] of [[2, -1], [-1, 2]]) { disc(g, x + dx * ex, y + dy * ey, 5, 5, "#1c1620"); } for (const [ex, ey] of [[2, -1], [-1, 2]]) { disc(g, x + dx * ex, y + dy * ey, 4, 4, "#f6ecd4"); disc(g, x + dx * ex + 1, y + dy * ey + 1, 2, 2, "#d8c8a4"); } });
    disc(g, mid, a - 5, 7, 6, "#1c1620"); disc(g, mid, a - 6, 6, 5, "#f6ecd4"); box(g, mid - 4, a - 3, 8, 4, "#f6ecd4"); for (const d of [-4, 1]) { box(g, mid + d, a - 7, 3, 3, "#1c1620"); box(g, mid + d + 1, a - 6, 1, 1, Math.sin(t * 2) > -0.4 ? "#ff5a4a" : "#6a1a1a"); } for (const d of [-3, -1, 1, 3]) box(g, mid + d - 0.5, a - 1, 1, 2, "#1c1620");
  } else if (frame === "glass") {
    bevel(8, 8, "#1c1826"); const cs = ["#d8404a", "#3a7ad8", "#f0b83a", "#3aa868", "#a04ad8", "#4ac8e0"]; around(5, 6, (x, y, i) => { const c = cs[i % cs.length]; box(g, x - 2, y - 2, 5, 5, c); box(g, x - 2, y - 2, 2, 2, shade(c, 0.45)); box(g, x + 1, y + 1, 2, 2, shade(c, -0.3)); }); ring(1, 1, "#8a8298");
    const shine = ((t * 14) % (s * 2 + 60)) - 20; for (let k = 0; k < 9; k++) { const p = shine + k; if (p < s + 16) { g.globalAlpha = 0.5; box(g, a - 8 + p, a - 8 + (k % 7), 1, 1, "#ffffff"); g.globalAlpha = 1; } }
  } else if (frame === "crown") {
    bevel(6, 6, "#d8a030"); ring(3, 1, "#8a5c26"); ring(2, 1, "#fff0b0"); corners(4, (x, y) => { disc(g, x, y, 5, 5, "#8a5c26"); disc(g, x, y, 4, 4, "#ffd86b"); disc(g, x, y, 2, 2, "#c8203a"); box(g, x - 1, y - 1, 1, 1, "#ffc0c8"); });
    for (let i = -9; i <= 9; i++) { const d = Math.abs(i), up = d === 9 || d === 0 ? 8 : d === 4 || d === 5 ? 7 : 4; box(g, mid + i - 1, a - 4 - up, 2, up + 1, "#8a5c26"); } for (let i = -8; i <= 8; i++) { const d = Math.abs(i), up = d === 8 || d === 0 ? 7 : d === 4 ? 6 : 3; box(g, mid + i, a - 4 - up, 1, up, i < 0 ? "#ffe89a" : "#f0b83a"); } box(g, mid - 9, a - 5, 18, 2, "#ffd86b"); for (const d of [-6, 0, 5]) box(g, mid + d - 1, a - 5, 2, 2, d ? "#3a7ad8" : "#c8203a");
    for (let i = 0; i < 5; i++) { const q = (t * 0.6 + i * 0.2) % 1, x = a - 6 + noise(i + Math.floor(t * 0.6 + i * 0.2) * 5) * (s + 12), y = i % 2 ? a - 5 : b + 4; if (q < 0.4) { box(g, x, y - 1, 1, 3, "#ffffff"); box(g, x - 1, y, 3, 1, "#ffffff"); } }
  } else {
    // tentáculos do Adversário agarrados na foto
    ring(3, 3, "#122a34"); ring(3, 1, "#3a6a78");
    const arm = (x0: number, y0: number, dx: number, dy: number, len: number, seed: number) => { for (let i = 0; i < len; i++) { const q = i / len, r = Math.max(1, 5 - q * 4.2), wave = Math.sin(q * 6 + t * 1.4 + seed) * 3 * q, x = x0 + dx * i + (dy ? wave : 0), y = y0 + dy * i + (dx ? wave : 0); disc(g, x, y, r + 1, r + 1, "#07141c"); } for (let i = 0; i < len; i++) { const q = i / len, r = Math.max(1, 5 - q * 4.2), wave = Math.sin(q * 6 + t * 1.4 + seed) * 3 * q, x = x0 + dx * i + (dy ? wave : 0), y = y0 + dy * i + (dx ? wave : 0); disc(g, x, y, r, r, "#1f5a68"); box(g, x - r * 0.5, y - r * 0.6, Math.max(1, r * 0.7), 1, "#5ac0c0"); if (i % 4 === 0 && r > 1.6) box(g, x + (dy ? r * 0.3 : 0), y + (dx ? r * 0.3 : 0), 2, 2, "#c8f0e0"); } };
    arm(a - 5, b + 5, 0, -1, s * 0.85, 0); arm(b + 5, b + 5, -1, 0, s * 0.8, 2); arm(b + 5, a - 4, 0, 1, s * 0.6, 4); arm(a - 4, a - 5, 1, 0, s * 0.7, 1);
    disc(g, b + 4, a - 4, 6, 6, "#07141c"); disc(g, b + 4, a - 4, 5, 5, "#e8d86a"); const look = Math.sin(t * 0.8) * 2; box(g, b + 3 + look, a - 7, 2, 7, "#07141c"); box(g, b + 1, a - 7, 1, 1, "#ffffff");
  }
}

// ---------- ícones ----------

const FACE = (g: G, x: number, s: number) => { box(g, x, x, s, s, "#24202e"); disc(g, x + s / 2, x + s * 0.42, s * 0.2, s * 0.24, "#6a6478"); disc(g, x + s / 2, x + s * 1.04, s * 0.38, s * 0.34, "#6a6478", -1, -0.1); };
/** Ícone de uma peça de perfil: um cartão-postal, uma cartinha com o efeito ou a moldura com uma silhueta. */
export function flairIcon(id: FlairId): string {
  const f = flair(id)!;
  return iconOf(id, f.kind === "mount" ? 88 : 44, (g) => {
    if (f.kind === "frame") { FACE(g, FRAME_PAD, 20); drawFrame(g, 20, f.key as PhotoFrame, 0.5); }
    else if (f.kind === "mount") {
      const gap = 11, pic = document.createElement("canvas"), q = pic.getContext("2d")!; pic.width = 80; pic.height = 88; const s = shield(80, 88, gap + 9);
      drawMount(q, 80, 88, 1.3, f.key as CardMount, gap + 9); for (let y = s.top; y < s.tip; y++) { const a = s.wide(y, 0); box(q, s.cx - a, y, a * 2, 1, "#c8a45a"); if (a > 2 && y > s.top) box(q, s.cx - a + 1, y, a * 2 - 2, 1, "#2a2634"); } disc(q, s.cx, s.top + 15, 6, 7, "#8a8298"); disc(q, s.cx, s.top + 33, 11, 11, "#8a8298", -1, 0); drawMount(q, 80, 88, 1.3, f.key as CardMount, gap + 9, true); g.drawImage(pic, 4, 0);
    }
    else if (f.kind === "fx") { g.save(); g.beginPath(); g.rect(1, 1, 42, 42); g.clip(); g.fillStyle = "#14121c"; const pic = document.createElement("canvas"); pic.width = pic.height = 42; drawFx(pic.getContext("2d")!, 42, 42, 2.1, f.key as CardFx, 12); g.fillRect(1, 1, 42, 42); g.drawImage(pic, 1, 1); g.restore(); box(g, 14, 9, 16, 25, "#0a0810"); box(g, 15, 10, 14, 23, "#8a7a5a"); box(g, 16, 11, 12, 21, "#2a2634"); disc(g, 22, 18, 3, 4, "#8a8298"); disc(g, 22, 30, 5, 6, "#8a8298", -1, 0); }
    else { const pic = document.createElement("canvas"); pic.width = 84; pic.height = 84; drawAt(pic.getContext("2d")!, 84, 84, (q) => drawBg(q, 84, VIEW_H, 1, f.key as Bg)); box(g, 1, 1, 42, 42, "#e8dcc0"); g.drawImage(pic, 8, 0, 76, 76, 3, 3, 38, 38); }
  });
}

// ---------- prova da tela de personalizar ----------

/** Miniatura do perfil: a foto à esquerda e a carta à direita, com tudo o que a pessoa está usando. */
export function drawPreview(g: G, w: number, h: number, t: number, front: Front) {
  if (front.bg) { drawBg(g, w, h, t, front.bg); g.globalAlpha = 0.32; box(g, 0, 0, w, h, "#09090b"); g.globalAlpha = 1; }
  else for (let y = 0; y < h; y++) box(g, 0, y, w, 1, shade("#1c2430", -(y / h) * 0.6));
  const cw = 44, ch = 64, gap = front.mount ? 20 : 13, cx = Math.round(w * 0.72), cy = Math.round((h - ch) / 2) + (front.mount ? 3 : 0), fw = cw + gap * 2, fh = ch + gap * 2, side = document.createElement("canvas"), c = side.getContext("2d")!, card = shield(fw, fh, gap);
  side.width = fw; side.height = fh; if (front.fx) drawFx(c, fw, fh, t, front.fx, gap); if (front.mount) drawMount(c, fw, fh, t, front.mount, gap);
  for (let y = card.top; y < card.tip; y++) { const a = card.wide(y, 0); box(c, card.cx - a, y, a * 2, 1, "#c8a45a"); if (a > 2 && y > card.top + 1) box(c, card.cx - a + 2, y, a * 2 - 4, 1, "#2a2634"); }
  disc(c, card.cx, gap + 20, 7, 9, "#8a8298"); disc(c, card.cx, gap + 43, 13, 13, "#8a8298", -1, 0); box(c, card.cx - 14, gap + 45, 28, 3, "#e8dcc0"); for (let i = 0; i < 4; i++) box(c, card.cx - 14 + i * 8, gap + 51, 5, 3, "#6a6478");
  if (front.mount) drawMount(c, fw, fh, t, front.mount, gap, true); if (front.fx) drawFxFront(c, fw, fh, t, front.fx, gap); g.drawImage(side, cx - fw / 2, cy - gap);
  const s = 40, fx = Math.round(w * 0.27) - s / 2, fy = Math.round((h - s) / 2) - 4, p = document.createElement("canvas"); p.width = p.height = s + FRAME_PAD * 2;
  const q = p.getContext("2d")!; if (!front.frame) box(q, FRAME_PAD - 2, FRAME_PAD - 2, s + 4, s + 4, "#ffefd7"); FACE(q, FRAME_PAD, s); if (front.frame) drawFrame(q, s, front.frame, t); g.drawImage(p, fx - FRAME_PAD, fy - FRAME_PAD);
}
/** Cartão-postal de um local vencido. */
export const placeIcon = (k: PlaceBg): string => iconOf(`place|${k}`, 44, (g) => { const pic = document.createElement("canvas"); pic.width = pic.height = 84; drawAt(pic.getContext("2d")!, 84, 84, (q) => drawBg(q, 84, VIEW_H, 1, k)); box(g, 1, 1, 42, 42, "#e8dcc0"); g.drawImage(pic, 8, 0, 76, 76, 3, 3, 38, 38); });

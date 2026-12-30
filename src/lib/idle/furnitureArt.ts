import { mix } from "./brush";
import { glow } from "./render";
import { box, disc, mist, noise, pool, taper } from "./scenes";
import { shade } from "./sprites";

/** Móveis e papéis das telas cheias do jogo: o armário e os nichos da loja, a viga do alto, o couro e o papel das fichas, o céu da árvore. */
type G = CanvasRenderingContext2D;
const BRASS = "#d9a040", INK = "#0a0708";

/** Tábuas em pé, com veio e nó. */
function planks(g: G, x: number, y: number, w: number, h: number, base: string, wide = 17) {
  for (let i = 0; i * wide < w; i++) {
    const px = x + i * wide, pw = Math.min(wide, x + w - px), c = shade(base, noise(i * 7 + 3) * 0.16 - 0.08);
    box(g, px, y, pw, h, c); box(g, px, y, 1, h, shade(c, 0.16)); box(g, px + pw - 1, y, 1, h, shade(c, -0.5));
    for (let k = 0; k < h / 13; k++) { const s = i * 31 + k, gx = px + 3 + Math.floor(noise(s) * Math.max(1, pw - 6)), gy = y + noise(s + 50) * h; box(g, gx, gy, 1, Math.min(6 + noise(s + 9) * 20, y + h - gy), shade(c, noise(s + 4) > 0.5 ? 0.12 : -0.22)); }
    if (noise(i + 80) > 0.6) { const ky = y + noise(i + 20) * h; disc(g, px + pw / 2, ky, 2, 3, shade(c, -0.35)); disc(g, px + pw / 2, ky, 1, 1, shade(c, -0.6)); }
  }
}
/** Cantoneira de latão com um rebite. */
function corner(g: G, x: number, y: number, sx: 1 | -1, sy: 1 | -1) {
  const at = (u: number, v: number, w: number, h: number, c: string) => box(g, sx > 0 ? x + u : x - u - w, sy > 0 ? y + v : y - v - h, w, h, c);
  at(0, 0, 13, 4, "#8a5c26"); at(0, 0, 4, 13, "#8a5c26"); at(0, 0, 12, 3, BRASS); at(0, 0, 3, 12, BRASS); at(0, 0, 11, 1, "#ffe6a8"); at(5, 5, 2, 2, BRASS); at(9, 1, 1, 1, "#5c3812"); at(1, 9, 1, 1, "#5c3812");
}

/** Viga do alto: madeira vermelha com filete de latão e uma fileira de lâmpadas, como o letreiro do carrinho. */
export function drawBeam(g: G, w: number, h: number, t: number, calm: boolean) {
  box(g, 0, 0, w, h, "#4a1f1a"); mist(g, 0, 0, w, h, "#7a3220", 0.75, 0);
  for (let i = 0; i < w / 9; i++) box(g, noise(i) * w, 2 + noise(i + 40) * (h - 10), 8 + noise(i + 7) * 26, 1, noise(i + 3) > 0.5 ? "#5e2a1e" : "#36151a");
  box(g, 0, h - 6, w, 1, INK); box(g, 0, h - 5, w, 4, "#9a5a28"); box(g, 0, h - 5, w, 1, "#f0c068"); box(g, 0, h - 1, w, 1, INK);
  const n = Math.max(2, Math.round(w / 18));
  for (let i = 0; i < n; i++) { const x = Math.round(((i + 0.5) / n) * w), on = calm || (Math.floor(t * 2) + i) % 4 !== 0; if (on) glow(g, x, h - 3, 9, "#ffb84a", 0.5); box(g, x - 1, h - 4, 2, 2, on ? "#fff3c4" : "#6b3a1c"); }
}

/** Fundo do armário da loja: tábuas escuras, luz de cima e uma coluna de cada lado. */
export function drawCabinet(g: G, w: number, h: number) {
  // tábuas escuras: o texto das janelas fica por cima delas
  planks(g, 0, 0, w, h, "#35211a");
  mist(g, 0, 0, w, Math.min(40, h), "#7a4824", 0.45, 0); mist(g, 0, h - Math.min(90, h), w, Math.min(90, h), "#150c0c", 0, 0.75);
  for (const x of [0, w - 5]) { box(g, x, 0, 5, h, "#6b4426"); box(g, x, 0, 1, h, "#b0763e"); box(g, x + 4, 0, 1, h, "#23130e"); for (let y = 10; y < h; y += 26) { box(g, x + 2, y, 1, 8, "#8a5a30"); } }
}
/** Lateral de couro da árvore: costura dourada em volta e cantoneiras. */
export function drawLeather(g: G, w: number, h: number) {
  box(g, 0, 0, w, h, "#33201f"); mist(g, 0, 0, w, Math.min(80, h), "#543430", 0.6, 0); mist(g, 0, h - Math.min(120, h), w, Math.min(120, h), "#170d12", 0, 0.7);
  for (let i = 0; i < (w * h) / 70; i++) { const x = noise(i * 3) * w, y = noise(i * 5 + 1) * h; box(g, x, y, 1 + noise(i) * 2, 1, noise(i + 9) > 0.5 ? "#3f2927" : "#291819"); }
  box(g, 0, 0, 2, h, INK); box(g, 2, 0, 1, h, BRASS);
  for (let y = 7; y < h - 7; y += 5) for (const x of [7, w - 5]) box(g, x, y, 1, 3, "#a87a3c");
  for (let x = 9; x < w - 7; x += 5) for (const y of [4, h - 5]) box(g, x, y, 3, 1, "#a87a3c");
  corner(g, w, 0, -1, 1); corner(g, w, h, -1, -1);
}

/** Estojo das cartas: veludo azul da noite num caixilho de madeira, com cantoneiras e a luz vindo de cima. */
export function drawCase(g: G, w: number, h: number) {
  box(g, 0, 0, w, h, "#151a30"); mist(g, 0, 0, w, Math.round(h * 0.5), "#2b3358", 0.75, 0); mist(g, 0, Math.round(h * 0.55), w, h - Math.round(h * 0.55), "#0b0d1a", 0, 0.75);
  for (let i = 0; i < (w * h) / 60; i++) box(g, noise(i * 3 + 2) * w, noise(i * 5 + 4) * h, 1, 1 + noise(i) * 2, noise(i + 9) > 0.5 ? "#2f3760" : "#0f1326");
  for (const [k, c] of [[0, "#23130e"], [1, "#8a5a30"], [2, "#6b4426"], [3, "#5a3820"], [4, INK], [5, INK]] as const) { box(g, k, k, w - k * 2, 1, c); box(g, k, h - k - 1, w - k * 2, 1, c); box(g, k, k, 1, h - k * 2, c); box(g, w - k - 1, k, 1, h - k * 2, c); }
  corner(g, 1, 1, 1, 1); corner(g, w - 1, 1, -1, 1); corner(g, 1, h - 1, 1, -1); corner(g, w - 1, h - 1, -1, -1);
}
/** Couro da mochila e do guarda-roupa: costura dos dois lados e grão. */
export function drawHide(g: G, w: number, h: number) {
  box(g, 0, 0, w, h, "#33201f"); mist(g, 0, 0, w, Math.min(60, h), "#4d302b", 0.6, 0); mist(g, 0, h - Math.min(80, h), w, Math.min(80, h), "#1b1014", 0, 0.7);
  for (let i = 0; i < (w * h) / 70; i++) { const x = noise(i * 3) * w, y = noise(i * 5 + 1) * h; box(g, x, y, 1 + noise(i) * 2, 1, noise(i + 9) > 0.5 ? "#3f2927" : "#291819"); }
  for (let y = 4; y < h - 4; y += 5) for (const x of [1, w - 2]) box(g, x, y, 1, 3, "#a87a3c");
}
/** Placa de um herói no armário: madeira com veludo na cor do time do lado do rosto. Escolhida, a moldura é de latão. */
export function drawPlaque(g: G, w: number, h: number, tint: string, on: boolean) {
  box(g, 0, 0, w, h, INK); box(g, 1, 1, w - 2, h - 2, on ? BRASS : "#7c4e28"); box(g, 1, 1, w - 2, 1, on ? "#fff0c0" : "#b87c40"); box(g, 1, 1, 1, h - 2, on ? "#ffe6a8" : "#a06a36"); box(g, 2, 2, w - 4, h - 4, INK);
  planks(g, 3, 3, w - 6, h - 6, "#3a231b", 200);
  const cloth = mix("#2a1216", tint, on ? 0.3 : 0.2), W = Math.round(w * 0.55);
  for (let x = 0; x < W; x++) { const fold = Math.sin(x * 0.55) * 0.5 + Math.sin(x * 0.21 + 1) * 0.5; g.globalAlpha = 1 - (x / W) ** 2; box(g, 3 + x, 3, 1, h - 6, shade(cloth, fold * 0.14)); }
  g.globalAlpha = 1; mist(g, 3, h - 12, w - 6, 9, INK, 0, 0.5);
}
export type SignKind = "team" | "formation" | "tree" | "shop" | "mini" | "goals" | "forge" | "map" | "quit";
/** Altura da janelinha da placa, em pontos. */
const PANE = 13;
/** Placa do menu: tábua com moldura e, quando abre uma tela, uma janelinha com o material dela. Sem `kind` é a placa pequena, só com um ícone. */
export function drawSign(g: G, w: number, h: number, on: boolean, kind?: SignKind) {
  box(g, 0, 0, w, h, INK); box(g, 1, 1, w - 2, h - 2, on ? BRASS : "#7c4e28"); box(g, 1, 1, w - 2, 1, on ? "#fff0c0" : "#b87c40"); box(g, 1, 1, 1, h - 2, on ? "#ffe6a8" : "#a06a36"); box(g, 1, h - 2, w - 2, 1, on ? "#8a5c26" : "#4a2d1c"); box(g, 2, 2, w - 4, h - 4, INK);
  planks(g, 3, 3, w - 6, h - 6, on ? "#5c3a24" : "#442a1e", 60 + w);
  if (!kind) { mist(g, 3, 3, w - 6, 5, "#8a5a30", 0.4, 0); return; }
  const x = 3, y = 3, W = w - 6, cx = Math.round(w / 2);
  if (kind === "formation") {
    box(g, x, y, W, PANE, "#b8935a"); mist(g, x, y, W, PANE, "#d9bb80", 0.9, 0.1);
    for (const r of [5, 9, 13]) for (let i = 0; i < r * 6; i++) { const a = (i / (r * 6)) * Math.PI * 2, px = cx - 7 + Math.cos(a) * r * 1.5, py = y + 10 + Math.sin(a) * r * 0.8; if (i % 7 < 5 && px >= x && px < x + W && py >= y && py < y + PANE) box(g, px, py, 1, 1, "#967040"); }
  } else if (kind === "goals") {
    // papel pregado na tábua
    box(g, x, y, W, PANE, "#c9a86e"); mist(g, x, y, W, PANE, "#eedcae", 0.9, 0.1);
    for (const px of [4, W - 6]) { box(g, x + px, y + 2, 2, 2, "#7d1f28"); box(g, x + px, y + 2, 1, 1, "#ff9c86"); }
    for (let r = 0; r < 3; r++) { box(g, x + 3, y + 5 + r * 3, 5 + noise(r + 3) * 3, 1, "#8a6638"); box(g, x + W - 10, y + 5 + r * 3, 5 + noise(r) * 2, 1, "#8a6638"); }
  } else if (kind === "forge") {
    // boca da fornalha
    box(g, x, y, W, PANE, "#2a1a1c"); for (let r = 0; r < 4; r++) for (let i = -1; i < W / 9; i++) box(g, x + i * 9 + (r % 2) * 4, y + r * 4, 8, 3, "#3d2626");
    mist(g, x, y + 3, W, PANE - 3, "#e0602a", 0, 0.85);
    for (let i = 0; i < 12; i++) box(g, x + noise(i * 7) * W, y + 2 + noise(i * 11 + 3) * (PANE - 4), 1, 1, i % 3 ? "#ffb84a" : "#fff3c4");
  } else if (kind === "quit") {
    // listras de aviso, como a cancela de uma obra
    box(g, x, y, W, PANE, "#7d2a22"); for (let r = 0; r < PANE; r++) for (let i = -PANE; i < W; i += 12) { const l = Math.max(0, i + r), e = Math.min(W, i + r + 6); if (e > l) box(g, x + l, y + r, e - l, 1, "#5a1c1c"); }
  } else if (kind === "map") {
    // fim de tarde na cidade: a silhueta dos prédios
    box(g, x, y, W, PANE, "#4a3a5e"); mist(g, x, y, W, PANE, "#e08a5a", 0, 0.8);
    for (let i = 0; i * 4 < W; i++) { const n = 3 + Math.round(noise(i * 5 + 2) * 7); box(g, x + i * 4, y + PANE - n, Math.min(4, W - i * 4), n, i % 2 ? "#1c1a2e" : "#26223a"); if (noise(i * 3) > 0.5) box(g, x + i * 4 + 1, y + PANE - n + 2, 1, 1, "#ffd98a"); }
  } else if (kind === "tree") {
    box(g, x, y, W, PANE, "#171233"); mist(g, x, y, W, PANE, "#3d2a68", 0, 0.8);
    for (let i = 0; i < 14; i++) box(g, x + noise(i * 7) * W, y + noise(i * 11 + 3) * (PANE - 2), 1, 1, i % 4 ? "#8f86c9" : "#fff3cf");
  } else {
    const cloth = kind === "shop" ? "#5c1c2c" : kind === "team" ? "#54342a" : "#1d3f49";
    for (let i = 0; i < W; i++) box(g, x + i, y, 1, PANE, shade(cloth, (Math.sin(i * 0.8) * 0.5 + Math.sin(i * 0.31 + 1) * 0.5) * (kind === "team" ? 0.06 : 0.2)));
    if (kind === "team") for (let i = 1; i < W - 2; i += 4) { box(g, x + i, y + 1, 2, 1, "#a87a3c"); box(g, x + i, y + PANE - 2, 2, 1, "#a87a3c"); }
  }
  g.save(); g.beginPath(); g.rect(x, y, W, PANE); g.clip(); glow(g, cx, y + 9, W * 0.55, "#ffd9a0", on ? 0.6 : 0.26); g.restore();
  if (kind !== "team") mist(g, x, y, W, 4, INK, 0.7, 0);
  box(g, x, y + PANE, W, 1, INK); box(g, x, y + PANE + 1, W, 1, on ? "#ffe6a8" : "#8a5a30");
}
/** O Baú de Aventura. (x, y) é o meio da base; `items` é o que já tem nele: com algum, a fresta brilha, e cheio transborda. */
export function drawChest(g: G, x: number, y: number, t: number, o: { items: number; open?: boolean; lit?: boolean; /** De 0 a 1: a tampa se levanta um pouco e a luz escapa. */ peek?: number }) {
  const l = x - 17, full = o.items >= 10, some = o.items > 0, wood = o.lit ? "#a86e3a" : "#8a5a30", hop = full && !o.open && t > 0 && t % 3.2 < 0.24 ? 1 : 0, lift = Math.round((o.open ? 0 : (o.peek ?? 0)) * 3), top = y - 13 - hop - lift;
  g.globalAlpha = 0.45; box(g, l - 1, y - 1, 36, 3, "#000"); g.globalAlpha = 1;
  if (some) glow(g, x, y - 14, full ? 34 : 24, "#ffc84a", (full ? 0.5 : 0.3) + Math.sin(t * 2.4) * 0.07);
  // corpo
  box(g, l - 1, y - 14, 36, 15, INK); box(g, l, y - 13, 34, 13, wood);
  for (let i = 1; i < 5; i++) box(g, l + i * 7 - 1, y - 13, 1, 13, shade(wood, -0.4));
  box(g, l, y - 13, 34, 1, shade(wood, 0.3)); box(g, l, y - 2, 34, 2, shade(wood, -0.45));
  for (const bx of [l, l + 30]) { box(g, bx, y - 13, 4, 13, "#a87c30"); box(g, bx, y - 13, 1, 13, "#f0c868"); }
  if (o.open) {
    // tampa aberta para trás e o que sobrou brilhando dentro
    box(g, l, y - 27, 36 - 1, 11, INK); box(g, l + 1, y - 26, 33, 9, shade(wood, -0.35)); box(g, l + 1, y - 26, 33, 1, "#f0c868"); for (const bx of [l + 1, l + 30]) box(g, bx, y - 26, 4, 9, "#8a6426");
    box(g, l, y - 17, 35, 4, "#1a0f0c");
  } else {
    if (lift) { glow(g, x, y - 15, 26, "#ffc84a", 0.13 * lift); box(g, l - 1, y - 13 - lift, 36, lift, INK); box(g, l + 1, y - 13 - lift, 32, lift, "#ffe08a"); }
    box(g, l - 1, top - 10, 36, 11, INK); box(g, l, top - 9, 34, 8, shade(wood, 0.1)); box(g, l + 1, top - 10, 32, 1, shade(wood, 0.35)); box(g, l, top - 2, 34, 1, shade(wood, -0.4));
    for (const bx of [l, l + 30]) { box(g, bx, top - 9, 4, 8, "#c0923c"); box(g, bx, top - 9, 1, 8, "#ffe6a8"); }
    if (some) box(g, l + 1, top - 1, 32, hop ? 3 : 1, "#ffe08a");
    box(g, x - 3, top - 4, 7, 8, INK); box(g, x - 2, top - 3, 5, 6, BRASS); box(g, x - 2, top - 3, 5, 1, "#fff0c0"); box(g, x, top - 1, 1, 3, INK);
  }
  if (o.open || full) for (let i = 0; i < 7; i++) { const gx = l + 4 + i * 4, gy = y - 15 - (i % 3 ? 2 : 0) - (o.open ? 1 : 11); if (!o.open && i % 2) continue; if (o.open) { box(g, gx, gy, 5, 4, "#c0923c"); box(g, gx, gy, 5, 1, "#fff0b0"); } }
  if (some && t > 0) for (let i = 0; i < (full ? 5 : 3); i++) { const k = (t * 0.45 + noise(i * 5)) % 1; g.globalAlpha = 1 - k; box(g, l + 4 + noise(i * 3 + 1) * 26, y - 22 - k * 16, 1, 1, "#ffe9a8"); g.globalAlpha = 1; }
}

/** A forja: fornalha de tijolo acesa, a bigorna no meio e, em cima dela, os estilhaços já juntados. `hot`: há minério para uma peça. */
export function drawForge(g: G, w: number, h: number, t: number, shards: number, hot: boolean) {
  const cx = Math.round(w / 2), floor = h - 9, beat = 0.8 + Math.sin(t * 3) * 0.08 + Math.sin(t * 7.3) * 0.05;
  box(g, 0, 0, w, h, INK); box(g, 1, 1, w - 2, h - 2, "#2a1a1c");
  for (let r = 0; r * 6 < h; r++) for (let i = -1; i * 14 < w; i++) { const x = i * 14 + (r % 2) * 7, c = shade("#4a2c28", noise(r * 31 + i) * 0.3 - 0.15); box(g, Math.max(1, x), 1 + r * 6, Math.min(13, w - 1 - x), 5, c); }
  mist(g, 1, 1, w - 2, h - 2, INK, 0.75, 0);
  // duas bocas de fogo, uma de cada lado
  for (const fx of [Math.round(w * 0.17), Math.round(w * 0.83)]) {
    glow(g, fx, floor - 8, 46, "#ff7a2e", 0.6 * beat);
    disc(g, fx, floor - 14, 17, 14, "#6b4426"); box(g, fx - 17, floor - 14, 35, 14, "#6b4426"); disc(g, fx, floor - 13, 14, 11, INK); box(g, fx - 14, floor - 13, 29, 13, INK);
    for (let i = -12; i <= 12; i += 2) { const tall = (1 - Math.abs(i) / 15) * 15 * (0.65 + 0.35 * Math.sin(t * 5 + i * 1.7)); box(g, fx + i, floor - tall, 2, tall, "#d9481c"); box(g, fx + i, floor - tall * 0.65, 2, tall * 0.65, "#ff9a2e"); box(g, fx + i, floor - tall * 0.3, 2, tall * 0.3, "#fff0a0"); }
  }
  box(g, 1, floor, w - 2, h - floor - 1, "#33201c"); box(g, 1, floor, w - 2, 1, "#8a5a30"); pool(g, cx, floor + 2, 40, 4, "#ff9a4a", 0.4 * beat);
  // bigorna
  const y = floor - 1;
  box(g, cx - 13, y - 4, 27, 5, INK); box(g, cx - 12, y - 3, 25, 3, "#4a525c"); box(g, cx - 7, y - 9, 15, 6, INK); box(g, cx - 6, y - 9, 13, 6, "#39414a");
  box(g, cx - 24, y - 17, 46, 9, INK); box(g, cx - 16, y - 16, 37, 7, "#5a646f"); box(g, cx - 23, y - 16, 8, 3, "#5a646f"); box(g, cx - 23, y - 16, 44, 1, "#b8c4cc"); box(g, cx - 16, y - 10, 37, 1, "#343b44");
  glow(g, cx, y - 20, hot ? 40 : 20, hot ? "#a88aff" : "#ff9a4a", (hot ? 0.75 : 0.25) * beat);
  // um lugar por estilhaço: vazio é só o contorno
  for (let i = 0; i < 3; i++) {
    const on = i < shards, x = cx + (i - 1) * 13, up = y - 31 - (on ? Math.round(Math.sin(t * 1.8 + i) * 1.4) : 0);
    if (on) glow(g, x, up + 4, 12, "#7af0ff", 0.5);
    box(g, x - 1, up - 1, 3, 11, on ? INK : "#5c4a48"); box(g, x - 3, up + 2, 7, 5, on ? INK : "#5c4a48"); box(g, x - 1, up, 3, 9, on ? "#7a4ae0" : "#1d1416"); box(g, x - 2, up + 3, 5, 3, on ? "#7a4ae0" : "#1d1416");
    if (on) { box(g, x - 1, up + 2, 1, 5, "#7af0ff"); box(g, x - 1, up + 3, 1, 1, "#ffffff"); box(g, x + 1, up + 5, 1, 2, "#ff9ad0"); }
  }
  for (let i = 0; i < (hot ? 22 : 10); i++) { const k = (t * 0.4 + noise(i * 5)) % 1; g.globalAlpha = 1 - k; box(g, noise(i * 9 + 1) * w, floor - k * (h - 14), 1, 1, i % 3 ? "#ffb84a" : "#fff3c4"); }
  g.globalAlpha = 1;
}

/** Correntes que seguram as placas: a da esquerda vai até o fim, a da direita até `right`. */
export function drawChains(g: G, w: number, h: number, right: number) {
  for (const [x, end] of [[7, h], [w - 8, right]] as const) for (let y = 0; y < end; y += 4) { box(g, x - 1, y, 3, 4, INK); box(g, x, y, 1, 3, "#a88046"); box(g, x, y, 1, 1, "#ffe6a8"); }
}
/** Painel embaixo do palco: uma viga de madeira com uma placa por herói e, no palco estreito, a faixa dos números depois delas. */
export function drawConsole(g: G, w: number, h: number, team: number, seats: { x: number; w: number; tint: string }[]) {
  box(g, 0, 0, w, h, INK); planks(g, 0, 1, w, h - 1, "#2c1b16", 23); box(g, 0, 1, w, 1, "#8a5a30");
  for (const s of seats) { g.save(); g.translate(s.x, 1); drawPlaque(g, s.w, team - 1, s.tint, false); g.restore(); }
  if (h <= team) return;
  box(g, 0, team + 1, w, h - team - 1, "#4a1f1a"); mist(g, 0, team + 1, w, h - team - 1, "#7a3220", 0.6, 0);
  box(g, 0, team + 1, w, 1, INK); box(g, 0, team + 2, w, 1, BRASS); box(g, 0, team + 3, w, 1, "#8a5c26"); box(g, 0, team + 4, w, 1, INK);
}
/** Vitrine do herói escolhido: cortina na cor do time, lâmpada em cima e o tablado onde ele pisa. Devolve onde fica o pé. */
export function drawStand(g: G, w: number, h: number, tint: string, cx = Math.round(w * 0.43)): { x: number; y: number } {
  const floor = h - 6, cloth = mix("#2a1216", tint, 0.34), lamp = mix(tint, "#ffd9a0", 0.55);
  box(g, 0, 0, w, h, INK); box(g, 1, 1, w - 2, h - 2, "#8a5c26"); box(g, 1, 1, w - 2, 1, "#ffe6a8"); box(g, 1, 1, 1, h - 2, BRASS); box(g, 2, 2, w - 4, h - 4, INK);
  for (let x = 3; x < w - 3; x++) { const fold = Math.sin(x * 0.55) * 0.5 + Math.sin(x * 0.21 + 1) * 0.5, side = Math.abs(x - cx) / w; box(g, x, 3, 1, floor - 3, shade(cloth, fold * 0.16 - side * side * 0.9)); }
  mist(g, 3, 3, w - 6, 8, INK, 0.85, 0);
  g.save(); g.beginPath(); g.rect(3, 3, w - 6, floor - 3); g.clip(); glow(g, cx, 6, h * 0.8, lamp, 0.4); glow(g, cx, floor, w * 0.5, lamp, 0.3); g.restore();
  box(g, cx - 1, 2, 2, 2, "#5c3812"); taper(g, cx, 3, 5, 11, 4, "#8a5c26"); box(g, cx - 5, 6, 11, 1, BRASS); box(g, cx - 2, 7, 5, 2, "#fff6d0");
  box(g, 3, floor, w - 6, h - floor - 3, "#6b4426"); box(g, 3, floor, w - 6, 1, "#d39a56"); box(g, 3, floor + 2, w - 6, 1, "#4a2d1c"); pool(g, cx, floor + 1, 15, 2, "#23130e", 0.9);
  return { x: cx, y: floor + 1 };
}
/** Mapa da batalha, em papel: morros, mata e o caminho tracejado do time até o X dos inimigos, à direita. */
export function drawMap(g: G, w: number, h: number) {
  drawPaper(g, w, h, "#b04a34");
  const ink = "#c4a066", W = w - 10, H = h - 10;
  // curvas de nível em dois morros
  for (const [mx, my, big] of [[0.2, 0.62, 30], [0.78, 0.34, 26]] as const) for (let r = 6; r < big; r += 6) for (let i = 0; i < r * 7; i++) { const a = (i / (r * 7)) * Math.PI * 2, R = r + Math.sin(a * 3 + mx * 9) * 2.4, x = 5 + W * mx + Math.cos(a) * R * 1.5, y = 5 + H * my + Math.sin(a) * R; if (i % 9 < 7 && x > 5 && x < w - 7 && y > 5 && y < h - 7) box(g, x, y, 1, 1, ink); }
  // mata
  for (let i = 0; i < 9; i++) { const x = 9 + noise(i * 7 + 2) * (W - 14), y = 9 + noise(i * 11 + 5) * (H - 12); box(g, x, y, 1, 4, ink); box(g, x - 2, y, 5, 1, ink); box(g, x - 1, y - 2, 3, 1, ink); }
  // caminho e X
  const y0 = h - 11; for (let x = 12; x < w - 22; x += 6) box(g, x, y0 + Math.sin(x * 0.07) * 2, 3, 1, "#8c5a34");
  for (let k = -3; k <= 3; k++) { box(g, w - 15 + k, y0 + k, 2, 1, "#a83426"); box(g, w - 15 + k, y0 - k, 2, 1, "#a83426"); }
  for (const [x, y, sx, sy] of [[1, 1, 1, 1], [w - 4, 1, -1, 1], [1, h - 4, 1, -1], [w - 4, h - 4, -1, -1]] as const) { disc(g, x + 2 * sx, y + 2 * sy, 2, 2, "#5c3812"); box(g, x + 2 * sx - 1, y + 2 * sy - 1, 2, 2, BRASS); }
}

/** Cor clara do jogo escurecida até dar leitura em cima do papel. */
export const onPaper = (color: string) => `color-mix(in oklab, ${color} 42%, var(--color-px-paper-ink))`;

/** Papel envelhecido, com a borda gasta e uma sombra embaixo. */
export function drawPaper(g: G, w: number, h: number, seal: string) {
  g.clearRect(0, 0, w, h);
  const W = w - 2, H = h - 2, bite = (i: number) => (noise(i * 2.3) > 0.82 ? 1 : 0);
  for (let y = 0; y < H; y++) box(g, 2 + bite(y), y + 2, W - 1, 1, "#000000");
  for (let y = 0; y < H; y++) { const l = bite(y) + (y < 1 || y > H - 2 ? 1 : 0), r = bite(y + 500) + (y < 1 || y > H - 2 ? 1 : 0); box(g, l, y, W - l - r, 1, "#e6cf9f"); box(g, l, y, 1, 1, "#fff1cc"); box(g, W - r - 1, y, 1, 1, "#a8834f"); }
  mist(g, 2, 2, W - 4, Math.min(24, H - 4), "#f4e3ba", 0.9, 0); mist(g, 2, Math.max(2, H - 18), W - 4, Math.min(16, H - 4), "#c9a86e", 0, 0.8);
  for (let i = 0; i < (W * H) / 260; i++) box(g, 3 + noise(i * 4) * (W - 10), 3 + noise(i * 6 + 2) * (H - 6), 1 + noise(i) * 4, 1, "#d3b782");
  box(g, 1, H - 1, W - 2, 1, "#a8834f");
  // filete de tinta e uma faixa na cor da raridade ou do braço
  box(g, 3, 3, W - 6, 1, "#b8935a"); box(g, 3, H - 4, W - 6, 1, "#b8935a"); box(g, 3, 3, 1, H - 6, "#b8935a"); box(g, W - 4, 3, 1, H - 6, "#b8935a");
  box(g, 0, 8, 3, Math.max(4, H - 16), shade(seal, -0.35)); box(g, 0, 8, 2, Math.max(4, H - 16), seal);
}

/** Tábua de baixo do nicho, onde ficam o nome e o preço, em pontos. */
export const PLANK = 29;
/** Brilho que passa pela moldura da peça mais rara. */
const PRISM = ["#ffd86a", "#ff9ad0", "#a88aff", "#7af0ff"];
/** Leque de luz girando devagar atrás da peça. */
function rays(g: G, cx: number, cy: number, r: number, n: number, turn: number, c: string, a: number) {
  g.fillStyle = c;
  for (let i = 0; i < n; i++) { const k = turn + (i / n) * Math.PI * 2, half = (Math.PI / n) * (i % 2 ? 0.28 : 0.5); g.globalAlpha = a * (i % 2 ? 0.6 : 1); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(k - half) * r, cy + Math.sin(k - half) * r); g.lineTo(cx + Math.cos(k + half) * r, cy + Math.sin(k + half) * r); g.fill(); }
  g.globalAlpha = 1;
}
/** Estrela de quatro pontas que abre e fecha. */
function twinkle(g: G, x: number, y: number, k: number, c: string) { const r = Math.round(k * 3); if (r < 1) return; box(g, x - r, y, r * 2 + 1, 1, c); box(g, x, y - r, 1, r * 2 + 1, c); box(g, x, y, 1, 1, "#ffffff"); }

/** Nicho do armário: fundo de veludo, lâmpada na cor da raridade e a tábua com o preço. Aceso quando escolhido. O enfeite cresce com a raridade: Oracle ganha a luz em leque, Ascendant a moldura na cor dela e estrelas, Eternus o brilho que corre pela moldura. */
export function drawNiche(g: G, w: number, h: number, t: number, o: { tint: string; rank: number; on: boolean; gone: boolean; calm: boolean }) {
  const floor = h - PLANK, cx = Math.round(w / 2), rare = o.gone ? 0 : Math.max(0, o.rank - 2), lamp = o.gone ? "#5a4a44" : mix(o.tint, "#ffd9a0", rare ? 0.12 : 0.35);
  // moldura
  box(g, 0, 0, w, h, INK); box(g, 1, 1, w - 2, h - 2, o.on ? BRASS : "#7c4e28"); box(g, 1, 1, w - 2, 1, o.on ? "#fff0c0" : "#b87c40"); box(g, 1, 1, 1, h - 2, o.on ? "#ffe6a8" : "#a06a36"); box(g, 3, 3, w - 6, floor - 3, INK);
  // veludo em dobras, mais escuro nos cantos
  const cloth = mix("#3d1420", o.tint, [0.1, 0.24, 0.32, 0.36][rare]);
  for (let x = 4; x < w - 4; x++) { const fold = Math.sin(x * 0.55) * 0.5 + Math.sin(x * 0.21 + 1) * 0.5, side = Math.abs(x - cx) / (w / 2); box(g, x, 4, 1, floor - 4, shade(cloth, fold * 0.16 - side * side * 0.5)); }
  mist(g, 4, 4, w - 8, 7, INK, 0.9, 0);
  // luz da lâmpada
  const beat = o.calm ? 0 : Math.sin(t * 2.3 + o.rank) * 0.03, power = o.gone ? 0.12 : o.on ? 0.62 : 0.36;
  g.save(); g.beginPath(); g.rect(4, 4, w - 8, floor - 4); g.clip();
  glow(g, cx, 7, Math.min(w * 0.42, floor), lamp, power + beat); glow(g, cx, floor - 4, w * 0.3, lamp, power * 0.7);
  if (rare) rays(g, cx, floor - 24, Math.max(w, h), 6 + rare * 2, o.calm ? 0.2 : t * 0.14, mix(o.tint, "#fff3cf", 0.4), 0.07 + rare * 0.035);
  g.restore();
  pool(g, cx, floor - 2, Math.round(w * 0.27), 3, lamp, o.gone ? 0.3 : 0.8);
  box(g, cx - 1, 2, 2, 3, "#5c3812"); taper(g, cx, 4, 5, 11, 4, "#8a5c26"); box(g, cx - 5, 7, 11, 1, BRASS); box(g, cx - 2, 8, 5, 2, o.gone ? "#6b5a50" : "#fff6d0");
  // pedestal de madeira
  box(g, cx - 13, floor - 4, 27, 1, "#c98f4e"); box(g, cx - 13, floor - 3, 27, 3, "#6b4426"); box(g, cx - 11, floor - 2, 23, 1, "#8a5a30");
  // peça rara: faíscas subindo e, nas duas mais raras, estrelas que abrem e fecham
  if (rare && !o.calm) for (let i = 0; i < o.rank * 2; i++) { const k = (t * 0.32 + noise(i * 5)) % 1, x = cx + (noise(i * 9 + 1) - 0.5) * w * 0.55, y = floor - 5 - k * (floor - 14); g.globalAlpha = Math.sin(k * Math.PI); box(g, x, y, k > 0.6 ? 1 : 2, k > 0.6 ? 1 : 2, i % 2 ? o.tint : "#fff3cf"); g.globalAlpha = 1; }
  if (rare > 1) for (let i = 0; i < rare * 2; i++) { const beat = o.calm ? 0 : Math.floor(t * 0.5 + noise(i * 3)), k = o.calm ? 0.7 : Math.sin(((t * 0.5 + noise(i * 3)) % 1) * Math.PI), side = i % 2 ? 1 : -1; twinkle(g, Math.round(cx + side * w * (0.2 + noise(i * 7 + beat * 13) * 0.2)), Math.round(14 + noise(i * 11 + beat * 5) * (floor - 30)), k, rare > 2 ? PRISM[(i + beat) % 4] : mix(o.tint, "#fff3cf", 0.5)); }
  // tábua
  box(g, 1, floor, w - 2, PLANK - 1, "#5a3620"); box(g, 1, floor, w - 2, 1, o.on ? "#ffe6a8" : "#d39a56"); box(g, 1, floor + 1, w - 2, 2, "#8f5c30"); mist(g, 1, floor + 3, w - 2, PLANK - 5, "#33190f", 0.2, 0.85);
  for (let i = 0; i < w / 11; i++) box(g, 3 + noise(i * 3 + o.rank) * (w - 20), floor + 5 + noise(i + 30) * (PLANK - 9), 5 + noise(i) * 12, 1, "#6e4428");
  box(g, 1, h - 2, w - 2, 1, "#23130e");
  if (rare > 1) gild(g, w, h, floor, t, o.tint, rare > 2, o.calm);
}
/** Moldura das duas mais raras: filete na cor da raridade, com uma pedra em cada canto. Na mais rara, um brilho dá a volta nela. */
function gild(g: G, w: number, h: number, floor: number, t: number, tint: string, prism: boolean, calm: boolean) {
  const x1 = w - 3, y1 = floor - 1, around = (x1 - 2) * 2 + (y1 - 2) * 2;
  for (let i = 0; i < around; i++) {
    const a = x1 - 2, b = y1 - 2, [x, y] = i < a ? [2 + i, 2] : i < a + b ? [x1, 2 + i - a] : i < a * 2 + b ? [x1 - (i - a - b), y1] : [2, y1 - (i - a * 2 - b)];
    const at = ((i / around) * 8 - (calm ? 0 : t * 0.8)) % 8, wave = (at + 8) % 4, hit = !calm && (i / around - t * 0.16 + 100) % 0.5 < 0.05;
    box(g, x, y, 1, 1, hit ? "#ffffff" : prism ? mix(PRISM[Math.floor(wave)], PRISM[(Math.floor(wave) + 1) % 4], wave % 1) : mix(tint, "#fff3cf", 0.15));
  }
  for (const [x, y] of [[2, 2], [x1, 2], [2, h - 3], [x1, h - 3]]) { disc(g, x, y, 3, 3, INK); disc(g, x, y, 2, 2, tint); box(g, x - 1, y - 1, 1, 1, "#ffffff"); }
}

/** Fundo da árvore: noite de ameixa com névoa, estrelas e constelações riscadas em latão. */
export function drawAstral(g: G, w: number, h: number) {
  box(g, 0, 0, w, h, "#130c1c");
  mist(g, 0, 0, w, Math.round(h * 0.6), "#241233", 0.7, 0); mist(g, 0, Math.round(h * 0.5), w, h - Math.round(h * 0.5), "#0b1f26", 0, 0.75);
  for (const [x, y, rx, ry, c] of [[0.18, 0.28, 0.24, 0.2, "#43204f"], [0.82, 0.22, 0.26, 0.2, "#4a2030"], [0.76, 0.8, 0.28, 0.22, "#173f45"], [0.2, 0.78, 0.24, 0.2, "#1d2f55"]] as const) pool(g, Math.round(w * x), Math.round(h * y), Math.round(w * rx), Math.round(h * ry), c, 0.4);
  for (let i = 0; i < (w * h) / 420; i++) { const x = Math.floor(noise(i * 3 + 1) * w), y = Math.floor(noise(i * 7 + 2) * h), k = noise(i + 5); box(g, x, y, 1, 1, k > 0.85 ? "#fff3cf" : k > 0.5 ? "#a88fb8" : "#5a4670"); if (k > 0.97) { box(g, x - 1, y, 3, 1, "#e8cf9a"); box(g, x, y - 1, 1, 3, "#e8cf9a"); } }
  // constelações: poucas, só nos cantos, onde não há habilidade
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2 ? 0.8 : 0.05) * w, oy = (k > 1 ? 0.74 : 0.06) * h, pts = Array.from({ length: 5 }, (_, i) => [ox + (i / 4) * w * 0.15, oy + noise(k * 11 + i) * h * 0.18] as const);
    pts.forEach(([x, y], i) => { const next = pts[i + 1]; if (next) { const n = Math.ceil(Math.hypot(next[0] - x, next[1] - y)); for (let q = 3; q < n - 2; q += 3) box(g, x + ((next[0] - x) * q) / n, y + ((next[1] - y) * q) / n, 1, 1, "#7a5a3a"); } box(g, x - 1, y, 3, 1, BRASS); box(g, x, y - 1, 1, 3, BRASS); box(g, x, y, 1, 1, "#fff3cf"); });
  }
}
/** Moldura de latão por cima do mapa, como a de uma carta de tarô. */
export function drawFrame(g: G, w: number, h: number) {
  g.clearRect(0, 0, w, h);
  for (const [k, c] of [[3, INK], [4, "#8a5c26"], [7, "#5c3812"]] as const) { box(g, k, k, w - k * 2, 1, c); box(g, k, h - k - 1, w - k * 2, 1, c); box(g, k, k, 1, h - k * 2, c); box(g, w - k - 1, k, 1, h - k * 2, c); }
  corner(g, 2, 2, 1, 1); corner(g, w - 2, 2, -1, 1); corner(g, 2, h - 2, 1, -1); corner(g, w - 2, h - 2, -1, -1);
}

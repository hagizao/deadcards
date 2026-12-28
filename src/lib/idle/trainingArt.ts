import { mix } from "./brush";
import { drawChest } from "./furnitureArt";
import { artOf } from "./heroes";
import { glow, type HeroSkin } from "./render";
import { box, disc, mist, noise } from "./scenes";
import { artSprite, foeSprite, heroSprite } from "./sprites";

/** Cenas do treino da primeira visita: a mesa de quem está jogando e a noite em que o baú enche. */
type G = CanvasRenderingContext2D;
const INK = "#0a0708";

/** O time batendo num bicho, dentro de um retângulo pequeno: é o jogo visto de longe. */
function skirmish(g: G, x: number, y: number, w: number, h: number, t: number, skins: HeroSkin[]) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  box(g, x, y, w, h, "#12242c"); mist(g, x, y, w, h, "#2f6a68", 0, 0.7); box(g, x, y + h - 9, w, 9, "#1b1822"); box(g, x, y + h - 9, w, 1, "#4a3c48");
  const floor = y + h - 5, gap = Math.min(27, (w - 40) / 3);
  skins.forEach((s, i) => {
    const beat = t * 1.6 + i / 3, hit = beat % 1 < 0.3, art = artOf(s.hero), px = Math.round(x + 15 + (2 - i) * gap);
    const spr = art && s.hero ? artSprite(s.hero, "idle", Math.floor(t * 4 + i) % 4, s.wear) : heroSprite(s.look, "idle", Math.floor(t * 3 + i));
    g.drawImage(spr.img, px - spr.fx + (hit ? 2 : 0), floor - spr.fy);
    if (hit) box(g, px + 12 + (beat % 1) * 40, floor - 17 - i * 3, 5, 2, "#ffe6a8");
  });
  const foe = foeSprite("zombie", 1, "idle", Math.floor(t * 5) % 6), fx = Math.round(x + w - 13), hurt = (t * 4.8) % 1 < 0.25;
  g.drawImage(hurt ? foe.flash : foe.img, fx - foe.fx + (hurt ? 1 : 0), floor - foe.fy);
  g.restore();
}

/** Linhas de texto de mentira, para o que está aberto na frente do jogo. */
function lines(g: G, x: number, y: number, w: number, n: number, color: string, seed: number) { for (let i = 0; i < n; i++) box(g, x, y + i * 6, w * (0.55 + noise(i + seed) * 0.45), 2, color); }

/** A mesa com o monitor. Em outra aba, o jogo aparece na prévia da aba dele; na miniatura, numa janelinha por cima de outro programa. */
export function drawDesk(g: G, vw: number, vh: number, t: number, o: { mode: "tab" | "mini" | null; skins: HeroSkin[] }) {
  box(g, 0, 0, vw, vh, "#120f1a"); mist(g, 0, 0, vw, vh, "#2a2038", 0, 0.8);
  const w = Math.min(vw - 14, 250), h = Math.min(vh - 26, Math.round(w * 0.62)), x = Math.round((vw - w) / 2), y = Math.max(4, Math.round((vh - 22 - h) / 2)), cx = Math.round(vw / 2);
  // mesa e pé
  box(g, 0, y + h + 12, vw, vh, "#4d2f22"); box(g, 0, y + h + 12, vw, 1, "#b0763e"); box(g, cx - 7, y + h, 14, 11, "#1c1820"); box(g, cx - 22, y + h + 10, 44, 3, "#2c2632");
  glow(g, cx, y + h / 2, w * 0.62, "#5fb8c8", 0.16);
  box(g, x - 3, y - 3, w + 6, h + 6, INK); box(g, x - 2, y - 2, w + 4, h + 4, "#3a3442"); box(g, x, y, w, h, "#0f1a20");
  const bar = y + h - 10;
  if (o.mode === "mini") {
    // outro programa em tela cheia
    box(g, x, y, w, 9, "#3b3f6b"); for (let i = 0; i < 3; i++) disc(g, x + w - 6 - i * 8, y + 4, 2, 2, "#8d93c9");
    box(g, x, y + 9, w, h - 19, "#1a1c30"); box(g, x, y + 9, 34, h - 19, "#25284a"); lines(g, x + 5, y + 16, 24, Math.floor((h - 34) / 6), "#575d96", 3); lines(g, x + 42, y + 16, w * 0.5, Math.floor((h - 34) / 6), "#6d74b0", 9);
  } else {
    // navegador com duas abas; a do jogo é a da maçã
    box(g, x, y, w, 11, "#2c2a36"); const front = o.mode === "tab" ? 1 : 0;
    [0, 1].forEach((i) => { const tx = x + 3 + i * 52, on = i === front; box(g, tx, y + 2, 49, 9, on ? "#e8e2da" : "#46424f"); if (i) disc(g, tx + 6, y + 6, 2, 2, "#5a8ab8"); else { disc(g, tx + 6, y + 6, 2, 2, "#cf3a34"); box(g, tx + 6, y + 3, 1, 1, "#5fe0a0"); } box(g, tx + 12, y + 5, i ? 26 : 20, 2, on ? "#8a8078" : "#7c7686"); });
    if (o.mode === "tab") { box(g, x, y + 11, w, h - 21, "#e8e2da"); lines(g, x + w * 0.56, y + 19, w * 0.4, Math.floor((h - 36) / 6), "#b9b0a6", 5); }
    else skirmish(g, x, y + 11, w, h - 21, t, o.skins);
  }
  // barra de baixo: o navegador está aberto
  box(g, x, bar, w, 10, "#17151d"); disc(g, x + 8, bar + 4, 3, 3, "#cf3a34"); box(g, x + 7, bar + 1, 2, 2, "#ff9c86"); box(g, x + 4, bar + 8, 9, 1, "#5fe0a0");
  if (!o.mode) return;
  const pw = Math.min(112, Math.round(w * 0.5)), ph = Math.min(h - 34, 66), px = o.mode === "tab" ? x + 4 : x + w - pw - 5, py = o.mode === "tab" ? y + 15 : bar - ph - 5;
  g.globalAlpha = 0.45; box(g, px + 2, py + 3, pw + 2, ph + 2, "#000"); g.globalAlpha = 1;
  box(g, px - 2, py - 2, pw + 4, ph + 4, INK); box(g, px - 1, py - 1, pw + 2, ph + 2, "#d9a040");
  skirmish(g, px, py, pw, ph, t, o.skins);
}

/** Estrelas que saltam do meio e somem: a festa curta de cada acerto. */
export function drawBurst(g: G, vw: number, vh: number, t: number) {
  g.clearRect(0, 0, vw, vh);
  if (t > 1.1) return;
  for (let i = 0; i < 34; i++) {
    const a = noise(i) * Math.PI * 2, r = (14 + noise(i * 3) * 46) * (1 - (1 - t / 1.1) ** 3), x = vw / 2 + Math.cos(a) * r * 1.25, y = vh / 2 + Math.sin(a) * r + t * t * 16, c = ["#ffe6a8", "#ffb84a", "#8fffe0", "#ff9c86"][i % 4];
    g.globalAlpha = Math.min(1, (1.1 - t) * 2.4);
    if (i % 3) box(g, x, y, i % 2 ? 2 : 1, i % 2 ? 2 : 1, c); else { box(g, x - 2, y, 5, 1, c); box(g, x, y - 2, 1, 5, c); }
  }
  g.globalAlpha = 1;
}

/** O fim do treino: o time no palco, pulando debaixo de confete. */
export function drawCheer(g: G, vw: number, vh: number, t: number, o: { skins: HeroSkin[]; calm: boolean }) {
  const floor = vh - 14, mid = Math.round(vw / 2), gap = Math.min(46, vw / 4);
  box(g, 0, 0, vw, vh, "#1c1016"); mist(g, 0, 0, vw, floor, "#5a2430", 0, 0.75);
  // cortina dos dois lados e os canhões de luz
  for (const d of [-1, 1]) { g.fillStyle = "#ffe6a8"; for (let y = 0; y < floor; y += 1) { const k = y / floor, x = mid + d * (vw * 0.42 * (1 - k)) + Math.sin(t * 0.7 + d) * 9 * k, w = 5 + k * 34; g.globalAlpha = 0.09 * (1 - k * 0.45); g.fillRect(Math.round(x - w / 2), y, Math.round(w), 1); } g.globalAlpha = 1; }
  for (const side of [0, 1]) for (let i = 0; i < Math.max(14, vw * 0.13); i++) { const x = side ? vw - 1 - i : i, fold = Math.sin(i * 0.9 + Math.sin(t * 0.8) * 0.4); box(g, x, 0, 1, floor - (i > vw * 0.1 ? 3 : 0), fold > 0.45 ? "#c43a48" : fold > -0.4 ? "#93263a" : "#5e1828"); }
  for (let x = 0; x < vw; x++) { const q = Math.abs(Math.sin((x / vw) * Math.PI * 6)); box(g, x, 0, 1, 7 + q * 6, q > 0.75 ? "#c43a48" : "#93263a"); box(g, x, 7 + q * 6, 1, 2, "#e8bc5c"); }
  box(g, 0, floor, vw, vh - floor, "#7a4a2c"); box(g, 0, floor, vw, 1, "#c88a4c"); for (let x = 6; x < vw; x += 22) { box(g, x, floor + 9, 6, 3, "#ffe6a8"); glow(g, x + 3, floor + 9, 12, "#ffc46a", 0.5); }
  [1, 2, 0].forEach((i) => {
    const s = o.skins[i]; if (!s) return;
    const x = mid + (i === 0 ? 0 : i === 1 ? -gap : gap), hop = o.calm ? 0 : Math.max(0, Math.sin(t * 5 + i * 1.6)) * 7, art = artOf(s.hero), spr = art && s.hero ? artSprite(s.hero, "idle", Math.floor(t * 5 + i) % 4, s.wear) : heroSprite(s.look, "idle", Math.floor(t * 3 + i));
    g.globalAlpha = 0.4; disc(g, x, floor + 2, 12 - hop * 0.6, 2, "#000"); g.globalAlpha = 1; g.drawImage(spr.img, x - spr.fx, floor + 2 - hop - spr.fy);
  });
  for (let i = 0; i < 70; i++) { const fall = 14 + noise(i) * 16, y = o.calm ? noise(i * 3) * vh : (noise(i * 3) * vh + t * fall) % vh, x = noise(i * 7) * vw + Math.sin(t * 1.6 + i) * 5, flat = Math.sin(t * 5 + i) > 0; box(g, x, y, flat ? 3 : 1, flat ? 1 : 3, ["#ffd66e", "#5fe0a0", "#ff9c86", "#8fb8ff", "#e8a8ff"][i % 5]); }
}

/** O site fechado: a lua atravessa o céu em oito horas e o baú enche, um item de cada vez. */
export function drawNight(g: G, vw: number, vh: number, t: number, o: { hours: number; items: number; open: boolean; calm: boolean }) {
  const floor = vh - 16, k = o.hours / 8;
  const top = mix("#0b1024", "#3a4a78", Math.max(0, k - 0.6) * 1.6);
  box(g, 0, 0, vw, vh, top); mist(g, 0, 0, vw, floor, mix("#1a2648", "#e08a5a", Math.max(0, k - 0.7) * 1.8), 0, 0.85);
  for (let i = 0; i < 40; i++) if (o.calm || noise(i + Math.floor(t * 1.4)) > 0.12) { g.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.6) * 2.4); box(g, noise(i * 7) * vw, noise(i * 3 + 1) * floor * 0.7, 1, 1, "#cfe0ff"); g.globalAlpha = 1; }
  const mx = 16 + k * (vw - 32), my = floor * 0.5 - Math.sin(k * Math.PI) * floor * 0.32;
  glow(g, mx, my, 26, "#e8f0c8", 0.35); disc(g, mx, my, 8, 8, "#e6ecc4"); disc(g, mx - 2, my + 2, 2, 2, "#c4cda0"); disc(g, mx + 3, my - 3, 1, 1, "#c4cda0");
  for (let i = 0; i < Math.ceil(vw / 18); i++) { const h = 14 + noise(i * 5) * 26; box(g, i * 18, floor - h, 17, h, "#0d0f1c"); for (let j = 0; j < 3; j++) if (noise(i * 9 + j) > 0.62 + k * 0.3) box(g, i * 18 + 3 + j * 4, floor - h + 5 + noise(i + j) * 8, 2, 2, "#ffcf7a"); }
  box(g, 0, floor, vw, vh - floor, "#2a1d20"); box(g, 0, floor, vw, 1, "#7c5232");
  const cx = Math.round(vw / 4);
  g.save(); g.scale(2, 2); drawChest(g, cx, Math.round(floor / 2) + 3, o.calm ? 0 : t, { items: o.items, open: o.open }); g.restore();
  // o item que acabou de chegar cai dentro
  const drop = (o.hours / 0.8) % 1;
  if (!o.open && o.items < 10 && o.hours > 0 && drop > 0.45) { const y = floor - 92 + ((drop - 0.45) / 0.55) * 44; box(g, cx * 2 - 4, y - 1, 9, 9, INK); box(g, cx * 2 - 3, y, 7, 7, ["#8fd0ff", "#c08cff", "#ffd66e"][o.items % 3]); box(g, cx * 2 - 3, y, 7, 1, "#ffffff"); }
}

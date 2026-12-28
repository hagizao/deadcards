import { mix, type Brush, type Pt } from "./brush";
import { bend, claw, type Foe } from "./foeArt";
import type { BossKey } from "./items";

/** Chefões da jornada. O Walker, a Lich e os Patronos moram em `foePatrons.ts`; o Midboss e o Troubadour, em `foeArt.ts`. Mesma regra: olham para a esquerda, pés no (0, 0). */
export const TAU = Math.PI * 2;
export const INK = "#0e0b16";
export const shadow = (c: string, k = 0.35) => mix(c, "#12101a", k);
/** Onda que corre pelo corpo: cauda, tentáculo, pano. */
export const wave = (f: number, at: number, size: number) => Math.sin((f / 6 + at) * TAU) * size;
/** Corda de pontos com grossura que muda da base à ponta. */
export function rope(b: Brush, pts: Pt[], r0: number, r1: number, c: string, edge = true) {
  const n = pts.length - 1, r = (i: number) => r0 + ((r1 - r0) * i) / n;
  if (edge) for (let i = 0; i < n; i++) b.limb(...pts[i], ...pts[i + 1], r(i) + 1, r(i + 1) + 1, `!${shadow(c, 0.8)}`);
  for (let i = 0; i < n; i++) b.limb(...pts[i], ...pts[i + 1], r(i), r(i + 1), c);
}
export const flame = (b: Brush, x: number, y: number, h: number, f: number, seed: number, colors: readonly [string, string, string]) => {
  const k = 0.75 + 0.25 * Math.sin((f / 6 + seed * 0.37) * TAU), t = wave(f, seed * 0.6, 2), H = h * k, w = h * 0.3;
  b.poly([[x - w, y], [x - w * 0.8, y - H * 0.45], [x + t, y - H], [x + w * 0.9, y - H * 0.4], [x + w, y]], colors[0], true);
  b.poly([[x - w * 0.6, y], [x - w * 0.4, y - H * 0.35], [x + t * 0.6, y - H * 0.7], [x + w * 0.6, y - H * 0.3], [x + w * 0.6, y]], colors[1], true);
  b.poly([[x - w * 0.3, y], [x, y - H * 0.42], [x + w * 0.35, y]], colors[2], true);
};

export const BOSS_ART: Record<Exclude<BossKey, "midboss" | "troubadour" | "walker" | "lich" | "king" | "mother">, Foe> = {
  // ---------- jacaré albino e cego, com um trilho cravado nas costas ----------
  gator: {
    tall: 58, wide: 54, zoom: { 3: 1.2 }, muzzle: [-48, -20], shot: "#ffd0d8", bits: "#e8dccf",
    draw: (b, { pose, f, s, c, walk }) => {
      const pale = "#e6dacb", mid = "#c9b6a8", pink = "#f0a0ac", belly = "#f6eee0", y = pose === "wind" ? -3 : pose === "hit" ? 1 : Math.round(s), x = pose === "hit" ? -8 : pose === "wind" ? 6 : 0, gape = pose === "hit" ? 4 : pose === "wind" ? 17 : pose === "cast" ? 11 + (f % 2) * 3 : 3 + Math.max(0, c);
      // cauda que serpenteia
      const tail = Array.from({ length: 7 }, (_, i): Pt => [26 + i * 7, -17 - i * 1.6 - Math.max(0, i - 3) * 3 + wave(f, i * 0.13, i * 0.75)]);
      rope(b, tail, 10, 1.6, mid); tail.slice(1, 6).forEach(([tx, ty], i) => b.poly([[tx - 4, ty - 8 + i], [tx, ty - 14 + i * 1.4], [tx + 4, ty - 7 + i]], pale));
      // pernas de trás
      const foot = (fx: number, st: number, col: string) => { bend(b, [fx + 3, -14 + y], [fx + 6 + st * 2, -8], [fx + st * 5, -2], 4, col, true); b.box(fx - 6 + st * 5, -2, 9, 2, col); for (let i = 0; i < 3; i++) b.box(fx - 8 + i * 3 + st * 5, -1, 2, 1, "#5a4048"); };
      foot(24, -walk, shadow(mid, 0.3)); foot(-12, walk, shadow(mid, 0.3));
      b.ball(8, -20 + y, 27, 14, pale, true); b.ball(8, -13 + y, 23, 7, `!${belly}`); for (let i = 0; i < 6; i++) b.box(-10 + i * 7, -14 + y, 4, 1, "#d8c4b0");
      for (let i = 0; i < 7; i++) { const px = -14 + i * 7, py = -30 + y - Math.sin((i / 6) * Math.PI) * 5; b.poly([[px - 4, py + 4], [px, py - 4], [px + 4, py + 4]], mid); }
      for (const [px, py] of [[-6, -25], [4, -22], [16, -26], [25, -20], [12, -30]]) b.box(px, py + y, 3, 2, mid);
      // cicatriz e o trilho torto
      b.limb(4, -33 + y, 20, -27 + y, 0.8, 0.6, `!${pink}`); b.ball(13, -32 + y, 5, 3, "!#8a3a48");
      const rail = "#8a7a80"; b.limb(13, -31 + y, 20, -47 + y, 2.6, 2.4, rail, true); b.limb(20, -47 + y, 12, -58 + y, 2.4, 2.2, rail, true); b.limb(12, -31 + y, 18, -47 + y, 0.5, 0.5, "!#c8b8b8"); b.box(16, -45 + y, 8, 3, "#a8582c"); b.box(9, -59 + y, 7, 2, "#a8582c");
      foot(30, walk, pale); foot(-4, -walk, pale);
      // cabeça: focinho comprido, dentes por fora, olhos rosados sem pupila
      const hx = -20 + x, hy = -23 + y, up = gape * 0.62;
      b.poly([[hx + 6, hy + 4], [hx - 4, hy + 7 + gape * 0.3], [hx - 32, hy + 7 + gape * 0.5], [hx - 34, hy + 11 + gape * 0.5], [hx - 8, hy + 14 + gape * 0.2], [hx + 8, hy + 12]], mid); if (gape > 5) b.poly([[hx + 2, hy + 3], [hx - 28, hy + 2 - up * 0.6], [hx - 30, hy + 8 + gape * 0.5], [hx - 4, hy + 9 + gape * 0.2]], "#8a2f42", true);
      b.poly([[hx + 8, hy - 8], [hx - 2, hy - 11 - up * 0.2], [hx - 12, hy - 5 - up * 0.6], [hx - 33, hy - 2 - up], [hx - 36, hy + 3 - up], [hx - 30, hy + 5 - up * 0.9], [hx - 4, hy + 6], [hx + 8, hy + 6]], pale);
      for (let i = 0; i < 8; i++) { const k = i / 7; b.poly([[hx - 33 + i * 4, hy + 4 - up * (0.9 - k * 0.7)], [hx - 30 + i * 4, hy + 4 - up * (0.9 - k * 0.7)], [hx - 32 + i * 4, hy + 8 + (i % 2) * 2 - up * (0.9 - k * 0.7)]], "#fffaf0", true); if (i % 2) b.poly([[hx - 32 + i * 4, hy + 8 + gape * (0.5 - k * 0.3)], [hx - 29 + i * 4, hy + 8 + gape * (0.5 - k * 0.3)], [hx - 31 + i * 4, hy + 4 + gape * (0.5 - k * 0.3)]], "#fffaf0", true); }
      b.ball(hx - 33, hy - 3 - up, 2.4, 1.8, pink); b.ball(hx - 5, hy - 10 - up * 0.2, 5, 4.5, pale, true); b.ball(hx - 6, hy - 10 - up * 0.2, 3, 3, "!#ff8a9c"); b.ball(hx - 7, hy - 11 - up * 0.2, 1.4, 1.2, "!#ffe8ec"); b.limb(hx - 10, hy - 14, hx - 1, hy - 6, 0.5, 0.5, "!#b86a78");
    },
  },

  // ---------- ator sem cabeça, vestido de rei, com a cabeça na mão ----------
  cooke: {
    tall: 82, wide: 24, zoom: { 3: 1.14 }, muzzle: [-24, -48], floats: true, shot: "#8fffe0", bits: "#7a1a2c",
    draw: (b, { pose, f, s, c }) => {
      const robe = "#8f2034", deep = "#5a1424", fur = "#efe8dc", gold = "#e8bd5c", ghost = "#8fe8d8", y = Math.round(s * 2) - 5, x = pose === "hit" ? -4 : pose === "wind" ? 4 : 0, gone = pose === "hit";
      // capa de arminho
      b.poly([[-6 + x, -66 + y], [16 + x, -66 + y], [24, -40 + y], [29 + wave(f, 0, 2), -8 + y], [20 + wave(f, 0.2, 2), -2 + y], [8, -8 + y]], deep); for (let i = 0; i < 6; i++) { const px = 18 + i * 2 + (i > 3 ? wave(f, 0, 1.5) : 0), py = -58 + i * 9 + y; b.ball(px, py, 4, 5, fur); b.box(px - 1, py - 1, 2, 3, INK); }
      // túnica que se desfaz em névoa
      b.poly([[-10 + x, -62 + y], [12 + x, -62 + y], [15, -34 + y], [18 + wave(f, 0.1, 2), -10 + y], [10 + wave(f, 0.3, 2), -2 + y], [4, -9 + y], [-2 + wave(f, 0.5, 2), -1 + y], [-7, -10 + y], [-14 + wave(f, 0.7, 2), -4 + y], [-13, -34 + y]], robe);
      for (let i = 0; i < 7; i++) { const px = -12 + i * 5 + wave(f, i * 0.2, 1.5); b.box(px, -11 + y + (i % 3) * 3, 3, 3, ghost); b.box(px + 1, -6 + y + (i % 2) * 4 + (f % 3), 2, 2, mix(ghost, "#ffffff", 0.4)); }
      b.poly([[-4 + x, -60 + y], [4 + x, -60 + y], [4, -12 + y], [-4, -12 + y]], mix(robe, "#fff3cf", 0.12)); for (let i = 0; i < 6; i++) b.box(-1 + x * (1 - i / 6), -56 + i * 7 + y, 2, 2, gold); b.box(-12 + x * 0.5, -38 + y, 25, 4, gold); b.box(-3 + x * 0.5, -39 + y, 6, 6, "#fff0b0"); b.box(-1 + x * 0.5, -37 + y, 2, 2, "#c8303a");
      // gola e o toco do pescoço, com a chama
      for (let i = 0; i < 9; i++) b.ball(-13 + i * 3.4 + x, -64 + y + Math.abs(i - 4) * 0.7, 3, 3.4, i % 2 ? fur : mix(fur, "#a898a8", 0.3)); b.ball(1 + x, -66 + y, 6, 3, "!#c8b0a8"); b.ball(1 + x, -66 + y, 4, 2, "!#7a1a2c");
      for (let i = 0; i < 4; i++) flame(b, -3 + i * 3 + x, -65 + y, 13 + (i % 2) * 6 + (pose === "cast" ? 6 : 0), f, i, ["#2f9a8a", "#6fe8d0", "#ffffff"]);
      // braço de trás com cetro
      bend(b, [13 + x, -58 + y], [22, -46 + y], [19, -33 + y + (pose === "cast" ? -20 : 0)], 3.4, deep, true); const sy = pose === "cast" ? -20 : 0; b.limb(19, -28 + y + sy, 15, -58 + y + sy, 1, 1, gold); b.ball(15, -61 + y + sy, 3, 3, gold, true); b.box(14, -66 + y + sy, 2, 3, gold);
      // braço da frente e a cabeça
      const hand: Pt = pose === "hit" ? [-26, -54] : pose === "wind" ? [6, -78] : [-19, -42 + y + Math.round(c)], elbow: Pt = pose === "hit" ? [-17, -60] : pose === "wind" ? [-8, -72] : [-18, -50 + y]; bend(b, [-10 + x, -58 + y], elbow, hand, 3.6, robe, true); b.ball(elbow[0], elbow[1], 4, 3, fur); b.ball(hand[0], hand[1], 2.6, 2.4, ghost);
      if (!gone) { const hx = hand[0] - 2, hy = hand[1] - 9; b.ball(hx, hy, 7, 8, "#b8e8dc", true); b.poly([[hx + 1, hy - 7], [hx + 8, hy - 5], [hx + 9, hy + 6], [hx + 4, hy + 8], [hx + 3, hy - 2]], "#8a7a70"); b.box(hx - 5, hy - 3, 4, 1, "#4a5a5a"); b.box(hx - 5, hy - 1, 3, 2, "#ffffff"); b.box(hx, hy - 1, 2, 2, "#ffffff"); b.box(hx - 5, hy - 1, 1, 2, "#1a3a3a"); b.box(hx - 7, hy + 1, 2, 2, "#d0f0e8"); if (pose === "cast" || pose === "wind") b.ball(hx - 3, hy + 5, 3, 2.4, `!${INK}`); else b.box(hx - 5, hy + 5, 5, 1, "#3a6a64"); b.box(hx - 7, hy - 10, 14, 3, gold); for (let i = 0; i < 4; i++) b.poly([[hx - 7 + i * 4, hy - 10], [hx - 6 + i * 4, hy - 15], [hx - 3 + i * 4, hy - 10]], gold, true); b.box(hx - 1, hy - 9, 2, 1, "#c8303a"); }
    },
  },

  // ---------- dragão de papel com lanternas pelo corpo e um olho só ----------
  dragon: {
    tall: 90, wide: 56, zoom: { 3: 1.14 }, muzzle: [-44, -54], floats: true, shot: "#ffb03a", bits: "#d8342c",
    draw: (b, { pose, f, c }) => {
      const red = "#d0342c", gold = "#ffc84a", paper = "#ffe9b8", teal = "#2fa89a", x = pose === "hit" ? -7 : pose === "wind" ? 6 : 0, y = pose === "hit" ? 7 : pose === "wind" ? -5 : Math.round(c * 1.5), gape = pose === "hit" ? 9 : pose === "cast" ? 6 + (f % 2) * 2 : 3;
      // o corpo em S, gomo a gomo
      const at = (i: number): Pt => { const k = i / 11; return [-14 + x * (1 - k) + k * 74, -50 + y * (1 - k) - Math.sin(k * 6.6) * 19 + k * 8 + wave(f, k * 0.9, 2.5)]; };
      for (let i = 11; i >= 0; i--) {
        const [px, py] = at(i), r = 10.5 - i * 0.55;
        b.ball(px, py, r, r * 0.92, i % 2 ? red : mix(red, "#ff8a4a", 0.35), true); b.ball(px - 1, py + r * 0.45, r * 0.7, r * 0.35, `!${paper}`);
        b.poly([[px - 4, py - r + 2], [px + wave(f, i * 0.1, 1), py - r - 6], [px + 4, py - r + 2]], i % 2 ? gold : teal);
        if (i % 3 === 1) { const sway = wave(f, i * 0.2, 1.5); b.box(px + sway * 0.5, py + r - 1, 1, 4, "#5a2418"); b.ball(px + sway, py + r + 7, 4.5, 5, "#ff7a2a", true); b.ball(px + sway - 1, py + r + 7, 2.4, 3.4, "!#ffe9a0"); b.box(px + sway - 3, py + r + 2, 6, 1, gold); b.box(px + sway - 2, py + r + 12, 4, 1, gold); b.box(px + sway, py + r + 13, 1, 3, red); }
      }
      const [tx, ty] = at(11); for (let i = 0; i < 4; i++) b.limb(tx, ty, tx + 9 + i, ty - 7 + i * 4 + wave(f, i * 0.2, 2), 1.6, 0.6, i % 2 ? gold : teal);
      // cabeça de festa: chifres, franja, um olho enorme e barba
      const hx = -24 + x, hy = -60 + y;
      for (let i = 0; i < 8; i++) { const a = -1.9 + i * 0.52; b.poly([[hx + 7 + Math.cos(a) * 7, hy + Math.sin(a) * 9], [hx + 8 + Math.cos(a + 0.2) * (18 + (i % 2) * 3), hy + Math.sin(a + 0.2) * 19 + wave(f, i * 0.13, 1.4)], [hx + 7 + Math.cos(a + 0.45) * 7, hy + Math.sin(a + 0.45) * 9]], i % 2 ? gold : teal); }
      for (const [dx, col] of [[6, shadow(gold, 0.3)], [-4, gold]] as const) { b.limb(hx + dx, hy - 12, hx + dx + 6, hy - 22, 2, 1.6, col, true); b.limb(hx + dx + 6, hy - 22, hx + dx + 2, hy - 29, 1.5, 0.8, col); b.limb(hx + dx + 6, hy - 22, hx + dx + 13, hy - 26, 1.3, 0.7, col); }
      b.poly([[hx + 9, hy + 7], [hx - 6, hy + 9 + gape * 0.5], [hx - 22, hy + 7 + gape], [hx - 20, hy + 12 + gape], [hx, hy + 15 + gape * 0.6], [hx + 11, hy + 12]], red); b.poly([[hx + 4, hy + 4], [hx - 20, hy + 4], [hx - 21, hy + 8 + gape], [hx, hy + 9 + gape * 0.5]], "#5a0f1c", true); if (gape > 5) flame(b, hx - 10, hy + 8 + gape * 0.5, 9, f, 1, ["#ff7a2a", "#ffc84a", "#ffffff"]);
      b.ball(hx + 1, hy - 3, 14, 12, red, true); b.poly([[hx - 4, hy - 8], [hx - 21, hy - 4], [hx - 25, hy + 2], [hx - 19, hy + 6], [hx - 2, hy + 7]], mix(red, "#ff9a5a", 0.3)); b.ball(hx - 21, hy - 2, 3, 2.6, gold, true); b.box(hx - 23, hy - 2, 1, 1, INK);
      for (let i = 0; i < 5; i++) b.poly([[hx - 22 + i * 4, hy + 5], [hx - 18 + i * 4, hy + 5], [hx - 20 + i * 4, hy + 9]], "#fffaf0", true); for (let i = 0; i < 4; i++) b.poly([[hx - 19 + i * 4, hy + 8 + gape * 0.9], [hx - 16 + i * 4, hy + 8 + gape * 0.9], [hx - 18 + i * 4, hy + 5 + gape * 0.9]], "#fffaf0", true);
      b.ball(hx - 3, hy - 6, 8, 8, "!#3a0c14"); b.ball(hx - 3, hy - 6, 7, 7, `!${paper}`); b.ball(hx - 5, hy - 6, 4, 4.6, "!#ff9a1e"); b.ball(hx - 6, hy - 6, 1.6, 3, `!${pose === "cast" ? "#ffffff" : INK}`); b.box(hx - 6, hy - 11, 3, 2, "#ffffff"); b.poly([[hx - 13, hy - 13], [hx - 2, hy - 17], [hx + 8, hy - 11], [hx + 6, hy - 8], [hx - 3, hy - 13]], teal);
      for (let i = 0; i < 4; i++) b.limb(hx - 6 + i * 4, hy + 13 + gape * 0.6, hx - 8 + i * 4 + wave(f, i * 0.2, 2), hy + 24 + gape * 0.6 + (i % 2) * 3, 1.4, 0.5, i % 2 ? paper : gold); b.limb(hx - 22, hy, hx - 33, hy + 8 + wave(f, 0.1, 3), 0.9, 0.4, gold); b.limb(hx - 33, hy + 8 + wave(f, 0.1, 3), hx - 30, hy + 17 + wave(f, 0.3, 3), 0.5, 0.3, gold);
    },
  },

  // ---------- Diabo de Jersey: cabeça de cavalo, asas de morcego, cascos e rabo partido ----------
  jersey: {
    tall: 88, wide: 30, zoom: { 3: 1.14 }, muzzle: [-24, -66], shot: "#ff6a4a", bits: "#4a3040",
    draw: (b, { pose, f, s, c, walk }) => {
      const hide = "#6a4650", dark = "#432c38", web = "#8a3a48", horn = "#d8c4a0", y = pose === "wind" ? -5 : pose === "hit" ? 4 : Math.round(s), x = pose === "hit" ? -8 : pose === "wind" ? 5 : 0, open = pose === "cast" || pose === "hit";
      const flap = pose === "wind" ? -12 : pose === "hit" ? 9 : [0, -4, -7, -3, 3, 5][f % 6];
      const wing = (bx: number, d: number, col: string, k: number) => { const t: Pt = [bx + d * 17 * k, -84 + y + flap], e: Pt = [bx + d * 42 * k, -78 + y + flap * 1.7]; b.poly([[bx, -58 + y], t, e, [e[0] + d * 1, e[1] + 20], [e[0] - d * 8, e[1] + 15], [e[0] - d * 11, e[1] + 29], [e[0] - d * 20, e[1] + 23], [e[0] - d * 25, e[1] + 34], [bx + d * 3, -42 + y]], col); b.limb(bx, -58 + y, ...t, 2, 1.5, dark, true); b.limb(...t, ...e, 1.5, 0.8, dark, true); for (const [q, w] of [[8, 15], [20, 23]]) b.limb(...t, e[0] - d * q, e[1] + w, 0.8, 0.5, dark); b.limb(t[0], t[1], t[0] - d * 2, t[1] - 6, 1.1, 0.5, horn); };
      wing(10, 1, web, 1); wing(-4, -1, shadow(web, 0.3), 0.55);
      // rabo de duas pontas
      const t1: Pt = [30, -20 + wave(f, 0, 3)], t2: Pt = [38, -32 + wave(f, 0.2, 4)]; rope(b, [[8, -30 + y], [20, -18], t1, t2], 2.4, 1, hide); for (const d of [-1, 1]) b.poly([[t2[0], t2[1] + 1], [t2[0] + d * 6 + 2, t2[1] - 7], [t2[0] + 2, t2[1] - 2]], horn);
      // pernas de bode, com casco
      const leg = (hx: number, st: number, col: string) => { const k: Pt = [hx - 6 - st * 3, -20 + y * 0.5], h: Pt = [hx + 5 - st * 5, -11], q: Pt = [hx - 1 - st * 6, -3]; b.limb(hx, -33 + y, ...k, 6, 4, col, true); b.limb(...k, ...h, 3.4, 2.2, col, true); b.limb(...h, ...q, 2.2, 1.8, col, true); b.poly([[q[0] - 5, 0], [q[0] - 3, -5], [q[0] + 3, -5], [q[0] + 4, 0]], "#1c141c"); b.box(q[0] - 1, -3, 1, 3, "#5a4a50"); }; leg(9, walk, dark); leg(-2, -walk, hide);
      b.poly([[-12 + x, -61 + y], [9 + x, -63 + y], [14, -44 + y], [9, -30 + y], [-6, -30 + y], [-11 + x * 0.5, -44 + y]], hide); b.poly([[-10 + x, -57 + y], [-1 + x, -56 + y], [0, -34 + y], [-6, -33 + y]], mix(hide, "#e0b0a0", 0.28)); for (let i = 0; i < 4; i++) b.box(-9 + x * (1 - i / 4), -53 + i * 5 + y, 8, 1, dark);
      bend(b, [9 + x, -58 + y], [16, -48 + y], [6, -40 + y], 2.8, dark, true);
      // pescoço, crina e cabeça de cavalo
      const hx = -10 + x, hy = -72 + y; b.limb(0 + x, -58 + y, hx + 3, hy, 7, 5.5, hide, true); for (let i = 0; i < 6; i++) b.limb(hx + 6 + i * 1.6, hy - 7 + i * 4, hx + 13 + i * 1.4 + wave(f, i * 0.14, 1.5), hy - 9 + i * 5, 1.6, 0.6, "#1f1620");
      b.poly([[hx + 6, hy - 9], [hx - 3, hy - 10], [hx - 18, hy + 3], [hx - 23, hy + 7], [hx - 21, hy + 12], [hx - 11, hy + 10], [hx + 3, hy + 6]], hide); if (open) { b.poly([[hx - 5, hy + 8], [hx - 21, hy + 12], [hx - 19, hy + 19 + (f % 2)], [hx - 5, hy + 13]], "#5a1420", true); b.poly([[hx - 2, hy + 9], [hx - 18, hy + 18 + (f % 2)], [hx - 16, hy + 21 + (f % 2)], [hx + 1, hy + 13]], dark); for (let i = 0; i < 4; i++) { b.box(hx - 20 + i * 4, hy + 12 - (i > 1 ? 1 : 0), 2, 2, "#fff4e0"); b.box(hx - 17 + i * 3, hy + 16 - i, 2, 2, "#fff4e0"); } } else { b.poly([[hx - 1, hy + 7], [hx - 19, hy + 12], [hx - 17, hy + 14], [hx, hy + 11]], dark); for (let i = 0; i < 4; i++) b.box(hx - 18 + i * 4, hy + 11, 2, 1, "#fff4e0"); }
      b.box(hx - 21, hy + 7, 2, 2, "#ff7a4a"); b.ball(hx - 5, hy - 3, 3, 2.6, `!${INK}`); b.ball(hx - 6, hy - 3, 1.8, 1.8, "!#ffcf3a"); b.box(hx - 7, hy - 4, 1, 1, "#ffffff");
      for (const [dx, col] of [[4, shadow(horn, 0.35)], [0, horn]] as const) { b.limb(hx + dx, hy - 9, hx + dx + 8, hy - 17, 2, 1.5, col, true); b.limb(hx + dx + 8, hy - 17, hx + dx + 5, hy - 25, 1.4, 0.5, col); } b.poly([[hx + 6, hy - 8], [hx + 14, hy - 11], [hx + 9, hy - 4]], dark);
      const hand: Pt = pose === "hit" ? [-33, -44] : pose === "wind" ? [-25, -76] : [-22, -42 + y + Math.round(c)], el: Pt = pose === "hit" ? [-23, -52] : pose === "wind" ? [-23, -62] : [-20, -52 + y]; for (const d of [-1, 1]) b.poly([[-7 + x, -58 + y], [-7 + d * 6 + x, -62 + y], [-7 + d * 6 + x, -54 + y]], "#e0405a"); b.ball(-7 + x, -58 + y, 1.6, 1.6, "#ffd86b"); bend(b, [-9 + x, -57 + y], el, hand, 3, hide, true); const mic: Pt = pose === "hit" ? [-39, -50] : pose === "wind" ? [-29, -86] : pose === "cast" ? [-36, -58] : [-30, -52 + y]; b.limb(hand[0] - 1, hand[1] + 2, ...mic, 1.5, 1.8, "#2a2632", true); b.ball(...mic, 3.8, 3.8, "#b8bcc8", true); b.box(mic[0] - 2, mic[1] - 2, 1, 1, "#ffffff"); for (let i = 0; i < 3; i++) b.box(mic[0] - 2 + i * 2, mic[1] + (i % 2), 1, 1, "#5a5e6a"); claw(b, hand[0], hand[1], horn);
    },
  },

  // ---------- Simon Pardoner: fraque, capa e bengala ----------
  pardoner: {
    tall: 86, wide: 22, zoom: { 3: 1.22 }, muzzle: [-24, -46], shot: "#ff4a5a", bits: "#1c1622",
    draw: (b, { pose, f, s, c, walk }) => {
      const coat = "#25202e", cape = "#1a141f", lining = "#a81e34", skin = "#d8d2d0", gold = "#e0b45c", y = Math.round(s), x = pose === "hit" ? -5 : pose === "wind" ? 3 : 0, spread = pose === "cast" ? 12 : pose === "wind" ? 7 : 0;
      // capa aberta, forro vermelho
      b.poly([[-9 + x, -64 + y], [12 + x, -65 + y], [22 + spread, -42 + y - spread * 0.7], [31 + spread + wave(f, 0, 2), -7 - spread * 0.8], [23 + spread * 0.6 + wave(f, 0.2, 2), -11 - spread * 0.4], [17 + wave(f, 0.3, 2), -2], [9, -8], [2, -1]], cape); b.poly([[4 + x, -58 + y], [12 + x, -58 + y], [19 + spread * 0.9, -40 + y - spread * 0.6], [25 + spread * 0.8 + wave(f, 0, 2), -14 - spread * 0.5], [16 + wave(f, 0.3, 2), -8], [8, -12]], lining); if (spread) b.poly([[-9 + x, -62 + y], [-19 - spread, -46 + y - spread * 0.6], [-22 - spread + wave(f, 0.1, 2), -14 - spread], [-14, -20], [-6, -12]], lining);
      b.limb(4, -30 + y, 6 + walk * 5, -3, 3, 2, shadow("#33303c")); b.limb(-3, -30 + y, -5 - walk * 5, -3, 3, 2, "#33303c"); b.box(-13 - walk * 5, -3, 10, 3, INK); b.box(2 + walk * 5, -3, 9, 3, INK); b.box(-9 - walk * 5, -5, 5, 2, "#e8e0d4");
      // fraque com cauda, colete e lenço
      b.poly([[-9 + x, -63 + y], [10 + x, -63 + y], [9, -44 + y], [13 + wave(f, 0.1, 1.5), -13], [7, -16], [4, -33 + y], [-7, -33 + y], [-9 + x * 0.5, -46 + y]], coat); b.poly([[-7 + x, -62 + y], [1 + x, -62 + y], [0, -36 + y], [-6, -36 + y]], "#7a1c2c"); for (let i = 0; i < 4; i++) b.box(-4 + x * (1 - i / 4), -52 + i * 5 + y, 1, 1, gold); b.poly([[-6 + x, -63 + y], [2 + x, -63 + y], [0 + x, -54 + y], [-4 + x, -56 + y]], "#f0eae0"); b.limb(-5, -41 + y, 2, -39 + y, 0.4, 0.4, `!${gold}`);
      for (const d of [-1, 1]) b.poly([[(d > 0 ? 5 : -5) + x, -62 + y], [d * 13 + x, -74 + y], [d * 11 + 1 + x, -60 + y]], d > 0 ? cape : lining);
      // rosto: maçãs fundas, cavanhaque, olhos vermelhos
      const hx = -1 + x, hy = -72 + y; b.poly([[hx - 8, hy - 6], [hx + 6, hy - 6], [hx + 6, hy + 3], [hx + 1, hy + 10], [hx - 4, hy + 10], [hx - 8, hy + 3]], skin); b.box(hx - 7, hy - 3, 5, 3, "#4a3848"); b.box(hx, hy - 3, 4, 3, "#4a3848"); b.box(hx - 6, hy - 2, 3, 2, "#ff3a4a"); b.box(hx + 1, hy - 2, 2, 2, "#ff3a4a"); b.box(hx - 6, hy - 2, 1, 1, "#ffd0d0"); b.box(hx - 9, hy, 2, 3, skin); b.limb(hx - 8, hy + 2, hx - 5, hy + 6, 0.4, 0.4, "!#a89aa0"); b.box(hx - 7, hy + 4, 7, 1, "#2a1c28"); if (pose !== "idle" && pose !== "walk") { b.box(hx - 7, hy + 4, 7, 3, "#4a0f1c"); b.box(hx - 6, hy + 4, 1, 3, "#ffffff"); b.box(hx - 2, hy + 4, 1, 3, "#ffffff"); } b.poly([[hx - 5, hy + 8], [hx, hy + 8], [hx - 4, hy + 13]], "#2a2230"); b.box(hx + 3, hy - 5, 4, 10, "#2a2230");
      // cartola alta com fita
      b.poly([[hx - 15, hy - 6], [hx - 8, hy - 9], [hx + 9, hy - 9], [hx + 14, hy - 7], [hx + 8, hy - 5], [hx - 8, hy - 4]], coat); b.poly([[hx - 7, hy - 8], [hx - 8, hy - 22], [hx + 8, hy - 23], [hx + 7, hy - 8]], coat); b.box(hx - 7, hy - 11, 14, 3, lining); b.box(hx - 6, hy - 21, 1, 9, "#5a5068"); b.ball(hx - 4, hy - 10, 1.4, 1.4, `!${gold}`);
      bend(b, [9 + x, -60 + y], [17, -50 + y - spread * 0.6], [13 + spread * 0.7, -40 + y - spread * 2], 2.8, coat, true); b.ball(13 + spread * 0.7, -40 + y - spread * 2, 2, 2, "#f0eae0");
      const hand: Pt = pose === "hit" ? [-26, -50] : pose === "wind" ? [-16, -70] : [-18, -40 + y + Math.round(c * 0.6)], el: Pt = pose === "hit" ? [-17, -54] : pose === "wind" ? [-19, -58] : [-17, -50 + y]; bend(b, [-8 + x, -60 + y], el, hand, 2.9, coat, true); b.ball(...hand, 2.2, 2.2, "#f0eae0"); const tip: Pt = pose === "hit" ? [-43, -40] : pose === "wind" ? [-28, -92] : [-21, 0]; b.limb(...hand, ...tip, 1.1, 0.9, "#4a2c22", true); b.ball(hand[0] + (pose === "idle" || pose === "walk" || pose === "cast" ? 1 : 3), hand[1] - 4, 2.6, 2.6, gold, true); b.box(hand[0], hand[1] - 5, 1, 1, "#ff3a4a");
    },
  },

  // ---------- O Adversário: o que mora na água escura ----------
  adversary: {
    tall: 88, wide: 50, muzzle: [-22, -42], shot: "#4a7aff", bits: "#12283a",
    draw: (b, { pose, f, s, c }) => {
      const body = "#10202f", skin = "#1d3b4e", sucker = "#7fb8b0", foam = "#bfe8e4", y = pose === "wind" ? -4 : pose === "hit" ? 5 : Math.round(s), x = pose === "hit" ? -6 : 0, gape = pose === "hit" ? 7 : pose === "cast" ? 11 + (f % 2) * 2 : pose === "wind" ? 8 : 4;
      const arm = (bx: number, h: number, d: number, seed: number, r: number, col: string) => { const raised = pose === "wind" ? 10 : pose === "hit" ? -14 : 0, pts = Array.from({ length: 7 }, (_, i): Pt => { const k = i / 6; return [bx + d * k * 17 + Math.sin(k * 4 + seed) * 5 + wave(f, seed * 0.2 - k * 0.3, k * 4) + (pose === "hit" ? -k * k * 12 : 0), -4 - k * (h + raised) + k * k * k * 9]; }); rope(b, pts, r, r * 0.28, col); pts.slice(1, 6).forEach(([px, py], i) => b.ball(px - d * r * 0.35, py, Math.max(0.8, r * 0.36 - i * 0.2), Math.max(0.8, r * 0.3 - i * 0.18), `!${sucker}`)); };
      arm(28, 74, 1, 1, 6, shadow(skin, 0.3)); arm(-20, 78, -0.5, 3, 5.4, shadow(skin, 0.3)); arm(12, 84, 0.5, 5, 5, shadow(skin, 0.4));
      // o vulto e a boca
      b.poly([[-34 + x, 0], [-32 + x, -28 + y], [-23 + x, -50 + y], [-6 + x, -62 + y], [12 + x, -58 + y], [27, -40 + y], [34, 0]], body); for (let i = 0; i < 9; i++) b.poly([[-20 + i * 5 + x, -52 + y - Math.sin((i / 8) * Math.PI) * 7], [-17 + i * 5 + x, -62 + y - Math.sin((i / 8) * Math.PI) * 9 + wave(f, i * 0.1, 1)], [-14 + i * 5 + x, -52 + y - Math.sin((i / 8) * Math.PI) * 7]], skin);
      const mx = -8 + x, my = -24 + y; b.ball(mx, my, 21, 7 + gape, "!#04060c"); b.ball(mx + 1, my + 1, 15, 3 + gape, "!#3a0f24"); if (pose === "cast") b.ball(mx, my, 8 + (f % 2), 4 + (f % 2), "!#4a7aff");
      for (let i = 0; i < 9; i++) { const k = (i - 4) / 4.6, tx = mx + k * 20, e = Math.sqrt(1 - k * k) * (7 + gape); b.poly([[tx - 2.6, my - e], [tx + 2.6, my - e], [tx + 0.4, my - e + 7 + (i % 2) * 3]], "#e8f0e0", true); b.poly([[tx - 2.4, my + e], [tx + 2.4, my + e], [tx, my + e - 6 - (i % 2) * 2]], "#c8d8cc", true); }
      // os olhos, muitos e desiguais
      const lid = pose === "hit" ? 0 : f === 3 ? 1 : 0; for (const [ex, ey, r, col] of [[-19, -45, 5, "#ffe14a"], [-4, -52, 6, "#ffe14a"], [11, -47, 4.4, "#ffe14a"], [-28, -36, 3, "#ff9a3c"], [20, -36, 3, "#ff9a3c"], [4, -42, 2.4, "#ff9a3c"]] as const) { b.ball(ex + x, ey + y, r + 1.4, r + 1.4, "!#04060c"); b.ball(ex + x, ey + y, r, r - lid * 1.6, `!${pose === "cast" ? "#8ab0ff" : col}`); b.ball(ex + x - r * 0.25, ey + y, Math.max(0.6, r * 0.24), r * 0.75, "!#0a0610"); b.box(ex + x - r * 0.6, ey + y - r * 0.6, 1, 1, "#ffffff"); }
      arm(-36, 58, -0.4, 2, 6.4, skin); arm(38, 54, 0.6, 4, 6, skin);
      // água em volta, que esconde o resto
      b.ball(0, -1, 48, 5, "!#0c1c2c"); b.ball(0, -2, 44, 3.4, "!#1f5068"); for (let i = 0; i < 11; i++) { const px = -44 + i * 8.6 + wave(f, i * 0.17, 1.6); b.box(px, -4 + (i % 3) * 2, 6, 1, i % 2 ? foam : "#5fa8b0"); } for (const px of [-40, -22, 22, 38]) b.ball(px + Math.round(c), -4, 3.4, 1.8, `!${foam}`);
    },
  },
};

import { mix, type Brush, type Pt } from "./brush";
import { bend, claw, eye, type Foe } from "./foeArt";
import type { FamilyKey } from "./foes";

/** As famílias que chegaram com a jornada: Troopers, ratos, gárgulas, crias do Adversário, mortos da Lich e os Troopers da noite do Maelstrom. */
const TAU = Math.PI * 2;
const INK = "#0e0b16";
const shadow = (c: string, k = 0.35) => mix(c, "#12101a", k);
const wave = (f: number, at: number, size: number) => Math.sin((f / 6 + at) * TAU) * size;

type Suit = { metal: string; coat: string; trim: string; light: string; hot: string; /** Cruz do socorro. */ aid: string };
/** Trooper: vela, lampião ou estandarte de socorro. A cor da roupa diz se é da patrulha ou da noite do Maelstrom. */
const trooper = (w: Suit): Foe["draw"] => (b, { tier, pose, f, s, c, eye: e, walk }) => {
  const y = Math.round(s), x = pose === "hit" ? -3 : pose === "wind" ? 2 : 0, back = shadow(w.metal, 0.4);
  b.limb(3, -15 + y, 4 + walk * 5, -2, 2, 1.6, back); b.limb(-2, -15 + y, -3 - walk * 5, -2, 2.1, 1.7, w.metal); b.box(1 + walk * 5, -2, 6, 2, INK); b.box(-8 - walk * 5, -2, 7, 2, INK); b.ball(-2 - walk * 2, -9 + y * 0.5, 1.8, 1.8, w.trim);
  if (tier === 3) { // caixa de socorro nas costas
    b.poly([[5 + x, -33 + y], [14 + x, -33 + y], [15, -17 + y], [6, -16 + y]], "#6a4a34"); b.box(7 + x, -29 + y, 6, 2, w.trim);
  }
  bend(b, [6 + x, -28 + y], [11, -22 + y], tier === 2 ? [-4, -22 + y] : [8, -15 + y], 1.9, back, true);
  // casaco de botões
  b.poly([[-7 + x, -31 + y], [7 + x, -31 + y], [8, -19 + y], [9 + wave(f, 0, 1), -11 + y], [2, -13 + y], [-3, -11 + y], [-7, -12 + y], [-7 + x * 0.5, -20 + y]], w.coat); b.box(-7 + x * 0.5, -19 + y, 15, 2, w.trim); b.box(-4 + x * 0.8, -28 + y, 1, 7, w.trim); b.box(0 + x * 0.8, -28 + y, 1, 7, w.trim); b.box(-8 + x, -32 + y, 5, 2, w.trim); b.box(4 + x, -32 + y, 5, 2, w.trim);
  const hx = -1 + x, hy = -33 + y;
  if (tier === 1) { // cabeça de vela
    b.box(hx - 5, hy - 2, 10, 3, w.trim); b.poly([[hx - 4, hy - 2], [hx - 4, hy - 13], [hx + 4, hy - 14], [hx + 4, hy - 2]], "#efe4cc"); b.box(hx - 4, hy - 13, 2, 5, "#fffaf0"); b.box(hx + 2, hy - 14, 2, 8, "#d8c8a8"); b.box(hx - 3, hy - 9, 2, 2, INK); b.box(hx + 1, hy - 9, 2, 2, INK); b.box(hx - 3, hy - 9, 1, 1, e); b.box(hx + 1, hy - 9, 1, 1, e); b.box(hx - 2, hy - 5, 3, 1, "#8a7a68"); b.box(hx, hy - 16, 1, 3, INK);
    const t = wave(f, 0.1, 1.2); b.poly([[hx - 2, hy - 15], [hx + t, hy - 24], [hx + 3, hy - 15]], w.hot, true); b.poly([[hx - 1, hy - 15], [hx + t * 0.6, hy - 20], [hx + 2, hy - 15]], "#fff6c8", true);
  } else if (tier === 2) { // cabeça de lampião
    b.box(hx - 6, hy - 2, 13, 3, w.trim); b.poly([[hx - 5, hy - 2], [hx - 7, hy - 14], [hx + 8, hy - 14], [hx + 6, hy - 2]], w.light, true); b.ball(hx, hy - 8, 4, 4, "!#ffffff"); b.ball(hx - 1, hy - 8, 2, 2.4, `!${e}`); b.box(hx - 1, hy - 9, 1, 3, INK); for (const px of [-7, 0, 7]) b.limb(hx + px, hy - 14, hx + px * 0.8, hy - 2, 0.4, 0.4, `!${shadow(w.metal, 0.5)}`); b.poly([[hx - 9, hy - 14], [hx - 4, hy - 19], [hx + 5, hy - 19], [hx + 10, hy - 14]], w.metal); b.box(hx - 1, hy - 22, 3, 3, w.trim);
  } else { // capuz de socorrista com bico de latão
    b.ball(hx + 1, hy - 7, 8, 8.5, w.coat, true); b.ball(hx - 2, hy - 6, 5, 5, "!#17111d"); b.ball(hx - 4, hy - 7, 1.8, 1.8, `!${e}`); b.ball(hx + 1, hy - 7, 1.7, 1.7, `!${e}`); b.poly([[hx - 5, hy - 5], [hx - 13, hy - 1], [hx - 5, hy - 1]], w.trim); b.box(hx - 3, hy - 14, 7, 4, "#f4eee0"); b.box(hx, hy - 14, 1, 4, w.aid); b.box(hx - 1, hy - 13, 3, 2, w.aid);
  }
  const hand: Pt = pose === "hit" ? [-17, -22] : pose === "wind" ? [-7, -38] : [-12, -20 + y + Math.round(c * 0.6)], el: Pt = pose === "hit" ? [-11, -27] : pose === "wind" ? [-12, -32] : [-12, -25 + y];
  if (tier === 1) { // cassetete de latão
    bend(b, [-6 + x, -28 + y], el, hand, 2, w.metal, true); const tip: Pt = pose === "hit" ? [-28, -17] : pose === "wind" ? [1, -48] : [-17, -31 + y]; b.limb(...hand, ...tip, 1.2, 2, w.trim, true);
  } else if (tier === 2) { // espingarda de cano largo
    const gy = -23 + y, k = pose === "hit" ? 3 : 0; b.limb(4 + k, gy + 1, -8 + k, gy, 1.8, 1.6, "#5a3a28", true); b.limb(-8 + k, gy, -20 + k, gy - 1, 1.5, 2, w.metal, true); b.box(-23 + k, gy - 4, 4, 6, w.trim); bend(b, [-6 + x, -28 + y], [-9, -21 + y], [-11 + k, gy + 1], 2, w.metal, true); if (pose === "hit") b.ball(-25, gy - 1, 4, 4, `!${w.hot}`);
  } else { // estandarte
    const up = pose === "cast" ? -8 : pose === "hit" ? 3 : 0, p: Pt = [-13, -20 + y + up]; b.limb(-12, 2 + up, -15, -55 + y + up, 1, 1, "#7a5434", true); const w0 = wave(f, 0, 1.5), w1 = wave(f, 0.25, 2.5); b.poly([[-15, -55 + y + up], [-25, -54 + y + up + w0], [-36, -56 + y + up + w1], [-33, -49 + y + up + w1], [-36, -42 + y + up + w1], [-25, -40 + y + up + w0], [-14, -41 + y + up]], "#f0e8d6"); b.box(-26, -52 + y + up + w0, 3, 10, w.aid); b.box(-30, -49 + y + up + w0 * 0.6, 11, 3, w.aid); b.ball(-15, -57 + y + up, 2, 2, w.trim); bend(b, [-6 + x, -28 + y], [-12, -27 + y], p, 2, w.metal, true); b.ball(...p, 1.7, 1.7, w.metal);
  }
};

/** Um rato: serve de corpo e também de pedaço da bola. */
function rat(b: Brush, x: number, y: number, c: string, e: string, f: number, big = 1) {
  b.ball(x + 3 * big, y - 4 * big, 6 * big, 4 * big, c, true); b.ball(x - 5 * big, y - 5 * big, 3.6 * big, 3 * big, c, true); b.poly([[x - 7 * big, y - 7 * big], [x - 12 * big, y - 4 * big], [x - 7 * big, y - 2 * big]], c); b.box(x - 12 * big, y - 4 * big, 2, 2, "#ff9aa8"); b.ball(x - 3 * big, y - 9 * big, 2 * big, 2 * big, "#e08a98"); b.box(x - 7 * big, y - 6 * big, 2, 2, e); b.box(x - 10 * big, y - 2 * big, 1, 2, "#fffaf0");
  b.limb(x + 9 * big, y - 3 * big, x + 15 * big, y - 5 * big + wave(f, 0, 2), 1, 0.7, "#d88a98"); b.limb(x + 15 * big, y - 5 * big + wave(f, 0, 2), x + 19 * big, y - 9 * big + wave(f, 0.2, 2), 0.7, 0.4, "#d88a98");
}

const PATROL: Suit = { metal: "#9a8468", coat: "#8a3f34", trim: "#e0b45c", light: "#ffe9a0", hot: "#ff9a2a", aid: "#2f8a5a" };
const NIGHT: Suit = { metal: "#3a3446", coat: "#1f1a2c", trim: "#8a6ad8", light: "#c8a0ff", hot: "#b05aff", aid: "#6a3ab8" };

export const KIN_ART: Record<Extract<FamilyKey, "trooper" | "rat" | "gargoyle" | "spawn" | "risen" | "rift">, Foe> = {
  trooper: { tall: 50, wide: 10, muzzle: [-22, -24], zoom: { 1: 0.88, 3: 1.22 }, shot: "#ffc85a", bits: "#9a8468", draw: trooper(PATROL) },
  rift: { tall: 52, wide: 11, muzzle: [-22, -24], zoom: { 1: 1.05, 2: 1.18, 3: 1.4 }, shot: "#c77dff", bits: "#3a3446", draw: trooper(NIGHT) },

  // ---------- ratos ----------
  rat: {
    tall: 20, wide: 13, muzzle: [-13, -10], zoom: { 1: 1.15, 2: 1.2, 3: 1.3 }, shot: "#ffd05a", bits: "#6a5a5c",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const fur = "#7d6a68", y = Math.round(s * 0.6), x = pose === "hit" ? -5 : pose === "wind" ? 3 : 0;
      if (tier === 1) {
        const hop = pose === "walk" ? Math.abs(Math.sin((f / 6) * TAU)) * 3 : 0; for (const [px, d] of [[6, 1], [2, -1], [-3, 1], [-6, -1]]) b.limb(px + x, -4 - hop, px + d * walk * 4 + x, -1, 1.1, 0.9, shadow(fur, d > 0 ? 0.35 : 0)); rat(b, x, y - 2 - hop, fur, e, f, 1.05);
        if (pose === "hit" || pose === "wind") b.poly([[-12 + x, -7], [-15 + x, -3], [-8 + x, -4]], "#7a1c2c", true);
      } else if (tier === 2) { // de pé, cartola e colete, com saco de almas
        b.limb(6, -8, 14, -4 + wave(f, 0, 1), 1.4, 0.9, "#d88a98"); b.limb(14, -4 + wave(f, 0, 1), 20, -9 + wave(f, 0.2, 2), 0.9, 0.5, "#d88a98"); b.limb(3, -10, 4 + walk * 3, -1, 2, 1.4, shadow(fur)); b.limb(-2, -10, -3 - walk * 3, -1, 2, 1.4, fur); b.box(-7 - walk * 3, -2, 5, 2, "#d88a98"); b.box(1 + walk * 3, -2, 5, 2, "#c07884");
        b.ball(8, -19 + y, 6, 7, "#6a5236", true); b.box(5, -27 + y, 6, 2, "#c8a860"); b.box(7, -20 + y, 3, 3, "#8fffe0"); b.ball(0 + x * 0.5, -15 + y, 7, 8, fur, true); b.poly([[-6 + x * 0.5, -20 + y], [5 + x * 0.5, -21 + y], [6, -10 + y], [-6, -9 + y]], "#5a2a3c"); b.box(-3 + x * 0.5, -17 + y, 1, 6, "#e8c060");
        const hy = -27 + y, hx = -2 + x; b.ball(hx, hy, 5, 4.6, fur, true); b.poly([[hx - 2, hy - 4], [hx - 11, hy + 1], [hx - 3, hy + 4]], fur); b.box(hx - 12, hy, 2, 2, "#ff9aa8"); b.ball(hx + 4, hy - 3, 2.8, 2.8, "#e08a98"); b.box(hx - 4, hy - 2, 2, 2, e); b.box(hx - 8, hy + 3, 2, 2, "#fffaf0"); for (const q of [-1, 1]) b.limb(hx - 10, hy + 1, hx - 14, hy + 1 + q * 2, 0.3, 0.3, "!#c8b8b0"); b.box(hx - 6, hy - 6, 12, 2, "#1f1a26"); b.box(hx - 4, hy - 14, 9, 9, "#1f1a26"); b.box(hx - 4, hy - 8, 9, 2, "#c8303a"); b.box(hx - 3, hy - 13, 1, 5, "#5a5068");
        const h: Pt = pose === "hit" ? [-18, -17] : pose === "wind" ? [-6, -24] : [-11, -15 + y + Math.round(c)]; bend(b, [-4 + x, -19 + y], [-9, -14 + y], h, 1.5, fur, true); claw(b, ...h, "#ffd0d0");
      } else { // a bola: corpos, rabos e olhos para todo lado
        const r = 13, turn = pose === "walk" ? f / 6 : pose === "hit" ? 0.4 : 0; b.ball(x, -15 + y, r, r, "#4a3c40", true); for (let i = 0; i < 7; i++) { const a = (i / 7 + turn) * TAU, px = Math.cos(a) * 11 + x, py = -15 + Math.sin(a) * 11 + y; b.limb(px, py, px + Math.cos(a) * 9 + wave(f, i * 0.2, 2), py + Math.sin(a) * 6, 0.9, 0.5, "#d88a98"); }
        for (let i = 0; i < 6; i++) { const a = (i / 6 + 0.08 + turn) * TAU, px = Math.cos(a) * 9 + x, py = -15 + Math.sin(a) * 9 + y, col = i % 2 ? fur : "#8f7c74", d = Math.cos(a) > 0 ? 1 : -1; b.ball(px, py, 5.4, 4.6, col, true); b.poly([[px + d * 2, py - 2], [px + d * 9, py + 1], [px + d * 2, py + 3]], col); b.box(px + d * 8, py, 2, 2, "#ff9aa8"); b.box(px + d * 2, py - 2, 2, 2, e); b.ball(px - d * 2, py - 4, 1.8, 1.8, "#e08a98"); if (i % 2) b.box(px + d * 5, py + 3, 1, 2, "#fffaf0"); } b.ball(x - 1, -15 + y, 4.4, 4, "#8f7c74", true); eye(b, x - 2, -16 + y, 2, e);
      }
    },
  },

  // ---------- gárgulas ----------
  gargoyle: {
    tall: 36, wide: 14, muzzle: [-13, -24], zoom: { 1: 0.8, 2: 1.05, 3: 1.4 }, shot: "#d8d0ff", bits: "#7a7c8c",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const stone = tier === 3 ? "#6d6a80" : tier === 2 ? "#8a8a92" : "#8c90a2", dark = shadow(stone, 0.4), pale = mix(stone, "#ffffff", 0.3), fly = tier === 1, y = fly ? Math.round(s * 2) - 11 : Math.round(s * 0.6), x = pose === "hit" ? -4 : pose === "wind" ? 3 : 0, up = fly ? [9, 5, -2, -7, -2, 5][f % 6] : pose === "wind" ? 6 : pose === "hit" ? -4 : Math.round(c);
      const wing = (bx: number, d: number, col: string) => { const t: Pt = [bx + d * 7, -34 + y - up]; b.poly([[bx, -22 + y], t, [bx + d * 21, -30 + y - up], [bx + d * 20, -21 + y - up * 0.6], [bx + d * 15, -23 + y - up * 0.4], [bx + d * 13, -14 + y], [bx + d * 8, -17 + y], [bx + d * 3, -12 + y]], col); b.limb(bx, -22 + y, ...t, 1.2, 1, dark); b.limb(...t, bx + d * 21, -30 + y - up, 1, 0.5, dark); b.limb(...t, bx + d * 13, -15 + y, 0.5, 0.4, `!${dark}`); };
      wing(6, 1, shadow(stone, 0.2)); wing(-2, -0.55, dark);
      if (tier === 3) for (const [px, h] of [[4, 17], [9, 11], [-1, 12]]) { b.box(px, -31 + y - h, 4, h + 5, shadow(stone, 0.2)); b.poly([[px - 1, -31 + y - h], [px + 2, -40 + y - h], [px + 5, -31 + y - h]], pale); b.box(px + 1, -28 + y - h, 2, 4, e); } // torrinhas de catedral
      b.limb(6, -10 + y, 15, -5 + y + wave(f, 0, 1), 1.6, 1, stone); b.poly([[14, -8 + y], [20, -8 + y + wave(f, 0, 1)], [15, -2 + y]], stone);
      if (!fly) { b.box(-10, -3, 21, 3, dark); b.box(-10, -3, 21, 1, pale); } const g = fly ? -4 + y : -3; b.limb(4, -11 + y, 6 + walk * 2, g, 3, 2, dark); b.limb(-3, -11 + y, -5 - walk * 2, g, 3.2, 2.2, stone, true); claw(b, -5 - walk * 2, g, pale);
      b.ball(1 + x * 0.6, -17 + y, 8, 8.4, stone, true); b.ball(-3 + x * 0.6, -15 + y, 4.4, 5.4, mix(stone, "#ffffff", 0.12)); if (tier === 3) { b.ball(-2 + x * 0.6, -16 + y, 4, 4, `!${INK}`); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; b.box(-2 + x * 0.6 + Math.cos(a) * 2.4, -16 + y + Math.sin(a) * 2.4, 1, 1, i % 2 ? "#5ab8ff" : "#ff6a8a"); } }
      const hx = -4 + x, hy = -28 + y; b.ball(hx, hy, 7, 6, stone, true); b.poly([[hx - 5, hy - 1], [hx - 12, hy + 3], [hx - 5, hy + 6]], stone); for (const d of [-1, 1]) { b.limb(hx + 1 + d * 3, hy - 4, hx + 3 + d * 6, hy - 11, 1.6, 0.6, pale); b.poly([[hx + 4, hy - 2], [hx + 13, hy - 5], [hx + 6, hy + 2]], dark); } b.box(hx - 6, hy - 2, 3, 2, e); b.box(hx, hy - 2, 3, 2, e); b.box(hx - 7, hy - 4, 11, 1, dark); const o = pose === "hit" || pose === "cast" ? 3 : 1; b.box(hx - 10, hy + 3, 9, o + 1, INK); for (let i = 0; i < 4; i++) b.box(hx - 9 + i * 2, hy + 3, 1, Math.min(2, o), "#f4f0e0");
      if (tier > 1) for (const [ax, ay, q, w] of [[4, -21, 1, -15], [1, -15, 5, -11], [-1, -31, 2, -26]]) b.limb(ax + x * 0.5, ay + y, q + x * 0.5, w + y, 0.4, 0.4, `!${dark}`); if (tier === 2) for (const [px, py] of [[6, -23], [3, -10], [-7, -20]]) b.ball(px, py + y, 1.6, 1.1, "!#6a8a4a");
      const h: Pt = pose === "hit" ? [-20, -13 + y] : pose === "wind" ? [-10, -36 + y] : [-13, -11 + y], el: Pt = pose === "wind" ? [-13, -26 + y] : [-13, -18 + y]; bend(b, [-5 + x, -21 + y], el, h, 2.3, stone, true); claw(b, ...h, pale); if (pose === "cast" && tier === 3) { b.poly([[-20, -36 + y], [-12, -42 + y], [-5, -38 + y], [-8, -31 + y], [-17, -30 + y]], pale); b.box(-14, -38 + y, 3, 5, dark); }
    },
  },

  // ---------- crias do Adversário ----------
  spawn: {
    tall: 28, wide: 13, muzzle: [-15, -24], zoom: { 1: 0.95, 2: 1.15, 3: 1.35 }, shot: "#6ae8ff", bits: "#24485c",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const skin = tier === 1 ? "#3a6a78" : tier === 2 ? "#2c5a70" : "#264458", belly = "#a8d0c0", y = Math.round(s), x = pose === "hit" ? -5 : pose === "wind" ? 3 : 0, o = pose === "hit" ? 5 : pose === "wind" || pose === "cast" ? 7 : 3;
      if (tier === 1) { // girino de dentes
        const t = wave(f, 0, 3); b.poly([[4, -14 + y], [15, -16 + y + t], [22, -22 + y + t * 1.4], [20, -10 + y + t], [13, -8 + y + t * 0.6], [4, -5 + y]], shadow(skin, 0.2)); for (const [px, d] of [[4, 1], [-4, -1]]) { bend(b, [px + x, -6 + y], [px + 3 + d * walk * 2, -4], [px + d * walk * 4, -1], 1.8, skin); b.box(px - 4 + d * walk * 4, -1, 6, 1, belly); }
        b.ball(-1 + x, -13 + y, 11, 10, skin, true); b.ball(-5 + x, -9 + y, 7, 2 + o * 0.7, `!${INK}`); for (let i = 0; i < 5; i++) { b.poly([[-12 + i * 3 + x, -11 + y - o * 0.4], [-9 + i * 3 + x, -11 + y - o * 0.4], [-10 + i * 3 + x, -8 + y - o * 0.3]], "#f0f4e0", true); b.poly([[-11 + i * 3 + x, -7 + y + o * 0.5], [-8 + i * 3 + x, -7 + y + o * 0.5], [-10 + i * 3 + x, -10 + y + o * 0.5]], "#f0f4e0", true); } eye(b, -7 + x, -19 + y, 3, e); eye(b, 2 + x, -20 + y, 2, e); b.ball(6 + x, -16 + y, 2, 1.5, belly);
      } else if (tier === 2) { // peixe-lanterna de pé
        const t = wave(f, 0, 2); b.poly([[6, -16 + y], [17, -25 + y + t], [15, -14 + y + t], [18, -5 + y + t], [7, -9 + y]], shadow(skin, 0.15)); b.poly([[-2, -26 + y], [4, -36 + y], [8, -27 + y], [11, -31 + y], [11, -20 + y]], "#4a8a98"); for (const [px, d] of [[4, 1], [-3, -1]]) { b.limb(px, -6, px + d * walk * 3, -1, 1.8, 1.4, shadow(skin)); b.box(px - 5 + d * walk * 3, -1, 8, 1, belly); }
        b.ball(0 + x, -17 + y, 12, 12, skin, true); b.ball(-5 + x, -11 + y, 9, 3 + o * 0.6, `!${INK}`); b.ball(-4 + x, -11 + y, 5, 1 + o * 0.4, "!#5a1c34"); for (let i = 0; i < 6; i++) { b.poly([[-14 + i * 3 + x, -13 + y - o * 0.5], [-11 + i * 3 + x, -13 + y - o * 0.5], [-13 + i * 3 + x, -7 + y - o * 0.4]], "#f0f4e0", true); b.poly([[-13 + i * 3 + x, -8 + y + o * 0.6], [-10 + i * 3 + x, -8 + y + o * 0.6], [-11 + i * 3 + x, -13 + y + o * 0.6]], "#d8e4d0", true); } eye(b, -5 + x, -22 + y, 3, e); b.box(3 + x, -20 + y, 4, 1, belly); b.box(4 + x, -17 + y, 4, 1, belly);
        const lx = pose === "hit" ? -25 : -18, ly = -33 + y + Math.round(c * 1.5); b.limb(1 + x, -28 + y, -7, -41 + y, 0.9, 0.8, skin); b.limb(-7, -41 + y, lx, ly - 3, 0.8, 0.6, skin); b.ball(lx, ly, 4, 4, `!${mix("#6ae8ff", INK, 0.35)}`); b.ball(lx, ly, 2.8, 2.8, "!#6ae8ff"); b.ball(lx - 1, ly - 1, 1.4, 1.4, "!#ffffff");
      } else { // massa de tentáculos
        const arm = (bx: number, tx: number, ty: number, k: number, col: string) => { const mx = (bx + tx) / 2 + wave(f, k, 3), my = ty * 0.5 + wave(f, k + 0.3, 1.5), qx = tx + wave(f, k + 0.2, 2); b.limb(bx, -9 + y, mx, my, 4, 3, col, true); b.limb(mx, my, qx, ty, 3, 1.2, col, true); for (let i = 0; i < 3; i++) b.box(mx + ((qx - mx) * i) / 3 - 1, my + ((ty - my) * i) / 3, 2, 2, belly); };
        arm(8, 20, -27, 0.1, shadow(skin, 0.3)); arm(2, 7, -38, 0.4, shadow(skin, 0.3)); arm(9, 21, -3, 0.7, shadow(skin, 0.2)); b.ball(0 + x, -14 + y, 14, 12, skin, true); b.ball(-3 + x, -10 + y, 9, 2 + o * 0.7, `!${INK}`); for (let i = 0; i < 6; i++) { const px = -11 + i * 3 + x; b.poly([[px, -12 + y - o * 0.4], [px + 3, -12 + y - o * 0.4], [px + 1, -7 + y - o * 0.4]], "#f0f4e0", true); if (i % 2) b.poly([[px, -8 + y + o * 0.6], [px + 3, -8 + y + o * 0.6], [px + 1, -11 + y + o * 0.6]], "#f0f4e0", true); } eye(b, -7 + x, -20 + y, 3, e); eye(b, 1 + x, -23 + y, 2, e); eye(b, 6 + x, -17 + y, 2, e);
        if (pose === "hit") { arm(-8, -27, -16, 0.2, skin); arm(-6, -25, -8, 0.5, skin); } else if (pose === "wind" || pose === "cast") { arm(-8, -18, -40, 0.2, skin); arm(-10, -25, -27, 0.5, skin); } else { arm(-8, -19, -24, 0.2, skin); arm(-9, -21, -3, 0.5, skin); }
      }
    },
  },

  // ---------- mortos da Lich ----------
  risen: {
    tall: 42, wide: 11, muzzle: [-15, -28], zoom: { 1: 0.72, 3: 1.3 }, shot: "#9affa0", bits: "#d8ceb0",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const bone = "#ded4b6", old = "#a4967a", dirt = "#4a3a30", y = Math.round(s), x = pose === "hit" ? -4 : pose === "wind" ? 3 : 0;
      if (tier === 1) { // mão enorme saindo da terra
        const lean = pose === "hit" ? -13 : pose === "wind" ? 6 : Math.round(s * 1.5) + walk * 3, low = pose === "hit" ? 9 : 0; b.limb(4, -2, 3 + lean * 0.5, -21 + low * 0.5, 4, 3.4, "#7a8a6a", true); b.limb(3, -4, 1 + lean * 0.4, -18, 0.8, 0.8, `!${bone}`); b.box(-1 + lean * 0.3, -12, 9, 3, "#5a4458"); const p: Pt = [2 + lean, -28 + low]; b.ball(...p, 7, 6.4, "#7a8a6a", true); eye(b, p[0] - 1, p[1], 3, e);
        for (let i = 0; i < 4; i++) { const cl = pose === "hit" ? -5 : 0, kx = p[0] - 8 + i * 5, ky = p[1] - 9 - (i === 1 || i === 2 ? 3 : 0) + Math.round(wave(f, i * 0.15, 1)); b.limb(p[0] - 4 + i * 3, p[1] - 4, kx, ky, 2, 1.8, "#7a8a6a", true); b.limb(kx, ky, kx - 2 + cl, ky - 7 - cl, 1.7, 1.1, i % 2 ? bone : "#7a8a6a"); b.box(kx - 3 + cl, ky - 9 - cl, 2, 2, "#2a2030"); } b.limb(p[0] + 5, p[1] + 3, p[0] + 12, p[1] - 3, 2, 1.4, "#7a8a6a", true);
        b.ball(3, -2, 13, 3.4, dirt); for (const [px, k] of [[-9, 0], [12, 2], [2, 4]]) b.box(px, -5 - ((f + k) % 3), 2, 2, mix(dirt, "#c8a878", 0.3));
      } else if (tier === 2) { // esqueleto
        b.limb(3, -18 + y, 5 + walk * 4, -9, 1.2, 1.1, old); b.limb(5 + walk * 4, -9, 4 + walk * 6, -1, 1.1, 0.9, old); b.limb(-2, -18 + y, -3 - walk * 3, -9, 1.3, 1.2, bone); b.limb(-3 - walk * 3, -9, -3 - walk * 6, -1, 1.2, 1, bone); b.box(-7 - walk * 6, -1, 6, 1, bone); b.box(1 + walk * 6, -1, 6, 1, old); bend(b, [6 + x, -30 + y], [11, -23 + y], [9, -16 + y], 1.1, old);
        b.poly([[-5, -20 + y], [6, -20 + y], [4, -16 + y], [-3, -16 + y]], bone); b.limb(1 + x * 0.6, -32 + y, 1, -19 + y, 1.3, 1.2, old); for (let i = 0; i < 4; i++) { b.limb(1 + x * 0.7, -31 + i * 3 + y, -6 + i * 0.6 + x * 0.7, -29 + i * 3 + y, 0.8, 0.7, bone); b.limb(1 + x * 0.7, -31 + i * 3 + y, 7 - i * 0.6 + x * 0.7, -29 + i * 3 + y, 0.8, 0.6, old); } b.poly([[3 + x, -32 + y], [9 + x, -31 + y], [11 + wave(f, 0, 1), -17 + y], [6, -20 + y]], "#5a4458");
        const hx = -1 + x, hy = -37 + y; b.ball(hx, hy, 5.6, 5.2, bone, true); b.box(hx - 4, hy + 4, 7, 3 + (pose === "hit" ? 1 : 0), bone); for (let i = 0; i < 3; i++) b.box(hx - 3 + i * 2, hy + 5, 1, 2, INK); b.ball(hx - 3, hy, 1.7, 1.8, `!${INK}`); b.ball(hx + 1.6, hy, 1.6, 1.8, `!${INK}`); b.box(hx - 4, hy, 2, 1, e); b.box(hx + 1, hy, 2, 1, e); b.limb(hx + 1, hy - 5, hx + 3, hy - 2, 0.3, 0.3, "!#6a5c5c");
        const h: Pt = pose === "hit" ? [-17, -22] : pose === "wind" ? [-6, -40] : [-11, -21 + y + Math.round(c)], el: Pt = pose === "hit" ? [-10, -27] : pose === "wind" ? [-11, -33] : [-11, -27 + y]; bend(b, [-5 + x, -30 + y], el, h, 1.2, bone, true); const tip: Pt = pose === "hit" ? [-31, -19] : pose === "wind" ? [6, -51] : [-19, -35 + y]; b.limb(...h, ...tip, 1.4, 0.8, "#9a8a80", true); b.limb(h[0] - 2, h[1] - 3, h[0] + 3, h[1] + 1, 0.9, 0.9, "#a8582c");
      } else { // coveiro
        const coat = "#4a4238"; b.limb(4, -14 + y, 5 + walk * 4, -2, 2.6, 2, shadow("#3a3230")); b.limb(-2, -14 + y, -3 - walk * 4, -2, 2.6, 2, "#3a3230"); b.box(-9 - walk * 4, -3, 9, 3, "#2a1e1a"); b.box(2 + walk * 4, -3, 8, 3, "#2a1e1a"); const l: Pt = pose === "cast" ? [14, -37 + y] : [15, -18 + y]; bend(b, [7 + x, -29 + y], [14, -25 + y], [l[0], l[1] - 2], 2.1, shadow(coat), true); b.box(l[0] - 3, l[1], 7, 9, "#2a2028"); b.box(l[0] - 2, l[1] + 1, 5, 7, "#9affa0"); b.box(l[0], l[1] + 3, 1, 4, "#ffffff"); b.box(l[0] - 4, l[1] + 8, 9, 2, "#8a6a3c");
        b.poly([[-8 + x, -32 + y], [8 + x, -32 + y], [10, -18 + y], [12 + wave(f, 0, 1), -7 + y], [3, -9 + y], [-4, -6 + y], [-9, -8 + y], [-9 + x * 0.4, -19 + y]], coat); b.box(-9 + x * 0.4, -20 + y, 19, 2, "#8a6a3c"); b.limb(-1 + x * 0.7, -31 + y, -2, -10 + y, 0.4, 0.4, `!${shadow(coat, 0.6)}`); b.box(4, -26 + y, 4, 4, mix(coat, "#c8a878", 0.25));
        const hx = -2 + x, hy = -37 + y; b.ball(hx, hy, 5.6, 5.4, "#9aa886", true); b.ball(hx - 3, hy, 1.7, 1.7, `!${INK}`); b.ball(hx + 1.6, hy, 1.6, 1.7, `!${INK}`); b.box(hx - 4, hy, 2, 1, e); b.box(hx + 1, hy, 2, 1, e); b.box(hx - 4, hy + 4, 6, 1, "#3a2f34"); b.box(hx + 3, hy + 1, 3, 6, "#8a8a80"); b.poly([[hx - 12, hy - 4], [hx - 6, hy - 6], [hx + 6, hy - 6], [hx + 11, hy - 4], [hx + 5, hy - 2], [hx - 6, hy - 2]], "#2f2824"); b.poly([[hx - 5, hy - 5], [hx - 4, hy - 12], [hx + 4, hy - 13], [hx + 5, hy - 5]], "#2f2824"); b.box(hx - 5, hy - 7, 10, 1, "#8a6a3c");
        const h: Pt = pose === "hit" ? [-16, -18] : pose === "wind" ? [-7, -36] : [-12, -21 + y], a: Pt = pose === "hit" ? [-33, -9] : pose === "wind" ? [-14, -58] : [-15, -4], z: Pt = pose === "hit" ? [-2, -24] : pose === "wind" ? [-3, -20] : [-10, -42 + y]; b.limb(...z, ...a, 1, 1, "#7a5434", true); const dx = a[0] - z[0], dy = a[1] - z[1], n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n; b.poly([[a[0] - uy * 4, a[1] + ux * 4], [a[0] + ux * 9 - uy * 3, a[1] + uy * 9 + ux * 3], [a[0] + ux * 11, a[1] + uy * 11], [a[0] + ux * 9 + uy * 3, a[1] + uy * 9 - ux * 3], [a[0] + uy * 4, a[1] - ux * 4]], "#9a9aa4"); bend(b, [-7 + x, -29 + y], [-13, -26 + y], h, 2.2, coat, true); b.ball(...h, 1.8, 1.8, "#9aa886");
      }
    },
  },
};

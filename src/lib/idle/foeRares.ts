import { mix, type Pt } from "./brush";
import { bend, claw, type Foe } from "./foeArt";
import type { RareKey } from "./foes";

/** Os raros que chegaram depois do zumbi e do lobisomem: lendas urbanas, cada uma com um golpe que toma o palco. */
const TAU = Math.PI * 2;
const INK = "#0e0b16";
const shadow = (c: string, k = 0.35) => mix(c, "#12101a", k);
const wave = (f: number, at: number, size: number) => Math.sin((f / 6 + at) * TAU) * size;

export const RARE_ART: Record<Exclude<RareKey, "zombie" | "werewolf">, Foe> = {
  // ---------- Jack Saltador: capa de oleado, chifres, botas de mola e fogo azul na boca ----------
  jack: {
    tall: 54, wide: 12, muzzle: [-12, -38], shot: "#5ac8ff", bits: "#2c3250",
    draw: (b, { pose, f, s, c, walk }) => {
      const coat = "#2f3558", skin = "#b8c2c8", hop = pose === "walk" ? Math.abs(c) * 5 : pose === "wind" ? -4 : 0, y = Math.round(s) - hop, x = pose === "hit" ? -6 : pose === "wind" ? 3 : 0, coil = pose === "wind" ? 1.2 : pose === "walk" ? 2 + Math.abs(c) : 1.8;
      // capa que abre atrás
      b.poly([[-4 + x, -40 + y], [7 + x, -40 + y], [17 + wave(f, 0, 2), -20 + y], [15 + wave(f, 0.2, 3), -7 + y], [10, -12 + y], [6 + wave(f, 0.1, 2), -5 + y], [1, -13 + y]], "#1b1f38"); b.poly([[4 + x, -38 + y], [13 + wave(f, 0, 2), -20 + y], [8, -14 + y], [3, -20 + y]], "#8a2438");
      for (const [px, d] of [[4, -1], [-3, 1]]) { const fx = px + d * walk * 5; b.limb(px, -20 + y, fx, -9 + y * 0.6, 2, 1.5, d > 0 ? "#46506e" : "#2a3048"); for (let i = 0; i < 4; i++) b.box(fx - 3, -8 + Math.round(i * coil) + y * 0.4, 6, 1, i % 2 ? "#f0d890" : "#a87a34"); b.box(fx - 6, -2, 9, 2, INK); }
      bend(b, [6 + x, -37 + y], [13, -33 + y], pose === "hit" ? [8, -46 + y] : [15, -25 + y], 1.7, shadow(coat), true); claw(b, 15, -24 + y, "#dfe8f0", 1);
      b.poly([[-6 + x, -39 + y], [6 + x, -40 + y], [5, -19 + y], [-4, -18 + y]], coat); b.poly([[-4 + x, -38 + y], [0 + x, -38 + y], [-1, -24 + y]], "#d8dce4"); for (let i = 0; i < 3; i++) b.box(-2 + x * 0.6, -34 + i * 4 + y, 1, 1, "#ffd86b"); b.box(-5, -21 + y, 10, 2, "#8a6a3c");
      const hx = -2 + x, hy = -45 + y, open = pose === "hit" || pose === "cast";
      b.poly([[hx - 5, hy - 5], [hx + 5, hy - 5], [hx + 5, hy + 3], [hx - 2, hy + 7], [hx - 6, hy + 4]], skin); b.poly([[hx - 5, hy + 1], [hx - 12, hy + 3], [hx - 5, hy + 4]], skin); b.poly([[hx + 4, hy - 1], [hx + 10, hy - 5], [hx + 5, hy + 3]], shadow(skin, 0.25));
      b.box(hx - 6, hy - 7, 12, 4, "#1b1f38"); for (const [d, t] of [[-3, -1], [4, 1]]) { b.limb(hx + d, hy - 6, hx + d + t * 3, hy - 12, 1.6, 0.9, "#1b1f38"); b.limb(hx + d + t * 3, hy - 12, hx + d + t, hy - 16, 0.9, 0.5, "#e8e0c8"); }
      b.box(hx - 5, hy - 2, 3, 2, "#ff5a2a"); b.box(hx + 1, hy - 2, 3, 2, "#ff5a2a"); b.box(hx - 5, hy - 2, 1, 1, "#fff0a0"); b.box(hx + 1, hy - 2, 1, 1, "#fff0a0"); b.box(hx - 5, hy + 4, 7, open ? 3 : 1, INK); for (let i = 0; i < 3; i++) b.box(hx - 4 + i * 2, hy + 4, 1, 1, "#ffffff");
      if (open) { const t = wave(f, 0, 2); b.poly([[hx - 5, hy + 3], [hx - 16, hy + t], [hx - 22, hy + 6 - t], [hx - 14, hy + 9], [hx - 5, hy + 7]], "#2f8aff", true); b.poly([[hx - 5, hy + 4], [hx - 13, hy + 3 + t], [hx - 15, hy + 6], [hx - 5, hy + 6]], "#d8f6ff", true); }
      const h: Pt = pose === "hit" ? [-23, -30] : pose === "wind" ? [-8, -52] : [-13, -27 + y + Math.round(c)], el: Pt = pose === "wind" ? [-13, -44] : [-12, -34 + y]; bend(b, [-5 + x, -37 + y], el, h, 1.9, coat, true); for (let i = 0; i < 3; i++) b.limb(h[0], h[1] - 1 + i * 2, h[0] - 6, h[1] - 2 + i * 3, 0.6, 0.4, "#e8f0f8");
    },
  },

  // ---------- Bloody Mary: sai do espelho de moldura dourada, cabelo no rosto e unhas compridas ----------
  mary: {
    tall: 64, wide: 18, muzzle: [-18, -36], shot: "#ff6a86", bits: "#a8d8e8", floats: true,
    draw: (b, { pose, f, s, c }) => {
      const y = Math.round(s * 2) - 5, x = pose === "hit" ? -6 : pose === "wind" ? 4 : pose === "cast" ? -3 : 0, gold = "#c89a48", hair = "#241a28", dress = "#d8d0dc", skin = "#c8d0d4";
      // espelho
      b.ball(7, -31 + y, 17, 27, gold, true); b.ball(7, -31 + y, 14, 24, `!${INK}`); b.ball(7, -31 + y, 13, 23, "!#3a5a72"); b.poly([[1, -50 + y], [6, -52 + y], [18, -20 + y], [15, -14 + y]], "#5f88a0", true); b.poly([[10, -52 + y], [12, -51 + y], [19, -32 + y], [19, -28 + y]], "#8fb8cc", true);
      for (const [px, py, r] of [[7, -59, 4], [-9, -36, 2.4], [23, -36, 2.4], [7, -4, 3.4], [-4, -53, 2], [18, -53, 2], [-4, -9, 2], [18, -9, 2]]) b.ball(px, py + y, r, r, mix(gold, "#fff0b0", 0.25)); b.ball(7, -59 + y, 1.6, 1.6, "!#c8283c");
      for (const [ax, ay, q, w] of [[14, -44, 19, -36], [14, -44, 17, -51], [14, -44, 8, -40], [10, -14, 16, -20]]) b.limb(ax, ay + y, q, w + y, 0.3, 0.3, "!#dff4ff");
      // braço de trás e corpo que sai do vidro
      bend(b, [2 + x, -32 + y], [-6 + x, -24 + y], [-15 + x, -20 + y - Math.round(c)], 1.6, shadow(skin), true); for (let i = 0; i < 3; i++) b.limb(-15 + x, -20 + y - c, -21 + x, -22 + i * 3 + y, 0.5, 0.4, "#3a1420");
      b.poly([[-9 + x, -36 + y], [2 + x, -38 + y], [12, -28 + y], [13, -13 + y], [3, -12 + y], [-3 + x * 0.5, -20 + y]], dress); b.poly([[-6 + x, -33 + y], [-2 + x, -34 + y], [4, -16 + y], [0, -17 + y]], "#a8283c"); b.box(-1 + x * 0.5, -23 + y, 2, 7, "#8a1c30"); b.box(5, -26 + y, 2, 5, "#a8283c");
      const hx = -8 + x, hy = -43 + y; b.poly([[hx - 5, hy - 5], [hx + 2, hy - 9], [hx + 9, hy - 4], [hx + 12, hy + 14 + wave(f, 0, 1)], [hx + 7, hy + 18 + wave(f, 0.2, 2)], [hx + 3, hy + 8]], hair); b.ball(hx, hy, 6, 7, skin, true); b.poly([[hx - 6, hy - 4], [hx + 1, hy - 9], [hx + 7, hy - 3], [hx + 5, hy + 3], [hx + 1, hy - 4]], hair); b.poly([[hx - 7, hy - 4], [hx - 3, hy - 6], [hx - 5, hy + 12 + wave(f, 0.1, 1)], [hx - 7, hy + 10]], hair);
      b.ball(hx - 2, hy - 1, 1.8, 1.8, `!${INK}`); b.ball(hx + 3, hy - 1, 1.6, 1.8, `!${INK}`); b.box(hx - 2, hy - 1, 1, 1, "#ff3a4a"); b.box(hx + 3, hy - 1, 1, 1, "#ff3a4a"); b.box(hx - 2, hy + 1, 1, 5, "#c8283c"); b.box(hx + 3, hy + 1, 1, 4, "#c8283c"); const o = pose === "hit" || pose === "cast" ? 5 : 1; b.box(hx - 1, hy + 4, 4, o, "#3a0c18");
      const h: Pt = pose === "hit" ? [-27, -29 + y] : pose === "wind" ? [-14, -58 + y] : pose === "cast" ? [-22, -48 + y] : [-20 + x, -33 + y + Math.round(c)]; bend(b, [-6 + x, -34 + y], [-15 + x, -35 + y], h, 1.8, skin, true); for (let i = 0; i < 4; i++) b.limb(h[0], h[1] + i - 1, h[0] - 7, h[1] - 4 + i * 3, 0.6, 0.4, "#5a1424");
    },
  },

  // ---------- Armadura do Museu: placas, penacho e o fogo de quem ainda está lá dentro ----------
  armor: {
    tall: 66, wide: 18, muzzle: [-18, -42], shot: "#8fd8ff", bits: "#a8b0c0",
    draw: (b, { pose, f, s, c, walk }) => {
      const steel = "#98a2b4", old = "#626c80", gold = "#d0a24c", y = Math.round(s * 0.6), x = pose === "hit" ? -5 : pose === "wind" ? 4 : 0;
      b.poly([[5 + x, -52 + y], [13 + x, -51 + y], [20 + wave(f, 0, 2), -26], [18 + wave(f, 0.15, 3), -8], [11, -12], [6, -20]], "#7a1f30");
      for (const [px, d, col] of [[6, -1, old], [-5, 1, steel]] as const) { const fx = px + d * walk * 5; b.limb(px, -26 + y, fx, -14, 4.2, 3.6, col, true); b.limb(fx, -13, fx, -3, 3.4, 3, col, true); b.ball(fx, -14, 3.4, 3, gold); b.poly([[fx - 9, -1], [fx - 3, -5], [fx + 4, -5], [fx + 4, -1]], col); }
      bend(b, [11 + x, -48 + y], [18, -40 + y], pose === "wind" ? [6, -58] : [12, -31 + y], 3.2, old, true);
      b.poly([[-11 + x, -50 + y], [11 + x, -50 + y], [10, -33 + y], [6, -26 + y], [-7, -26 + y], [-11 + x * 0.5, -34 + y]], steel); b.poly([[-9 + x, -48 + y], [-3 + x, -48 + y], [-4, -30 + y], [-8, -33 + y]], mix(steel, "#ffffff", 0.35)); b.limb(-1 + x, -49 + y, -1, -28 + y, 0.4, 0.4, `!${old}`); b.box(-9, -28 + y, 18, 3, "#5a3a28"); b.box(-3, -29 + y, 5, 5, gold); for (let i = 0; i < 3; i++) b.poly([[-9 + i * 6, -25 + y], [-3 + i * 6, -25 + y], [-4 + i * 6, -18 + y], [-8 + i * 6, -18 + y]], i % 2 ? steel : old);
      b.ball(-1 + x, -40 + y, 3, 3, gold); b.box(-2 + x, -41 + y, 2, 2, "#c8283c");
      // elmo com fogo azul dentro
      const hx = -2 + x, hy = -58 + y; for (let i = 0; i < 4; i++) b.limb(hx + 2 + i * 2, hy - 7, hx + 7 + i * 3 + wave(f, i * 0.1, 1.5), hy - 13 + i * 4, 1.8, 1, i % 2 ? "#e0405a" : "#b0243c"); b.ball(hx, hy, 7, 8, steel, true); b.poly([[hx - 7, hy - 1], [hx - 12, hy + 3], [hx - 5, hy + 8], [hx + 2, hy + 6]], steel); b.box(hx - 8, hy - 2, 11, 3, INK); const t = f % 2; b.box(hx - 7, hy - 2, 3, 2, "#5ac8ff"); b.box(hx - 1, hy - 2, 3, 2, "#5ac8ff"); b.box(hx - 6, hy - 2, 1, 1, "#ffffff"); b.box(hx, hy - 2, 1, 1, "#ffffff"); b.poly([[hx - 8, hy - 3], [hx - 10 - t, hy - 9 - t], [hx - 5, hy - 3]], "#5ac8ff", true); b.poly([[hx + 1, hy - 3], [hx + t, hy - 9 + t], [hx + 4, hy - 3]], "#5ac8ff", true); for (let i = 0; i < 3; i++) b.box(hx - 9 + i * 2, hy + 3, 1, 2, INK); b.box(hx - 1, hy - 8, 2, 14, gold);
      // montante
      const h: Pt = pose === "hit" ? [-19, -28] : pose === "wind" ? [-4, -62] : [-16, -34 + y + Math.round(c)], tip: Pt = pose === "hit" ? [-46, -8] : pose === "wind" ? [26, -78] : [-21, -78 + y]; const dx = tip[0] - h[0], dy = tip[1] - h[1], n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
      b.limb(h[0] - ux * 7, h[1] - uy * 7, h[0], h[1], 1.4, 1.4, "#5a3a28", true); b.limb(h[0] + ux * 3, h[1] + uy * 3, tip[0], tip[1], 2.6, 1.2, "#c8d4e4", true); b.limb(h[0] + ux * 6, h[1] + uy * 6, tip[0] - ux * 5, tip[1] - uy * 5, 0.5, 0.4, "!#5ac8ff"); b.limb(h[0] - uy * 6 + ux * 3, h[1] + ux * 6 + uy * 3, h[0] + uy * 6 + ux * 3, h[1] - ux * 6 + uy * 3, 1.3, 1.3, gold, true);
      bend(b, [-10 + x, -47 + y], pose === "wind" ? [-13, -56] : [-17, -41 + y], h, 3.4, steel, true); b.ball(...h, 2.8, 2.8, old); for (const [px, col] of [[-11, steel], [11, old]] as const) { b.ball(px + x, -49 + y, 5.4, 4.6, col, true); b.box(px - 3 + x, -47 + y, 6, 1, gold); }
    },
  },

  // ---------- Homem-Mariposa: asas com olhos, dois faróis vermelhos e nenhum pescoço ----------
  mothman: {
    tall: 60, wide: 20, muzzle: [-10, -44], shot: "#ff4a4a", bits: "#5a5064", floats: true,
    draw: (b, { pose, f, s, c, walk }) => {
      const fur = "#4c4458", dark = "#2a2438", wing = "#6b5a66", y = Math.round(s * 2.4) - 9, x = pose === "hit" ? -5 : pose === "wind" ? 4 : 0, up = [8, 4, -3, -7, -3, 4][f % 6] + (pose === "wind" || pose === "cast" ? 7 : pose === "hit" ? -7 : 0);
      for (const [d, k, col] of [[1, 1, shadow(wing, 0.25)], [-1, 0.62, wing]] as const) { const r: Pt = [d * 4 + 2 + x, -38 + y], t: Pt = [d * 32 * k + 2, -52 + y - up]; b.poly([r, [d * 16 * k + 2, -52 + y - up * 0.8], t, [d * 35 * k + 2, -36 + y - up * 0.7], [d * 28 * k + 2, -26 + y - up * 0.3], [d * 30 * k + 2, -12 + y], [d * 18 * k + 2, -8 + y], [d * 5 + 2, -22 + y]], col); for (const q of [0.35, 0.7, 1]) b.limb(...r, d * 32 * k * q + 2, -46 + y - up * q + q * 12, 0.4, 0.3, `!${dark}`); const ex = d * 21 * k + 2, ey = -38 + y - up * 0.6; b.ball(ex, ey, 6 * (k * 0.5 + 0.5), 6, `!${dark}`); b.ball(ex, ey, 4.4 * (k * 0.5 + 0.5), 4.4, "!#d8a04a"); b.ball(ex, ey, 2, 2.4, "!#ff3a3a"); b.box(ex - 1, ey - 2, 1, 1, "#fff0d0"); b.ball(d * 20 * k + 2, -16 + y, 2.4, 2.4, "!#b8864a"); }
      b.limb(4, -18 + y, 6 + walk * 2, -7 + y, 2, 1.2, dark); b.limb(-1, -18 + y, -4 - walk * 2, -6 + y, 2.1, 1.2, fur); claw(b, 5 + walk * 2, -7 + y, "#c8b8a0"); claw(b, -4 - walk * 2, -6 + y, "#d8c8a8");
      b.ball(1 + x * 0.5, -26 + y, 8, 12, fur, true); for (let i = 0; i < 4; i++) b.limb(-5 + x * 0.5, -31 + i * 5 + y, 6 + x * 0.5, -30 + i * 5 + y, 0.5, 0.5, `!${dark}`); b.ball(0 + x, -38 + y, 11, 8, mix(fur, "#c8b8c0", 0.3), true); for (let i = 0; i < 7; i++) b.poly([[-10 + i * 3 + x, -34 + y], [-7 + i * 3 + x, -34 + y], [-9 + i * 3 + x + c, -28 + y + (i % 2) * 2]], mix(fur, "#c8b8c0", 0.35));
      const hx = -1 + x, hy = -46 + y; b.ball(hx, hy, 9, 7, fur, true); for (const d of [-1, 1]) { b.limb(hx + d * 3, hy - 5, hx + d * 8 + wave(f, 0.1, 1), hy - 15, 0.8, 0.6, "#b8a088"); for (let i = 1; i < 4; i++) b.box(hx + d * (3 + i * 1.4) - 2, hy - 5 - i * 3, 4, 1, "#b8a088"); } const lit = pose === "cast" || pose === "wind"; for (const d of [-4, 4]) { b.ball(hx + d - 1, hy, 4, 4, `!${INK}`); b.ball(hx + d - 1, hy, lit ? 3.6 : 3, lit ? 3.6 : 3, "!#ff2a2a"); b.ball(hx + d - 1.5, hy - 0.5, 1.6, 1.6, `!${lit ? "#ffffff" : "#ffb0a0"}`); }
      const h: Pt = pose === "hit" ? [-22, -26 + y] : pose === "wind" ? [-14, -48 + y] : [-13, -23 + y + Math.round(c)]; bend(b, [-7 + x, -35 + y], [-13 + x, -31 + y], h, 1.8, fur, true); for (let i = 0; i < 3; i++) b.limb(h[0], h[1], h[0] - 5, h[1] - 2 + i * 3, 0.6, 0.4, "#e8d8b8");
    },
  },

  // ---------- Maquinista do trem fantasma: caveira de quepe, casacão, relógio e lampião verde ----------
  conductor: {
    tall: 60, wide: 14, muzzle: [-18, -30], shot: "#7dffb8", bits: "#2c3c58",
    draw: (b, { pose, f, s, c, walk }) => {
      const coat = "#2c3f62", bone = "#dcd8c0", brass = "#e0b45c", y = Math.round(s), x = pose === "hit" ? -4 : pose === "wind" ? 3 : 0;
      for (let i = 0; i < 4; i++) b.ball(-8 + i * 6, -3 + wave(f, i * 0.2, 1), 6, 3, "!#2a5a58"); b.limb(4, -18 + y, 5 + walk * 4, -4, 2.4, 1.8, shadow("#2a3048")); b.limb(-2, -18 + y, -4 - walk * 4, -3, 2.4, 1.9, "#2a3048"); b.box(-9 - walk * 4, -4, 8, 3, INK); b.box(2 + walk * 4, -4, 7, 3, INK);
      const up: Pt = pose === "cast" ? [13, -58 + y] : [15, -27 + y]; bend(b, [7 + x, -41 + y], [14, -37 + y], up, 2.2, shadow(coat), true); b.ball(...up, 1.7, 1.7, bone); b.box(up[0] - 3, up[1] + 2, 6, 7, brass); b.box(up[0] - 2, up[1] + 3, 4, 4, "#fff8e0"); b.box(up[0], up[1] + 3, 1, 2, INK);
      b.poly([[-8 + x, -44 + y], [8 + x, -44 + y], [10, -26 + y], [14 + wave(f, 0, 1.5), -8 + y], [5, -11 + y], [0, -8 + y], [-6, -11 + y], [-11 + wave(f, 0.2, 1), -8 + y], [-9 + x * 0.4, -28 + y]], coat); b.poly([[-4 + x, -44 + y], [2 + x, -44 + y], [-1 + x, -34 + y]], "#e8e4d4"); b.box(-2 + x, -43 + y, 2, 7, "#a8283c"); b.box(-9 + x * 0.4, -27 + y, 19, 2, INK); for (let i = 0; i < 3; i++) { b.box(-6 + x * 0.6, -39 + i * 4 + y, 2, 2, brass); b.box(3 + x * 0.6, -39 + i * 4 + y, 2, 2, brass); } b.box(-10 + x, -45 + y, 6, 2, brass); b.box(5 + x, -45 + y, 6, 2, brass);
      const hx = -2 + x, hy = -50 + y, o = pose === "hit" || pose === "cast" ? 3 : 0; b.ball(hx, hy, 6, 5.6, bone, true); b.box(hx - 5, hy + 4 + o, 8, 3, bone); for (let i = 0; i < 4; i++) b.box(hx - 4 + i * 2, hy + 4 + o, 1, 2, INK); if (o) b.box(hx - 4, hy + 4, 6, o, INK); b.ball(hx - 3, hy, 2, 2, `!${INK}`); b.ball(hx + 2, hy, 1.9, 2, `!${INK}`); b.box(hx - 4, hy - 1, 2, 2, "#7dffb8"); b.box(hx + 1, hy - 1, 2, 2, "#7dffb8"); b.box(hx - 1, hy + 2, 1, 2, INK);
      b.poly([[hx - 7, hy - 4], [hx - 8, hy - 11], [hx + 8, hy - 12], [hx + 7, hy - 4]], coat); b.poly([[hx - 12, hy - 3], [hx - 7, hy - 5], [hx + 1, hy - 5], [hx, hy - 3]], INK); b.box(hx - 7, hy - 6, 14, 2, brass); b.ball(hx - 2, hy - 9, 2.2, 2, brass);
      const h: Pt = pose === "hit" ? [-22, -34] : pose === "wind" ? [-10, -56] : pose === "cast" ? [-16, -46 + y] : [-15, -32 + y + Math.round(c)]; bend(b, [-7 + x, -41 + y], [-14, -38 + y], [h[0], h[1]], 2.3, coat, true); b.ball(...h, 1.8, 1.8, bone); const lx = h[0] - 1, ly = h[1] + 2; b.limb(h[0], h[1], lx, ly + 1, 0.5, 0.5, brass); b.box(lx - 4, ly + 1, 8, 2, brass); b.box(lx - 3, ly + 3, 6, 8, "#1a5a48"); b.box(lx - 2, ly + 3, 4, 8, "#7dffb8"); b.box(lx - 1, ly + 5, 2, 4 + (f % 2), "#ffffff"); b.box(lx - 4, ly + 11, 8, 2, brass);
    },
  },

  // ---------- Múmia do Obelisco: faixas soltas, touca de faraó e a agulha de pedra nas costas ----------
  mummy: {
    tall: 62, wide: 16, muzzle: [-16, -34], shot: "#ffd86b", bits: "#d8c898",
    draw: (b, { pose, f, s, c, walk }) => {
      const wrap = "#d2c294", old = "#94835c", gold = "#e8b43c", blue = "#2f6a9a", y = Math.round(s * 0.7), x = pose === "hit" ? -5 : pose === "wind" ? 3 : 0;
      b.poly([[7, -62 + y], [11, -70 + y], [15, -62 + y], [18, -12 + y], [6, -12 + y]], "#a88a78"); for (let i = 0; i < 6; i++) { b.box(10, -58 + i * 7 + y, 4, 1, "#5f4a48"); b.box(i % 2 ? 9 : 12, -55 + i * 7 + y, 3, 3, i % 2 ? gold : "#5f4a48"); } b.poly([[7, -62 + y], [11, -70 + y], [15, -62 + y]], gold);
      b.limb(4, -20 + y, 6 + walk * 4, -2, 2.8, 2.2, old); b.limb(-2, -20 + y, -4 - walk * 4, -2, 2.9, 2.3, wrap); for (let i = 0; i < 3; i++) b.limb(-7 - walk * 2 * (i / 3), -16 + i * 5, 1 - walk * 2 * (i / 3), -14 + i * 5, 0.4, 0.4, `!${old}`); b.box(-9 - walk * 4, -3, 8, 3, wrap); b.box(2 + walk * 4, -3, 8, 3, old);
      // faixas ao vento
      for (const [ax, ay, k] of [[6, -34, 0], [4, -24, 0.3], [-3, -16, 0.6]]) { b.limb(ax, ay + y, ax + 11, ay + 4 + y + wave(f, k, 2), 1, 0.9, wrap); b.limb(ax + 11, ay + 4 + y + wave(f, k, 2), ax + 20, ay + 1 + y + wave(f, k + 0.25, 3), 0.9, 0.6, old); }
      bend(b, [7 + x, -40 + y], [13, -34 + y], pose === "cast" ? [10, -54 + y] : [9, -26 + y], 2.3, old, true);
      b.poly([[-8 + x, -44 + y], [8 + x, -44 + y], [8, -28 + y], [6, -18 + y], [-5, -18 + y], [-8 + x * 0.4, -28 + y]], wrap); for (let i = 0; i < 6; i++) b.limb(-7 + x * 0.6, -39 + i * 4 + y + (i % 2) * 2, 7 + x * 0.6, -41 + i * 4 + y + ((i + 1) % 2) * 3, 0.4, 0.4, `!${old}`); b.poly([[-9 + x, -45 + y], [9 + x, -45 + y], [6 + x, -38 + y], [0 + x, -36 + y], [-7 + x, -38 + y]], gold); for (let i = 0; i < 4; i++) b.box(-6 + i * 4 + x, -43 + y, 2, 4, i % 2 ? "#c83a3a" : blue); b.poly([[-4, -22 + y], [4, -22 + y], [3, -9 + y], [-3, -9 + y]], blue); b.box(-6, -23 + y, 12, 2, gold); b.box(-1, -20 + y, 2, 10, gold);
      const hx = -2 + x, hy = -51 + y; b.poly([[hx - 7, hy - 6], [hx, hy - 10], [hx + 7, hy - 6], [hx + 11, hy + 10], [hx + 5, hy + 11], [hx - 6, hy + 11], [hx - 9, hy + 9]], gold); for (let i = 0; i < 5; i++) { b.box(hx + 5, hy - 4 + i * 3, 4 + (i > 2 ? 1 : 0), 1, blue); b.box(hx - 8, hy - 1 + i * 3, 3, 1, blue); } b.ball(hx - 1, hy + 1, 5.4, 6, wrap, true); for (const [q, w] of [[-3, -3], [4, 5], [6, 3]]) b.limb(hx - 6, hy + q, hx + 4, hy + w, 0.4, 0.4, `!${old}`); b.box(hx - 6, hy - 6, 11, 2, blue); b.limb(hx - 4, hy - 7, hx - 6, hy - 12, 1.1, 0.8, gold); b.box(hx - 8, hy - 13, 3, 2, "#5fc88a");
      const lit = pose === "cast" || pose === "hit"; b.box(hx - 5, hy, 4, 3, INK); b.box(hx + 1, hy, 3, 3, INK); b.box(hx - 4, hy + 1, 2, 1, lit ? "#ffffff" : "#ffd23a"); b.box(hx + 1, hy + 1, 2, 1, lit ? "#ffffff" : "#ffd23a"); if (lit) b.box(hx - 3, hy + 5, 4, 3, INK);
      const h: Pt = pose === "hit" ? [-24, -33] : pose === "wind" ? [-10, -56] : pose === "cast" ? [-18, -50 + y] : [-16, -35 + y + Math.round(c)]; bend(b, [-7 + x, -41 + y], [-14, -38 + y], h, 2.4, wrap, true); b.limb(h[0] + 3, h[1] + 2, h[0] + 5 + wave(f, 0, 1), h[1] + 12, 1, 0.6, old); claw(b, ...h, "#5f5238");
    },
  },
};

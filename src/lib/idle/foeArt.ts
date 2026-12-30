import { mix, type Brush, type Pt } from "./brush";
import { BOSS_ART } from "./foeBosses";
import { PATRON_ART } from "./foePatrons";
import { KIN_ART } from "./foeKin";
import { RARE_ART } from "./foeRares";
import type { FamilyKey, RareKey, Tier } from "./foes";
import type { BossKey } from "./items";

/**
 * Desenho dos inimigos, por código, a partir dos Haunts da wiki. Todos olham para a esquerda e o ponto (0, 0) fica entre os pés.
 * A cor do olho diz o tier, como no jogo: verde-água I, amarelo II, vermelho III.
 */

export type FoeKind = FamilyKey | RareKey | BossKey;
/** `wind` puxa o golpe, `hit` acerta e `cast` prepara o golpe especial. */
export type FoePose = "idle" | "walk" | "wind" | "hit" | "cast";
export const FOE_FRAMES: Record<FoePose, number> = { idle: 6, walk: 6, wind: 1, hit: 1, cast: 4 };

export const TIER_EYE: Record<Tier, string> = { 1: "#3fe8d4", 2: "#ffe14a", 3: "#ff4a3a" };

export type Foe = {
  /** Altura até o topo e meia largura, no tier I (ou no menor que existe). */
  tall: number; wide: number;
  /** Altura de um tier que é outro bicho, antes do aumento dele. */
  talls?: Partial<Record<Tier, number>>;
  /** De onde sai o tiro, a partir dos pés. */
  muzzle: Pt;
  /** Não toca o chão: a sombra fica solta embaixo. */
  floats?: boolean;
  /** Aumento de cada tier, quando o desenho é o mesmo. */
  zoom?: Partial<Record<Tier, number>>;
  /** Cor do tiro e dos pedaços que voam quando ele cai. */
  shot: string; bits: string;
  /** `s` e `c` são o vaivém do quadro, de -1 a 1. */
  draw: (b: Brush, o: { tier: Tier; pose: FoePose; f: number; s: number; c: number; eye: string; walk: number }) => void;
};

export function eye(b: Brush, x: number, y: number, r: number, c: string, lid = 0) {
  b.ball(x, y, r + 1, r + 1, "!#100d18");
  b.ball(x, y, r, r, `!${mix(c, "#0c0a14", 0.35)}`);
  b.ball(x - 0.5, y - 0.5, Math.max(1, r - 1), Math.max(1, r - 1), `!${c}`);
  if (r > 2) b.ball(x - 1, y, Math.max(1, r * 0.4), Math.max(1, r * 0.5), `!${mix(c, "#100d18", 0.65)}`);
  b.box(x - r + 1, y - r + 1, Math.max(1, Math.round(r / 2)), 1, "#ffffff");
  if (lid) b.box(x - r - 1, y - r - 1, r * 2 + 3, lid, "#100d18");
}
/** Braço ou perna em duas partes, com a mão ou o pé na ponta. */
export const bend = (b: Brush, p0: Pt, p1: Pt, p2: Pt, r: number, c: string, edge = false) => { b.limb(p0[0], p0[1], p1[0], p1[1], r, r * 0.85, c, edge); b.limb(p1[0], p1[1], p2[0], p2[1], r * 0.85, r * 0.7, c, edge); };
export const claw = (b: Brush, x: number, y: number, c: string, dir = -1) => { for (let i = 0; i < 3; i++) b.box(x + dir * (i + 1), y + i - 1, 2, 1, c); };

const OLD_ART: Record<Exclude<FoeKind, keyof typeof BOSS_ART | keyof typeof KIN_ART | keyof typeof RARE_ART | keyof typeof PATRON_ART>, Foe> = {
  // ---------- saco de lixo de braços compridos ----------
  ghoul: {
    tall: 30, wide: 12, muzzle: [-10, -20], zoom: { 2: 1.25, 3: 1.6 }, shot: "#6ff0ff", bits: "#4b5138",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const big = tier === 3, bag = big ? "#34303a" : "#4d5439", skin = big ? "#4d4b56" : "#80998f", tie = big ? "#d8323c" : "#3fd08a";
      const y = pose === "hit" ? 1 : pose === "wind" ? -2 : Math.round(s), lean = pose === "hit" ? -3 : pose === "wind" ? 3 : 0, swell = pose === "cast" ? f % 2 : 0;
      // pernas finas e o braço de trás, que anda apoiado no punho
      b.limb(4, -11, 5 + walk * 3, -1, 1.6, 1.2, mix(skin, "#12101a", 0.35)); b.limb(-2, -11, -2 - walk * 3, -1, 1.6, 1.2, skin);
      b.box(3 + walk * 3, -2, 4, 2, mix(skin, "#12101a", 0.35)); b.box(-5 - walk * 3, -2, 4, 2, skin);
      bend(b, [9 + lean, -18 + y], [16, -15 + y], [14 - walk * 4, -1], 1.7, mix(skin, "#12101a", 0.3));
      // lodo que pinga
      for (const [x, k] of [[-5, 0], [0, 2], [5, 4]]) b.box(x + lean, -9 + y, 2, 3 + ((f + k) % 6), "#c9a52e");
      b.poly([[-10 - swell + lean, -13 + y], [-9 + lean, -21 + y], [-2 + lean, -28 + y], [3 + lean, -28 + y], [10 + lean, -21 + y], [11 + swell + lean, -13 + y], [6 + lean, -8 + y], [-6 + lean, -8 + y]], bag);
      b.limb(1 + lean, -26 + y, 5 + lean, -11 + y, 0.4, 0.4, `!${mix(bag, "#0e0914", 0.45)}`); b.limb(-1 + lean, -25 + y, -8 + lean, -14 + y, 0.4, 0.4, `!${mix(bag, "#ffffff", 0.16)}`);
      b.box(-2 + lean, -29 + y, 6, 2, tie); b.poly([[-2 + lean, -29 + y], [-4 + lean, -33 + y], [1 + lean, -31 + y], [5 + lean, -34 + y], [4 + lean, -29 + y]], bag); b.box(4 + lean, -29 + y + (f % 2), 4, 1, tie);
      // olho no rasgo, seguro por dedos
      if (big) { b.ball(-1 + lean, -20 + y, 6, 3, "!#0d0b12"); eye(b, -2 + lean, -20 + y, 3, e); b.box(-7 + lean, -23 + y, 11, 1, bag); }
      else { eye(b, -4 + lean, -21 + y, 4, e); for (let i = 0; i < 4; i++) b.box(-8 + i * 3 + lean, -17 + y - (i === 1 || i === 2 ? 0 : 1), 1, 3, skin); }
      const hand: Pt = pose === "hit" ? [-21, -12] : pose === "wind" ? [-10, -31] : [-14 + walk * 4, -2], elbow: Pt = pose === "hit" ? [-14, -20] : pose === "wind" ? [-15, -24] : [-17, -14 + y];
      bend(b, [-9 + lean, -13 + y], elbow, hand, 1.9, skin, true); claw(b, hand[0], hand[1], "#e8e2cc");
      void c;
    },
  },
  // ---------- ladrão encapuzado que voa ----------
  underhand: {
    tall: 40, wide: 12, muzzle: [-13, -31], floats: true, zoom: { 1: 0.8, 3: 1.35 }, shot: "#6ff0ff", bits: "#4a6e86",
    draw: (b, { tier, pose, f, s, c, eye: e }) => {
      const cloth = tier === 3 ? "#33323c" : "#3b4149", hood = tier === 3 ? "#3f6d78" : "#4b8390", blue = "#4a6e86", y = Math.round(s * 2) - 8, push = pose === "hit" ? 3 : pose === "wind" ? -3 : 0;
      // asas de morcego
      const up = [9, 6, 0, -5, 0, 6][f % 6];
      const wing = (x: number, d: number, col: string, edge: string) => { const top = -30 + y - up; b.poly([[x, -19 + y], [x + d * 6, top + 2], [x + d * 20, top - 2], [x + d * 19, top + 8], [x + d * 15, top + 6], [x + d * 13, top + 13], [x + d * 9, top + 11], [x + d * 5, -15 + y]], col); b.limb(x, -19 + y, x + d * 6, top + 2, 0.9, 0.7, edge); b.limb(x + d * 6, top + 2, x + d * 20, top - 2, 0.7, 0.4, edge); b.limb(x + d * 6, top + 2, x + d * 13, top + 12, 0.4, 0.3, `!${edge}`); };
      wing(3, 0.55, "#3a4c60", "#1d2230"); wing(6, 1, "#6d8ba0", "#23252f");
      // patas soltas
      for (const [x, k] of [[9, 0], [6, 1], [-2, 0], [-5, 1]]) { const w = Math.round((k ? s : c) * 1.5); bend(b, [x, -9 + y], [x + 3 - w, -6 + y], [x + 3 + w, -1 + y], 1.4, k ? blue : mix(blue, "#12101a", 0.4)); claw(b, x + 3 + w, -1 + y, "#c8d4d8"); }
      b.ball(3, -14 + y, 9, 6, cloth); b.poly([[-4, -12 + y], [-1, -7 + y], [2, -10 + y], [5, -6 + y], [8, -10 + y], [12, -8 + y], [11, -14 + y]], mix(cloth, "#12101a", 0.3));
      b.limb(-3, -17 + y, -9 - push, -25 + y, 2.2, 1.8, blue);
      // capuz: um buraco escuro com o olho seguro por mãos
      const x = -11 - push;
      b.poly([[x - 6, -30 + y], [x - 1, -41 + y], [x + 6, -36 + y], [x + 7, -26 + y], [x + 2, -20 + y], [x - 3, -12 + y], [x - 5, -20 + y]], hood);
      b.ball(x, -29 + y, 5, 7, "!#0b0a11"); eye(b, x - 0.5, -29 + y, pose === "cast" ? 4 : 3, e);
      for (let i = 0; i < 3; i++) { b.box(x - 3 + i * 3, -35 + y, 1, 3, "#a9b7bd"); b.box(x - 3 + i * 3, -25 + y, 1, 2, "#a9b7bd"); }
      b.box(x - 4, -17 + y, 5, 1, "#8fd0cf"); if (pose === "hit") b.ball(x - 6, -29 + y, 2, 2, "!#dffcff");
    },
  },
  // ---------- mão que anda nos dedos ----------
  specimen: {
    tall: 27, wide: 10, muzzle: [-8, -10], zoom: { 2: 1.25 }, shot: "#6ff0ff", bits: "#cfd8c4",
    draw: (b, { tier, pose, f, s, eye: e }) => {
      const skin = tier === 2 ? "#a89a3c" : "#62784a", tip = mix(skin, "#e9dfb8", 0.45), glass = tier === 2 ? "#d8cf7a" : "#7ad0b0", y = pose === "hit" ? 1 : pose === "wind" ? -3 : Math.round(Math.abs(s)) - 1, x = pose === "hit" ? -4 : pose === "wind" ? 2 : 0;
      const finger = (i: number, x0: number, reach: number, back: boolean) => {
        const step = pose === "walk" ? Math.sin((f / 6 + i * 0.37) * Math.PI * 2) : 0, lift = Math.max(0, step) * 3, end: Pt = [x + reach + step * 2.5, -1 - lift], col = back ? mix(skin, "#12101a", 0.35) : skin;
        bend(b, [x + x0, -10 + y], [x + (x0 + reach) / 2 + (reach < 0 ? -2 : 2), -13 + y - lift], end, 1.8, col); b.box(end[0] - 1, end[1] - 1, 2, 3, back ? mix(tip, "#12101a", 0.35) : tip);
      };
      finger(0, 4, 13, true); finger(1, 0, 4, true);
      // punho, pano e a tampa do pote
      b.limb(4 + x, -12 + y, 6 + x, -19 + y, 3.2, 3.4, skin);
      b.poly([[0 + x, -18 + y], [11 + x, -19 + y], [12 + x, -25 + y], [0 + x, -25 + y]], "#d9cfb4"); b.box(0 + x, -22 + y, 12, 2, "#9a3b32"); b.box(12 + x, -22 + y, 4 + (f % 2), 2, "#e6ddc4"); b.box(15 + x, -21 + y, 3, 4, "#e6ddc4");
      b.box(1 + x, -28 + y, 10, 3, glass); b.box(1 + x, -28 + y, 10, 1, "#eafff6"); b.box(3 + x, -30 + y, 6, 2, "#8a6238");
      b.ball(-1 + x, -11 + y, 8, 4.5, skin); eye(b, -2 + x, -13 + y, 3, e);
      if (pose === "hit" || pose === "wind") { const out = pose === "hit" ? -19 : -8, h = pose === "hit" ? -9 : -20; bend(b, [-6, -10 + y], [-11, pose === "hit" ? -14 : -17], [out, h], 1.9, skin, true); b.box(out - 2, h - 1, 3, 3, tip); finger(3, -3, -6, false); }
      else { finger(2, -7, -14, false); finger(3, -4, -7, false); }
      finger(4, 3, 8, false);
    },
  },
  // ---------- livro com asas / pilha de livros com carimbo ----------
  pastdue: {
    tall: 30, wide: 11, muzzle: [-9, -22], zoom: { 2: 1.1 }, shot: "#6ff0ff", bits: "#efe6cc",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      if (tier === 1) {
        const y = Math.round(s * 2) - 10, up = [-8, -4, 2, 6, 2, -4][f % 6], push = pose === "hit" ? -3 : pose === "wind" ? 2 : 0;
        for (const [dx, col] of [[5, "#a89c7c"], [2, "#cdbf9a"], [-1, "#efe6cc"]] as const) b.poly([[2 + dx, -9 + y], [8 + dx, -17 + y + up], [16 + dx, -22 + y + up * 1.5], [17 + dx, -14 + y + up], [9 + dx, -6 + y]], col);
        b.poly([[-8, -8 + y], [2, -4 + y], [14, -8 + y], [13, -4 + y], [2, 0 + y], [-9, -4 + y]], "#2f7d5c"); b.poly([[-7, -10 + y], [2, -7 + y], [13, -10 + y], [12, -7 + y], [2, -3 + y], [-8, -7 + y]], "#efe6cc"); for (let i = 0; i < 3; i++) b.box(-5 + i * 6, -8 + y + (i === 1 ? 2 : 0), 3, 1, "#8d8268");
        b.limb(13, -5 + y, 18, -9 + y + Math.round(c * 2), 0.8, 0.6, "#c8392f");
        // lombada que faz de cabeça
        b.limb(-5, -8 + y, -8 + push, -14 + y, 1.5, 1.5, "#1f5a48"); b.poly([[-12 + push, -16 + y], [-9 + push, -26 + y], [-5 + push, -26 + y], [-3 + push, -15 + y], [-7 + push, -9 + y]], "#2f8f74"); b.box(-9 + push, -24 + y, 3, 1, "#d8b25a"); b.box(-10 + push, -13 + y, 5, 1, "#d8b25a"); b.ball(-8 + push, -18 + y, 2.5, 3, "!#12303a"); b.ball(-8 + push, -18 + y, 1.6, 2, `!${e}`); b.box(-9 + push, -19 + y, 1, 1, "#ffffff"); b.limb(-6 + push, -26 + y, -3 + push, -29 + y, 0.6, 0.5, "#d8b25a");
        return;
      }
      const y = Math.round(s), green = "#4fcf74", push = pose === "hit" ? -2 : pose === "wind" ? 2 : 0;
      // pernas de gosma saindo do livro aberto
      b.limb(3, -7, 5 + walk * 3, -1, 1.8, 1.3, mix(green, "#12101a", 0.35)); b.limb(-3, -7, -4 - walk * 3, -1, 1.8, 1.3, green);
      const pile: [number, number, string][] = [[-9, 19, "#7d3a34"], [-7, 15, "#d8c48a"], [-9, 17, "#2f6d5a"], [-6, 14, "#b0563a"]];
      pile.forEach(([x, w, col], i) => { const yy = -11 - i * 4 + y, dx = push * (i / 3) + (i % 2 ? 1 : 0); b.box(x + dx, yy, w, 4, col); b.box(x + dx, yy, w, 1, mix(col, "#fff3cf", 0.35)); b.box(x + dx + w - 3, yy + 1, 3, 2, "#efe6cc"); b.box(x + dx, yy + 3, w, 1, mix(col, "#170d2b", 0.5)); });
      bend(b, [6, -19 + y], [12, -16 + y], [13, -9 + y], 1.5, mix(green, "#12101a", 0.3));
      // abajur de lava com o olho dentro
      b.box(-3 + push, -26 + y, 7, 3, "#a8763a"); b.box(-2 + push, -28 + y, 5, 2, "#d8a85a"); b.poly([[-4 + push, -28 + y], [-5 + push, -36 + y], [-3 + push, -42 + y], [4 + push, -42 + y], [6 + push, -36 + y], [5 + push, -28 + y]], "#2fb865"); b.box(-3 + push, -44 + y, 7, 2, "#a8763a"); eye(b, -0.5 + push, -35 + y + Math.round(c), 3, e); b.box(4 + push, -40 + y, 1, 7, "#c8ffd8");
      const hand: Pt = pose === "hit" ? [-15, -14] : pose === "wind" || pose === "cast" ? [-7, -34] : [-13, -14 + y], tip: Pt = pose === "hit" ? [-25, -6] : pose === "wind" || pose === "cast" ? [-2, -48] : [-17, -27 + y];
      bend(b, [-7 + push, -19 + y], [-13, -20 + y], hand, 1.6, green, true); b.limb(hand[0] + (hand[0] - tip[0]) * 0.4, hand[1] + (hand[1] - tip[1]) * 0.4, tip[0], tip[1], 1, 1, "#8a5a2e"); b.box(tip[0] - 4, tip[1] - 2, 9, 5, "#2f9f5c"); b.box(tip[0] - 4, tip[1] + (pose === "hit" ? 2 : -2), 9, 1, "#c8ffd8");
    },
  },
  // ---------- marionete e a mão que a guia ----------
  stagehand: {
    tall: 50, wide: 11, muzzle: [-3, -34], floats: true, zoom: { 1: 0.85, 3: 1.15 }, shot: "#6ff0ff", bits: "#e8e2da",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const diva = tier === 3, dress = tier === 1 ? "#2f9a6a" : diva ? "#a81f30" : "#c04a32", trim = tier === 1 ? "#9ff0c0" : diva ? "#e8c060" : "#ffb08a", rim = mix(e, "#1a1720", 0.45), glove = "#1d1a26", porcelain = "#ece6de";
      const y = Math.round(s), tug = pose === "wind" ? -3 : pose === "hit" ? 2 : 0, hy = -44 + y + tug;
      // mão preta, com contorno da cor do tier e olho na palma
      const tips: Pt[] = [[-13, hy + 7], [-8, hy - 6 + Math.round(c)], [0, hy - 9], [8, hy - 6 - Math.round(c)], [14, hy + 4]];
      for (const [i, t] of tips.entries()) { b.limb(i * 2 - 3, hy + 3, t[0], t[1], 2.8, 2, `!${rim}`); }
      b.ball(1, hy + 4, 8, 7, `!${rim}`); for (const [i, t] of tips.entries()) b.limb(i * 2 - 3, hy + 3, t[0], t[1], 2, 1.3, glove);
      b.ball(1, hy + 4, 7, 6, glove); eye(b, 1, hy + 3, pose === "cast" ? 4 : 3, e);
      // bailarina, pendurada
      const x = pose === "hit" ? -5 : pose === "wind" ? 3 : Math.round(c), dy = y - (pose === "hit" ? 1 : 0), sway = walk * 3;
      const lh: Pt = pose === "hit" ? [x - 13, -20] : pose === "wind" ? [x - 6, -31] : [x - 10, -17 + dy + Math.round(s)], rh: Pt = pose === "cast" ? [x + 9, -30] : [x + 10, -22 + dy - Math.round(s)];
      for (const [t, to] of [[tips[0], lh], [tips[4], rh], [tips[2], [x, -28 + dy]]] as [Pt, Pt][]) b.limb(t[0], t[1], to[0], to[1], 0.3, 0.3, "!#cfc6b2");
      if (!diva) { b.limb(x + 2, -9 + dy, x + 3 + sway, -1, 1.2, 0.8, mix(porcelain, "#170d2b", 0.3)); b.limb(x - 2, -9 + dy, x - 3 - sway, -1, 1.2, 0.8, porcelain); b.box(x - 5 - sway, -2, 3, 2, dress); b.box(x + 2 + sway, -2, 3, 2, dress); b.poly([[x - 9, -9 + dy], [x - 4, -14 + dy], [x + 4, -14 + dy], [x + 9, -9 + dy], [x + 5, -7 + dy], [x, -8 + dy], [x - 5, -7 + dy]], dress); b.box(x - 9, -9 + dy, 18, 1, trim); }
      else { b.poly([[x - 4, -15 + dy], [x + 4, -15 + dy], [x + 12, -1], [x - 12, -1]], dress); for (let i = 0; i < 4; i++) b.box(x - 10 + i * 6, -3 - (i % 2), 4, 2, trim); b.poly([[x - 1, -14 + dy], [x + 2, -14 + dy], [x + 4, -2], [x - 4, -2]], mix(dress, "#fff3cf", 0.3)); }
      b.poly([[x - 4, -20 + dy], [x + 4, -20 + dy], [x + 3, -14 + dy], [x - 3, -14 + dy]], dress); b.box(x - 3, -21 + dy, 7, 2, porcelain);
      bend(b, [x + 3, -20 + dy], [x + 8, -20 + dy], rh, 1, mix(porcelain, "#170d2b", 0.25)); bend(b, [x - 3, -20 + dy], [x - 7, -21 + dy], lh, 1.1, porcelain); b.box(x - 8, -22 + dy, 2, 2, "#a8683a");
      if (diva) { b.ball(x - 4, -20 + dy, 3, 2.5, dress); b.ball(x + 4, -20 + dy, 3, 2.5, dress); }
      const hair = diva ? "#e6dcc8" : "#1a1620"; b.ball(x + 1, -27 + dy - (diva ? 3 : 0), diva ? 6 : 5, diva ? 8 : 5, hair); b.ball(x - 1, -26 + dy, 3.5, 4, porcelain); b.box(x - 3, -27 + dy, 1, diva ? 1 : 2, diva ? "#1a1620" : e); b.box(x, -27 + dy, 1, diva || tier === 1 ? 1 : 2, diva || tier === 1 ? "#1a1620" : e); b.box(x - 2, -24 + dy, 2, 1, "#c0303c"); b.box(x + 2, -32 + dy - (diva ? 4 : 0), 3, 3, "#e23b46");
      void f;
    },
  },
  // ---------- lanterna de papel ----------
  lantern: {
    tall: 44, wide: 11, muzzle: [-9, -27], floats: true, zoom: { 3: 1.3 }, shot: "#ffb347", bits: "#ff9a3c",
    draw: (b, { tier, pose, f, s, c }) => {
      const big = tier === 3, body = big ? "#d4302a" : "#d07a2a", y = Math.round(s * 2) - 8, squash = pose === "wind" ? -1.5 : pose === "hit" ? 2 : c, rx = 10 + squash, ry = (big ? 11 : 9) - squash * 0.6, hot = pose === "cast" && f % 2;
      // tiras de papel, como água-viva
      for (let i = 0; i < 5; i++) { const x = -6 + i * 3, w = Math.round(Math.sin((f / 6 + i * 0.2) * Math.PI * 2) * 2); b.limb(x, -12 + y, x + w, -3 + y, 1.2, 1, i % 2 ? "#ffcf4a" : "#f0a02e"); b.limb(x + w, -3 + y, x - w, 3 + y, 1, 0.6, i % 2 ? "#ffe08a" : "#ffb84a"); }
      b.box(-5, -14 + y, 11, 3, "#6b4426"); b.box(-5, -14 + y, 11, 1, "#b0824a");
      b.ball(0, -23 + y, rx, ry, body); for (const k of [-0.55, 0, 0.55]) for (let j = -ry + 1; j < ry; j++) { const w = Math.sqrt(1 - (j / ry) ** 2) * rx * k; b.box(Math.round(w), Math.round(-23 + j + y), 1, 1, mix(body, "#3a0c10", 0.4)); }
      b.ball(-2, -21 + y, 5, 4.5, `!${mix(body, "#ffd86b", hot ? 0.75 : 0.45)}`);
      if (big) { b.poly([[-12, -34 + y], [-8, -38 + y], [9, -38 + y], [13, -34 + y], [9, -33 + y], [-8, -33 + y]], "#4a2622"); b.box(-9, -38 + y, 18, 1, "#d8a85a"); for (const x of [-11, 12]) { b.box(x, -33 + y, 1, 6, "#e8c060"); b.box(x - 1, -27 + y + (f % 2), 3, 4, "#e23b46"); } }
      else b.box(-4, -34 + y, 9, 3, "#6b4426");
      b.limb(-3, -36 + y, 0, -41 + y, 0.7, 0.7, "#a8763a"); b.limb(0, -41 + y, 4, -36 + y, 0.7, 0.7, "#a8763a");
      // o olho é um símbolo aceso que flutua na frente
      const x = -7, yy = -22 + y; b.map(x - 5, yy - 3, ["o...yyy...o", ".oyy...yyo.", ".yy.yyy.yy.", "oy..yoy..yo", ".yy.yyy.yy.", ".oyy...yyo.", "o...yyy...o"], { y: "#fff0a0", o: "#ffc23a" });
    },
  },
  // ---------- cogumelo de chapéu ----------
  shroom: {
    tall: 40, wide: 12, muzzle: [-6, -25], zoom: { 3: 1.25 }, shot: "#c8f04f", bits: "#8fd04a",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const big = tier === 3, stem = big ? "#5a6a58" : "#3f9a5c", hat = big ? "#6e2f42" : "#8cc83a", y = Math.round(s), lean = pose === "hit" ? -3 : pose === "wind" ? 3 : 0, puff = pose === "cast" ? f % 2 : 0;
      b.limb(3, -10, 5 + walk * 3, -1, 1.7, 1.6, mix(stem, "#12101a", 0.4)); b.limb(-2, -10, -4 - walk * 3, -1, 1.7, 1.6, stem);
      bend(b, [4 + lean, -18 + y], [10, -13 + y], [9 - walk * 2, -5], 1.3, mix(stem, "#12101a", 0.35));
      b.poly([[-3 + lean, -24 + y], [4 + lean, -24 + y], [6, -9], [-5, -9]], stem); b.box(-2 + lean, -20 + y, 1, 8, mix(stem, "#dfffb0", 0.5)); b.poly([[-7 + lean, -19 + y], [-3 + lean, -22 + y], [-3 + lean, -17 + y]], mix(stem, "#dfffb0", 0.3)); b.poly([[7 + lean, -20 + y], [3 + lean, -22 + y], [3 + lean, -17 + y]], stem);
      eye(b, -1 + lean, -25 + y, 3, e);
      if (big) {
        // aba larga que escorre
        b.poly([[-17 + lean, -26 + y], [-12 + lean, -33 + y - puff], [-2 + lean, -36 + y - puff], [9 + lean, -34 + y - puff], [18 + lean, -26 + y], [10 + lean, -28 + y], [0 + lean, -29 + y], [-9 + lean, -28 + y]], hat); b.poly([[-4 + lean, -35 + y], [-1 + lean, -44 + y], [4 + lean, -41 + y], [6 + lean, -34 + y]], mix(hat, "#e04a7a", 0.3));
        for (let i = 0; i < 8; i++) { const x = -16 + i * 4.5 + lean, h = 3 + ((i * 5 + f) % 5); b.box(x, -27 + y, 2, h, mix(hat, "#12101a", 0.3)); b.box(x, -27 + y + h, 2, 1, "#a84a60"); }
      } else {
        b.poly([[-12 + lean, -27 + y], [-5 + lean, -31 + y - puff], [6 + lean, -32 + y - puff], [13 + lean, -29 + y], [6 + lean, -27 + y], [-4 + lean, -26 + y]], hat); b.poly([[-5 + lean, -30 + y], [-1 + lean, -39 + y - puff], [5 + lean, -44 + y - puff + Math.round(c)], [5 + lean, -37 + y], [7 + lean, -31 + y]], hat); b.box(-6 + lean, -31 + y, 12, 1, "#4f8a2a"); b.box(0 + lean, -35 + y, 2, 2, "#e6ff9a"); b.box(3 + lean, -39 + y, 1, 2, "#e6ff9a"); b.box(-8 + lean, -29 + y, 2, 1, "#e6ff9a");
      }
      const hand: Pt = pose === "hit" ? [-18, -17] : pose === "wind" ? [-6, -34] : pose === "cast" ? [-13, -28 - puff] : [-11 + walk * 2, -7 + y];
      bend(b, [-4 + lean, -18 + y], [-11, pose === "idle" || pose === "walk" ? -13 : -21], hand, 1.5, stem, true); claw(b, hand[0], hand[1], mix(stem, "#dfffb0", 0.5));
    },
  },
  // ---------- barril com porrete ----------
  barrel: {
    tall: 36, wide: 12, muzzle: [-6, -20], zoom: { 3: 1.35 }, shot: "#6ff0ff", bits: "#6a7f9a",
    draw: (b, { tier, pose, f, s, eye: e, walk }) => {
      const wood = tier === 3, body = wood ? "#a04a36" : "#3f5c86", hoop = wood ? "#4a4a44" : "#2c4163", shade = "#1f2a30", y = pose === "cast" ? -(f % 2) : Math.round(s), x = pose === "hit" ? -3 : pose === "wind" ? 3 : pose === "cast" ? (f % 2 ? 1 : -1) : 0;
      b.limb(4, -8, 5 + walk * 3, -1, 2.2, 1.8, mix(shade, "#0c0a14", 0.4)); b.limb(-3, -8, -4 - walk * 3, -1, 2.2, 1.8, shade); b.box(-8 - walk * 3, -2, 6, 2, shade);
      bend(b, [8 + x, -18 + y], [14, -14 + y], [12, -6 + y], 2, mix(shade, "#0c0a14", 0.3));
      const w = wood ? 11 : 10; b.poly([[-w + 1 + x, -34 + y], [w - 1 + x, -34 + y], [w + (wood ? 1 : 0) + x, -20 + y], [w - 1 + x, -7 + y], [-w + 1 + x, -7 + y], [-w - (wood ? 1 : 0) + x, -20 + y]], body);
      if (wood) for (let i = 0; i < 4; i++) b.box(-6 + i * 4 + x, -33 + y, 1, 26, mix(body, "#170d2b", 0.45));
      for (const h of wood ? [-32, -26, -12] : [-34, -25, -15]) { b.box(-w + x, h + y, w * 2, 2, hoop); b.box(-w + x, h + y, w * 2, 1, mix(hoop, "#ffffff", 0.3)); }
      b.box(-6 + x, -35 + y, 13, 1, mix(body, "#fff3cf", 0.4)); if (!wood) { b.box(-3 + x, -30 + y, 2, 2, "#1a2438"); b.box(5 + x, -21 + y, 2, 2, "#1a2438"); }
      // rasgo em forma de boca com o olho dentro
      const open = pose === "cast" ? 1 : 0; b.poly([[-7 + x, -24 + y - open], [-4 + x, -26 + y - open], [-2 + x, -23 + y], [1 + x, -27 + y - open], [4 + x, -23 + y], [7 + x, -24 + y], [6 + x, -17 + y], [3 + x, -15 + y + open], [0 + x, -17 + y], [-3 + x, -14 + y + open], [-7 + x, -17 + y]], "#0b0a11", true); eye(b, -1 + x, -20 + y, 3, e);
      if (pose === "cast") for (let i = 0; i < 3; i++) b.box(-5 + i * 5 + x, -37 + y - ((f + i) % 3) * 2, 2, 2, i % 2 ? "#ffd23f" : "#ff7a3c");
      const hand: Pt = pose === "hit" ? [-15, -13] : pose === "wind" ? [-6, -32] : [-14, -11 + y], tip: Pt = pose === "hit" ? [-27, -5] : pose === "wind" ? [6, -45] : [-21, -25 + y];
      bend(b, [-10 + x, -12 + y], [-15, -13 + y], hand, 2, shade, true); b.limb(hand[0], hand[1], tip[0], tip[1], 1.3, 1.6, wood ? "#8a6a42" : "#8a939c", true);
      if (wood) for (const k of [0.65, 0.85]) b.box(hand[0] + (tip[0] - hand[0]) * k - 2, hand[1] + (tip[1] - hand[1]) * k - 2, 4, 1, "#dfe4ee"); else b.limb(tip[0], tip[1], tip[0] - 3, tip[1] + 3, 1.5, 1.5, "#8a939c", true);
      b.ball(hand[0], hand[1], 2, 2, shade);
    },
  },
  // ---------- planta de vaso ----------
  crabbage: {
    tall: 30, wide: 13, muzzle: [-9, -22], zoom: { 3: 1.3 }, shot: "#9aff5a", bits: "#7ab040",
    draw: (b, { tier, pose, f, s, c, eye: e, walk }) => {
      const pot = "#a8744a", root = "#5a4030", leaf = "#5f9a3e", y = Math.round(s);
      const roots = (n: number) => { for (let i = 0; i < n; i++) { const d = -10 + (i * 20) / (n - 1), k = Math.round(Math.sin((f / 6 + i * 0.3) * Math.PI * 2) * (walk ? 2 : 1)); bend(b, [d * 0.4, -6], [d * 0.9, -6 - Math.max(0, k)], [d + k, -1], 1.5, i % 2 ? root : mix(root, "#12101a", 0.35)); } };
      if (tier === 1) {
        // repolho com olho no miolo e a boca aberta no vaso
        roots(4); const x = pose === "hit" ? -3 : pose === "wind" ? 2 : 0, bite = pose === "hit" ? 2 : 0;
        bend(b, [7 + x, -13], [13, -15 + y], [15, -6], 1.4, root);
        b.poly([[-9 + x, -18 + y], [9 + x, -18 + y], [7 + x, -5], [-6 + x, -5]], pot); b.box(-10 + x, -20 + y, 20, 3, mix(pot, "#fff3cf", 0.2)); b.box(-10 + x, -18 + y, 20, 1, mix(pot, "#170d2b", 0.5));
        b.poly([[-6 + x - bite, -17 + y], [1 + x, -17 + y], [-1 + x, -5], [-4 + x, -5]], "#160d12", true); for (let i = 0; i < 4; i++) { b.box(-6 + x - bite + Math.floor(i / 2), -16 + i * 3 + y, 2, 1, "#efe6cc"); b.box(x - Math.floor(i / 2), -15 + i * 3 + y, 2, 1, "#efe6cc"); }
        for (const [lx, ly, r] of [[-12, -21, 5], [12, -21, 5], [-6, -24, 5], [7, -24, 5], [0, -20, 6]]) b.ball(lx + x + (lx < 0 ? -1 : 1) * Math.round(c * 0.6), ly + y, r, 3, lx % 2 ? leaf : mix(leaf, "#c8f07a", 0.25));
        eye(b, -1 + x, -26 + y, 4, e);
        const hand: Pt = pose === "hit" ? [-20, -12] : pose === "wind" ? [-14, -26] : [-15, -5]; bend(b, [-7 + x, -13], [-14, -16 + y], hand, 1.5, root, true); claw(b, hand[0], hand[1], "#8a6a4a");
        return;
      }
      // II e III: haste, folhas e uma cabeça que é só boca, com o olho lá dentro
      roots(5); b.poly([[-8, -13], [9, -13], [7, -4], [-6, -4]], pot); b.box(-9, -15, 19, 3, mix(pot, "#fff3cf", 0.2));
      const spike = pose === "cast" ? 4 + (f % 2) * 2 : 0; for (const [lx, d] of [[-7, -1], [8, 1], [-3, -1], [4, 1]] as const) { const out = Math.abs(lx) > 5 ? 13 + spike : 7; b.poly([[lx, -14], [lx + d * out * 0.5, -21 + Math.round(c) - spike], [lx + d * out, -13 - spike], [lx + d * out * 0.5, -15]], Math.abs(lx) > 5 ? leaf : mix(leaf, "#c8a83a", 0.35)); }
      const x = pose === "hit" ? -13 : pose === "wind" ? 4 : Math.round(c), hy = pose === "hit" ? -20 : pose === "wind" ? -36 : -31 + y; bend(b, [1, -14], [5, -22], [x + 3, hy + 4], 2, "#4f8036");
      b.poly([[x + 4, hy - 9], [x + 12, hy - 14], [x + 11, hy - 3], [x + 7, hy + 3]], mix(leaf, "#12101a", 0.2));
      const gape = pose === "hit" ? 0 : pose === "wind" ? 4 : 2; b.ball(x, hy + 3 + gape * 0.4, 9, 4, mix("#7a9a3a", "#170d2b", 0.15)); b.ball(x - 1, hy, 8, 3 + gape * 0.5, "!#1a0c10"); if (pose !== "hit") eye(b, x - 3, hy, 2.4, e); b.poly([[x - 11, hy - 2 - gape * 0.5], [x - 6, hy - 9 - gape], [x + 3, hy - 10 - gape], [x + 9, hy - 4], [x + 8, hy], [x - 2, hy - 3 - gape * 0.4]], "#9ab04a"); for (let i = 0; i < 4; i++) { b.box(x - 9 + i * 4, hy - 2 - gape * 0.4, 1, 3, "#efe6cc"); b.box(x - 7 + i * 4, hy + 1 + gape * 0.3, 1, 2, "#efe6cc"); }
      if (pose !== "hit") b.limb(x - 7, hy + 3, x - 8 + Math.round(s), hy + 14, 1.1, 0.8, "#c0563a");
    },
  },
  // ---------- raros ----------
  zombie: {
    tall: 40, wide: 9, muzzle: [-10, -26], zoom: { 2: 1.35 }, shot: "#8fe07a", bits: "#6f9a6a",
    draw: (b, { pose, s, c, walk }) => {
      const skin = "#86a878", suit = "#4a4458", y = Math.round(s * 0.6), lean = pose === "hit" ? -4 : pose === "wind" ? 2 : -1;
      b.limb(3, -15, 5 + walk * 2, -1, 2.2, 1.6, "#2c2838"); b.limb(-1, -15, -3 - walk * 4, -1, 2.2, 1.7, "#3a3448"); b.box(-7 - walk * 4, -2, 6, 2, "#6b4a30"); b.box(2 + walk * 2, -2, 5, 2, skin);
      bend(b, [4 + lean, -29 + y], [-3, -26 + y], pose === "wind" ? [-7, -34] : [-13 + lean, -25 + y + Math.round(c)], 1.7, mix(skin, "#12101a", 0.35));
      b.poly([[-5 + lean, -31 + y], [6 + lean, -32 + y], [6, -13], [5, -15], [2, -12], [-1, -15], [-4, -12]], suit); b.poly([[-4 + lean, -30 + y], [0 + lean, -31 + y], [-1, -18], [-3, -18]], "#cfc6b2"); b.box(-3 + lean, -29 + y, 1, 8, "#8f2f35"); b.box(1 + lean, -22 + y, 3, 3, "#8fae80"); b.box(1 + lean, -21 + y, 3, 1, "#c23a3a");
      // cabeça caída de lado, olho saltado e dente à mostra
      const hx = -2 + lean * 1.4, hy = -37 + y; b.ball(hx, hy, 5, 5.5, skin); b.box(hx - 2, hy - 6, 7, 2, "#3a3028"); b.box(hx + 2, hy - 5, 3, 4, "#3a3028"); b.box(hx - 4, hy - 1, 3, 3, "#14101a"); b.box(hx - 3, hy, 1, 1, "#ffe14a"); b.ball(hx + 1, hy, 1.6, 1.6, "!#f4f0e0"); b.box(hx, hy, 1, 1, "#14101a"); b.box(hx - 4, hy + 3, 5, 2, "#3a1218"); b.box(hx - 3, hy + 3, 1, 1, "#efe6cc"); b.box(hx - 1, hy + 4, 1, 1, "#efe6cc");
      const hand: Pt = pose === "hit" ? [-20, -23] : pose === "wind" ? [-9, -38] : [-15 + lean, -28 + y - Math.round(c)]; bend(b, [-3 + lean, -28 + y], [-9 + lean, -28 + y], hand, 1.9, skin, true); claw(b, hand[0], hand[1], "#d8e0b8"); b.box(-6 + lean, -30 + y, 4, 4, suit);
    },
  },
  werewolf: {
    tall: 46, wide: 14, muzzle: [-14, -30], zoom: { 2: 1.25 }, shot: "#ff6a5c", bits: "#6a5a52",
    draw: (b, { pose, f, s, c, walk }) => {
      const fur = "#5e4a42", light = "#8a6e5e", dark = "#382b2c", run = pose === "walk", y = run ? Math.round(Math.abs(c) * -2) : Math.round(s), x = pose === "hit" ? -6 : pose === "wind" ? 4 : 0;
      b.limb(13, -18 + y, 20, -23 + y + Math.round(c * 3), 1.8, 1, fur);
      // pernas de lobo, dobradas para trás
      bend(b, [9, -18 + y], [12 + walk * 2, -9], [8 + walk * 6, -1], 2.8, dark); bend(b, [5, -17 + y], [8 - walk * 2, -8], [2 - walk * 6, -1], 3, fur); b.box(-2 - walk * 6, -2, 6, 2, fur); b.box(5 + walk * 6, -2, 5, 2, dark);
      const back: Pt = run ? [-6 + walk * 7, -3] : pose === "wind" ? [-2, -44] : [-7, -13 + y]; bend(b, [1 + x, -32 + y], [-3 + x, -22 + y], back, 2.2, dark);
      b.poly([[-7 + x, -38 + y], [4 + x, -40 + y], [13, -26 + y], [12, -15 + y], [3, -14 + y], [-5 + x, -25 + y]], fur); b.poly([[-6 + x, -33 + y], [-1 + x, -34 + y], [4, -17 + y], [1, -16 + y]], light); b.poly([[2, -20 + y], [12, -20 + y], [11, -12 + y], [8, -14 + y], [6, -11 + y], [3, -14 + y]], "#3f4a68");
      for (let i = 0; i < 5; i++) b.poly([[1 + i * 2.6 + x * 0.5, -39 + i * 3 + y], [5 + i * 2.6, -43 + i * 3 + y], [5 + i * 2.6, -37 + i * 3 + y]], dark);
      // cabeça
      const hx = -9 + x, hy = -40 + y, open = pose === "hit" || pose === "cast" ? 3 : pose === "wind" ? 2 : 0; b.poly([[hx + 1, hy - 4], [hx + 2, hy - 13], [hx + 6, hy - 5]], fur); b.poly([[hx + 5, hy - 4], [hx + 9, hy - 11], [hx + 9, hy - 2]], dark); b.ball(hx + 3, hy, 6, 5.5, fur); b.limb(hx - 1, hy + 1, hx - 9, hy + 1 - open * 0.4, 2.8, 1.8, light); b.limb(hx, hy + 5, hx - 7, hy + 4 + open, 1.6, 1.1, fur); b.box(hx - 11, hy - 1 - Math.round(open * 0.4), 3, 2, "#14101a"); for (let i = 0; i < 3; i++) b.box(hx - 8 + i * 3, hy + 3, 1, 2, "#fff6e0"); b.box(hx - 2, hy - 2, 3, 2, "#ff3a2e"); b.box(hx - 2, hy - 2, 1, 1, "#ffe0a0"); b.box(hx - 3, hy - 4, 5, 1, dark);
      const hand: Pt = run ? [-14 - walk * 7, -4 - Math.max(0, walk) * 3] : pose === "hit" ? [-26, -19] : pose === "wind" ? [-8, -50] : [-14, -14 + y], elbow: Pt = run ? [-13, -20 + y] : pose === "hit" ? [-19, -30] : pose === "wind" ? [-14, -42] : [-13, -23 + y]; bend(b, [-5 + x, -33 + y], elbow, hand, 2.6, fur, true); for (let i = 0; i < 3; i++) b.limb(hand[0], hand[1] - 1 + i * 2, hand[0] - 4, hand[1] + i * 2, 0.6, 0.4, "#fff6e0");
      void f;
    },
  },
  // ---------- chefões ----------
  // guardião do templo: corpo de lagarta, cúpula de vidro com o olho roxo, boca que pende e raízes claras no chão
  midboss: {
    tall: 86, wide: 32, muzzle: [-8, -74], shot: "#c77dff", bits: "#7a8f3a",
    draw: (b, { pose, f, s, c }) => {
      const skin = "#66753a", deep = "#3f4d30", pale = "#c2cc4a", y = pose === "wind" ? -3 : pose === "hit" ? 3 : Math.round(s), x = pose === "hit" ? -5 : pose === "wind" ? 4 : 0, wake = pose === "cast";
      // raízes
      for (const [i, d] of [-36, -24, 24, 37].entries()) { const w = Math.round(Math.sin((f / 6 + i * 0.23) * Math.PI * 2) * 2), near = Math.abs(d) < 30, tip: Pt = [d, -5 - Math.abs(w) - (near ? 6 : 0)]; bend(b, [d * 0.3, -6], [d * 0.72, near ? -1 : -3], tip, near ? 2.4 : 2.9, mix(pale, "#3a4a20", near ? 0.3 : 0.12)); b.limb(tip[0], tip[1], tip[0] + Math.sign(d) * 1, tip[1] - 5, 1.8, 0.8, pale); }
      // braço de trás
      bend(b, [18 + x, -47 + y], [28, -38 + y], [25, -26 + y], 3.4, mix(skin, "#12101a", 0.35)); claw(b, 25, -25 + y, "#d8dca0"); claw(b, 27, -23 + y, "#d8dca0", 1);
      // corpo em gomos
      b.ball(1, -9, 17, 9, deep); b.ball(1, -18 + y * 0.3, 15, 9, mix(skin, deep, 0.5)); b.ball(0 + x * 0.3, -28 + y * 0.6, 16, 10, skin); for (const yy of [-12, -21, -31]) b.limb(-12, yy, 13, yy + 1, 0.6, 0.6, `!${mix(deep, "#12101a", 0.35)}`);
      for (const [px, py] of [[-9, -14], [9, -24], [-5, -25]]) b.ball(px, py, 1.6, 1.4, pale);
      b.ball(x, -50 + y, 23, 17, skin); b.ball(-13 + x, -46 + y, 10, 11, mix(skin, "#a8b050", 0.25)); b.ball(13 + x, -47 + y, 10, 11, mix(skin, "#12101a", 0.12));
      for (const [px, py] of [[-20, -52], [18, -54], [-15, -58], [21, -44]]) { b.ball(px + x, py + y, 2, 1.8, mix(skin, "#dfe08a", 0.5)); }
      // cúpula e olho
      b.poly([[-19 + x, -58 + y], [-15 + x, -72 + y], [-9 + x, -76 + y], [11 + x, -76 + y], [17 + x, -71 + y], [19 + x, -58 + y], [0 + x, -52 + y]], deep); const r = 12; b.ball(0 + x, -73 + y, r + 1, r + 1, "!#1a1030"); b.ball(0 + x, -73 + y, r, r, `!${wake ? "#b07aff" : "#7e8fd0"}`); b.ball(1 + x, -71 + y, r - 2, r - 3, `!${wake ? "#7a34d8" : "#5a4aa0"}`); b.ball(-2 + x, -73 + y + Math.round(c * 0.6), 6 + (wake ? f % 2 : 0), 6 + (wake ? f % 2 : 0), "!#d05ae8"); b.ball(-3 + x, -73 + y, 3.6, 3.6, `!${wake ? "#ffffff" : "#ff9af0"}`); b.ball(-3 + x, -73 + y, 1.5, 1.8, "!#2a0c40"); b.ball(-6 + x, -81 + y, 3, 1.5, "!#eef4ff"); b.box(5 + x, -80 + y, 2, 2, "#cfd8ff");
      b.poly([[-17 + x, -64 + y], [-10 + x, -61 + y], [0 + x, -56 + y], [-2 + x, -52 + y], [-14 + x, -56 + y]], mix(skin, "#fff3cf", 0.12)); b.poly([[18 + x, -64 + y], [10 + x, -61 + y], [0 + x, -56 + y], [2 + x, -52 + y], [14 + x, -56 + y]], skin);
      // boca e língua
      const gape = pose === "hit" ? 5 : wake ? 3 : 0; b.ball(-3 + x, -44 + y, 7, 6 + gape, "!#1a0c14"); for (let i = 0; i < 4; i++) { b.box(-8 + i * 3 + x, -49 + y - gape * 0.6, 2, 3, "#e8e2c0"); b.box(-7 + i * 3 + x, -40 + y + gape * 0.6, 1, 2, "#e8e2c0"); } b.limb(-3 + x, -42 + y, -4 + x + Math.round(s * 2), -27 + y + gape, 2.2, 1.1, "#8a4668"); b.limb(-1 + x, -40 + y, 1 + x - Math.round(s), -31 + y, 1.4, 0.8, "#6a3450");
      // braço da frente
      const hand: Pt = pose === "hit" ? [-37, -22] : pose === "wind" ? [-30, -72] : [-29, -30 + y + Math.round(c)], elbow: Pt = pose === "hit" ? [-33, -40] : pose === "wind" ? [-34, -56] : [-31, -42 + y]; bend(b, [-19 + x, -48 + y], elbow, hand, 3.8, skin, true); for (let i = 0; i < 3; i++) b.limb(hand[0], hand[1], hand[0] - 5 + i * 3, hand[1] + 5 - Math.abs(i - 1), 1, 0.5, "#e8e8a8");
    },
  },
  // músico alto e magro: chapéu de aba larga, rosto na sombra, capa de penas e violão
  troubadour: {
    tall: 72, wide: 18, muzzle: [-16, -34], shot: "#ff8a5c", bits: "#2c2838",
    draw: (b, { pose, f, s, c, walk }) => {
      const coat = "#2a2434", feather = "#1c1926", red = "#8f2433", skin = "#b8a892", wood = "#c47a36", y = Math.round(s), x = pose === "hit" ? -3 : pose === "wind" ? 2 : 0, play = pose === "cast", strum = pose === "hit" ? 4 : pose === "wind" ? -5 : play ? [-4, 0, 4, 0][f % 4] : Math.round(c * 2);
      b.limb(5, -26, 7 + walk * 5, -2, 2.6, 1.8, "#1b1822"); b.limb(-1, -26, -4 - walk * 5, -2, 2.6, 1.9, "#26222e"); b.box(-10 - walk * 5, -3, 9, 3, "#5a3a26"); b.box(4 + walk * 5, -3, 7, 3, "#3b2a20");
      // capa de penas que balança
      for (let i = 0; i < 7; i++) { const w = Math.round(Math.sin((f / 6 + i * 0.12) * Math.PI * 2) * 2), px = -2 + i * 3; b.poly([[px - 2, -46 + y], [px + 3, -46 + y], [px + 5 + w + i, -14 + (i % 3) * 3], [px + 2 + w + i, -8 + (i % 3) * 3], [px + w, -14 + (i % 3) * 3]], i % 2 ? feather : "#34304a"); }
      b.poly([[-7 + x, -50 + y], [8 + x, -50 + y], [9, -24], [-6, -24]], coat); b.poly([[-5 + x, -49 + y], [0 + x, -49 + y], [0, -25], [-4, -25]], red); b.box(-4 + x, -50 + y, 4, 5, "#e8e0cc"); for (let i = 0; i < 4; i++) b.box(-3 + x * 0.5, -43 + i * 5 + y, 1, 1, "#e8c060");
      for (let i = 0; i < 6; i++) b.poly([[-10 + i * 4 + x, -50 + y], [-6 + i * 4 + x, -55 + y - (i % 2) * 2], [-4 + i * 4 + x, -47 + y]], i % 2 ? feather : "#34304a");
      // rosto
      b.limb(0 + x, -54 + y, 0 + x, -51 + y, 2, 2, skin); b.poly([[-6 + x, -65 + y], [5 + x, -65 + y], [5 + x, -57 + y], [0 + x, -53 + y], [-5 + x, -55 + y]], skin); b.box(-6 + x, -65 + y, 11, 5, "#1a1722"); b.box(-5 + x, -61 + y, 3, 1, "#ff4a3a"); b.box(0 + x, -61 + y, 2, 1, "#ff4a3a"); if (play || pose === "hit") { b.box(-5 + x, -57 + y, 5, 2, "#3a1218"); b.box(-4 + x, -57 + y, 3, 1, "#fff6e0"); } else b.box(-5 + x, -57 + y, 5, 1, "#4a2028"); b.box(3 + x, -58 + y, 2, 3, "#2a2028");
      b.poly([[-17 + x, -64 + y], [-9 + x, -68 + y], [9 + x, -68 + y], [16 + x, -66 + y], [10 + x, -64 + y], [-8 + x, -63 + y]], "#3a3048"); b.poly([[-7 + x, -67 + y], [-6 + x, -76 + y], [0 + x, -74 + y], [6 + x, -77 + y], [7 + x, -67 + y]], "#3a3048"); b.box(-7 + x, -69 + y, 14, 2, red); b.limb(7 + x, -68 + y, 13 + x, -78 + y, 1.4, 0.6, "#6a6484");
      // violão atravessado e as mãos
      const gy = -34 + y - (pose === "wind" ? 2 : 0); b.limb(-4, gy - 2, -24, gy - 15, 1.3, 1.1, "#6b4426", true); b.limb(-24, gy - 15, -28, gy - 18, 2, 1.8, "#3b2a20"); b.ball(8, gy + 7, 8, 7, wood, true); b.ball(0, gy + 1, 6, 5.5, wood, true); b.ball(3, gy + 4, 5, 4, wood); b.ball(4, gy + 4, 2.6, 2.4, "!#1c1410"); b.limb(10, gy + 8, -24, gy - 15, 0.3, 0.3, "!#f3e8c8");
      bend(b, [-6 + x, -47 + y], [-14, -40 + y], [-17, gy - 9], 2, coat, true); b.ball(-17, gy - 9, 1.8, 1.8, skin); bend(b, [8 + x, -47 + y], [14, -36 + y], [5, gy + 3 + strum], 2.1, coat, true); b.ball(5, gy + 3 + strum, 1.9, 1.9, skin);
    },
  },
};

/** Todos os desenhos juntos; montado na primeira vez, porque os outros arquivos usam os traços deste. */
let all: Record<FoeKind, Foe> | undefined;
const artMap = () => (all ??= { ...OLD_ART, ...KIN_ART, ...RARE_ART, ...BOSS_ART, ...PATRON_ART });
/** O desenho de cada um. Os Patronos mudam de forma na segunda vida. */
export const lookOf = (kind: string, reborn: boolean) => (reborn && `${kind}2` in PATRON_ART ? `${kind}2` : kind);
export const foeZoom = (kind: string, tier: Tier) => artMap()[kind as FoeKind]?.zoom?.[tier] ?? 1;
/** O capitão é o grandão da família, maior e com o estandarte dele nas costas. */
const CAPTAIN_ZOOM = 1.3;
/** Medidas já com o tamanho do tier; desconhecido (luta antiga) vira o ghoul. */
export function foeArt(kind: string, tier: Tier, captain = false) {
  const a = artMap()[kind as FoeKind] ?? OLD_ART.ghoul, z = (a.zoom?.[tier] ?? 1) * (captain ? CAPTAIN_ZOOM : 1), tall = kind === "pastdue" && tier === 2 ? 46 : kind === "crabbage" && tier > 1 ? 44 : (a.talls?.[tier] ?? a.tall);
  return { ...a, tall: Math.round(tall * z), wide: Math.round(a.wide * z), muzzle: [Math.round(a.muzzle[0] * z), Math.round(a.muzzle[1] * z)] as Pt };
}
export function drawFoe(b: Brush, kind: string, tier: Tier, pose: FoePose, f: number, captain = false) {
  const a = artMap()[kind as FoeKind] ?? OLD_ART.ghoul, turn = (f / 6) * Math.PI * 2, s = pose === "wind" || pose === "hit" ? 0 : Math.sin(turn), c = pose === "wind" || pose === "hit" ? 0 : Math.cos(turn);
  b.zoom = (a.zoom?.[tier] ?? 1) * (captain ? CAPTAIN_ZOOM : 1);
  if (captain) {
    // haste, pano vermelho rasgado e a caveira de latão
    const x = Math.min(13, a.wide * 0.8), top = -a.tall - 9, w = Math.round(s * 1.5), y = a.floats ? Math.round(s * 2) - 6 : 0;
    b.limb(x - 3, -12 + y, x + 3, top + y, 0.9, 0.8, "#6b4426", true); b.box(x, top - 2 + y, 6, 2, "#e8bd5c"); b.ball(x + 3, top - 3 + y, 1.8, 1.8, "#e8bd5c");
    b.poly([[x + 3, top + 1 + y], [x + 12, top + 2 + y + w], [x + 21, top + y - w], [x + 18, top + 7 + y - w], [x + 21, top + 14 + y - w], [x + 12, top + 15 + y + w], [x + 3, top + 14 + y]], "#a8202c"); b.ball(x + 10, top + 7 + y + w * 0.5, 3, 2.6, "!#ffe6a8"); b.box(x + 8, top + 7 + y, 1, 1, "#4a1018"); b.box(x + 11, top + 7 + y, 1, 1, "#4a1018"); b.box(x + 9, top + 10 + y, 3, 1, "#ffe6a8");
  }
  a.draw(b, { tier, pose, f, s, c, eye: TIER_EYE[tier], walk: pose === "walk" ? s : 0 });
}

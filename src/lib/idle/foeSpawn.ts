import { mix, type Brush, type Pt } from "./brush";
import { bend, eye, type Foe } from "./foeArt";

/** As crias do Adversário e o flautista dos ratos. Os passos têm apoio e balanço: o pé no chão vai para trás com a rua, o outro sobe e volta para a frente. */
const TAU = Math.PI * 2, INK = "#0e0b16";
const shadow = (c: string, k = 0.35) => mix(c, "#12101a", k);
const wave = (f: number, at: number, size: number) => Math.sin((f / 6 + at) * TAU) * size;
/** Onde está o pé neste quadro. `at` é o ponto do ciclo, de 0 a 1. */
const step = (on: boolean, f: number, at: number, reach: number, lift: number) => { if (!on) return { x: 0, up: 0 }; const a = (f / 6 + at) * TAU; return { x: Math.cos(a) * reach, up: Math.max(0, Math.sin(a)) * lift }; };
type Draw = Foe["draw"];
type Parts = Parameters<Draw>[1];

const HIDE = "#2f5266", PALE = "#7fa8a8", CUP = "#d9a08f", GUM = "#7a2440";

/** Tentáculo grosso que afina, com ventosas do lado de dentro. */
function arm(b: Brush, pts: Pt[], r: number, c: string, cups = true) {
  const n = pts.length - 1, w = (i: number) => r * (1 - (i / n) * 0.72);
  for (let i = 0; i < n; i++) b.limb(...pts[i], ...pts[i + 1], w(i) + 1, w(i + 1) + 1, `!${mix(c, INK, 0.72)}`);
  for (let i = 0; i < n; i++) b.limb(...pts[i], ...pts[i + 1], w(i), w(i + 1), c);
  if (cups) for (let i = 0; i < n; i++) if (w(i) > 1.4) b.box((pts[i][0] + pts[i + 1][0]) / 2 - 1, (pts[i][1] + pts[i + 1][1]) / 2 + w(i) * 0.3, 2, 2, CUP);
}

/** Polvinho: um olho só, manto caído para trás, e anda na ponta dos tentáculos. */
function crawler(b: Brush, { pose, f, s, eye: e }: Parts) {
  const on = pose === "walk", x = pose === "hit" ? -6 : pose === "wind" ? 4 : 0, y = Math.round(pose === "wind" ? 3 : on ? Math.abs(wave(f, 0.1, 1.5)) * -1 : s * 0.8) - 3;
  const leg = (from: number, foot: number, at: number, c: string) => {
    const q = step(on, f, at, 4, 5), side = Math.sign(foot - from) || 1, tx = foot + q.x + (pose === "hit" && foot < 0 ? -4 : 0), ty = -1 - q.up;
    arm(b, [[from + x, -12 + y], [(from + tx) / 2 + side * 3 + x * 0.4, -13 + y - q.up * 0.7], [tx, ty - 5], [tx + side * 0.5, ty], [tx + side * 4, ty - 1]], 3, c, false);
  };
  const far = shadow(HIDE, 0.4); leg(6, 20, 0.5, far); leg(1, 5, 0.15, far); leg(-4, -11, 0.8, far);
  // manto, com pintas
  b.poly([[-8 + x, -18 + y], [-5 + x, -27 + y], [4 + x, -32 + y], [13 + x, -31 + y + wave(f, 0.2, 1)], [16 + x, -25 + y + wave(f, 0.2, 1)], [11 + x, -17 + y], [7 + x, -11 + y], [-5 + x, -11 + y]], HIDE);
  b.ball(-1 + x, -16 + y, 9, 7, HIDE, true); b.poly([[-4 + x, -24 + y], [4 + x, -31 + y], [12 + x, -29 + y], [9 + x, -19 + y], [2 + x, -15 + y]], HIDE);
  for (const [px, py] of [[8, -26], [4, -22], [11, -22]]) b.box(px + x, py + y, 2, 2, PALE);
  eye(b, -4 + x, -18 + y, 5, e); b.box(-10 + x, -25 + y, 11, 2, shadow(HIDE, 0.5));
  const open = pose === "hit" || pose === "cast" ? 4 : 2; b.box(-9 + x, -12 + y, 6, open, GUM); b.box(-9 + x, -12 + y, 1, 2, "#f0ead8"); b.box(-5 + x, -12 + y, 1, 2, "#f0ead8");
  const near = mix(HIDE, PALE, 0.3); leg(-5, -18, 0, near); leg(0, -3, 0.65, near); leg(6, 12, 0.3, near);
}

/** Mergulhador que o Adversário tomou: escafandro de latão, um olho na vigia e tentáculos saindo pela gola. */
function diver(b: Brush, { pose, f, s, c, eye: e }: Parts) {
  const on = pose === "walk", x = pose === "hit" ? -3 : pose === "wind" ? 3 : 0, y = on ? -Math.round(Math.abs(wave(f, 0, 1.4))) : Math.round(s * 0.8), suit = "#77705c", brass = "#b98c4c", lead = "#4a4c5c";
  // mangueira de ar solta nas costas
  arm(b, [[8 + x, -36 + y], [15, -32 + y], [15 + wave(f, 0.1, 1), -20 + y], [19 + wave(f, 0.3, 1.5), -10]], 1.6, "#3a3440", false);
  const leg = (hip: number, at: number, col: string) => { const q = step(on, f, at, 6, 5), fx = hip + q.x + (pose === "hit" ? (hip < 0 ? -4 : 4) : 0); b.limb(hip, -17 + y, (hip + fx) / 2 - 2 - q.up * 0.5, -10 - q.up * 0.7, 3.4, 3, col, true); b.limb((hip + fx) / 2 - 2 - q.up * 0.5, -10 - q.up * 0.7, fx, -4 - q.up, 3, 2.7, col); b.box(fx - 6, -4 - q.up, 10, 4, lead); b.box(fx - 6, -4 - q.up, 10, 1, "#7c8092"); b.box(fx - 6, -1 - q.up, 10, 1, INK); };
  leg(3, 0.5, shadow(suit)); bend(b, [7 + x, -30 + y], [12, -24 + y], [9 - (on ? wave(f, 0.25, 3) : 0), -16 + y], 2.6, shadow(suit), true);
  leg(-3, 0, suit);
  // macacão de lona, cinto de chumbo e remendo
  b.poly([[-9 + x, -34 + y], [9 + x, -34 + y], [10, -24 + y], [8, -14 + y], [-7, -14 + y], [-9, -24 + y]], suit); b.box(-8, -18 + y, 17, 3, lead); for (let i = 0; i < 4; i++) b.box(-6 + i * 4, -19 + y, 3, 5, i % 2 ? "#5c6072" : "#6c7084"); b.box(3 + x * 0.5, -28 + y, 4, 4, "#8f8468"); b.poly([[-11 + x, -34 + y], [-7 + x, -38 + y], [8 + x, -38 + y], [11 + x, -34 + y], [7 + x, -31 + y], [-7 + x, -31 + y]], brass);
  // tentáculos pela gola, por cima do peito
  arm(b, [[-4 + x, -34 + y], [-8 + x, -29 + y], [-6 + x + wave(f, 0, 1), -24 + y], [-9 + x + wave(f, 0.2, 2), -21 + y]], 2, HIDE); arm(b, [[2 + x, -34 + y], [3 + x, -28 + y], [0 + x + wave(f, 0.4, 1.4), -24 + y]], 1.8, HIDE, false);
  // capacete e a vigia, cheia de água escura
  const hx = -1 + x, hy = -45 + y; b.ball(hx, hy, 9, 9, brass, true); b.box(hx - 1, hy - 11, 4, 3, "#8a6636"); b.ball(hx + 7, hy, 2, 3, "#8a6636"); b.ball(hx - 3, hy, 6.4, 6.6, `!${mix(brass, "#fff0c8", 0.25)}`); b.ball(hx - 3, hy, 5, 5.2, "!#10202c"); eye(b, hx - 4, hy, 2.6, e); b.box(hx - 6, hy - 4, 2, 1, "#a8d0d8"); for (const [dx, dy] of [[-9, 0], [-3, -7], [3, 0], [-3, 7]]) b.box(hx + dx, hy + dy, 1, 1, "#6e4e28");
  // lanterna de isca, na ponta de uma corrente
  const h: Pt = pose === "hit" ? [-19, -33 + y] : pose === "wind" ? [-7, -43 + y] : [-13, -31 + y], l: Pt = pose === "hit" ? [-27, -26 + y] : [h[0] - 2 + Math.round(c), h[1] + 9]; bend(b, [-7 + x, -31 + y], pose === "wind" ? [-13, -35 + y] : [-12, -25 + y], h, 2.7, suit, true); b.ball(...h, 2.2, 2.2, lead); b.limb(...h, l[0], l[1] - 3, 0.4, 0.4, "!#8a90a4"); b.box(l[0] - 3, l[1] - 3, 7, 2, brass); b.box(l[0] - 3, l[1] - 1, 7, 7, "#24566a"); b.box(l[0] - 2, l[1], 5, 5, "#6ac8dc"); b.box(l[0] - 1, l[1] + 1, 2, 3, "#e8ffff"); b.box(l[0] - 3, l[1] + 6, 7, 1, brass);
}

/** Âncora de navio presa na ponta do tentáculo. (x, y) é o anel, e `a` vira ela em volta dele: em 0 fica de pé, com as pontas para baixo. */
function anchor(b: Brush, x: number, y: number, a: number) {
  const iron = "#6d7488", rust = "#8d5c40", at = (px: number, py: number): Pt => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)];
  const bar = (p: Pt, q: Pt, r0: number, r1: number, c: string) => { const [x0, y0] = at(...p), [x1, y1] = at(...q); b.limb(x0, y0, x1, y1, r0, r1, c, true); };
  bar([-6, 5], [6, 5], 1.5, 1.5, rust); bar([0, 1], [0, 21], 1.8, 2.1, iron);
  for (const side of [-1, 1]) { bar([0, 21], [side * 7, 19], 2.1, 1.9, iron); bar([side * 7, 19], [side * 10, 12], 1.9, 1, side < 0 ? iron : rust); b.poly([at(side * 12, 15), at(side * 11, 8), at(side * 6, 13)], iron); }
  b.ball(...at(0, 0), 2.6, 2.6, iron, true); b.ball(...at(0, 0), 1, 1, `!${INK}`);
}

/** Polvo velho do porto: a cria pequena crescida, com um olho só, corda e arpão presos no manto, que arrasta uma âncora para bater. */
function kraken(b: Brush, { pose, f, s }: Parts) {
  const on = pose === "walk", x = pose === "hit" ? -5 : pose === "wind" ? 4 : pose === "cast" ? -3 : 0, y = Math.round(pose === "wind" ? 2 : on ? -Math.abs(wave(f, 0.1, 2)) : s) - 2, sway = on ? wave(f, 0.2, 2) : wave(f, 0.2, 0.8);
  const skin = "#2f5a68", far = shadow(skin, 0.45), near = mix(skin, PALE, 0.22);
  const leg = (from: number, foot: number, at: number, r: number, c: string, cups: boolean) => {
    const q = step(on, f, at, 5, 6), side = Math.sign(foot - from) || 1, tx = foot + q.x + (pose === "hit" && foot < 0 ? -4 : 0), ty = -2 - q.up;
    arm(b, [[from + x, -17 + y], [(from + tx) / 2 + side * 4 + x * 0.4, -17 + y - q.up * 0.6], [tx + side, ty - 7], [tx, ty], [tx + side * 5, ty], [tx + side * 7, ty - 3]], r, c, cups);
  };
  leg(10, 27, 0.5, 3.8, far, false); leg(3, 8, 0.15, 3.4, far, false); leg(-6, -14, 0.8, 3.4, far, false);
  // arpão quebrado, espetado por trás
  b.limb(16 + x, -47 + y, 27 + x + sway * 0.4, -60 + y, 0.9, 0.9, "#8d6b45", true);
  // manto pesado, caído para trás
  b.poly([[-13 + x, -31 + y], [-10 + x, -42 + y], [-1 + x, -51 + y], [10 + x, -55 + y + sway * 0.3], [20 + x, -53 + y + sway * 0.6], [25 + x, -45 + y + sway], [23 + x, -35 + y + sway * 0.6], [16 + x, -25 + y], [11 + x, -17 + y], [-9 + x, -17 + y]], skin);
  b.ball(-2 + x, -25 + y, 13.5, 10.5, skin, true); b.poly([[-9 + x, -36 + y], [0 + x, -47 + y], [12 + x, -51 + y], [20 + x, -47 + y + sway * 0.5], [17 + x, -34 + y], [9 + x, -24 + y], [-2 + x, -24 + y]], skin);
  for (const [px, py, r] of [[13, -46, 2], [18, -41, 1.5], [6, -48, 1.5], [16, -34, 1.5]]) b.ball(px + x, py + y, r, r, `!${mix(skin, PALE, 0.55)}`);
  // corda de atracar com um nó, e cracas nas costas
  const rope = "#94805a"; b.limb(5 + x, -51 + y, 18 + x, -28 + y, 1.1, 1.1, rope, true); b.ball(10 + x, -42 + y, 2.4, 2.2, rope, true); b.limb(10 + x, -41 + y, 8 + x, -35 + y + sway * 0.5, 0.9, 0.7, rope);
  for (const [px, py, r] of [[19, -50, 2], [22, -46, 1.6], [16, -53, 1.4]]) { b.ball(px + x, py + y + sway * 0.6, r, r, "#a59d8c", true); b.box(px + x, py + y + sway * 0.6, 1, 1, INK); }
  // o olho, de pupila em fenda e pálpebra pesada
  const ex = -6 + x, ey = -33 + y, lid = pose === "wind" ? 1 : pose === "hit" ? 6 : 3; b.ball(ex, ey, 8, 7.4, `!${shadow(skin, 0.7)}`); b.ball(ex, ey, 6.4, 5.8, "!#e8b84a"); b.ball(ex - 1, ey - 1, 4.4, 3.6, "!#ffe08c"); b.box(ex - 5, ey - 1, 7, 3, INK); b.box(ex - 3, ey - 3, 2, 2, "#fffbe8");
  b.poly([[ex - 9, ey - 5], [ex, ey - 10], [ex + 9, ey - 5], [ex + 9, ey - 6 + lid], [ex, ey - 7 + lid], [ex - 9, ey - 4 + lid]], mix(skin, PALE, 0.12)); b.limb(ex - 6, ey + 7, ex + 5, ey + 7, 1, 1, mix(skin, PALE, 0.2));
  // bico
  const open = pose === "hit" || pose === "cast" ? 4 : pose === "wind" ? 3 : 1; b.poly([[-13 + x, -18 + y], [-5 + x, -18 + y], [-10 + x, -13 + y]], "#d8c08a"); b.box(-12 + x, -14 + y, 6, open, GUM); b.poly([[-11 + x, -13 + y + open], [-5 + x, -14 + y + open], [-6 + x, -10 + y + open]], "#a88c58");
  leg(6, 17, 0.3, 4, near, true); leg(-3, -3, 0.65, 4, near, true);
  // tentáculo da âncora
  const drag = on ? wave(f, 0.05, 1.5) : 0;
  const [pts, turn]: [Pt[], number] = pose === "wind" ? [[[-9 + x, -20 + y], [-19, -27 + y], [-21, -41 + y], [-13, -53 + y]], 2.6]
    : pose === "cast" ? [[[-9 + x, -20 + y], [-17, -29 + y], [-25, -30], [-29, -22]], 0.35]
    : pose === "hit" ? [[[-9 + x, -20 + y], [-19, -17 + y], [-24, -24], [-25, -22]], -0.5]
    : [[[-9 + x, -20 + y], [-17 + drag, -17 + y], [-24 + drag, -23 + y], [-23 + drag, -25]], 0.12 + drag * 0.04];
  const hand = pts[pts.length - 1]; anchor(b, hand[0], hand[1], turn); arm(b, pts, 4.6, near); b.ball(hand[0], hand[1] + (pose === "wind" ? 1 : 3), 3, 2.2, near, true);
}

export const spawnArt: Foe = {
  tall: 32, talls: { 2: 56, 3: 50 }, wide: 14, muzzle: [-15, -24], zoom: { 1: 1, 2: 1, 3: 1.2 }, shot: "#6ac8dc", bits: "#2f5266",
  draw: (b, o) => (o.tier === 1 ? crawler : o.tier === 2 ? diver : kraken)(b, o),
};

/** Flautista do metrô: casaco de retalhos, chapéu de pluma e flauta. Quem luta são os ratos dele. */
export const piper = (rat: (b: Brush, x: number, y: number, c: string, e: string, f: number, big?: number) => void): Draw => (b, { pose, f, s, c, eye: e }) => {
  const on = pose === "walk", play = pose === "cast" || pose === "idle", x = pose === "hit" ? -4 : pose === "wind" ? 3 : 0, y = on ? -Math.round(Math.abs(wave(f, 0, 1.5))) : Math.round(s), coat = "#5c3a52", dark = shadow(coat), patch = "#a8784a", green = "#5e7050", skin = "#c8b8a4", hat = "#3c4a44";
  // o rato de trás corre junto
  const run = (at: number) => (on ? Math.abs(wave(f, at, 2.5)) : 0); rat(b, 17 + (on ? wave(f, 0.2, 1.5) : 0), -2 - run(0.3), "#6a5a58", e, f, 0.62);
  const leg = (hip: number, at: number, col: string) => { const q = step(on, f, at, 6, 4), fx = hip + q.x + (pose === "hit" ? (hip < 0 ? -4 : 3) : 0), kx = (hip + fx) / 2 - 2 - q.up * 0.6; b.limb(hip, -18 + y, kx, -10 - q.up * 0.6, 2, 1.7, col, true); b.limb(kx, -10 - q.up * 0.6, fx, -2 - q.up, 1.7, 1.4, col); b.poly([[fx + 2, -3 - q.up], [fx + 2, 0 - q.up], [fx - 7, 0 - q.up], [fx - 8, -3 - q.up], [fx - 4, -2 - q.up]], "#6a3f2a"); }; leg(3, 0.5, shadow(green)); leg(-2, 0, green);
  // casaco comprido, aberto embaixo, com retalhos
  const lag = on ? wave(f, 0.1, 2) : s; b.poly([[-7 + x, -36 + y], [6 + x, -36 + y], [8, -25 + y], [12 + lag, -9 + y], [8 + lag, -11 + y], [5 + lag, -7 + y], [2, -13 + y], [-3, -8 + y], [-8 - lag * 0.4, -11 + y], [-7 + x * 0.5, -24 + y]], coat); b.box(-7 + x * 0.5, -23 + y, 15, 2, "#33232f"); b.box(-2 + x * 0.5, -23 + y, 3, 2, "#d0a858"); b.box(3, -18 + y, 5, 4, patch); b.box(3, -18 + y, 5, 1, mix(patch, "#ffffff", 0.2)); b.box(-6 + x * 0.7, -32 + y, 4, 4, green); b.limb(1 + x, -35 + y, 0, -14 + y, 0.4, 0.4, `!${dark}`);
  b.poly([[-7 + x, -38 + y], [7 + x, -38 + y], [9 + x, -33 + y], [2 + x, -31 + y], [-8 + x, -33 + y]], "#8c3a3c");
  // rosto comprido na sombra da aba, chapéu pontudo e pluma
  const hx = -2 + x, hy = -43 + y; b.poly([[hx - 5, hy - 3], [hx + 5, hy - 3], [hx + 5, hy + 3], [hx, hy + 7], [hx - 4, hy + 5]], skin); b.limb(hx - 4, hy, hx - 7, hy + 2, 1.2, 0.8, skin); b.box(hx - 5, hy - 3, 10, 3, "#3a2c34"); b.box(hx - 4, hy - 1, 2, 2, e); b.box(hx + 1, hy - 1, 2, 2, e); b.poly([[hx + 3, hy - 1], [hx + 8, hy + 1], [hx + 7, hy + 8], [hx + 3, hy + 5]], "#8a5a3c");
  b.poly([[hx - 12, hy - 2], [hx - 5, hy - 6], [hx + 7, hy - 6], [hx + 11, hy - 3], [hx + 4, hy - 2]], hat); b.poly([[hx - 5, hy - 5], [hx - 3, hy - 12], [hx + 5, hy - 17], [hx + 13, hy - 15 + c], [hx + 8, hy - 11], [hx + 6, hy - 5]], hat); b.box(hx - 5, hy - 7, 11, 2, "#8c3a3c"); b.limb(hx + 3, hy - 7, hx + 9, hy - 14, 1, 0.8, "#e0d8c0"); b.limb(hx + 9, hy - 14, hx + 15 + wave(f, 0.1, 1), hy - 18, 1.4, 0.5, "#e0d8c0");
  // flauta: na boca enquanto toca, no alto para chamar, apontada para mandar
  const [m, t]: [Pt, Pt] = pose === "wind" ? [[-6, -46], [-14, -66]] : pose === "hit" ? [[-14, -36], [-34, -33]] : [[hx - 5, hy + 4], [hx - 20, hy + 11 + (play ? Math.round(c) : 0)]], mid = (k: number): Pt => [m[0] + (t[0] - m[0]) * k, m[1] + (t[1] - m[1]) * k];
  bend(b, [6 + x, -34 + y], [2, -28 + y], mid(0.38), 1.9, dark, true); b.limb(...m, ...t, 1.2, 1.6, "#c89a58", true); for (const k of [0.45, 0.6, 0.75, 0.9]) b.box(mid(k)[0], mid(k)[1] - 1, 1, 1, "#4a2e1c"); b.ball(...mid(0.38), 1.6, 1.6, skin); bend(b, [-6 + x, -34 + y], pose === "wind" ? [-14, -40 + y] : [-12, -27 + y], mid(0.68), 2, coat, true); b.ball(...mid(0.68), 1.8, 1.8, skin);
  if (pose === "cast") for (let i = 0; i < 3; i++) { const k = ((f + i * 2) % 6) / 6, px = t[0] - 3 - k * 9 + i * 3, py = t[1] - 4 - k * 16 - i * 3; b.box(px, py, 2, 2, "#ffd88a"); b.box(px + 1, py - 4, 1, 4, "#ffd88a"); b.box(px + 2, py - 4, 2, 1, "#ffd88a"); }
  rat(b, -13 + (on ? wave(f, 0, 1.5) : 0) + (pose === "hit" ? -8 : 0), -1 - run(0), "#8a7670", e, f, 0.7);
};

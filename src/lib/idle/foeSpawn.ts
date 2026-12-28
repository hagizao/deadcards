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

/** Brutamontes: corcunda de craca, boca no peito e dois braços que são tentáculos inteiros. */
function brute(b: Brush, { pose, f, s, eye: e }: Parts) {
  const on = pose === "walk", x = pose === "hit" ? -5 : pose === "wind" ? 4 : 0, y = on ? -Math.round(Math.abs(wave(f, 0, 2))) : Math.round(s), skin = "#29485c", low = shadow(skin, 0.4);
  const leg = (hip: number, at: number, col: string) => { const q = step(on, f, at, 6, 5), fx = hip + q.x, ky = -8 - q.up * 0.8; b.limb(hip, -16 + y, (hip + fx) / 2 - 2, ky, 5, 4.2, col, true); b.limb((hip + fx) / 2 - 2, ky, fx, -3 - q.up, 4.2, 3.6, col); b.ball(fx - 1, -2 - q.up, 5.5, 2.2, col); for (let i = 0; i < 3; i++) b.box(fx - 7 + i * 3, -2 - q.up, 2, 2, CUP); };
  const sway = on ? wave(f, 0.25, 5) : wave(f, 0, 1.4);
  // braço de trás
  arm(b, pose === "cast" || pose === "wind" ? [[11 + x, -36 + y], [20, -42 + y], [23, -52 + y], [17 + wave(f, 0.2, 2), -58 + y]] : [[11 + x, -36 + y], [19, -30 + y], [20 + sway * 0.6, -17 + y], [16 + sway, -7]], 4.4, low);
  leg(6, 0.5, low); leg(-5, 0, skin);
  // costas altas, cracas e barbatana
  b.poly([[4 + x, -46 + y], [12 + x, -55 + y], [13 + x, -46 + y], [19 + x, -47 + y], [16 + x, -37 + y], [19 + x, -33 + y], [12, -28 + y]], mix(skin, "#6a4a78", 0.4));
  b.ball(3 + x, -32 + y, 14, 14, skin, true); b.poly([[-13 + x, -36 + y], [-5 + x, -45 + y], [8 + x, -45 + y], [15 + x, -34 + y], [13, -19 + y], [7, -12 + y], [-7, -12 + y], [-13 + x * 0.6, -22 + y]], skin); for (const [px, py, r] of [[10, -40, 2.4], [14, -30, 1.8], [6, -43, 1.6]]) { b.ball(px + x, py + y, r, r, "#b8b0a0", true); b.box(px + x - 1, py + y - 1, 1, 1, INK); }
  // boca larga na barriga
  const o = pose === "hit" ? 7 : pose === "wind" || pose === "cast" ? 6 : 3; b.ball(-4 + x, -22 + y, 9.5, o + 1.5, `!${INK}`); b.ball(-4 + x, -22 + y, 8, o, `!${GUM}`); b.ball(-3 + x, -21 + y, 4, Math.max(1, o - 3), "!#b0506a");
  for (let i = 0; i < 5; i++) { const px = -11 + i * 3.3 + x, edge = Math.sqrt(Math.max(0, 1 - ((px + 5 - x) / 9) ** 2)) * o; b.poly([[px - 1, -23 + y - edge], [px + 2, -23 + y - edge], [px + 0.5, -19 + y - edge]], "#ece4cc", true); if (i % 2) b.poly([[px - 1, -20 + y + edge], [px + 2, -20 + y + edge], [px + 0.5, -24 + y + edge]], "#d4c8ae", true); }
  // cabeça afundada entre os ombros, com três olhos
  b.ball(-6 + x, -41 + y, 7.5, 6, skin, true); b.box(-13 + x, -46 + y, 13, 2, low); eye(b, -9 + x, -41 + y, 2.6, e); eye(b, -3 + x, -42 + y, 2, e); eye(b, 2 + x, -39 + y, 1.4, e); for (let i = 0; i < 3; i++) b.limb(-11 + i * 3 + x, -36 + y, -12 + i * 3 + x + wave(f, i * 0.2, 1), -31 + y, 1, 0.6, mix(skin, PALE, 0.3));
  // braço da frente
  arm(b, pose === "hit" ? [[-9 + x, -35 + y], [-20, -38 + y], [-29, -30], [-35, -21], [-30, -15]] : pose === "wind" || pose === "cast" ? [[-9 + x, -35 + y], [-18, -43 + y], [-21, -54 + y], [-13 + wave(f, 0.1, 2), -61 + y], [-8, -57 + y]] : [[-9 + x, -35 + y], [-18, -30 + y], [-20 - sway * 0.6, -17 + y], [-17 - sway, -6], [-22 - sway, -2]], 5, mix(skin, PALE, 0.12));
}

export const spawnArt: Foe = {
  tall: 32, talls: { 2: 56, 3: 50 }, wide: 14, muzzle: [-15, -24], zoom: { 1: 1, 2: 1, 3: 1.2 }, shot: "#6ac8dc", bits: "#2f5266",
  draw: (b, o) => (o.tier === 1 ? crawler : o.tier === 2 ? diver : brute)(b, o),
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

import { mix, type Brush } from "../brush";
import type { SetKey } from "../items";
import { HATS, dome, plate, poly, type Head } from "./gear";

/** O equipamento no corpo do herói: um desenho por conjunto e raridade, de Initiate a Eternus. `rim` é a cor da raridade. */

const INK = "#140d18", CREAM = "#f4ecdc", GOLD = "#f0b83a", STEEL = "#aab4c4", IRON = "#6d7684";
const light = (c: string) => mix(c, "#ffffff", 0.35);

/** Medidas do tronco: ombro, quadril, a barra e onde a peça abre na frente. */
export type Torso = { l: number; r: number; x: number; sh: number; hip: number; tail: number; open: number; shut: number; hw: number; sway: number };
/** `drop`: até onde desce, de 0 (cintura) a 1.6 (canela). `shut`: fechado na frente. `arm`: cor da ombreira; sem ela, o braço fica como é. */
export type Coat = { c: string; drop: number; shut?: true; arm?: string; trim?: string; art?: (b: Brush, o: Torso, rim: string) => void };
const mid = (o: Torso) => (o.sh + o.hip) / 2;
const buttons = (b: Brush, x: number, from: number, to: number, c: string, step = 3) => { for (let y = from; y < to; y += step) b.box(x, y, 1, 1, c); };
const belt = (b: Brush, o: Torso, c: string, rim: string) => { b.box(o.l + 1, o.hip - 2, o.r - o.l - 2, 2, c); b.box(o.x - 1, o.hip - 3, 4, 4, INK); b.box(o.x, o.hip - 2, 2, 2, rim); };
const star = (b: Brush, x: number, y: number, c: string) => { b.box(x - 1, y, 3, 1, c); b.box(x, y - 1, 1, 3, c); };

export const COATS: Record<SetKey, readonly Coat[]> = {
  baxter: [
    { c: "#8a7a5e", drop: 0, shut: true, art(b, o, rim) { b.poly([[o.x - 2, o.sh - 1], [o.x + 4, o.sh - 1], [o.x + 1, o.sh + 6]], CREAM, true); for (let y = o.sh + 7; y < o.hip - 1; y += 2) b.box(o.l + 2, y, o.r - o.l - 4, 1, "#6f6149"); b.box(o.x + 1, o.hip - 3, 1, 1, rim); } },
    { c: "#5a3626", drop: 0, arm: "#5a3626", art(b, o, rim) { b.box(o.l + 1, o.hip - 1, o.open - o.l - 2, 2, "#3a2018"); b.limb(o.open - 1, o.sh + 1, o.open - 4, o.sh + 5, 0.9, 0.6, light("#5a3626")); buttons(b, o.open - 2, o.sh + 6, o.hip - 2, rim, 2); } },
    { c: "#6a4c30", drop: 1, arm: "#6a4c30", art(b, o, rim) { buttons(b, o.open - 2, o.sh + 3, o.hip - 1, rim); b.limb(o.open - 1, o.sh + 1, o.open + 2, o.sh + 4, 1, 0.8, light("#6a4c30")); } },
    { c: "#33405e", drop: 1.35, arm: "#33405e", art(b, o, rim) { for (const u of [0, 4]) buttons(b, o.open - 2 - u, o.sh + 5, o.hip - 1, rim); belt(b, o, "#1f2840", rim); b.poly([[o.l + 1, o.sh + 1], [o.open, o.sh - 1], [o.open - 1, o.sh + 5], [o.l + 3, o.sh + 4]], "#46567c"); } },
    { c: "#a8b4c8", drop: 0.15, shut: true, arm: "#a8b4c8", art(b, o, rim) { b.limb(o.x + 1, o.sh + 2, o.x + 1, o.hip - 2, 0.6, 0.6, "!#eaf0fa"); b.box(o.l + 1, o.hip - 4, o.r - o.l - 2, 1, "#5e697e"); b.box(o.l + 1, o.hip - 1, o.r - o.l - 2, 1, "#5e697e"); b.box(o.x - 1, o.sh + 3, 5, 5, INK); b.box(o.x, o.sh + 4, 3, 3, rim); } },
    { c: "#7d1f34", drop: 1.6, arm: "#f4ecdc", trim: GOLD, art(b, o, rim) {
      b.box(o.l, o.sh, o.r - o.l, 3, CREAM); for (let i = 0; i < 4; i++) b.box(o.l + 2 + i * 5, o.sh + 1, 1, 2, INK);
      b.limb(o.open - 2, o.sh + 4, o.open - 3, o.tail - 1, 0.6, 0.6, `!${GOLD}`); b.limb(o.shut + 1, o.sh + 4, o.shut + 2, o.tail - 1, 0.6, 0.6, `!${GOLD}`);
      star(b, o.l + 4, mid(o) + 1, GOLD); b.ball(o.x + 1, o.sh + 5, 2.4, 2.4, GOLD, true); b.box(o.x + 1, o.sh + 4, 1, 2, rim); } },
  ],
  rats: [
    { c: "#4a6a9a", drop: 0, shut: true, art(b, o, rim) { b.box(o.l + 1, o.sh, o.r - o.l - 2, 4, "#c9b48a"); for (const u of [o.l + 2, o.r - 4]) { b.box(u, o.sh, 2, 6, "#36507a"); b.box(u, o.sh + 5, 2, 1, rim); } b.box(o.x - 2, o.sh + 7, 6, 4, "#36507a"); } },
    { c: "#8a7a42", drop: 0, art(b, o, rim) { for (const v of [mid(o) - 1, o.hip - 3]) for (const u of [o.l + 1, o.shut + 1]) { b.box(u, v, 4, 3, "#5e522a"); b.box(u, v, 4, 1, "#b5a462"); } b.box(o.open - 2, o.sh + 3, 1, 1, rim); } },
    { c: "#35605f", drop: 0, arm: "#35605f", art(b, o, rim) { b.box(o.l + 1, o.hip - 2, o.r - o.l - 2, 2, "#8a5e38"); for (const u of [o.l + 2, o.x - 1, o.r - 5]) { b.box(u, o.hip - 2, 3, 4, "#c99a5b"); b.box(u, o.hip, 3, 1, "#6a4428"); } b.box(o.open + 1, o.hip - 2, 2, 2, rim); } },
    { c: "#3a4048", drop: 0.1, shut: true, arm: "#3a4048", art(b, o, rim) { for (let v = o.sh + 3; v < o.hip - 2; v += 4) { b.box(o.l + 2, v, o.r - o.l - 4, 3, "#59626e"); b.box(o.l + 2, v, o.r - o.l - 4, 1, "#8490a0"); } b.box(o.l + 2, o.sh + 3, 3, 1, rim); belt(b, o, "#22262c", rim); } },
    { c: "#8a6a4a", drop: 0.3, shut: true, arm: "#7c8694", art(b, o, rim) { plate(b, o.l + 2, o.sh + 2, 6, 6, "#7c8694"); plate(b, o.x + 1, o.sh + 5, 5, 6, "#a05240"); plate(b, o.l + 3, o.hip - 5, 5, 4, "#5f7a6a"); for (const [u, v] of [[o.l + 3, o.sh + 3], [o.l + 6, o.sh + 6], [o.x + 2, o.sh + 6]]) b.box(u, v, 1, 1, rim); } },
    { c: "#4a3a34", drop: 0.45, shut: true, arm: "#c8783a", trim: "#c8783a", art(b, o, rim) {
      // dois trilhos em pé, os dormentes e a brasa no meio
      for (let v = o.sh + 2; v < o.hip; v += 3) b.box(o.l + 1, v, o.r - o.l - 2, 1, "#8a5a34");
      for (const u of [o.l + 3, o.r - 5]) { b.box(u - 1, o.sh, 4, o.hip - o.sh, INK); b.box(u, o.sh, 2, o.hip - o.sh, STEEL); b.box(u, o.sh, 1, o.hip - o.sh, rim); }
      b.ball(o.x + 0.5, mid(o), 3, 3, "#ff8a2c", true); b.ball(o.x + 0.5, mid(o), 1.4, 1.4, "!#ffe9a0"); } },
  ],
  coven: [
    { c: "#e6dcc4", drop: 0.8, shut: true, art(b, o, rim) { b.box(o.l + 1, o.sh, 2, 5, "#b84a5a"); b.box(o.r - 3, o.sh, 2, 5, "#b84a5a"); b.box(o.l + 1, o.hip - 3, o.r - o.l - 2, 2, "#b84a5a"); b.box(o.x - 2, o.hip + 1, 5, 3, "#c9bc9a"); b.box(o.x, o.hip - 3, 2, 2, rim); } },
    { c: "#a84a6a", drop: 0, arm: "#a84a6a", art(b, o, rim) { b.poly([[o.l - 2, o.sh + 1], [o.r + 1, o.sh + 1], [o.x + 1, mid(o) + 5]], "#c8688a"); for (let u = o.l; u < o.r; u += 3) b.box(u, o.sh + 4 + Math.abs(Math.abs(u - o.x) - 6) * 0.6, 1, 2, "#f0c0d0"); b.ball(o.x + 1, o.sh + 3, 1.6, 1.6, rim, true); } },
    { c: "#5e3f86", drop: 1, arm: "#5e3f86", trim: "#ff9d2e", art(b, o, rim) { b.box(o.l + 1, mid(o), o.open - o.l - 1, 2, "#ff9d2e"); b.box(o.shut, mid(o), o.r - o.shut - 1, 2, "#d87a1e"); b.box(-o.hw - 2 + o.x - o.sway, o.tail - 2, o.hw, 1, "#ff9d2e"); b.box(o.open - 4, o.sh + 2, 2, 2, rim); } },
    { c: "#27306e", drop: 1.5, arm: "#27306e", trim: "#c8d4ff", art(b, o, rim) { for (const [u, v] of [[2, 5], [5, 10], [1, 14], [4, 18]]) if (o.sh + v < o.tail - 1) star(b, o.l + u, o.sh + v, u % 2 ? "#ffe9a0" : "#c8d4ff"); b.box(o.open - 2, o.sh + 1, 3, 3, INK); b.box(o.open - 1, o.sh + 2, 1, 1, rim); b.limb(o.l + 1, o.sh + 1, o.open, o.sh, 0.7, 0.7, "#c8d4ff"); } },
    { c: "#3a2a44", drop: 0.5, shut: true, arm: "#e8dcc4", art(b, o, rim) { b.limb(o.x + 1, o.sh + 1, o.x + 1, o.hip, 0.9, 0.9, "!#f0e8d4"); for (let v = o.sh + 3, k = 0; v < o.hip - 2; v += 3, k++) { b.limb(o.x, v, o.l + 2 + k, v + 2, 0.6, 0.5, "!#e8dcc4"); b.limb(o.x + 2, v, o.r - 3 - k, v + 2, 0.6, 0.5, "!#c9bc9a"); } b.box(o.x, o.hip - 1, 3, 3, INK); b.box(o.x + 1, o.hip, 1, 1, rim); } },
    { c: "#4a4650", drop: 1.6, arm: "#6a6470", trim: "#ff7a2c", art(b, o, rim) {
      // a barra ainda queima, e as fagulhas sobem
      for (let i = 0; i < 6; i++) { const u = o.l - 1 + i * ((o.r - o.l + 2) / 5), h = 3 + ((i * 7) % 4); b.poly([[u - 1.5, o.tail], [u, o.tail - h], [u + 1.5, o.tail]], "#ff7a2c", true); b.box(u, o.tail - 1, 1, 1, "#ffe08a"); }
      for (const [u, v] of [[3, 6], [6, 11], [2, 13]]) b.box(o.l + u, o.sh + v, 1, 1, "#ffb04a"); b.limb(o.open - 1, o.sh + 1, o.open - 3, o.hip, 0.5, 0.5, "!#ff9a4a"); b.ball(o.x + 1, o.sh + 4, 2, 2, "#ff5a2c", true); b.box(o.x + 1, o.sh + 3, 1, 1, rim); } },
  ],
};

/** `high`: onde o cano começa na canela, de 0 (joelho) a 1 (tornozelo). `knee`: placa no joelho. */
export type Boot = { c: string; high: number; sole?: string; knee?: string; art?: (b: Brush, o: { mx: number; my: number; fx: number; fy: number; w: number; r: number; far: (c: string) => string }, rim: string) => void };
export const BOOTS: Record<SetKey, readonly Boot[]> = {
  baxter: [
    { c: "#6e5a48", high: 0.86, sole: "#c9b48a" }, { c: "#e6dcc8", high: 0.55, sole: "#2a1c18", art(b, { fx, fy, w, far }) { b.box(fx - 2, fy - 2, w, 2, far("#2a1c18")); b.box(fx - 2, fy - 4, 1, 1, far("#2a1c18")); } }, { c: "#8a5630", high: 0.35 },
    { c: "#2c2630", high: 0.08, sole: "#6a4a2c", art(b, { mx, my, r, far }) { b.box(mx - r, my + 1, r * 2 + 1, 2, far("#a8683a")); } }, { c: STEEL, high: 0.2, knee: "#d4deee", art(b, { fx, fy, w, far }) { b.box(fx - 1, fy - 4, w - 2, 1, far("#5e697e")); } },
    { c: "#4a7a3a", high: 0.12, sole: GOLD, knee: GOLD, art(b, { fx, fy }) { for (const [u, v] of [[-5, -1], [-8, -3], [-7, 0]]) { b.box(fx + u, fy + v, 2, 1, "#a8ff7a"); } } },
  ],
  rats: [
    { c: "#c8783a", high: 0.96, sole: "#2a5a6a" }, { c: "#a87a3a", high: 0.62, sole: "#3a2a20" }, { c: "#4a7a70", high: 0.35 },
    { c: IRON, high: 0.3, sole: "#2f343c", art(b, { fx, fy, w, far }) { for (const u of [0, 2]) b.box(fx - 1 + u, fy - 1, 1, 1, far("#c8d0dc")); b.box(fx + w - 3, fy - 3, 2, 3, far("#8a94a4")); } },
    { c: "#a8623a", high: 0.2, sole: "#4a2c20", knee: GOLD, art(b, { mx, my, far }) { b.box(mx - 4, my + 1, 2, 5, far("#d9a040")); b.box(mx - 5, my - 2, 2, 2, "#e8ecf2"); b.box(mx - 7, my - 4, 2, 2, "#c8ccd6"); } },
    { c: "#3a3440", high: 0.1, sole: STEEL, knee: "#d8303a", art(b, { fx, fy, w }) { b.box(fx + w - 2, fy - 3, 2, 2, "#ffe9a0"); b.box(fx + w, fy - 2, 3, 1, "#ffd35a"); b.box(fx - 6, fy, 4, 1, "#ff8a2c"); } },
  ],
  coven: [
    { c: "#b98a54", high: 0.9, sole: "#7a5230" }, { c: "#c85a8a", high: 0.82, sole: "#f0c0d0" }, { c: "#e3b52f", high: 0.35 },
    { c: "#4a2a5a", high: 0.15, sole: "#1a0f20", art(b, { fx, fy, far }) { b.box(fx - 3, fy - 1, 2, 2, far("#1a0f20")); b.box(fx - 1, fy - 5, 1, 3, far("#c8a0e0")); } },
    { c: "#e8e0f0", high: 0.3, sole: "#9a8ab8", art(b, { mx, my, far }) { for (const [u, v, n] of [[-6, -2, 5], [-5, 0, 4], [-4, 2, 3]]) b.box(mx + u, my + v, n, 1, far("#ffffff")); } },
    { c: "#2a6ab8", high: 0.12, sole: "#8ae0ff", knee: "#8ae0ff", art(b, { fx, fy, w }) { for (const [u, v] of [[-4, 0], [w, 0], [w + 1, -2], [-5, -2]]) b.box(fx + u, fy + v, 1, 1, "#c8f4ff"); } },
  ],
};

type HeadArt = (b: Brush, rim: string, h: Head) => void;
export const HEADS: Record<SetKey, readonly HeadArt[]> = {
  baxter: [
    (b, rim, h) => { const { l, r, t } = h; poly(b, [[l - 1, t + 2], [l, t - 3], [r - 1, t - 4], [r + 4, t], [r + 4, t + 2]], "#8a7a5e"); b.box(l + 1, t - 1, r - l, 1, "#6f6149"); b.box(l + 4, t - 4, 2, 1, rim); },
    (b, rim, h) => { const { l, r, w, t } = h; poly(b, [[l - 2, t - 5], [r + 2, t - 6], [r, t], [l, t]], "#33405e"); b.box(l, t - 1, w, 3, "#1f2840"); b.box(h.cx, t + 1, r - h.cx + 4, 2, INK); b.box(h.cx + 1, t + 1, r - h.cx + 2, 1, "#5e697e"); b.box(r - 4, t - 4, 3, 3, rim); },
    (b, rim, h) => { HATS.fedora(b, "#7a5434", h); b.box(h.l + 1, h.t - 1, h.w - 2, 1, rim); b.limb(h.l + 2, h.t - 1, h.l - 2, h.t - 11, 1.1, 0.5, "#d8503e", true); },
    (b, rim, h) => { HATS.tophat(b, "#2c2836", h); b.box(h.l + 1, h.t - 1, h.w - 2, 2, "#8a2a3a"); b.box(h.r - 4, h.t - 3, 3, 4, INK); b.box(h.r - 3, h.t - 2, 1, 2, rim); },
    (b, rim, h) => { const { l, r, w, t, e, n } = h; b.box(l - 2, t - 3, w + 4, n - t + 2, INK); b.poly([[l - 1, t + 1], [l + 2, t - 3], [r - 2, t - 3], [r + 1, t + 1], [r + 1, n - 2], [l - 1, n - 2]], STEEL); b.box(h.f - 1, e, r - h.f + 2, 2, INK); b.box(r - 3, e, 2, 1, rim); for (let v = e + 4; v < n - 2; v += 2) b.box(r - 3, v, 3, 1, "#5e697e"); b.limb(h.cx, t - 4, l - 5, t - 9, 1.8, 0.8, "#c8303a", true); },
    (b, rim, h) => {
      // chapéu de caça com o olho aberto na fita, e dois chifres de prata
      for (const d of [-1, 1]) { const x = h.cx + d * 4; b.limb(x, h.t - 4, x + d * 6, h.t - 13, 1, 0.6, "#dfe6f4", true); b.limb(x + d * 3, h.t - 9, x + d * 8, h.t - 9, 0.7, 0.4, "#dfe6f4", true); }
      HATS.fedora(b, "#2f5a3a", h); b.ball(h.cx + 1, h.t - 3, 4, 3, CREAM, true); b.ball(h.cx + 2, h.t - 3, 1.8, 2.2, "!#ff5a2c"); b.box(h.cx + 2, h.t - 4, 1, 3, INK); b.box(h.l + 1, h.t, h.w - 2, 1, rim);
    },
  ],
  rats: [
    (b, rim, h) => { dome(b, "#a84a3a", h, 3); b.box(h.l - 1, h.t + 1, h.w + 2, 3, INK); b.box(h.l, h.t + 1, h.w, 2, "#c8705a"); b.box(h.l + 2, h.t + 1, 1, 2, rim); },
    (b, rim, h) => { const { l, w, t } = h; b.box(l - 1, t - 2, w + 2, 5, INK); b.box(l, t - 1, w, 3, "#2f6a8a"); for (let x = l + 1; x < l + w; x += 3) b.box(x, t, 1, 1, CREAM); b.limb(l, t + 1, l - 5, t + 5, 1.1, 0.7, "#2f6a8a", true); b.limb(l, t, l - 6, t + 1, 1, 0.6, "#2f6a8a", true); b.box(l, t - 1, w, 1, rim); },
    (b, rim, h) => { HATS.hardhat(b, "#98a0ae", h); b.box(h.r - 4, h.t - 4, 5, 5, INK); b.box(h.r - 3, h.t - 3, 4, 3, "#ffe77a"); b.box(h.r, h.t - 3, 1, 3, "#ffffff"); b.box(h.r - 3, h.t - 4, 4, 1, rim); },
    (b, rim, h) => { dome(b, "#5a4030", h, 3); b.box(h.l, h.t, h.w, 2, "#2a1c18"); for (const x of [h.cx - 2, h.r - 3]) { b.ball(x + 1, h.t, 3, 3, "#c8783a", true); b.ball(x + 1, h.t, 1.7, 1.7, "!#2a4a3a"); b.box(x, h.t - 1, 1, 1, rim); } },
    (b, rim, h) => { const { l, r, cx, t, e, n } = h; b.ball(cx, (t + n) / 2 - 1, (r - l) / 2 + 4, (n - t) / 2 + 4, "#c8863a", true); b.ball(cx + 2, e, 4.6, 4.2, "#6a3f1c", true); b.ball(cx + 2, e, 3.4, 3, "!#1f4a5a"); b.box(cx + 1, e - 2, 2, 1, "#c8f4ff"); b.box(cx + 1, e, 1, 1, "#ffffff"); b.box(cx + 4, e, 1, 1, "#ffffff"); for (const [u, v] of [[-4, -4], [-5, 2], [2, -7]]) b.box(cx + u, e + v, 1, 1, rim); b.box(l - 2, n - 1, r - l + 4, 3, INK); b.box(l - 1, n, r - l + 2, 1, GOLD); },
    (b, rim, h) => {
      HATS.hardhat(b, "#2f3a52", h);
      // a luz que cega: o feixe sai pela frente e clareia
      const y = h.t - 2; for (let i = 2; i < 15; i += 2) for (let v = -Math.round(i * 0.45); v <= i * 0.45; v += 2) b.box(h.r + 1 + i, y + v, 1, 1, i < 8 ? "#fff6c8" : "#e8cf7a");
      b.ball(h.r - 1, y, 4, 4, "#d9a040", true); b.ball(h.r, y, 2.6, 2.6, "!#fff6c8"); b.box(h.r, y - 1, 2, 2, "#ffffff"); b.box(h.l + 1, h.t - 1, h.w - 6, 1, rim);
    },
  ],
  coven: [
    (b, rim, h) => { const { l, r, t, n } = h; poly(b, [[l - 1, t + 2], [l, t - 2], [r - 2, t - 2], [r, t + 2]], "#b84a5a"); poly(b, [[l - 1, t + 1], [l + 2, t + 1], [l + 1, n], [l - 3, n - 2]], "#b84a5a"); for (const u of [2, 5]) b.box(l + u, t - 1, 1, 1, CREAM); b.box(l - 1, n - 3, 2, 2, rim); },
    (b, rim, h) => { const { l, r, cx, t, n } = h; poly(b, [[l - 3, n + 2], [l - 3, t], [cx - 1, t - 5], [r, t - 2], [r + 1, t + 2], [l + 3, t + 2], [l + 2, n + 2]], "#3f3a5e"); b.box(l + 2, t + 2, r - l - 2, 1, "#6a639a"); b.box(l, n, 2, 2, rim); },
    (b, rim, h) => { HATS.witch(b, "#6a479a", h); b.box(h.cx - 1, h.t - 2, 3, 3, INK); b.box(h.cx, h.t - 1, 2, 2, rim); },
    (b, rim, h) => { const { l, r, cx, t } = h; b.limb(l, t + 1, r - 1, t + 1, 0.9, 0.9, "#dfe6f4", true); for (const [x, k] of [[l + 2, 3], [cx, 6], [r - 2, 3]]) poly(b, [[x - 1.5, t], [x, t - k], [x + 1.5, t]], "#dfe6f4"); b.ball(cx, t - 1, 1.7, 1.7, rim, true); },
    (b, rim, h) => { const { l, r, t, e, n } = h; poly(b, [[l - 2, n], [l - 2, t], [l + 2, t - 4], [r - 1, t - 3], [r, e - 2], [r + 9, e + 5], [r - 1, e + 5], [l + 4, n + 1]], "#2a2634"); b.box(h.f + 1, e - 1, 4, 4, INK); b.box(h.f + 2, e, 2, 2, "#ff5a4a"); b.limb(r, e + 1, r + 7, e + 4, 0.5, 0.4, "!#5a5470"); for (const [u, v] of [[-4, -4], [-6, 0], [-5, 4]]) b.limb(l, e + v, l + u, e + v - 3, 1, 0.5, "#3f3a52", true); b.box(l + 1, t - 2, 2, 1, rim); },
    (b, rim, h) => {
      // a lua inteira atrás da cabeça e a coroa de prata na frente
      const { l, r, cx, t } = h; b.ball(cx, t - 9, 6.5, 6.5, "#f4f0d8", true); for (const [u, v] of [[-3, -11], [2, -7], [1, -13]]) b.box(cx + u, t + v, 2, 1, "#c9c2a0");
      b.box(l - 1, t - 2, r - l + 2, 5, INK); b.box(l, t - 1, r - l, 3, "#b8c4e8"); b.box(l, t - 1, r - l, 1, "#ffffff");
      for (const x of [l, cx - 1, r - 2]) { b.poly([[x - 1, t], [x + 1, t - 6], [x + 3, t]], INK, true); b.poly([[x, t], [x + 1, t - 4], [x + 2, t]], "#e8eeff", true); } b.box(cx - 1, t, 2, 2, "#7a5ac8"); b.box(l + 1, t + 1, r - l - 2, 1, rim);
    },
  ],
};

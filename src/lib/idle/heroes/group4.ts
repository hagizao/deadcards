import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, blade, boom, bullet, casings, cut, dash, dim, dot, fire, fist, flash, heal, hero, later, line, muzzleOf, orb, oval, repeat, ring, sculpt, skirt, slam, slash, stamp, swing, volley, when, zap, type HeroArt, type Pose, type Rig } from "./kit";

// ---------- Baba ----------

const TEA = "#c8742a";
/** Xícara de chá branca com friso dourado; o ângulo vira a xícara na hora de jogar. */
const teacup = (b: Brush, x: number, y: number, a: number, full: boolean) => {
  const p = turned(x + 2, y, a), at = (u: number, v: number): Pt => p(u, v);
  b.poly([at(-4, -7), at(5, -7), at(4, -1), at(2, 2), at(-1, 2), at(-3, -1)], "#140d18", true); b.limb(...at(-4, -4), ...at(-5, -2), 1.2, 1.2, "!#140d18");
  b.poly([at(-3, -6), at(4, -6), at(3, -1), at(1, 1), at(0, 1), at(-2, -1)], "#fbf6ea", true); b.limb(...at(-4, -4), ...at(-5, -2), 0.5, 0.5, "!#e8c04a");
  b.limb(...at(-3, -6), ...at(3, -6), 0.5, 0.5, full ? `!${TEA}` : "!#d8d0c0"); b.limb(...at(-2, -3), ...at(3, -3), 0.4, 0.4, "!#e8c04a"); b.limb(...at(2, -5), ...at(1, 0), 0.5, 0.5, "!#d0c6d8");
};
const saucer = (b: Brush, x: number, y: number) => { b.limb(x - 5, y - 2, x + 5, y - 2, 1.4, 1.4, "!#140d18"); b.limb(x - 5, y - 2, x + 5, y - 2, 0.5, 0.5, "!#fbf6ea"); b.box(x - 5, y - 3, 11, 1, "#e8c04a"); };
/** Perna de galinha do banco: joelho para trás e três dedos. */
function hen(b: Brush, hx: number, hy: number, fx: number, fy: number, c: string) {
  const kx = (hx + fx) / 2 - 4, ky = (hy + fy) / 2 - 1;
  b.limb(hx, hy, kx, ky, 1.5, 1.2, c, true); b.limb(kx, ky, fx, fy - 2, 1.2, 1, c, true);
  for (const d of [-4, 1, 5]) b.limb(fx, fy - 2, fx + d, fy, 0.8, 0.5, `!${c}`); b.box(fx + 5, fy, 1, 1, "#e4e0d0");
}
const PIGEON = ["......kk.", ".....kwkk", ".....kkky", "t...vvkk.", "tgggggvg.", ".tGGGGgg.", "..tggggg.", "....r.r.."], PIG = { k: "#6a7088", w: "#ffffff", y: "#ffb03a", g: "#a8b0c4", G: "#7a8298", v: "#a86ac8", r: "#e0705a", t: "#5a6078" };
const babaRig: Rig = {
  hip: 18, sh: 28, w: 7.6, hw: 8, leg: 2, arm: 2.7, reach: 14, noLegs: true, body: "#54486e", sleeve: "#54486e", hand: "#e8dcd0", pants: "#5a3c2a", shoe: "#3a2a22",
  head: { x: 0, y: 1, rows: ["...rrrrrr...", "..rRRrrrrr..", ".rrRrrrrrrr.", ".rrwwwwwwwr.", "rrwwssssssw.", "rwyyyssyyysw", "rwyWWyyWWyss", "rwyWWssWWyss", "rwsyyssyysns", ".rsccsssscc.", ".rrsskkkss..", "..rrssssss..", "...rrrrr...."], bare: ["...wwwwww...", "..wwwwwwww..", ".wwwwwwwwww.", ".wwwwwwwwww.", "wwwwssssssw.", "wwyyyssyyysw", "wwyWWyyWWyss", "wwyWWssWWyss", "wwsyyssyysns", ".wsccsssscc.", ".wwsskkkss..", "..wwssssss..", "...wsssss..."], colors: { r: "#b82a3c", R: "#f06a72", w: "#eeeaf0", s: "#e8b0a0", c: "#e08a82", y: "#7a5638", W: "#fbffe8", n: "#d8887a", k: "#8a3a3a" } },
  near: [15, 6], far: [7, 11], aim: 0,
  back: (b, p) => {
    const y = p.hip + 2, run = p.run ? p.f : -1, floor = p.lift;
    const step = (d: number): Pt => run < 0 ? [0, 0] : [Math.sin(((run + d) / 6) * 6.283) * 5, Math.max(0, Math.cos(((run + d) / 6) * 6.283)) * 4];
    const [ax, ay] = step(3), kick = p.tag === "kick";
    hen(b, 7, y + 2, kick ? 20 : 9 + ax + (p.tag === "st1" ? 6 : 0), (kick ? -13 : floor - ay) - (p.tag === "st1" ? 9 : 0), "#2f6a44");
    // encosto e assento de ripas
    b.limb(-11, y, -13, y - 15, 1.2, 1.2, "#2f6a44", true); for (let i = 0; i < 3; i++) b.limb(-13 - i * 0.2, y - 5 - i * 4, 8, y - 5 - i * 4, 1.1, 1.1, "#4aa868", true);
    // o pombo mora no encosto: vai junto na corrida e no especial
    b.map(-18, y - 23 - (!p.run && !p.lift && p.f % 4 === 1 ? 1 : 0), PIGEON, PIG);
  },
  low: (b, p) => { const y = p.hip + 2, run = p.run ? p.f : -1, bx = run < 0 ? 0 : Math.sin((run / 6) * 6.283) * 5, by = run < 0 ? 0 : Math.max(0, Math.cos((run / 6) * 6.283)) * 4; b.poly([[-9 + p.x, p.hip - 3], [9 + p.x, p.hip - 3], [12, y + 3], [10 + p.sway, y + 8], [5, y + 6], [0 + p.sway, y + 8], [-5, y + 6], [-9, y + 3]], "#6b4a34"); b.limb(-13, y + 1, 10, y + 1, 1.3, 1.3, "#5ac07c", true); hen(b, -8, y + 2, -7 + bx + (p.tag === "st0" ? 6 : 0), p.lift - by - (p.tag === "st0" ? 9 : 0), "#3a8a58"); },
  // gordinha: barriga cheia no colo, xale caído nos ombros e as pernas curtas penduradas no banco
  chest: (b, p) => {
    const x = p.x, y = p.sh, h = p.hip;
    b.limb(4 + x, h - 1, 10 + x, h, 3, 2.6, "#5a3c2a", true); b.limb(10 + x, h + 1, 10 + x + p.sway * 0.5, h + 5, 2, 1.6, "#4a3024", true); b.box(9 + x + p.sway * 0.5, h + 6, 5, 2, "#2a1c1a");
    b.poly([[-6 + x, y], [6 + x, y], [8 + x, y + 5], [9 + x, h - 1], [6 + x, h + 1], [-8 + x, h + 1], [-9 + x, h - 2], [-8 + x, y + 4]], "#54486e"); b.ball(3 + x, h - 3, 5.6, 4, "#5e5078");
    for (let i = 0; i < 2; i++) b.box(4 + x, h - 5 + i * 3, 1, 1, "#e8c04a");
    b.poly([[-7 + x, y], [6 + x, y], [8 + x, y + 5], [2 + x, y + 4], [-1 + x, y + 7], [-4 + x, y + 5], [-10 + x, y + 7]], "#8a7a9c"); for (const [u, v] of [[-9, 7], [-5, 6], [-1, 7], [4, 5], [7, 5]]) b.box(u + x, y + v, 1, 2, "#b8a8c4");
  },
  front: (b, p) => { b.limb(-3 + p.x, p.sh + 2, 5 + p.x, p.sh + 2, 1, 1, "#b82a3c", true); b.box(1 + p.x, p.sh + 4, 2, 3, "#b82a3c"); b.box(4 + p.x, p.sh + 4, 2, 2, "#8a1c2c"); b.box(3 + p.x, p.sh + 1, 1, 2, "#f06a72"); },
  gun: (b, x, y, a, p) => { teacup(b, x, y, a, p.tag !== "empty"); if (p.tag === "tea") { b.box(x + 1, y - 10 - (p.f % 2), 1, 2, "#e4eaf0"); b.box(x + 3, y - 12 + (p.f % 2), 1, 2, "#e4eaf0"); } },
  farItem: saucer,
};
const tall = (n: number, o: Pose = {}): Pose => ({ lift: n, near: [8, 7], aim: 0.6, ...o });
export const baba: HeroArt = hero({
  rig: babaRig, tall: 38, wide: 14, muzzle: [20, -27],
  idle: [{ tag: "tea" }, { tag: "tea", near: [12, 1], aim: -0.25 }, { tag: "tea", near: [13, 4] }, { tag: "tea" }], ...volley<Pose>(2, 0.31, { ready: { near: [8, 1], aim: -0.7, lean: -2 }, shot: [{ near: [15, -2], aim: 1.2, lean: 3, tag: "empty" }, { near: [15, 1], aim: 1, lean: 2, tag: "empty" }, { near: [11, 1], aim: 0, tag: "empty" }, { near: [8, 1], aim: -0.7, lean: -2 }], end: {} }),
  close: [{ tag: "" }, { lean: -1 }, { tag: "kick", lean: -2 }, { tag: "kick", lean: -2 }, {}, {}],
  cast: [tall(0), tall(9), tall(18), tall(24), tall(24, { tag: "st1" }), tall(24, { tag: "st0" }), tall(24), tall(24, { tag: "st1" }), tall(24, { tag: "st0" }), tall(16), tall(6)],
  special: { frames: 0, time: 1.85, hit: 0.95 }, travel: dash(0.45, 0.88, 1.35, 1.7, -2),
  // três jatos de chá fervendo por arremesso
  shoot(fx, from, to) { repeat(fx, 2, 0.31, () => { for (let i = 0; i < 3; i++) { const end = { ...to, x: to.x - 4 + i * 4, y: to.y + (i - 1) * 8 }; orb(fx, from, end, { c: TEA, r: 3, time: 0.2, arc: 9 - i * 3, boom: 4, draw: (g, x, y, k) => { const dx = (end.x - from.x) * 0.05, dy = (end.y - from.y) * 0.05 - Math.cos(k * Math.PI) * (9 - i * 3) * 0.16; for (let j = 3; j > 0; j--) oval(g, x - dx * j, y - dy * j, 3 - j * 0.7, 3 - j * 0.7, "#8a4a1a", 0.9); oval(g, x, y, 3, 3, TEA); dot(g, x - 1, y - 2, 2, 1, "#ffd8a0"); } }); } later(fx, 0.2, 0.6, (g, k) => { for (let i = 0; i < 4; i++) dot(g, to.x - 8 + i * 5 + Math.sin(k * 7 + i) * 2, to.y - 4 - k * 18 - (i % 2) * 4, 2, 3, "#f0ece4", 0.6 * (1 - k)); }); }); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x, to.y, "#98a0b4", 7, 45, { g: 30 }); },
  strike(fx, _self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 2; i++) all.forEach((f, j) => { when(fx, i * 0.3 + (j % 2) * 0.12, () => { slam(fx, f.x, f.ground, 34, "#c8ffd8"); fx.burst(f.x, f.y - 6, "#98a0b4", 6, 50, { g: 30 }); }); }); },
});

// ---------- Kelvin ----------

const FROST = "#8fe0ff";
/** Lançador azul de boca cinza, um pouco menor que o do Viscous para não tapar o peito. */
const iceGun = sculpt([[-5, -1, 0, -1, 1.9, "#4a7ab8"], [-1, 2, -2, 5, 1.1, "#2a2832"], [5, 2.4, 5, 5, 1, "#2a2832"], [0, -1, 9, -1, 2.5, "#4a7ab8"], [1, -3.2, 7, -3.2, 0.5, "#a8d0f0"], [3, -1, 5, -1, 0.9, FROST], [11, -1, 12, -1, 2.1, "#8a92a0"], [14, -4, 14, 2, 1, "#5c6472"], [15, -2, 15, 0, 0.9, FROST]]);
const kelvinRig: Rig = {
  hip: 13, sh: 24, w: 9.4, hw: 6.6, leg: 3.7, arm: 3.4, body: "#4472ae", sleeve: "#4472ae", hand: "#8ab0d0", pants: "#34568c", shin: "#e2ded6", shoe: "#cfc9bd", shoeW: 8,
  head: { rows: ["....ooooo..", "..ooOOOoooo", ".oOOOooooo.", "ooOooosssss", "ooooossssss", ".oosssssss.", ".ooskkskks.", ".ooswkswks.", ".oossssssS.", ".oooossoooo", "..oooooooo.", "..ooOooOoo.", "...ooOoooo.", "....oooo..."], colors: { o: "#d8602a", O: "#ff9a5a", s: "#a8c4dc", S: "#c8dcec", k: "#17264a", w: "#ffffff" } },
  near: [10, 6], far: [8, 7], grip: 8, aim: 0.08,
  // o artefato em que ele foi achado agarrado: um bloco de pedra azul-escura atravessado nos ombros, de pontas cortadas, com runas acesas e um gancho descendo pelas costas; os sacos cáqui da mochila ficam por trás
  pack: (b, p) => {
    const x = p.x, y = p.sh, s = p.sway * 0.4, on = p.f % 2 ? "#c8fbff" : "#4ae0f0", q = (...at: number[][]) => at.map(([u, v]) => [u + x, v + y] as [number, number]);
    b.ball(-6 + x, y - 4, 4.6, 4, "#b89a68", true); b.ball(-9 + x, y + 8, 5, 5.6, "#a08a5c", true); b.box(-14 + x, y + 9, 9, 1, "#6b4830");
    b.poly(q([6, -1], [14, -3], [17, 0], [16, 4], [7, 5]), "#1a2b56", true); b.box(13 + x, y - 1, 1, 3, on); b.box(14 + x, y, 1, 1, on);
    b.poly([[-15 + x, y + 4], [-9 + x, y + 4], [-10 + x - s, y + 13], [-13 + x - s, y + 17], [-16 + x - s, y + 12]], "#22386e", true); b.box(-13 + x - s, y + 9, 1, 4, on); b.box(-12 + x - s, y + 8, 1, 2, on); b.box(-14 + x - s, y + 12, 1, 2, on);
    b.poly(q([-3, -3], [-15, -5], [-20, -2], [-21, 3], [-17, 6], [-3, 5]), "#22386e", true); b.poly(q([-5, -2], [-15, -4], [-18, -2], [-6, 0]), "#3a5290");
    for (const [u, v, w, h] of [[-19, 0, 1, 4], [-18, 1, 2, 1], [-15, 0, 1, 4], [-14, 0, 2, 1], [-13, 2, 1, 2], [-10, 1, 1, 3], [-11, 2, 1, 1]]) b.box(u + x, v + y, w, h, on);
  },
  chest: (b, p) => { b.box(1 + p.x, p.sh + 2, 1, 10, "#28487c"); for (const d of [0, 4]) b.limb(-6 + p.x, p.sh + 1 + d, 7 + p.x, p.sh + 4 + d, 0.8, 0.8, "!#6b4830"); b.box(3 + p.x, p.sh + 3, 2, 2, "#c9ced8"); belt(b, p, 7, "#6b4830", "#c9ced8"); b.box(-6 + p.x, p.hip + 1, 4, 4, "#8a5a3a"); b.box(3 + p.x, p.hip + 1, 2, 4, FROST); },
  low: (b, p) => { for (const d of [3.4, -3.4]) b.ball(d + p.x * 0.4, p.hip + 4, 4.4, 4.2, d > 0 ? "#2c4a78" : "#3a609a"); },
  front: (b, p) => { for (const [dx, dy, r] of [[-8, 2, 4], [-4, 0, 3.6], [-9, 6, 3], [1, 0, 2.8]]) b.ball(dx + p.x, p.sh + dy, r, r * 0.9, "#dcdad6"); for (const [u, v] of [[-9, 1], [-5, 2], [-10, 5], [-1, 1], [-7, 6]]) b.box(u + p.x, p.sh + v, 2, 1, "#9a96a0"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free" && p.tag !== "nade") iceGun(b, x, y, a); },
  farItem: (b, x, y, p) => { if (p.tag === "nade") { b.ball(x + 1, y - 3, 4.4, 4.4, "!#140d18"); b.ball(x + 1, y - 3, 3.4, 3.4, "!#4ab0f0"); b.box(x - 1, y - 6, 2, 2, "#ffffff"); b.box(x - 2, y - 3, 7, 1, "#e8faff"); b.box(x, y - 9, 3, 2, "#c9ced8"); } },
};
const NADE = ["..ss..", ".bbbb.", "bwbbbb", "wwwwww", "bbbbbB", "bbbbBB", ".bBBB."], NADEC = { s: "#c9ced8", b: "#4ab0f0", w: "#e8faff", B: "#2a70b8" };
/** Cristal de gelo que brota do chão. */
const crystal = (g: CanvasRenderingContext2D, x: number, y: number, h: number, tilt: number, a: number) => { for (let i = 0; i < h; i++) { const q = i / h, w = Math.max(1, Math.round(6 * (1 - q))); dot(g, x + tilt * i - w / 2, y - i, w, 1, "#7fd0f4", a); dot(g, x + tilt * i - w / 2, y - i, Math.max(1, Math.floor(w / 3)), 1, "#ffffff", a); } };
export const kelvin: HeroArt = hero({
  rig: kelvinRig, tall: 36, wide: 13, muzzle: muzzleOf(kelvinRig, 15, [12, 4]), ...fire(kelvinRig, 3, 0.26, 0.22, 2),
  cast: [{ tag: "nade", near: [2, 8], far: [6, 5], dy: 1 }, { tag: "nade", near: [4, 7], far: [-3, -10], lean: -2 }, { tag: "nade", near: [5, 6], far: [-5, -12], lean: -3, spread: 2 }, { tag: "free", near: [-2, 7], far: [13, -2], lean: 4, spread: 4 }, { tag: "free", near: [-2, 7], far: [12, 6], lean: 4, dy: 2, spread: 4 }, ...[0, 1, 2, 3].map((i): Pose => ({ tag: "free", near: [-7, -6 - (i % 2)], far: [10, -8 + (i % 2)], head: [0, -1], spread: 2, dy: i % 2 })), { tag: "free", near: [4, 6], far: [6, 6] }, {}],
  special: { frames: 0, time: 1.8, hit: 0.8 },
  shoot(fx, from, to) { repeat(fx, 3, 0.26, () => { flash(fx, from, FROST, 5, "#ffffff"); orb(fx, from, to, { c: FROST, r: 3, time: 0.2, arc: 3, boom: 8, draw: (g, x, y, k) => { for (let i = 1; i < 5; i++) dot(g, x - 4 - i * 4, y + Math.sin(k * 30 + i) * 2, 1, 1, "#e8faff", 1 - i * 0.2); oval(g, x, y, 4, 4, "#3a8ac8"); oval(g, x, y, 3, 3, FROST); dot(g, x - 2, y - 2, 2, 2, "#ffffff"); } }); }); later(fx, 0.2, 0.7, (g, k) => { for (let i = 0; i < 5; i++) dot(g, to.x - 9 + i * 4, to.ground - 3 - (i % 2) * 2, 3, 3 + (i % 2) * 2, "#c8f2ff", (1 - k) * 0.9); }); },
  // a granada quica no meio do time
  begin(fx, { self, pals }) { let x0 = 0, y0 = 0; later(fx, 0.46, 0.34, (g, k) => { const s = self(), list = pals(); if (!x0) { x0 = s.x + 16; y0 = s.y - 12; } const x1 = list.reduce((q, p) => q + p.x, 0) / Math.max(1, list.length) + (list.length < 2 ? 14 : 0), x = x0 + (x1 - x0) * k, y = y0 + (s.ground - 4 - y0) * k - Math.sin(k * Math.PI) * 26; for (let i = 1; i < 5; i++) dot(g, x - (x1 - x0) * i * 0.04, y + i * 2, 2, 2, "#e8faff", 0.8 - i * 0.18); fx.glow(g, x, y, 16, FROST, 0.8); stamp(g, x, y, NADE, NADEC); }); },
  strike(fx, self, _foes, _main, pals) {
    const x = pals.reduce((q, p) => q + p.x, 0) / Math.max(1, pals.length) + (pals.length < 2 ? 14 : 0), y = self.ground, wide = Math.max(44, ...pals.map((p) => Math.abs(p.x - x) + 22));
    fx.shake(0.25); boom(fx, x, y - 6, 20, FROST, "#ffffff"); ring(fx, x, y, wide, "#e8faff", 0.5); ring(fx, x, y, wide * 0.7, FROST, 0.5, 0.1);
    fx.paint(1.2, (g, k) => { const a = Math.min(1, (1 - k) * 3), q = Math.min(1, k * 6); oval(g, x, y + 1, wide * q, wide * 0.2 * q, "#a8e4ff", 0.35 * a); oval(g, x, y + 1, wide * q, wide * 0.2 * q, "#ffffff", 0.7 * a, 1); for (let i = 0; i < 9; i++) crystal(g, x - wide * 0.85 + (i / 8) * wide * 1.7, y + 2 + (i % 2) * 3, (9 + ((i * 5) % 9)) * q, (i - 4) * 0.07, a); }, "under");
    // névoa fria e flocos subindo por cada aliado
    for (const p of pals) fx.paint(1.1, (g, k) => { const a = Math.min(1, (1 - k) * 3); fx.glow(g, p.x, p.y, 34, FROST, 0.5 * a); for (let i = 0; i < 7; i++) { const q = (k * 1.4 + i / 7) % 1, u = p.x + Math.sin(q * 7 + i * 2) * 13, v = p.ground - q * 48; dot(g, u - 1, v, 3, 1, "#ffffff", a * (1 - q)); dot(g, u, v - 1, 1, 3, "#ffffff", a * (1 - q)); } });
    heal(fx, pals, "#7dffc8"); when(fx, 0.35, () => heal(fx, pals, "#c8f8ff"));
  },
});

// ---------- Vyper ----------

const BOLA = "#ffe84a";
/** Fuzil fino e escuro, de coronha de madeira, com uma argola de mira em cima. */
const vyperGun = sculpt([[-8, 3, -2, 0, 1.5, "#5a3420"], [1, 2, 0.5, 5, 1, "#2a2832"], [-2, -1, 8, -1, 1.7, "#4a4856"], [8, -1.4, 20, -1.4, 0.8, "#7a7888"], [8, 0.6, 14, 0.6, 0.9, "#7a4a2a"], [-1, -2.6, 7, -2.6, 0.4, "#a8a4b2"], ...[0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3, u = a + Math.PI / 3; return [6 + Math.cos(a) * 1.7, -5.6 + Math.sin(a) * 1.7, 6 + Math.cos(u) * 1.7, -5.6 + Math.sin(u) * 1.7, 0.4, "#b09a5c"] as const; }), [20, -1.4, 20, -1.4, 1, "#2a2832"]]);
const vyperRig: Rig = {
  hip: 13, sh: 21, w: 6, hw: 4.6, leg: 2.5, arm: 2.2, body: "#8ad03a", sleeve: "#8ad03a", hand: "#23202a", pants: "#8a3f2e", shin: "#8ad03a", shoe: "#5a9a2a",
  // o pescoço de cobra sobe e joga a cabeça para a frente
  head: { x: 7, y: -7, rows: ["....ggggg........", "..ggGGGGggkk.....", ".gGGgggkkkkggg...", "ggGgggkkyykggGGg.", "gkgggggYkyggggggg", "ggkgkggyyggggggkg", "wgggggggggggggggg", "wwwkkkkkkkkkkkkk.", ".cwwwwwwwwwwwww..", "..ccwwwwwwww....."], colors: { g: "#8ad03a", G: "#c0f06a", k: "#24481a", y: "#ffd23a", Y: "#fff6b0", w: "#f4f2d8", c: "#c8c8a0" } },
  near: [9, 6], far: [8, 7], grip: 8, aim: 0.06,
  back: (b, p) => { const s = p.sway * 1.6; b.limb(-3 + p.x, p.hip, -13 + s * 0.5, p.hip + 7, 3, 2.2, "#8ad03a", true); b.limb(-13 + s * 0.5, p.hip + 7, -24 + s, p.hip + 3, 2.2, 0.8, "#7ac02e", true); for (let i = 0; i < 3; i++) b.box(-9 - i * 5 + s * 0.6, p.hip + 5 + (i % 2), 2, 2, "#4a7a1e"); },
  chest: (b, p) => { const hx = 7 + p.x; b.limb(0 + p.x, p.sh + 2, 2 + p.x, p.sh - 5, 4, 3.3, "#8ad03a", true); b.limb(2 + p.x, p.sh - 5, hx, p.sh - 10, 3.3, 2.8, "#8ad03a"); for (let i = 0; i < 3; i++) b.box(-3 + p.x + i, p.sh - 1 - i * 4, 2, 2, "#4a8a22"); b.limb(3 + p.x, p.sh + 1, 7 + p.x, p.sh - 5, 1.9, 1.7, "!#f4f2d8"); b.poly([[0 + p.x, p.sh + 2], [5 + p.x, p.sh + 2], [4 + p.x, p.hip], [1 + p.x, p.hip]], "#f4f2d8", true); for (let i = 0; i < 6; i++) b.box(1 + p.x + (i > 3 ? 2 : 0), p.sh + 6 - i * 3, 5, 1, "#c8c8a0"); b.limb(-4 + p.x, p.sh + 1, 5 + p.x, p.hip - 2, 0.9, 0.9, "!#6b4228"); belt(b, p, 5, "#6b4228", BOLA); b.box(-5 + p.x, p.sh + 5, 3, 3, "#8a5a38"); },
  // presas e a língua bifurcada, que entra e sai
  hat: (b, p) => { b.box(p.x + 9, p.sh - 1, 1, 3, "#ffffff"); b.box(p.x + 6, p.sh - 1, 1, 2, "#ffffff"); if (p.f % 4 < 2) { b.box(p.x + 11, p.sh - 2, 4, 1, "#e02a4a"); b.box(p.x + 15, p.sh - 3, 2, 1, "#e02a4a"); b.box(p.x + 15, p.sh - 1, 2, 1, "#e02a4a"); } },
  gun: (b, x, y, a, p) => { if (p.tag === "k") blade({ len: 9, c: BOLA, hilt: "#6b4228", r: 0.8 })(b, x, y, a); else if (p.tag === "bola") { for (const t of [0, 2.1, 4.2]) { const u = t + p.f * 1.5, bx = x + Math.cos(u) * 9, by = y - 3 + Math.sin(u) * 4; b.limb(x, y - 1, bx, by, 0.4, 0.4, "!#c9a83c"); b.ball(bx, by, 2, 2, BOLA); } } else if (p.tag !== "free") vyperGun(b, x, y, a); },
};
export const vyper: HeroArt = hero({
  rig: vyperRig, tall: 37, wide: 11, muzzle: muzzleOf(vyperRig, 20, [11, 4]), idle: [{ lean: 0 }, { lean: 1 }, { lean: 0, dy: 1 }, { lean: -1, dy: 1 }],
  ...fire(vyperRig, 11, 0.07, 0.07, 1, { dy: 2, spread: 4 }), close: swing({ tag: "k", dy: 2 }),
  cast: [{ tag: "bola", near: [0, -6], far: [5, 6] }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -2 }, { tag: "free", near: [12, -1], far: [-3, 7], lean: 4, spread: 4 }, { tag: "free", near: [12, 2], far: [-2, 7], lean: 4, spread: 4 }, { tag: "free", near: [7, 6], lean: 2, spread: 2 }, {}, {}],
  special: { frames: 0, time: 1.75, hit: 1.02 },
  shoot(fx, from, to) { bullet(fx, from, to, "#d8f04a", { n: 11, gap: 0.07, spread: 6, flash: 4, tail: 8 }); casings(fx, from, 11, 0.07, 14); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, BOLA); later(fx, 0.05, 0.5, (g, k) => { for (let i = 0; i < 3; i++) dot(g, to.x - 4 + i * 4, to.y + 2 + k * (10 + i * 4), 2, 3, "#c8f03a", 1 - k); }); fx.burst(to.x, to.y, "#c8f03a", 6, 50); },
  begin(fx, { self, target }) { later(fx, 0.76, 0.27, (g, k) => { const s = self(), t = target(); if (!t) return; const x = s.x + 16 + (t.x - s.x - 16) * k, y = s.y - 8 + (t.y - s.y + 8) * k - Math.sin(k * 3.14) * 12; for (const q of [0, 2.1, 4.2]) { const u = q + k * 26, bx = x + Math.cos(u) * 9, by = y + Math.sin(u) * 6; line(g, x, y, bx, by, 1, "#c9a83c"); oval(g, bx, by, 2, 2, BOLA); } fx.glow(g, x, y, 20, BOLA, 0.7); }); },
  // o alvo vira estátua de verdade: quem desenha a pedra e segura o inimigo é a luta
  strike(fx, _self, _foes, main) { if (!main) return; const h = (main.ground - main.y) * 2; fx.shake(0.25); fx.paint(0.35, (g, k) => { for (let i = 0; i < 3; i++) oval(g, main.x, main.y - 6 + i * 7, 17 - k * 3, 4, BOLA, 1 - k, 2); }); fx.paint(0.3, (g, k) => { for (let i = 0; i < 9; i++) dot(g, main.x - 15 + ((i * 7) % 30), main.ground - h * k - (i % 3) * 3, 4, 3, i % 2 ? "#d8dce4" : "#8a8f98", 1 - k * 0.5); }); ring(fx, main.x, main.ground, 26, "#c8ccd4"); fx.burst(main.x, main.y, "#b8bcc6", 14, 60, { g: 160 }); when(fx, 1.4, () => { fx.shake(0.3); ring(fx, main.x, main.ground, 34, "#d8dce4"); fx.burst(main.x, main.y, "#a4a8b2", 20, 95, { g: 220 }); fx.burst(main.x, main.y, "#6a6e78", 10, 70, { g: 220 }); }); },
});

// ---------- The Doorman ----------

/** Garrucha pequena presa a uma argola enorme de chaves. */
const keyGun = sculpt([[-1, 0, -2, 3, 1.4, "#6b3a20"], [0, -1, 5, -1, 1.8, "#8a5530"], [5, -1.4, 12, -1.4, 1.4, "#a8784a"], [12, -1.4, 13, -1.4, 1.8, "#e8c890"], [1, -4, 2, -3, 0.5, "#e8c890"], [-4, 3, -6, 6, 0.6, "#b8863a"], [-6, 6, -5, 9, 0.6, "#b8863a"], [-5, 9, -2, 10, 0.6, "#b8863a"], [-2, 10, 0, 8, 0.6, "#b8863a"], [0, 8, 0, 5, 0.6, "#b8863a"], [0, 5, -4, 3, 0.6, "#b8863a"], [-6, 10, -7, 14, 0.5, "#c9ced8"], [-3, 11, -3, 15, 0.5, "#e8dcb8"], [0, 10, 1, 13, 0.5, "#c9ced8"]]);
const GOLD = "#f0c04a";
const doormanRig: Rig = {
  hip: 19, sh: 28, w: 7, hw: 4, leg: 2.2, arm: 2.4, body: "#8a2038", sleeve: "#8a2038", hand: "#fbf8f2", pants: "#211e28", shoe: "#17141c",
  head: { rows: ["...vvvvvv...", "..vVVvvvvv..", "..vvvvyvvv..", "..yyyyyyyy..", "..kkkkkkkkk.", "..hhhsssss..", ".hhhksskks..", ".hhhwsswks..", "..hsssssS...", "...sskkss...", "....ssss...."], bare: ["............", "....hhhhh...", "...hhhhhhh..", "..hhhhhhhh..", "..hhhhhhhh..", "..hhhsssss..", ".hhhksskks..", ".hhhwsswks..", "..hsssssS...", "...sskkss...", "....ssss...."], colors: { v: "#2c2532", V: "#6a5a70", y: GOLD, h: "#c4582a", s: "#f0d8c8", S: "#fff0e4", k: "#2a1812", w: "#ffffff" } },
  near: [6, 9], far: [6, 9], aim: 0.9,
  chest: (b, p) => { for (let i = 0; i < 4; i++) { b.box(-1 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); b.box(4 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); } b.box(0 + p.x, p.sh + 2, 4, 1, GOLD); b.box(0 + p.x, p.sh + 6, 4, 1, GOLD); b.box(-1 + p.x, p.sh - 1, 5, 2, GOLD); b.box(-5 + p.x, p.hip - 1, 10, 1, GOLD); },
  low: (b, p) => { b.box(-3 + p.x * 0.4, p.hip + 1, 1, 13, GOLD); b.ball(-5 + p.x + p.sway, p.hip + 4, 2, 2, GOLD); b.box(-6 + p.x + p.sway, p.hip + 6, 1, 3, "#e8dcb8"); b.box(-4 + p.x + p.sway, p.hip + 6, 1, 4, "#e8dcb8"); },
  gun: (b, x, y, a, p) => { if (p.tag === "bell") { b.box(x - 2, y - 4, 8, 1, "#2a2630"); b.poly([[x - 2, y - 4], [x - 1, y - 8], [x + 5, y - 8], [x + 6, y - 4]], GOLD); b.box(x + 1, y - 10, 2, 2, "#fff0b0"); } else if (p.tag !== "push") keyGun(b, x, y, a); },
  cloak: {
    front: (b, p) => { b.poly([[-10 + p.x, p.sh + 1], [-8 + p.x, p.sh - 2], [-2 + p.x, p.sh - 1], [-3 + p.x, p.sh + 2]], GOLD); for (let i = 0; i < 3; i++) b.box(-9 + i * 2 + p.x, p.sh + 2, 1, 2, "#fff0b0"); },
  },
};
/** Carrinho de bagagem dourado do hotel: arco de latão, tapete vermelho e malas empilhadas. */
function cart(g: CanvasRenderingContext2D, x: number, ground: number, spin: number, a = 1) {
  const y = ground - 7, box = (u: number, v: number, w: number, h: number, c: string, c2: string) => { dot(g, x + u - 1, y - v - h - 1, w + 2, h + 2, "#17100f", a); dot(g, x + u, y - v - h, w, h, c, a); dot(g, x + u, y - v - h, w, 1, c2, a); dot(g, x + u + 3, y - v - h, 1, h, "#f0c04a", a); dot(g, x + u + w - 4, y - v - h, 1, h, "#f0c04a", a); };
  for (const s of [-19, 17]) { dot(g, x + s - 1, y - 38, 4, 38, "#17100f", a); dot(g, x + s, y - 38, 2, 38, GOLD, a); dot(g, x + s, y - 38, 1, 38, "#fff0b0", a); }
  for (let i = 0; i <= 38; i++) { const q = i / 38, h = Math.sin(q * Math.PI) * 9; dot(g, x - 19 + i, y - 40 - h, 2, 4, "#17100f", a); dot(g, x - 19 + i, y - 39 - h, 2, 2, i % 9 < 2 ? "#fff0b0" : GOLD, a); }
  dot(g, x - 2, y - 53, 4, 4, "#17100f", a); dot(g, x - 1, y - 52, 2, 2, "#fff0b0", a);
  box(-15, 1, 29, 10, "#8a4a2a", "#c8804a"); box(-12, 13, 21, 8, "#2f6a5a", "#6ab89a"); box(-7, 23, 14, 7, "#8a2038", "#d86a80");
  dot(g, x - 24, y - 1, 48, 5, "#17100f", a); dot(g, x - 23, y, 46, 1, "#d83a4a", a); dot(g, x - 23, y + 1, 46, 2, GOLD, a);
  for (const s of [-16, 15]) { oval(g, x + s, y + 5, 4, 4, "#17100f", a); oval(g, x + s, y + 5, 3, 3, GOLD, a); line(g, x + s - Math.cos(spin) * 3, y + 5 - Math.sin(spin) * 3, x + s + Math.cos(spin) * 3, y + 5 + Math.sin(spin) * 3, 1, "#6b3a20", a); }
}
export const doorman: HeroArt = hero({
  rig: doormanRig, tall: 40, wide: 9, muzzle: [24, -25], idle: [{}, {}, { lean: 2, head: [1, 1] }, { lean: 2, head: [1, 1] }],
  // fica com a garrucha na mão; só guarda para tocar a sineta e empurrar o carrinho
  ...fire(doormanRig, 2, 0.45, 0.3, 2, { near: [10, 2], aim: 0, far: [2, 9] }),
  cast: [{ tag: "bell", near: [9, 3], far: [6, -4] }, { tag: "bell", near: [9, 3], far: [11, 0] }, { tag: "bell", near: [9, 3], far: [8, -5] }, { tag: "push", near: [5, 5], far: [6, 4], lean: -3, spread: 1 }, { tag: "push", near: [14, 2], far: [12, 1], lean: 6, spread: 6, flare: 3 }, { tag: "push", near: [14, 1], far: [13, 0], lean: 6, spread: 6, flare: 3 }, { tag: "push", near: [12, 0], far: [12, -2], lean: 4, spread: 4 }, { tag: "push", near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, { tag: "push", near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, {}],
  special: { frames: 0, time: 1.8, hit: 0.95 },
  // tiros pesados que atravessam o inimigo
  shoot(fx, from, to) { repeat(fx, 2, 0.45, (n) => { flash(fx, from, GOLD, 7); const end = { x: to.x + 34, y: to.y + (to.y - from.y) * 0.2 + (n % 2 ? 3 : -2) }; fx.paint(0.24, (g, k) => { const x = from.x + (end.x - from.x) * k, y = from.y + (end.y - from.y) * k; line(g, Math.max(from.x, x - 26), y, x, y, 1, "#fff0b0", 0.6); line(g, Math.max(from.x, x - 13), y, x, y, 3, GOLD, 0.8); oval(g, x, y, 3, 3, "#fff0b0"); fx.glow(g, x, y, 18, GOLD, 0.7 * (1 - k * 0.5)); }); when(fx, 0.17, () => fx.burst(to.x, to.y, GOLD, 8, 65)); }); },
  begin(fx, { self, target }) {
    const s = self(); fx.paint(0.5, (g, k) => { for (let i = 0; i < 3; i++) oval(g, s.x + 14, s.y - 4, 5 + k * 20 + i * 4, 4 + k * 12 + i * 3, GOLD, (1 - k) * 0.8, 1); });
    // o carrinho aparece na frente dele, leva o empurrão e atravessa o palco
    let near = 0; later(fx, 0.4, 1.25, (g, k) => { const t = k * 1.25, go = Math.max(0, t - 0.32); near ||= Math.max(s.x + 50, (target()?.x ?? s.x + 90) - 20); const x = s.x + 38 + (near - s.x - 38) * (go / 0.23), a = Math.min(1, t * 8); if (x > fx.width + 40) return; if (go) for (let i = 0; i < 5; i++) dot(g, x - 30 - i * 9 - ((i * 5) % 7), s.ground - 6 - i * 8, 12 - i, 1, "#fff0b0", 0.6); fx.glow(g, x, s.ground - 26, 46, "#ffe08a", 0.45 * a); cart(g, x, s.ground + 3 - (go ? Math.abs(Math.sin(t * 30)) * 2 : 0), x * 0.25, a); });
  },
  strike(fx, _self, foes, main) { fx.shake(0.5); const all = (foes.length ? foes : main ? [main] : []).slice().sort((a, b) => a.x - b.x); all.forEach((f) => when(fx, Math.min(0.3, Math.max(0, f.x - all[0].x) / 400), () => { fx.toss(f.id, 18, 20, 0.55); boom(fx, f.x, f.y, 13, GOLD, "#ffffff"); fx.burst(f.x, f.y, "#ffe08a", 14, 110); fx.burst(f.x, f.ground, "#8a8594", 8, 60, { g: 160 }); })); },
});

// ---------- Nurse Harrow ----------

/** Seringa grande com soro aceso, amarelo para ferir e verde para curar, agulha comprida e argolas de tesoura atrás. */
const syringe = (serum: string, light: string) => sculpt([[-3, 0, 0, 0, 0.7, "#c9ced8"], [-4, -3, -6, -4, 0.6, "#a8b0bf"], [-6, -4, -7, -1, 0.6, "#a8b0bf"], [-7, -1, -4, -1, 0.6, "#a8b0bf"], [-4, 1, -7, 1, 0.6, "#a8b0bf"], [-7, 1, -6, 4, 0.6, "#a8b0bf"], [-6, 4, -4, 3, 0.6, "#a8b0bf"], [0, 0, 12, 0, 2.2, "#dce8ee"], [2, 0, 11, 0, 1.6, serum], [2, -1, 10, -1, 0.4, light], [13, 0, 14, 0, 1.3, "#a8b0bf"], [15, 0, 23, 0, 0.4, "#f4f8fc"]]);
const sting = syringe("#ffb02a", "#ffe8a0"), cure = syringe("#3ae06a", "#d0ffd8");
const c = { coat: "#eceaf0", trim: "#ffffff", lining: "#4ac8b8", hair: "#a83a26", streak: "#ffffff" };
const harrowRig: Rig = {
  hip: 19, sh: 27, w: 6, hw: 4.2, leg: 2, arm: 2.2, body: c.coat, sleeve: c.coat, hand: "#f0e0dc", pants: "#5a3a2a", shoe: "#6b4228", shoeW: 4,
  head: { rows: ["..wwwwwww..", ".wwwwrwwww.", ".wwwrrrwww.", ".hwwwrwwwh.", "hhhzhhhhhh.", "hhzhhsssss.", "hhzhkkskks.", ".hhhkwskws.", ".hhsksskss.", "..hssssss..", "...ssrrs...", "....sss...."], bare: ["...........", "...hhhhh...", "..hhhhhhh..", ".hhhhhhhhh.", "hhhzhhhhhh.", "hhzhhsssss.", "hhzhkkskks.", ".hhhkwskws.", ".hhsksskss.", "..hssssss..", "...ssrrs...", "....sss...."], colors: { w: c.coat, r: "#d83048", h: c.hair, z: c.streak, s: "#f0e0dc", k: "#1a1420" } },
  near: [9, 5], far: [-4, 12], aim: 0.05,
  back: (b, p) => { b.ball(-4 + p.x - p.sway * 0.3, p.sh - 4, 4, 5, "#a83a26", true); b.ball(-5 + p.x - p.sway * 0.5, p.sh + 1, 2.8, 2.6, "#8a2c1c"); },
  packCape: true,
  pack: (b, p) => { const s = p.sway, f = p.flare; b.poly([[-6 + p.x, p.sh], [5 + p.x, p.sh], [5 + s, p.hip + 11], [-13 + s - f, p.hip + 13]], c.lining); b.poly([[-6 + p.x, p.sh], [-2 + p.x, p.sh], [-6 + s, p.hip + 9], [-13 + s - f, p.hip + 13], [-10 + s - f * 0.5, p.sh + 9]], c.trim); /* gola altíssima */ b.poly([[-4 + p.x, p.sh + 3], [-13 + p.x, p.sh - 13], [-6 + p.x, p.sh - 8], [-3 + p.x, p.sh - 3]], c.trim); b.poly([[-4 + p.x, p.sh + 1], [-10 + p.x, p.sh - 9], [-6 + p.x, p.sh - 6]], c.lining, true); },
  low: (b, p) => { skirt(b, p, { c: c.coat, top: 4.6, w: 7, len: 11, hem: c.lining }); },
  chest: (b, p) => { b.box(-1 + p.x, p.sh, 5, 7, c.trim); b.box(1 + p.x, p.sh + 1, 1, 6, "#c9a45c"); belt(b, p, 4.6, "#6b4228"); },
  farItem: (b, x, y) => { b.box(x - 6, y + 1, 12, 9, "#0e0a12"); b.box(x - 5, y + 2, 10, 7, "#2a2430"); b.box(x - 5, y + 2, 10, 1, "#5a5264"); b.box(x - 1, y + 4, 3, 3, GOLD); b.box(x - 2, y - 1, 4, 2, "#0e0a12"); },
  gun: (b, x, y, a, p) => { (p.tag === "cure" ? cure : sting)(b, x, y, a); if (p.tag === "cure" && p.f % 2) b.box(turned(x, y, a)(23, 0)[0], turned(x, y, a)(23, 0)[1] - 1, 2, 2, "#d0ffd8"); },
  cloak: {
    front: (b, p) => { b.box(-6 + p.x, p.sh + 4, 4, 2, "#d83048"); b.poly([[3 + p.x, p.sh + 2], [10 + p.x, p.sh - 7], [8 + p.x, p.sh + 1]], c.trim); },
  },
};
const CURE = "#3ae06a";
/** Mira para o alto, na direção dos aliados; cada disparo dá um tranco. */
const dose = (k: number): Pose => ({ tag: "cure", near: [8 - k * 2, -1 - k], aim: -0.75 - k * 0.12, lean: -k, head: [0, -1], flare: 1 + k });
export const harrow: HeroArt = hero({
  rig: harrowRig, tall: 40, wide: 9, muzzle: muzzleOf(harrowRig, 23, [11, 3]), ...fire(harrowRig, 2, 0.38, 0.16, 2), close: [{ near: [2, 4], aim: 0, lean: -2 }, { near: [0, 4], aim: 0, lean: -3 }, { near: [13, 1], aim: 0, lean: 5, spread: 4 }, { near: [12, 2], aim: 0, lean: 5, spread: 4 }, { lean: 2 }, {}],
  // o soro troca de amarelo para verde, ela atira nos aliados e volta a lutar
  cast: [{ near: [5, 6], aim: -0.4 }, { near: [5, 5], aim: -0.7, head: [1, 1] }, { tag: "cure", near: [5, 5], aim: -0.7, head: [1, 1] }, dose(0), dose(1), dose(0), dose(1), dose(0), dose(1), dose(0), { tag: "cure", near: [6, 5], aim: -0.4 }, {}],
  special: { frames: 0, time: 1.8, hit: 0.85 },
  // dardos de seringa, um por vez
  shoot(fx, from, to) { repeat(fx, 2, 0.38, () => { fx.burst(from.x, from.y, "#ffb04a", 4, 30, { g: 60 }); fx.paint(0.14, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k; line(g, x - 4, y, x + 3, y, 1, "#f4f8fc"); line(g, x - 10, y, x - 4, y, 3, "#ff9a2a"); dot(g, x - 13, y - 2, 2, 5, "#c9ced8"); fx.glow(g, x - 7, y, 12, "#ff9a2a", 0.6); }); when(fx, 0.14, () => fx.burst(to.x, to.y, "#ffb04a", 8, 48)); }); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x - 4, to.y, "#ff9a2a", 8, 50, { g: 120 }); },
  begin(fx, { self, pals }) {
    later(fx, 0.12, 0.35, (g, k) => { const s = self(), x = s.x + 13, y = s.y - 14; fx.glow(g, x, y, 24, k < 0.4 ? "#ffb02a" : CURE, 1 - k); for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 5 + k * 13; dot(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 2, 2, i / 8 > k ? "#ffb02a" : CURE, 1 - k); } });
    // três rodadas de dardos verdes, um por aliado, em arco
    for (let n = 0; n < 3; n++) later(fx, 0.6 + n * 0.3, 0.25, (g, k) => { const s = self(), x0 = s.x + 17, y0 = s.y - 27; if (k < 0.3) fx.glow(g, x0, y0, 18, CURE, 1); for (const [j, p] of pals().entries()) { const at = (q: number): Pt => [x0 + (p.x - x0) * q, y0 + (p.y - y0) * q - Math.sin(q * Math.PI) * (20 + j * 6)], [x, y] = at(k), [u, v] = at(Math.max(0, k - 0.16)); line(g, u, v, x, y, 3, CURE); line(g, x, y, x + (x - u) * 0.3, y + (y - v) * 0.3, 1, "#f4f8fc"); fx.glow(g, x, y, 12, CURE, 0.7); } });
  },
  strike(fx, _self, _foes, _main, pals) { for (let n = 0; n < 3; n++) when(fx, n * 0.3, () => { for (const p of pals) { fx.burst(p.x, p.y, CURE, 6, 45); ring(fx, p.x, p.ground, 20, "#a8ffc0", 0.35); fx.paint(0.3, (g, k) => fx.glow(g, p.x, p.y, 28, CURE, 0.7 * (1 - k))); } heal(fx, pals, n % 2 ? "#d0ffd8" : CURE); }); },
});

// ---------- Seven ----------

const BOLT = "#7ac8ff";
/** Rifle: coronha, punho e apoio de madeira, pente reto embaixo, prato da bobina em cima e cano fino. */
const coilGun = sculpt([[-10, 3.6, -3, 0.4, 1.9, "#8a5232"], [-1, 2, -2, 5, 1, "#8a5232"], [4, 2, 5, 7, 1.5, "#4a4f46"], [-2, -1, 9, -1, 1.9, "#6c7264"], [0, -2.6, 9, -2.6, 0.4, "#a4aa98"], [8, 0.8, 13, 0.8, 1.1, "#8a5232"], [12, 2, 11.4, 4.6, 0.9, "#8a5232"], [9, -1.4, 21, -1.4, 0.8, "#8e9484"], [18, -3.4, 18, -2.4, 0.4, "#c8ccc0"], [2, -4.6, 4, -4.6, 1.2, "#c0c4b8"], [21, -1.4, 22, -1.4, 0.6, "#5a5e54"]]);
const sevenRig: Rig = {
  hip: 16, sh: 27, w: 7.4, hw: 4.8, leg: 2.7, arm: 2.7, body: "#d8d4c8", sleeve: "#4a4654", hand: "#2a2832", pants: "#d07a34", shoe: "#2a2832",
  head: { x: -6, rows: ["...i.......i.......i..", "...w.......w.......w..", "...m.......m.......m..", ".mmMMMMMMMmmmmmmmmmmm.", "mMMMmmmmmmmmmmmmmmmmmm", "yddddddddddddddddddddy", ".....kkkkkkkkkkk......", "......kkkkkkkkk.......", "......kyyykkyyy.......", "......kkkkkkkkk.......", "......kyyyyyyyk.......", "......kykykyky........", "......kkkkkkk........."], bare: ["......................", "......................", "......................", ".......kkkkkkk........", "......kkkkkkkkk.......", ".....kkkkkkkkkkk......", ".....kkkkkkkkkkk......", "......kkkkkkkkk.......", "......kyyykkyyy.......", "......kkkkkkkkk.......", "......kyyyyyyyk.......", "......kykykyky........", "......kkkkkkk........."], colors: { i: "#ffe9a0", w: "#b8863a", m: "#566a60", M: "#b0c8b8", d: "#2a3630", y: "#ffd84a", k: "#1f1b26" } },
  near: [9, 6], far: [8, 7], grip: 9, aim: 0.08,
  back: (b, p) => { for (const [u, l] of [[-7, 13], [-5, 10]]) b.limb(u + p.x, p.sh + 4, u - 2 + p.sway - p.flare, p.sh + 4 + l, 0.6, 0.5, "!#c8482e"); },
  chest: (b, p) => { for (let i = 0; i < 3; i++) b.box(-5 + p.x, p.sh + 1 + i * 3, 11, 1, "#2a2832"); b.box(0 + p.x, p.sh + 3, 5, 4, "#e8e0c4"); b.box(1 + p.x, p.sh + 4, 3, 1, "#2a2832"); b.box(3 + p.x, p.sh + 5, 1, 1, "#2a2832"); b.limb(-4 + p.x, p.sh + 1, -2 + p.x, p.hip, 0.8, 0.8, "!#d83a34"); belt(b, p, 5, "#2a2832"); },
  low: (b, p) => { b.box(-6 + p.sway, -4, 2, 2, "#a8b0bf"); b.box(-9 + p.sway, -2, 2, 1, "#a8b0bf"); b.box(-11 + p.sway, -1, 2, 1, "#a8b0bf"); },
  cap: (b, p) => { if (p.f % 4 === 1 || p.tag) { b.box(p.x - 1, p.sh - 11, 2, 1, "#ffffff"); b.box(p.x + 1, p.sh - 12, 2, 1, BOLT); b.box(p.x + 6, p.sh - 11, 2, 1, "#ffffff"); } },
  gun: (b, x, y, a, p) => { if (p.tag !== "storm") coilGun(b, x, y, a); },
  cloak: {
    front: (b, p) => { b.ball(-6 + p.x, p.sh + 2, 4, 3.4, "#7a8a80", true); b.box(-8 + p.x, p.sh, 2, 1, "#e0f0e4"); },
  },
};
const bones = (c: string) => (c === "#ffe04a" ? "#ffffff" : mix(c, "#0a1a3a", 0.85));
const storm = (i: number): Pose => ({ tag: "storm", near: [-10, -3 - (i % 2)], far: [11, -4 + (i % 2)], spread: -1, flare: 3, ...(i % 3 === 2 && { tint: bones }) });
export const seven: HeroArt = hero({
  rig: sevenRig, tall: 39, wide: 11, muzzle: muzzleOf(sevenRig, 22, [11, 4]), ...fire(sevenRig, 3, 0.084, 0.1, 1, {}, { bursts: 2, rest: 0.26 }),
  cast: [{ tag: "storm", dy: 3, near: [3, 6], far: [4, 6] }, { tag: "storm", near: [-6, 3], far: [8, 3] }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(storm), { tag: "storm", dy: 1, near: [2, 7], far: [5, 7] }],
  special: { frames: 0, time: 2, hit: 0.95 }, travel: (t) => ({ x: 0, y: 24 * Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (1.95 - t) / 0.3)) }),
  // rajadas de três balas eletrificadas
  shoot(fx, from, to) { repeat(fx, 2, 0.512, () => { bullet(fx, from, to, BOLT, { n: 3, gap: 0.084, spread: 2, tail: 14, w: 2, flash: 5 }); repeat(fx, 3, 0.084, (i) => fx.paint(0.13, (g, k) => { const x = from.x + (to.x - from.x) * k; zap(g, x - 14, from.y + (to.y - from.y) * k, x + 2, from.y + (to.y - from.y) * k, BOLT, 0.8, i + Math.floor(k * 4)); fx.glow(g, x, from.y + (to.y - from.y) * k, 14, BOLT, 0.7); })); }); },
  begin(fx, { self }) { fx.paint(1.8, (g, k) => { const s = self(), q = Math.min(1, k * 3), a = Math.min(1, (1 - k) * 6) * 0.85; for (let i = 0; i < 9; i++) oval(g, s.x - 44 * q + i * 11 * q, s.y - 34 + Math.sin(i * 2.1 + k * 9) * 3, 13 * q + (i % 3) * 2, 7 * q, i % 2 ? "#2c3654" : "#3c4a70", a); if (Math.floor(k * 22) % 3 === 0) fx.glow(g, s.x, s.y - 34, 50, BOLT, 0.7 * a); }, "under"); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 4; i++) { all.forEach((f, j) => later(fx, i * 0.17 + j * 0.04, 0.15, (g, k) => { zap(g, self.x + 10 + j * 8, self.y - 32, f.x, f.ground, BOLT, 1 - k * 0.6, i * 3 + j + Math.floor(k * 3)); fx.glow(g, f.x, f.ground - 8, 34, BOLT, 1 - k); })); when(fx, i * 0.17, () => { fx.shake(0.25); for (const f of all) fx.burst(f.x, f.ground - 6, "#dff2ff", 5, 80); }); } },
});

// ---------- Violet ----------

const PAINT = "#7a4af0", DROPS = ["#8a3af0", "#c82aa8", "#f02a50"];
/** Gota deitada: redonda na frente e com a ponta para trás. */
const drop = (g: CanvasRenderingContext2D, x: number, y: number, a: number, c: string) => { const ux = Math.cos(a), uy = Math.sin(a); for (const [r, col] of [[1.3, "#1a0620"], [1, c], [0.45, mix(c, "#ffffff", 0.6)]] as const) for (let i = 0; i <= 14; i++) { const q = i / 14, w = 7 * r * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62) ** 1.6 * (q > 0.8 ? Math.sqrt(1 - ((q - 0.8) / 0.22) ** 2) : 1), d = -15 * r + q * 22 * r; oval(g, x + ux * d, y + uy * d, Math.max(0.5, w * 0.8), Math.max(0.5, w), col); } dot(g, x + ux * 2 - 1, y + uy * 2 - 4, 3, 2, "#ffffff"); };
const bigBrush = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); b.limb(...p(-13, 0), ...p(12, 0), 1.8, 1.8, "!#140d18"); b.limb(...p(-13, 0), ...p(-1, 0), 0.9, 0.9, "!#4a3ac8"); b.limb(...p(-1, 0), ...p(11, 0), 0.9, 0.9, "!#8a5af0"); b.limb(...p(11, 0), ...p(14, 0), 2, 2.4, "#c9ced8"); b.limb(...p(14, 0), ...p(20, 0), 3, 1.4, "#f6f2ec", true); b.limb(...p(19, 0), ...p(23, 0), 1.8, 0.5, `!${PAINT}`); };
const violetRig: Rig = {
  hip: 17, sh: 28, w: 5.4, hw: 4, leg: 2.1, arm: 2.6, body: "#f6f2ec", sleeve: "#f6f2ec", hand: "#f4d8c8", pants: "#f4d8c8", shin: "#6b3e28", shoe: "#5a3220", shoeW: 4,
  head: { rows: ["..rrrrrr...", ".rrRRrrrrr.", "rrRrrrrrrrr", ".hhhhhhhh..", ".hhhhsssh..", ".hhhkssks..", ".hhswsswS..", ".hhsssssS..", "..hdsppss..", "...dssss..."], bare: ["..hhhhhh...", ".hhhhhhhh..", ".hhhhhhhh..", ".hhhhhhhh..", ".hhhhsssh..", ".hhhkssks..", ".hhswsswS..", ".hhsssssS..", "..hdsppss..", "...dssss..."], colors: { r: "#d82a38", R: "#ff7a80", h: "#26305e", s: "#f4d8c8", S: "#ffeee4", k: "#1a1a34", w: "#ffffff", p: "#c84a5a", d: "#c49a88" } },
  near: [6, 7], far: [5, 10], aim: -1,
  // trança comprida com a fita na ponta
  back: (b, p) => { for (let i = 0; i < 4; i++) b.ball(-5 - i * 1.3 + p.x - p.sway * i * 0.3, p.sh - 1 + i * 4, 1.9 - i * 0.2, 2.2, "#26305e", true); b.box(-11 + p.x - p.sway, p.sh + 15, 3, 2, "#3ac8c0"); },
  low: (b, p) => { b.poly([[-2 + p.x, p.hip - 2], [5 + p.x, p.hip - 2], [6 + p.sway, p.hip + 7], [-3 + p.sway, p.hip + 7]], "#7a2a4a"); b.poly([[-3 + p.sway * 0.7, p.hip + 4], [6 + p.sway * 0.7, p.hip + 4], [6 + p.sway, p.hip + 8], [-3 + p.sway, p.hip + 8]], "#2a2c5a", true); },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh + 2], [5 + p.x, p.sh + 2], [5 + p.x, p.hip], [-2 + p.x, p.hip]], "#d82a38"); b.box(3 + p.x, p.sh, 1, 3, "#d82a38"); },
  farItem: (b, x, y) => b.box(x - 2, y - 2, 4, 1, "#3ac8c0"), gun: bigBrush,
};
export const violet: HeroArt = hero({
  rig: violetRig, tall: 39, wide: 9, muzzle: [24, -25], idle: [{ far: [12, -1] }, { far: [12, -2] }, {}, {}],
  far: [{ near: [-2, -5], aim: -1.7, lean: -2 }, { near: [-3, -7], aim: -2, lean: -3 }, { near: [11, 1], aim: 0.1, lean: 3, spread: 3 }, { near: [10, 4], aim: 0.5, lean: 3, spread: 3 }, { near: [8, 6], aim: 0 }, {}], close: swing(),
  // três pinceladas largas, uma gota pesada em cada uma
  cast: [{ near: [-3, -5], aim: -2, lean: -2 }, { near: [-4, -8], aim: -2.4, lean: -3, spread: 1 }, { near: [12, 0], aim: 0, lean: 4, spread: 4 }, { near: [9, 8], aim: 1, lean: 3, spread: 4 }, { near: [12, -1], aim: -0.2, lean: 4, spread: 4 }, { near: [-3, -8], aim: -2.3, lean: -2, spread: 2 }, { near: [12, 0], aim: 0, lean: 5, spread: 5 }, { near: [11, 5], aim: 0.6, lean: 5, spread: 5 }, { near: [10, 6], aim: 0.6, lean: 3, spread: 4 }, { near: [8, 6], aim: 0.2, lean: 2, spread: 3 }, { near: [8, 6], aim: 0, spread: 2 }, { spread: 1 }, {}],
  special: { frames: 0, time: 1.95, hit: 0.95 },
  // um respingo grande de tinta que escorre no alvo
  shoot(fx, from, to) { orb(fx, from, to, { c: PAINT, r: 4, time: 0.15, boom: 9, draw: (g, x, y, k) => { for (let i = 1; i < 6; i++) oval(g, x - i * 5, y + Math.sin(k * 14 + i * 2) * 3, Math.max(1, 3 - i * 0.4), Math.max(1, 2 - i * 0.2), i % 2 ? "#4a3ac8" : PAINT, 0.9); oval(g, x, y, 5, 4, PAINT); dot(g, x - 2, y - 2, 3, 1, "#d8c8ff"); } }); later(fx, 0.15, 0.8, (g, k) => { for (let i = 0; i < 6; i++) { const a = i * 1.05; dot(g, to.x + Math.cos(a) * 9 - 2, to.y + Math.sin(a) * 8, 4, 3 + Math.round(k * (4 + (i % 3) * 5)), i % 2 ? PAINT : "#4a3ac8", (1 - k) * 0.9); } }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 20, PAINT, { w: 5 }); fx.burst(to.x, to.y, PAINT, 10, 55, { g: 120 }); },
  // as gotas ondulam até o inimigo: roxa, magenta e vermelha
  begin(fx, { self, target }) {
    let last: ReturnType<typeof target>; dim(fx, 1.6, "#1a0618", 0.4);
    DROPS.forEach((c, i) => { let x0 = 0, y0 = 0; later(fx, 0.33 + i * 0.3, 0.62, (g, k) => { const s = self(); last = target() ?? last; if (!last) return; if (!x0) { x0 = s.x + 26; y0 = s.y - 4; } const to = last, at = (q: number): Pt => [x0 + (to.x - x0) * q, y0 + (to.y - y0) * q + Math.sin(q * 9.42) * 13 * (i % 2 ? -1 : 1) * Math.min(1, (1 - q) * 4)]; for (let j = 1; j < 9; j++) { const [u, v] = at(Math.max(0, k - j * 0.035)); oval(g, u, v, Math.max(1, 4 - j * 0.4), Math.max(1, 3 - j * 0.3), DROPS[(i + (j > 4 ? 1 : 0)) % 3], 0.6 - j * 0.06); } const [x, y] = at(k), [u, v] = at(Math.min(1, k + 0.02)); drop(g, x, y, Math.atan2(v - y, u - x), c); fx.glow(g, x, y, 24, c, 0.7); }); });
  },
  strike(fx, _self, _foes, main) { if (!main) return; DROPS.forEach((c, i) => when(fx, i * 0.3, () => { const x = main.x, y = main.y + (i - 1) * 4; fx.shake(0.35); boom(fx, x, y, 16 + i * 3, c, "#ffd8f0"); fx.toss(main.id, 7, 4, 0.25); fx.burst(x, y, c, 14, 95, { g: 170 }); fx.paint(0.6, (g, k) => { const q = Math.min(1, k * 7), a = Math.min(1, (1 - k) * 3); for (let j = 0; j < 9; j++) { const t = j * 0.7 + i, d = (14 + ((j * 5) % 11)) * q; oval(g, x + Math.cos(t) * d, y + Math.sin(t) * d * 0.8 + k * k * 14, 3, 2 + Math.round(k * 3), j % 3 ? c : DROPS[(i + 1) % 3], a); } }); })); },
});

// ---------- Haze ----------

/** Submetralhadora cinza com silenciador grosso e redondo. */
const silenced = sculpt([[-1, 1, -2, 3.6, 1, "#2a2832"], [2.4, 1, 2.4, 4.4, 0.9, "#3a3844"], [-1, -1, 4, -1, 1.4, "#5a5868"], [5, -1, 11, -1, 1.8, "#7c7a8c"], [6, -2.4, 10.5, -2.4, 0.4, "#c0becc"], [8.5, -2.4, 8.5, 0.4, 0.4, "#4a4856"]]);
const hazeRig: Rig = {
  hip: 17, sh: 27, w: 6, hw: 4.4, leg: 2.7, arm: 2.3, body: "#23202c", sleeve: "#cf7d2e", fore: "#1d1b26", hand: "#1d1b26", pants: "#26232f", shoe: "#17151d", shoeW: 4,
  head: { rows: ["...hhhhh...", "..hhHhhhhh.", ".hhHhhhhhh.", ".hhhhkkgkg.", ".hhkkkkgkk.", ".hkkkkgkgk.", "..kyykkyyk.", "..kyYkkyYk.", "..kkkkkkkk.", "...kkkkkk..", "....kkkk..."], colors: { h: "#17141e", H: "#4a4460", k: "#38324a", g: "#e8a83a", y: "#ffd24a", Y: "#fff6c8" } },
  near: [9, 9], far: [11, -3], aim: 0.05,
  // cabelo que vira fumaça
  back: (b, p) => { const f = p.f % 4; for (const [i, [dx, dy, r]] of ([[-4, -9, 3.4], [-8, -11, 3], [-12, -10 - f, 2.2], [-15 - f, -13, 1.4]] as const).entries()) b.ball(dx + p.x - p.flare * i * 0.4, p.sh + dy, r, r * 0.8, i % 2 ? "#2a2638" : "#1d1928"); b.box(-18 - f + p.x, p.sh - 12 + f, 2, 1, "#4a4460"); },
  low: (b, p) => { b.ball(-3 + p.x * 0.4, p.hip + 4, 3.6, 4, "#26232f"); b.ball(3 + p.x * 0.4, p.hip + 4, 3.4, 4, "#2f2b3a"); b.box(-5 + p.x * 0.4, p.hip + 1, 1, 8, "#e8702a"); },
  chest: (b, p) => { b.box(1 + p.x, p.sh, 4, 3, "#cf7d2e"); b.box(2 + p.x, p.sh + 2, 2, 4, "#0f0d14"); for (let i = 0; i < 3; i++) b.box(-4 + i * 2 + p.x, p.sh + 4, 1, 3, "#c9ced8"); belt(b, p, 5, "#0f0d14", "#e8a83a"); },
  farItem: (b, x, y, p) => { if (p.tag !== "k" && p.tag !== "none") silenced(b, x, y, p.aim * 0.6); },
  gun: (b, x, y, a, p) => { if (p.tag === "k") blade({ len: 10, c: "#fff6d8", hilt: "#e8a83a", r: 0.8 })(b, x, y, a); else if (p.tag !== "none") silenced(b, x, y, a); },
};
export const haze: HeroArt = hero({
  rig: hazeRig, tall: 38, wide: 10, muzzle: [20, -23],
  ...volley<Pose>(8, 0.105, { ready: { near: [9, 9], far: [12, -3], aim: 0 }, shot: (i) => (i % 2 ? [{ near: [7, 9], far: [12, -3], aim: 0 }, { near: [9, 9], far: [12, -3], aim: 0 }] : [{ near: [9, 9], far: [10, -3], aim: 0 }, { near: [9, 9], far: [12, -3], aim: 0 }]), end: {} }), close: swing({ tag: "k", far: [-3, 7] }),
  // guarda as armas, saca a adaga e arremessa
  cast: [{ tag: "k", near: [4, 6], far: [-3, 7], aim: -0.5, dy: 1 }, { tag: "k", near: [-4, -6], far: [6, 4], aim: -2, lean: -2 }, { tag: "k", near: [-6, -8], far: [8, 3], aim: -2.4, lean: -3, spread: 2, flare: 1 }, { tag: "none", near: [13, -2], far: [-4, 6], lean: 4, spread: 5, flare: 3 }, { tag: "none", near: [13, 1], far: [-4, 6], lean: 4, spread: 5, flare: 3 }, { tag: "none", near: [11, 4], far: [-3, 7], lean: 3, spread: 4 }, { tag: "none", near: [8, 6], far: [-1, 8], lean: 1, spread: 2 }, { spread: 1 }, {}],
  special: { frames: 0, time: 1.3, hit: 0.66 },
  // as duas armas se revezam, com clarão pequeno por causa do silenciador
  shoot(fx, from, to) { repeat(fx, 8, 0.105, (i) => bullet(fx, { ...from, x: from.x + (i % 2 ? 0 : 5), y: from.y - (i % 2 ? 0 : 3) }, { ...to, y: to.y + Math.sin(i * 2.7) * 4 }, "#ffd27a", { flash: 2, tail: 14 })); casings(fx, from, 8, 0.105, 14); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, "#ffe6a0"); fx.burst(to.x, to.y, "#ffd24a", 6, 50); },
  begin(fx, { self, target }) { let x0 = 0, y0 = 0; later(fx, 0.44, 0.22, (g, k) => { const s = self(), t = target(); if (!t) return; if (!x0) { x0 = s.x + 18; y0 = s.y - 8; } const x = x0 + (t.x - x0) * k, y = y0 + (t.y - y0) * k, a = k * 19; for (let i = 1; i < 6; i++) dot(g, x - i * 6, y - (t.y - y0) * i * 0.03, 4, 1, i % 2 ? "#b08aff" : "#fff6d8", 0.9 - i * 0.15); line(g, x - Math.cos(a) * 2, y - Math.sin(a) * 2, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 2, "#fff6d8"); line(g, x - Math.cos(a) * 6, y - Math.sin(a) * 6, x - Math.cos(a) * 2, y - Math.sin(a) * 2, 2, "#e8a83a"); fx.glow(g, x, y, 20, "#b08aff", 0.8); }); },
  // fumaça roxa do sono; o motor segura o inimigo dormindo
  strike(fx, _self, _foes, main) { if (!main) return; fx.shake(0.2); cut(fx, main.x, main.y, 26, 0.4, "#fff6d8"); fx.burst(main.x, main.y, "#ffd24a", 8, 70); fx.paint(0.9, (g, k) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + k * 2, r = 6 + k * 18; oval(g, main.x + Math.cos(a) * r, main.y - 4 + Math.sin(a) * r * 0.6 - k * 8, 5 * (1 - k) + 1, 4 * (1 - k) + 1, i % 2 ? "#8a6ae0" : "#5a48a8", 0.6 * (1 - k)); } }); ring(fx, main.x, main.ground, 26, "#b08aff"); },
});

import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, blade, bullet, casings, dash, dim, dot, figure, fire, fist, flash, heal, hero, later, launcher, line, muzzleOf, orb, oval, repeat, ring, sculpt, shell, skirt, slam, slash, stamp, swing, volley, when, zap, type HeroArt, type Pose, type Rig } from "./kit";

// ---------- Baba ----------

const TEA = "#c8742a";
/** Xícara de chá branca com friso dourado; o ângulo vira a xícara na hora de jogar. */
const teacup = (b: Brush, x: number, y: number, a: number, full: boolean) => {
  const p = turned(x + 2, y, a), at = (u: number, v: number): Pt => p(u, v);
  b.poly([at(-5, -8), at(6, -8), at(5, -1), at(3, 2), at(-2, 2), at(-4, -1)], "#140d18", true); b.limb(...at(-5, -5), ...at(-6, -2), 1.2, 1.2, "!#140d18");
  b.poly([at(-4, -7), at(5, -7), at(4, -1), at(2, 1), at(-1, 1), at(-3, -1)], "#fbf6ea", true); b.limb(...at(-5, -5), ...at(-6, -2), 0.5, 0.5, "!#e8c04a");
  b.limb(...at(-4, -7), ...at(4, -7), 0.5, 0.5, full ? `!${TEA}` : "!#d8d0c0"); b.limb(...at(-3, -4), ...at(4, -4), 0.4, 0.4, "!#e8c04a"); b.limb(...at(3, -6), ...at(2, 0), 0.5, 0.5, "!#d0c6d8");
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
  hip: 22, sh: 29, w: 5.6, hw: 4.6, leg: 2, arm: 2, reach: 14, noLegs: true, body: "#54486e", sleeve: "#54486e", hand: "#e8dcd0", pants: "#5a3c2a", shoe: "#3a2a22",
  head: { x: 1, y: 1, rows: ["...rrrrr...", "..rRRrrrr..", ".rrRrrrrrr.", ".rrwwwwwww.", "wwwssssssw.", "wwyyysyyyw.", "wwyWWsyWWw.", "wwyWWsyWWw.", ".wssssnsss.", "..wsskkss..", "....sss...."], colors: { r: "#b82a3c", R: "#f06a72", w: "#eeeaf0", s: "#e8b0a0", y: "#8a6440", W: "#fbffe8", n: "#d8887a", k: "#8a3a3a" } },
  near: [13, 5], far: [6, 10], aim: 0,
  back: (b, p) => {
    const y = p.hip + 2, run = p.run ? p.f : -1, floor = p.lift;
    const step = (d: number): Pt => run < 0 ? [0, 0] : [Math.sin(((run + d) / 6) * 6.283) * 5, Math.max(0, Math.cos(((run + d) / 6) * 6.283)) * 4];
    const [ax, ay] = step(3), kick = p.tag === "kick";
    hen(b, 7, y + 2, kick ? 20 : 9 + ax + (p.tag === "st1" ? 6 : 0), (kick ? -13 : floor - ay) - (p.tag === "st1" ? 9 : 0), "#2f6a44");
    // encosto e assento de ripas
    b.limb(-11, y, -13, y - 15, 1.2, 1.2, "#2f6a44", true); for (let i = 0; i < 3; i++) b.limb(-13 - i * 0.2, y - 5 - i * 4, 8, y - 5 - i * 4, 1.1, 1.1, "#4aa868", true);
    if (p.f % 4 < 3 && !p.lift && !p.run) b.map(-18, y - 23 - (p.f % 4 === 1 ? 1 : 0), PIGEON, PIG);
  },
  low: (b, p) => { const y = p.hip + 2, run = p.run ? p.f : -1, bx = run < 0 ? 0 : Math.sin((run / 6) * 6.283) * 5, by = run < 0 ? 0 : Math.max(0, Math.cos((run / 6) * 6.283)) * 4; b.poly([[-6 + p.x, p.hip - 2], [5 + p.x, p.hip - 2], [9, y + 3], [7 + p.sway, y + 7], [3, y + 5], [-1 + p.sway, y + 7], [-6, y + 3]], "#6b4a34"); b.limb(-13, y + 1, 10, y + 1, 1.3, 1.3, "#5ac07c", true); hen(b, -8, y + 2, -7 + bx + (p.tag === "st0" ? 6 : 0), p.lift - by - (p.tag === "st0" ? 9 : 0), "#3a8a58"); },
  front: (b, p) => { b.limb(-4 + p.x, p.sh + 1, 5 + p.x, p.sh + 1, 1.5, 1.5, "#b82a3c", true); b.limb(1 + p.x, p.sh + 2, -4 + p.x, p.sh + 6, 1.4, 2, "#b82a3c", true); b.limb(1 + p.x, p.sh + 2, 6 + p.x, p.sh + 6, 1.4, 2, "#b82a3c", true); b.ball(1 + p.x, p.sh + 2, 1.5, 1.5, "!#f06a72"); },
  gun: (b, x, y, a, p) => { teacup(b, x, y, a, p.tag !== "empty"); if (p.tag === "tea") { b.box(x + 1, y - 10 - (p.f % 2), 1, 2, "#e4eaf0"); b.box(x + 3, y - 12 + (p.f % 2), 1, 2, "#e4eaf0"); } },
  farItem: saucer,
};
const tall = (n: number, o: Pose = {}): Pose => ({ lift: n, near: [8, 7], aim: 0.6, ...o });
export const baba: HeroArt = hero({
  rig: babaRig, tall: 39, wide: 13, muzzle: [19, -28],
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
const iceGun = launcher("#4a7ab8", "#a8d0f0", FROST);
const kelvinRig: Rig = {
  hip: 13, sh: 24, w: 9.4, hw: 6.6, leg: 3.1, arm: 3.4, body: "#4a7ab8", sleeve: "#4a7ab8", hand: "#8ab0d0", pants: "#34568c", shin: "#d8d4cc", shoe: "#b8b2a6", shoeW: 7,
  head: { rows: ["...ooooo...", "..ooOOooo..", ".ooOoooooo.", ".oooossss..", ".ooskssks..", ".oosswssw..", ".oosssssss.", ".oooooooooo", ".oooossoooo", "..ooooooooo", "...oooOooo.", "....ooooo.."], colors: { o: "#d8602a", O: "#ff9a5a", s: "#a8c4dc", k: "#17264a", w: "#ffffff" } },
  near: [10, 6], far: [8, 7], grip: 8, aim: 0.08,
  // a criatura do mar nas costas, com desenhos acesos
  back: (b, p) => { const x = -10 + p.x, y = p.sh + 3, on = p.f % 2 ? "#c8fbff" : "#4ae0f0"; b.ball(x, y, 8, 10, "#1f3468", true); b.limb(x - 5, y + 7, x - 9 - p.sway, y + 15, 2.4, 1, "#1f3468", true); b.box(x - 4, y - 5, 4, 1, on); b.box(x - 5, y - 4, 1, 4, on); b.box(x - 4, y + 1, 5, 1, on); b.box(x, y - 2, 1, 3, on); b.box(x - 3, y + 5, 2, 2, on); b.box(x + 1, y - 8, 2, 1, on); },
  chest: (b, p) => { b.box(1 + p.x, p.sh + 2, 1, 10, "#28487c"); b.limb(-5 + p.x, p.sh + 2, 6 + p.x, p.hip - 2, 0.8, 0.8, "!#6b4830"); belt(b, p, 7, "#6b4830", "#c9ced8"); b.box(-6 + p.x, p.hip + 1, 4, 4, "#8a5a3a"); b.box(3 + p.x, p.hip + 1, 2, 4, FROST); },
  front: (b, p) => { for (const [dx, dy, r] of [[-8, 2, 4], [-4, 0, 3.6], [-9, 6, 3], [1, 0, 2.8]]) b.ball(dx + p.x, p.sh + dy, r, r * 0.9, "#eef0f2"); b.box(-9 + p.x, p.sh + 1, 2, 1, "#a8aab4"); b.box(-5 + p.x, p.sh + 2, 2, 1, "#a8aab4"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free") iceGun(b, x, y, a); },
};
export const kelvin: HeroArt = hero({
  rig: kelvinRig, tall: 36, wide: 13, muzzle: muzzleOf(kelvinRig, 17, [12, 4]), ...fire(kelvinRig, 3, 0.26, 0.22, 2),
  cast: [{ tag: "free", near: [2, 4], far: [2, -8], lean: -2 }, { tag: "free", near: [0, 5], far: [-2, -13], lean: -3, spread: 1 }, { tag: "free", near: [0, 5], far: [-2, -14], lean: -3, spread: 1 }, { tag: "free", near: [6, 10], far: [8, 15], lean: 5, dy: 6, spread: 5 }, { tag: "free", near: [6, 10], far: [8, 15], lean: 5, dy: 6, spread: 5 }, { tag: "free", near: [6, 10], far: [8, 14], lean: 4, dy: 5, spread: 5 }, { tag: "free", near: [6, 9], far: [7, 12], lean: 3, dy: 3, spread: 4 }, {}, {}],
  special: { frames: 0, time: 1.8, hit: 0.7 },
  shoot(fx, from, to) { repeat(fx, 3, 0.26, () => { flash(fx, from, FROST, 5, "#ffffff"); orb(fx, from, to, { c: FROST, r: 3, time: 0.2, arc: 3, boom: 8, draw: (g, x, y, k) => { for (let i = 1; i < 5; i++) dot(g, x - 4 - i * 4, y + Math.sin(k * 30 + i) * 2, 1, 1, "#e8faff", 1 - i * 0.2); oval(g, x, y, 4, 4, "#3a8ac8"); oval(g, x, y, 3, 3, FROST); dot(g, x - 2, y - 2, 2, 2, "#ffffff"); } }); }); later(fx, 0.2, 0.7, (g, k) => { for (let i = 0; i < 5; i++) dot(g, to.x - 9 + i * 4, to.ground - 3 - (i % 2) * 2, 3, 3 + (i % 2) * 2, "#c8f2ff", (1 - k) * 0.9); }); },
  strike(fx, self, foes, _main, pals) {
    fx.shake(0.35); fx.burst(self.x + 14, self.ground, "#dff6ff", 18, 90, { g: 180 }); const xs = pals.map((p) => p.x), x0 = Math.min(...xs, self.x) - 24, x1 = Math.max(...xs, self.x) + 24, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, base = Math.max(...pals.map((p) => p.ground), self.ground) + 3;
    fx.paint(1.15, (g, k) => { const q = Math.min(1, k * 5), a = Math.min(1, (1 - k) * 4), h = 62 * q; for (let j = 0; j < h; j += 1) { const w = rx * Math.sqrt(1 - (j / 62) ** 2); dot(g, cx - w, base - j, Math.round(w * 2), 1, "#7fd0f4", 0.17 * a); dot(g, cx - w, base - j, 2, 1, "#e8faff", 0.9 * a); dot(g, cx + w - 2, base - j, 2, 1, "#e8faff", 0.9 * a); } for (let i = 0; i < 5; i++) { const t = -0.8 + i * 0.4; line(g, cx + Math.sin(t) * rx * 0.96, base - Math.cos(t) * 60 * q, cx + Math.sin(t * 0.6) * rx * 0.8, base - Math.cos(t) * 38 * q, 1, "#c8f2ff", 0.6 * a); } if (!fx.calm) for (let i = 0; i < 14; i++) dot(g, x0 + ((i * 37 + k * 30) % (rx * 2)), base - 56 + ((i * 23 + k * 90) % 54), 1, 1, "#ffffff", a); });
    for (const f of foes) shell(fx, f, "#a8e4ff", 1); heal(fx, pals, "#c8f8ff");
  },
});

// ---------- Vyper ----------

const BOLA = "#ffe84a";
/** Carabina curta e escura com a boca do cano em forma de mandíbula. */
const vyperGun = sculpt([[-7, 3, -1, 0, 1.6, "#5a3420"], [1, 2.4, 4, 3.8, 0.5, "#8a8794"], [-1, -1, 7, -1, 1.9, "#6b4428"], [7, -1, 15, -1, 1.3, "#6a6674"], [8, 1, 12, 1, 0.8, "#6b4428"], [15, -1, 17, -1, 2.1, "#565260"], [17, -3, 20, -4, 0.9, "#a8a4b2"], [17, 1, 20, 2, 0.9, "#a8a4b2"], [20, -2.6, 20, -2.6, 0.4, "#ffffff"], [20, 0.6, 20, 0.6, 0.4, "#ffffff"], [16, -3.6, 16, -3.6, 0.6, BOLA]]);
const vyperRig: Rig = {
  hip: 14, sh: 22, w: 6, hw: 4.6, leg: 2.5, arm: 2.2, body: "#8ad03a", sleeve: "#8ad03a", hand: "#23202a", pants: "#8a3f2e", shin: "#8ad03a", shoe: "#5a9a2a",
  // o pescoço de cobra sobe e joga a cabeça para a frente
  head: { x: 9, y: -6, rows: ["o....k...k...", "ko...kgggkg...", "gkkogggggggg..", "gggggyyggggg", "gkggYkkgggkg", "ggggggggggggg", "wgkkkkkkkkkk", ".wwwwtwtwtw.", "..wwwwwwww.."], colors: { g: "#8ad03a", k: "#2a4a1a", y: "#ffe04a", Y: "#fff6b0", w: "#f0f4d8", t: "#ffffff", o: "#ff9a2a" } },
  near: [9, 6], far: [8, 7], grip: 8, aim: 0.06,
  back: (b, p) => { const s = p.sway * 1.6; b.limb(-3 + p.x, p.hip, -13 + s * 0.5, p.hip + 7, 3, 2.2, "#8ad03a", true); b.limb(-13 + s * 0.5, p.hip + 7, -24 + s, p.hip + 3, 2.2, 0.8, "#7ac02e", true); for (let i = 0; i < 3; i++) b.box(-9 - i * 5 + s * 0.6, p.hip + 5 + (i % 2), 2, 2, "#4a7a1e"); },
  chest: (b, p) => { const hx = 7 + p.x; b.limb(1 + p.x, p.sh + 2, 5 + p.x, p.sh - 5, 3.6, 3, "#8ad03a", true); b.limb(5 + p.x, p.sh - 5, hx, p.sh - 9, 3, 2.8, "#8ad03a"); b.limb(4 + p.x, p.sh + 2, 7 + p.x, p.sh - 5, 1.7, 1.5, "!#ff9a2a"); b.poly([[1 + p.x, p.sh + 2], [5 + p.x, p.sh + 2], [4 + p.x, p.hip], [1 + p.x, p.hip]], "#ffb04a", true); b.limb(-4 + p.x, p.sh + 1, 5 + p.x, p.hip - 2, 0.9, 0.9, "!#6b4228"); belt(b, p, 5, "#6b4228", BOLA); b.box(-5 + p.x, p.sh + 5, 3, 3, "#8a5a38"); },
  gun: (b, x, y, a, p) => { if (p.tag === "k") blade({ len: 9, c: BOLA, hilt: "#6b4228", r: 0.8 })(b, x, y, a); else if (p.tag === "bola") { for (const t of [0, 2.1, 4.2]) { const u = t + p.f * 1.5, bx = x + Math.cos(u) * 9, by = y - 3 + Math.sin(u) * 4; b.limb(x, y - 1, bx, by, 0.4, 0.4, "!#c9a83c"); b.ball(bx, by, 2, 2, BOLA); } } else if (p.tag !== "free") vyperGun(b, x, y, a); },
};
export const vyper: HeroArt = hero({
  rig: vyperRig, tall: 38, wide: 11, muzzle: muzzleOf(vyperRig, 20, [11, 4]), idle: [{ lean: 0 }, { lean: 1 }, { lean: 0, dy: 1 }, { lean: -1, dy: 1 }],
  ...fire(vyperRig, 11, 0.07, 0.07, 1, { dy: 2, spread: 4 }), close: swing({ tag: "k", dy: 2 }),
  cast: [{ tag: "bola", near: [0, -6], far: [5, 6] }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -2 }, { tag: "free", near: [12, -1], far: [-3, 7], lean: 4, spread: 4 }, { tag: "free", near: [12, 2], far: [-2, 7], lean: 4, spread: 4 }, { tag: "free", near: [7, 6], lean: 2, spread: 2 }, {}, {}],
  special: { frames: 0, time: 1.75, hit: 1.02 },
  shoot(fx, from, to) { bullet(fx, from, to, "#d8f04a", { n: 11, gap: 0.07, spread: 6, flash: 4, tail: 8 }); casings(fx, from, 11, 0.07, 14); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, BOLA); later(fx, 0.05, 0.5, (g, k) => { for (let i = 0; i < 3; i++) dot(g, to.x - 4 + i * 4, to.y + 2 + k * (10 + i * 4), 2, 3, "#c8f03a", 1 - k); }); fx.burst(to.x, to.y, "#c8f03a", 6, 50); },
  begin(fx, { self, target }) { later(fx, 0.76, 0.27, (g, k) => { const s = self(), t = target(); if (!t) return; const x = s.x + 16 + (t.x - s.x - 16) * k, y = s.y - 8 + (t.y - s.y + 8) * k - Math.sin(k * 3.14) * 12; for (const q of [0, 2.1, 4.2]) { const u = q + k * 26, bx = x + Math.cos(u) * 9, by = y + Math.sin(u) * 6; line(g, x, y, bx, by, 1, "#c9a83c"); oval(g, bx, by, 2, 2, BOLA); } fx.glow(g, x, y, 20, BOLA, 0.7); }); },
  strike(fx, _self, _foes, main) { if (!main) return; fx.shake(0.2); fx.paint(0.3, (g, k) => { for (let i = 0; i < 3; i++) oval(g, main.x, main.y - 6 + i * 7, 15 - k * 2, 4, BOLA, 1 - k, 2); }); shell(fx, main, "#a4a8b2", 0.75, 0.06); when(fx, 0.8, () => { fx.shake(0.3); ring(fx, main.x, main.ground, 34, "#d8dce4"); }); },
});

// ---------- The Doorman ----------

/** Garrucha pequena presa a uma argola enorme de chaves. */
const keyGun = sculpt([[-1, 0, -2, 3, 1.4, "#6b3a20"], [0, -1, 5, -1, 1.8, "#8a5530"], [5, -1.4, 12, -1.4, 1.4, "#d8a848"], [12, -1.4, 13, -1.4, 1.8, "#fff0b0"], [1, -4, 2, -3, 0.5, "#fff0b0"], [-4, 3, -6, 6, 0.6, "#f0c04a"], [-6, 6, -5, 9, 0.6, "#f0c04a"], [-5, 9, -2, 10, 0.6, "#f0c04a"], [-2, 10, 0, 8, 0.6, "#f0c04a"], [0, 8, 0, 5, 0.6, "#f0c04a"], [0, 5, -4, 3, 0.6, "#f0c04a"], [-6, 10, -7, 14, 0.5, "#c9ced8"], [-3, 11, -3, 15, 0.5, "#e8dcb8"], [0, 10, 1, 13, 0.5, "#c9ced8"]]);
const GOLD = "#f0c04a";
const doormanRig: Rig = {
  hip: 17, sh: 26, w: 7, hw: 4, leg: 2.2, arm: 2.4, body: "#8a2038", sleeve: "#8a2038", hand: "#fbf8f2", pants: "#211e28", shoe: "#17141c",
  head: { rows: ["...vvvvvv...", "..vVVvvvvv..", "..vvvvyvvv..", "..yyyyyyyy..", "..kkkkkkkkk.", "..hhhsssss..", ".hhhksskks..", ".hhhwsswks..", "..hsssssS...", "...sskkss...", "....ssss...."], colors: { v: "#8a2038", V: "#c85a70", y: GOLD, h: "#e0722a", s: "#f0d8c8", S: "#fff0e4", k: "#2a1812", w: "#ffffff" } },
  near: [6, 9], far: [6, 9], aim: 0.9,
  chest: (b, p) => { for (let i = 0; i < 4; i++) { b.box(-1 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); b.box(4 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); } b.box(0 + p.x, p.sh + 2, 4, 1, GOLD); b.box(0 + p.x, p.sh + 6, 4, 1, GOLD); b.box(-1 + p.x, p.sh - 1, 5, 2, GOLD); b.box(-5 + p.x, p.hip - 1, 10, 1, GOLD); },
  low: (b, p) => { b.box(-3 + p.x * 0.4, p.hip + 1, 1, 13, GOLD); b.ball(-5 + p.x + p.sway, p.hip + 4, 2, 2, GOLD); b.box(-6 + p.x + p.sway, p.hip + 6, 1, 3, "#e8dcb8"); b.box(-4 + p.x + p.sway, p.hip + 6, 1, 4, "#e8dcb8"); },
  front: (b, p) => { b.poly([[-10 + p.x, p.sh + 1], [-8 + p.x, p.sh - 2], [-2 + p.x, p.sh - 1], [-3 + p.x, p.sh + 2]], GOLD); for (let i = 0; i < 3; i++) b.box(-9 + i * 2 + p.x, p.sh + 2, 1, 2, "#fff0b0"); },
  gun: (b, x, y, a, p) => { if (p.tag === "aim") keyGun(b, x, y, a); else if (p.tag === "bell") { b.box(x - 2, y - 4, 8, 1, "#2a2630"); b.poly([[x - 2, y - 4], [x - 1, y - 8], [x + 5, y - 8], [x + 6, y - 4]], GOLD); b.box(x + 1, y - 10, 2, 2, "#fff0b0"); } },
};
const aimDoor = (o: Pose): Pose => ({ tag: "aim", far: [2, 9], ...o });
/** Porta dupla do hotel. `open` de 0 a 1. */
function door(g: CanvasRenderingContext2D, x: number, ground: number, h: number, open: number, a: number, wide = 34) {
  const w = wide, y = ground - h; dot(g, x - w / 2 - 3, y - 4, w + 6, h + 4, "#17100f", a); dot(g, x - w / 2 - 2, y - 3, w + 4, 2, GOLD, a); dot(g, x - w / 2 - 2, y - 1, 2, h + 1, GOLD, a); dot(g, x + w / 2, y - 1, 2, h + 1, GOLD, a);
  dot(g, x - w / 2, y, w, h, open > 0.05 ? "#fff0b0" : "#3a1620", a); const leaf = Math.round((w / 2) * (1 - open * 0.8)); for (const s of [0, 1]) { const lx = s ? x + w / 2 - leaf : x - w / 2; dot(g, lx, y, leaf, h, "#5a1a2a", a); if (leaf > 6) { dot(g, lx + 2, y + 4, leaf - 4, h * 0.36, "#7a2a3c", a); dot(g, lx + 2, y + h * 0.52, leaf - 4, h * 0.36, "#7a2a3c", a); } dot(g, s ? lx + 1 : lx + leaf - 3, y + h * 0.48, 2, 3, "#ffe08a", a); }
}
export const doorman: HeroArt = hero({
  rig: doormanRig, tall: 38, wide: 9, muzzle: [24, -23], idle: [{}, {}, { lean: 2, head: [1, 1] }, { lean: 2, head: [1, 1] }],
  far: [aimDoor({ near: [10, 2], aim: 0 }), aimDoor({ near: [12, 1], aim: 0 }), aimDoor({ near: [9, 1], aim: 0, lean: -2 }), aimDoor({ near: [9, -1], aim: -0.4, lean: -2 }), aimDoor({ near: [11, 1], aim: 0 }), {}],
  cast: [{ tag: "bell", near: [9, 3], far: [6, -4] }, { tag: "bell", near: [9, 3], far: [11, 0] }, { tag: "bell", near: [9, 3], far: [8, -5] }, { near: [4, 8], far: [13, -2], lean: 1 }, { near: [4, 8], far: [13, -2], lean: 1 }, { near: [4, 8], far: [12, 0] }, { near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, { near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, {}],
  special: { frames: 0, time: 1.8, hit: 1.1 },
  // um tiro só, pesado e lento, que atravessa o inimigo
  shoot(fx, from, to) { flash(fx, from, GOLD, 7); const end = { x: to.x + 34, y: to.y + (to.y - from.y) * 0.2 }; fx.paint(0.26, (g, k) => { const x = from.x + (end.x - from.x) * k, y = from.y + (end.y - from.y) * k; line(g, Math.max(from.x, x - 26), y, x, y, 1, "#fff0b0", 0.6); line(g, Math.max(from.x, x - 13), y, x, y, 3, GOLD, 0.8); oval(g, x, y, 3, 3, "#fff0b0"); fx.glow(g, x, y, 18, GOLD, 0.7 * (1 - k * 0.5)); }); when(fx, 0.18, () => { fx.burst(to.x, to.y, GOLD, 12, 70); ring(fx, to.x, to.ground, 20, GOLD, 0.25); }); },
  begin(fx, { self, target }) {
    const s = self(); fx.paint(0.5, (g, k) => { for (let i = 0; i < 3; i++) oval(g, s.x + 14, s.y - 4, 5 + k * 20 + i * 4, 4 + k * 12 + i * 3, GOLD, (1 - k) * 0.8, 1); }); let last: ReturnType<typeof target>;
    later(fx, 0.3, 0.38, (g, k) => { last = target() ?? last; if (last) { door(g, last.x, last.ground + 1, 54 * Math.min(1, k * 2.4), k > 0.5 ? (k - 0.5) * 2 : 0, 1, 40); if (k > 0.5) fx.glow(g, last.x, last.y, 50, "#ffe08a", k); } }, "under");
    later(fx, 0.68, 0.43, (g, k) => { last = target() ?? last; if (last) { door(g, last.x, last.ground + 2, 54, Math.max(0, 1 - k * 4), 1, 40); if (k > 0.35 && !fx.calm) dot(g, last.x - 20 + Math.sin(k * 60) * 2, last.ground - 50, 1, 48, "#ffe08a", 0.8); } });
  },
  strike(fx, _self, _foes, main) { if (!main) return; fx.shake(0.4); fx.toss(main.id, -14, 14, 0.5); fx.paint(0.55, (g, k) => door(g, main.x, main.ground + 1, 54, Math.min(1, k * 8) * (k > 0.6 ? 1 - (k - 0.6) * 2.5 : 1), Math.min(1, (1 - k) * 4), 40), "under"); fx.paint(0.35, (g, k) => fx.glow(g, main.x, main.y, 60, "#ffe08a", 1 - k)); fx.burst(main.x - 8, main.y, GOLD, 22, 100); },
});

// ---------- Nurse Harrow ----------

type Nurse = { coat: string; trim: string; lining: string; hair: string; streak: string };
/** Seringa grande com soro alaranjado aceso, agulha comprida e argolas de tesoura atrás. */
const syringe = sculpt([[-3, 0, 0, 0, 0.7, "#c9ced8"], [-4, -3, -6, -4, 0.6, "#a8b0bf"], [-6, -4, -7, -1, 0.6, "#a8b0bf"], [-7, -1, -4, -1, 0.6, "#a8b0bf"], [-4, 1, -7, 1, 0.6, "#a8b0bf"], [-7, 1, -6, 4, 0.6, "#a8b0bf"], [-6, 4, -4, 3, 0.6, "#a8b0bf"], [0, 0, 12, 0, 2.2, "#dce8ee"], [2, 0, 11, 0, 1.6, "#ff9a2a"], [2, -1, 10, -1, 0.4, "#ffe0a0"], [13, 0, 14, 0, 1.3, "#a8b0bf"], [15, 0, 23, 0, 0.4, "#f4f8fc"]]);
const harrowRig = (c: Nurse): Rig => ({
  hip: 17, sh: 25, w: 6, hw: 4.2, leg: 2, arm: 2.2, body: c.coat, sleeve: c.coat, hand: "#f0e0dc", pants: "#5a3a2a", shoe: "#6b4228", shoeW: 4,
  head: { rows: ["...wwwww...", "..wwwrwww..", "..wwrrrww..", ".hhhhrhhhh.", "hhhzhhhhhh.", "hhzhhsssss.", "hhzhkkskks.", ".hhhkwskws.", ".hhsksskss.", "..hssssss..", "...ssrrs...", "....sss...."], colors: { w: c.coat, r: "#d83048", h: c.hair, z: c.streak, s: "#f0e0dc", k: "#1a1420" } },
  near: [9, 5], far: [-4, 12], aim: 0.05,
  back: (b, p) => { const s = p.sway, f = p.flare; b.poly([[-6 + p.x, p.sh], [5 + p.x, p.sh], [5 + s, p.hip + 11], [-13 + s - f, p.hip + 13]], c.lining); b.poly([[-6 + p.x, p.sh], [-2 + p.x, p.sh], [-6 + s, p.hip + 9], [-13 + s - f, p.hip + 13], [-10 + s - f * 0.5, p.sh + 9]], c.trim); /* gola altíssima */ b.poly([[-4 + p.x, p.sh + 3], [-13 + p.x, p.sh - 13], [-6 + p.x, p.sh - 8], [-3 + p.x, p.sh - 3]], c.trim); b.poly([[-4 + p.x, p.sh + 1], [-10 + p.x, p.sh - 9], [-6 + p.x, p.sh - 6]], c.lining, true); },
  low: (b, p) => { skirt(b, p, { c: c.coat, top: 4.6, w: 7, len: 11, hem: c.lining }); },
  chest: (b, p) => { b.box(-1 + p.x, p.sh, 5, 7, c.trim); b.box(1 + p.x, p.sh + 1, 1, 6, "#c9a45c"); belt(b, p, 4.6, "#6b4228"); },
  front: (b, p) => { b.box(-6 + p.x, p.sh + 4, 4, 2, "#d83048"); b.poly([[3 + p.x, p.sh + 2], [10 + p.x, p.sh - 7], [8 + p.x, p.sh + 1]], c.trim); },
  farItem: (b, x, y, p) => { if (p.tag === "open") return; b.box(x - 6, y + 1, 12, 9, "#0e0a12"); b.box(x - 5, y + 2, 10, 7, "#2a2430"); b.box(x - 5, y + 2, 10, 1, "#5a5264"); b.box(x - 1, y + 4, 3, 3, GOLD); b.box(x - 2, y - 1, 4, 2, "#0e0a12"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "open") syringe(b, x, y, a); else { b.box(x - 1, y + 1, 13, 7, "#0e0a12"); b.box(x, y + 2, 11, 5, "#2a2430"); b.box(x, y - 4, 11, 5, "#0e0a12"); b.box(x + 1, y - 3, 9, 4, "#ff3a4a"); b.box(x + 4, y + 3, 3, 3, GOLD); for (let i = 0; i < 3; i++) b.limb(x + 2 + i * 4, y, x + 1 + i * 5 + (p.f % 2), y - 9 - i, 1, 0.5, "!#17101c"); } },
});
const white = harrowRig({ coat: "#eceaf0", trim: "#ffffff", lining: "#4ac8b8", hair: "#a83a26", streak: "#ffffff" }), black = harrowRig({ coat: "#2a2430", trim: "#17121e", lining: "#d8202e", hair: "#f4f0f4", streak: "#a83a26" });
const tentacle = (g: CanvasRenderingContext2D, x: number, y: number, h: number, k: number, side: number, a: number) => { for (let i = 0; i < h; i++) { const q = i / h, w = Math.max(1, Math.round(5 * (1 - q))), dx = Math.sin(q * 4 + k * 12) * 5 * q + side * q * q * 13; dot(g, x + dx - w / 2 - 1, y - i, w + 2, 1, "#5a0a16", a); dot(g, x + dx - w / 2, y - i, w, 1, "#120a16", a); if (i % 6 === 3) dot(g, x + dx, y - i, 1, 1, "#ff4a5a", a); } };
const terror = (g: CanvasRenderingContext2D, x: number, y: number, a: number) => stamp(g, x, y, ["..kkkkk..", ".kkkkkkk.", "kkrkkkrkk", "kkrrkrrkk", "kkkkkkkkk", ".kkrrrkk.", ".kkrrrkk.", "..kkrkk..", "...k.k..."], { k: "#1a0e1e", r: "#ff3a4a" }, { a, s: 2 });
const grim = (o: Pose) => (b: Brush, f: number) => figure(b, black, { f, ...o });
export const harrow: HeroArt = hero({
  rig: white, tall: 38, wide: 9, muzzle: muzzleOf(white, 23, [11, 3]), ...fire(white, 2, 0.38, 0.16, 2), close: [{ near: [2, 4], aim: 0, lean: -2 }, { near: [0, 4], aim: 0, lean: -3 }, { near: [13, 1], aim: 0, lean: 5, spread: 4 }, { near: [12, 2], aim: 0, lean: 5, spread: 4 }, { lean: 2 }, {}],
  cast: [{ tag: "open", near: [7, 5], far: [8, 2] }, grim({ tag: "open", near: [7, 5], far: [8, 1], flare: 2 }), ...[0, 1, 2, 3, 4, 5, 6].map((i) => grim({ tag: "open", near: [8, 4], far: [7, -7 - (i % 2)], flare: 4, sway: i % 2, lean: -1 })), { tag: "open", near: [7, 6], far: [8, 3] }],
  special: { frames: 0, time: 1.85, hit: 0.95 },
  // dardos de seringa, um por vez
  shoot(fx, from, to) { repeat(fx, 2, 0.38, () => { fx.burst(from.x, from.y, "#ffb04a", 4, 30, { g: 60 }); fx.paint(0.14, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k; line(g, x - 4, y, x + 3, y, 1, "#f4f8fc"); line(g, x - 10, y, x - 4, y, 3, "#ff9a2a"); dot(g, x - 13, y - 2, 2, 5, "#c9ced8"); fx.glow(g, x - 7, y, 12, "#ff9a2a", 0.6); }); when(fx, 0.14, () => fx.burst(to.x, to.y, "#ffb04a", 8, 48)); }); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x - 4, to.y, "#ff9a2a", 8, 50, { g: 120 }); },
  begin(fx) { dim(fx, 1.7, "#12040a", 0.6); },
  strike(fx, _self, foes, main) { fx.shake(0.3); (foes.length ? foes : main ? [main] : []).forEach((f, i) => { fx.paint(0.95, (g, k) => { const h = 38 * Math.min(1, k * 5) * Math.min(1, (1 - k) * 4), a = Math.min(1, (1 - k) * 4); tentacle(g, f.x - 10, f.ground + 2, h, k, 1, a); tentacle(g, f.x + 10, f.ground + 2, h * 0.9, k + 1, -1, a); if (i < 2) terror(g, f.x + 2, f.y - 24 - k * 8, Math.min(0.85, Math.sin(k * 3.14) * 1.2)); }); fx.burst(f.x, f.y, "#ff3a4a", 10, 70); }); },
});

// ---------- Seven ----------

const BOLT = "#7ac8ff";
/** Fuzil fino e comprido: para-raios na ponta, bobina em cima e madeira no apoio e na coronha. */
const coilGun = sculpt([[-9, 3, -2, 0, 1.6, "#7a4e2c"], [5, 2, 5, 5, 1.1, "#3f463a"], [-2, -1, 9, -1, 1.6, "#78805f"], [9, -1.2, 20, -1.2, 0.9, "#a8ae94"], [9, 0.8, 14, 0.8, 1, "#8a5a32"], [0, -4, 5, -4, 1.7, "#d0d8c4"], [1.5, -7, 3.5, -7, 1.3, "#8fa0a0"], [2.5, -10, 2.5, -9, 0.5, BOLT], [20, -1.2, 26, -1.2, 0.5, "#e4ece0"], [19, -4.4, 22, -2, 0.5, "#c8d0c0"], [19, 2, 22, -0.4, 0.5, "#c8d0c0"], [26, -1.2, 26, -1.2, 0.8, BOLT]]);
const sevenRig: Rig = {
  hip: 14, sh: 24, w: 7.4, hw: 4.8, leg: 2.7, arm: 2.7, body: "#d8d4c8", sleeve: "#4a4654", hand: "#2a2832", pants: "#e8702a", shoe: "#2a2832",
  head: { x: -6, rows: ["...i.......i.......i..", "...w.......w.......w..", "...m.......m.......m..", ".mmMMMMMMMmmmmmmmmmmm.", "mMMMmmmmmmmmmmmmmmmmmm", "yddddddddddddddddddddy", ".....kkkkkkkkkkk......", "......kkkkkkkkk.......", "......kyyykkyyy.......", "......kkkkkkkkk.......", "......kyyyyyyyk.......", "......kykykyky........", "......kkkkkkk........."], colors: { i: "#ffe9a0", w: "#b8863a", m: "#566a60", M: "#b0c8b8", d: "#2a3630", y: "#ffd84a", k: "#1f1b26" } },
  near: [9, 6], far: [8, 7], grip: 9, aim: 0.08,
  back: (b, p) => { b.box(-15 + p.x, p.sh + 1, 9, 13, "#140d18"); b.box(-14 + p.x, p.sh + 2, 7, 11, "#5a6a62"); b.box(-13 + p.x, p.sh + 4, 5, 2, p.f % 2 ? "#ffffff" : BOLT); b.box(-13 + p.x, p.sh + 8, 5, 2, p.f % 2 ? BOLT : "#ffffff"); b.limb(-9 + p.x, p.sh + 12, -3 + p.x, p.hip, 0.9, 0.9, "!#d83a34"); },
  chest: (b, p) => { for (let i = 0; i < 3; i++) b.box(-5 + p.x, p.sh + 1 + i * 3, 11, 1, "#2a2832"); b.box(0 + p.x, p.sh + 3, 5, 4, "#e8e0c4"); b.box(1 + p.x, p.sh + 4, 3, 1, "#2a2832"); b.box(3 + p.x, p.sh + 5, 1, 1, "#2a2832"); b.limb(-4 + p.x, p.sh + 1, -2 + p.x, p.hip, 0.8, 0.8, "!#d83a34"); belt(b, p, 5, "#2a2832"); },
  low: (b, p) => { b.box(-6 + p.sway, -4, 2, 2, "#a8b0bf"); b.box(-9 + p.sway, -2, 2, 1, "#a8b0bf"); b.box(-11 + p.sway, -1, 2, 1, "#a8b0bf"); },
  front: (b, p) => { b.ball(-6 + p.x, p.sh + 2, 4, 3.4, "#7a8a80", true); b.box(-8 + p.x, p.sh, 2, 1, "#e0f0e4"); },
  hat: (b, p) => { if (p.f % 4 === 1 || p.tag) { b.box(p.x - 1, p.sh - 11, 2, 1, "#ffffff"); b.box(p.x + 1, p.sh - 12, 2, 1, BOLT); b.box(p.x + 6, p.sh - 11, 2, 1, "#ffffff"); } },
  gun: (b, x, y, a, p) => { if (p.tag !== "storm") coilGun(b, x, y, a); },
};
const bones = (c: string) => (c === "#ffe04a" ? "#ffffff" : mix(c, "#0a1a3a", 0.85));
const storm = (i: number): Pose => ({ tag: "storm", near: [-10, -3 - (i % 2)], far: [11, -4 + (i % 2)], spread: -1, flare: 3, ...(i % 3 === 2 && { tint: bones }) });
export const seven: HeroArt = hero({
  rig: sevenRig, tall: 36, wide: 11, muzzle: muzzleOf(sevenRig, 26, [11, 4]), ...fire(sevenRig, 3, 0.084, 0.1, 1, {}, { bursts: 2, rest: 0.26 }),
  cast: [{ tag: "storm", dy: 3, near: [3, 6], far: [4, 6] }, { tag: "storm", near: [-6, 3], far: [8, 3] }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(storm), { tag: "storm", dy: 1, near: [2, 7], far: [5, 7] }],
  special: { frames: 0, time: 2, hit: 0.95 }, travel: (t) => ({ x: 0, y: 24 * Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (1.95 - t) / 0.3)) }),
  // rajadas de três balas eletrificadas
  shoot(fx, from, to) { repeat(fx, 2, 0.512, () => { bullet(fx, from, to, BOLT, { n: 3, gap: 0.084, spread: 2, tail: 14, w: 2, flash: 5 }); repeat(fx, 3, 0.084, (i) => fx.paint(0.13, (g, k) => { const x = from.x + (to.x - from.x) * k; zap(g, x - 14, from.y + (to.y - from.y) * k, x + 2, from.y + (to.y - from.y) * k, BOLT, 0.8, i + Math.floor(k * 4)); fx.glow(g, x, from.y + (to.y - from.y) * k, 14, BOLT, 0.7); })); }); },
  begin(fx, { self }) { fx.paint(1.8, (g, k) => { const s = self(), q = Math.min(1, k * 3), a = Math.min(1, (1 - k) * 6) * 0.85; for (let i = 0; i < 9; i++) oval(g, s.x - 44 * q + i * 11 * q, s.y - 34 + Math.sin(i * 2.1 + k * 9) * 3, 13 * q + (i % 3) * 2, 7 * q, i % 2 ? "#2c3654" : "#3c4a70", a); if (Math.floor(k * 22) % 3 === 0) fx.glow(g, s.x, s.y - 34, 50, BOLT, 0.7 * a); }, "under"); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 4; i++) { all.forEach((f, j) => later(fx, i * 0.17 + j * 0.04, 0.15, (g, k) => { zap(g, self.x + 10 + j * 8, self.y - 32, f.x, f.ground, BOLT, 1 - k * 0.6, i * 3 + j + Math.floor(k * 3)); fx.glow(g, f.x, f.ground - 8, 34, BOLT, 1 - k); })); when(fx, i * 0.17, () => { fx.shake(0.25); for (const f of all) fx.burst(f.x, f.ground - 6, "#dff2ff", 5, 80); }); } },
});

// ---------- Violet ----------

const INKY = "#17141f", RED = "#e02a34", PAINT = "#7a4af0";
const bigBrush = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); b.limb(...p(-13, 0), ...p(12, 0), 1.8, 1.8, "!#140d18"); b.limb(...p(-13, 0), ...p(-1, 0), 0.9, 0.9, "!#4a3ac8"); b.limb(...p(-1, 0), ...p(11, 0), 0.9, 0.9, "!#8a5af0"); b.limb(...p(11, 0), ...p(14, 0), 2, 2.4, "#c9ced8"); b.limb(...p(14, 0), ...p(20, 0), 3, 1.4, "#f6f2ec", true); b.limb(...p(19, 0), ...p(23, 0), 1.8, 0.5, `!${PAINT}`); };
const violetRig: Rig = {
  hip: 14, sh: 23, w: 5.4, hw: 4, leg: 2.1, arm: 2.6, body: "#f6f2ec", sleeve: "#f6f2ec", hand: "#f4d8c8", pants: "#7a4a32", shin: "#6b3e28", shoe: "#5a3220", shoeW: 4,
  head: { rows: ["..rrrrrr...", ".rrRRrrrrr.", "rrRrrrrrrrr", ".hhhhhhhh..", ".hhhhsssh..", ".hhhkssks..", ".hhswsswS..", ".hhsssssS..", "..hdsppss..", "...dssss..."], colors: { r: "#d82a38", R: "#ff7a80", h: "#26305e", s: "#f4d8c8", S: "#ffeee4", k: "#1a1a34", w: "#ffffff", p: "#c84a5a", d: "#c49a88" } },
  near: [6, 7], far: [5, 10], aim: -1,
  back: (b, p) => { b.box(-15 + p.x, p.sh + 3, 10, 14, "#140d18"); b.box(-14 + p.x, p.sh + 4, 8, 12, "#3a7a5a"); b.box(-14 + p.x, p.sh + 4, 8, 1, "#7ac8a0"); b.box(-12 + p.x, p.sh + 2, 5, 2, "#f6f2ec"); for (let i = 0; i < 4; i++) b.ball(-5 - i * 1.3 + p.x - p.sway * i * 0.3, p.sh - 1 + i * 4, 2.4 - i * 0.25, 2.4, "#26305e", true); b.box(-11 + p.x - p.sway, p.sh + 15, 3, 2, "#3ac8c0"); },
  low: (b, p) => { b.poly([[-2 + p.x, p.hip - 2], [5 + p.x, p.hip - 2], [6 + p.sway, p.hip + 7], [-3 + p.sway, p.hip + 7]], "#7a2a4a"); b.poly([[-3 + p.sway * 0.7, p.hip + 4], [6 + p.sway * 0.7, p.hip + 4], [6 + p.sway, p.hip + 8], [-3 + p.sway, p.hip + 8]], "#2a2c5a", true); },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh + 2], [5 + p.x, p.sh + 2], [5 + p.x, p.hip], [-2 + p.x, p.hip]], "#d82a38"); b.box(3 + p.x, p.sh, 1, 3, "#d82a38"); },
  farItem: (b, x, y) => b.box(x - 2, y - 2, 4, 1, "#3ac8c0"), gun: bigBrush,
};
export const violet: HeroArt = hero({
  rig: violetRig, tall: 34, wide: 9, muzzle: [24, -20], idle: [{ far: [12, -1] }, { far: [12, -2] }, {}, {}],
  far: [{ near: [-2, -5], aim: -1.7, lean: -2 }, { near: [-3, -7], aim: -2, lean: -3 }, { near: [11, 1], aim: 0.1, lean: 3, spread: 3 }, { near: [10, 4], aim: 0.5, lean: 3, spread: 3 }, { near: [8, 6], aim: 0 }, {}], close: swing(),
  cast: [{ near: [4, -6], aim: -1.4 }, { near: [-4, -4], aim: -2.4, lean: -2 }, { near: [-2, 8], aim: 2.5, lean: -1, dy: 2 }, { near: [8, 9], aim: 0.9, lean: 2, dy: 2 }, { near: [12, 0], aim: 0, lean: 3, spread: 4 }, { near: [8, -8], aim: -1, lean: 1, spread: 4 }, { near: [8, -8], aim: -1, spread: 3 }, { near: [12, 4], aim: 0.6, lean: 4, spread: 4 }, { near: [9, 6], aim: 0.4, lean: 2, spread: 2 }, {}],
  special: { frames: 0, time: 1.8, hit: 1.12 },
  // um respingo grande de tinta que escorre no alvo
  shoot(fx, from, to) { orb(fx, from, to, { c: PAINT, r: 4, time: 0.15, boom: 9, draw: (g, x, y, k) => { for (let i = 1; i < 6; i++) oval(g, x - i * 5, y + Math.sin(k * 14 + i * 2) * 3, Math.max(1, 3 - i * 0.4), Math.max(1, 2 - i * 0.2), i % 2 ? "#4a3ac8" : PAINT, 0.9); oval(g, x, y, 5, 4, PAINT); dot(g, x - 2, y - 2, 3, 1, "#d8c8ff"); } }); later(fx, 0.15, 0.8, (g, k) => { for (let i = 0; i < 6; i++) { const a = i * 1.05; dot(g, to.x + Math.cos(a) * 9 - 2, to.y + Math.sin(a) * 8, 4, 3 + Math.round(k * (4 + (i % 3) * 5)), i % 2 ? PAINT : "#4a3ac8", (1 - k) * 0.9); } }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 20, PAINT, { w: 5 }); fx.burst(to.x, to.y, PAINT, 10, 55, { g: 120 }); },
  // pincelada em círculo e o cenário vira nanquim
  begin(fx, { self }) { const s = self(); fx.paint(0.75, (g, k) => { for (let i = 0; i < 60 * Math.min(1, k * 1.6); i++) { const a = -1.5 + (i / 60) * 6, w = 2 + Math.round(Math.sin((i / 60) * 3.1) * 3); dot(g, s.x + 4 + Math.cos(a) * 30 - w / 2, s.y - 4 + Math.sin(a) * 27 - w / 2, w, w, INKY, Math.min(1, (1 - k) * 4)); } }); later(fx, 0.45, 1.2, (g, k) => { const a = Math.min(1, k * 5, (1 - k) * 5); dot(g, -9, -9, fx.width + 18, 200, "#efe6d2", 0.93 * a); for (let i = 0; i < 6; i++) { const x = (i / 5) * fx.width; const h = 34 + ((i * 17) % 30); for (let j = 0; j < h; j++) { const w = j * 0.75 + Math.sin(j * 0.9 + i) * 2; dot(g, x - w, 138 - h + j, Math.max(1, Math.round(w * 2)), 1, "#5a5666", (0.42 - (j / h) * 0.36) * a); dot(g, x - w, 138 - h + j, 2, 1, INKY, 0.6 * a); } } dot(g, 0, 138, fx.width, 2, INKY, 0.7 * a); oval(g, fx.width * 0.7, 48, 14, 14, RED, 0.9 * a); }, "under"); },
  strike(fx, _self, foes, main) { fx.shake(0.35); (foes.length ? foes : main ? [main] : []).forEach((f, j) => { fx.paint(0.6, (g, k) => { const a = Math.min(1, (1 - k) * 3), q = Math.min(1, k * 7); oval(g, f.x, f.y, 14 * q, 11 * q, RED, 0.75 * a); for (let i = 0; i < 8; i++) { const t = i * 0.8 + j; line(g, f.x + Math.cos(t) * 8, f.y + Math.sin(t) * 7, f.x + Math.cos(t) * (16 + (i % 3) * 5) * q, f.y + Math.sin(t) * (13 + (i % 3) * 4) * q, 2, i % 3 ? RED : INKY, a); } }); fx.burst(f.x, f.y, RED, 14, 90, { g: 160 }); }); },
});

// ---------- Haze ----------

/** Submetralhadora cinza com silenciador grosso e redondo. */
const silenced = sculpt([[-1, 1, -2, 4, 1.1, "#2a2832"], [3, 1, 3, 6, 1.1, "#3a3844"], [-1, -1, 6, -1, 1.7, "#5a5868"], [7, -1, 16, -1, 2.1, "#7c7a8c"], [8, -2.6, 15, -2.6, 0.4, "#c0becc"], [12, -2.8, 12, 0.8, 0.4, "#4a4856"]]);
const hazeRig: Rig = {
  hip: 15, sh: 24, w: 6, hw: 4.4, leg: 2.7, arm: 2.3, body: "#23202c", sleeve: "#c85a26", fore: "#1d1b26", hand: "#1d1b26", pants: "#26232f", shoe: "#17151d", shoeW: 4,
  head: { rows: ["...hhhhh...", "..hhHhhhhh.", ".hhHhhhhhh.", ".hhhhkkgkg.", ".hhkkkkgkk.", ".hkkkkgkgk.", "..kyykkyyk.", "..kyYkkyYk.", "..kkkkkkkk.", "...kkkkkk..", "....kkkk..."], colors: { h: "#17141e", H: "#4a4460", k: "#38324a", g: "#e8a83a", y: "#ffd24a", Y: "#fff6c8" } },
  near: [9, 9], far: [11, -3], aim: 0.05,
  // cabelo que vira fumaça
  back: (b, p) => { const f = p.f % 4; for (const [i, [dx, dy, r]] of ([[-4, -9, 3.4], [-8, -11, 3], [-12, -10 - f, 2.2], [-15 - f, -13, 1.4]] as const).entries()) b.ball(dx + p.x - p.flare * i * 0.4, p.sh + dy, r, r * 0.8, i % 2 ? "#2a2638" : "#1d1928"); b.box(-18 - f + p.x, p.sh - 12 + f, 2, 1, "#4a4460"); },
  low: (b, p) => { b.ball(-3 + p.x * 0.4, p.hip + 4, 3.6, 4, "#26232f"); b.ball(3 + p.x * 0.4, p.hip + 4, 3.4, 4, "#2f2b3a"); b.box(-5 + p.x * 0.4, p.hip + 1, 1, 8, "#e8702a"); },
  chest: (b, p) => { b.box(1 + p.x, p.sh, 4, 3, "#c85a26"); b.box(2 + p.x, p.sh + 2, 2, 4, "#0f0d14"); for (let i = 0; i < 3; i++) b.box(-4 + i * 2 + p.x, p.sh + 4, 1, 3, "#c9ced8"); belt(b, p, 5, "#0f0d14", "#e8a83a"); },
  farItem: (b, x, y, p) => { if (p.tag !== "k") silenced(b, x, y, p.tag === "spin" ? 0 : p.aim * 0.6); },
  gun: (b, x, y, a, p) => (p.tag === "k" ? blade({ len: 10, c: "#fff6d8", hilt: "#e8a83a", r: 0.8 })(b, x, y, a) : silenced(b, x, y, a)),
};
const spin = (i: number): Pose => ({ tag: "spin", near: i % 2 ? [-13, 1] : [12, 1], far: i % 2 ? [13, 1] : [-13, 1], aim: i % 2 ? Math.PI : 0, flip: i % 4 > 1, dy: i % 2, flare: 4, spread: 2 });
export const haze: HeroArt = hero({
  rig: hazeRig, tall: 35, wide: 10, muzzle: [24, -20],
  ...volley<Pose>(8, 0.105, { ready: { near: [9, 9], far: [12, -3], aim: 0 }, shot: (i) => (i % 2 ? [{ near: [7, 9], far: [12, -3], aim: 0 }, { near: [9, 9], far: [12, -3], aim: 0 }] : [{ near: [9, 9], far: [10, -3], aim: 0 }, { near: [9, 9], far: [12, -3], aim: 0 }]), end: {} }), close: swing({ tag: "k", far: [-3, 7] }),
  cast: [{ dy: 3, near: [3, 6], far: [4, 6], spread: 2 }, ...Array.from({ length: 13 }, (_, i) => spin(i)), { dy: 2, spread: 2 }],
  special: { frames: 0, time: 1.8, hit: 0.7 },
  // as duas armas se revezam, com clarão pequeno por causa do silenciador
  shoot(fx, from, to) { repeat(fx, 8, 0.105, (i) => bullet(fx, { ...from, x: from.x + (i % 2 ? 0 : 5), y: from.y - (i % 2 ? 0 : 3) }, { ...to, y: to.y + Math.sin(i * 2.7) * 4 }, "#ffd27a", { flash: 2, tail: 14 })); casings(fx, from, 8, 0.105, 14); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, "#ffe6a0"); fx.burst(to.x, to.y, "#ffd24a", 6, 50); },
  begin(fx, { self }) { let n = 0; fx.paint(1.65, (g, k) => { if (k < 0.12) return; const s = self(); n++; for (let i = 0; i < 6; i++) { const a = i * 1.047 + n * 0.9, r0 = 18 + ((n * 13 + i * 17) % 20); line(g, s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0 * 0.55, s.x + Math.cos(a) * (r0 + 26), s.y + Math.sin(a) * (r0 + 26) * 0.55, 1, i % 2 ? "#ffd24a" : "#fff6c8", 0.9); } fx.glow(g, s.x, s.y, 34, "#ffc04a", 0.4); }); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 7; i++) all.forEach((f, j) => { const w = i * 0.12 + j * 0.04; later(fx, w, 0.08, (g, k) => line(g, self.x + (f.x - self.x) * k * 0.7, self.y + (f.y - self.y) * k * 0.7, self.x + (f.x - self.x) * Math.min(1, k + 0.3), self.y + (f.y - self.y) * Math.min(1, k + 0.3), 1, "#fff0b0")); when(fx, w + 0.08, () => fx.burst(f.x, f.y + ((i * 5) % 9) - 4, "#ffd24a", 3, 55)); }); },
});

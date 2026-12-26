import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, blade, bullet, dash, dim, dot, figure, fist, flash, gun, heal, hero, later, line, muzzleOf, orb, oval, recoil, ring, shell, skirt, slam, slash, stamp, swing, when, zap, type HeroArt, type Pose, type Rig } from "./kit";

// ---------- Baba ----------

const babaGun = gun({ len: 14, body: "#4a4656", barrel: "#6e6a7c", thick: 1.5, wide: 1, mag: "#2a2832" });
/** Perna de galinha do banco: joelho para trás e três dedos. */
function hen(b: Brush, hx: number, hy: number, fx: number, fy: number, c: string) {
  const kx = (hx + fx) / 2 - 4, ky = (hy + fy) / 2 - 1;
  b.limb(hx, hy, kx, ky, 1.5, 1.2, c, true); b.limb(kx, ky, fx, fy - 2, 1.2, 1, c, true);
  for (const d of [-4, 1, 5]) b.limb(fx, fy - 2, fx + d, fy, 0.8, 0.5, `!${c}`); b.box(fx + 5, fy, 1, 1, "#e4e0d0");
}
const PIGEON = ["......kk.", ".....kwkk", ".....kkky", "t...vvkk.", "tgggggvg.", ".tGGGGgg.", "..tggggg.", "....r.r.."], PIG = { k: "#6a7088", w: "#ffffff", y: "#ffb03a", g: "#a8b0c4", G: "#7a8298", v: "#a86ac8", r: "#e0705a", t: "#5a6078" };
const babaRig: Rig = {
  hip: 22, sh: 29, w: 5.6, hw: 4.6, leg: 2, arm: 2, reach: 12, noLegs: true, body: "#6a4a9a", sleeve: "#6a4a9a", hand: "#e8dcd0", pants: "#5a3c2a", shoe: "#3a2a22",
  head: { x: 1, y: 1, rows: ["...rrrrr..", "..rrRRrrr.", ".rrRrrrrr.", ".rrwwwwrr.", "rrwssssss.", "rrskyskys.", "rrssssssss", ".rrssddss.", "..rrrrr..."], colors: { r: "#d02a34", R: "#ff7a72", w: "#f4f0ea", s: "#e8dcd0", y: "#f0e08a", k: "#17141c", d: "#a8786a" } },
  near: [8, 4], far: [7, 5], grip: 7, aim: 0.08,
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
  front: (b, p) => { for (let i = 0; i < 5; i++) b.ball(-5 + i * 2.6 + p.x, p.sh + 2 + (i % 2), 2, 1.8, i % 2 ? "#8a8794" : "#a8a5b2"); },
  gun: (b, x, y, a, p) => { if (p.tag === "tea") { b.box(x, y - 3, 5, 4, "#f4f0ea"); b.box(x + 5, y - 2, 1, 2, "#f4f0ea"); b.box(x + 1, y - 6 - (p.f % 2), 1, 2, "#cfd6de"); } else babaGun(b, x, y, a); },
};
const tall = (n: number, o: Pose = {}): Pose => ({ lift: n, near: [8, 7], aim: 0.6, ...o });
export const baba: HeroArt = hero({
  rig: babaRig, tall: 39, wide: 13, muzzle: muzzleOf(babaRig, 14, [10, 3]),
  idle: [{ tag: "tea", near: [6, 4] }, { tag: "tea", near: [5, 0], head: [1, 0] }, { tag: "tea", near: [6, 3], dy: 0 }, { tag: "tea", near: [6, 4], dy: 0 }], far: recoil(babaRig, 0.16, 1),
  close: [{ tag: "" }, { lean: -1 }, { tag: "kick", lean: -2 }, { tag: "kick", lean: -2 }, {}, {}],
  cast: [tall(0), tall(9), tall(18), tall(24), tall(24, { tag: "st1" }), tall(24, { tag: "st0" }), tall(24), tall(24, { tag: "st1" }), tall(24, { tag: "st0" }), tall(16), tall(6)],
  special: { frames: 0, time: 1.85, hit: 0.95 }, travel: dash(0.45, 0.88, 1.35, 1.7, -2),
  shoot(fx, from, to) { bullet(fx, from, to, "#ffe0a0", { n: 4, spread: 4, gap: 0.05 }); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x, to.y, "#98a0b4", 7, 45, { g: 30 }); },
  strike(fx, _self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 2; i++) all.forEach((f, j) => { when(fx, i * 0.3 + (j % 2) * 0.12, () => { slam(fx, f.x, f.ground, 34, "#c8ffd8"); fx.burst(f.x, f.y - 6, "#98a0b4", 6, 50, { g: 30 }); }); }); },
});

// ---------- Kelvin ----------

const FROST = "#8fe0ff";
const iceGun = gun({ len: 16, body: "#dfe8f2", barrel: "#4a7ab8", stock: "#3a5a8c", thick: 2, wide: 1.8, tip: FROST });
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
  rig: kelvinRig, tall: 36, wide: 13, muzzle: muzzleOf(kelvinRig, 16, [12, 4]), far: recoil(kelvinRig, 0.3, 3),
  cast: [{ tag: "free", near: [2, 4], far: [2, -8], lean: -2 }, { tag: "free", near: [0, 5], far: [-2, -13], lean: -3, spread: 1 }, { tag: "free", near: [0, 5], far: [-2, -14], lean: -3, spread: 1 }, { tag: "free", near: [6, 10], far: [8, 15], lean: 5, dy: 6, spread: 5 }, { tag: "free", near: [6, 10], far: [8, 15], lean: 5, dy: 6, spread: 5 }, { tag: "free", near: [6, 10], far: [8, 14], lean: 4, dy: 5, spread: 5 }, { tag: "free", near: [6, 9], far: [7, 12], lean: 3, dy: 3, spread: 4 }, {}, {}],
  special: { frames: 0, time: 1.8, hit: 0.7 },
  shoot(fx, from, to) { orb(fx, from, to, { c: FROST, r: 3, time: 0.16, boom: 8 }); when(fx, 0.16, () => shell(fx, to, "#a8e4ff", 0.35)); },
  strike(fx, self, foes, _main, pals) {
    fx.shake(0.35); fx.burst(self.x + 14, self.ground, "#dff6ff", 18, 90, { g: 180 }); const xs = pals.map((p) => p.x), x0 = Math.min(...xs, self.x) - 24, x1 = Math.max(...xs, self.x) + 24, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, base = Math.max(...pals.map((p) => p.ground), self.ground) + 3;
    fx.paint(1.15, (g, k) => { const q = Math.min(1, k * 5), a = Math.min(1, (1 - k) * 4), h = 62 * q; for (let j = 0; j < h; j += 1) { const w = rx * Math.sqrt(1 - (j / 62) ** 2); dot(g, cx - w, base - j, Math.round(w * 2), 1, "#7fd0f4", 0.17 * a); dot(g, cx - w, base - j, 2, 1, "#e8faff", 0.9 * a); dot(g, cx + w - 2, base - j, 2, 1, "#e8faff", 0.9 * a); } for (let i = 0; i < 5; i++) { const t = -0.8 + i * 0.4; line(g, cx + Math.sin(t) * rx * 0.96, base - Math.cos(t) * 60 * q, cx + Math.sin(t * 0.6) * rx * 0.8, base - Math.cos(t) * 38 * q, 1, "#c8f2ff", 0.6 * a); } if (!fx.calm) for (let i = 0; i < 14; i++) dot(g, x0 + ((i * 37 + k * 30) % (rx * 2)), base - 56 + ((i * 23 + k * 90) % 54), 1, 1, "#ffffff", a); });
    for (const f of foes) shell(fx, f, "#a8e4ff", 1); heal(fx, pals, "#c8f8ff");
  },
});

// ---------- Vyper ----------

const vyperGun = gun({ len: 20, body: "#26242e", barrel: "#3f3c4a", stock: "#1d1b24", thick: 1.3, wide: 0.9, mag: "#d8e84a" });
const BOLA = "#ffe84a";
const vyperRig: Rig = {
  hip: 14, sh: 22, w: 6, hw: 4.6, leg: 2.5, arm: 2.2, body: "#8ad03a", sleeve: "#8ad03a", hand: "#23202a", pants: "#8a3f2e", shin: "#8ad03a", shoe: "#5a9a2a",
  // o pescoço de cobra sobe e joga a cabeça para a frente
  head: { x: 9, y: -6, rows: ["..kk.kk.....", ".ggggggg....", "gkgkgggggg..", "gggggyyggggg", "gkggYkkgggkg", "ggggggggggggg", "wgkkkkkkkkkk", ".wwwwtwtwtw.", "..wwwwwwww.."], colors: { g: "#8ad03a", k: "#2a4a1a", y: "#ffe04a", Y: "#fff6b0", w: "#f0f4d8", t: "#ffffff" } },
  near: [9, 6], far: [8, 7], grip: 8, aim: 0.06,
  back: (b, p) => { const s = p.sway * 1.6; b.limb(-3 + p.x, p.hip, -13 + s * 0.5, p.hip + 7, 3, 2.2, "#8ad03a", true); b.limb(-13 + s * 0.5, p.hip + 7, -24 + s, p.hip + 3, 2.2, 0.8, "#7ac02e", true); for (let i = 0; i < 3; i++) b.box(-9 - i * 5 + s * 0.6, p.hip + 5 + (i % 2), 2, 2, "#4a7a1e"); },
  chest: (b, p) => { const hx = 7 + p.x; b.limb(1 + p.x, p.sh + 2, 5 + p.x, p.sh - 5, 3.6, 3, "#8ad03a", true); b.limb(5 + p.x, p.sh - 5, hx, p.sh - 9, 3, 2.8, "#8ad03a"); b.limb(4 + p.x, p.sh + 2, 7 + p.x, p.sh - 5, 1.3, 1.1, "!#f0f4d8"); b.poly([[1 + p.x, p.sh + 2], [5 + p.x, p.sh + 2], [4 + p.x, p.hip], [1 + p.x, p.hip]], "#f0f4d8", true); b.limb(-4 + p.x, p.sh + 1, 5 + p.x, p.hip - 2, 0.9, 0.9, "!#6b4228"); belt(b, p, 5, "#6b4228", BOLA); b.box(-5 + p.x, p.sh + 5, 3, 3, "#8a5a38"); },
  gun: (b, x, y, a, p) => { if (p.tag === "k") blade({ len: 9, c: BOLA, hilt: "#6b4228", r: 0.8 })(b, x, y, a); else if (p.tag === "bola") { for (const t of [0, 2.1, 4.2]) { const u = t + p.f * 1.5, bx = x + Math.cos(u) * 9, by = y - 3 + Math.sin(u) * 4; b.limb(x, y - 1, bx, by, 0.4, 0.4, "!#c9a83c"); b.ball(bx, by, 2, 2, BOLA); } } else if (p.tag !== "free") vyperGun(b, x, y, a); },
};
export const vyper: HeroArt = hero({
  rig: vyperRig, tall: 38, wide: 11, muzzle: muzzleOf(vyperRig, 20, [11, 4]), idle: [{ lean: 0 }, { lean: 1 }, { lean: 0, dy: 1 }, { lean: -1, dy: 1 }],
  far: recoil(vyperRig, 0.1, 1).map((p) => ({ ...p, dy: 2, spread: 4 })), close: swing({ tag: "k", dy: 2 }),
  cast: [{ tag: "bola", near: [0, -6], far: [5, 6] }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -1 }, { tag: "bola", near: [0, -10], far: [5, 6], lean: -2 }, { tag: "free", near: [12, -1], far: [-3, 7], lean: 4, spread: 4 }, { tag: "free", near: [12, 2], far: [-2, 7], lean: 4, spread: 4 }, { tag: "free", near: [7, 6], lean: 2, spread: 2 }, {}, {}],
  special: { frames: 0, time: 1.75, hit: 1.02 },
  shoot(fx, from, to) { bullet(fx, from, to, "#d8f04a", { n: 5, spread: 3, gap: 0.04, flash: 3 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, BOLA); later(fx, 0.05, 0.5, (g, k) => { for (let i = 0; i < 3; i++) dot(g, to.x - 4 + i * 4, to.y + 2 + k * (10 + i * 4), 2, 3, "#c8f03a", 1 - k); }); fx.burst(to.x, to.y, "#c8f03a", 6, 50); },
  begin(fx, { self, target }) { later(fx, 0.76, 0.27, (g, k) => { const s = self(), t = target(); if (!t) return; const x = s.x + 16 + (t.x - s.x - 16) * k, y = s.y - 8 + (t.y - s.y + 8) * k - Math.sin(k * 3.14) * 12; for (const q of [0, 2.1, 4.2]) { const u = q + k * 26, bx = x + Math.cos(u) * 9, by = y + Math.sin(u) * 6; line(g, x, y, bx, by, 1, "#c9a83c"); oval(g, bx, by, 2, 2, BOLA); } fx.glow(g, x, y, 20, BOLA, 0.7); }); },
  strike(fx, _self, _foes, main) { if (!main) return; fx.shake(0.2); fx.paint(0.3, (g, k) => { for (let i = 0; i < 3; i++) oval(g, main.x, main.y - 6 + i * 7, 15 - k * 2, 4, BOLA, 1 - k, 2); }); shell(fx, main, "#a4a8b2", 0.75, 0.06); when(fx, 0.8, () => { fx.shake(0.3); ring(fx, main.x, main.ground, 34, "#d8dce4"); }); },
});

// ---------- The Doorman ----------

const bellGun = gun({ len: 14, body: "#2a2630", barrel: "#e0b04a", thick: 1.2, wide: 0.9, tip: "#fff0b0" });
const GOLD = "#f0c04a";
const doormanRig: Rig = {
  hip: 17, sh: 26, w: 7, hw: 4, leg: 2.2, arm: 2.4, body: "#8a2038", sleeve: "#8a2038", hand: "#fbf8f2", pants: "#211e28", shoe: "#17141c",
  head: { rows: ["...vvvvvv.", "...vVVvvv.", "...vvvvvv.", "...yyyyyy.", "...hhssss.", "..hhksskk.", "..hhwsswk.", "..hsssssS.", "...ssssss.", "...sskkss.", "....ssss.."], colors: { v: "#8a2038", V: "#c85a70", y: GOLD, h: "#b8502a", s: "#f0d8c8", S: "#fff0e4", k: "#2a1812", w: "#ffffff" } },
  near: [6, 9], far: [6, 9], aim: 0.9,
  chest: (b, p) => { for (let i = 0; i < 4; i++) { b.box(-1 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); b.box(4 + p.x, p.sh + 1 + i * 2, 1, 1, "#ffe08a"); } b.box(0 + p.x, p.sh + 2, 4, 1, GOLD); b.box(0 + p.x, p.sh + 6, 4, 1, GOLD); b.box(-1 + p.x, p.sh - 1, 5, 2, GOLD); b.box(-5 + p.x, p.hip - 1, 10, 1, GOLD); },
  low: (b, p) => { b.box(-3 + p.x * 0.4, p.hip + 1, 1, 13, GOLD); b.ball(-5 + p.x + p.sway, p.hip + 4, 2, 2, GOLD); b.box(-6 + p.x + p.sway, p.hip + 6, 1, 3, "#e8dcb8"); b.box(-4 + p.x + p.sway, p.hip + 6, 1, 4, "#e8dcb8"); },
  front: (b, p) => { b.poly([[-10 + p.x, p.sh + 1], [-8 + p.x, p.sh - 2], [-2 + p.x, p.sh - 1], [-3 + p.x, p.sh + 2]], GOLD); for (let i = 0; i < 3; i++) b.box(-9 + i * 2 + p.x, p.sh + 2, 1, 2, "#fff0b0"); },
  gun: (b, x, y, a, p) => { if (p.tag === "aim") bellGun(b, x, y, a); else if (p.tag === "bell") { b.box(x - 2, y - 4, 8, 1, "#2a2630"); b.poly([[x - 2, y - 4], [x - 1, y - 8], [x + 5, y - 8], [x + 6, y - 4]], GOLD); b.box(x + 1, y - 10, 2, 2, "#fff0b0"); } },
};
const aimDoor = (o: Pose): Pose => ({ tag: "aim", far: [2, 9], ...o });
/** Porta dupla do hotel. `open` de 0 a 1. */
function door(g: CanvasRenderingContext2D, x: number, ground: number, h: number, open: number, a: number, wide = 34) {
  const w = wide, y = ground - h; dot(g, x - w / 2 - 3, y - 4, w + 6, h + 4, "#17100f", a); dot(g, x - w / 2 - 2, y - 3, w + 4, 2, GOLD, a); dot(g, x - w / 2 - 2, y - 1, 2, h + 1, GOLD, a); dot(g, x + w / 2, y - 1, 2, h + 1, GOLD, a);
  dot(g, x - w / 2, y, w, h, open > 0.05 ? "#fff0b0" : "#3a1620", a); const leaf = Math.round((w / 2) * (1 - open * 0.8)); for (const s of [0, 1]) { const lx = s ? x + w / 2 - leaf : x - w / 2; dot(g, lx, y, leaf, h, "#5a1a2a", a); if (leaf > 6) { dot(g, lx + 2, y + 4, leaf - 4, h * 0.36, "#7a2a3c", a); dot(g, lx + 2, y + h * 0.52, leaf - 4, h * 0.36, "#7a2a3c", a); } dot(g, s ? lx + 1 : lx + leaf - 3, y + h * 0.48, 2, 3, "#ffe08a", a); }
}
export const doorman: HeroArt = hero({
  rig: doormanRig, tall: 38, wide: 9, muzzle: [24, -23], idle: [{}, {}, { lean: 2, head: [1, 1] }, { lean: 2, head: [1, 1] }],
  far: [aimDoor({ near: [10, 2], aim: 0 }), aimDoor({ near: [12, 1], aim: 0 }), aimDoor({ near: [9, -1], aim: -0.4, lean: -2 }), aimDoor({ near: [10, 0], aim: -0.2, lean: -1 }), aimDoor({ near: [11, 1], aim: 0 }), {}],
  cast: [{ tag: "bell", near: [9, 3], far: [6, -4] }, { tag: "bell", near: [9, 3], far: [11, 0] }, { tag: "bell", near: [9, 3], far: [8, -5] }, { near: [4, 8], far: [13, -2], lean: 1 }, { near: [4, 8], far: [13, -2], lean: 1 }, { near: [4, 8], far: [12, 0] }, { near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, { near: [8, 10], far: [8, 10], lean: 5, head: [2, 2] }, {}],
  special: { frames: 0, time: 1.8, hit: 1.1 },
  shoot(fx, from, to) { flash(fx, from, GOLD, 5); orb(fx, from, to, { c: GOLD, r: 2, time: 0.15, boom: 7, draw: (g, x, y) => { oval(g, x - 5, y, 3, 3, GOLD, 1, 2); line(g, x - 2, y, x + 6, y, 2, GOLD); dot(g, x + 3, y + 1, 2, 3, "#fff0b0"); dot(g, x + 6, y + 1, 2, 3, "#fff0b0"); } }); },
  begin(fx, { self, target }) {
    const s = self(); fx.paint(0.5, (g, k) => { for (let i = 0; i < 3; i++) oval(g, s.x + 14, s.y - 4, 5 + k * 20 + i * 4, 4 + k * 12 + i * 3, GOLD, (1 - k) * 0.8, 1); }); let last: ReturnType<typeof target>;
    later(fx, 0.3, 0.38, (g, k) => { last = target() ?? last; if (last) { door(g, last.x, last.ground + 1, 54 * Math.min(1, k * 2.4), k > 0.5 ? (k - 0.5) * 2 : 0, 1, 40); if (k > 0.5) fx.glow(g, last.x, last.y, 50, "#ffe08a", k); } }, "under");
    later(fx, 0.68, 0.43, (g, k) => { last = target() ?? last; if (last) { door(g, last.x, last.ground + 2, 54, Math.max(0, 1 - k * 4), 1, 40); if (k > 0.35 && !fx.calm) dot(g, last.x - 20 + Math.sin(k * 60) * 2, last.ground - 50, 1, 48, "#ffe08a", 0.8); } });
  },
  strike(fx, _self, _foes, main) { if (!main) return; fx.shake(0.4); fx.toss(main.id, -14, 14, 0.5); fx.paint(0.55, (g, k) => door(g, main.x, main.ground + 1, 54, Math.min(1, k * 8) * (k > 0.6 ? 1 - (k - 0.6) * 2.5 : 1), Math.min(1, (1 - k) * 4), 40), "under"); fx.paint(0.35, (g, k) => fx.glow(g, main.x, main.y, 60, "#ffe08a", 1 - k)); fx.burst(main.x - 8, main.y, GOLD, 22, 100); },
});

// ---------- Nurse Harrow ----------

type Nurse = { coat: string; trim: string; lining: string; hair: string; streak: string };
const syringe = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a), l = (u: number, u1: number, r: number, c: string) => b.limb(...p(u, 0), ...p(u1, 0), r, r, `!${c}`); l(-6, 13, 2.8, "#140d18"); l(-6, -3, 0.7, "#c9ced8"); b.limb(...p(-6, -2), ...p(-6, 2), 0.7, 0.7, "!#c9ced8"); l(-1, 11, 1.8, "#e4f0f4"); l(2, 11, 1.3, "#ffd83a"); l(13, 20, 0.6, "#eef4fa"); };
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
  rig: white, tall: 38, wide: 9, muzzle: muzzleOf(white, 20, [11, 3]), far: recoil(white, 0.12, 1), close: [{ near: [2, 4], aim: 0, lean: -2 }, { near: [0, 4], aim: 0, lean: -3 }, { near: [13, 1], aim: 0, lean: 5, spread: 4 }, { near: [12, 2], aim: 0, lean: 5, spread: 4 }, { lean: 2 }, {}],
  cast: [{ tag: "open", near: [7, 5], far: [8, 2] }, grim({ tag: "open", near: [7, 5], far: [8, 1], flare: 2 }), ...[0, 1, 2, 3, 4, 5, 6].map((i) => grim({ tag: "open", near: [8, 4], far: [7, -7 - (i % 2)], flare: 4, sway: i % 2, lean: -1 })), { tag: "open", near: [7, 6], far: [8, 3] }],
  special: { frames: 0, time: 1.85, hit: 0.95 },
  shoot(fx, from, to) { for (let i = 0; i < 3; i++) later(fx, i * 0.06, 0.11, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y + (i - 1) * 4 - from.y) * k; line(g, x - 7, y, x, y, 1, "#f4f8fc"); dot(g, x - 9, y - 1, 3, 2, "#ffd83a"); }); when(fx, 0.13, () => fx.burst(to.x, to.y, "#ffe87a", 7, 48)); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x - 4, to.y, "#ffd83a", 8, 50, { g: 120 }); },
  begin(fx) { dim(fx, 1.7, "#12040a", 0.6); },
  strike(fx, _self, foes, main) { fx.shake(0.3); (foes.length ? foes : main ? [main] : []).forEach((f, i) => { fx.paint(0.95, (g, k) => { const h = 38 * Math.min(1, k * 5) * Math.min(1, (1 - k) * 4), a = Math.min(1, (1 - k) * 4); tentacle(g, f.x - 10, f.ground + 2, h, k, 1, a); tentacle(g, f.x + 10, f.ground + 2, h * 0.9, k + 1, -1, a); if (i < 2) terror(g, f.x + 2, f.y - 24 - k * 8, Math.min(0.85, Math.sin(k * 3.14) * 1.2)); }); fx.burst(f.x, f.y, "#ff3a4a", 10, 70); }); },
});

// ---------- Seven ----------

const BOLT = "#7ac8ff";
const coilGun = gun({ len: 18, body: "#5a6a62", barrel: "#8a9a90", stock: "#4a5650", thick: 1.5, wide: 1, tip: BOLT, scope: "#c84a3a" });
const sevenRig: Rig = {
  hip: 14, sh: 24, w: 7.4, hw: 4.8, leg: 2.7, arm: 2.7, body: "#d8d4c8", sleeve: "#4a4654", hand: "#2a2832", pants: "#e8702a", shoe: "#2a2832",
  head: { x: 0, rows: ["..i....i....i.", "..w....w....w.", ".mmmmmmmmmmmm.", "mMMmmmmmmmmmmm", ".dddddddddddd.", "...kkkkkkk....", "...kkkkkkk....", "...kyykyyk....", "...kkkkkkk....", "...kyyyyyk....", "....kkkkk....."], colors: { i: "#e8f4ff", w: "#8a5a3a", m: "#7a8a80", M: "#c8d8cc", d: "#4a5650", k: "#1f1b26", y: "#ffe04a" } },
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
  rig: sevenRig, tall: 36, wide: 11, muzzle: muzzleOf(sevenRig, 18, [11, 4]), far: recoil(sevenRig, 0.12, 1),
  cast: [{ tag: "storm", dy: 3, near: [3, 6], far: [4, 6] }, { tag: "storm", near: [-6, 3], far: [8, 3] }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(storm), { tag: "storm", dy: 1, near: [2, 7], far: [5, 7] }],
  special: { frames: 0, time: 2, hit: 0.95 }, travel: (t) => ({ x: 0, y: 24 * Math.min(1, t / 0.5) * Math.min(1, Math.max(0, (1.95 - t) / 0.3)) }),
  shoot(fx, from, to) { flash(fx, from, BOLT, 4); fx.paint(0.24, (g, k) => { zap(g, from.x, from.y, to.x, to.y, BOLT, 1 - k, Math.floor(k * 5)); fx.glow(g, to.x, to.y, 20, BOLT, 1 - k); }); fx.burst(to.x, to.y, "#c8ecff", 7, 60); },
  begin(fx, { self }) { fx.paint(1.8, (g, k) => { const s = self(), q = Math.min(1, k * 3), a = Math.min(1, (1 - k) * 6) * 0.85; for (let i = 0; i < 9; i++) oval(g, s.x - 44 * q + i * 11 * q, s.y - 34 + Math.sin(i * 2.1 + k * 9) * 3, 13 * q + (i % 3) * 2, 7 * q, i % 2 ? "#2c3654" : "#3c4a70", a); if (Math.floor(k * 22) % 3 === 0) fx.glow(g, s.x, s.y - 34, 50, BOLT, 0.7 * a); }, "under"); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 4; i++) { all.forEach((f, j) => later(fx, i * 0.17 + j * 0.04, 0.15, (g, k) => { zap(g, self.x + 10 + j * 8, self.y - 32, f.x, f.ground, BOLT, 1 - k * 0.6, i * 3 + j + Math.floor(k * 3)); fx.glow(g, f.x, f.ground - 8, 34, BOLT, 1 - k); })); when(fx, i * 0.17, () => { fx.shake(0.25); for (const f of all) fx.burst(f.x, f.ground - 6, "#dff2ff", 5, 80); }); } },
});

// ---------- Violet ----------

const INKY = "#17141f", RED = "#e02a34";
const bigBrush = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); b.limb(...p(-13, 0), ...p(12, 0), 1.8, 1.8, "!#140d18"); b.limb(...p(-13, 0), ...p(11, 0), 0.8, 0.8, "#c83040"); b.limb(...p(11, 0), ...p(14, 0), 2, 2.2, "#c9a45c"); b.limb(...p(14, 0), ...p(20, 0), 3, 1, "#2a2436", true); b.limb(...p(18, 0), ...p(22, 0), 1.6, 0.5, `!${RED}`); };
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
  shoot(fx, from, to) { for (let i = 0; i < 3; i++) orb(fx, from, { ...to, y: to.y + (i - 1) * 4 }, { c: RED, core: "#ff8a8a", r: 2, time: 0.18, arc: (i - 1) * 16, wait: i * 0.05, boom: 5 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 20, RED, { w: 5 }); fx.burst(to.x, to.y, RED, 10, 55, { g: 120 }); },
  // pincelada em círculo e o cenário vira nanquim
  begin(fx, { self }) { const s = self(); fx.paint(0.75, (g, k) => { for (let i = 0; i < 60 * Math.min(1, k * 1.6); i++) { const a = -1.5 + (i / 60) * 6, w = 2 + Math.round(Math.sin((i / 60) * 3.1) * 3); dot(g, s.x + 4 + Math.cos(a) * 30 - w / 2, s.y - 4 + Math.sin(a) * 27 - w / 2, w, w, INKY, Math.min(1, (1 - k) * 4)); } }); later(fx, 0.45, 1.2, (g, k) => { const a = Math.min(1, k * 5, (1 - k) * 5); dot(g, -9, -9, fx.width + 18, 200, "#efe6d2", 0.93 * a); for (let i = 0; i < 6; i++) { const x = (i / 5) * fx.width; const h = 34 + ((i * 17) % 30); for (let j = 0; j < h; j++) { const w = j * 0.75 + Math.sin(j * 0.9 + i) * 2; dot(g, x - w, 138 - h + j, Math.max(1, Math.round(w * 2)), 1, "#5a5666", (0.42 - (j / h) * 0.36) * a); dot(g, x - w, 138 - h + j, 2, 1, INKY, 0.6 * a); } } dot(g, 0, 138, fx.width, 2, INKY, 0.7 * a); oval(g, fx.width * 0.7, 48, 14, 14, RED, 0.9 * a); }, "under"); },
  strike(fx, _self, foes, main) { fx.shake(0.35); (foes.length ? foes : main ? [main] : []).forEach((f, j) => { fx.paint(0.6, (g, k) => { const a = Math.min(1, (1 - k) * 3), q = Math.min(1, k * 7); oval(g, f.x, f.y, 14 * q, 11 * q, RED, 0.75 * a); for (let i = 0; i < 8; i++) { const t = i * 0.8 + j; line(g, f.x + Math.cos(t) * 8, f.y + Math.sin(t) * 7, f.x + Math.cos(t) * (16 + (i % 3) * 5) * q, f.y + Math.sin(t) * (13 + (i % 3) * 4) * q, 2, i % 3 ? RED : INKY, a); } }); fx.burst(f.x, f.y, RED, 14, 90, { g: 160 }); }); },
});

// ---------- Haze ----------

const silenced = gun({ len: 15, body: "#23212b", barrel: "#3a3844", thick: 1.3, wide: 1.3, mag: "#15131a" });
const hazeRig: Rig = {
  hip: 15, sh: 24, w: 6, hw: 4.4, leg: 2.7, arm: 2.3, body: "#23202c", sleeve: "#c85a26", fore: "#1d1b26", hand: "#1d1b26", pants: "#26232f", shoe: "#17151d", shoeW: 4,
  head: { rows: ["...hhhhh...", "..hhHhhhhh.", ".hhHhhhhhh.", ".hhhhkkgkg.", ".hhkkkkgkk.", ".hkkkkgkgk.", "..kyykkyyk.", "..kyYkkyYk.", "..kkkkkkkk.", "...kkkkkk..", "....kkkk..."], colors: { h: "#17141e", H: "#4a4460", k: "#38324a", g: "#e8a83a", y: "#ffd24a", Y: "#fff6c8" } },
  near: [8, 7], far: [11, 4], aim: 0.05,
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
  far: [{ near: [9, 5], far: [12, 2], aim: 0 }, { near: [10, 4], far: [13, 2], aim: 0 }, { near: [8, 4], far: [13, 2], aim: -0.1 }, { near: [10, 4], far: [11, 1], aim: 0 }, { near: [8, 4], far: [13, 2], aim: -0.1 }, {}], close: swing({ tag: "k", far: [-3, 7] }),
  cast: [{ dy: 3, near: [3, 6], far: [4, 6], spread: 2 }, ...Array.from({ length: 13 }, (_, i) => spin(i)), { dy: 2, spread: 2 }],
  special: { frames: 0, time: 1.8, hit: 0.7 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd27a", { n: 4, spread: 6, gap: 0.05, flash: 2 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, "#ffe6a0"); fx.burst(to.x, to.y, "#ffd24a", 6, 50); },
  begin(fx, { self }) { let n = 0; fx.paint(1.65, (g, k) => { if (k < 0.12) return; const s = self(); n++; for (let i = 0; i < 6; i++) { const a = i * 1.047 + n * 0.9, r0 = 18 + ((n * 13 + i * 17) % 20); line(g, s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0 * 0.55, s.x + Math.cos(a) * (r0 + 26), s.y + Math.sin(a) * (r0 + 26) * 0.55, 1, i % 2 ? "#ffd24a" : "#fff6c8", 0.9); } fx.glow(g, s.x, s.y, 34, "#ffc04a", 0.4); }); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 7; i++) all.forEach((f, j) => { const w = i * 0.12 + j * 0.04; later(fx, w, 0.08, (g, k) => line(g, self.x + (f.x - self.x) * k * 0.7, self.y + (f.y - self.y) * k * 0.7, self.x + (f.x - self.x) * Math.min(1, k + 0.3), self.y + (f.y - self.y) * Math.min(1, k + 0.3), 1, "#fff0b0")); when(fx, w + 0.08, () => fx.burst(f.x, f.y + ((i * 5) % 9) - 4, "#ffd24a", 3, 55)); }); },
});

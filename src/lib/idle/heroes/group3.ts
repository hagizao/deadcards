import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, boom, bullet, charge, coat, cut, dash, dim, dot, figure, fist, flash, gun, heal, hero, later, line, muzzleOf, orb, oval, recoil, ring, skirt, slam, slash, stamp, when, type HeroArt, type Pose, type Rig } from "./kit";

const claws = (c: string) => (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); for (const v of [-2, 0, 2]) b.limb(...p(1, v), ...p(6, v * 1.2), 0.9, 0.4, `!${c}`); };

// ---------- Calico ----------

const CAT = { k: "#4a3a58", l: "#b89ad0", L: "#dcc6ee", y: "#ffe04a", d: "#6e5488" };
const SIT = ["..........k.k.", "..........lll.", ".........lylyl", ".........lllll", "........lllld.", "......Lllll...", ".....Llllll...", "k....lllllk...", ".k...lllk.k...", "..kkkkkk.kk..."];
const TROT = [["..............k.k.", "kk............lll.", "..k..........lylyl", "...kLLLllllllllll.", "....llllllllllll..", "....lllllldllll...", "...kk..k....kk.k..", "..k.....k..k....k."], ["..............k.k.", "..............lll.", ".kk..........lylyl", "k..kLLLllllllllll.", "....llllllllllll..", "....lllllldllll...", ".....kk......kk...", ".....kk......kk..."]];
const shotty = gun({ len: 11, body: "#5a5468", barrel: "#8a8498", thick: 1.8, wide: 1.8 });
const calicoRig: Rig = {
  hip: 15, sh: 22, w: 6, hw: 4, leg: 2.3, arm: 2.2, body: "#5e3a96", sleeve: "#5e3a96", hand: "#c8a8e8", pants: "#242c50", shoe: "#8a4ac8", shoeW: 4,
  head: { rows: ["...hhh.....", "..hhHhh....", "..hhhhh....", "...ggg.....", "..hhhhhh...", ".hhhhhhhh..", ".hhsssssS..", ".hswwswws..", ".hswwswws..", "..gsssssS..", "...ssrrs..."], colors: { h: "#1a1522", H: "#4a3e5c", g: "#e8b84a", s: "#7a4a34", S: "#9a6448", w: "#ffffff", r: "#c84a5c" } },
  near: [9, 6], far: [4, 10], aim: 0.05,
  back: (b, p) => { coat(b, p, { c: "#5e3a96", w: 6, len: 13, lining: "#c22a3e" }); if (p.tag !== "solo") { if (p.run) b.map(-31, -8, TROT[p.f % 2], CAT); else b.map(-26, -10, SIT, CAT); } },
  low: (b, p) => coat(b, p, { c: "#5e3a96", w: 6, len: 13, open: 1 })(),
  chest: (b, p) => { b.box(1 + p.x, p.sh, 4, 8, "#f4f0fa"); b.box(2 + p.x, p.sh + 1, 2, 2, "#c9b8dc"); belt(b, p, 5, "#a878e8"); },
  front: (b, p) => { b.poly([[-5 + p.x, p.sh + 3], [-9 + p.x, p.sh - 3], [-1 + p.x, p.sh]], "#7a50b8"); },
  farItem: (b, x, y) => { for (const v of [-1, 1]) b.limb(x + 1, y + v, x + 4, y + v * 1.6, 0.8, 0.5, "!#2a2436"); },
  gun: (b, x, y, a, p) => (p.tag === "claw" || p.tag === "solo" ? claws("#e8d8ff")(b, x, y, a) : shotty(b, x, y, a)),
};
const catRun = (b: Brush, f: number) => b.map(-9, -8, TROT[f % 2], { ...CAT, l: "#7a5a9a", L: "#a884c8", k: "#2a2036" });
export const calico: HeroArt = hero({
  rig: calicoRig, tall: 34, wide: 9, muzzle: muzzleOf(calicoRig, 11, [11, 4]), far: recoil(calicoRig, 0.4, 2),
  close: [{ near: [-3, -5], aim: -1.8, lean: -2, tag: "claw" }, { near: [-2, -7], aim: -1.8, lean: -2, tag: "claw" }, { near: [12, 3], aim: 0.4, far: [2, 4], lean: 4, spread: 4, tag: "claw" }, { near: [3, 7], aim: 0.8, far: [12, 0], lean: 5, spread: 5, tag: "claw" }, { near: [6, 6], far: [9, 6], lean: 2, spread: 2, tag: "claw" }, {}],
  cast: [{ dy: 6, spread: 2, near: [3, 9], tag: "solo", tint: (c) => mix(c, "#2a1a40", 0.5) }, catRun, catRun, catRun, catRun, { dy: 2, near: [12, -2], far: [-9, 2], tag: "solo", flare: 7, spread: 5, aim: 0 }, { dy: 3, near: [12, 2], far: [-9, 5], tag: "solo", flare: 8, spread: 5, flip: true }, { dy: 2, near: [12, 5], far: [-8, 4], tag: "solo", flare: 7, spread: 5, aim: 0.5 }, { dy: 3, near: [8, 6], tag: "solo", flare: 3, flip: true, spread: 3 }, catRun, { dy: 2 }],
  special: { frames: 0, time: 1.6, hit: 0.8 }, travel: dash(0.16, 0.7, 1.3, 1.52, 26),
  shoot(fx, from, to) { flash(fx, from, "#d8a0ff", 6); fx.paint(0.13, (g, k) => { for (let i = 0; i < 6; i++) { const x = from.x + (to.x - from.x) * k; line(g, x - 5, from.y + (to.y - from.y + (i - 2.5) * 5) * k, x, from.y + (to.y - from.y + (i - 2.5) * 5) * k, 1, "#f0d8ff"); } }); when(fx, 0.12, () => fx.burst(to.x, to.y, "#d8a0ff", 9, 50)); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 18, "#e0c0ff", { n: 3, w: 2 }); slash(fx, to.x + 2, to.y, 18, "#c08aff", { n: 3, w: 2, up: true, wait: 0.1 }); fx.burst(to.x, to.y, "#e0c0ff", 7, 55); },
  begin(fx, { self }) { const s = self(); fx.burst(s.x, s.y, "#4a2a6e", 22, 60); fx.paint(0.5, (g, k) => { for (let i = 0; i < 6; i++) oval(g, s.x + Math.cos(i * 1.1) * k * 18, s.y + Math.sin(i * 1.7) * k * 12, 6 * (1 - k), 6 * (1 - k), "#3a2258", 0.8 * (1 - k)); }); },
  strike(fx, self, foes, main) { for (let i = 0; i < 3; i++) slash(fx, self.x + 8, self.y, 28, i % 2 ? "#ff7ac0" : "#c08aff", { wait: i * 0.11, n: 2, w: 3, up: i % 2 === 1 }); ring(fx, self.x, self.ground, 34, "#c08aff"); for (const f of foes.length ? foes : main ? [main] : []) { cut(fx, f.x, f.y, 34, 0.6, "#e0c0ff", 0.08); fx.burst(f.x, f.y, "#c08aff", 10, 75); } fx.shake(0.22); },
});

// ---------- Wraith ----------

const tommy = gun({ len: 18, body: "#6a4426", barrel: "#4a4654", stock: "#5a321c", thick: 1.5, wide: 1, drum: "#8a8498" });
const SUIT = ["#e8384a", "#1a1622", "#3a78e8", "#f08a2a"];
const card = (g: CanvasRenderingContext2D, x: number, y: number, i: number, a = 1) => { dot(g, x - 3, y - 4, 6, 8, "#8a5ac8", a); dot(g, x - 2, y - 3, 4, 6, "#f4ecff", a); dot(g, x - 1, y - 1, 2, 2, SUIT[i % 4], a); };
const wraithRig: Rig = {
  hip: 16, sh: 24, w: 6, hw: 4, leg: 2, arm: 1.9, reach: 14, body: "#f2eef8", sleeve: "#a8713f", fore: "#8a5a30", hand: "#c9a45c", pants: "#6a3a9a", shoe: "#1a1622", shoeW: 4,
  head: { rows: ["....kkkkk..", "...kkKkkkk.", "...kkkkkkk.", "...mmmmmmm.", ".kkkkkkkkkk", "..hhhssss..", ".hhhkssks..", ".hhhwsswsS.", ".hhsssssS..", "..hdssrrs..", "....dsss..."], colors: { k: "#1f1a28", K: "#4a4058", m: "#e02a98", h: "#17121e", s: "#7a4a34", S: "#9a6448", d: "#54301f", w: "#ffffff", r: "#d83a7a" } },
  near: [10, 5], far: [8, 6], grip: 9, aim: 0.06,
  hat: (b, p) => { b.limb(-3 + p.x, p.sh - 8, -8 + p.x - p.sway, p.sh - 14, 1.2, 0.8, "#e02a98", true); b.limb(-8 + p.x - p.sway, p.sh - 14, -11 + p.x - p.sway, p.sh - 11, 0.9, 0.5, "#ff7acc"); },
  // paletó risca de giz como capa
  back: (b, p) => { const s = p.sway, f = p.flare; b.poly([[-6 + p.x, p.sh - 1], [5 + p.x, p.sh - 1], [4 + p.x, p.hip + 8], [-13 + s - f, p.hip + 10], [-9 + p.x - f * 0.5, p.sh + 8]], "#c22a86"); b.poly([[-6 + p.x, p.sh - 1], [-1 + p.x, p.sh - 1], [-5 + p.x, p.hip + 4], [-13 + s - f, p.hip + 10], [-10 + p.x - f * 0.5, p.sh + 8]], "#1f1a28"); for (const d of [0, 3]) b.limb(-6 + d + p.x, p.sh + 1, -11 + d + s - f, p.hip + 8, 0.3, 0.3, "!#5a5068"); },
  chest: (b, p) => { b.box(-2 + p.x, p.sh + 1, 1, 9, "#3a2a48"); b.box(4 + p.x, p.sh + 1, 1, 9, "#3a2a48"); b.box(1 + p.x, p.sh, 3, 2, "#1a1622"); /* mão de verdade no bolso */ b.limb(-4 + p.x, p.sh + 4, -4 + p.x, p.hip + 1, 1.8, 1.5, "#f2eef8", true); belt(b, p, 4, "#1a1622"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free") tommy(b, x, y, a); },
};
export const wraith: HeroArt = hero({
  rig: wraithRig, tall: 36, wide: 10, muzzle: muzzleOf(wraithRig, 18, [11, 4]), far: recoil(wraithRig, 0.12, 1),
  cast: [{ tag: "free", near: [4, 5], far: [5, 4] }, { tag: "free", near: [8, 0], far: [8, -1], head: [-1, -1] }, ...[0, 1, 2, 3].map((i): Pose => ({ tag: "free", near: [10, -6 - (i % 2)], far: [11, -7 - (i % 2)], head: [-1, -1], flare: 3, lean: -1 })), { tag: "free", near: [2, -11], far: [4, -11], lean: -2, flare: 2 }, { tag: "free", near: [12, 4], far: [13, 4], lean: 4, spread: 3, flare: 5 }, { tag: "free", near: [11, 6], far: [12, 6], lean: 3, spread: 3, flare: 3 }, {}],
  special: { frames: 0, time: 1.65, hit: 1.1 },
  shoot(fx, from, to) { bullet(fx, from, to, "#e0a8ff", { n: 3, spread: 5, gap: 0.06 }); },
  begin(fx, { self, target }) { let seen: { x: number; y: number } | null = null; when(fx, 0.25, () => { const t = target(); if (t) fx.toss(t.id, 0, 44, 0.86); }); later(fx, 0.2, 0.9, (g, k) => { const t = target() ?? seen, s = self(); if (!t) return; seen = t; const a = Math.min(1, k * 5); fx.glow(g, t.x, t.y, 36, "#b05aff", 0.8 * a); oval(g, t.x, t.y, 19, 19, "#d8a0ff", a, 1); oval(g, t.x, t.y, 22 + Math.sin(k * 20) * 2, 22 + Math.sin(k * 20) * 2, "#8a3aff", a * 0.7, 1); for (let i = 0; i < 6; i++) { const q = k * 9 + i * 1.05; dot(g, t.x + Math.cos(q) * 22, t.y + Math.sin(q) * 22, 2, 2, "#ffffff", a); } fx.glow(g, s.x + 14, s.y - 8, 14, "#b05aff", a); }); },
  strike(fx, _self, foes, main) { if (!main) return; fx.shake(0.45); boom(fx, main.x, main.ground - 8, 20, "#b05aff", "#f4e4ff"); ring(fx, main.x, main.ground, 54, "#d8a0ff"); for (const f of foes) if (f.id !== main.id) fx.toss(f.id, 8, 10, 0.35); fx.burst(main.x, main.ground, "#8f97ad", 16, 90, { g: 220 }); },
});

// ---------- Lash ----------

const CORD = "#ffcf4a";
const lashRig: Rig = {
  hip: 16, sh: 27, w: 9, hw: 4.6, leg: 2.7, arm: 3.2, reach: 15, body: "#2a78e8", sleeve: "#eec0a0", hand: "#f4ece0", pants: "#26232e", shin: "#6b4830", shoe: "#4a3020",
  head: { x: 0, y: 1, rows: ["...hhhhh..", "..hhhhhhh.", "...hhhhh..", "..ssssss..", ".ssssssss.", ".dssksskk.", ".gsswkswk.", ".dssssssS.", "..shhhhhh.", "..shh.hhs.", "...dssss.."], colors: { h: "#1f1a22", s: "#eec0a0", S: "#ffdcc0", d: "#b8846a", g: "#ffd23a", k: "#2a1812", w: "#ffffff" } },
  near: [6, 10], far: [6, 11],
  back: (b, p) => { b.ball(-10 + p.x, p.sh + 8, 5.4, 5.8, "#6b4830", true); b.ball(-10 + p.x, p.sh + 8, 3.4, 3.8, CORD); b.ball(-10 + p.x, p.sh + 8, 1.2, 1.4, "#4a3020"); },
  chest: (b, p) => { b.box(-5 + p.x, p.sh, 2, 11, "#3a2a20"); b.box(4 + p.x, p.sh, 2, 11, "#3a2a20"); b.box(0 + p.x, p.sh - 1, 4, 2, "#eec0a0"); belt(b, p, 5, "#6b4830", CORD); b.poly([[-6 + p.x, p.hip], [-2 + p.x, p.hip], [-4 + p.sway, p.hip + 8], [-7 + p.sway, p.hip + 7]], "#c8323a"); },
  front: (b, p) => { b.box(-7 + p.x, p.sh + 5, 1, 4, "#3a5a88"); b.box(-8 + p.x, p.sh + 7, 3, 1, "#3a5a88"); },
  farItem: (b, x, y) => { b.ball(x, y, 3, 2.8, "#6b4830", true); b.box(x + 1, y - 1, 2, 2, CORD); },
};
const flex: Pose = { near: [8, -7], far: [8, -6] };
export const lash: HeroArt = hero({
  rig: lashRig, tall: 38, wide: 11, muzzle: [20, -26], idle: [{}, { head: [1, 0] }, { ...flex }, { ...flex, dy: 1 }],
  far: [{ near: [2, 6], far: [-6, -4], lean: -3 }, { near: [2, 6], far: [-8, -9], lean: -4, spread: 1 }, { near: [2, 8], far: [15, 0], lean: 4, spread: 4 }, { near: [2, 8], far: [14, 2], lean: 4, spread: 4 }, { far: [9, 6], lean: 1 }, {}],
  cast: [{ dy: 4, spread: 2, near: [3, 8], far: [5, -9] }, { near: [2, -12], far: [4, -13], kick: [4, -6] }, { near: [10, 4], far: [13, 3], kick: [6, -6] }, { near: [10, -4], far: [13, -5], kick: [6, -6], lean: -2 }, { near: [4, -12], far: [6, -13], kick: [6, -7], lean: -4 }, { near: [4, -13], far: [6, -14], kick: [6, -7], lean: -4 }, { near: [12, 8], far: [14, 8], lean: 6, dy: 5, spread: 7 }, { near: [12, 9], far: [14, 9], lean: 6, dy: 6, spread: 7 }, { near: [8, 9], far: [10, 9], lean: 3, dy: 3, spread: 4 }, {}],
  special: { frames: 0, time: 1.7, hit: 1.08 }, travel: (t) => ({ x: 0, y: t < 0.16 ? 0 : t < 0.5 ? 62 * Math.sin(((t - 0.16) / 0.34) * 1.57) : t < 0.9 ? 62 : Math.max(0, 62 * (1 - ((t - 0.9) / 0.16) ** 2)) }),
  shoot(fx, from, to) { fx.paint(0.26, (g, k) => { const r = Math.min(1, k * 2.4), back = k > 0.55 ? 1 - (k - 0.55) / 0.45 : 1; let px = from.x, py = from.y; for (let i = 1; i <= 16; i++) { const q = (i / 16) * r * back, x = from.x + (to.x - from.x) * q, y = from.y + (to.y - from.y) * q - Math.sin(q * Math.PI * 2) * 15 * (1 - r * 0.8); line(g, px, py, x, y, i > 12 ? 1 : 2, i > 13 ? "#ffffff" : CORD); px = x; py = y; } }); when(fx, 0.1, () => { fist(fx, from, to); }); },
  begin(fx, { self, foes }) {
    when(fx, 0.55, () => { for (const f of foes()) fx.toss(f.id, 0, 46, 0.55); });
    later(fx, 0.42, 0.64, (g, k) => { const s = self(); for (const f of foes()) { const t = Math.min(1, k * 4), x = s.x + 12, y = s.y - 4; line(g, x, y, x + (f.x - x) * t, y + (f.y - y) * t, 1, CORD); line(g, x, y + 1, x + (f.x - x) * t, y + 1 + (f.y - y) * t, 1, "#8a6014", 0.8); if (t === 1) oval(g, f.x, f.y, 9, 4, CORD, 1, 1); } });
  },
  strike(fx, self, foes, main) { for (const f of foes.length ? foes : main ? [main] : []) slam(fx, f.x, f.ground, 40, "#ffe6a0"); ring(fx, self.x, self.ground, 40, "#ffffff"); fx.shake(0.6); },
});

// ---------- Warden ----------

const wardenGun = gun({ len: 16, body: "#2a2832", barrel: "#4a4756", thick: 1.8, wide: 1.4, mag: "#1f1d26" });
const VIO = "#9a6aff";
const wardenRig: Rig = {
  hip: 15, sh: 26, w: 8.6, hw: 5.6, leg: 2.9, arm: 3.2, body: "#28386e", sleeve: "#28386e", hand: "#1a1822", pants: "#1f2646", shin: "#17151e", shoe: "#17151e",
  head: { x: 1, rows: ["...bbbb...", "..bbBbbb..", ".bbBbbbbb.", ".bbBbygbb.", ".bbbbyybb.", "bbbbbbbbbb", ".kkkkkkkk.", ".sssksskk.", ".ssswkswk.", ".ssssssss.", ".shhhhhhh.", ".shhhshhh.", "..sssssss."], colors: { b: "#34508e", B: "#7a9ae0", y: "#ffd23a", g: "#fff0a0", k: "#17151e", s: "#e8b898", w: "#ffffff", h: "#6b4428" } },
  near: [10, 6], far: [6, 11], aim: 0.08,
  low: (b, p) => { coat(b, p, { c: "#28386e", w: 6.6, len: 11, open: 0 })(); b.poly([[4 + p.x, p.hip + 2], [8 + p.x, p.hip + 8], [2 + p.x, p.hip + 8]], "#7a5af0"); b.box(4 + p.x, p.hip, 2, 2, "#e4e0f0"); b.box(4 + p.x, p.hip + 5, 2, 2, "#d8ccff"); },
  chest: (b, p) => { for (let i = 0; i < 4; i++) { b.box(0 + p.x, p.sh + 1 + i * 3, 1, 1, "#ffd23a"); b.box(4 + p.x, p.sh + 1 + i * 3, 1, 1, "#ffd23a"); } b.limb(-5 + p.x, p.sh + 1, 1 + p.x, p.sh + 5, 0.6, 0.6, "!#e8b83a"); b.box(-2 + p.x, p.sh - 1, 6, 2, "#1f2c58"); belt(b, p, 6.6, "#17151e", "#ffd23a"); },
  front: (b, p) => { b.box(-8 + p.x, p.sh + 6, 4, 1, "#ffd23a"); b.box(-8 + p.x, p.sh + 8, 4, 1, "#ffd23a"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free") wardenGun(b, x, y, a); },
};
export const warden: HeroArt = hero({
  rig: wardenRig, tall: 40, wide: 12, muzzle: muzzleOf(wardenRig, 16, [12, 4]), far: recoil(wardenRig, 0.28, 2),
  cast: [{ dy: 2, spread: 3, tag: "free", near: [6, 7], far: [6, 7] }, ...[0, 1, 2, 3].map((i): Pose => ({ dy: 4 + (i % 2), spread: 5, tag: "free", near: [4, 6], far: [4, 6], flare: 1 })), ...[0, 1, 2, 3].map((i): Pose => ({ dy: 1 + (i % 2), spread: 6, tag: "free", near: [-9, 3], far: [10, 2], head: [0, -1], flare: 5 })), { dy: 1, spread: 3, tag: "free" }, {}],
  special: { frames: 0, time: 1.8, hit: 0.86 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd98a", { w: 2, flash: 6 }); },
  punch(fx, from, to) { fist(fx, from, to); fx.shake(0.08); },
  begin(fx, { self }) { charge(fx, self, 0.86, VIO, { r: 34 }); },
  strike(fx, self, foes, main, pals) { for (let i = 0; i < 4; i++) { ring(fx, self.x, self.ground, 100, i % 2 ? "#d8ccff" : VIO, 0.5, i * 0.17); later(fx, i * 0.17, 0.4, (g, k) => oval(g, self.x, self.y, 14 + k * 70, 14 + k * 34, VIO, 0.7 * (1 - k), 2)); when(fx, i * 0.17, () => { fx.shake(0.22); for (const f of foes.length ? foes : main ? [main] : []) fx.burst(f.x, f.y, "#c8b0ff", 5, 60); }); } heal(fx, pals.filter((q) => q.id === self.id), "#c8b0ff"); },
});

// ---------- Infernus ----------

const FIRE = ["#ff5a1a", "#ff9a2a", "#ffe27a"];
const flame = (g: CanvasRenderingContext2D, x: number, y: number, h: number, k: number, a = 1) => { for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round((1 - i / h) * h * 0.42 + Math.sin(k * 30 + i) * 0.8)); dot(g, x - w / 2 + Math.sin(k * 24 + i * 0.6) * i * 0.12, y - i, w, 1, FIRE[i < h * 0.35 ? 2 : i < h * 0.7 ? 1 : 0], a); } };
const infernusRig: Rig = {
  hip: 16, sh: 25, w: 7, hw: 4.4, leg: 2.4, arm: 2.6, body: "#5a5068", sleeve: "#d02a34", fore: "#26305a", hand: "#26305a", pants: "#2a2634", shoe: "#4a2a1c",
  head: { rows: ["....rrrr...", "...rrRrrr..", "...rrrrrr..", "...kkkkkk..", ".rrrrrrrrrr", "...ssssss..", "..sskssk...", "..ssyssys..", "..sssssSs..", "...ssmms...", "...sssss..."], colors: { r: "#d02a34", R: "#ff6a5a", k: "#1a1622", s: "#26305a", S: "#4a5a94", y: "#ffb03a", m: "#ff7a2a" } },
  near: [6, 9], far: [5, 10],
  // fogo no lugar do cabelo, atrás do chapéu
  back: (b, p) => { const w = p.f % 3; for (const [dx, dy, r] of [[-4, -6, 3.6], [-6, -9 - w, 3.2], [-8, -13 - w, 2], [-6, -2, 2.6], [-10, -7 + w, 2]]) b.ball(dx + p.x, p.sh + dy, r, r, "#ff6a1a"); b.ball(-5 + p.x, p.sh - 6, 2, 3, "#ffc84a"); b.box(-7 + p.x, p.sh - 9 - w, 2, 3, "#ffe27a"); },
  chest: (b, p) => { b.box(0 + p.x, p.sh, 4, 9, "#d02a34"); b.box(-4 + p.x, p.sh + 1, 1, 8, "#2a2634"); belt(b, p, 5, "#4a2a1c", "#ffd23a"); b.box(-6 + p.x, p.hip + 1, 2, 5, "#4a9a6a"); b.box(3 + p.x, p.hip + 1, 3, 4, "#c9ced8"); },
  front: (b, p) => { b.poly([[-7 + p.x, p.sh - 1], [-2 + p.x, p.sh - 1], [-3 + p.x, p.sh + 8], [-7 + p.x, p.sh + 7]], "#f4f0ea"); },
  farItem: (b, x, y, p) => { if (p.tag === "hot") { b.limb(x + 1, y - 1, x + 5, y - 1, 0.9, 0.7, "!#26305a"); b.ball(x + 6, y - 1, 1.8, 1.8, "#ffb03a"); } },
};
const HOT = (k: number) => (c: string) => mix(c, "#ffb03a", k);
export const infernus: HeroArt = hero({
  rig: infernusRig, tall: 36, wide: 10, muzzle: [20, -23],
  far: [{ far: [12, 2], tag: "hot" }, { far: [13, 0], tag: "hot" }, { far: [12, -2], tag: "hot", lean: -1 }, { far: [13, 0], tag: "hot" }, { far: [12, -2], tag: "hot", lean: -1 }, { far: [8, 6] }],
  cast: [{ dy: 3, lean: 3, spread: 3 }, { phase: 0.1, lean: 6, near: [-5, 6], far: [6, 4] }, { phase: 0.45, lean: 6, near: [6, 5], far: [-3, 6] }, { phase: 0.8, lean: 6, near: [-5, 6], far: [6, 4] }, { dy: 3, spread: 3, near: [2, 6], far: [2, 6], tint: HOT(0.3) }, { dy: 4, spread: 3, near: [2, 6], far: [2, 6], tint: HOT(0.65) }, { spread: 5, near: [-9, -3], far: [10, -4], tint: HOT(0.5), head: [0, -1] }, { spread: 5, near: [-9, -1], far: [10, -2], tint: HOT(0.2) }, { spread: 3, near: [-5, 5], far: [7, 5] }, { flip: true, phase: 0.2, lean: 2 }, { flip: true, phase: 0.7, lean: 2 }],
  special: { frames: 0, time: 1.75, hit: 0.96 }, travel: dash(0.16, 0.62, 1.42, 1.72, 8),
  shoot(fx, from, to) { for (let i = 0; i < 3; i++) orb(fx, from, { ...to, y: to.y + (i - 1) * 4 }, { c: "#ff7a1a", core: "#ffe27a", r: 2, time: 0.12, wait: i * 0.07, boom: 4 }); fx.paint(0.6, (g, k) => flame(g, to.x, to.y + 4, 8 * (1 - k) + 2, k, 1 - k)); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x - 6, to.y, "#ff9a2a", 10, 60); fx.paint(0.4, (g, k) => flame(g, to.x - 4, to.y + 6, 12 * (1 - k) + 1, k, 1 - k)); },
  begin(fx, { self }) { const trail: { x: number; y: number; k: number }[] = []; fx.paint(1.7, (g, k) => { const s = self(); if (k > 0.08 && k < 0.38 && (!trail.length || s.x - trail[trail.length - 1].x > 7)) trail.push({ x: s.x, y: s.ground, k }); for (const [i, q] of trail.entries()) flame(g, q.x, q.y + 1, 9 + (i % 3) * 3, k + i, Math.min(1, (1 - k) * 4)); }, "under"); later(fx, 0.6, 0.36, (g, k) => { const s = self(); fx.glow(g, s.x, s.y, 14 + k * 34, "#ffb03a", k); }); },
  strike(fx, self, foes) { fx.shake(0.5); boom(fx, self.x, self.y, 34, "#ff6a1a", "#ffe9a0"); ring(fx, self.x, self.ground, 60, "#ffb03a"); for (const f of foes) { fx.toss(f.id, 6, 9, 0.35); fx.paint(1, (g, k) => { for (let i = 0; i < 3; i++) flame(g, f.x - 7 + i * 7, f.ground - 2, (8 + (i % 2) * 4) * (1 - k * 0.6), k + i, Math.min(1, (1 - k) * 3)); }); } },
});

// ---------- Paige ----------

function openBook(b: Brush, x: number, y: number, f: number) {
  b.poly([[x - 9, y - 1], [x, y + 1], [x + 9, y - 1], [x + 9, y + 6], [x, y + 8], [x - 9, y + 6]], "#c22a34"); b.poly([[x - 8, y - 3], [x - 1, y - 1], [x - 1, y + 6], [x - 8, y + 4]], "#f6ecd0"); b.poly([[x + 1, y - 1], [x + 8, y - 3], [x + 8, y + 4], [x + 1, y + 6]], "#fff6e0");
  for (let i = 0; i < 2; i++) { b.box(x - 7, y - 1 + i * 2, 4, 1, "#a89870"); b.box(x + 3, y - 1 + i * 2, 4, 1, "#a89870"); } if (f % 4 === 1) b.poly([[x, y], [x + 3, y - 6], [x + 5, y - 5], [x + 1, y + 5]], "#fffaf0", true); b.box(x - 5, y + 7, 1, 4, "#5aa83a");
}
const paigeRig: Rig = {
  hip: 12, sh: 20, w: 5.6, hw: 4.2, leg: 2, arm: 2.5, reach: 11, body: "#a8c83a", sleeve: "#a8c83a", hand: "#f8d8c4", pants: "#4a8a3a", shoe: "#6b4024", shoeW: 4,
  head: { rows: ["...ooooo...", "..ooOOooo..", ".ooOoooooo.", ".oooooooo..", ".oooososo..", ".oosgggggg.", ".oosgkggkg.", ".ossgggggg.", "..sssssss..", "...ssrrs..."], colors: { o: "#f07a2a", O: "#ffb06a", s: "#f8d8c4", g: "#e8f4ff", k: "#2a4a2a", r: "#d85a5a" } },
  near: [6, 7], far: [9, 5],
  back: (b, p) => { b.limb(-4 + p.x, p.sh - 5, -10 + p.x - p.sway, p.sh, 2.2, 2.8, "#f07a2a", true); b.limb(-10 + p.x - p.sway, p.sh, -10 + p.x - p.sway * 2, p.sh + 7, 2.6, 1, "#f07a2a", true); b.box(-6 + p.x, p.sh - 8, 3, 5, "#d82a3a"); b.box(-8 + p.x, p.sh - 7, 2, 2, "#ff6a72"); },
  low: (b, p) => { skirt(b, p, { c: "#2f6a3a", top: 4.6, w: 7.5, len: 7 }); for (let i = 0; i < 4; i++) b.box(-5 + i * 3 + p.sway * 0.5, p.hip, 1, 6, "#5a9a4a"); b.box(-6 + p.sway * 0.5, p.hip + 3, 12, 1, "#5a9a4a"); },
  chest: (b, p) => { b.box(-3 + p.x, p.sh + 4, 7, 5, "#2f6a3a"); b.box(-3 + p.x, p.sh, 1, 4, "#2f6a3a"); b.box(3 + p.x, p.sh, 1, 4, "#2f6a3a"); b.box(0 + p.x, p.sh - 1, 4, 2, "#c8e85a"); },
  front: (b, p) => { if (p.tag !== "up") openBook(b, 16 + p.x, p.sh + 5 + (p.f % 4 > 1 ? 1 : 0), p.f); else openBook(b, 2 + p.x, p.sh - 21, p.f); },
};
/** Pilha de livros que ergue a Paige no especial. */
const pile = (o: Pose, n: number) => (b: Brush) => { const c = ["#c22a34", "#2f6a8a", "#a8782a", "#5a3a8a"]; for (let i = 0; i < n; i++) { b.box(-10 + (i % 2) * 2, -4 - i * 4, 19, 4, "#140d18"); b.box(-9 + (i % 2) * 2, -4 - i * 4, 17, 3, c[i]); b.box(6 + (i % 2) * 2, -4 - i * 4, 2, 3, "#f6ecd0"); } figure(b, paigeRig, { ...o, lift: n * 4 }); };
const HORSE = [["...........hh.....", "..........hkhh....", "....w.....hhhhh...", "...www...hhh.hh...", "...wwwlllllllllll>", "...wsw..hhh.......", "tt.wwwhhhhh.......", ".thhhhhhhhh.......", ".thhhhhhhhh.......", "t.hhh...hhh.......", "..h.h...h.h.......", ".h...h.h...h......", "h.....h.....h....."], ["...........hh.....", "..........hkhh....", "....w.....hhhhh...", "...www...hhh.hh...", "...wwwlllllllllll>", "...wsw..hhh.......", ".t.wwwhhhhh.......", "tthhhhhhhhh.......", "t.hhhhhhhhh.......", "..hhh...hhh.......", "...hh...hh........", "...hh..hh.........", "....h..h.........."]];
export const paige: HeroArt = hero({
  rig: paigeRig, tall: 31, wide: 9, muzzle: [22, -17],
  far: [{ near: [2, 3] }, { near: [0, 1], lean: -1 }, { near: [11, 3], lean: 2 }, { near: [4, 1] }, { near: [11, 3], lean: 2 }, { near: [8, 5] }],
  // de perto, uma livrada
  close: [{ lean: -2, near: [0, -4], far: [3, -7], tag: "up" }, { lean: -3, near: [0, -6], far: [3, -8], tag: "up" }, { lean: 4, near: [9, 4], spread: 3 }, { lean: 4, near: [9, 5], spread: 3 }, { lean: 1 }, {}],
  cast: [{ dy: 2, near: [3, 5] }, pile({ near: [5, 2] }, 1), pile({ near: [-3, -9], far: [7, -10], tag: "up" }, 2), ...[0, 1, 2, 3, 4].map((i) => pile({ dy: i % 2, near: [-3, -9], far: [7, -10], tag: "up", flare: 2 }, 3)), pile({ near: [4, 2] }, 2), pile({}, 1), {}],
  special: { frames: 0, time: 1.75, hit: 0.98 },
  shoot(fx, from, to) { for (let i = 0; i < 3; i++) orb(fx, from, { ...to, y: to.y + (i - 1) * 6 }, { c: "#e8f0c0", r: 1, time: 0.16, wait: i * 0.06, boom: 3, draw: (g, x, y, k) => { dot(g, x - 3, y - 2 + Math.sin(k * 20) * 1.5, 6, 4, "#fffaf0"); dot(g, x - 2, y - 1 + Math.sin(k * 20) * 1.5, 4, 1, "#a89870"); } }); },
  begin(fx, { self }) { const s = self(); later(fx, 0.42, 1.05, (g, k) => { for (let i = 0; i < 4; i++) { const x = s.x - 50 - i * 26 + k * (fx.width + 130 - s.x + 60), y = s.ground - 22 - (i % 2) * 12; const a = Math.min(1, k * 6, (1 - k) * 5) * 0.88; fx.glow(g, x, y, 30, "#a8ffb8", 0.4 * a); stamp(g, x, y + Math.sin(k * 40 + i) * 2, HORSE[Math.floor(k * 16 + i) % 2], { h: "#c8ffd8", k: "#2f8a5a", w: "#f4fff6", s: "#5ae08a", l: "#fff0a0", ">": "#ffffff", t: "#8aeab0" }, { a, s: 2 }); } }); },
  strike(fx, _self, foes, main, pals) { fx.shake(0.35); (foes.length ? foes : main ? [main] : []).forEach((f) => { fx.toss(f.id, 14, 9, 0.5); fx.burst(f.x, f.y, "#c8ffd8", 12, 85); }); heal(fx, pals, "#a8ffb8"); },
});

// ---------- Viscous ----------

const GOO = "#4ada6a";
const cannon = gun({ len: 15, body: "#23212b", barrel: "#3a3846", thick: 2.4, wide: 2.4, tip: GOO });
const viscousRig: Rig = {
  hip: 14, sh: 24, w: 7.6, hw: 5.4, leg: 3, arm: 3, body: GOO, sleeve: GOO, hand: "#1f1d26", pants: "#3ac45c", shin: "#1f1d26", shoe: "#1f1d26", shoeW: 6,
  head: { x: -1, y: 1, rows: ["...ggggg...", "..gGGgggg..", ".gGGgggggg.", ".gGgggggggg", ".gggWkgWkgg", ".gggWkgWkgg", ".gggggggggg", ".ggggggggd.", "..gggggdd..", "..kkkkkkk..", ".kkkkkkkkk."], colors: { g: "#5ae87a", G: "#e0ffe4", d: "#2aa04a", k: "#1f1d26", W: "#ffffff" } },
  near: [9, 6], far: [5, 10], aim: 0.05,
  chest: (b, p) => { b.limb(-2 + p.x, p.sh + 3, 2 + p.x, p.hip, 1, 1, "!#2a9a48"); b.limb(3 + p.x, p.sh + 4, 1 + p.x, p.hip, 0.7, 0.7, "!#2a9a48"); b.box(-4 + p.x, p.sh + 8 - (p.f % 4) * 2, 2, 2, "#e0ffe4"); b.box(3 + p.x, p.sh + 9 - ((p.f + 2) % 4) * 2, 1, 1, "#e0ffe4"); },
  low: (b, p) => { b.box(-6 + p.x, p.hip + 2, 2, 3 + (p.f % 3), GOO); b.box(4 + p.x, p.hip + 2, 2, 2 + ((p.f + 1) % 3), GOO); },
  gun: cannon,
};
const gooBall = (b: Brush, f: number) => { const a = f * 1.1, sq = f % 2; b.ball(0, -15 + sq, 16 + sq, 15 - sq, GOO, true); b.ball(-5 + Math.cos(a) * 3, -21, 4, 3, "#c8ffd4"); b.ball(Math.cos(a) * 7, -15 + Math.sin(a) * 7, 4.4, 4.4, "#2a9a48"); b.box(Math.cos(a) * 7 - 2, -16 + Math.sin(a) * 7, 2, 2, "#ffffff"); b.box(Math.cos(a) * 7 + 1, -16 + Math.sin(a) * 7, 2, 2, "#ffffff"); for (let i = 0; i < 4; i++) b.box(Math.cos(a + i * 1.6) * 11, -15 + Math.sin(a + i * 1.6) * 10, 2, 2, "#e0ffe4"); };
export const viscous: HeroArt = hero({
  rig: viscousRig, tall: 34, wide: 12, muzzle: muzzleOf(viscousRig, 15, [11, 4]), far: recoil(viscousRig, 0.25, 3), idle: [{}, { dy: 1 }, { dy: 2, spread: 1 }, { dy: 1 }],
  cast: [{ dy: 6, spread: 3 }, (b) => { b.ball(0, -10, 14, 10, GOO, true); b.ball(-4, -13, 3, 2, "#e0ffe4"); }, ...Array.from({ length: 8 }, () => gooBall), (b) => { b.ball(0, -10, 14, 10, GOO, true); b.ball(-4, -13, 3, 2, "#e0ffe4"); }, { dy: 5, spread: 3 }],
  special: { frames: 0, time: 1.85, hit: 0.8 },
  travel: (t, dx) => { const far = dx + 34, k = t < 0.3 ? 0 : t < 0.95 ? (t - 0.3) / 0.65 : t < 1.6 ? 1 - (t - 0.95) / 0.65 : 0; return { x: far * k, y: t > 0.3 && t < 1.6 ? Math.abs(Math.sin((t - 0.3) * 9.7)) * 15 : 0 }; },
  shoot(fx, from, to) { orb(fx, from, to, { c: GOO, core: "#e0ffe4", r: 4, time: 0.18, arc: 8, boom: 9 }); later(fx, 0.18, 0.7, (g, k) => { for (let i = 0; i < 3; i++) dot(g, to.x - 5 + i * 4, to.y - 3 + k * (12 + i * 5), 3, 4, GOO, 1 - k); }); },
  punch(fx, from, to) { fist(fx, from, to); fx.burst(to.x - 6, to.y, GOO, 10, 55, { g: 160 }); },
  begin(fx, { self }) { let n = 0; fx.paint(1.6, () => { if (n++ % 7) return; const s = self(); later(fx, 0, 0.9, (g, k) => oval(g, s.x, s.ground + 1, 8 * (1 - k * 0.5), 2, "#2aa04a", 0.7 * (1 - k)), "under"); }); },
  strike(fx, _self, foes, main) { fx.shake(0.35); const all = foes.length ? foes : main ? [main] : []; for (const f of all) { fx.toss(f.id, 8, 16, 0.45); fx.burst(f.x, f.y, GOO, 12, 80, { g: 180 }); ring(fx, f.x, f.ground, 26, "#a8ffb8"); } when(fx, 0.42, () => { for (const f of all) { fx.toss(f.id, -8, 9, 0.35); fx.burst(f.x, f.y, GOO, 7, 70, { g: 180 }); } }); },
});

// ---------- Drifter ----------

const drifterRig: Rig = {
  hip: 16, sh: 26, w: 8.4, hw: 5, leg: 2.8, arm: 3.2, reach: 19, body: "#6b4a34", sleeve: "#6b4a34", fore: "#c82a34", hand: "#e03a40", pants: "#5a5c36", shoe: "#3a2a22", shoeW: 6,
  head: { x: 5, y: 5, rows: ["..ooooooo..", ".ooOoooooo.", "ooooooooooo", ".hhhhhhhh..", "hhhhhshhh..", "ehhhrsshrs.", "eehhsssssss", ".hhhsssss..", ".hh.dwswsw.", ".h...dsss.."], colors: { o: "#6e7440", O: "#a0a868", h: "#1f1a22", e: "#e8dcd4", s: "#f2ebe6", d: "#b8aca8", r: "#ff2a3a", w: "#ffffff" } },
  near: [7, 15], far: [9, 14], aim: 1,
  back: (b, p) => { b.poly([[-9 + p.x, p.sh + 1], [2 + p.x, p.sh], [4 + p.x, p.hip + 6], [-13 + p.sway - p.flare, p.hip + 9], [-10 + p.sway, p.hip + 4]], "#5a3c2a"); },
  low: (b, p) => { const s = p.sway; b.poly([[-7 + p.x, p.hip - 3], [-1 + p.x, p.hip - 3], [-4 + s, p.hip + 7], [-7 + s, p.hip + 5], [-11 + s - p.flare, p.hip + 8]], "#6b4a34"); },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh], [7 + p.x, p.sh + 1], [5 + p.x, p.hip], [1 + p.x, p.hip]], "#eee6dc"); b.box(3 + p.x, p.sh + 5, 3, 3, "#b8202c"); b.box(2 + p.x, p.sh + 9, 2, 2, "#b8202c"); },
  front: (b, p) => { b.poly([[-5 + p.x, p.sh + 3], [-7 + p.x, p.sh - 6], [0 + p.x, p.sh - 1], [4 + p.x, p.sh + 3], [1 + p.x, p.sh + 7]], "#c8242e"); b.box(-5 + p.x, p.sh - 2, 1, 4, "#ff6a6a"); if (p.tag) { b.box(p.x + 5, p.sh, 3, 2, "#ff2a3a"); b.box(p.x + 9, p.sh, 3, 2, "#ff2a3a"); } },
  // no escuro só os olhos aparecem
  gun: claws("#f0d8d0"), farItem: (b, x, y) => { for (const v of [-2, 0, 2]) b.limb(x + 1, y + v, x + 5, y + v + 1, 0.8, 0.4, "!#f0d8d0"); },
};
const night = (c: string) => (c === "#ff2a3a" ? "#ff4a5a" : mix(c, "#08040c", 0.86));
const swipe: Pose[] = [{ near: [-4, 13], aim: 1.4, lean: -1, dy: 2 }, { near: [-8, 12], aim: 1.8, lean: -3, dy: 3, spread: 2 }, { near: [16, 0], aim: -0.4, lean: 5, spread: 5 }, { near: [10, -10], aim: -1.2, lean: 4, spread: 5, dy: -1 }, { near: [9, 6], aim: 0.5, lean: 2, spread: 2 }, {}];
export const drifter: HeroArt = hero({
  rig: drifterRig, tall: 34, wide: 12, muzzle: [20, -20], idle: [{ dy: 1 }, { dy: 1, head: [1, -1] }, { dy: 2, head: [1, 0] }, { dy: 2 }],
  // corre de quatro
  run: (f) => ({ dy: 6 - (f % 3 === 1 ? 1 : 0), lean: 7, near: [f < 3 ? 14 : 5, 16], far: [f < 3 ? 2 : 12, 15], head: [1, 1] as Pt }),
  far: swipe, close: swipe,
  cast: [{ dy: 3, lean: 2, head: [0, 1] }, { dy: 6, lean: 3, tint: night, tag: "eyes" }, { dy: 7, lean: 4, tint: night, tag: "eyes", spread: 3 }, { near: [-8, 8], aim: 1.6, dy: 5, lean: 2, spread: 4, tint: night, tag: "eyes" }, { near: [16, -2], aim: -0.5, lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [10, -12], aim: -1.2, lean: 4, spread: 6, dy: -2, tint: night, tag: "eyes" }, { near: [6, 12], far: [17, -2], lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [16, -4], aim: -0.6, lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [10, -10], aim: -1.2, lean: 4, spread: 5, tint: night, tag: "eyes" }, { dy: 6, lean: 3, tint: night, tag: "eyes" }, { dy: 3, lean: 2, tint: (c) => mix(c, "#08040c", 0.4) }, {}],
  special: { frames: 0, time: 1.9, hit: 0.78 }, travel: dash(0.58, 0.72, 1.46, 1.72, 30),
  // de longe, a garra lança três riscos de sangue
  shoot(fx, from, to) { fx.paint(0.17, (g, k) => { const x = from.x + (to.x - from.x) * k; for (const v of [-6, 0, 6]) { line(g, x - 9, from.y + (to.y - from.y) * k + v + 5, x, from.y + (to.y - from.y) * k + v - 3, 2, "#ff3a4a"); dot(g, x - 1, from.y + (to.y - from.y) * k + v - 4, 2, 2, "#ffd0d0"); } }); when(fx, 0.17, () => fx.burst(to.x, to.y, "#d8202e", 9, 60)); },
  punch(fx, _from, to) { slash(fx, to.x + 3, to.y, 22, "#ff3a4a", { up: true, n: 3, w: 2 }); fx.burst(to.x, to.y, "#d8202e", 10, 65); },
  begin(fx) { dim(fx, 1.8, "#050208", 0.9); },
  strike(fx, _self, foes, main) { (foes.length ? foes : main ? [main] : []).forEach((f, i) => { const w = i * 0.13; later(fx, w, 0.5, (g, k) => { const a = Math.min(1, (1 - k) * 2.4); dot(g, f.x + 13, f.y - 13, 3, 2, "#ff2a3a", a); dot(g, f.x + 19, f.y - 13, 3, 2, "#ff2a3a", a); fx.glow(g, f.x + 17, f.y - 12, 14, "#ff2a3a", 0.6 * a); }); slash(fx, f.x + 3, f.y, 24, "#ff3a4a", { wait: w + 0.05, n: 3, w: 3, up: i % 2 === 0, life: 0.26 }); when(fx, w + 0.05, () => { fx.shake(0.25); fx.burst(f.x, f.y, "#d8202e", 16, 90, { g: 140 }); }); }); },
});

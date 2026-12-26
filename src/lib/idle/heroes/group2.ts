import { mix, turned, type Brush, type Pt } from "../brush";
import { beam, belt, blade, boom, bullet, charge, coat, cut, dash, dim, dot, figure, flash, gun, heal, hero, later, line, muzzleOf, orb, oval, recoil, ring, skirt, slam, slash, stamp, swing, when, type HeroArt, type Placed, type Pose, type Rig } from "./kit";

// ---------- Ivy ----------

const ivyGun = gun({ len: 19, body: "#8a5a32", barrel: "#6f4a2c", stock: "#6b4024", thick: 1.6, wide: 1, mag: "#4d8a3a", tip: "#9adf5a" });
function batWing(b: Brush, x: number, y: number, open: number, c: string, rib: string) {
  // três dedos com a pele esticada entre eles
  const tip: Pt = [x - 10 - open * 6, y - 12 - open * 5], mid: Pt = [x - 18 - open * 4, y + 2 - open * 6], low: Pt = [x - 13 - open * 2, y + 13 - open * 7];
  b.poly([[x, y], tip, [x - 12 - open * 3, y - 2 - open * 5], mid, [x - 11 - open, y + 5 - open * 5], low, [x - 1, y + 7]], c);
  b.limb(x, y, ...tip, 0.8, 0.6, `!${rib}`); b.limb(x, y, ...mid, 0.7, 0.5, `!${rib}`); b.limb(x, y + 1, ...low, 0.7, 0.5, `!${rib}`);
}
const ivyRig: Rig = {
  hip: 11, sh: 20, w: 6, hw: 4.4, leg: 2.6, arm: 2.2, body: "#d8d0b8", sleeve: "#d8d0b8", fore: "#4d8a3a", hand: "#d8d0b8", pants: "#7c2440", shin: "#d8d0b8", shoe: "#b8ae92",
  head: { rows: ["....vvvvv...", "e..vvvvvvv.e", "ee.vVvvvvvee", "eeehhhhhheee", ".eehhhsssse.", "..hhhysysss.", "..hhssssssss", "..hhhssssnn.", ".hhh.ssss..."], colors: { v: "#7c2440", V: "#b04a68", e: "#c4bca2", h: "#1d1a24", s: "#e4dcc6", y: "#ffd23a", n: "#8f866c" } },
  near: [9, 5], far: [8, 6], grip: 9, aim: 0.1,
  back: (b, p) => { batWing(b, -4 + p.x, p.sh + 3, p.flare / 4 + (p.sway > 0 ? 0.25 : 0), "#cfc5a6", "#a89d7e"); b.limb(-3 + p.x, p.hip, -13 + p.sway, p.hip + 5, 1.3, 1, "#d8d0b8"); b.limb(-13 + p.sway, p.hip + 5, -18 + p.sway, p.hip - 1, 1, 0.8, "#d8d0b8"); b.box(-20 + p.sway, p.hip - 4, 3, 3, "#6fae4a"); },
  chest: (b, p) => { b.box(-4 + p.x, p.sh, 1, 9, "#7c2440"); b.box(3 + p.x, p.sh, 1, 9, "#7c2440"); belt(b, p, 5, "#5c1a30"); },
  low: (b, p) => { b.ball(-3 + p.x * 0.4, p.hip + 3, 3.6, 3.4, "#7c2440"); b.ball(3 + p.x * 0.4, p.hip + 3, 3.6, 3.4, "#8c2c4a"); },
  gun: (b, x, y, a, p) => { if (p.tag === "stone") return; ivyGun(b, x, y, a); const q = turned(x, y, a); for (const u of [3, 8, 13]) b.box(...q(u, u % 2 ? -2 : 0), 2, 2, "#6fae4a"); },
};
const stone = (c: string) => mix(mix(c, "#a4acb8", 0.62), "#6a7280", 0.3);
const curled: Pose = { dy: 4, near: [5, 7], far: [5, 7], tag: "stone", tint: stone, flare: 0, spread: -1 };
export const ivy: HeroArt = hero({
  rig: ivyRig, tall: 30, wide: 10, muzzle: muzzleOf(ivyRig, 19, [11, 3]),
  idle: [{ dy: 1 }, { dy: 1, flare: 2 }, { dy: 2 }, { dy: 2 }], far: recoil(ivyRig, 0.14, 1),
  cast: [{ dy: 4, flare: -2, spread: 2, tag: "stone", far: [3, 8] }, { dy: 0, flare: 7, near: [3, 8], far: [4, 8], tag: "stone" }, { dy: 1, flare: -3, near: [3, 8], far: [4, 8], tag: "stone" }, { dy: 0, flare: 7, near: [3, 8], far: [4, 8], tag: "stone" }, curled, curled, curled, curled, { ...curled, tint: (c) => mix(c, "#8f97a3", 0.45), flare: 3 }, { dy: 2, flare: 6, spread: 2 }],
  special: { frames: 0, time: 1.7, hit: 0.98 },
  travel: (t, dx) => { const k = Math.min(1, Math.max(0, (t - 0.17) / 0.55)), fall = Math.max(0, Math.min(1, (t - 0.76) / 0.22)), back = Math.max(0, Math.min(1, (t - 1.4) / 0.28)); return { x: dx * k * (1 - back), y: 74 * Math.sin(k * 1.57) * (1 - fall * fall) }; },
  shoot(fx, from, to) { bullet(fx, from, to, "#d6f59a", { n: 3, spread: 4 }); fx.burst(from.x + 3, from.y, "#6fae4a", 5, 34, { g: 60 }); },
  strike(fx, self, foes, _main, pals) {
    slam(fx, self.x, self.ground, 52, "#cfd6de"); const seeds = foes.length ? foes.map((f) => f.x) : [self.x + 20];
    fx.paint(0.75, (g, k) => { const h = 13 * Math.min(1, k * 7) * Math.min(1, (1 - k) * 4); for (const x of seeds) for (let i = -1; i < 2; i++) { line(g, x + i * 6, self.ground + 2, x + i * 7, self.ground - h + Math.abs(i) * 3, 2, i % 2 ? "#a83a4e" : "#4d8a3a"); dot(g, x + i * 7, self.ground - h + Math.abs(i) * 3 - 1, 1, 1, "#e8ffc0"); } });
    when(fx, 0.35, () => { fx.burst(self.x, self.y, "#aab2be", 18, 80, { g: 200 }); heal(fx, pals.filter((q) => q.id === self.id), "#9adf5a"); });
  },
});

// ---------- Bebop ----------

const RAY = "#4ab8ff";
function claw(b: Brush, x: number, y: number, a: number, open: number) {
  const p = turned(x, y, a), l = (u: number, v: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u, v), ...p(u1, v1), r, r, `!${c}`);
  l(-2, 0, 6, 0, 3.6, "#140d18"); l(-2, 0, 6, 0, 2.6, "#c4502a"); l(-1, -1.6, 5, -1.6, 0.6, "#f08a52");
  for (const s of [-1, 0, 1]) { l(6, s * 2, 11, s * (2 + open * 3), 1.6, "#140d18"); l(6, s * 2, 11, s * (2 + open * 3), 0.7, "#5c5866"); l(11, s * (2 + open * 3), 12, s * (2 + open * 2.6), 0.8, RAY); }
}
const wreck = (b: Brush, x: number, y: number) => { b.ball(x, y + 4, 6.6, 6.6, "#4a4754", true); for (let i = 0; i < 8; i++) b.box(x - 1 + Math.cos(i * 0.785) * 7.4, y + 3 + Math.sin(i * 0.785) * 7.4, 2, 2, "#c9ced8"); b.box(x - 1, y + 1, 4, 1, "#ffd23a"); b.box(x + 2, y + 2, 1, 2, "#ffd23a"); b.box(x - 1, y + 4, 3, 1, "#ffd23a"); b.box(x - 1, y + 5, 1, 2, "#ffd23a"); b.box(x - 1, y + 7, 4, 1, "#ffd23a"); };
const bebopRig: Rig = {
  hip: 15, sh: 27, w: 8.6, hw: 5.4, leg: 2.8, arm: 3.1, body: "#b8482a", sleeve: "#c4502a", fore: "#2a2730", hand: "#3a3742", pants: "#b09a6c", shin: "#5c5866", shoe: "#2f2c36", shoeW: 6,
  head: { x: 0, y: 1, rows: ["...yyyyy...", "..yyYYyyy..", ".yyyyyyyyy.", ".ooooooooo.", ".ogGoogGoo.", ".oggooggoo.", ".ooooooooo.", "..kkkkkkk..", "...kkkkk..."], colors: { y: "#e8b82a", Y: "#fff0a0", o: "#c4502a", g: "#4dff8a", G: "#eafff0", k: "#2a2730" } },
  near: [10, 7], far: [5, 14], aim: 0.05,
  back: (b, p) => { b.box(-15 + p.x, p.sh + 4, 9, 10, "#1a140e"); b.box(-14 + p.x, p.sh + 5, 7, 8, "#5c7a3a"); b.box(-14 + p.x, p.sh + 8, 7, 1, "#3d5426"); },
  chest: (b, p) => { b.box(-5 + p.x, p.sh + 4, 8, 5, "#2a2730"); b.box(-4 + p.x, p.sh + 5, 6, 1, "#ff9a4a"); b.box(-4 + p.x, p.sh + 7, 6, 1, "#ff9a4a"); b.limb(-3 + p.x, p.sh + 10, 3 + p.x, p.hip, 0.8, 0.8, "!#17141c"); belt(b, p, 6, "#6b4a2a", "#e8b82a"); },
  low: (b, p) => { b.poly([[-6 + p.x, p.hip], [6 + p.x, p.hip], [7, p.hip + 7], [-7, p.hip + 7]], "#b09a6c"); for (let i = 0; i < 7; i++) b.box(-7 + i * 2, p.hip + 7, 1, 1 + (i % 2), "#8a774e"); },
  // ombro gigante do lado da bola de demolição
  hat: (b, p) => { b.ball(9 + p.x * 0.6, p.sh + 1, 5.6, 5, "#e8b82a", true); b.box(6 + p.x * 0.6, p.sh, 6, 1, "#a87a14"); if (p.f % 4 === 1) { b.box(10 + p.x, p.sh - 8, 2, 2, "#dfe6ee"); b.box(12 + p.x, p.sh - 11, 2, 2, "#b8c0cc"); } },
  farItem: wreck, gun: (b, x, y, a, p) => claw(b, x, y, a, p.tag === "open" ? 1.4 : 0.5),
};
export const bebop: HeroArt = hero({
  rig: bebopRig, tall: 37, wide: 13, muzzle: muzzleOf(bebopRig, 13, [11, 5], 0), idle: [{}, { head: [1, 0] }, { head: [1, 1] }, { head: [0, 1] }],
  far: [{ near: [10, 6], aim: 0, tag: "open" }, { near: [11, 5], aim: 0, tag: "open" }, { near: [10, 5], aim: 0, tag: "open", lean: -1 }, { near: [11, 5], aim: 0, tag: "open" }, { near: [10, 5], aim: 0, tag: "open", lean: -1 }, {}],
  close: [{ lean: -2, far: [-2, 8] }, { lean: -4, far: [-8, 4], spread: 1 }, { lean: 5, far: [15, 0], spread: 5 }, { lean: 5, far: [14, 2], spread: 5 }, { lean: 2, far: [9, 9], spread: 2 }, {}],
  cast: [{ dy: 2, spread: 4, near: [8, 7], tag: "open" }, ...[0, 1, 2, 3].map((i): Pose => ({ dy: 3 + (i % 2), spread: 5, near: [9, 5], aim: 0, tag: "open", lean: -1 })), ...[0, 1, 2, 3].map((i): Pose => ({ dy: 3, spread: 6, near: [8 - (i % 2), 5], aim: 0, tag: "open", lean: -4 })), { dy: 2, spread: 3 }, {}],
  special: { frames: 0, time: 1.8, hit: 0.85 }, travel: (t) => ({ x: t < 0.85 ? 0 : t < 1.45 ? -13 * ((t - 0.85) / 0.6) : -13 * Math.max(0, 1 - (t - 1.45) / 0.3), y: 0 }),
  shoot(fx, from, to) { fx.paint(0.3, (g, k) => { for (const s of [-3, 0, 3]) line(g, from.x - 2, from.y + s, from.x + 5, from.y, 1, RAY); line(g, from.x + 5, from.y, to.x, to.y + Math.sin(k * 40) * 2, 2, RAY, 1 - k * 0.6); line(g, from.x + 5, from.y, to.x, to.y + Math.sin(k * 40) * 2, 1, "#ffffff", 1 - k * 0.6); fx.glow(g, to.x, to.y, 18, RAY, 1 - k); }); fx.burst(to.x, to.y, "#ffb06a", 5, 50); },
  punch(fx, _from, to) { boom(fx, to.x - 6, to.y, 9, "#ffb06a"); ring(fx, to.x, to.ground, 24, "#ffd9a0", 0.3); fx.toss(to.id, 8, 2, 0.3); fx.shake(0.14); },
  begin(fx, { self }) { charge(fx, self, 0.85, RAY, { r: 26, dx: 22, dy: 0 }); },
  strike(fx, self, foes, main) { fx.shake(0.55); const x = self.x + 11, y = self.y + 1; beam(fx, x, y, fx.width + 10, y + 3, 17, RAY, 0.6); for (const f of foes.length ? foes : main ? [main] : []) { fx.burst(f.x, f.y, "#bfe6ff", 12, 90); fx.toss(f.id, 9, 0, 0.5); } fx.paint(0.6, (g, k) => { for (let i = 0; i < 9; i++) dot(g, x + i * 24 + k * 20, self.ground + 1, 12, 1, RAY, 0.6 * (1 - k)); }, "under"); },
});

// ---------- Silver ----------

const lever = gun({ len: 19, body: "#8a5530", barrel: "#6a6874", stock: "#7a4a2a", thick: 1.4, wide: 1 });
const silverRig: Rig = {
  hip: 15, sh: 25, w: 6.6, hw: 4.6, leg: 2.6, arm: 2.7, body: "#1f1c26", sleeve: "#c4682e", fore: "#f0c8ac", hand: "#f0c8ac", pants: "#4a6a94", shin: "#4a6a94", shoe: "#6b4830", shoeW: 6,
  head: { x: -1, rows: ["..e....e...", "..ehhhhe...", ".hhhHhhhh..", "hhhHhhhhhh.", "hhhhhhhhhh.", "hhhhhsssss.", "hhhhkssksk.", "hhhhwsswsw.", "hhhhssssss.", "hhhhssmmw..", "hhhh.sss...", "hhh........"], colors: { h: "#ead9a8", H: "#fff6d8", e: "#c9b482", s: "#f0c8ac", k: "#3a2418", w: "#ffffff", m: "#a04a44" } },
  near: [9, 5], far: [8, 6], grip: 9, aim: 0.1,
  back: (b, p) => { b.limb(-4 + p.x, p.hip, -12 + p.sway, p.hip + 2, 2, 3, "#e4d6b0", true); b.limb(-12 + p.sway, p.hip + 2, -17 + p.sway * 2, p.hip - 5, 3, 1.4, "#e4d6b0", true); b.poly([[-7 + p.x, p.sh - 2], [1 + p.x, p.sh - 2], [-3 + p.x, p.sh + 11], [-9 + p.x - p.sway * 0.5, p.sh + 12]], "#d8c692"); },
  chest: (b, p) => { b.poly([[-7 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip - 1], [-6 + p.x, p.hip - 1]], "#c4682e"); b.box(5 + p.x, p.sh, 2, 9, "#c4682e"); b.ball(-4 + p.x, p.sh, 3, 1.8, "#efe4c4"); b.ball(4 + p.x, p.sh, 2.6, 1.6, "#efe4c4"); belt(b, p, 5, "#3a2418", "#c9ced8"); b.box(-4 + p.x, p.hip + 2, 3, 1, "#c9ced8"); b.box(1 + p.x, p.hip + 3, 2, 1, "#f0c8ac"); },
  gun: lever,
};
const wolfRig: Rig = {
  hip: 16, sh: 30, w: 11, hw: 5.6, leg: 3.4, arm: 3.8, reach: 19, body: "#d8c89c", sleeve: "#d8c89c", hand: "#8f8672", pants: "#4a6a94", shin: "#c4b48a", shoe: "#6e6656", shoeW: 7,
  head: { x: 7, y: 2, rows: ["ee...ee......", "ehhhhee......", "hhhHhhhh.....", "hhhhyhhyh....", "hhhhhhhhhhhh.", "hhhhhhhhhhnnn", ".hhhhhwmwmwm.", "..hhhhmmmmm..", "...hhhhhww..."], colors: { h: "#d8c89c", H: "#fff6d8", e: "#8f8672", y: "#ffb52a", n: "#1a1418", w: "#ffffff", m: "#8c2430" } },
  near: [9, 12], far: [10, 11],
  back: (b, p) => { b.limb(-6 + p.x, p.hip, -16 + p.sway, p.hip - 2, 2.6, 4, "#d8c89c", true); b.limb(-16 + p.sway, p.hip - 2, -23 + p.sway, p.hip - 9, 4, 1.6, "#efe4c4", true); },
  chest: (b, p) => { b.ball(4 + p.x, p.sh + 7, 5, 6, "#efe4c4"); b.poly([[-11 + p.x, p.sh + 2], [-6 + p.x, p.sh], [-4 + p.x, p.hip - 3], [-7 + p.x, p.hip - 1]], "#a8501e"); belt(b, p, 6, "#3a2418", "#c9ced8"); },
  gun: (b, x, y, a) => { const p = turned(x, y, a); for (const v of [-2, 0, 2]) b.limb(...p(1, v), ...p(5, v + 0.5), 0.8, 0.4, "!#17141c"); },
  farItem: (b, x, y) => { for (const v of [-2, 0, 2]) b.limb(x + 1, y + v, x + 5, y + v, 0.8, 0.4, "!#17141c"); },
};
const wolf = (o: Pose) => (b: Brush) => figure(b, wolfRig, o);
export const silver: HeroArt = hero({
  rig: silverRig, tall: 36, wide: 11, muzzle: muzzleOf(silverRig, 19, [11, 3]),
  far: [{ near: [10, 4], aim: 0.03 }, { near: [11, 3], aim: 0 }, { near: [7, 2], aim: -0.4, lean: -2 }, { near: [8, 4], aim: -0.9, lean: -1 }, { near: [8, 4], aim: -0.5 }, {}],
  close: [{ lean: -2, near: [6, 6] }, { lean: -4, near: [5, 6], aim: -0.6, kick: [8, -9] }, { lean: -5, near: [4, 5], aim: -0.8, kick: [18, -14] }, { lean: -5, near: [4, 5], aim: -0.8, kick: [17, -13] }, { lean: -3, near: [6, 5], aim: -0.4, kick: [9, -5] }, {}],
  cast: [{ dy: 4, lean: 3, near: [3, 8], aim: 0.9, spread: 2 }, { dy: 6, lean: 4, near: [2, 8], aim: 1, spread: 3, tint: (c) => mix(c, "#fff6d8", 0.35) }, wolf({ dy: 7, near: [6, 12], far: [6, 12] }), wolf({ dy: -1, lean: -3, head: [-2, -3], near: [-6, 10], far: [4, 10], aim: 1 }), wolf({ dy: -1, lean: -3, head: [-2, -4], near: [-7, 9], far: [5, 9], aim: 1 }), wolf({ dy: 3, lean: 5, phase: 0.2, near: [2, 11] }), wolf({ dy: 1, lean: 6, near: [15, 7], far: [4, 8], spread: 6, aim: 0.1 }), wolf({ dy: 2, lean: 6, near: [2, 11], far: [16, 7], spread: 6 }), wolf({ dy: 1, lean: 6, near: [16, 9], far: [4, 8], spread: 6, aim: 0.2 }), wolf({ dy: 2, lean: 6, near: [2, 11], far: [16, 5], spread: 6 }), { dy: 4, lean: 2, near: [4, 8], aim: 0.8, tint: (c) => mix(c, "#fff6d8", 0.35) }, { dy: 1 }],
  special: { frames: 0, time: 2.05, hit: 1.05 }, travel: dash(0.82, 1.03, 1.65, 1.95, 2, 10),
  shoot(fx, from, to) { flash(fx, from, "#ffb347", 7); fx.paint(0.13, (g, k) => { for (let i = 0; i < 6; i++) { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y + (i - 2.5) * 5) * k; line(g, x - 6, y, x, y, 1, "#ffe0a0"); } }); when(fx, 0.12, () => fx.burst(to.x, to.y, "#ffcf6b", 9, 50)); },
  punch(fx, _from, to) { boom(fx, to.x - 7, to.y + 2, 6, "#ffe2b0", "#ffffff"); fx.toss(to.id, 10, 2, 0.35); fx.shake(0.1); },
  begin(fx, { self }) { fx.paint(1, (g, k) => { const s = self(), a = Math.min(1, k * 4, (1 - k) * 4); fx.glow(g, s.x - 6, s.y - 34, 44, "#dfe8ff", 0.6 * a); oval(g, s.x - 6, s.y - 34, 15, 15, "#eef2ff", 0.9 * a); oval(g, s.x - 10, s.y - 38, 3, 3, "#c4cce4", 0.9 * a); oval(g, s.x - 1, s.y - 30, 2, 2, "#c4cce4", 0.9 * a); }, "under"); when(fx, 0.32, () => { const s = self(); fx.burst(s.x, s.y, "#e4d6b0", 20, 80); }); },
  strike(fx, _self, foes, main) { fx.shake(0.3); const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 4; i++) for (const f of all) { slash(fx, f.x + 4, f.y, 22, "#fff0c8", { wait: i * 0.14, n: 3, w: 2, up: i % 2 === 1 }); if (i) when(fx, i * 0.14, () => fx.burst(f.x, f.y, "#e4d6b0", 4, 60)); } },
});

// ---------- Mina ----------

const minaGun = gun({ len: 11, body: "#d8dee8", barrel: "#f2f6fa", thick: 1, wide: 0.8 });
const BAT = ["r.......r", "rr..r..rr", "rrrrrrrrr", ".r.rrr.r.", "....r...."], BAT2 = ["...rrr...", "..rrrrr..", ".rr.r.rr.", "rr.....rr"];
/** Guarda-chuva aberto em asa de morcego; `a` aponta o topo. */
function brolly(b: Brush, x: number, y: number, a: number) {
  const p = turned(x, y, a), n = 6, rim: Pt[] = [];
  for (let i = 0; i <= n; i++) { const t = -1.5 + (i / n) * 3; rim.push(p(13 + Math.cos(t) * 5 - 2, Math.sin(t) * 13)); }
  const edge: Pt[] = []; for (let i = n; i >= 0; i--) { edge.push(p(7 + (i % 2 ? 3 : 0), -13 + (i / n) * 26)); }
  b.poly([...edge.map(([u, v]): Pt => [u, v])], "#c8203a", true); b.poly([...rim, ...edge], "#1d1a28");
  for (const v of [-7, 0, 7]) b.limb(...p(15 - Math.abs(v) * 0.3, v * 0.6), ...p(9, v * 1.4), 0.4, 0.4, "!#4a4462");
  b.limb(...p(-5, 0), ...p(9, 0), 0.6, 0.6, "!#c9ced8");
}
const closed = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); b.limb(...p(-4, 0), ...p(4, 0), 1.6, 1.6, "!#140d18"); b.limb(...p(4, 0), ...p(20, 0), 3.4, 1.4, "!#140d18"); b.limb(...p(-4, 0), ...p(4, 0), 0.7, 0.7, "!#c8203a"); b.limb(...p(4, 0), ...p(18, 0), 2.4, 0.8, "#2b2640"); b.limb(...p(5, 1), ...p(15, 0.6), 0.5, 0.4, "!#c8203a"); b.limb(...p(18, 0), ...p(22, 0), 0.6, 0.4, "!#e4eaf2"); };
const minaRig: Rig = {
  hip: 16, sh: 24, w: 5.6, hw: 4, leg: 1.9, arm: 2.1, body: "#26305c", sleeve: "#26305c", fore: "#c8203a", hand: "#d83048", pants: "#1a1722", shoe: "#1a1722", shoeW: 4,
  head: { rows: ["...kkkkk...", "..kkKKkkk..", ".kkKkkkkkk.", ".kkkkkkkkk.", ".kkkksskss.", ".kkkesssess", ".dkkwsssws.", ".rdkssssss.", ".rrdssrrs..", "..rr.sss..."], colors: { k: "#1a1622", K: "#4a4060", d: "#6e1830", r: "#c8203a", s: "#f6e2da", e: "#c8203a", w: "#ffffff" } },
  near: [10, 5], far: [-7, 1], aim: 0.05,
  back: (b, p) => { if (p.tag === "") brolly(b, -5 + p.x, p.sh + 3, -2.35 + p.sway * 0.05); },
  low: (b, p) => { const s = p.sway, y = p.hip; b.poly([[-5 + p.x, y - 2], [5 + p.x, y - 2], [9 + s, y + 9], [6 + s, y + 6], [3 + s, y + 10], [0 + s, y + 6], [-4 + s, y + 10], [-6 + s, y + 6], [-10 + s - p.flare, y + 9]], "#1d1a28"); b.box(2 + s, y + 6, 2, 3, "#c8203a"); b.box(-5 + s, y + 6, 2, 3, "#c8203a"); },
  chest: (b, p) => { b.ball(-4 + p.x, p.sh + 2, 2.8, 2.4, "#2f3c70"); b.ball(4 + p.x, p.sh + 2, 2.6, 2.2, "#2f3c70"); b.box(0 + p.x, p.sh + 2, 1, 6, "#e0b04a"); belt(b, p, 4, "#c8203a"); },
  gun: (b, x, y, a, p) => (p.tag === "cut" ? closed(b, x, y, a) : p.tag === "open" ? brolly(b, x, y, a) : p.tag === "fold" ? closed(b, x, y, a) : minaGun(b, x, y, a)),
};
export const mina: HeroArt = hero({
  rig: minaRig, tall: 35, wide: 9, muzzle: muzzleOf(minaRig, 11, [12, 3]), far: recoil(minaRig, 0.3, 1), close: swing({ tag: "cut", far: [-3, 7] }),
  cast: [{ dy: 1, near: [3, 6], aim: -0.8, tag: "fold", far: [2, 8] }, { dy: 2, near: [5, 3], aim: -0.3, tag: "fold", far: [2, 8] }, ...[0, 1, 2, 3, 4, 5, 6].map((i): Pose => ({ dy: i % 2, near: [9, 3], aim: -0.12, tag: "open", far: [-5, 6], spread: 2, lean: i > 1 ? -1 : 1 })), { near: [6, 6], aim: 0.5, tag: "fold", far: [2, 8] }],
  special: { frames: 0, time: 1.7, hit: 1 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffb0bc", { n: 3, spread: 3, gap: 0.06 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 19, "#ff4a62"); fx.burst(to.x, to.y, "#ff4a62", 7, 55); },
  begin(fx, { self, target }) { fx.paint(1, (g, k) => { const s = self(), t = target(); if (!t || k < 0.3) return; for (let i = 0; i < 9; i++) { const q = (k - 0.3) / 0.7 - i * 0.06; if (q <= 0) continue; const e = Math.min(1, q * 1.25), x = s.x + 22 + (t.x - s.x - 22) * e, y = s.y - 4 + (t.y - s.y + 4) * e + Math.sin(q * 11 + i * 1.7) * 13; stamp(g, x, y, Math.floor(q * 24 + i) % 2 ? BAT : BAT2, { r: i % 3 ? "#d8243e" : "#ff7a8a" }); } }); },
  strike(fx, _self, foes, main) {
    const all = foes.length ? foes : main ? [main] : [];
    for (const f of all) { fx.paint(0.7, (g, k) => { for (let i = 0; i < 5; i++) { const a = k * 11 + i * 1.26; stamp(g, f.x + Math.cos(a) * 17, f.y - 4 + Math.sin(a) * 11, Math.floor(k * 18 + i) % 2 ? BAT : BAT2, { r: i % 2 ? "#d8243e" : "#ff7a8a" }, { a: Math.min(1, (1 - k) * 3), flip: Math.sin(a) > 0 }); } }); later(fx, 0.12, 0.6, (g, k) => { for (const d of [-3, 3]) { dot(g, f.x + d - 1, f.y - 4, 2, 2, "#ffffff", 1 - k); dot(g, f.x + d - 1, f.y - 2 + k * 9, 2, 3, "#d8243e", 1 - k); } }); fx.burst(f.x, f.y, "#ff4a62", 9, 60); }
  },
});

// ---------- Celeste ----------

const ICE = "#a8e8ff";
const baton = (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); b.limb(...p(-9, 0), ...p(9, 0), 1.5, 1.5, "!#140d18"); b.limb(...p(-9, 0), ...p(9, 0), 0.6, 0.6, "!#efe6f6"); for (const u of [-10, 10]) { b.ball(...p(u, 0), 2.6, 2.6, "#ff8ac8"); b.box(p(u, 0)[0] - 1, p(u, 0)[1] - 1, 2, 2, "#ffffff"); } };
const celesteRig: Rig = {
  hip: 15, sh: 23, w: 5.2, hw: 3.8, leg: 1.9, arm: 1.9, body: "#4a7ae0", sleeve: "#24202e", fore: "#f4d4c4", hand: "#f4d4c4", pants: "#3a3046", shoe: "#1d1a26", shoeW: 4,
  head: { rows: ["........w..", ".......w...", "......ww...", "...hhhww...", "..hhHhhhh..", ".hhHhhhhhh.", ".hhhhhsshh.", ".hhhkssksk.", ".hhhwsswsw.", "..hhssssss.", "...hssrrs..", "....dsss..."], colors: { w: "#fff6d8", h: "#6a5ae0", H: "#9ab4ff", s: "#f4d4c4", d: "#c4968a", k: "#2a2050", r: "#d84a84" } },
  near: [8, 5], far: [5, 8], aim: -0.7,
  back: (b, p) => { const s = p.sway; const at = (t: number): Pt => [-6 - Math.sin(t * 2.7) * 9 + p.x - s * t * 1.5 - p.flare * t, p.sh - 9 + t * 23]; for (const [o, r, c] of [[0, 4.2, "#5a4ad8"], [-2, 1.4, "#8ab0ff"], [2.4, 1.2, "#b07af0"]] as const) for (let i = 0; i < 7; i++) { const [x0, y0] = at(i / 7), [x1, y1] = at((i + 1) / 7), k = 1 - i / 12; b.limb(x0 + o, y0, x1 + o * (1 - i / 9), y1, r * k, r * (k - 0.08), o ? `!${c}` : c, i === 0); } b.box(-7 + p.x, p.sh - 11, 4, 4, "#ff7ac0"); b.box(-9 + p.x, p.sh - 12, 2, 2, "#ffb0dc"); },
  low: (b, p) => { skirt(b, p, { c: "#ff8ac8", top: 4.4, w: 9, len: 7, hem: "#ffffff" }); for (let i = 0; i < 5; i++) b.box(-7 + i * 3 + p.sway, p.hip + 3, 2, 1, "#ffd6ec"); },
  chest: (b, p) => { b.box(-1 + p.x, p.sh + 2, 2, 7, "#ff8ac8"); b.box(3 + p.x, p.sh + 2, 1, 7, "#ff8ac8"); b.box(-3 + p.x, p.sh, 6, 2, "#f4d4c4"); b.poly([[-6 + p.x, p.sh + 2], [-3 + p.x, p.sh + 1], [-3 + p.x, p.sh + 7], [-6 + p.x, p.sh + 6]], "#24202e"); },
  gun: baton,
};
const dagger = (g: CanvasRenderingContext2D, x: number, y: number, a = 1) => { line(g, x, y - 12, x, y, 3, ICE, a); line(g, x, y - 11, x, y - 1, 1, "#ffffff", a); line(g, x - 4, y - 9, x + 4, y - 9, 2, "#b48aff", a); };
const star4 = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) => { dot(g, x - r, y, r * 2 + 1, 1, c, a); dot(g, x, y - r, 1, r * 2 + 1, c, a); dot(g, x - 1, y - 1, 3, 3, "#ffffff", a); };
export const celeste: HeroArt = hero({
  rig: celesteRig, tall: 38, wide: 8, muzzle: [16, -24],
  idle: [{ aim: -0.7 }, { aim: 0.4 }, { aim: 1.5 }, { aim: 2.4 }],
  far: [{ near: [2, -4], aim: 0.4, lean: -1 }, { near: [0, -8], aim: 1.8, lean: -2 }, { near: [11, -1], aim: 0.2, lean: 2, spread: 2 }, { near: [10, 1], aim: 0.6, lean: 2, spread: 2 }, { near: [9, 4], aim: 1.4 }, {}], close: swing(),
  cast: [{ dy: 2, near: [4, 7], far: [4, 7], aim: 0 }, { near: [-3, 3], far: [6, 2], aim: -0.4 }, ...[0, 1, 2, 3, 4, 5, 6].map((i): Pose => ({ near: [-9, -4 - (i % 2)], far: [10, -5 + (i % 2)], aim: i * 0.8, flare: 4, sway: i % 2, spread: -1 })), { dy: 1, near: [4, 6], far: [4, 6] }],
  special: { frames: 0, time: 1.75, hit: 0.95 }, travel: (t) => ({ x: 0, y: 17 * Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (1.7 - t) / 0.3)) }),
  shoot(fx, from, to) { orb(fx, from, { ...to, x: (from.x + to.x) / 2, y: to.ground - 3 }, { c: "#c08aff", r: 3, time: 0.14, arc: 18, boom: 4 }); orb(fx, { ...from, x: (from.x + to.x) / 2, y: to.ground - 3 }, to, { c: "#ff8ac8", r: 3, time: 0.12, arc: 13, wait: 0.14, boom: 8 }); },
  begin(fx, { self, foes }) { charge(fx, self, 0.95, "#b48aff", { r: 28 }); fx.paint(0.95, (g, k) => { const list = foes(), s = self(); const xs = list.length ? list : [s]; xs.forEach((f, j) => { for (let i = 0; i < 3; i++) { const q = Math.min(1, k * 2 - i * 0.2 - j * 0.1); if (q > 0) dagger(g, f.x - 9 + i * 9, f.y - 46 - i * 5, q); } }); }); },
  strike(fx, _self, foes, main) {
    fx.shake(0.25); (foes.length ? foes : main ? [main] : []).forEach((f, j) => { for (let i = 0; i < 3; i++) { const x = f.x - 9 + i * 9, w = i * 0.07 + j * 0.03; later(fx, w, 0.1, (g, k) => dagger(g, x, f.y - 46 - i * 5 + (f.ground - f.y + 46 + i * 5) * k)); later(fx, w + 0.1, 0.5, (g, k) => { dagger(g, x, f.ground + 2, 1 - k); star4(g, x, f.ground - 6 - k * 8, Math.round(5 * (1 - k)) + 1, i % 2 ? "#ff8ac8" : ICE, 1 - k); }); when(fx, w + 0.1, () => fx.burst(x, f.ground - 6, i % 2 ? "#ff8ac8" : ICE, 5, 60)); } });
  },
});

// ---------- Yamato ----------

const katana = blade({ len: 27, c: "#eef2fa", hilt: "#6a3a9a", curve: 4, r: 0.9, guard: "#e8c04a" });
const yamatoRig: Rig = {
  hip: 18, sh: 28, w: 6, hw: 4.6, leg: 2.2, arm: 2.3, body: "#f2f0f6", sleeve: "#e0b040", hand: "#f8f0ea", pants: "#f2f0f6", shoe: "#5a3a2a",
  head: { rows: ["...hhhhh...", "..hhHHhhh..", ".hhHhhhhhh.", ".hhhhhhhhh.", ".hhhhhsssh.", ".hhhksskss.", ".hhhwssws..", ".hhhssssss.", ".hhhssrrs..", ".hhh.sss...", ".hh........"], colors: { h: "#4a48b0", H: "#8a8af0", s: "#f8f0ea", k: "#3a2070", w: "#e8d8ff", r: "#c83048" } },
  near: [3, 11], far: [2, 11], aim: 2.7,
  back: (b, p) => { b.limb(-5 + p.x, p.sh - 5, -9 + p.x - p.flare, p.sh + 8, 2.6, 2.2, "#4a48b0", true); b.limb(-9 + p.x - p.flare, p.sh + 8, -12 + p.sway * 2 - p.flare * 2, p.hip + 9, 2.2, 1, "#5c5ac8", true); if (p.tag !== "sheathed") { b.limb(-3 + p.x, p.hip - 1, -22 + p.x, p.hip + 7, 1.6, 1.3, "#5a2a8a", true); b.box(-23 + p.x, p.hip + 6, 3, 2, "#e8c04a"); } },
  low: (b, p) => { const s = p.sway + p.flare * 0.4, y = p.hip; b.poly([[-5 + p.x, y - 2], [5 + p.x, y - 2], [10 + s, -4 + p.dy * 0.4], [-12 + s - p.flare, -4 + p.dy * 0.4]], "#3c48b8"); b.poly([[-11 + s - p.flare, -8], [9 + s, -8], [10 + s, -4 + p.dy * 0.4], [-12 + s - p.flare, -4 + p.dy * 0.4]], "#6a3ab0", true); for (const [t, u] of [[-3, -7], [0, -1], [3, 5]]) b.limb(t + p.x, y, u + s, -5 + p.dy * 0.4, 0.4, 0.4, "!#f0cc62"); },
  chest: (b, p) => { b.poly([[-1 + p.x, p.sh], [4 + p.x, p.sh], [1 + p.x, p.sh + 5]], "#f8f0ea", true); b.box(-5 + p.x, p.hip - 5, 11, 3, "#c83048"); b.box(-5 + p.x, p.hip - 2, 11, 2, "#1d1a28"); },
  // ombreira em lâminas
  front: (b, p) => { for (let i = 0; i < 3; i++) b.poly([[-9 + p.x - i * 0.4, p.sh + i * 2.4], [-1 + p.x, p.sh - 1 + i * 2.4], [-1 + p.x, p.sh + 2 + i * 2.4], [-9 + p.x - i * 0.4, p.sh + 3 + i * 2.4]], i % 2 ? "#c8963a" : "#f0c84a"); },
  gun: (b, x, y, a, p) => { if (p.tag === "sheathed") { const q = turned(x, y, a); b.limb(...q(-6, 0), ...q(1, 0), 1.2, 1.2, "!#e8c04a"); b.limb(...q(2, 0), ...q(25, -3), 1.7, 1.3, "#5a2a8a", true); b.limb(...q(24, -3), ...q(26, -3), 1, 1, "!#e8c04a"); } else katana(b, x, y, a); },
};
const rest: Pose = { tag: "sheathed" };
const draw = (o: Pose = {}): Pose[] => ([{ ...rest, lean: 1, dy: 1 }, { ...rest, lean: 3, dy: 2, spread: 2 }, { near: [13, -2], aim: -0.25, lean: 5, spread: 5, flare: 3, far: [-4, 8] }, { near: [12, 1], aim: 0.05, lean: 5, spread: 5, flare: 2, far: [-4, 8] }, { near: [7, 6], aim: 0.9, lean: 2, spread: 2 }, rest] as Pose[]).map((q) => ({ ...q, ...o }));
const shade = (c: string) => mix(c, "#2a0a52", 0.72);
const crescent = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) => { for (let i = 0; i <= 20; i++) { const t = -1.25 + (i / 20) * 2.5, w = Math.max(1, Math.round(Math.cos(t) * 4)); dot(g, x + Math.cos(t) * r * 0.55 - w, y + Math.sin(t) * r, w + 1, 2, c, a); dot(g, x + Math.cos(t) * r * 0.55 - 1, y + Math.sin(t) * r, 1, 2, "#ffffff", a); } };
export const yamato: HeroArt = hero({
  rig: yamatoRig, tall: 40, wide: 10, muzzle: [22, -26], idle: [rest, { ...rest, sway: 1 }, rest, { ...rest, sway: -1 }], run: () => rest, far: draw(), close: draw({ dy: 1 }),
  cast: [{ ...rest, dy: 2 }, { ...rest, dy: 3, tint: (c) => mix(c, "#2a0a52", 0.35) }, { ...rest, dy: 4, tint: shade, flare: 2 }, { ...rest, dy: 4, tint: shade, flare: 4, lean: 4 }, { near: [12, -4], aim: -0.6, lean: 5, spread: 6, flare: 4, tint: shade, far: [-4, 6] }, { near: [10, 6], aim: 0.7, lean: 6, spread: 6, flare: 3, tint: shade, far: [-4, 6] }, { near: [-5, -8], aim: -2, lean: 2, spread: 4, flare: 2, tint: shade, far: [4, 6] }, { near: [13, 0], aim: 0, lean: 6, spread: 6, flare: 4, tint: shade, far: [-4, 6] }, { near: [12, -5], aim: -0.7, lean: 5, spread: 6, flare: 3, tint: shade, far: [-4, 6] }, { near: [10, 6], aim: 0.8, lean: 6, spread: 6, tint: shade, far: [-4, 6] }, { ...rest, dy: 2, tint: (c) => mix(c, "#2a0a52", 0.35) }, rest],
  special: { frames: 0, time: 1.9, hit: 0.78 }, travel: dash(0.52, 0.76, 1.52, 1.82, 2),
  shoot(fx, from, to) { fx.paint(0.16, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k; crescent(g, x, y, 11, "#c8c4ff", 1); fx.glow(g, x, y, 24, "#8a8af0", 0.6); }); when(fx, 0.16, () => { cut(fx, to.x, to.y, 26, -0.4, "#c8c4ff"); fx.burst(to.x, to.y, "#c8c4ff", 7, 55); }); },
  punch(fx, _from, to) { cut(fx, to.x, to.y, 38, -0.35, "#d8d4ff", 0.06); fx.burst(to.x, to.y, "#ffffff", 6, 60); },
  begin(fx, { self }) { charge(fx, self, 0.6, "#8a3aff", { r: 28 }); fx.paint(0.5, (g, k) => { const s = self(); oval(g, s.x - 26 * (1 - k), s.y, 7, 17, "#2a0a52", 0.7 * k); oval(g, s.x - 26 * (1 - k) + 2, s.y - 19, 5, 5, "#2a0a52", 0.7 * k); dot(g, s.x - 26 * (1 - k) + 3, s.y - 20, 2, 1, "#d8a0ff", k); }, "under"); },
  strike(fx, _self, foes, main) { fx.shake(0.3); const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 6; i++) all.forEach((f, j) => cut(fx, f.x + ((i * 7) % 11) - 5, f.y + ((i * 5) % 9) - 4, 44, i % 2 ? 0.55 : -0.5 - (i % 3) * 0.2, i % 3 ? "#b06aff" : "#ff4a6a", i * 0.11 + j * 0.02)); when(fx, 0.66, () => { for (const f of all) fx.burst(f.x, f.y, "#b06aff", 12, 90); }); },
});

// ---------- Rem ----------

const candle = (b: Brush, x: number, y: number, p: Placed) => { b.box(x - 2, y - 1, 6, 1, "#c9a45c"); b.box(x - 1, y - 6, 3, 5, "#6fd87a"); b.box(x, y - 6, 1, 4, "#c8ffd0"); if (p.tag !== "out") { b.box(x, y - 9 - (p.f % 2), 1, 3, "#eaffb0"); b.box(x - 1, y - 8, 3, 2, "#8dff9a"); } };
const remRig: Rig = {
  hip: 5, sh: 10, w: 4.4, hw: 4, leg: 1.7, arm: 1.5, reach: 11, stride: 2.4, body: "#4a78d0", sleeve: "#4a78d0", hand: "#1d1a26", pants: "#4a78d0", shin: "#1d1a26", shoe: "#1d1a26", shoeW: 4,
  head: { x: -1, y: 2, rows: ["....bbbb....", "...bBbBbb...", "..bbBbBbbb..", "..wwwwwwwww.", "..kkkkkkkkk.", "..kkWWWkWWW.", "..kkWWWkWWW.", "..kkWkWkWkW.", "..kkkkkkkkkk", "...kkkkkkkk."], colors: { b: "#4a78d0", B: "#9ac0ff", w: "#e4ecff", k: "#1d1a26", a: "#4a78d0", W: "#ffffff" } },
  near: [12, 1], far: [4, 3],
  back: (b, p) => { b.limb(-3 + p.x, p.hip, -9 + p.sway, p.hip - 3, 0.9, 0.8, "!#1d1a26"); b.ball(-10 + p.sway, p.hip - 5, 2, 2, "#4a78d0"); },
  // ponta do gorro caída para trás, com pompom
  hat: (b, p) => { b.poly([[-3 + p.x, p.sh - 5], [-13 + p.x - p.sway, p.sh - 7], [-12 + p.x - p.sway, p.sh - 1], [-3 + p.x, p.sh - 1]], "#1d1a26"); b.poly([[-4 + p.x, p.sh - 4], [-10 + p.x - p.sway, p.sh - 5], [-9 + p.x - p.sway, p.sh - 2], [-4 + p.x, p.sh - 2]], "#4a78d0", true); b.limb(0 + p.x, p.sh - 9, -6 + p.x - p.sway, p.sh - 11, 1.8, 1.2, "#4a78d0", true); b.ball(-8 + p.x - p.sway, p.sh - 10, 1.8, 1.8, "#ffffff"); if (p.tag === "sleep") { b.box(-1 + p.x, p.sh - 4, 8, 3, "#1d1a26"); b.box(0 + p.x, p.sh - 2, 3, 1, "#aab4cc"); b.box(4 + p.x, p.sh - 2, 3, 1, "#aab4cc"); } if (p.tag === "wide") { b.box(-1 + p.x, p.sh - 5, 4, 5, "#fff9c0"); b.box(4 + p.x, p.sh - 5, 4, 5, "#fff9c0"); } if (p.tag === "yawn") { b.box(-1 + p.x, p.sh - 4, 8, 3, "#1d1a26"); b.box(0 + p.x, p.sh - 3, 3, 1, "#aab4cc"); b.box(4 + p.x, p.sh - 3, 3, 1, "#aab4cc"); b.box(2 + p.x, p.sh - 1, 4, 3, "#e8566c"); } },
  chest: (b, p) => { b.box(0 + p.x, p.sh, 3, 5, "#1d1a26"); b.box(-3 + p.x, p.sh + 2, 2, 2, "#ffb04a"); b.box(-2 + p.x, p.sh - 1, 5, 1, "#e4ecff"); },
  gun: (b, x, y, _a, p) => { if (p.tag !== "hit") return candle(b, x, y, p); b.box(x - 1, y - 6, 11, 9, "#17243f"); b.box(x, y - 5, 9, 7, "#7aa8f0"); b.box(x + 3, y - 3, 3, 3, "#fff0a0"); },
};
const helper = (g: CanvasRenderingContext2D, x: number, y: number) => stamp(g, x, y, ["..bb.", ".bbbw", "kkkkk", "kWkWk", ".kkk."], { b: "#4a78d0", w: "#ffffff", k: "#1d1a26", W: "#ffffff" });
const zed = (g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string, a: number) => { dot(g, x, y, s, 1, c, a); dot(g, x, y + s - 1, s, 1, c, a); for (let i = 0; i < s; i++) dot(g, x + s - 1 - i, y + i, 1, 1, c, a); };
export const rem: HeroArt = hero({
  rig: remRig, tall: 21, wide: 8, muzzle: [11, -14],
  idle: [{}, { tag: "sleep", head: [0, 0] }, { tag: "sleep", head: [1, 1] }, { head: [0, -1] }],
  far: [{ lean: -1 }, { lean: -1, dy: -1 }, { lean: 2, near: [13, 0], tag: "out" }, { lean: 2, near: [13, 0], tag: "out" }, { lean: 1 }, {}],
  close: [{ near: [-4, -3], tag: "hit", lean: -1 }, { near: [-4, -5], tag: "hit", lean: -2 }, { near: [11, -1], tag: "hit", lean: 3, spread: 2 }, { near: [11, 2], tag: "hit", lean: 3, spread: 2 }, { near: [5, 2], tag: "hit" }, {}],
  cast: [{ tag: "yawn", lean: -1, near: [11, 3] }, { tag: "yawn", lean: -1, dy: -1, near: [11, 3] }, { tag: "sleep", dy: 1, near: [11, 3] }, ...[0, 1, 2, 3, 4, 5].map((): Pose => ({ tag: "wide", lean: 1, near: [12, 4], far: [-3, 4] })), { tag: "sleep", dy: 1 }, {}],
  special: { frames: 0, time: 1.7, hit: 0.95 },
  shoot(fx, from, to) { for (let i = 0; i < 3; i++) { const t = { ...to, y: to.y + (i - 1) * 6 }; orb(fx, from, t, { c: "#8dff9a", core: "#ffffff", r: 1.6, time: 0.18, arc: 4 + i * 7, wait: i * 0.05, boom: 4 }); } },
  punch(fx, _from, to) { fx.burst(to.x - 6, to.y, "#ffffff", 9, 40, { g: 20 }); fx.paint(0.14, (g, k) => oval(g, to.x - 6, to.y, 5 + k * 5, 5 + k * 5, "#ffffff", 1 - k, 1)); },
  begin(fx, { self, foes }) { later(fx, 0.45, 0.62, (g, k) => { const s = self(), x = s.x + 8, y = s.ground - 11, l = 40 + k * 260, list = foes(), far = Math.max(...list.map((f) => f.x), s.x + 60); for (let i = 0; i < Math.min(l, far - x + 20); i += 3) { const h = 4 + i * 0.22; dot(g, x + i, y - h * 0.7 - i * 0.05, 3, h * 1.4, "#fff6b0", 0.34 * Math.min(1, (1 - k) * 6)); } fx.glow(g, x, y, 22, "#fff6b0", 0.8); }); },
  strike(fx, self, foes, main) {
    for (const f of foes.length ? foes : main ? [main] : []) fx.paint(1.1, (g, k) => { const a = Math.min(1, (1 - k) * 3); for (let i = 0; i < 3; i++) { const q = (k * 1.6 + i / 3) % 1; zed(g, f.x + 2 + i * 5 + Math.sin(q * 6) * 2, f.y - 14 - q * 18, 4 + i, "#cfe0ff", a * (1 - q)); } fx.glow(g, f.x, f.y, 26, "#7a8af0", 0.45 * a); });
    fx.paint(0.8, (g, k) => helper(g, self.x - 15, self.ground - 3 - Math.abs(Math.sin(k * 12)) * 5));
  },
});

// ---------- Apollo ----------

function rapier(b: Brush, x: number, y: number, a: number) { const p = turned(x, y, a); b.limb(...p(2, 0), ...p(25, 0), 1.3, 0.9, "!#140d18"); b.limb(...p(2, 0), ...p(25, 0), 0.4, 0.4, "!#f4f8ff"); b.ball(...p(2, 0), 2.6, 2.8, "#4a4456"); b.box(p(2, 0)[0], p(2, 0)[1] - 1, 1, 1, "#e0b04a"); b.limb(...p(-3, 0), ...p(-1, 0), 1, 1, "!#d83048"); }
const apolloRig: Rig = {
  hip: 16, sh: 25, w: 6.4, hw: 4.4, leg: 2.5, arm: 2.5, body: "#c42a36", sleeve: "#c42a36", hand: "#f6f4f0", pants: "#efebe2", shin: "#a8a4ae", shoe: "#f6f4f0",
  head: { rows: ["..n......n.", "..nn....nn.", "...nhhhhn..", "..hhHHhhhh.", ".dhhHhhhhh.", ".ddhhhhsss.", ".ddssksskk.", ".ddsswssww.", "..dsssssss.", "...ssskks..", "....ssss..."], colors: { n: "#3a2430", h: "#f2e8c8", H: "#ffffff", d: "#4a3a3e", s: "#d8453e", k: "#3a0c14", w: "#ffe8a0" } },
  near: [10, 4], far: [-6, 6], aim: -0.12,
  back: (b, p) => { const s = p.sway * 1.5; const pts: Pt[] = [[-4 + p.x, p.hip], [-10 + s * 0.4, p.hip + 6], [-17 + s, p.hip + 4], [-20 + s, p.hip - 4]]; for (let i = 0; i < 3; i++) b.limb(...pts[i], ...pts[i + 1], 1.4, 1.3, i % 2 ? "#d8c29a" : "#2a232c"); b.poly([[-23 + s, p.hip - 4], [-17 + s, p.hip - 4], [-20 + s, p.hip - 10]], "#2a232c"); },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh - 1], [5 + p.x, p.sh - 1], [3 + p.x, p.sh + 6]], "#f6f4f0"); b.box(2 + p.x, p.sh, 1, 5, "#8c1a28"); b.box(-1 + p.x, p.sh, 1, 7, "#9a96a2"); b.box(-4 + p.x, p.sh + 3, 2, 2, "#e8c04a"); b.box(3 + p.x, p.sh + 7, 1, 1, "#ffe08a"); b.box(-4 + p.x, p.hip + 2, 1, 6, "#c42a36"); },
  hat: (b, p) => { if (p.tag !== "mask") return; b.ball(2 + p.x, p.sh - 5, 4.4, 5, "#f6f4f0", true); b.box(1 + p.x, p.sh - 6, 2, 1, "#17141c"); b.box(4 + p.x, p.sh - 6, 2, 1, "#17141c"); b.box(-1 + p.x, p.sh - 13, 2, 4, "#d83048"); b.box(5 + p.x, p.sh - 13, 2, 4, "#d83048"); },
  gun: rapier,
};
const lunge = (o: Pose = {}): Pose[] => ([{ near: [4, 3], aim: -0.2, lean: -2 }, { near: [0, 3], aim: -0.05, lean: -4, spread: 1, dy: 1 }, { near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [10, 3], aim: -0.3, lean: 3, spread: 3, dy: 1 }, {}] as Pose[]).map((q) => ({ ...q, ...o }));
export const apollo: HeroArt = hero({
  rig: apolloRig, tall: 37, wide: 10, muzzle: [36, -19], idle: [{ spread: 2 }, { spread: 2, aim: -0.3 }, { spread: 2, dy: 1 }, { spread: 2, dy: 1, aim: 0.05 }], far: lunge(), close: lunge(),
  cast: [{ near: [4, -6], aim: -1.4, spread: 1 }, { near: [4, -6], aim: -1.4, tag: "mask" }, { near: [-2, 4], aim: -0.05, lean: -3, dy: 3, tag: "mask", spread: 4 }, { near: [-2, 4], aim: -0.05, lean: -3, dy: 4, tag: "mask", spread: 5 }, { near: [14, 1], aim: 0, lean: 9, spread: 9, dy: 5, tag: "mask", far: [-11, 4] }, { near: [12, 6], aim: 0.5, lean: 5, spread: 7, dy: 4, tag: "mask", far: [-10, 5] }, { near: [8, 8], aim: 0.9, lean: 2, spread: 5, dy: 3, tag: "mask" }, { near: [4, -6], aim: -1.4, tag: "mask" }, { flip: true, phase: 0.3 }, { flip: true, phase: 0.8 }],
  special: { frames: 0, time: 1.7, hit: 0.86 }, travel: dash(0.66, 0.8, 1.35, 1.66, 34),
  shoot(fx, from, to) { fx.paint(0.18, (g, k) => { const x = from.x + (to.x - from.x) * Math.min(1, k * 1.6); line(g, from.x + (x - from.x) * k, from.y, x, to.y, 1, "#ffffff", 1 - k * 0.5); dot(g, x - 1, to.y - 1, 3, 3, "#ff8a90", 1 - k); }); when(fx, 0.11, () => fx.burst(to.x, to.y, "#ffd0d0", 7, 50)); },
  punch(fx, _from, to) { fx.paint(0.18, (g, k) => line(g, to.x - 26, to.y, to.x + 12, to.y, 1, "#ffffff", 1 - k)); fx.burst(to.x, to.y, "#ffd0d0", 7, 60); },
  begin(fx) { dim(fx, 1.35, "#12040a", 0.62); },
  // os cortes só aparecem depois que ele para
  strike(fx, self, foes, main) { fx.paint(0.3, (g, k) => { line(g, self.x - 120, self.y + 3, self.x + 10, self.y + 3, 2, "#ff3a4a", 1 - k); line(g, self.x - 110, self.y + 3, self.x + 10, self.y + 3, 1, "#ffffff", 1 - k); }); (foes.length ? foes : main ? [main] : []).forEach((f, i) => { const w = 0.16 + i * 0.05; cut(fx, f.x, f.y, 54, -0.35, "#ff3a4a", w); cut(fx, f.x, f.y, 54, 0.4, "#ffffff", w + 0.05); when(fx, w, () => { fx.shake(0.3); fx.burst(f.x, f.y, "#ff6a72", 14, 90); }); }); },
});

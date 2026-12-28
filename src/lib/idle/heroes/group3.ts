import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, boom, bullet, casings, coat, cut, dash, dim, dot, figure, fire, fist, heal, hero, later, launcher, line, muzzleOf, orb, oval, pellets, repeat, ring, sculpt, skirt, slam, slash, stamp, volley, when, type HeroArt, type Pose, type Rig } from "./kit";

const claws = (c: string) => (b: Brush, x: number, y: number, a: number) => { const p = turned(x, y, a); for (const v of [-2, 0, 2]) b.limb(...p(1, v), ...p(6, v * 1.2), 0.9, 0.4, `!${c}`); };

// ---------- Calico ----------

const CAT = { k: "#3a3044", l: "#7c6c84", L: "#a898b0", y: "#ffe04a", d: "#4e4060" };
const SIT = ["..........k.k.", "..........lll.", ".........lylyl", ".........lllll", "........lllld.", "......Lllll...", ".....Llllll...", "k....lllllk...", ".k...lllk.k...", "..kkkkkk.kk..."];
const TROT = [["..............k.k.", "kk............lll.", "..k..........lylyl", "...kLLLllllllllll.", "....llllllllllll..", "....lllllldllll...", "...kk..k....kk.k..", "..k.....k..k....k."], ["..............k.k.", "..............lll.", ".kk..........lylyl", "k..kLLLllllllllll.", "....llllllllllll..", "....lllllldllll...", ".....kk......kk...", ".....kk......kk..."]];
/** O braço dela é a arma: metal vermelho-escuro articulado, com a palma acesa. */
const metalArm = sculpt([[-3, 0, 3, 0, 2.2, "#7a2e34"], [-1, -2, 2, -2, 0.5, "#c85a50"], [3, 0, 4, 0, 1.4, "#e8b84a"], [5, 0, 8, 0, 2.2, "#8a4038"], [8, -2.4, 12, -3.4, 0.8, "#b8685a"], [9, 0, 13, 0, 0.8, "#b8685a"], [8, 2.4, 12, 3.2, 0.8, "#8a4038"], [9, 0, 9, 0, 1, "#e8b0ff"]]);
const calicoRig: Rig = {
  hip: 18, sh: 27, w: 6, hw: 4, leg: 2.3, arm: 2.2, body: "#5e3a96", sleeve: "#5e3a96", hand: "#c8a8e8", pants: "#242c50", shoe: "#8a4ac8", shoeW: 4,
  head: { rows: ["....hhh.....", "...hhHhh....", "...hhhhh....", "....ggg.....", "..hhhhhhh...", ".hhhhhhhhh..", ".hhsssssss..", ".hsWWWsWWW..", ".hsWwWsWwW..", ".gsWWWsWWWS.", ".g.sssssss..", "....srrrs...", ".....sss...."], bare: ["............", "............", "............", "...hhhhh....", "..hhhhhhh...", ".hhhhhhhhh..", ".hhsssssss..", ".hsWWWsWWW..", ".hsWwWsWwW..", ".gsWWWsWWWS.", ".g.sssssss..", "....srrrs...", ".....sss...."], colors: { h: "#1a1522", H: "#5a4e6c", g: "#f0c04a", s: "#5a3a34", S: "#7a5446", W: "#ffffff", w: "#c8d8f0", r: "#c84a5c" } },
  near: [9, 6], far: [4, 10], aim: 0.05,
  back: (b, p) => { if (p.tag !== "solo") { if (p.run) b.map(-31, -8, TROT[p.f % 2], CAT); else b.map(-26, -10, SIT, CAT); } },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh], [5 + p.x, p.sh], [4 + p.x, p.hip], [0 + p.x, p.hip]], "#2a2040"); b.box(1 + p.x, p.sh + 1, 3, 1, "#f0c04a"); b.box(2 + p.x, p.sh + 4, 1, 1, "#f0c04a"); belt(b, p, 5, "#a878e8"); },
  farItem: (b, x, y) => { for (const v of [-1, 1]) b.limb(x + 1, y + v, x + 4, y + v * 1.6, 0.8, 0.5, "!#2a2436"); },
  gun: (b, x, y, a, p) => (p.tag === "claw" || p.tag === "solo" ? claws("#e8d8ff")(b, x, y, a) : metalArm(b, x, y, a)),
  cloak: {
    back: (b, p) => { coat(b, p, { c: "#5e3a96", w: 6, len: 13, lining: "#c22a3e" }); },
    low: (b, p) => coat(b, p, { c: "#5e3a96", w: 6, len: 13, open: 1 })(),
    front: (b, p) => { b.poly([[-5 + p.x, p.sh + 3], [-9 + p.x, p.sh - 3], [-1 + p.x, p.sh]], "#7a50b8"); },
  },
};
const catRun = (b: Brush, f: number) => b.map(-9, -8, TROT[f % 2], { ...CAT, l: "#7a5a9a", L: "#a884c8", k: "#2a2036" });
export const calico: HeroArt = hero({
  rig: calicoRig, tall: 39, wide: 9, muzzle: muzzleOf(calicoRig, 12, [11, 4]), ...fire(calicoRig, 3, 0.21, 0.35, 2),
  close: [{ near: [-3, -5], aim: -1.8, lean: -2, tag: "claw" }, { near: [-2, -7], aim: -1.8, lean: -2, tag: "claw" }, { near: [12, 3], aim: 0.4, far: [2, 4], lean: 4, spread: 4, tag: "claw" }, { near: [3, 7], aim: 0.8, far: [12, 0], lean: 5, spread: 5, tag: "claw" }, { near: [6, 6], far: [9, 6], lean: 2, spread: 2, tag: "claw" }, {}],
  cast: [{ dy: 6, spread: 2, near: [3, 9], tag: "solo", tint: (c) => mix(c, "#2a1a40", 0.5) }, catRun, catRun, catRun, catRun, { dy: 2, near: [12, -2], far: [-9, 2], tag: "solo", flare: 7, spread: 5, aim: 0 }, { dy: 3, near: [12, 2], far: [-9, 5], tag: "solo", flare: 8, spread: 5, flip: true }, { dy: 2, near: [12, 5], far: [-8, 4], tag: "solo", flare: 7, spread: 5, aim: 0.5 }, { dy: 3, near: [8, 6], tag: "solo", flare: 3, flip: true, spread: 3 }, catRun, { dy: 2 }],
  special: { frames: 0, time: 1.6, hit: 0.8 }, travel: dash(0.16, 0.7, 1.3, 1.52, 26),
  shoot(fx, from, to) { repeat(fx, 3, 0.21, () => pellets(fx, from, to, "#e0a8ff", { n: 9, spread: 12, flash: 5 })); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 18, "#e0c0ff", { n: 3, w: 2 }); slash(fx, to.x + 2, to.y, 18, "#c08aff", { n: 3, w: 2, up: true, wait: 0.1 }); fx.burst(to.x, to.y, "#e0c0ff", 7, 55); },
  begin(fx, { self }) { const s = self(); fx.burst(s.x, s.y, "#4a2a6e", 22, 60); fx.paint(0.5, (g, k) => { for (let i = 0; i < 6; i++) oval(g, s.x + Math.cos(i * 1.1) * k * 18, s.y + Math.sin(i * 1.7) * k * 12, 6 * (1 - k), 6 * (1 - k), "#3a2258", 0.8 * (1 - k)); }); },
  strike(fx, self, foes, main) { for (let i = 0; i < 3; i++) slash(fx, self.x + 8, self.y, 28, i % 2 ? "#ff7ac0" : "#c08aff", { wait: i * 0.11, n: 2, w: 3, up: i % 2 === 1 }); ring(fx, self.x, self.ground, 34, "#c08aff"); for (const f of foes.length ? foes : main ? [main] : []) { cut(fx, f.x, f.y, 34, 0.6, "#e0c0ff", 0.08); fx.burst(f.x, f.y, "#c08aff", 10, 75); } fx.shake(0.22); },
});

// ---------- Wraith ----------

/** Metralhadora Thompson: cano comprido, tambor redondo e madeira nos cabos. */
const tommy = sculpt([[-9, 3, -2, 0, 1.7, "#7a4a2a"], [-1, 1, -2, 4, 1, "#7a4a2a"], [-2, -1, 8, -1, 1.9, "#7a7888"], [8, -1.6, 17, -1.6, 0.9, "#a4a2b2"], [9, 2, 9, 4, 1.3, "#8a5630"], [16, -1.6, 17.5, -1.6, 1.4, "#4a4856"], [4, 4, 4, 4, 3.4, "#5c5a68"], [4, 4, 4, 4, 1.4, "#b0aebe"], [-1, -3, 7, -3, 0.4, "#c0becc"]]);
const wraithRig: Rig = {
  hip: 18, sh: 27, w: 6, hw: 4, leg: 2, arm: 1.9, reach: 14, body: "#f2eef8", sleeve: "#a8713f", fore: "#8a5a30", hand: "#c9a45c", pants: "#6a3a9a", shoe: "#1a1622", shoeW: 4,
  head: { x: -2, rows: ["....KKKgggg....", "...gKKggggg....", "...gKggggggg...", "...mmmmmmmmm...", "g..mmmmmmmmm..g", "ggggggggggggggg", ".GGGGGGGGGGGGG.", "...hhhsssss....", "..hhhkkskkS....", "..hhhsswkswk...", "..hhhssssss....", "...hhdssrr.....", "......sss......"], bare: ["...............", "...............", "...............", "....hhhhhh.....", "...hhhhhhhh....", "..hhhhhhhhh....", "..hhhhhhhhh....", "...hhhsssss....", "..hhhkkskkS....", "..hhhsswkswk...", "..hhhssssss....", "...hhdssrr.....", "......sss......"], colors: { K: "#6a6480", g: "#2a2636", G: "#17141f", m: "#f02a98", h: "#17121e", s: "#6a4236", S: "#8a5c4a", d: "#4a2c20", k: "#1f1418", w: "#ffffff", r: "#d83a6a" } },
  // pena magenta bem alta, presa na fita do chapéu
  cap: (b, p) => { const x = p.x, y = p.sh - 8, s = p.sway * 0.5; b.limb(x, y, x - 4 - s, y - 9, 1.1, 1.7, "#f02a98", true); b.limb(x - 4 - s, y - 9, x - 10 - s * 2, y - 13, 1.6, 0.6, "#f02a98", true); b.limb(x, y, x - 4 - s, y - 9, 0.4, 0.4, "!#ff9ad0"); b.limb(x - 4 - s, y - 9, x - 9 - s * 2, y - 12, 0.4, 0.4, "!#ff9ad0"); },
  near: [10, 5], far: [8, 6], grip: 9, aim: 0.06,
  // paletó risca de giz como capa
  packCape: true,
  pack: (b, p) => { const s = p.sway, f = p.flare; b.poly([[-6 + p.x, p.sh - 1], [5 + p.x, p.sh - 1], [4 + p.x, p.hip + 8], [-13 + s - f, p.hip + 10], [-9 + p.x - f * 0.5, p.sh + 8]], "#c22a86"); b.poly([[-6 + p.x, p.sh - 1], [-1 + p.x, p.sh - 1], [-5 + p.x, p.hip + 4], [-13 + s - f, p.hip + 10], [-10 + p.x - f * 0.5, p.sh + 8]], "#1f1a28"); for (const d of [0, 3]) b.limb(-6 + d + p.x, p.sh + 1, -11 + d + s - f, p.hip + 8, 0.3, 0.3, "!#5a5068"); },
  chest: (b, p) => { b.box(-2 + p.x, p.sh + 1, 1, 9, "#3a2a48"); b.box(4 + p.x, p.sh + 1, 1, 9, "#3a2a48"); b.box(1 + p.x, p.sh, 3, 2, "#1a1622"); /* mão de verdade no bolso */ b.limb(-4 + p.x, p.sh + 4, -4 + p.x, p.hip + 1, 1.8, 1.5, "#f2eef8", true); belt(b, p, 4, "#1a1622"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free") tommy(b, x, y, a); },
};
export const wraith: HeroArt = hero({
  rig: wraithRig, tall: 39, wide: 10, muzzle: muzzleOf(wraithRig, 18, [12, 3]), ...fire(wraithRig, 8, 0.0945, 0.08, 1),
  cast: [{ tag: "free", near: [4, 5], far: [5, 4] }, { tag: "free", near: [8, 0], far: [8, -1], head: [-1, -1] }, ...[0, 1, 2, 3].map((i): Pose => ({ tag: "free", near: [10, -6 - (i % 2)], far: [11, -7 - (i % 2)], head: [-1, -1], flare: 3, lean: -1 })), { tag: "free", near: [2, -11], far: [4, -11], lean: -2, flare: 2 }, { tag: "free", near: [12, 4], far: [13, 4], lean: 4, spread: 3, flare: 5 }, { tag: "free", near: [11, 6], far: [12, 6], lean: 3, spread: 3, flare: 3 }, {}],
  special: { frames: 0, time: 1.65, hit: 1.1 },
  // automática: um jato contínuo de balas
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd27a", { n: 8, gap: 0.0945, spread: 4, flash: 5 }); casings(fx, from, 8, 0.0945, 17); },
  begin(fx, { self, target }) { let seen: { x: number; y: number } | null = null; when(fx, 0.25, () => { const t = target(); if (t) fx.toss(t.id, 0, 44, 0.86); }); later(fx, 0.2, 0.9, (g, k) => { const t = target() ?? seen, s = self(); if (!t) return; seen = t; const a = Math.min(1, k * 5); fx.glow(g, t.x, t.y, 36, "#b05aff", 0.8 * a); oval(g, t.x, t.y, 19, 19, "#d8a0ff", a, 1); oval(g, t.x, t.y, 22 + Math.sin(k * 20) * 2, 22 + Math.sin(k * 20) * 2, "#8a3aff", a * 0.7, 1); for (let i = 0; i < 6; i++) { const q = k * 9 + i * 1.05; dot(g, t.x + Math.cos(q) * 22, t.y + Math.sin(q) * 22, 2, 2, "#ffffff", a); } fx.glow(g, s.x + 14, s.y - 8, 14, "#b05aff", a); }); },
  strike(fx, _self, foes, main) { if (!main) return; fx.shake(0.45); boom(fx, main.x, main.ground - 8, 20, "#b05aff", "#f4e4ff"); ring(fx, main.x, main.ground, 54, "#d8a0ff"); for (const f of foes) if (f.id !== main.id) fx.toss(f.id, 8, 10, 0.35); fx.burst(main.x, main.ground, "#8f97ad", 16, 90, { g: 220 }); },
});

// ---------- Lash ----------

const CORD = "#ffcf4a";
const gauntlet = sculpt([[-7, 0, -1, 0, 2.6, "#6b4830"], [-6, 1.6, -2, 1.6, 0.5, "#a87a50"], [1, 0, 2, 0, 2.6, "#8a5a38"], [-5, -3, 5, -3, 1.1, "#a8b0bf"], [-3, -4, 3, -4, 0.4, "#eef2f8"], [5, -3, 6, -3, 1.4, "#5c6272"], [-1, -1, -1, 1, 0.8, CORD]]);
const lashRig: Rig = {
  hip: 18, sh: 30, w: 9, hw: 4.6, leg: 2.7, arm: 3.2, reach: 15, body: "#2a78e8", sleeve: "#eec0a0", hand: "#f4ece0", pants: "#26232e", shin: "#6b4830", shoe: "#4a3020",
  head: { x: 0, y: 1, rows: ["....hhhh..", "..hhhHhhh.", ".hhhHhhhhh", ".qhhhhsss.", ".qqssssss.", ".qqksskkk.", ".gsswkswk.", ".qssssssS.", "..shhhhhh.", "..shh.hhs.", "...dssss.."], bare: ["..........", "..........", "..qqqsss..", ".qqqsssss.", ".qqssssss.", ".qqksskkk.", ".gsswkswk.", ".qssssssS.", "..shhhhhh.", "..shh.hhs.", "...dssss.."], colors: { h: "#1f1a22", H: "#54485c", q: "#8a6a5e", s: "#eec0a0", S: "#ffdcc0", d: "#b8846a", g: "#ffd23a", k: "#2a1812", w: "#ffffff" } },
  near: [6, 10], far: [6, 11],
  pack: (b, p) => { b.ball(-10 + p.x, p.sh + 8, 5.4, 5.8, "#6b4830", true); b.ball(-10 + p.x, p.sh + 8, 3.4, 3.8, CORD); b.ball(-10 + p.x, p.sh + 8, 1.2, 1.4, "#4a3020"); },
  chest: (b, p) => { b.box(-5 + p.x, p.sh, 2, 11, "#3a2a20"); b.box(4 + p.x, p.sh, 2, 11, "#3a2a20"); b.box(0 + p.x, p.sh - 1, 4, 2, "#eec0a0"); belt(b, p, 5, "#6b4830", CORD); b.poly([[-6 + p.x, p.hip], [-2 + p.x, p.hip], [-4 + p.sway, p.hip + 8], [-7 + p.sway, p.hip + 7]], "#c8323a"); },
  front: (b, p) => { b.box(-7 + p.x, p.sh + 5, 1, 4, "#3a5a88"); b.box(-8 + p.x, p.sh + 7, 3, 1, "#3a5a88"); },
  // manopla de couro e metal, com um cano curto em cima
  farItem: (b, x, y, p) => { const a = p.far[0] > 14 + p.x ? 0 : 0.7; gauntlet(b, x, y, a); },
};
const flex: Pose = { near: [8, -7], far: [8, -6] };
export const lash: HeroArt = hero({
  rig: lashRig, tall: 41, wide: 11, muzzle: [26, -32], idle: [{}, { head: [1, 0] }, { ...flex }, { ...flex, dy: 1 }],
  ...volley<Pose>(3, 0.084, { ready: { near: [2, 8], far: [15, 0], lean: 2, spread: 3 }, shot: [{ near: [2, 8], far: [13, -1], lean: 1, spread: 3 }, { near: [2, 8], far: [15, 0], lean: 2, spread: 3 }], end: { far: [9, 6] }, bursts: 2, rest: 0.26 }),
  cast: [{ dy: 4, spread: 2, near: [3, 8], far: [5, -9] }, { near: [2, -12], far: [4, -13], kick: [4, -6] }, { near: [10, 4], far: [13, 3], kick: [6, -6] }, { near: [10, -4], far: [13, -5], kick: [6, -6], lean: -2 }, { near: [4, -12], far: [6, -13], kick: [6, -7], lean: -4 }, { near: [4, -13], far: [6, -14], kick: [6, -7], lean: -4 }, { near: [12, 8], far: [14, 8], lean: 6, dy: 5, spread: 7 }, { near: [12, 9], far: [14, 9], lean: 6, dy: 6, spread: 7 }, { near: [8, 9], far: [10, 9], lean: 3, dy: 3, spread: 4 }, {}],
  special: { frames: 0, time: 1.7, hit: 1.08 }, travel: (t) => ({ x: 0, y: t < 0.16 ? 0 : t < 0.5 ? 62 * Math.sin(((t - 0.16) / 0.34) * 1.57) : t < 0.9 ? 62 : Math.max(0, 62 * (1 - ((t - 0.9) / 0.16) ** 2)) }),
  // rajadas de três saindo do cano da manopla
  shoot(fx, from, to) { repeat(fx, 2, 0.512, () => { bullet(fx, from, to, "#ffd98a", { n: 3, gap: 0.084, spread: 2, tail: 16, flash: 5 }); casings(fx, from, 3, 0.084, 8); }); },
  begin(fx, { self, foes }) {
    when(fx, 0.55, () => { for (const f of foes()) fx.toss(f.id, 0, 46, 0.55); });
    later(fx, 0.42, 0.64, (g, k) => { const s = self(); for (const f of foes()) { const t = Math.min(1, k * 4), x = s.x + 12, y = s.y - 4; line(g, x, y, x + (f.x - x) * t, y + (f.y - y) * t, 1, CORD); line(g, x, y + 1, x + (f.x - x) * t, y + 1 + (f.y - y) * t, 1, "#8a6014", 0.8); if (t === 1) oval(g, f.x, f.y, 9, 4, CORD, 1, 1); } });
  },
  strike(fx, self, foes, main) { for (const f of foes.length ? foes : main ? [main] : []) slam(fx, f.x, f.ground, 40, "#ffe6a0"); ring(fx, self.x, self.ground, 40, "#ffffff"); fx.shake(0.6); },
});

// ---------- Warden ----------

/** Arma pesada: boca canelada do tamanho de um tambor e cabos alaranjados. */
const wardenGun = sculpt([[-1, 0, -3, 5, 1.6, "#c8742e"], [-2, -1, 7, -1, 2.5, "#4a4e44"], [-1, -3.4, 6, -3.4, 0.5, "#8a8e7c"], [6, 3, 6, 6, 1.3, "#c8742e"], [8, -1, 14, -1, 3, "#363a32"], [8, -3.8, 8, 1.8, 0.5, "#8a8e7c"], [10.5, -3.8, 10.5, 1.8, 0.5, "#8a8e7c"], [13, -3.8, 13, 1.8, 0.5, "#8a8e7c"], [15, -2, 15, 0, 1.2, "#15160f"]]);
const wardenRig: Rig = {
  hip: 15, sh: 26, w: 8.6, hw: 5.6, leg: 2.9, arm: 3.2, body: "#28386e", sleeve: "#28386e", hand: "#1a1822", pants: "#1f2646", shin: "#17151e", shoe: "#17151e",
  head: { x: 1, rows: ["....BB....", "...bBBb...", "..bbBBbb..", ".bbBbbbbb.", ".bbBbygbb.", ".bbbbyybb.", "bbbbbbbbbb", ".kkkkkkkk.", ".sssksskk.", ".ssswkswk.", ".ssssssss.", ".shhhhhhh.", ".shhhshhh.", "..sssssss."], bare: ["..........", "..........", "..........", "...sssss..", "..sssssss.", ".ssssssss.", ".ssssssss.", ".ssssssss.", ".sssksskk.", ".ssswkswk.", ".ssssssss.", ".shhhhhhh.", ".shhhshhh.", "..sssssss."], colors: { b: "#34508e", B: "#7a9ae0", y: "#ffd23a", g: "#fff0a0", k: "#17151e", s: "#e8b898", w: "#ffffff", h: "#6b4428" } },
  near: [10, 6], far: [6, 11], aim: 0.08,
  low: (b, p) => { coat(b, p, { c: "#28386e", w: 6.6, len: 11, open: 0 })(); b.poly([[4 + p.x, p.hip + 2], [8 + p.x, p.hip + 8], [2 + p.x, p.hip + 8]], "#7a5af0"); b.box(4 + p.x, p.hip, 2, 2, "#e4e0f0"); b.box(4 + p.x, p.hip + 5, 2, 2, "#d8ccff"); },
  chest: (b, p) => { for (let i = 0; i < 4; i++) { b.box(0 + p.x, p.sh + 1 + i * 3, 1, 1, "#ffd23a"); b.box(4 + p.x, p.sh + 1 + i * 3, 1, 1, "#ffd23a"); } b.limb(-5 + p.x, p.sh + 1, 1 + p.x, p.sh + 5, 0.6, 0.6, "!#e8b83a"); b.box(-2 + p.x, p.sh - 1, 6, 2, "#1f2c58"); belt(b, p, 6.6, "#17151e", "#ffd23a"); },
  front: (b, p) => { b.box(-8 + p.x, p.sh + 6, 4, 1, "#ffd23a"); b.box(-8 + p.x, p.sh + 8, 4, 1, "#ffd23a"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free" && p.tag !== "flask") wardenGun(b, x, y, a); },
  farItem: (b, x, y, p) => { if (p.tag === "flask") flaskAt(b, x, y); },
};
const AZURE = "#3aa0ff";
/** Frasco de alquimia: bojo redondo cheio de líquido azul aceso, gargalo e rolha. */
const flaskAt = (b: Brush, x: number, y: number) => { b.box(x - 2, y - 11, 4, 3, "#140d18"); b.box(x - 1, y - 11, 2, 2, "#a8703a"); b.box(x - 2, y - 8, 4, 4, "#140d18"); b.box(x - 1, y - 8, 2, 4, "#d8ecff"); b.ball(x, y - 2, 5, 4.6, "!#140d18"); b.ball(x, y - 2, 4, 3.6, "!#bfe2ff"); b.ball(x, y - 1.4, 3.6, 2.8, `!${AZURE}`); b.box(x - 2, y - 4, 2, 1, "#ffffff"); };
const FLASK = ["..cc..", "..gg..", "..gg..", ".gggg.", "gwbbbg", "gbbbbg", "gbBBbg", ".gggg."], FLASKC = { c: "#a8703a", g: "#d8ecff", w: "#ffffff", b: "#3aa0ff", B: "#1a5ad0" };
export const warden: HeroArt = hero({
  rig: wardenRig, tall: 40, wide: 12, muzzle: muzzleOf(wardenRig, 15, [12, 4]), ...fire(wardenRig, 3, 0.26, 0.24, 2),
  // saca o frasco, leva o braço para trás e arremessa como um coquetel
  cast: [{ tag: "flask", near: [3, 8], far: [6, 6], dy: 1 }, { tag: "flask", near: [3, 8], far: [7, 3], head: [1, 1] }, { tag: "flask", near: [6, 5], far: [-6, -9], lean: -3, spread: 2 }, { tag: "flask", near: [8, 4], far: [-9, -10], lean: -4, spread: 3, flare: 1 }, { tag: "free", near: [-4, 7], far: [13, -4], lean: 4, spread: 5, flare: 3 }, { tag: "free", near: [-5, 7], far: [13, 3], lean: 5, spread: 5, flare: 3 }, { tag: "free", near: [-4, 7], far: [12, 5], lean: 4, spread: 4 }, { tag: "free", near: [-2, 7], far: [9, 7], lean: 2, spread: 3 }, { tag: "free", spread: 2 }, {}],
  special: { frames: 0, time: 1.5, hit: 0.95 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd98a", { n: 3, gap: 0.26, w: 3, tail: 12, spread: 1.5, flash: 7, time: 0.13 }); },
  punch(fx, from, to) { fist(fx, from, to); fx.shake(0.08); },
  begin(fx, { self, target }) { let end: { x: number; y: number } | undefined, x0 = 0, y0 = 0; later(fx, 0.64, 0.31, (g, k) => { const s = self(), t = target(); if (!x0) { x0 = s.x + 16; y0 = s.y - 16; } if (t) end = { x: t.x, y: t.ground - 6 }; if (!end) return; const at = (q: number): Pt => [x0 + (end!.x - x0) * q, y0 + (end!.y - y0) * q - Math.sin(q * Math.PI) * 34]; for (let i = 1; i < 6; i++) { const [u, v] = at(Math.max(0, k - i * 0.05)); dot(g, u, v, 2, 2, i % 2 ? AZURE : "#bfe2ff", 0.8 - i * 0.13); } const [x, y] = at(k); fx.glow(g, x, y, 20, AZURE, 0.8); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate((Math.floor(k * 12) * Math.PI) / 4); stamp(g, 0, 0, FLASK, FLASKC); g.restore(); }); },
  // quebra e estoura de uma vez: nada fica queimando no chão
  strike(fx, _self, foes, main) {
    const hit = main ?? foes[0]; if (!hit) return; const x = hit.x, y = hit.ground - 6; fx.shake(0.45); boom(fx, x, y - 6, 30, AZURE, "#ffffff"); ring(fx, x, hit.ground, 58, AZURE); ring(fx, x, hit.ground, 38, "#d8f0ff", 0.4, 0.08);
    fx.paint(0.55, (g, k) => { for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.05 + (i / 13) * 0.9), d = (18 + ((i * 7) % 17)) * Math.min(1, k * 2.2), u = x + Math.cos(a) * d * 1.7, v = y + Math.sin(a) * d * 1.5 + k * k * 26; if (i % 3) oval(g, u, v, 3 * (1 - k) + 1, 3 * (1 - k) + 1, i % 2 ? AZURE : "#1a5ad0", 1 - k * 0.6); else dot(g, u, v, 3, 2, "#eaf6ff", 1 - k); } });
    fx.paint(0.5, (g, k) => { for (let i = 0; i < 5; i++) oval(g, x - 20 + i * 10, y - 10 - k * (14 + (i % 3) * 8), 7 * (1 - k) + 2, 6 * (1 - k) + 1, i % 2 ? "#7ac4ff" : "#bfe2ff", 0.5 * (1 - k)); });
    for (const f of foes) { fx.toss(f.id, 9, 8, 0.4); fx.burst(f.x, f.y, "#bfe2ff", 9, 80); }
  },
});

// ---------- Infernus ----------

const FIRE = ["#ff5a1a", "#ff9a2a", "#ffe27a"];
const flame = (g: CanvasRenderingContext2D, x: number, y: number, h: number, k: number, a = 1) => { for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round((1 - i / h) * h * 0.42 + Math.sin(k * 30 + i) * 0.8)); dot(g, x - w / 2 + Math.sin(k * 24 + i * 0.6) * i * 0.12, y - i, w, 1, FIRE[i < h * 0.35 ? 2 : i < h * 0.7 ? 1 : 0], a); } };
const infernusRig: Rig = {
  hip: 18, sh: 27, w: 7, hw: 4.4, leg: 2.4, arm: 2.6, body: "#5a5068", sleeve: "#d02a34", fore: "#26305a", hand: "#26305a", pants: "#2a2634", shoe: "#4a2a1c",
  head: { x: -2, rows: ["....RRrrrr.....", "....rRrrrrr....", "....rrrrrrr....", "....kkkkkkk....", "rr.rrrrrrrrr.rr", ".rrrrrrrrrrrrr.", ".....ssssss....", "....ssksssk....", "....ssysssy....", "....sssssssS...", ".....ssmmm.....", ".....sssss....."], bare: ["...............", "...............", "......m.m......", ".....mymmm.....", "....mmymymm....", "....mmmmyms....", ".....ssssss....", "....ssksssk....", "....ssysssy....", "....sssssssS...", ".....ssmmm.....", ".....sssss....."], colors: { r: "#a82a34", R: "#e86a5a", k: "#1a1622", s: "#26305a", S: "#4a5a94", y: "#ffb03a", m: "#ff7a2a" } },
  near: [6, 9], far: [5, 10],
  // fogo no lugar do cabelo, atrás do chapéu
  back: (b, p) => { const w = p.f % 3, x = p.x, y = p.sh; b.poly([[-1 + x, y - 9], [-6 + x, y - 13 - w], [-7 + x, y - 9], [-13 + x, y - 11 + w], [-9 + x, y - 6], [-13 + x - w, y - 3], [-7 + x, y - 2], [-8 + x, y + 2], [-1 + x, y]], "#f0541a", true); b.poly([[-2 + x, y - 8], [-6 + x, y - 10 - w], [-7 + x, y - 7], [-10 + x, y - 7 + w], [-6 + x, y - 3], [-2 + x, y - 1]], "#ff9a2a"); b.poly([[-2 + x, y - 7], [-6 + x, y - 7 - w * 0.5], [-5 + x, y - 3], [-2 + x, y - 2]], "#ffe27a"); },
  chest: (b, p) => { b.box(0 + p.x, p.sh, 4, 9, "#d02a34"); b.box(-4 + p.x, p.sh + 1, 1, 8, "#2a2634"); belt(b, p, 5, "#4a2a1c", "#ffd23a"); b.box(-6 + p.x, p.hip + 1, 2, 5, "#4a9a6a"); b.box(3 + p.x, p.hip + 1, 3, 4, "#c9ced8"); },
  farItem: (b, x, y, p) => { if (p.tag === "hot") { b.limb(x + 1, y - 1, x + 5, y - 1, 0.9, 0.7, "!#26305a"); b.ball(x + 6, y - 1, 1.8, 1.8, "#ffb03a"); } },
  cloak: {
    front: (b, p) => { b.poly([[-7 + p.x, p.sh - 1], [-2 + p.x, p.sh - 1], [-3 + p.x, p.sh + 8], [-7 + p.x, p.sh + 7]], "#f4f0ea"); },
  },
};
const HOT = (k: number) => (c: string) => mix(c, "#ffb03a", k);
export const infernus: HeroArt = hero({
  rig: infernusRig, tall: 38, wide: 10, muzzle: [20, -25],
  ...volley<Pose>(7, 0.105, { ready: { far: [13, 0], tag: "hot" }, shot: [{ far: [12, -1], tag: "hot", lean: -1 }, { far: [13, 0], tag: "hot" }], end: { far: [8, 6] } }),
  cast: [{ dy: 3, lean: 3, spread: 3 }, { phase: 0.1, lean: 6, near: [-5, 6], far: [6, 4] }, { phase: 0.45, lean: 6, near: [6, 5], far: [-3, 6] }, { phase: 0.8, lean: 6, near: [-5, 6], far: [6, 4] }, { dy: 3, spread: 3, near: [2, 6], far: [2, 6], tint: HOT(0.3) }, { dy: 4, spread: 3, near: [2, 6], far: [2, 6], tint: HOT(0.65) }, { spread: 5, near: [-9, -3], far: [10, -4], tint: HOT(0.5), head: [0, -1] }, { spread: 5, near: [-9, -1], far: [10, -2], tint: HOT(0.2) }, { spread: 3, near: [-5, 5], far: [7, 5] }, { flip: true, phase: 0.2, lean: 2 }, { flip: true, phase: 0.7, lean: 2 }],
  special: { frames: 0, time: 1.75, hit: 0.96 }, travel: dash(0.16, 0.62, 1.42, 1.72, 8),
  // a mão vira pistola e metralha brasas
  shoot(fx, from, to) { repeat(fx, 7, 0.105, (i) => { const y1 = to.y + Math.sin(i * 2.7) * 4; fx.paint(0.14, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (y1 - from.y) * k; line(g, x - 9, y, x - 3, y, 1, FIRE[0], 0.8); line(g, x - 5, y, x, y, 2, FIRE[1]); dot(g, x - 1, y - 1, 2, 2, "#fff6c8"); fx.glow(g, x, y, 10, FIRE[0], 0.6); if (k < 0.4) fx.glow(g, from.x, from.y, 12, FIRE[1], 0.8); }); when(fx, 0.14, () => fx.burst(to.x, y1, FIRE[1], 3, 40)); }); later(fx, 0.2, 0.9, (g, k) => flame(g, to.x, to.y + 6, 9 * (1 - k) + 2, k, 1 - k)); },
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
  hip: 16, sh: 26, w: 5.6, hw: 4.2, leg: 2, arm: 2.5, reach: 11, body: "#a8c83a", sleeve: "#a8c83a", hand: "#f8d8c4", pants: "#b4dc4a", shoe: "#6b4024", shoeW: 4,
  head: { x: -1, rows: ["...ooOOoo....", "..oOOoooOoo..", ".ooOooooooOo.", "oooooooooooo.", "ooooosssooo..", "ooosrrrsrrr..", "ooorwwrrwwr..", "ooosrkrsrkr..", ".oosssssssS..", "..osssssss...", "....ssmms...."], colors: { o: "#e88a42", O: "#ffc07a", s: "#f8d8c4", S: "#ffe8da", r: "#96262e", w: "#e8f8ff", k: "#2a4a2a", m: "#d85a5a" } },
  near: [6, 7], far: [9, 5],
  // rabo de cavalo alto e cacheado, preso por um laço vermelho
  back: (b, p) => { const s = p.sway; for (const [x, y, r] of [[-7, -10, 3], [-10, -8, 3.4], [-12 - s * 0.5, -4, 3.2], [-12 - s, 0, 2.7], [-10 - s, 4, 2]]) b.ball(x + p.x, p.sh + y, r, r, "#e88a42", true); for (const [x, y] of [[-11, -9], [-13, -4], [-12, 1]]) b.box(x + p.x - s * 0.5, p.sh + y, 2, 1, "#ffc07a"); b.box(-6 + p.x, p.sh - 10, 3, 5, "#d82a3a"); b.box(-7 + p.x, p.sh - 11, 2, 2, "#ff6a72"); },
  low: (b, p) => { skirt(b, p, { c: "#2f6a3a", top: 4.6, w: 7.5, len: 7 }); for (let i = 0; i < 4; i++) b.box(-5 + i * 3 + p.sway * 0.5, p.hip, 1, 6, "#5a9a4a"); b.box(-6 + p.sway * 0.5, p.hip + 3, 12, 1, "#5a9a4a"); },
  chest: (b, p) => { b.box(-3 + p.x, p.sh + 4, 7, 5, "#2f6a3a"); b.box(-3 + p.x, p.sh, 1, 4, "#2f6a3a"); b.box(3 + p.x, p.sh, 1, 4, "#2f6a3a"); b.box(0 + p.x, p.sh - 1, 4, 2, "#c8e85a"); },
  front: (b, p) => { if (p.tag !== "up") openBook(b, 16 + p.x, p.sh + 5 + (p.f % 4 > 1 ? 1 : 0), p.f); else openBook(b, 2 + p.x, p.sh - 21, p.f); },
};
/** Pilha de livros que ergue a Paige no especial. */
const pile = (o: Pose, n: number) => (b: Brush) => { const c = ["#c22a34", "#2f6a8a", "#a8782a", "#5a3a8a"]; for (let i = 0; i < n; i++) { b.box(-10 + (i % 2) * 2, -4 - i * 4, 19, 4, "#140d18"); b.box(-9 + (i % 2) * 2, -4 - i * 4, 17, 3, c[i]); b.box(6 + (i % 2) * 2, -4 - i * 4, 2, 3, "#f6ecd0"); } figure(b, paigeRig, { ...o, lift: n * 4 }); };
const HORSE = [["...........hh.....", "..........hkhh....", "....w.....hhhhh...", "...www...hhh.hh...", "...wwwlllllllllll>", "...wsw..hhh.......", "tt.wwwhhhhh.......", ".thhhhhhhhh.......", ".thhhhhhhhh.......", "t.hhh...hhh.......", "..h.h...h.h.......", ".h...h.h...h......", "h.....h.....h....."], ["...........hh.....", "..........hkhh....", "....w.....hhhhh...", "...www...hhh.hh...", "...wwwlllllllllll>", "...wsw..hhh.......", ".t.wwwhhhhh.......", "tthhhhhhhhh.......", "t.hhhhhhhhh.......", "..hhh...hhh.......", "...hh...hh........", "...hh..hh.........", "....h..h.........."]];
export const paige: HeroArt = hero({
  rig: paigeRig, tall: 37, wide: 9, muzzle: [22, -23],
  far: [{ near: [2, 3] }, { near: [0, 1], lean: -1 }, { near: [11, 3], lean: 2 }, { near: [4, 1] }, { near: [11, 3], lean: 2 }, { near: [8, 5] }],
  // de perto, uma livrada
  close: [{ lean: -2, near: [0, -4], far: [3, -7], tag: "up" }, { lean: -3, near: [0, -6], far: [3, -8], tag: "up" }, { lean: 4, near: [9, 4], spread: 3 }, { lean: 4, near: [9, 5], spread: 3 }, { lean: 1 }, {}],
  cast: [{ dy: 2, near: [3, 5] }, pile({ near: [5, 2] }, 1), pile({ near: [-3, -9], far: [7, -10], tag: "up" }, 2), ...[0, 1, 2, 3, 4].map((i) => pile({ dy: i % 2, near: [-3, -9], far: [7, -10], tag: "up", flare: 2 }, 3)), pile({ near: [4, 2] }, 2), pile({}, 1), {}],
  special: { frames: 0, time: 1.75, hit: 0.98 },
  // uma bola grande e lenta de magia, com páginas girando em volta
  shoot(fx, from, to) { orb(fx, from, to, { c: "#6ae0a0", r: 6, time: 0.34, boom: 14, draw: (g, x, y, k) => { oval(g, x, y, 7, 7, "#2a9a68", 0.6); oval(g, x, y, 5, 5, "#7af0b0"); oval(g, x - 1, y - 1, 2, 2, "#ffffff"); for (let i = 0; i < 4; i++) { const a = k * 13 + i * 1.57; dot(g, x + Math.cos(a) * 10 - 2, y + Math.sin(a) * 7 - 1, 4, 3, "#fffaf0"); dot(g, x + Math.cos(a) * 10 - 1, y + Math.sin(a) * 7, 2, 1, "#a89870"); } } }); },
  begin(fx, { self }) { const s = self(); later(fx, 0.42, 1.05, (g, k) => { for (let i = 0; i < 4; i++) { const x = s.x - 50 - i * 26 + k * (fx.width + 130 - s.x + 60), y = s.ground - 22 - (i % 2) * 12; const a = Math.min(1, k * 6, (1 - k) * 5) * 0.88; fx.glow(g, x, y, 30, "#a8ffb8", 0.4 * a); stamp(g, x, y + Math.sin(k * 40 + i) * 2, HORSE[Math.floor(k * 16 + i) % 2], { h: "#c8ffd8", k: "#2f8a5a", w: "#f4fff6", s: "#5ae08a", l: "#fff0a0", ">": "#ffffff", t: "#8aeab0" }, { a, s: 2 }); } }); },
  strike(fx, _self, foes, main, pals) { fx.shake(0.35); (foes.length ? foes : main ? [main] : []).forEach((f) => { fx.toss(f.id, 14, 9, 0.5); fx.burst(f.x, f.y, "#c8ffd8", 12, 85); }); heal(fx, pals, "#a8ffb8"); },
});

// ---------- Viscous ----------

const GOO = "#3ee04a", GOO_DARK = "#188a2c", GOO_LIGHT = "#c8ffc0";
/** Lançador cinza-escuro de boca larga, parente do lançador do Kelvin. */
const cannon = launcher("#4c4f5a", "#8a8f9c", GOO);
const viscousRig: Rig = {
  hip: 15, sh: 26, w: 9.2, hw: 7.4, leg: 3.8, arm: 3.5, reach: 13, body: GOO, sleeve: GOO, hand: "#1a1d22", pants: "#34c843", shin: "#34c843", shoe: "#1a1d22", shoeW: 8,
  // capacete de escafandro: uma bola de vidro cheia de gosma, com dois olhos pretos
  head: { x: -3, y: 2, rows: ["....LLLLLL....", "..LLggggggGG..", ".LWWggggggggG.", ".LWgggggggggG.", "LWggggggggggGG", "LgggggkkgkkggG", "LgggggkkgkkggG", "LgggggkkgkkggG", "GggggggggggggD", ".GgggggggggGD.", ".GGgggggggGDD.", ".cCCCCCCCCCcc.", "ccMcCCMCCcMccc", ".cccccccccccc."], colors: { L: GOO_LIGHT, W: "#ffffff", g: GOO, G: "#2ab83a", D: GOO_DARK, k: "#0a120c", c: "#262a30", C: "#5c6470", M: "#aab4c0" } },
  near: [9, 6], far: [8, 7], grip: 8, aim: 0.05,
  // cilindro de ar e a mangueira que sobe até o capacete; bolhas saem dela
  chest: (b, p) => { for (const s of [-1, 1]) b.limb(s * 4 + 1 + p.x, p.sh + 1, s * 2.4 + 1 + p.x, p.hip, 0.8, 0.8, "!#0f2414"); b.box(-1 + p.x, p.sh + 3, 5, 4, "#1c2026"); b.box(0 + p.x, p.sh + 4, 1, 2, "#ff5a4a"); b.box(2 + p.x, p.sh + 4, 1, 2, "#ffe04a"); b.box(-6 + p.x, p.hip - 1, 13, 2, "#1c2026"); b.box(1 + p.x, p.hip - 1, 3, 2, "#aab4c0"); b.box(-6 + p.x, p.sh + 4, 1, 3, GOO_LIGHT); },
  // gomos do traje e a gosma que pinga
  low: (b, p) => { for (const s of [-3.2, 3.2]) b.box(s - 3 + p.x * 0.4, p.hip + 5, 6, 1, GOO_DARK); b.box(-6 + p.x, p.hip + 2, 1, 2 + (p.f % 3), GOO_LIGHT); },
  front: (b, p) => { b.ball(-6 + p.x, p.sh + 3, 3.6, 3.2, "#4cf058", true); b.box(-8 + p.x, p.sh + 1, 2, 1, "#ffffff"); b.ball(p.near[0] - 2, p.near[1], 2.4, 2.8, "!#1a1d22"); b.box(p.near[0] - 5, p.near[1] - 2, 2, 5, "#5c6470"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "free") cannon(b, x, y, a); },
};
/** Punho enorme de gosma que sai do chão. */
const GOO_FIST = ["..LLgLgLg...", ".LggggggggG.", ".gGgGgGgggG.", ".gGgGgGggGG.", ".ggggggggGG.", ".GgggggGGGD.", "..GggggGGD..", "...gggGGD...", "...gggGGD...", "..ggggGGDD..", ".gggggGGGDD."];
export const viscous: HeroArt = hero({
  rig: viscousRig, tall: 38, wide: 12, muzzle: muzzleOf(viscousRig, 17, [11, 4]), ...fire(viscousRig, 4, 0.21, 0.2, 2), idle: [{}, { dy: 1 }, { dy: 2, spread: 1 }, { dy: 1 }],
  // junta gosma entre as luvas e empurra para o aliado mais ferido, que fica dentro de um cubo
  cast: [{ tag: "free", dy: 2, near: [6, 6], far: [4, 6], spread: 1 }, ...[0, 1, 2, 3].map((i): Pose => ({ tag: "free", dy: 3 + (i % 2), near: [10, 5 - (i % 2)], far: [6, 1 + (i % 2)], spread: 3, lean: -1 })), ...[0, 1, 2, 3].map((i): Pose => ({ tag: "free", dy: i % 2, near: [8, -9 - (i % 2)], far: [7, -10 + (i % 2)], spread: 3, head: [0, -1] })), { tag: "free", dy: 2, near: [8, 3], far: [7, 3] }, {}],
  special: { frames: 0, time: 1.65, hit: 0.85 },
  // bolas de gosma pesadas, uma atrás da outra, que espirram e escorrem
  shoot(fx, from, to) { repeat(fx, 4, 0.21, (i) => { const y1 = to.y + Math.sin(i * 2.7) * 4; orb(fx, from, { ...to, y: y1 }, { c: GOO, r: 3, time: 0.2, arc: 6, boom: 6, draw: (g, x, y, k) => { const w = Math.sin(k * 20) > 0 ? 1 : 0; oval(g, x - 6, y + 1, 2, 1, GOO_DARK, 0.8); oval(g, x, y, 4 + w, 4 - w, GOO_DARK); oval(g, x, y, 3 + w, 3 - w, GOO); dot(g, x - 2, y - 2, 2, 1, "#ffffff"); } }); later(fx, 0.2, 0.6, (g, k) => { for (let j = 0; j < 3; j++) dot(g, to.x - 6 + j * 5, y1 - 2 + k * (10 + j * 5), 2, 3, GOO, 1 - k); }); }); },
  // o soco dele faz um punho de gosma brotar embaixo do inimigo
  punch(fx, _from, to) { fx.paint(0.42, (g, k) => { const up = Math.min(1, k * 4) * Math.min(1, (1 - k) * 4); oval(g, to.x - 4, to.ground + 1, 12, 3, GOO_DARK, Math.min(1, (1 - k) * 4)); stamp(g, to.x - 4, to.ground - 11 * up, GOO_FIST.slice(0, Math.max(1, Math.round(11 * up))), { g: GOO, G: "#2ab83a", D: GOO_DARK, L: GOO_LIGHT }, { s: 2 }); }); fx.toss(to.id, 5, 14, 0.4); fx.burst(to.x, to.y, GOO, 12, 60, { g: 160 }); fx.shake(0.1); },
  begin(fx, { self }) { later(fx, 0.15, 0.7, (g, k) => { const s = self(), r = 2 + k * 7, y = s.y - 6 - Math.max(0, k - 0.6) * 60, w = Math.sin(k * 40) > 0 ? 1 : 0; fx.glow(g, s.x + 13, y, r * 3, GOO, 0.7); oval(g, s.x + 13, y, r + 1 + w, r + 1 - w, GOO_DARK); oval(g, s.x + 13, y, r + w, r - w, GOO); dot(g, s.x + 10, y - r * 0.5, 3, 2, "#ffffff"); for (let i = 0; i < 4; i++) { const q = (k * 3 + i / 4) % 1, a = i * 1.6; dot(g, s.x + 13 + Math.cos(a) * 20 * (1 - q), y + Math.sin(a) * 16 * (1 - q), 2, 2, GOO_LIGHT, q); } }); },
  strike(fx, _self, _foes, _main, pals) { for (const p of pals.filter((q) => q.form === "cube")) { fx.burst(p.x, p.y, GOO, 20, 80, { g: 180 }); ring(fx, p.x, p.ground, 34, GOO); fx.paint(0.3, (g, k) => { const h = (p.ground - p.y) * 1.9; for (let i = 0; i < 5; i++) oval(g, p.x - 16 + i * 8, p.ground - h * Math.min(1, k * 1.6 + i * 0.04), 7 * (1 - k) + 2, 6 * (1 - k) + 2, i % 2 ? GOO : "#7aff7a", 1 - k); }); heal(fx, [p], GOO_LIGHT); } },
});

// ---------- Drifter ----------

const drifterRig: Rig = {
  hip: 18, sh: 28, w: 8.4, hw: 5, leg: 2.8, arm: 3.2, reach: 19, body: "#4e382c", sleeve: "#4e382c", fore: "#e4d8d0", hand: "#c8262e", pants: "#5a5c36", shoe: "#3a2a22", shoeW: 6,
  // sombra da boina nos olhos, mechas pretas caindo no rosto e o sorriso largo com as presas
  head: { x: 3, y: 1, rows: ["...oooooo......", "..oOOooooo.....", ".oOOoooooooo...", ".oooooooooooo..", ".hhddddddddddd.", ".hhhDhDDhDDh...", ".hhDkkrDDkkrh..", ".hhsSssssSss...", ".hhssssssnnss..", "..hskwwwwwwks..", "..hsskwkkwkss..", "...ssskkkkss...", "....ssssss....."], bare: ["...............", "...hhhhhh......", "..hhHhhhhhh....", ".hhhhhhhhhhh...", ".hhhhhDDhDDh...", ".hhhDhDDhDDh...", ".hhDkkrDDkkrh..", ".hhsSssssSss...", ".hhssssssnnss..", "..hskwwwwwwks..", "..hsskwkkwkss..", "...ssskkkkss...", "....ssssss....."], colors: { o: "#565238", O: "#8a8658", d: "#2e2c22", h: "#1b1720", H: "#4a4258", D: "#8a7a86", s: "#d9c9c4", S: "#ffffff", n: "#c8b4b0", r: "#ff2a3a", k: "#2a1016", w: "#ffffff" } },
  near: [7, 15], far: [9, 14], aim: 1,
  chest: (b, p) => { b.poly([[0 + p.x, p.sh], [7 + p.x, p.sh + 1], [5 + p.x, p.hip], [1 + p.x, p.hip]], "#eee6dc"); b.box(3 + p.x, p.sh + 5, 3, 3, "#b8202c"); b.box(2 + p.x, p.sh + 9, 2, 2, "#b8202c"); },
  // no escuro só os olhos aparecem
  gun: claws("#7a1420"), farItem: (b, x, y) => { for (const v of [-2, 0, 2]) b.limb(x + 1, y + v, x + 5, y + v + 1, 0.8, 0.4, "!#7a1420"); },
  cloak: {
    back: (b, p) => { b.poly([[-9 + p.x, p.sh + 1], [2 + p.x, p.sh], [4 + p.x, p.hip + 6], [-13 + p.sway - p.flare, p.hip + 9], [-10 + p.sway, p.hip + 4]], "#7a1c26"); },
    low: (b, p) => { const s = p.sway; b.poly([[-7 + p.x, p.hip - 3], [-1 + p.x, p.hip - 3], [-4 + s, p.hip + 7], [-7 + s, p.hip + 5], [-11 + s - p.flare, p.hip + 8]], "#4e382c"); },
    front: (b, p) => { b.poly([[-5 + p.x, p.sh + 3], [-9 + p.x, p.sh - 6], [-2 + p.x, p.sh - 1], [4 + p.x, p.sh + 3], [1 + p.x, p.sh + 7]], "#c8242e"); b.box(-6 + p.x, p.sh - 2, 1, 4, "#ff6a6a"); },
  },
  front: (b, p) => { if (p.tag) { b.box(p.x + 4, p.sh - 5, 2, 2, "#ff2a3a"); b.box(p.x + 8, p.sh - 5, 2, 2, "#ff2a3a"); } },
};
const night = (c: string) => (c === "#ff2a3a" ? "#ff4a5a" : mix(c, "#08040c", 0.86));
const swipe: Pose[] = [{ near: [-4, 13], aim: 1.4, lean: -1, dy: 2 }, { near: [-8, 12], aim: 1.8, lean: -3, dy: 3, spread: 2 }, { near: [16, 0], aim: -0.4, lean: 5, spread: 5 }, { near: [10, -10], aim: -1.2, lean: 4, spread: 5, dy: -1 }, { near: [9, 6], aim: 0.5, lean: 2, spread: 2 }, {}];
export const drifter: HeroArt = hero({
  rig: drifterRig, tall: 36, wide: 12, muzzle: [20, -22], idle: [{ dy: 1 }, { dy: 1, head: [1, -1] }, { dy: 2, head: [1, 0] }, { dy: 2 }],
  // corre de quatro
  run: (f) => ({ dy: 6 - (f % 3 === 1 ? 1 : 0), lean: 7, near: [f < 3 ? 14 : 5, 16], far: [f < 3 ? 2 : 12, 15], head: [1, 1] as Pt }),
  ...volley<Pose>(2, 0.44, { ready: { near: [-8, 12], aim: 1.8, lean: -3, dy: 3, spread: 2 }, shot: (i) => (i % 2 ? [{ near: [2, 13], aim: 1.2, far: [16, 0], lean: 5, spread: 5 }, { near: [2, 13], aim: 1.2, far: [13, 10], lean: 5, spread: 5, dy: 2 }, { near: [4, 13], aim: 1, far: [9, 12], lean: 2, spread: 3 }] : [{ near: [16, 0], aim: -0.4, lean: 5, spread: 5 }, { near: [14, 9], aim: 0.5, lean: 5, spread: 5, dy: 2 }, { near: [7, 13], aim: 1, far: [-6, -4], lean: 0, spread: 3 }]), end: {} }), close: swipe,
  cast: [{ dy: 3, lean: 2, head: [0, 1] }, { dy: 6, lean: 3, tint: night, tag: "eyes" }, { dy: 7, lean: 4, tint: night, tag: "eyes", spread: 3 }, { near: [-8, 8], aim: 1.6, dy: 5, lean: 2, spread: 4, tint: night, tag: "eyes" }, { near: [16, -2], aim: -0.5, lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [10, -12], aim: -1.2, lean: 4, spread: 6, dy: -2, tint: night, tag: "eyes" }, { near: [6, 12], far: [17, -2], lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [16, -4], aim: -0.6, lean: 5, spread: 6, tint: night, tag: "eyes" }, { near: [10, -10], aim: -1.2, lean: 4, spread: 5, tint: night, tag: "eyes" }, { dy: 6, lean: 3, tint: night, tag: "eyes" }, { dy: 3, lean: 2, tint: (c) => mix(c, "#08040c", 0.4) }, {}],
  special: { frames: 0, time: 1.9, hit: 0.78 }, travel: dash(0.58, 0.72, 1.46, 1.72, 30),
  // três projéteis em diagonal: uma mão desce para a direita, a outra para a esquerda, e as duas formam um X
  shoot(fx, from, to) { repeat(fx, 2, 0.44, (j) => { const s = j ? -1 : 1; fx.paint(0.18, (g, k) => { for (let i = -1; i < 2; i++) { const x = from.x + (to.x - from.x) * k + i * 6, y = from.y + (to.y - from.y) * k + i * s * (3 + k * 5); line(g, x - 11, y, x, y, 2, "#b8182a", 0.8); dot(g, x - 1, y - 1, 3, 3, "#ff5a64"); dot(g, x, y, 1, 1, "#ffffff"); } fx.glow(g, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, 20, "#ff2a3a", 0.5); }); when(fx, 0.18, () => { cut(fx, to.x, to.y, 24, s * 0.8, "#ff3a4a"); fx.burst(to.x, to.y, "#d8202e", 8, 60); }); }); },
  punch(fx, _from, to) { slash(fx, to.x + 3, to.y, 22, "#ff3a4a", { up: true, n: 3, w: 2 }); fx.burst(to.x, to.y, "#d8202e", 10, 65); },
  begin(fx) { dim(fx, 1.8, "#050208", 0.9); },
  strike(fx, _self, foes, main) { (foes.length ? foes : main ? [main] : []).forEach((f, i) => { const w = i * 0.13; later(fx, w, 0.5, (g, k) => { const a = Math.min(1, (1 - k) * 2.4); dot(g, f.x + 13, f.y - 13, 3, 2, "#ff2a3a", a); dot(g, f.x + 19, f.y - 13, 3, 2, "#ff2a3a", a); fx.glow(g, f.x + 17, f.y - 12, 14, "#ff2a3a", 0.6 * a); }); slash(fx, f.x + 3, f.y, 24, "#ff3a4a", { wait: w + 0.05, n: 3, w: 3, up: i % 2 === 0, life: 0.26 }); when(fx, w + 0.05, () => { fx.shake(0.25); fx.burst(f.x, f.y, "#d8202e", 16, 90, { g: 140 }); }); }); },
});

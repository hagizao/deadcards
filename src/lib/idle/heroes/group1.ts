import { mix, turned, type Brush } from "../brush";
import { ahead, belt, blade, boom, bullet, casings, charge, coat, cut, dash, dot, fire, hero, later, line, muzzleOf, orb, oval, pellets, repeat, ring, sculpt, skirt, slash, swing, when, type HeroArt, type Pose, type Rig, type Spot } from "./kit";

// ---------- Mirage ----------

const sand = ["#8a6232", "#c4974f", "#e8c67a", "#a87b3c"];
function tornado(b: Brush, f: number) {
  for (let y = 0; y < 42; y++) {
    const w = 4 + y * 0.36 + Math.sin(y * 0.8 + f * 2) * 2, x = Math.sin(y * 0.22 + f * 1.7) * 4;
    b.box(x - w, -y - 1, Math.round(w * 2), 1, sand[(y + f) % 4 === 0 ? 2 : Math.floor(y / 3 + f) % 2]);
    if ((y + f * 2) % 5 === 0) b.box(x - w * 0.6 + ((f * 5 + y) % 9), -y - 1, 6, 1, "#fbe7b0");
  }
  b.box(-4 + (f % 3) * 3, -30, 5, 2, "#1d1a24"); b.box(4 - (f % 3) * 3, -18, 6, 2, "#c8283a");
}
const pistol = sculpt([[-1, 0, -4, 4, 1.5, "#6b3d20"], [-1, -1, 7, -1, 1.7, "#8a5530"], [7, -0.4, 15, -0.4, 0.8, "#6b3d20"], [6, -1.8, 17, -1.8, 0.9, "#a8a4a0"], [3, -4, 4, -3, 0.6, "#e8c26a"], [1, -4, 0, -5, 0.5, "#e8c26a"], [9, -1, 9, 0, 0.9, "#e8c26a"], [2, 2, 4, 2, 0.4, "#e8c26a"], [16, -2, 17, -2, 1.1, "#e8c26a"]]);
const mirageRig: Rig = {
  hip: 14, sh: 24, w: 7, hw: 4.6, leg: 2.6, arm: 2.7, body: "#26232f", sleeve: "#2c2937", hand: "#b57a4e", pants: "#e9e4d8", shin: "#7a4a2a", shoe: "#5f3820",
  head: { y: -2, rows: ["..hhh.....", ".hhhh.....", "..hhhhhh..", ".hhHHhhhh.", ".hhhhhhsh.", ".hhhssssS.", ".hhsssssS.", ".hsskkskk.", ".ssswkswk.", "..hsssssS.", "..hhssSss.", "..hhhmmhh.", "...hhhhh..", "....hhh..."], bare: ["..........", "..........", "..hhhhhh..", ".hhHHhhhh.", ".hhhhhhsh.", ".hhhssssS.", ".hhsssssS.", ".hsskkskk.", ".ssswkswk.", "..hsssssS.", "..hhssSss.", "..hhhmmhh.", "...hhhhh..", "....hhh..."], colors: { h: "#1b1820", H: "#454052", s: "#b57a4e", S: "#d69a68", k: "#241510", w: "#fff6e0", m: "#7a3f34" } },
  near: [10, 6], far: [3, 12], aim: 0.14,
  back: (b, p) => { coat(b, p, { c: "#26232f", w: 6, len: 11, lining: "#7a1f2c" }); b.limb(-5 + p.x, p.hip, -15 + p.x + p.sway, p.hip + 8, 1.3, 0.8, "!#d8b050"); },
  low: (b, p) => { coat(b, p, { c: "#26232f", w: 6, len: 11, open: 1 })(); /* faixa vermelha amarrada na cintura, com a ponta caída */ b.poly([[-1 + p.x, p.hip], [4 + p.x, p.hip], [5 + p.sway, p.hip + 9], [1 + p.sway, p.hip + 10]], "#c8283a"); b.box(1 + p.sway, p.hip + 9, 4, 1, "#f2d98a"); },
  chest: (b, p) => {
    b.box(-3 + p.x, p.sh - 1, 8, 1, "#d8b050"); b.box(-3 + p.x, p.sh - 2, 7, 1, "#8c1f2c");
    b.poly([[-6 + p.x, p.sh + 1], [-3 + p.x, p.sh], [6 + p.x, p.hip - 2], [3 + p.x, p.hip]], "#c8283a"); b.box(4 + p.x, p.sh + 1, 1, 9, "#d8b050"); b.box(-6 + p.x, p.sh, 4, 2, "#d8b050"); b.box(2 + p.x, p.sh + 3, 2, 2, "#f2d98a");
    b.limb(-5 + p.x, p.hip - 1, 5 + p.x, p.hip - 1, 1.5, 1.5, "#c8283a"); b.box(-5 + p.x, p.hip - 3, 10, 1, "#d8b050"); b.box(1 + p.x, p.hip - 2, 3, 3, "#f2d98a");
  },
  farItem: (b, x, y) => { b.ball(x, y + 4, 2.6, 2.6, "#c9973c", true); b.box(x - 1, y + 3, 2, 2, "#ff3a5e"); b.box(x - 1, y, 3, 1, "#f2d98a"); },
  gun: pistol,
};
export const mirage: HeroArt = hero({
  rig: mirageRig, tall: 36, wide: 10, muzzle: muzzleOf(mirageRig, 16, [12, 4]), ...fire(mirageRig, 2, 0.37, 0.5, 2),
  cast: [{ dy: 2, near: [4, 2], far: [2, 4], aim: -1.4 }, { dy: 3, near: [6, 0], far: [-4, 2], aim: -1.4, flip: true }, tornado, tornado, tornado, tornado, tornado, tornado, tornado, { dy: 3, near: [6, 0], aim: -1.2, flip: true }, { dy: 1, near: [8, 4] }],
  special: { frames: 0, time: 1.75, hit: 1.05 }, travel: dash(0.3, 1.05, 1.2, 1.6, 10),
  shoot(fx, from, to) { bullet(fx, from, to, "#f2c25a", { n: 2, gap: 0.37, tail: 18, flash: 5 }); repeat(fx, 2, 0.37, () => fx.paint(0.5, (g, k) => { for (let i = 0; i < 4; i++) oval(g, from.x + 4 + i * 4, from.y - k * 9 - i, 2 + k * 3, 2 + k * 2, "#cfc7bb", 0.45 * (1 - k)); })); },
  begin(fx, { self }) { let n = 0; fx.paint(1.5, () => { if (n++ % 3) return; const s = self(); fx.burst(s.x, s.ground - 6, sand[n % 4], 3, 60, { g: 60 }); }); },
  strike(fx, self, foes) { fx.shake(0.25); for (const f of foes) { fx.toss(f.id, 0, 30, 0.55); slash(fx, f.x, f.y, 20, "#e8c67a", { up: true, n: 2, life: 0.3 }); } fx.burst(self.x, self.ground - 14, "#e8c67a", 26, 110, { g: 80 }); },
});

// ---------- Paradox ----------

/** Carabina de bronze: caixa larga, coronha vazada e cano grosso. */
const carbine = sculpt([[-9, -1, -2, -1, 0.6, "#7a5a2a"], [-9, -1, -9, 4, 0.8, "#8f6c34"], [-9, 4, -2, 1, 0.6, "#7a5a2a"], [4, 2, 3, 6, 1.3, "#6b4a26"], [-2, -1, 8, -1, 2.5, "#8f6c34"], [8, -1, 18, -1, 2, "#a27c40"], [-1, -3, 17, -3, 0.5, "#d8b874"], [10, -1, 15, -1, 0.5, "#5a3a1c"], [1, -1, 4, -1, 0.8, "#7fdcff"], [19, -2, 19, 0, 0.8, "#4a3424"]]);
const paradoxRig: Rig = {
  hip: 17, sh: 26, w: 6.4, hw: 4.4, leg: 2.3, arm: 2.6, body: "#f0ece4", sleeve: "#c48a4e", hand: "#1d1922", pants: "#8b8792", shin: "#1d1922", shoe: "#15121a",
  head: { x: -1, rows: ["...kkkkkk...", "..kkKkkkkkk.", ".kkKkkkkkkkk", ".kkkkkpppkkk", ".kkkkkpppkkk", ".kkkkkkpkkkk", ".kkkkkkpkkkk", ".kkkkkpppkkk", ".kkkkkpppkkk", "..kkkkkkkkk.", "...kkkkkkk..", "...rrddddr.."], colors: { k: "#17131f", K: "#5a5470", p: "#ff5f98", d: "#c48a4e", r: "#a8324e" } },
  near: [9, 5], far: [8, 6], grip: 9, aim: 0.1,
  pack: (b, p) => {
    // ampulheta de latão presa torta nas costas, com areia azul
    const q = turned(-9 + p.x, p.sh + 5, -0.45), y = p.f % 3; b.poly([q(-4, -6), q(4, -6), q(1, 0), q(4, 6), q(-4, 6), q(-1, 0)], "#d8f4ff", true); b.poly([q(-3, -3 + y * 0.6), q(3, -3 + y * 0.6), q(0, 0)], "#3aa8ec"); b.poly([q(0, 2), q(3, 6), q(-3, 6)], "#3aa8ec");
    for (const v of [-7, 7]) { b.limb(...q(-5, v), ...q(5, v), 1.3, 1.3, "#a87c34", true); b.limb(...q(-4, v - 0.8), ...q(3, v - 0.8), 0.4, 0.4, "!#f0d28a"); }
  },
  back: (b, p) => {
    coat(b, p, { c: "#c48a4e", w: 6, len: 13, lining: "#7c2440" });
  },
  low: (b, p) => coat(b, p, { c: "#c48a4e", w: 6, len: 13, open: 1 })(),
  chest: (b, p) => { b.poly([[-7 + p.x, p.sh], [-2 + p.x, p.sh], [0 + p.x, p.hip], [-6 + p.x, p.hip]], "#c48a4e"); b.poly([[4 + p.x, p.sh], [7 + p.x, p.sh + 1], [6 + p.x, p.hip], [4 + p.x, p.hip]], "#c48a4e"); b.poly([[-1 + p.x, p.sh], [5 + p.x, p.sh], [2 + p.x, p.sh + 6]], "#8c2a48"); b.box(-4 + p.x, p.sh + 3, 2, 2, "#4aa8ff"); belt(b, p, 5, "#3a2a30", "#d9b264"); },
  gun: carbine,
};
const clock = (g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, a: number) => { oval(g, x, y, r, r, "#7fdcff", a, 1); oval(g, x, y, r - 3, r - 3, "#3a8fd0", a * 0.6, 1); for (let i = 0; i < 12; i++) dot(g, x + Math.cos(i * 0.524) * (r - 2) - 0.5, y + Math.sin(i * 0.524) * (r - 2) - 0.5, 1, 1, "#ffffff", a); line(g, x, y, x + Math.cos(t) * r * 0.75, y + Math.sin(t) * r * 0.75, 1, "#ffffff", a); line(g, x, y, x + Math.cos(t / 6) * r * 0.45, y + Math.sin(t / 6) * r * 0.45, 1, "#ff8fc4", a); };
export const paradox: HeroArt = hero({
  rig: paradoxRig, tall: 37, wide: 10, muzzle: muzzleOf(paradoxRig, 19, [11, 3]), ...fire(paradoxRig, 5, 0.0735, 0.12, 1),
  cast: [{ dy: 3, spread: 3 }, { dy: 5, spread: 4, near: [8, 3], aim: 0 }, { dy: 5, spread: 4, near: [8, 3], aim: 0 }, { dy: 5, spread: 4, near: [7, 3], aim: 0 }, { dy: 5, spread: 4, near: [7, 3], aim: 0 }, { dy: 5, spread: 4, near: [7, 3], aim: 0 }, { dy: 4, spread: 4, near: [2, 1], aim: -0.5, lean: -5, flare: 3 }, { dy: 4, spread: 4, near: [4, 2], aim: -0.3, lean: -4, flare: 2 }, { dy: 2, spread: 2, near: [7, 4] }, {}],
  special: { frames: 0, time: 1.75, hit: 1.08 },
  // rajada de cinco, como no jogo
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd98a", { n: 5, gap: 0.0735, spread: 1.5, tail: 16 }); casings(fx, from, 5, 0.0735); },
  begin(fx, { self, target }) { charge(fx, self, 1.08, "#6cd4ff", { r: 16, dx: 26, dy: 0 }); fx.paint(1.08, (g, k) => { const t = target(); if (t) clock(g, t.x, t.y, 24 - 6 * k, -k * 14, Math.min(1, k * 4)); }); },
  strike(fx, self, _foes, main) {
    if (!main) return; const x = self.x + 26, y = self.y + 1, to = ahead(x, main); fx.shake(0.3);
    fx.paint(0.34, (g, k) => { line(g, x, y, to.x, to.y, Math.max(1, Math.round(6 * (1 - k))), "#3aa8ec", 1 - k); line(g, x, y, to.x, to.y, Math.max(1, Math.round(3 * (1 - k))), "#ffffff", 1 - k); fx.glow(g, to.x, to.y, 40, "#6cd4ff", 1 - k); });
    fx.paint(0.5, (g, k) => { clock(g, main.x, main.y, 18 + k * 20, k * 30, 1 - k); }); fx.burst(main.x, main.y, "#8fe4ff", 24, 100);
  },
});

// ---------- Shiv ----------

/** Escopeta curta de dois canos, um em cima do outro, com a mira acesa e a alavanca. */
const shivGun = sculpt([[-7, 3, -1, 0, 1.7, "#8a3a26"], [1, 2.4, 4, 3.6, 0.5, "#8b8f9c"], [-1, -1, 6, -1, 2.3, "#9aa2b2"], [6, -2.2, 15, -2.2, 1, "#dfe6ee"], [6, 0.4, 15, 0.4, 1, "#8b93a4"], [0, -3, 5, -3, 0.5, "#eef4fa"], [14, -4.4, 14, -4.4, 0.7, "#6ff0ff"]]);
const knife = blade({ len: 9, c: "#e4eaf2", hilt: "#5a321c", r: 0.7 });
const shivRig: Rig = {
  hip: 16, sh: 26, w: 6.8, hw: 4.4, leg: 2.6, arm: 2.7, body: "#ece4d4", sleeve: "#7a4a2a", hand: "#c9785c", pants: "#b3283a", shoe: "#c9ae86",
  head: { rows: ["......hhhhhh..", "...hhhHHhhhhh.", "..hhHHhhhhhhhh", ".hhHhhhhhhhhhh", "hhhhhhhhhhhhh.", "hhhhhhssss....", "hhhhsssssS....", ".hhskksskk....", ".hhsswkswk....", ".hhssssssS....", "..hhdssss.....", "..hhsmmms.....", "....dsss......"], bare: ["..............", "...hhhhhh.....", "..hhHHhhhh....", ".hhHhhhhhh....", "hhhhhhhhhh....", "hhhhhhssss....", "hhhhsssssS....", ".hhskksskk....", ".hhsswkswk....", ".hhssssssS....", "..hhdssss.....", "..hhsmmms.....", "....dsss......"], colors: { h: "#1c1822", H: "#5a5068", s: "#c9785c", S: "#e69a78", d: "#8c4638", k: "#2a1210", w: "#fff6e0", m: "#6a2420" } },
  near: [9, 6], far: [4, 11], aim: 0.12,
  chest: (b, p) => { b.poly([[-7 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip], [-6 + p.x, p.hip]], "#7a4a2a"); b.box(-3 + p.x, p.sh, 1, 9, "#e8d4a8"); b.box(2 + p.x, p.sh + 1, 3, 4, "#c9785c"); b.limb(1 + p.x, p.sh + 5, 6 + p.x, p.sh + 8, 1, 1, "!#4a2a18"); for (let i = 0; i < 3; i++) b.box(1 + i * 2 + p.x, p.sh + 4 + i, 1, 3, "#dfe6ee"); belt(b, p, 5, "#3a2018", "#c9cdd8"); },
  // o braço de trás é a prótese de madeira e metal
  farItem: (b, x, y) => { b.box(x - 2, y - 3, 4, 2, "#a8b0bf"); b.box(x - 2, y - 5, 4, 1, "#c98a4e"); b.box(x, y, 3, 1, "#dfe6ee"); b.box(x, y + 2, 3, 1, "#a8b0bf"); },
  gun: (b, x, y, a, p) => (p.tag === "k" ? knife(b, x, y, a) : shivGun(b, x, y, a)),
};
const rage = (c: string) => mix(c, "#ff2a2a", 0.32);
export const shiv: HeroArt = hero({
  rig: shivRig, tall: 38, wide: 10, muzzle: muzzleOf(shivRig, 15, [11, 4]), ...fire(shivRig, 1, 0.42, 0.5, 3), close: swing({ tag: "k" }),
  cast: [{ dy: 3, near: [2, 6], tag: "k", aim: 0.4 }, { dy: 4, near: [-2, 5], tag: "k", aim: 0.6, tint: rage, lean: -2 }, { dy: 4, near: [-4, 4], tag: "k", aim: 0.4, tint: rage, lean: -3 }, { dy: 3, lean: 7, phase: 0.2, near: [-4, 5], tag: "k", aim: 2.8, tint: rage }, { dy: 3, lean: 7, phase: 0.55, near: [-4, 5], tag: "k", aim: 2.8, tint: rage }, { dy: 2, lean: 6, near: [13, -2], tag: "k", aim: 0, tint: rage, spread: 6 }, { dy: 3, lean: 5, near: [11, 6], tag: "k", aim: 0.7, tint: rage, spread: 6 }, { lean: 4, near: [8, 6], tag: "k", flip: true, tint: rage, spread: 4 }, { near: [8, 6], flip: true, phase: 0.3 }, { near: [8, 6], flip: true, phase: 0.8 }],
  special: { frames: 0, time: 1.65, hit: 0.86 }, travel: dash(0.5, 0.88, 1.15, 1.6, 26),
  shoot(fx, from, to) { pellets(fx, from, to, "#ffd0a0", { n: 6, spread: 12 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 18, "#ff6a5a"); fx.burst(to.x, to.y, "#d3202c", 8, 55); },
  begin(fx, { self }) { charge(fx, self, 0.5, "#ff3a30", { r: 26 }); fx.paint(0.95, (g, k) => { if (k < 0.5) return; const s = self(); for (let i = 0; i < 4; i++) line(g, s.x - 14 - i * 9, s.y - 8 + i * 5, s.x - 4 - i * 6, s.y - 8 + i * 5, 1, "#ff6a5a", 0.7 - i * 0.13); }); },
  strike(fx, self, foes, main) { fx.shake(0.3); const all = foes.length ? foes : main ? [main] : []; for (const f of all) { cut(fx, f.x, f.y, 44, 0.35, "#ff3a30"); cut(fx, f.x, f.y, 44, -0.5, "#ff3a30", 0.1); fx.burst(f.x, f.y, "#d3202c", 12, 80); } fx.paint(0.2, (g, k) => line(g, self.x - 60, self.y, self.x + 16, self.y, 2, "#ffb0a0", 1 - k)); },
});

// ---------- Venator ----------

/** Submetralhadora preta: tambor, tubo magenta sob o cano e o terço pendurado. */
const venatorGun = sculpt([[-8, 2, -2, 0, 1.3, "#1f1e28"], [-2, -1, 9, -1, 2, "#33323e"], [9, -1.8, 18, -1.8, 0.9, "#62606f"], [9, 0.9, 15, 0.9, 0.9, "#c83a94"], [4, 4, 4, 4, 3, "#4a4858"], [4, 4, 4, 4, 1, "#9a98aa"], [-1, -3, 8, -3, 0.4, "#6a6878"], [5, -5, 7, -5, 0.6, "#c9a45c"], [-2, 2, -3, 6, 0.5, "#e8c56a"], [-4, 7, -2, 7, 0.4, "#e8c56a"]]);
function crossbow(b: Brush, x: number, y: number, a: number, loaded: boolean) {
  const p = turned(x, y, a), l = (u: number, v: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u, v), ...p(u1, v1), r, r, `!${c}`);
  l(-7, 2, 14, -1, 2.3, "#140d18"); l(-7, 2, 14, -1, 1.2, "#8a5530"); l(12, -10, 15, -1, 1.7, "#140d18"); l(15, -1, 12, 8, 1.7, "#140d18"); l(12, -10, 15, -1, 0.8, "#d8b050"); l(15, -1, 12, 8, 0.8, "#d8b050"); l(12, -10, 4, -1, 0.4, "#efe6d0"); l(12, 8, 4, -1, 0.4, "#efe6d0");
  if (loaded) { l(4, -2, 20, -2, 0.6, "#fff0b0"); l(19, -2, 21, -2, 1, "#ffe07a"); }
}
const venatorRig: Rig = {
  hip: 16, sh: 27, w: 7, hw: 5, leg: 2.6, arm: 2.8, body: "#24222b", sleeve: "#2a2832", fore: "#d59a7c", hand: "#3a3842", pants: "#211f28", shoe: "#1a1820",
  head: { rows: ["...hGGhh..", "..hhGGGhh.", ".hhGGGhhh.", ".hhGhhssh.", ".hhhsssss.", ".ghskkskk.", ".ghsswkswk", ".hgssssSs.", "..hhhhhhh.", "..hhgmmgh.", "...hgggh.."], colors: { h: "#2c2428", G: "#b8b4bc", g: "#8b8590", s: "#d59a7c", S: "#f0bc9c", k: "#33201c", w: "#fff6e0", m: "#8c4a40" } },
  near: [9, 5], far: [8, 6], grip: 9, aim: 0.1,
  pack: (b, p) => { if (p.tag !== "bow") { b.limb(-12 + p.x, p.sh - 4, -5 + p.x, p.hip, 1.4, 1.2, "#8a5530", true); b.limb(-15 + p.x, p.sh + 3, -6 + p.x, p.sh - 5, 0.9, 0.9, "#d8b050", true); } },
  low: (b, p) => { skirt(b, p, { c: "#24222b", top: 5.4, w: 8, len: 12, hem: "#a0287a" }); b.poly([[1 + p.x, p.hip], [5 + p.x, p.hip], [6 + p.sway, p.hip + 11], [2 + p.sway, p.hip + 11]], "#741c5a"); },
  chest: (b, p) => { b.box(0 + p.x, p.sh, 6, 2, "#f6f2ea"); for (const x of [-4, 4]) { b.box(x + p.x, p.sh + 1, 2, 13, "#a0287a"); b.box(x + p.x, p.sh + 14, 2, 1, "#f0c86a"); } b.box(-1 + p.x, p.sh + 4, 1, 5, "#e8c56a"); b.box(-2 + p.x, p.sh + 5, 3, 1, "#e8c56a"); belt(b, p, 5, "#4a4652", "#e8c56a"); b.ball(-6 + p.x + p.sway, p.hip + 5, 1.6, 1.8, "#d8b050"); },
  gun: (b, x, y, a, p) => (p.tag.startsWith("bow") ? crossbow(b, x, y, a, true) : venatorGun(b, x, y, a)),
};
const kneel = (o: Pose): Pose => ({ dy: 5, spread: 5, tag: "bow", near: [8, 3], aim: 0, ...o });
export const venator: HeroArt = hero({
  rig: venatorRig, tall: 38, wide: 11, muzzle: muzzleOf(venatorRig, 18, [11, 3]), ...fire(venatorRig, 6, 0.126, 0.08, 1),
  cast: [{ dy: 1, near: [2, -2], aim: -0.8, tag: "bow" }, { dy: 3, near: [6, 1], aim: -0.3, tag: "bow", spread: 3 }, kneel({}), kneel({}), kneel({}), kneel({ near: [6, 3], lean: -1 }), kneel({ near: [4, 2], aim: -0.2, lean: -3 }), kneel({}), kneel({ near: [4, 2], aim: -0.2, lean: -3 }), kneel({}), { dy: 2, spread: 2, tag: "bow" }],
  special: { frames: 0, time: 1.75, hit: 1 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd27a", { n: 6, gap: 0.126, spread: 2, tail: 20 }); casings(fx, from, 6, 0.126, 18); },
  begin(fx, { self }) { charge(fx, self, 1, "#ffd86a", { r: 18, dx: 20, dy: 4 }); },
  strike(fx, self, _foes, main) {
    if (!main) return; const x = self.x + 20, y = self.y + 5, to = ahead(x, main);
    for (let i = 0; i < 3; i++) { const last = i === 2, c = last ? "#fff0a0" : "#ffc85a"; later(fx, i * 0.17, 0.12, (g, k) => { const px = x + (to.x - x) * k, py = y + (to.y - y) * k; line(g, px - 16, py, px, py, last ? 3 : 2, c); fx.glow(g, px, py, last ? 26 : 14, "#ffd86a", 0.8); }); when(fx, i * 0.17 + 0.12, () => { fx.burst(to.x, to.y, c, last ? 26 : 9, last ? 100 : 60); if (last) fx.shake(0.3); }); }
    later(fx, 0.46, 0.45, (g, k) => { const h = 34 * Math.min(1, k * 4), a = 1 - k; fx.glow(g, to.x, to.y - 6, 50, "#ffe58a", a); line(g, to.x, to.y - h, to.x, to.y + 14, 3, "#fff6cf", a); line(g, to.x - h * 0.45, to.y - h * 0.5, to.x + h * 0.45, to.y - h * 0.5, 3, "#fff6cf", a); });
  },
});

// ---------- Pocket ----------

/** Escopeta escura de vários canos, coronha de madeira alaranjada e alavanca. */
const pocketGun = sculpt([[-8, 3, -2, 0, 1.8, "#b0622a"], [1, 2.6, 4, 4, 0.5, "#8a8794"], [-2, -1, 6, -1, 2.3, "#45404c"], [6, -2.8, 17, -2.8, 1, "#7a7684"], [6, -0.8, 17, -0.8, 1, "#56525e"], [6, 1.2, 16, 1.2, 1, "#3f3b48"], [8, 1.6, 12, 1.6, 1.1, "#b0622a"], [-1, -3, 5, -3, 0.4, "#8a8794"]]);
function satchel(b: Brush, x: number, y: number, open: number) {
  b.box(x - 10, y - 13, 20, 14, "#1a100c"); b.box(x - 9, y - 12, 18, 12, "#8a5530"); b.box(x - 9, y - 12, 18, 1, "#c48a52"); b.box(x - 9, y - 7, 18, 1, "#5a321c"); b.box(x - 6, y - 12, 2, 12, "#5a321c"); b.box(x + 4, y - 12, 2, 12, "#5a321c"); b.box(x - 1, y - 8, 3, 3, "#e0b04a"); b.box(x - 3, y - 15, 6, 2, "#5a321c");
  if (open) { b.box(x - 8, y - 14 - open, 16, open + 2, "#12201c"); b.box(x - 5, y - 13 - open, 3, 3, "#eaffd0"); b.box(x + 2, y - 13 - open, 3, 3, "#eaffd0"); b.box(x - 4, y - 12 - open, 1, 2, "#12201c"); b.box(x + 3, y - 12 - open, 1, 2, "#12201c"); b.box(x - 10, y - 17 - open, 20, 4, "#8a5530"); }
}
const pocketRig: Rig = {
  hip: 16, sh: 26, w: 6.6, hw: 4.6, leg: 2.4, arm: 2.7, body: "#4a6650", sleeve: "#4a6650", hand: "#e8bc98", pants: "#5a4030", shoe: "#3d2a20",
  head: { y: -1, rows: ["..hh.hhh..", ".hhhhhhhhh", "hhhhHhhhhh", "hhHhhhhhh.", "hhhhsshss.", ".hhsssssS.", ".hskksskk.", ".hsswkswk.", "..sssssSs.", "..dssssss.", "...dsmms.."], colors: { h: "#33241f", H: "#5e4438", s: "#e8bc98", S: "#ffd9b8", d: "#b07a5c", k: "#3a2018", w: "#fff6e0", m: "#a05a4c" } },
  near: [8, 6], far: [8, 6], grip: 8, aim: 0.14,
  pack: (b, p) => { if (p.tag !== "in") { b.box(-17 + p.x, p.sh + 1, 11, 14, "#1a100c"); b.box(-16 + p.x, p.sh + 2, 9, 12, "#8a5530"); b.box(-16 + p.x, p.sh + 2, 9, 1, "#c48a52"); b.box(-16 + p.x, p.sh + 7, 9, 1, "#5a321c"); b.box(-13 + p.x, p.sh + 6, 3, 3, "#e0b04a"); if (p.f % 4 === 2) { b.box(-15 + p.x, p.sh, 2, 2, "#c9ffd0"); b.box(-11 + p.x, p.sh, 2, 2, "#c9ffd0"); } } },
  back: (b, p) => { coat(b, p, { c: "#4a6650", w: 7, len: 13, lining: "#c9a83c" }); },
  low: (b, p) => { coat(b, p, { c: "#4a6650", w: 7, len: 13, open: 1 })(); for (let i = 0; i < 4; i++) b.box(-9 + i * 2 + p.sway, p.hip + 11, 2, 2 + (i % 2), "#c9a83c"); },
  chest: (b, p) => { b.box(2 + p.x, p.sh + 1, 3, 9, "#e9dfc6"); b.box(3 + p.x, p.sh + 2, 1, 7, "#8c3a30"); },
  neck: (b, p) => { b.limb(-5 + p.x, p.sh, 6 + p.x, p.sh + 1, 1.9, 1.7, "#e87a2a", true); b.limb(-5 + p.x, p.sh + 1, -10 + p.x - Math.abs(p.sway) - p.flare, p.sh + 7, 1.6, 1.4, "#e87a2a"); b.box(-12 + p.x - Math.abs(p.sway) - p.flare, p.sh + 8, 4, 1, "#ffc08a"); },
  gun: pocketGun,
};
export const pocket: HeroArt = hero({
  rig: pocketRig, tall: 37, wide: 10, muzzle: muzzleOf(pocketRig, 17, [10, 4]), ...fire(pocketRig, 1, 0.42, 0.5, 3),
  // corre até o inimigo com a mala na mão, só lá entra nela, e ela estoura ali mesmo
  cast: [{ dy: 3, lean: 2 }, { lean: 4, phase: 0.15, flare: 4 }, { lean: 5, phase: 0.6, flare: 5 }, (b) => { satchel(b, 0, 0, 6); figure2(b, { dy: -6 }); }, (b) => { satchel(b, 0, 0, 6); figure2(b, { dy: 6 }); }, (b) => satchel(b, 0, 0, 0), (b) => satchel(b, 0, 0, 2), (b) => satchel(b, 0, 0, 1), (b) => satchel(b, 0, 0, 7), (b) => satchel(b, 0, 0, 7), { dy: 2, flare: 3, tag: "in", spread: 3 }, { flip: true, phase: 0.3 }, { flip: true, phase: 0.8 }],
  special: { frames: 0, time: 1.8, hit: 1.1 }, travel: dash(0.1, 0.42, 1.5, 1.8, -20),
  shoot(fx, from, to) { pellets(fx, from, to, "#ffe0a0", { n: 7, spread: 13 }); },
  strike(fx, self, foes, main) {
    const all = foes.length ? foes : main ? [main] : []; fx.shake(0.3);
    fx.paint(0.5, (g, k) => { fx.glow(g, self.x, self.ground - 14, 60, "#4dffb0", 0.9 * (1 - k)); ovalRing(g, self.x, self.ground - 14, k); });
    all.forEach((f, i) => orb(fx, { ...self, y: self.ground - 18 }, f, { c: "#4de8a8", core: "#eafff0", r: 4, time: 0.16, arc: 12, wait: i * 0.05, boom: 12 }));
  },
});
const ovalRing = (g: CanvasRenderingContext2D, x: number, y: number, k: number) => { for (let i = 0; i < 3; i++) oval(g, x, y, 10 + k * (30 + i * 12), 8 + k * (18 + i * 6), i % 2 ? "#eafff0" : "#4de8a8", 1 - k, 1); };
/** Pocket pulando para dentro da mala: só o tronco e a cabeça aparecem. */
function figure2(b: Brush, o: Pose) { b.map(-4, -36 + (o.dy ?? 0), pocketRig.head.rows, pocketRig.head.colors); b.limb(-5, -24, 6, -24, 1.9, 1.7, "#e87a2a", true); b.limb(-6, -24, -9, -36, 2.4, 2, "#4a6650", true); b.limb(7, -24, 10, -36, 2.4, 2, "#4a6650", true); }

// ---------- Billy ----------

/** Submetralhadora vermelha pichada, boca preta aberta em espinhos e pente listrado. */
const smg = sculpt([[4, 2, 3.5, 5, 1.4, "#17151c"], [3.5, 5, 5, 8, 1.3, "#ffd23a"], [4, 6.6, 5, 6.6, 0.5, "#17151c"], [-3, 1, -1, 0, 1.4, "#2a2830"], [-2, -1, 8, -1, 2.2, "#c8283a"], [0, -1, 2, -2, 0.5, "#fff0e0"], [4, -2, 6, 0, 0.5, "#fff0e0"], [9, -1, 10, -1, 1.7, "#ffd23a"], [11, -1, 15, -1, 1.5, "#3a3844"], [16, -3.6, 16, 1.6, 0.9, "#4a4856"], [1, -5, 1, -4, 0.4, "#e4eaf2"], [5, -5, 5, -4, 0.4, "#e4eaf2"]]);
function bat(b: Brush, x: number, y: number, a: number) {
  const p = turned(x, y, a); b.limb(...p(-3, 0), ...p(20, 0), 1.7, 3.2, "!#140d18"); b.limb(...p(-3, 0), ...p(19, 0), 0.8, 2.2, "#8f452c"); b.limb(...p(-3, 0), ...p(2, 0), 0.9, 1, "!#d8cfc0"); for (const [u, v] of [[11, -3], [15, -4], [19, -4], [11, 3], [15, 4], [19, 4], [23, 0]]) b.limb(...p(u, v), ...p(u, v), 0.7, 0.7, "!#e4eaf2");
}
const billyRig: Rig = {
  hip: 17, sh: 28, w: 7.4, hw: 4.8, leg: 2.4, arm: 2.8, body: "#f0b828", sleeve: "#2b2a38", fore: "#f0c8a8", hand: "#f0c8a8", pants: "#4a4552", shin: "#4a4552", shoe: "#8a4e2a", shoeW: 6,
  head: { x: 1, y: 1, rows: ["....hhhhh...", "..hhhhhhhh..", ".hhhhkkkkk..", "hhhkkkkkkkk.", "hhkyekkyekkk", "hhkyekkyebbb", ".hkkkkkkbbbbn", ".hhkkkkbbbbn", ".hwwkkkbbbb.", "..wwwwwwmm..", "..wwwwwww...", "...www.w...."], colors: { h: "#17141c", k: "#4a3832", b: "#7e6256", y: "#ffd23a", e: "#1a1010", n: "#1a1010", w: "#efe9de", m: "#8c3a34" } },
  // dois chifres compridos de bode, com anéis, que sobem e viram para trás
  cap: (b, p) => { for (const far of [true, false]) { const x = p.x + (far ? 6 : -1), y = p.sh - 11, pts: [number, number, number][] = [[0, 0, 1.3], [1, -4, 1.2], [0, -8, 1.1], [-4, -11, 0.8], [-9, -10, 0.4]]; for (let i = 0; i < 4; i++) b.limb(x + pts[i][0], y + pts[i][1], x + pts[i + 1][0], y + pts[i + 1][1], pts[i][2], pts[i + 1][2], far ? "#7c6a50" : "#d9c9a4", true); if (!far) for (const [u, v, w] of [[0, -2, 2], [0, -5, 2], [-1, -8, 1]]) b.box(x + u, y + v, w, 1, "#8a7450"); } },
  near: [8, 8], far: [4, 11], aim: -1.1,
  // jaqueta jeans preta de gola em pé: corpo de gente, só a cabeça é de bode
  back: (b, p) => { b.poly([[-8 + p.x, p.sh + 3], [-10 + p.x, p.sh - 6], [-6 + p.x, p.sh - 4], [-3 + p.x, p.sh + 1]], "#5a5866"); b.poly([[-8 + p.x, p.sh + 2], [3 + p.x, p.sh - 1], [2 + p.x, p.hip + 1], [-7 + p.x, p.hip + 1]], "#1d1b26"); },
  chest: (b, p) => { b.poly([[-9 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-1 + p.x, p.hip - 1], [-6 + p.x, p.hip]], "#2b2a38"); b.poly([[5 + p.x, p.sh - 1], [8 + p.x, p.sh + 1], [6 + p.x, p.hip - 1], [4 + p.x, p.hip - 1]], "#2b2a38"); b.poly([[-3 + p.x, p.sh - 3], [1 + p.x, p.sh + 1], [-1 + p.x, p.sh + 6], [-4 + p.x, p.sh + 1]], "#6a6878"); for (let i = 0; i < 3; i++) b.box(-9 + i * 2 + p.x, p.sh - 1, 1, 2, "#dfe6ee"); b.box(-5 + p.x, p.sh + 6, 2, 2, "#ff3aa8"); b.box(1 + p.x, p.sh + 6, 3, 1, "#a87a14"); belt(b, p, 5, "#15131a", "#c9cdd8"); },
  // listras da calça, barra dobrada e a alça laranja solta no quadril
  low: (b, p) => { for (const d of [-3.4, 2.2]) b.box(d + p.x * 0.4, p.hip + 2, 1, 7, "#2a2632"); b.limb(-5 + p.x, p.hip + 1, -8 + p.x + p.sway, p.hip + 5, 0.6, 0.6, "!#ff8a2a"); b.limb(-8 + p.x + p.sway, p.hip + 5, -4 + p.x, p.hip + 8, 0.6, 0.6, "!#ff8a2a"); },
  // pulseira de tachas no braço nu
  front: (b, p) => { b.ball(p.near[0] - 2.4, p.near[1] + 0.4, 1.9, 2.3, "!#17141c"); b.box(p.near[0] - 3, p.near[1] - 2, 1, 1, "#e4eaf2"); b.box(p.near[0] - 3, p.near[1] + 1, 1, 1, "#e4eaf2"); },
  gun: (b, x, y, a, p) => (p.tag === "g" ? smg(b, x, y, a) : p.tag === "c" ? undefined : bat(b, x, y, a)),
};
const chain = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, a: number) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3)); for (let i = 0; i <= n; i++) dot(g, x0 + ((x1 - x0) * i) / n - 1, y0 + ((y1 - y0) * i) / n + Math.sin((i / n) * Math.PI) * 4 - 1, i % 2 ? 4 : 3, i % 2 ? 1 : 3, i % 2 ? "#aab2c2" : "#eef2f8", a); };
export const billy: HeroArt = hero({
  rig: billyRig, tall: 45, wide: 11, muzzle: muzzleOf(billyRig, 17, [10, 6]),
  idle: [{ near: [7, 9], aim: 0.6 }, { near: [7, 9], aim: 0.65, head: [0, 1] }, { near: [7, 9], aim: 0.6, dy: 1 }, { near: [7, 9], aim: 0.65, head: [1, 1], dy: 1 }], run: () => ({ near: [7, 9], aim: 0.6 }),
  ...fire(billyRig, 8, 0.0945, 0.12, 1, { tag: "g" }), close: swing(),
  cast: [{ dy: 2, near: [-3, 3], far: [2, 4], tag: "c", lean: -2 }, { near: [-5, -6], far: [0, -4], tag: "c", lean: -3 }, { near: [-5, -9], far: [0, -8], tag: "c", lean: -3 }, { near: [12, 0], far: [11, 1], tag: "c", lean: 4, spread: 4 }, { near: [12, 1], far: [11, 2], tag: "c", lean: 4, spread: 4 }, { near: [10, 3], far: [9, 4], tag: "c", lean: 2, spread: 4 }, { near: [-2, 5], far: [0, 6], tag: "c", lean: -6, dy: 3, spread: 6 }, { near: [-4, 6], far: [-1, 7], tag: "c", lean: -7, dy: 4, spread: 6 }, { near: [-2, 6], far: [0, 7], tag: "c", lean: -4, dy: 2, spread: 4 }, {}],
  special: { frames: 0, time: 1.6, hit: 1 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffcf6b", { n: 8, gap: 0.0945, spread: 5, flash: 5 }); casings(fx, from, 8, 0.0945, 14); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y - 2, 22, "#ffd98a", { w: 4 }); ring(fx, to.x, to.ground, 22, "#ffd98a", 0.3); fx.burst(to.x, to.y, "#ffe2b0", 8, 60); fx.shake(0.1); },
  begin(fx, { self, foes }) { later(fx, 0.45, 0.55, (g, k) => { const s = self(); for (const f of foes()) { const t = Math.min(1, k * 2.4); chain(g, s.x + 12, s.y, s.x + 12 + (f.x - s.x - 12) * t, s.y + (f.y - s.y) * t, 1); } }); },
  strike(fx, self, foes, main) {
    fx.shake(0.35); const all = foes.length ? foes : main ? [main] : [];
    for (const f of all) { fx.toss(f.id, Math.max(-60, self.x + 30 - f.x), 8, 0.6); fx.paint(0.32, (g, k) => chain(g, self.x + 2, self.y, f.x + Math.max(-60, self.x + 30 - f.x) * k, f.y, 1 - k * 0.5)); }
    when(fx, 0.3, () => { fx.burst(self.x + 32, self.y, "#ffd98a", 20, 90); ring(fx, self.x + 32, self.ground, 40, "#d8dee8"); });
  },
});

// ---------- Lady Geist ----------

/** Revólver de aço escuro: tambor de seis tiros, cão armado e cabo de madrepérola. */
const geistGun = sculpt([[-1, 0, -3, 4, 1.7, "#f0e4d0"], [-1, 1, -2, 3, 0.4, "#c8b89c"], [0, -1, 3, -1, 1.7, "#4c505e"], [2, 2, 4, 2, 0.4, "#363944"], [6, -2, 11, -2, 1.2, "#5e6372"], [6, -0.2, 9, -0.2, 0.5, "#363944"], [4, -1, 5, -1, 2.6, "#585c6a"], [3, -2.4, 6, -2.4, 0.4, "#b0b6c4"], [3, -0.8, 6, -0.8, 0.4, "#2a2c36"], [3, 0.8, 6, 0.8, 0.4, "#363944"], [7, -2.9, 11, -2.9, 0.3, "#b0b6c4"], [11, -4, 11, -4, 0.3, "#eef2f8"], [-1, -3, -2, -4, 0.6, "#363944"]]);
const NEON = "#4dff7a";
const geistRig: Rig = {
  hip: 18, sh: 27, w: 6, hw: 4.6, leg: 2.2, arm: 2.2, body: "#0f6a5a", sleeve: "#eec8ae", hand: "#eec8ae", pants: "#2a2230", shoe: "#1a1420",
  head: { x: -1, rows: ["g...hhhhh...", "gg.hhHHhhhh.", ".gghHhhhhhhh", ".ghhhhhhhhhh", ".hhhhhhhssh.", ".hhhhhsssss.", "hhhhhksskkk.", "hhhhsswkswk.", "hhhhsssssS..", ".hhhdsssrr..", ".hh..dsss..."], bare: ["....hhhhh...", "...hhHHhhhh.", "...hHhhhhhhh", "..hhhhhhhhhh", ".hhhhhhhssh.", ".hhhhhsssss.", "hhhhhksskkk.", "hhhhsswkswk.", "hhhhsssssS..", ".hhhdsssrr..", ".hh..dsss..."], colors: { h: "#e4e0ea", H: "#ffffff", g: "#2fae5a", s: "#f0d8cc", S: "#fff0e6", d: "#c0a090", k: "#2a1a24", w: "#8affb0", r: "#c22a48" } },
  near: [10, 5], far: [7, 8], aim: 0.08,
  // cabelo comprido e ondulado, caindo atrás da estola
  back: (b, p) => { const s = p.sway * 0.6; b.limb(-4 + p.x, p.sh - 5, -9 + p.x - s, p.sh + 3, 3, 3.2, "#e4e0ea", true); b.limb(-9 + p.x - s, p.sh + 3, -8 + p.x - s * 2, p.sh + 13, 3, 1.4, "#cfc9d8", true); b.limb(-10 + p.x - s, p.sh + 1, -10 + p.x - s * 2, p.sh + 9, 0.6, 0.5, "!#ffffff"); },
  low: (b, p) => { b.poly([[-5 + p.x, p.hip - 2], [5 + p.x, p.hip - 2], [4 + p.sway, -3 + p.dy * 0.3], [-11 + p.sway - p.flare, -2 + p.dy * 0.3], [-9 + p.x * 0.5, p.hip + 5]], "#0f6a5a"); b.limb(-3 + p.x, p.hip + 3, -7 + p.sway, -4, 0.5, 0.5, "!#1f9c86"); },
  chest: (b, p) => { b.box(1 + p.x, p.sh, 5, 4, "#eec8ae"); b.box(3 + p.x, p.sh + 2, 2, 2, "#2fe08a"); belt(b, p, 5, "#0a5a3a"); },
  // estola de pele: grande, por cima dos ombros
  farItem: (b, x, y, p) => { if (p.tag === "bomb") { b.ball(x + 3, y - 5, 4.6, 4.6, "#1f9a48"); b.ball(x + 3, y - 5, 2.8, 2.8, `!${NEON}`); b.box(x + 1, y - 8, 2, 2, "#f0fff4"); } b.ball(x, y, 2.6, 2.4, NEON); for (let i = -1; i < 2; i++) b.limb(x + 1, y + i, x + 6, y + i * 3 + (p.f % 2), 0.9, 0.5, `!${NEON}`); },
  gun: geistGun, reach: 14,
  cloak: {
    front: (b, p) => { for (let i = 0; i < 7; i++) b.ball(-9 + i * 2.7 + p.x, p.sh + 3 - Math.sin((i / 6) * Math.PI) * 2.4 + (i > 4 ? 1 : 0), 3.3, 3, i % 2 ? "#5e3c2a" : "#734c36"); b.limb(-9 + p.x, p.sh + 4, -13 + p.x - p.sway, p.sh + 11, 2.4, 1.5, "#5e3c2a", true); for (let i = 0; i < 4; i++) b.box(-9 + i * 4 + p.x, p.sh + 1 + (i % 2) * 2, 2, 1, "#9a7050"); },
  },
};
geistRig.back = (b, p) => { if (p.far[0] < 12 + p.x) b.limb(4 + p.x, p.sh + 3, p.far[0], p.far[1], 2.4, 2, NEON); };
export const ladyGeist: HeroArt = hero({
  rig: { ...geistRig, sleeve: "#eec8ae" }, tall: 38, wide: 10, muzzle: muzzleOf(geistRig, 12, [12, 3]), ...fire(geistRig, 2, 0.47, 0.4, 2, { head: [-1, 0] }),
  // junta a essência na mão do espírito, leva para trás e arremessa
  cast: [{ tag: "bomb", far: [10, 2], near: [-2, 9], aim: 1 }, { tag: "bomb", far: [9, 0], near: [-3, 9], aim: 1, head: [1, 0] }, { tag: "bomb", lean: -4, far: [-9, -8], near: [2, 9], aim: 1, spread: 2 }, { lean: 5, far: [15, -4], near: [-4, 9], aim: 1, spread: 5, flare: 3 }, { lean: 5, far: [14, 2], near: [-4, 9], aim: 1, spread: 5, flare: 2 }, { lean: 3, far: [11, 5], near: [-2, 9], aim: 1, spread: 3 }, { lean: 1, near: [4, 8], aim: 0.6 }, { near: [8, 6], aim: 0.2 }, {}, {}],
  special: { frames: 0, time: 1.7, hit: 1 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffe6b0", { n: 2, gap: 0.47, tail: 22, flash: 6 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 18, NEON, { n: 3 }); fx.burst(to.x, to.y, NEON, 9, 55); },
  // bomba de essência: voa em arco, cai no pé do inimigo, pulsa e estoura
  begin(fx, { self, target }) {
    charge(fx, self, 0.42, NEON, { r: 20, dx: 8, dy: -6 }); let from: Spot | undefined, to: Spot | undefined;
    later(fx, 0.52, 0.48, (g, k) => {
      from ??= self(); to ??= target() ?? { ...from, x: from.x + 90 };
      const x0 = from.x + 18, y0 = from.y - 12, x1 = to.x - 6, y1 = to.ground - 5, at = (q: number) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * Math.PI) * 30] as const;
      const q = Math.min(1, k / 0.68), [x, y] = at(q), r = q < 1 ? 5 : 5 + Math.abs(Math.sin(k * 40)) * 2;
      if (q < 1) for (let i = 1; i < 7; i++) { const [u, v] = at(Math.max(0, q - i * 0.035)); oval(g, u, v, 4 - i * 0.5, 4 - i * 0.5, i % 2 ? "#1f9a48" : NEON, 0.7 - i * 0.09); }
      fx.glow(g, x, y, 22 + (q < 1 ? 0 : 14), NEON, 0.8); oval(g, x, y, r + 1, r + 1, "#0c2a18"); oval(g, x, y, r, r, NEON); oval(g, x, y, r * 0.5, r * 0.5, "#d8ffe4"); dot(g, x - 2, y - 3, 2, 2, "#f0fff4");
    });
  },
  strike(fx, self, foes, main) {
    const x = main?.x ?? foes[0]?.x ?? self.x + 90, y = (main ?? foes[0] ?? self).ground - 10;
    fx.shake(0.45); boom(fx, x, y, 24, NEON, "#f0fff4"); ring(fx, x, y + 11, 62, NEON); fx.burst(x, y, "#1f9a48", 18, 120, { g: 120 });
    later(fx, 0.05, 0.6, (g, k) => { for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 8 + k * 26; oval(g, x + Math.cos(a) * r, y - 4 + Math.sin(a) * r * 0.6 - k * 10, 5 * (1 - k) + 1, 5 * (1 - k) + 1, i % 2 ? "#1f9a48" : NEON, 0.7 * (1 - k)); } });
    for (const f of foes) if (f.id !== main?.id) fx.burst(f.x, f.y, NEON, 8, 60);
  },
});

// ---------- Holliday ----------

/** Pistola pesada de uma mão, cinza-escura e quadrada: grossa, mas curta. */
const revolver = sculpt([[-1, 0, -2, 3.6, 1.3, "#33303a"], [0, -1.2, 7, -1.2, 1.4, "#5c5f6e"], [0, -2.2, 7, -2.2, 0.4, "#b4b8c4"], [1, 0.8, 3, 0.8, 0.5, "#2a2832"], [1, -1, 2, -1, 0.4, "#2a2a33"], [7.6, -1.2, 8, -1.2, 1.2, "#33303a"]]);
const keg = (b: Brush, x: number, y: number) => { b.ball(x, y, 4.2, 5.2, "#8a5530", true); b.box(x - 1, y - 4, 1, 9, "#6b3f22"); b.box(x + 2, y - 4, 1, 8, "#6b3f22"); b.box(x - 3, y - 3, 8, 1, "#8f8c9a"); b.box(x - 3, y + 3, 8, 1, "#8f8c9a"); };
const kegAt = (g: CanvasRenderingContext2D, x: number, y: number, k: number) => { oval(g, x, y, 7, 7, "#1a100c"); oval(g, x, y, 6, 6, "#9a5f30"); const a = k * 9; line(g, x - Math.cos(a) * 6, y - Math.sin(a) * 6, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 1, "#4a4650"); dot(g, x - 1, y - 1, 3, 3, "#c8323a"); dot(g, x + Math.sin(a) * 7, y - Math.cos(a) * 8, 2, 2, "#ffe27a"); };
const hollidayRig: Rig = {
  hip: 17, sh: 26, w: 6, hw: 4.6, leg: 2.4, arm: 2.4, body: "#2f6a72", sleeve: "#8f3038", hand: "#eec09c", pants: "#d8c29a", shin: "#7a4a2a", shoe: "#5f3820",
  head: { x: -2, y: -1, rows: [".....CCcCCc....", "....cCccccccc..", "....ccccccccc..", "....ooooooooo..", "cc..ooooooooo.c", ".cccccccccccccc", "..CCCCCCCCCCCC.", "....hhhsssss...", "...hhhkksskk...", "...hhhsswkswk..", "...hhhssssssS..", "....hhdssssr...", "......dsss....."], bare: ["...............", "...............", "...............", "....hhhhhhh....", "...hhhhhhhhh...", "...hhhhhhhhh...", "...hhhhhhhss...", "....hhhsssss...", "...hhhkksskk...", "...hhhsswkswk..", "...hhhssssssS..", "....hhdssssr...", "......dsss....."], colors: { c: "#5e5c50", C: "#8a8672", o: "#f0862a", h: "#4a2e20", s: "#eec09c", S: "#ffdcc0", d: "#b88468", k: "#3a2018", w: "#fff6e0", r: "#c25a4c" } },
  near: [9, 6], far: [4, 10], aim: 0.1,
  pack: (b, p) => { if (p.tag !== "k") keg(b, -9 + p.x, p.sh + 9); },
  chest: (b, p) => { b.poly([[-7 + p.x, p.sh], [-1 + p.x, p.sh - 1], [-1 + p.x, p.hip], [-5 + p.x, p.hip]], "#8f3038"); b.poly([[4 + p.x, p.sh - 1], [6 + p.x, p.sh], [5 + p.x, p.hip], [4 + p.x, p.hip]], "#8f3038"); b.box(-3 + p.x, p.sh + 4, 3, 3, "#ffd86a"); belt(b, p, 5, "#5f3820", "#ffd86a"); },
  neck: (b, p) => { b.limb(-4 + p.x, p.sh, 5 + p.x, p.sh + 1, 1.4, 1.4, "#e87a2a", true); b.limb(-4 + p.x, p.sh + 1, -13 + p.x - p.flare, p.sh + 1 + p.sway * 2, 1.4, 0.9, "#e87a2a"); for (let i = 0; i < 3; i++) b.box(-6 - i * 3 + p.x, p.sh + p.sway, 1, 2, "#8c3a1a"); },
  gun: revolver,
};
export const holliday: HeroArt = hero({
  rig: hollidayRig, tall: 37, wide: 10, muzzle: muzzleOf(hollidayRig, 8, [11, 4]), ...fire(hollidayRig, 2, 0.47, 0.7, 2),
  cast: [{ dy: 2, far: [-6, 4], lean: -1 }, { far: [-3, -5], lean: -3, tag: "k" }, { far: [2, -9], lean: -3, tag: "k" }, { far: [11, -4], lean: 4, tag: "k", spread: 4 }, { far: [8, 3], lean: 2, tag: "k", near: [2, 8], aim: 0.8, spread: 3 }, { tag: "k", near: [9, 4], aim: 0, spread: 3 }, { tag: "k", near: [6, 1], aim: -0.7, lean: -3, spread: 3 }, { tag: "k", near: [7, 2], aim: -0.6, lean: -2, spread: 2 }, { tag: "k", near: [5, -2], aim: -1.2 }, { near: [8, 5] }],
  special: { frames: 0, time: 1.7, hit: 1.05 },
  shoot(fx, from, to) { bullet(fx, from, to, "#ffd98a", { n: 2, gap: 0.47, tail: 34, w: 2, time: 0.08, flash: 7 }); repeat(fx, 2, 0.47, () => later(fx, 0.12, 0.45, (g, k) => { for (let i = 0; i < 3; i++) dot(g, from.x - 3 + Math.sin(k * 6 + i) * 2, from.y - 4 - k * 14 - i * 3, 2, 2, "#d8d2c8", 0.6 * (1 - k)); })); },
  begin(fx, { self, target }) { let end: { x: number; y: number } | null = null; later(fx, 0.45, 0.62, (g, k) => { const s = self(), t = target() ?? end; if (!t) return; end = t; const q = Math.min(1, k * 1.25); kegAt(g, s.x + 10 + (t.x - s.x - 10) * q, s.y - 12 + (t.y - s.y + 12) * q - Math.sin(q * Math.PI) * 40, k); }); },
  strike(fx, self, foes, main) { if (!main) return; bullet(fx, { ...self, x: self.x + 18, y: self.y - 6 }, main, "#fff0b0", { tail: 30 }); when(fx, 0.08, () => { fx.shake(0.5); boom(fx, main.x, main.y, 30, "#ff8a2a", "#fff0b0"); ring(fx, main.x, main.ground, 60, "#ffcf6b"); fx.burst(main.x, main.y, "#6b4024", 18, 120, { g: 200 }); for (const f of foes) fx.toss(f.id, 4, 12, 0.35); }); },
});


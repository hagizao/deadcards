import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, boom, bullet, casings, charge, dot, fire, fist, flash, hero, later, line, muzzleOf, orb, oval, pellets, repeat, ring, sculpt, skirt, slam, slash, stamp, swing, volley, when, zap, type HeroArt, type Pose, type Rig } from "./kit";

// ---------- Victor ----------

const VOLT = "#ffe84a";
/** Pistola cinza e quadrada com uma serra marrom correndo por cima. */
const rivet = sculpt([[-1, 1, -3, 5, 1.5, "#2a2832"], [-2, -1, 8, -1, 2.7, "#9aa0a8"], [-1, -3, 7, -3, 0.5, "#dfe4ea"], [0, 2, 9, 2, 0.7, "#2a2832"], [8, -1, 15, -1, 1.7, "#767c86"], ...[0, 3, 6, 9, 12].map((u) => [u, -5, u + 1, -4.4, 0.7, "#9a5a30"] as const), [15, -1, 16, -1, 2.1, "#3a3844"]]);
const victorRig: Rig = {
  hip: 18, sh: 29, w: 9.4, hw: 5, leg: 2.9, arm: 3.5, body: "#d4d0c0", sleeve: "#d4d0c0", fore: "#4a7ac8", hand: "#4a7ac8", pants: "#211f29", shoe: "#17151d", shoeW: 6,
  head: { rows: ["...hhhhh...", "..hhHhhhh..", ".hhHhhhhhh.", ".hhhhhhssh.", ".hhhhsssss.", ".hhhkkskks.", ".hhhkwskws.", ".hhhssssss.", ".hhhsssss..", ".hhhssmms..", ".hhh.sss..."], colors: { h: "#17141c", H: "#454054", s: "#dcd8c8", k: "#3a3040", w: "#ffffff", m: "#7a5a5a" } },
  near: [9, 8], far: [5, 13], aim: 0.05,
  back: (b, p) => b.poly([[-6 + p.x, p.sh - 5], [0 + p.x, p.sh - 5], [-3 + p.x, p.sh + 7], [-9 + p.x - p.sway, p.sh + 8]], "#17141c"),
  chest: (b, p) => { const lit = p.tag === "aura" || p.f % 4 === 2, c = lit ? VOLT : "#8a4a4a"; b.poly([[-9 + p.x, p.sh + 1], [-1 + p.x, p.sh - 1], [-2 + p.x, p.sh + 8], [-7 + p.x, p.sh + 9]], "#c0c8b4"); for (let i = 0; i < 9; i++) { b.box(0 + p.x + (i % 2), p.sh + 1 + i, 1, 1, c); if (i % 2) b.box(-1 + p.x, p.sh + 1 + i, 4, 1, c); } for (let i = 0; i < 4; i++) b.box(-6 + i * 2 + p.x, p.sh + 8, 1, 1, c); belt(b, p, 6, "#17151d", "#c9ced8"); b.limb(-5 + p.x, p.hip, -7 + p.sway, p.hip + 6, 0.6, 0.6, "!#3a3744"); },
  hat: (b, p) => { b.box(p.x - 5, p.sh - 1, 2, 2, "#c9ced8"); b.box(p.x + 5, p.sh - 1, 2, 2, "#c9ced8"); },
  farItem: (b, x, y) => { b.ball(x, y, 2.6, 2.4, "#8fa088"); b.box(x - 3, y - 5, 5, 2, "#efe6d0"); b.box(x - 3, y - 2, 5, 1, "#efe6d0"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "aura") rivet(b, x, y, a); },
};
const aura = (i: number): Pose => ({ tag: "aura", near: [-9, 5 - (i % 2) * 2], far: [10, 4 + (i % 2) * 2], spread: 5, dy: 1 + (i % 2), lean: i % 2 ? 1 : -1, head: [0, -1], ...(i % 3 === 1 && { tint: (c: string) => mix(c, "#fff6a0", 0.35) }) });
export const victor: HeroArt = hero({
  rig: victorRig, tall: 42, wide: 12, muzzle: muzzleOf(victorRig, 16, [11, 6]), ...fire(victorRig, 4, 0.18, 0.18, 1), idle: [{}, {}, { dy: 1, head: [1, 1] }, { dy: 1 }],
  cast: [{ tag: "aura", dy: 3, near: [4, 8], far: [4, 8], lean: 2 }, { tag: "aura", dy: 4, near: [3, 7], far: [3, 7], lean: 3 }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(aura), { dy: 1 }],
  special: { frames: 0, time: 1.8, hit: 0.7 },
  shoot(fx, from, to) { repeat(fx, 4, 0.18, (i) => { flash(fx, from, "#ffcf6b", 6); orb(fx, from, { ...to, y: to.y + Math.sin(i * 2.7) * 3 }, { c: "#ffb04a", r: 2, time: 0.17, boom: 5, draw: (g, x, y) => { line(g, x - 10, y, x - 5, y, 1, "#ffb04a", 0.8); line(g, x - 6, y, x + 2, y, 3, "#8a8896"); dot(g, x + 1, y - 2, 3, 5, "#e4e8f0"); } }); }); },
  punch(fx, from, to) { fist(fx, from, to); fx.paint(0.2, (g, k) => zap(g, to.x - 12, to.y - 10, to.x + 6, to.y + 8, VOLT, 1 - k, Math.floor(k * 4))); fx.shake(0.1); },
  begin(fx, { self }) { charge(fx, self, 0.7, VOLT, { r: 30 }); },
  strike(fx, self, foes, main) { const all = foes.length ? foes : main ? [main] : []; fx.paint(0.95, (g, k) => { const a = Math.min(1, (1 - k) * 4), n = Math.floor(k * 16); fx.glow(g, self.x, self.y, 58, VOLT, 0.55 * a); oval(g, self.x, self.ground, 46, 11, VOLT, a, 1); for (let i = 0; i < 5; i++) { const t = i * 1.26 + n * 0.7; zap(g, self.x + Math.cos(t) * 8, self.y + Math.sin(t) * 9, self.x + Math.cos(t) * 40, self.y + Math.sin(t) * 24, i % 2 ? "#7ac8ff" : VOLT, a, n + i); } }); for (let i = 0; i < 3; i++) when(fx, i * 0.26, () => { fx.shake(0.18); for (const f of all) { fx.burst(f.x, f.y, VOLT, 6, 65); fx.paint(0.16, (g, k) => zap(g, self.x + 8, self.y, f.x, f.y, VOLT, 1 - k, i)); } }); },
});

// ---------- Sinclair ----------

const wand = sculpt([[-3, 0, 9, 0, 0.9, "#4a4656"], [-3, -0.6, 8, -0.6, 0.3, "#8a86a0"], [9, 0, 13, 0, 1, "#ffffff"]]);
const SAV = ["...PPPPP...", "..PPPPPPP..", ".LLLLLLLLL.", "...lllll...", "...lwlwl...", "...lllll...", "....lll....", "..PPPPPPP..", ".PPLPPPPPP.", ".P.PPPPP.Pk", ".P.PPPPP.kk", "...PLPPP...", "..PPLPPPP..", "..PPLPPPP..", ".PPPLPPPPP.", ".PP.PPP.PP.", "..P..P..P.."], SAVC = { P: "#8a5ae0", L: "#d0b0ff", l: "#c4a0f8", w: "#ffffff", k: "#f0dcff" };
const sinclairRig: Rig = {
  hip: 15, sh: 24, w: 6.6, hw: 4.8, leg: 2.3, arm: 2.3, body: "#f4f2f0", sleeve: "#23202a", hand: "#f8f4f0", pants: "#23202a", shoe: "#7a4a2a",
  head: { rows: ["...tttttt..", "...tTtttt..", "...tTtttt..", "...tttttt..", "...pppppp..", ".tttttttttt", "..hhwwwww..", "..hwkwwkw..", "..hwkwwkw..", "..wwwwwww..", "..wkkwkkw..", "...wwrww..."], colors: { t: "#1f1c26", T: "#55506a", p: "#8a5ae0", h: "#17141c", w: "#faf6f2", k: "#17141c", r: "#c8384a" } },
  near: [8, 5], far: [5, 10], aim: -0.4,
  back: (b, p) => { b.map(-24, -40 + (p.f % 4 > 1 ? 1 : 0), SAV, SAVC); const s = p.sway, f = p.flare; for (const d of [0, 5]) b.poly([[-6 + p.x + d, p.hip - 2], [-1 + p.x + d, p.hip - 2], [-5 + s + d - f, p.hip + 12], [-10 + s + d - f, p.hip + 9]], "#23202a"); },
  chest: (b, p) => { b.ball(2 + p.x, p.sh + 6, 5, 5, "#f8f6f4"); b.poly([[-7 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip], [-6 + p.x, p.hip]], "#23202a"); b.box(2 + p.x, p.sh + 4, 2, 2, "#e8b84a"); b.box(1 + p.x, p.sh, 4, 2, "#1f1c26"); },
  front: (b, p) => b.poly([[-5 + p.x, p.sh + 4], [-9 + p.x, p.sh - 5], [-2 + p.x, p.sh - 1]], "#2f2b3a"),
  gun: wand,
};
const HATS = ["..tttttttt..", "..tTtttttt..", "..tTtttttt..", "..tTtttttt..", "..tttttttt..", "..pppppppp..", "..pppppppp..", "tttttttttttt"], HATC = { t: "#1f1c26", T: "#6a6484", p: "#8a5ae0" };
const RABBIT = ["..w..w...", "..wp.wp..", "..wp.wp..", "..wwwww..", ".wwkwwkw.", ".wwwwnww.", "..wwwww..", ".wwwwwww.", "wwwwwwww.", "wwwwwwww.", ".ww..ww.."];
export const sinclair: HeroArt = hero({
  rig: sinclairRig, tall: 37, wide: 10, muzzle: [16, -21],
  ...volley<Pose>(2, 0.105, { ready: { near: [1, -4], aim: -1.5, lean: -1 }, shot: [{ near: [11, 1], aim: -0.3, lean: 2, spread: 2 }, { near: [12, 1], aim: 0, lean: 2, spread: 2 }], end: { near: [10, 3], aim: 0.2, lean: 1 } }), close: swing(),
  cast: [{ near: [2, -4], aim: -1.5 }, { near: [1, -10], aim: -1.5, far: [8, 0] }, { near: [3, -10], aim: -1.3, far: [8, 0] }, { near: [1, -11], aim: -1.7, far: [8, 0] }, { near: [10, -2], aim: 0.2, lean: 2, spread: 3 }, { near: [11, 3], aim: 0.6, lean: 3, spread: 3 }, { near: [5, -6], aim: -1, far: [9, -2] }, { near: [5, -7], aim: -1, far: [10, -3], dy: 1 }, {}],
  special: { frames: 0, time: 1.75, hit: 0.98 },
  // dois tiros mágicos colados um no outro
  shoot(fx, from, to) { for (let i = 0; i < 2; i++) { when(fx, i * 0.105, () => flash(fx, from, "#a86aff", 4, "#ffffff")); orb(fx, from, { ...to, y: to.y + (i ? 4 : -4) }, { c: "#a86aff", core: "#ffffff", r: 3, time: 0.16, arc: i ? -5 : 5, wait: i * 0.105, boom: 7 }); } },
  begin(fx, { foes }) { later(fx, 0.25, 0.75, (g, k) => { for (const f of foes()) { const up = k < 0.55 ? 34 : 34 * (1 - ((k - 0.55) / 0.25) ** 2), y = f.y - 2 - Math.max(0, up), a = Math.min(1, k * 5); fx.glow(g, f.x, y, 30, "#a86aff", 0.6 * a); stamp(g, f.x, y, HATS, HATC, { a, s: 3 }); } }); },
  strike(fx, _self, foes, main) { (foes.length ? foes : main ? [main] : []).forEach((f, j) => { fx.hide(f.id, 0.85); fx.burst(f.x, f.y, "#a86aff", 14, 70); fx.burst(f.x, f.y - 10, "#ffffff", 8, 60, { g: 60 }); fx.paint(0.24, (g, k) => stamp(g, f.x, f.y - 2 - k * 44, HATS, HATC, { a: 1 - k, s: 3 })); fx.paint(0.85, (g, k) => { const big = f.ground - f.y > 30, hop = Math.abs(Math.sin(k * 11 + j)) * 7; stamp(g, f.x, f.ground - (big ? 15 : 10) - hop, RABBIT, { w: j % 2 ? "#e4dcec" : "#ffffff", p: "#ff9ab8", k: "#c82a4a", n: "#ff9ab8" }, { s: big ? 3 : 2, a: 1, flip: j % 2 === 0 }); }); when(fx, 0.85, () => fx.burst(f.x, f.y, "#d0b0ff", 12, 60)); }); },
});

// ---------- Solomon ----------

const JADE = "#5aff8a";
const solomonRig: Rig = {
  hip: 14, sh: 24, w: 8.2, hw: 5.4, leg: 2.6, arm: 3.2, body: "#7ab0c8", sleeve: "#e8dfc8", hand: "#6a4032", pants: "#2f5a3e", shin: "#6a4032", shoe: "#8a4e36", shoeW: 5,
  head: { x: -1, rows: ["...WWwWWww...", ".wWWwWwwWww..", "wWwwWwwwwwww.", "wwWwwwwwwwwww", "wwwwwwwwwwww.", "wwwwwssssww..", ".wwsssssss...", ".wwsGGsGGs...", "..wsGkGGkG...", "..ssssssS....", "..sswwwws....", "...swwww.....", "....www......"], colors: { W: "#ffffff", w: "#dcd8d0", s: "#6a4032", S: "#8a5a46", G: "#c8b088", k: "#1a100c" } },
  near: [5, 9], far: [11, 4],
  back: (b, p) => { const s = p.sway, f = p.flare; b.poly([[-9 + p.x, p.sh + 2], [7 + p.x, p.sh + 2], [9 + s, -5], [-14 + s - f, -4]], "#c8bfa8"); b.poly([[-13 + s - f, -9], [9 + s, -9], [9 + s, -5], [-14 + s - f, -4]], "#8f8c8a", true); },
  low: (b, p) => { const s = p.sway; b.poly([[-9 + p.x, p.hip - 4], [-2 + p.x, p.hip - 4], [-5 + s, -6], [-14 + s - p.flare, -5]], "#e8dfc8"); b.poly([[-13 + s - p.flare, -10], [-5 + s, -10], [-5 + s, -6], [-14 + s - p.flare, -5]], "#8f8c8a", true); },
  chest: (b, p) => { b.poly([[-9 + p.x, p.sh + 1], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip], [-9 + p.x, p.hip]], "#e8dfc8"); b.box(1 + p.x, p.sh + 5, 1, 6, "#4a7a92"); b.limb(-4 + p.x, p.sh + 1, 5 + p.x, p.sh + 1, 2.1, 2.1, "#d8c03a", true); b.box(2 + p.x, p.sh + 2, 4, 10, "#d8c03a"); for (const d of [-4, -1, 2]) b.box(d + p.x, p.sh, 1, 3, "#2f6a5a"); for (let i = 0; i < 3; i++) b.box(2 + p.x, p.sh + 4 + i * 3, 4, 1, "#2f6a5a"); },
  // tabuleiro flutuante com peças
  front: (b, p) => { const x = 18 + p.x * 0.5, y = p.sh + 10 + (p.f % 4 > 1 ? 1 : 0); b.poly([[x - 8, y], [x + 5, y - 2], [x + 10, y + 2], [x - 4, y + 5]], "#140d18", true); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(x - 6 + i * 3 + j * 1.6, y - i * 0.4 + j * 1.3, 3, 1, (i + j) % 2 ? "#2f5a3e" : "#efe6d0"); if (p.tag !== "cast") { b.box(x - 3, y - 5, 2, 5, "#efe6d0"); b.box(x + 2, y - 6, 3, 5, "#4a5650"); b.box(x + 3, y - 7, 1, 1, JADE); b.box(x + 6, y - 4, 2, 4, "#efe6d0"); } },
  farItem: (b, x, y) => { b.ball(x, y, 2.4, 2.2, "#1f2a24"); b.box(x, y, 2, 1, JADE); },
};
const PAWN = ["..ww..", ".wwwd.", "..wd..", "..wd..", ".wwwd.", "wwwwwd"], BISHOP = ["..g...", "..wd..", ".wwwd.", ".wwwd.", "..wd..", "..wd..", ".wwwd.", "wwwwwd"];
const QUEEN = ["....g....", "..g.g.g..", "..sgsgs..", "..sSsss..", "...sss...", "..sSssd..", "...Ssd...", "...Ssd...", "...Ssd...", "..sSssd..", "..sSssd..", ".sSssssd.", ".ggggggg.", ".sSssssd.", "sSsssssdd", "sssssssdd"], QC = { s: "#a8aca4", S: "#dfe2d8", d: "#6a7068", g: JADE };
export const solomon: HeroArt = hero({
  rig: solomonRig, tall: 37, wide: 14, muzzle: [26, -17],
  ...volley<Pose>(2, 0.5, { ready: { far: [7, 1], lean: -1 }, shot: [{ far: [14, 2], lean: 2 }, { far: [14, 3], lean: 2 }, { far: [12, 4] }, { far: [8, 2] }, { far: [7, 1], lean: -1 }], end: { far: [12, 4] } }),
  cast: [{ tag: "cast", far: [8, 0] }, { tag: "cast", far: [8, -9], lean: -1 }, { tag: "cast", far: [7, -14], lean: -2, flare: 2 }, { tag: "cast", far: [7, -15], lean: -2, flare: 3 }, { tag: "cast", far: [7, -14], lean: -2, flare: 2 }, { tag: "cast", far: [14, 4], lean: 4, spread: 4, flare: 4 }, { tag: "cast", far: [14, 5], lean: 4, spread: 4, flare: 2 }, { tag: "cast", far: [12, 4], lean: 2, spread: 2 }, {}],
  special: { frames: 0, time: 1.75, hit: 1 },
  // peças de xadrez acesas que estouram ao bater: um peão, depois um bispo
  shoot(fx, from, to) { repeat(fx, 2, 0.5, (j) => orb(fx, from, to, { c: JADE, r: 3, time: 0.15, arc: 5, boom: 12, draw: (g, x, y, k) => { for (let i = 1; i < 5; i++) dot(g, x - 5 - i * 5, y + (i % 2), 3, 1, JADE, 1 - i * 0.2); stamp(g, x, y, j ? BISHOP : PAWN, { w: "#fbf4e0", d: "#c0b490", g: JADE }, { flip: k > 0.5 }); } })); },
  begin(fx, { self, target }) { const s = self(); let last: ReturnType<typeof target>; fx.paint(1, (g, k) => { last = target() ?? last; if (!last) return; const n = Math.min(12, Math.ceil((last.x + 30 - s.x - 20) / 16)); for (let i = 0; i < n * Math.min(1, k * 1.5); i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) dot(g, s.x + 20 + i * 16, last.ground - 4 + j * 5, 16, 5, JADE, 0.5); }, "under"); later(fx, 0.3, 0.7, (g, k) => { last = target() ?? last; if (!last) return; const y = last.ground - 24 - 74 * (k < 0.7 ? 1 : 1 - ((k - 0.7) / 0.3) ** 2); fx.glow(g, last.x, y, 40, JADE, 0.5); stamp(g, last.x, y, QUEEN, QC, { a: Math.min(1, k * 4), s: 3 }); }); },
  strike(fx, _self, _foes, main) { if (!main) return; slam(fx, main.x, main.ground, 70, JADE); fx.paint(0.7, (g, k) => stamp(g, main.x, main.ground - 24, QUEEN, QC, { a: Math.min(1, (1 - k) * 2.6), s: 3 })); fx.burst(main.x, main.ground - 6, "#a8aca4", 20, 100, { g: 220 }); },
});

// ---------- McGinnis ----------

const SPEC = "#5affa0";
/** Metralhadora giratória marrom-escura: tambor embaixo, cano comprido e alça vermelha em cima. */
const gatling = [0, 1, 2].map((s) => sculpt([[-6, 0, 7, 0, 3.4, "#5a4234"], [-5, -2.4, 6, -2.4, 0.6, "#9a7a62"], [2, 5, 2, 5, 3.2, "#3f3a40"], [2, 5, 2, 5, 1.2, "#8a8794"], ...[-2, 0, 2].map((v, i) => [8, v, 23, v, 0.7, (i + s) % 3 ? "#6f6a72" : "#d8d4dc"] as const), [12, -3, 12, 3, 0.7, "#4a3428"], [22, -3, 22, 3, 0.8, "#4a3428"], [-1, -4, -1, -8, 0.7, "#8a2c1c"], [5, -4, 5, -8, 0.7, "#8a2c1c"], [-2, -8, 6, -8, 1.2, "#f0602c"]]));
const mcginnisRig: Rig = {
  hip: 13, sh: 23, w: 8, hw: 5.8, leg: 3, arm: 3, body: "#3a6ab8", sleeve: "#3a6ab8", fore: "#f0c8ac", hand: "#e8b82a", pants: "#4a5f8a", shin: "#4a5f8a", shoe: "#6b4830", shoeW: 6,
  head: { rows: ["....hrro.....", "..rroohrro...", ".hrohrroohr..", ".rrhhrrhhrr..", "hhrrrrrrrrr..", ".hhhssssh....", ".hhkssksk....", ".hhwsswswS...", "..hsssssS....", "..sssssss....", "...ssmms.....", "....sss......"], colors: { h: "#2a2028", r: "#e0323e", o: "#ff8a3a", s: "#f0c8ac", S: "#ffe0ca", k: "#2a1812", w: "#ffffff", m: "#b0584e" } },
  near: [7, 10], far: [7, 8], grip: 2, aim: 0.05,
  back: (b, p) => { b.ball(-10 + p.x, p.sh + 7, 6.4, 7.4, "#e8b82a", true); b.box(-16 + p.x, p.sh + 4, 12, 1, "#a87a14"); b.box(-16 + p.x, p.sh + 9, 12, 1, "#a87a14"); b.box(-11 + p.x, p.sh + 6, 3, 2, SPEC); b.limb(-9 + p.x, p.sh + 14, 0 + p.x, p.hip + 5, 1.1, 1.1, "!#3aa86a"); },
  chest: (b, p) => { b.poly([[-3 + p.x, p.sh + 3], [5 + p.x, p.sh + 3], [6 + p.x, p.hip + 5], [-3 + p.x, p.hip + 5]], "#e8b84a"); b.box(-4 + p.x, p.sh, 2, 6, "#4a5f8a"); b.box(4 + p.x, p.sh, 2, 5, "#4a5f8a"); },
  low: (b) => { b.box(-6, -5, 5, 1, "#a8b8d8"); b.box(1, -5, 5, 1, "#8a9ac0"); },
  gun: (b, x, y, a, p) => gatling[p.f % 3](b, x, y, a),
};
export const mcginnis: HeroArt = hero({
  rig: mcginnisRig, tall: 35, wide: 13, muzzle: muzzleOf(mcginnisRig, 23, [8, 8], 0), ...volley<Pose>(8, 0.1, { ready: { near: [8, 9], aim: 0 }, shot: [{ near: [7, 8], aim: -0.04, lean: -1 }, { near: [8, 8], aim: 0 }], end: { near: [8, 9], aim: 0 } }),
  close: [{ lean: -2, near: [2, 11], far: [-2, 5] }, { lean: -3, near: [1, 11], far: [-6, 3] }, { lean: 5, near: [1, 11], far: [14, 0], spread: 4 }, { lean: 5, near: [1, 11], far: [13, 1], spread: 4 }, { lean: 2, far: [8, 6] }, {}],
  cast: [{ dy: 2, spread: 3 }, { dy: 3, spread: 4, near: [8, 4], aim: -0.4 }, { dy: 3, spread: 4, near: [10, 3], aim: -0.65 }, ...[0, 1, 2, 3, 4, 5].map((i): Pose => ({ dy: 3 + (i % 2), spread: 5, near: [10 - (i % 2) * 2, 3], aim: -0.7, lean: -(i % 2) - 1 })), { dy: 2, spread: 3, near: [4, 6], aim: -0.2 }],
  special: { frames: 0, time: 1.8, hit: 1.05 },
  // os canos começam devagar e vão acelerando
  shoot(fx, from, to) { let t = 0; for (let i = 0; i < 9; i++) { when(fx, t, () => bullet(fx, from, { ...to, y: to.y + Math.sin(i * 2.7) * 4 }, "#ffd98a", { flash: 5, tail: 14 })); t += Math.max(0.07, 0.17 - i * 0.025); } casings(fx, from, 8, 0.1, 22); },
  begin(fx, { self, foes, target }) { for (let i = 0; i < 6; i++) { let aim: { x: number; y: number } | undefined; later(fx, 0.38 + i * 0.09, 0.62, (g, k) => { const s = self(), list = foes(), f = list[i % Math.max(1, list.length)] ?? target(); aim ??= f && { x: f.x + ((i * 7) % 13) - 6, y: f.ground - 8 }; if (!aim) return; const at = (q: number): Pt => { const x0 = s.x + 24, y0 = s.y - 14; return [x0 + (aim!.x - x0) * q, y0 + (aim!.y - y0) * q - Math.sin(q * Math.PI) * 52]; }; const [x, y] = at(k), [px, py] = at(Math.max(0, k - 0.06)); for (let j = 1; j < 7; j++) { const [tx, ty] = at(Math.max(0, k - j * 0.05)); oval(g, tx, ty, 2, 2, "#3aa86a", 0.5 * (1 - j / 7)); } line(g, px, py, x, y, 3, SPEC); dot(g, x - 1, y - 1, 3, 3, "#ffffff"); fx.glow(g, x, y, 14, SPEC, 0.7); if (k > 0.94) fx.glow(g, x, y, 30, "#eafff0", 1); }); } },
  strike(fx, _self, foes, main) { const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 6; i++) { const f = all[i % Math.max(1, all.length)]; if (f) when(fx, i * 0.09, () => { fx.shake(0.22); boom(fx, f.x + ((i * 7) % 13) - 6, f.ground - 8, 14, SPEC, "#eafff0"); }); } },
});

// ---------- Deadman Danny ----------

/** Turbina de foguete com nariz pontudo, miolo aceso, alça em cima e mangueira. */
const rocketGun = sculpt([[-3, 1, -6, 6, 0.8, "#e8702a"], [-3, -1, 8, -1, 3.1, "#8a6238"], [-2, -3.4, 7, -3.4, 0.6, "#c89a62"], [0, -7, 5, -7, 0.8, "#4a3a34"], [0, -7, 0, -5, 0.7, "#4a3a34"], [5, -7, 5, -5, 0.7, "#4a3a34"], [2, -1, 5, -1, 1.5, "#ff9a2a"], [3, -1, 4, -1, 0.6, "#fff0a0"], [9, -4, 9, 2, 0.8, "#4a3a34"], [11, -1, 13, -1, 2.5, "#a8744a"], [14, -1, 16, -1, 1.6, "#c08a58"], [17, -1, 20, -1, 0.7, "#e0b080"]]);
const jet = (b: Brush, x: number, y: number, on: boolean, f: number) => { b.limb(x, y, x, y + 13, 3, 3, "#8a6a4a", true); b.poly([[x - 4, y - 1], [x, y - 8], [x + 4, y - 1]], "#d83a2a"); b.box(x - 3, y + 4, 7, 1, "#4a3a34"); b.box(x - 3, y + 14, 7, 2, "#4a3a34"); if (on) { b.limb(x, y + 17, x, y + 22 + (f % 2) * 3, 2.6, 0.8, "#ff8a1a"); b.limb(x, y + 17, x, y + 20 + (f % 2), 1.3, 0.6, "!#fff0a0"); } };
const dannyRig: Rig = {
  hip: 16, sh: 25, w: 7, hw: 4.6, leg: 2.5, arm: 2.7, body: "#26232e", sleeve: "#d09a28", hand: "#f0ead8", pants: "#f0c02a", shoe: "#6b4830", shoeW: 6,
  head: { rows: ["...KKkkkk...", "..kKkkkkkk..", ".kkkkkkkkkk.", ".kkdddddddd.", ".kkdRRddRRd.", ".kkdRYddRYd.", ".kkbddbbdd..", ".kkbbbnbbb..", "..kbkbkbkb..", "..hhbbbbbh..", ".hhhhhhhhh.."], colors: { k: "#4a3028", K: "#a8a4a0", d: "#241a1c", R: "#ff3a1a", Y: "#ffd04a", b: "#f0ead8", n: "#4a3a34", h: "#8a5a34" } },
  near: [8, 8], far: [5, 10], aim: 0.02,
  back: (b, p) => { const on = p.tag !== "" || p.run; jet(b, -14 + p.x, p.sh - 1, on, p.f); jet(b, -7 + p.x, p.sh - 3, on, p.f + 1); b.poly([[-16 + p.x, p.sh + 6], [-24 + p.x, p.sh + 11], [-16 + p.x, p.sh + 11]], "#a8b0bf"); },
  chest: (b, p) => { b.box(0 + p.x, p.sh + 1, 4, 10, "#f0c02a"); for (let i = 0; i < 4; i++) b.ball(-5 + i * 3 + p.x, p.sh + 1, 2, 1.7, "#a8744a"); belt(b, p, 5, "#6b4830", "#c9ced8"); b.box(-6 + p.x, p.sh + 6, 3, 2, "#e8702a"); },
  low: (b) => { b.ball(3, -8, 2.6, 2.6, "#26232e"); b.box(2, -9, 2, 2, "#f0c02a"); b.box(-4, -6, 3, 2, "#f0ead8"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "grab" && p.tag !== "dive") rocketGun(b, x, y, a); },
};
const UP = 0.42, RIDE = 0.76;
/** A mesma curva com que o inimigo agarrado sobe e cai. */
const ride = (t: number) => { const k = (t - UP) / RIDE; return k <= 0 || k >= 1 ? 0 : k < 0.8 ? Math.min(1, k / 0.45) ** 2 * (3 - 2 * Math.min(1, k / 0.45)) : 1 - ((k - 0.8) / 0.2) ** 2; };
const missile = (g: CanvasRenderingContext2D, x: number, y: number) => { line(g, x - 5, y, x + 2, y, 3, "#d8d4c8"); dot(g, x + 2, y - 1, 2, 3, "#e0402a"); dot(g, x - 9, y - 1, 4, 3, "#ffb03a"); };
export const danny: HeroArt = hero({
  rig: dannyRig, tall: 37, wide: 10, muzzle: muzzleOf(dannyRig, 20, [10, 6]), idle: [{}, {}, { far: [9, -1] }, { far: [9, -1], dy: 1 }], ...fire(dannyRig, 3, 0.25, 0.16, 2),
  cast: [{ tag: "grab", dy: 3, near: [2, 6], far: [2, 6], lean: 3 }, { tag: "grab", lean: 7, near: [8, 4], far: [12, 1], phase: 0.3 }, { tag: "grab", lean: 6, near: [12, 2], far: [14, 2], spread: 3 }, { tag: "grab", near: [12, -2], far: [13, -2], kick: [-3, 0] }, { tag: "grab", near: [12, -2], far: [13, -2], kick: [-3, 0] }, { tag: "grab", near: [12, -2], far: [13, -2], kick: [-3, 0] }, { tag: "dive", near: [10, -8], far: [12, -8], upside: -19 }, { tag: "dive", near: [10, -8], far: [12, -8], upside: -19 }, { dy: 6, spread: 6, near: [6, 8], far: [8, 8] }, { dy: 4, spread: 4 }, { near: [4, 8], far: [9, -1] }, { flip: true, phase: 0.4 }],
  special: { frames: 0, time: 2, hit: UP + RIDE }, travel: (t, dx) => ({ x: (dx + 20) * (t < 0.14 ? 0 : t < UP ? (t - 0.14) / (UP - 0.14) : t < 1.66 ? 1 : Math.max(0, 1 - (t - 1.66) / 0.3)), y: 190 * ride(t) }),
  // um foguetinho por vez, em sequência
  shoot(fx, from, to) { repeat(fx, 3, 0.25, (i) => { flash(fx, from, "#ffb347", 6); orb(fx, from, { ...to, y: to.y + (i - 1) * 4 }, { c: "#ff9a2a", r: 2, time: 0.2, arc: (1 - i) * 4, boom: 10, draw: (g, x, y, k) => { for (let j = 1; j < 5; j++) oval(g, x - 6 - j * 4 * Math.min(1, k * 3), y + (j % 2), 2, 2, "#cfc7bb", 0.5 - j * 0.1); missile(g, x, y); } }); }); },
  begin(fx, { target }) { let last: ReturnType<typeof target>; when(fx, UP, () => { last = target(); if (last) { fx.toss(last.id, 0, 190, RIDE); fx.burst(last.x, last.ground, "#cfc7bb", 20, 80); } }); later(fx, UP, 0.6, (g, k) => { if (last) for (let i = 0; i < 9; i++) oval(g, last.x - 14 + ((i * 5) % 11) - 5, last.ground - i * 14 * Math.min(1, k * 3), 4 + k * 5, 4 + k * 4, "#cfc7bb", 0.5 * (1 - k)); }); },
  strike(fx, self, foes, main) { const c = main ?? self; fx.shake(0.65); boom(fx, c.x, c.ground - 8, 36, "#ff8a1a", "#fff0b0"); slam(fx, c.x, c.ground, 72, "#ffd98a"); for (const f of foes) if (f.id !== c.id) fx.toss(f.id, 8, 12, 0.35); },
});

// ---------- Dynamo ----------

/** Pistola azul com uma ampola amarela acesa deitada em cima e cabos coloridos. */
const dynGun = sculpt([[-1, 1, -3, 5, 1.5, "#2a4a78"], [-2, -1, 7, -1, 1.9, "#4a80c0"], [7, -1, 14, -1, 1.4, "#7aa8d8"], [0, -5, 9, -5, 1.9, "#ffd23a"], [1, -5.8, 8, -5.8, 0.5, "#fff8c8"], [-1, -5, -1, -5, 1.6, "#8a92a0"], [10, -5, 10, -5, 1.6, "#8a92a0"], [-2, -4, -4, 1, 0.5, "#e04a3a"], [11, -4, 12, -2, 0.5, "#e04a3a"], [14, -1, 15, -1, 1.8, "#c8f0ff"]]);
const dynamoRig: Rig = {
  hip: 11, sh: 26, w: 9.4, hw: 5.6, leg: 2.8, arm: 2.4, body: "#4a70ac", sleeve: "#5a80b8", hand: "#3a5a90", pants: "#c89a3a", shoe: "#6b4024",
  head: { x: -1, rows: ["....bbbbbb....", "...bdddddBb...", "..bdddoddddb..", "..bddoOddodb..", "PPbwwwdwwwdbPP", "PPbWWWdWWWdbPP", "PPbWWWdWWWdbPP", "..bwwwdwwwdb..", "..bddoddddob..", ".BBBBBBBBBBBB.", ".bbbbbbbbbbbb."], colors: { b: "#5a80b8", B: "#a8ccf0", P: "#3a5a90", d: "#141020", o: "#d8903a", O: "#ffe0a0", w: "#f09a3a", W: "#fffbe8" } },
  near: [13, 15], far: [10, 14], aim: 0,
  back: (b, p) => { b.box(-16 + p.x, p.hip - 5, 7, 8, "#140d18"); b.box(-15 + p.x, p.hip - 4, 5, 6, "#8a5a32"); b.box(-14 + p.x, p.hip - 7, 4, 4, "#f4f0e4"); b.box(-13 + p.x, p.hip - 6, 2, 1, "#8a8794"); },
  chest: (b, p) => { const x = 1 + p.x, y = p.sh + 9; b.ball(x, y, 11, 9.6, "#4a74b4", true); b.ball(x + 5, y, 6, 6, "!#24407a"); b.ball(x + 5, y, 4.8, 4.8, "!#7ab0ec"); b.ball(x + 5, y, 3.4, 3.4, "!#1a2c58"); b.ball(x + 5, y, 2, 2, p.f % 2 ? "!#ffc04a" : "!#ff9a2a"); for (const [u, v] of [[-7, -3], [-8, 3], [8, -4]]) b.box(x + u, y + v, 2, 2, "#a8ccf0"); b.limb(x - 5, p.sh, x + 5, p.sh, 1.1, 1.1, "!#f09a3a"); },
  low: (b, p) => { b.poly([[-10 + p.x, p.sh + 1], [-5 + p.x, p.sh], [-7 + p.x, p.hip + 5], [-12 + p.sway, p.hip + 5]], "#8a5232"); },
  front: (b, p) => { const x = 2 + p.x, y = p.sh + 2; b.poly([[x, y], [x - 5, y - 2], [x - 5, y + 3]], "#7ad83a", true); b.poly([[x, y], [x + 5, y - 2], [x + 5, y + 3]], "#7ad83a", true); b.box(x - 1, y - 1, 2, 3, "#b8ff6a"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "hole") dynGun(b, x, y, a); },
};
export const dynamo: HeroArt = hero({
  rig: dynamoRig, tall: 35, wide: 13, muzzle: muzzleOf(dynamoRig, 15, [14, 14]), ...fire(dynamoRig, 3, 0.26, 0.24, 2), idle: [{ lean: -1 }, { lean: 0 }, { lean: 1 }, { lean: 0 }],
  cast: [{ tag: "hole", near: [6, 5], far: [5, 5] }, ...[0, 1, 2, 3, 4, 5, 6].map((i): Pose => ({ tag: "hole", near: [11, 1 + (i % 2)], far: [11, -1 - (i % 2)], lean: 1, spread: 4, flare: 3 })), { tag: "hole", near: [-6, 2], far: [9, 1], lean: -3, spread: 4 }, {}, {}],
  special: { frames: 0, time: 1.9, hit: 1.15 },
  // flutua enquanto segura a singularidade
  travel: (t) => ({ x: 0, y: 14 * Math.min(1, Math.max(0, (t - 0.1) / 0.4)) * Math.min(1, Math.max(0, (1.8 - t) / 0.35)) + (t > 0.5 && t < 1.4 ? Math.sin(t * 9) * 1.5 : 0) }),
  shoot(fx, from, to) { repeat(fx, 3, 0.26, (i) => { flash(fx, from, "#8ac8ff", 5, "#ffffff"); orb(fx, from, { ...to, y: to.y + Math.sin(i * 2.7) * 3 }, { c: "#5ab0ff", r: 3, time: 0.12, boom: 7 }); }); },
  begin(fx, { self, foes, target }) {
    let c = { x: 0, y: 0 }; when(fx, 0.22, () => { const list = foes().length ? foes() : [target()].filter((t) => !!t), n = Math.max(1, list.length), s = self(); c = { x: list.reduce((q, f) => q + f.x, 0) / n || s.x + 60, y: s.ground - 40 }; for (const f of list) fx.toss(f.id, (c.x - f.x) * 0.8, 26, 0.95); });
    later(fx, 0.24, 0.92, (g, k) => { if (!c.x) return; const r = 17 * Math.min(1, k * 4); fx.glow(g, c.x, c.y, 60, "#ff8a2a", 0.75); for (let i = 0; i < (fx.calm ? 14 : 40); i++) { const q = (k * 1.7 + i / 40) % 1, a = i * 2.4 + k * 14 + q * 5, d = r + 46 * (1 - q); dot(g, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.5, 2, 1, i % 3 ? "#ffb06a" : "#ffffff", q); } oval(g, c.x, c.y, r + 5, r + 5, "#ff9a3a", 0.9); oval(g, c.x, c.y, r + 2, r + 2, "#ffe0a0"); oval(g, c.x, c.y, r, r, "#08060e"); line(g, c.x - r - 14, c.y + 3, c.x + r + 14, c.y - 3, 2, "#ffd98a", 0.95); });
  },
  strike(fx, _self, foes, main) { const all = foes.length ? foes : main ? [main] : []; if (!all.length) return; const x = all.reduce((s, f) => s + f.x, 0) / all.length, y = all[0].ground - 34; fx.shake(0.5); boom(fx, x, y, 34, "#ff9a3a", "#ffffff"); ring(fx, x, all[0].ground, 70, "#ffb06a"); for (const f of all) fx.burst(f.x, f.y, "#ffb06a", 8, 80); },
});

// ---------- Rat King ----------

/** Metralhadora marrom com a boca aberta feito trompete e coronha de madeira. */
const ratGun = sculpt([[-8, 3, -2, 0, 1.8, "#6b4226"], [-2, -1, 9, -1, 2.2, "#7a6550"], [-1, -3, 8, -3, 0.4, "#b8a084"], [9, -1, 18, -1, 1.2, "#a08a70"], [18, -1, 19, -1, 1.9, "#c89a48"], [20, -3, 20, 1, 1.2, "#d8aa50"], [22, -4.6, 22, 2.6, 1.1, "#f0c868"], [3, 2, 3, 4, 1.4, "#c8962a"]]);
const RAT = [["........pp.", "t....ggggp.", ".t.ggggggkg", "..tgGgggggn", "...gggggg..", "...p..p.p.."], ["........pp.", ".....ggggp.", "tt.ggggggkg", "..tgGgggggn", "...gggggg..", "....pp.p..."]], RATC = { p: "#e89a9a", t: "#d88a8a", g: "#6a6674", G: "#8f8b9a", k: "#ff3a3a", n: "#ffb0b0" };
const ratRig: Rig = {
  hip: 15, sh: 26, w: 9, hw: 6, leg: 3, arm: 3, reach: 15, body: "#5c5a66", sleeve: "#5a5664", hand: "#e8a0a0", pants: "#4e4a58", shin: "#5a5664", shoe: "#e8a0a0", shoeW: 7,
  head: { x: 5, y: 3, rows: ["....t.t.T.....", "....tTtT.t....", "....tTtTtt....", ".p..TtTtTt....", "pPp.tTTTTt.p..", "pPPpggggggpPp.", "pPPpggggggpPp.", ".pPgggkkgkkp..", "..pggmrmmrmmg.", "...gmmmmmmmnnn", "....mmmmmmmnnn", ".....lllwwl...", "......llwwl..."], colors: { p: "#c85a72", P: "#f4a0ac", t: "#8a5434", T: "#c88050", g: "#4e5468", m: "#98919a", r: "#ffb03a", k: "#17141c", n: "#232a3a", l: "#c8c0b8", w: "#ffe8a0" } },
  near: [9, 8], far: [9, 8], grip: 9, aim: 0.05,
  back: (b, p) => { const s = p.sway * 1.5; b.limb(-6 + p.x, p.hip + 2, -17 + s, -3, 1.6, 1.3, "#e8a0a0", true); b.limb(-17 + s, -3, -28 + s, -5, 1.3, 0.9, "#e8a0a0", true); b.limb(-28 + s, -5, -31 + s, -11, 0.9, 0.5, "#d88a8a", true); const f = p.flare; b.poly([[-9 + p.x, p.sh], [4 + p.x, p.sh - 1], [4 + p.x, p.hip + 5], [-1 + s, p.hip + 9], [-6 + s, p.hip + 6], [-10 + s - f, p.hip + 11], [-16 + s - f, p.hip + 6], [-13 + p.x, p.sh + 8]], "#8a2434"); for (let i = 0; i < 3; i++) b.box(-12 + i * 3 + p.x, p.sh + 6 + i * 3, 3, 1, "#c04a50"); if (p.f % 4 === 1 && !p.run) b.map(-26, -6, RAT[0], RATC); },
  chest: (b, p) => { b.ball(4 + p.x, p.sh + 8, 4.6, 6, "#d0c8c0"); belt(b, p, 6, "#5a3a24", "#d8804a"); },
  front: (b, p) => { for (let i = 0; i < 5; i++) b.ball(-8 + i * 3 + p.x, p.sh + 2 + (i % 2), 2.6, 2.2, i % 2 ? "#e4e0dc" : "#f8f6f2"); },
  gun: (b, x, y, a, p) => { if (p.tag === "claw") { for (const v of [-2, 0, 2]) b.limb(...turned(x, y, a)(1, v), ...turned(x, y, a)(6, v), 0.8, 0.4, "!#fff0e0"); return; } if (p.tag === "call") return; ratGun(b, x, y, a); for (let i = 0; i < 5; i++) b.box(x + 4 - i, y + 5 + i + (p.f % 2), 2, 1, i % 2 ? "#ffd84a" : "#c8962a"); },
};
export const ratKing: HeroArt = hero({
  rig: ratRig, tall: 38, wide: 14, muzzle: muzzleOf(ratRig, 22, [11, 6]), idle: [{ dy: 1 }, { dy: 1, head: [0, -1] }, { dy: 2 }, { dy: 2 }], ...fire(ratRig, 4, 0.2, 0.14, 1), close: swing({ tag: "claw", far: [4, 8] }),
  cast: [{ tag: "call", dy: 2, near: [4, 6], far: [5, 4] }, { tag: "call", near: [3, 6], far: [4, -9], lean: -2, head: [-1, -2] }, { tag: "call", near: [3, 6], far: [4, -11], lean: -2, head: [-1, -3] }, ...[0, 1, 2, 3, 4].map((i): Pose => ({ tag: "call", near: [3, 7], far: [14, -2 + (i % 2)], lean: 3, spread: 4, flare: 3 })), { dy: 1 }],
  special: { frames: 0, time: 1.8, hit: 1 },
  shoot(fx, from, to) { repeat(fx, 4, 0.2, (i) => pellets(fx, from, { ...to, y: to.y + (i % 2 ? 3 : -3) }, "#ffc86a", { n: 2, spread: 6, time: 0.16, flash: 6, w: 2 })); casings(fx, from, 8, 0.1, 18); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 20, "#ffd0c0", { n: 3, w: 2 }); fx.burst(to.x, to.y, "#ff8a7a", 7, 55); },
  begin(fx, { self, target }) { const s = self(); later(fx, 0.35, 1.3, (g, k) => { const t = target(), end = (t?.x ?? s.x + 90) + 40; for (let i = 0; i < 18; i++) { const x = s.x - 70 - i * 9 + k * (end - s.x + 260), y = s.ground - 2 + ((i * 7) % 13) - 6; if (x < end + 50) stamp(g, x, y - Math.abs(Math.sin(k * 30 + i)) * 3, RAT[Math.floor(k * 26 + i) % 2], i % 4 ? RATC : { ...RATC, g: "#8a6a4a", G: "#b08a62" }, { a: Math.min(1, (1 - k) * 6) }); } }); },
  strike(fx, _self, foes, main) { (foes.length ? foes : main ? [main] : []).forEach((f, j) => { fx.paint(0.7, (g, k) => { for (let i = 0; i < 5; i++) stamp(g, f.x - 11 + ((i * 7 + j * 3) % 20), f.ground - 4 - ((k * 60 + i * 9) % 30), RAT[Math.floor(k * 16 + i) % 2], RATC, { a: Math.min(1, (1 - k) * 4), flip: i % 2 === 1 }); }); fx.burst(f.x, f.y, "#ff8a7a", 8, 55); }); fx.shake(0.25); },
});

// ---------- Graves ----------

const LIME = "#b0ff3a";
/** A mão decepada do lich. */
const lich = (b: Brush, x: number, y: number, a: number, f: number) => { const p = turned(x, y, a), l = (u: number, v: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u, v), ...p(u1, v1), r, r, `!${c}`); l(0, 0, 8, 0, 2.6, "#140d18"); l(0, 0, 7, 0, 1.6, "#5a6a4a"); b.ball(...p(9, 0), 3.2, 3, "#6a7a52", true); for (const [i, v] of [-3, -1, 1, 3].entries()) { l(11, v * 0.7, 15 + ((f + i) % 3 === 0 ? -1 : 0), v * 1.3, 1.5, "#140d18"); l(11, v * 0.7, 15 + ((f + i) % 3 === 0 ? -1 : 0), v * 1.3, 0.6, "#8a9a68"); } b.box(p(9, 0)[0] - 1, p(9, 0)[1] - 1, 2, 2, LIME); for (let i = 0; i < 5; i++) { const h = 3 + ((f * 2 + i * 3) % 4); b.box(p(-1 + i * 2, 0)[0], p(-1 + i * 2, -3)[1] - h, 2, h, i % 2 ? "#c8f03a" : "#7ad02a"); b.box(p(-1 + i * 2, 0)[0], p(-1 + i * 2, -3)[1] - 2, 1, 2, "#fbffb0"); } };
const gravesRig: Rig = {
  hip: 13, sh: 21, w: 5.8, hw: 4, leg: 2, arm: 2.4, body: "#1f1c26", sleeve: "#8a1f30", hand: "#f8f2f0", pants: "#4a4050", shin: "#1a1720", shoe: "#1a1720", shoeW: 5,
  head: { rows: [".WWw...WWw..", "WWwwwwwwWww.", "wwwWWwwwwww.", ".wwWwwwwww..", ".wwwwwwwsw..", ".wwwwwssss..", ".wwwwwskks..", ".wwwwwsRks..", "..wwssssss..", "...ssskks...", "....dsss...."], colors: { w: "#d8d2e4", W: "#ffffff", s: "#c8c0cc", d: "#948a9c", k: "#1a1420", R: "#e02a3a" } },
  near: [8, 5], far: [4, 9], aim: -0.15,
  back: (b, p) => { b.box(-13 + p.x, p.sh + 2, 9, 11, "#140d18"); b.box(-12 + p.x, p.sh + 3, 7, 9, "#2f2a38"); b.box(-11 + p.x, p.sh + 6, 2, 2, LIME); b.box(-8 + p.x, p.sh + 9, 2, 1, "#e02a3a"); },
  low: (b, p) => { skirt(b, p, { c: "#1f1c26", top: 4.6, w: 8, len: 7, hem: "#4a4056" }); b.box(-6 + p.sway * 0.5, p.hip + 3, 12, 1, "#4a4056"); },
  chest: (b, p) => { b.poly([[-6 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip], [-5 + p.x, p.hip]], "#8a1f30"); b.box(4 + p.x, p.sh, 2, 7, "#8a1f30"); b.box(0 + p.x, p.sh + 3, 3, 2, "#e8e4ec"); b.box(-4 + p.x, p.sh + 3, 1, 1, LIME); },
  front: (b, p) => { for (let i = 0; i < 3; i++) b.box(-7 + i * 2 + p.x, p.sh - 1 + (i ? 0 : 1), 1, 2, "#e4e8f0"); },
  gun: (b, x, y, a, p) => lich(b, x, y, a, p.f),
};
const SKULL = [".ggggg.", "ggggggg", "gkkgkkg", "gkkgkkg", "gggkggg", ".ggggg.", ".gkgkg."];
const hand = (g: CanvasRenderingContext2D, x: number, y: number, h: number, side: number, k: number, a: number) => { for (let i = 0; i < h; i++) dot(g, x - 2 + side * (i / h) ** 2 * 6, y - i, 4, 1, i % 5 ? "#6ac82a" : LIME, a); const tx = x + side * 6, ty = y - h; oval(g, tx, ty, 4, 3, "#8ae83a", a); for (let i = -1; i < 3; i++) line(g, tx + i * 2 - 1, ty, tx + i * 2 - 1 + side * (3 + Math.sin(k * 20) * 1), ty - 5 + Math.abs(i), 1, "#d8ff8a", a); };
export const graves: HeroArt = hero({
  rig: gravesRig, tall: 33, wide: 9, muzzle: [21, -16],
  ...volley<Pose>(8, 0.1, { ready: { near: [11, 2], aim: 0, lean: 1 }, shot: [{ near: [12, 2], aim: 0, lean: 2, spread: 2 }, { near: [12, 1], aim: -0.04, lean: 2, spread: 2 }], end: {} }), close: swing(),
  cast: [{ near: [4, 3], aim: -0.9 }, { near: [9, -4], aim: -1.2, lean: -1 }, { near: [9, -6], aim: -1.2, lean: -2, flare: 2 }, { near: [9, -7], aim: -1.2, lean: -2, flare: 3 }, { near: [9, 6], aim: 0.7, lean: 4, dy: 3, spread: 4 }, { near: [9, 7], aim: 0.8, lean: 4, dy: 3, spread: 4 }, { near: [9, 6], aim: 0.6, lean: 3, dy: 2, spread: 3 }, { near: [8, 4], aim: 0 }, {}],
  special: { frames: 0, time: 1.75, hit: 0.95 },
  // raio contínuo que gruda no inimigo e suga a alma para a mão
  shoot(fx, from, to) { fx.paint(0.82, (g, k) => { const a = Math.min(1, k * 8, (1 - k) * 8), n = Math.max(4, Math.round((to.x - from.x) / 4)); for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const q = i / n, w = Math.sin(q * 11 - k * 34 + j * Math.PI) * 3 * Math.sin(q * Math.PI); dot(g, from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q + w, 4, j ? 1 : 2, j ? "#f0ffc8" : "#6ac82a", a); } for (let i = 0; i < 3; i++) { const q = 1 - ((k * 3 + i / 3) % 1); oval(g, from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q, 2, 2, LIME, a); } fx.glow(g, to.x, to.y, 24, LIME, 0.8 * a); fx.glow(g, from.x, from.y, 16, LIME, 0.8 * a); }); repeat(fx, 5, 0.16, () => fx.burst(to.x, to.y, LIME, 3, 40)); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 17, LIME, { n: 3, w: 2 }); fx.burst(to.x, to.y, LIME, 7, 50); },
  begin(fx, { target }) { let last: ReturnType<typeof target>; later(fx, 0.25, 1.35, (g, k) => { last = target() ?? last; if (!last) return; const h = Math.round(30 * Math.min(1, k * 5) * Math.min(1, (1 - k) * 6)), x = last.x - 30, y = last.ground - 4; fx.glow(g, x, y - h / 2, 34, LIME, 0.6); dot(g, x - 10, y - h, 20, h, "#17141c"); dot(g, x - 9, y - h + 1, 18, h - 1, "#8a8f98"); dot(g, x - 9, y - h + 1, 18, 2, "#c8ccd4"); if (h > 20) { for (const [dx, t] of [[-6, "r"], [-1, "i"], [3, "p"]] as const) { dot(g, x + dx, y - h + 8, 1, 6, "#2a2832"); if (t !== "i") dot(g, x + dx, y - h + 8, 3, 1, "#2a2832"); if (t !== "i") dot(g, x + dx + 2, y - h + 8, 1, 3, "#2a2832"); if (t !== "i") dot(g, x + dx, y - h + 11, 3, 1, "#2a2832"); if (t === "r") dot(g, x + dx + 2, y - h + 12, 1, 2, "#2a2832"); } } dot(g, x - 14, y, 28, 2, "#4a3a2a"); }, "under"); },
  strike(fx, _self, foes, main) { fx.shake(0.3); for (const f of foes.length ? foes : main ? [main] : []) { fx.burst(f.x, f.ground, "#4a3a2a", 12, 80, { g: 220 }); fx.paint(0.95, (g, k) => { const a = Math.min(1, (1 - k) * 4), h = 26 * Math.min(1, k * 7) * Math.min(1, (1 - k) * 5) + 1; hand(g, f.x - 13, f.ground + 2, h, 1, k, a); hand(g, f.x + 13, f.ground + 2, h * 0.9, -1, k + 0.4, a); hand(g, f.x - 2, f.ground + 4, h * 0.6, 1, k + 0.8, a); fx.glow(g, f.x, f.ground - 6, 28, LIME, 0.6 * a); stamp(g, f.x + Math.sin(k * 9) * 5, f.y - 18 - k * 18, SKULL, { g: LIME, k: "#1f3a10" }, { a: 0.8 * a }); }); } },
});

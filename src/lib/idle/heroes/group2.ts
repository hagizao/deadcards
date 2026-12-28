import { mix, turned, type Brush, type Pt } from "../brush";
import { belt, blade, boom, bullet, casings, charge, cut, dash, dim, dot, figure, fire, heal, hero, later, line, muzzleOf, orb, oval, pellets, ray, repeat, ring, sculpt, skirt, slash, smooth, stamp, swing, volley, when, type HeroArt, type Placed, type Pose, type Rig } from "./kit";

// ---------- Ivy ----------

/** Fuzil de madeira com um arco atravessado na frente e cipós enrolados. */
const ivyGun = sculpt([[-9, 3.4, -2, 0, 1.7, "#7a4434"], [2, 2, 1, 5, 1, "#4a4038"], [-2, -1, 9, -1, 1.8, "#5c5248"], [9, -1.4, 20, -1.4, 0.9, "#8a8276"], [8, 0.8, 15, 0.8, 1, "#7a4434"], [18, -4.6, 18, 2, 0.8, "#6a6056"], [0, -3, 9, -3, 0.4, "#a89e90"], [4, 1.6, 7, 4, 0.6, "#5fae3a"], [7, 4, 12, 2, 0.6, "#5fae3a"], [12, -3, 14, 0.6, 0.6, "#5fae3a"], [6, 4, 6, 4.6, 0.7, "#9ad84a"]]);
/** Asa de morcego erguida: três dedos que partem do ombro e a pele esticada entre eles. `open` de 0 a 2 abre a asa. */
function batWing(b: Brush, x: number, y: number, open: number, c: string, rib: string) {
  const wrist: Pt = [x - 7 - open, y - 11 - open * 3], tip: Pt = [x - 20 - open * 3, y - 14 - open * 4], mid: Pt = [x - 21 - open * 2, y - 2 - open * 4], low: Pt = [x - 15 - open, y + 8 - open * 4];
  b.poly([[x + 1, y - 1], [wrist[0] + 1, wrist[1] - 1], [tip[0] - 1, tip[1] - 1], [x - 16 - open * 2, y - 6 - open * 3], [mid[0] - 1, mid[1]], [x - 14 - open, y + 1 - open * 3], [low[0] - 1, low[1] + 1], [x - 7, y + 4], [x + 1, y + 8]], "#140d18", true);
  b.poly([[x, y], wrist, tip, [x - 15 - open * 2, y - 6 - open * 3], mid, [x - 13 - open, y - open * 3], low, [x - 7, y + 3], [x, y + 6]], c);
  b.limb(x, y, ...wrist, 1, 0.8, `!${rib}`); for (const p of [tip, mid, low]) b.limb(...wrist, ...p, 0.5, 0.4, `!${rib}`); b.box(wrist[0], wrist[1] - 2, 1, 2, "#efe6cc");
}
const ivyRig: Rig = {
  hip: 16, sh: 26, w: 6, hw: 4, leg: 2.6, arm: 2.2, body: "#ddd2b4", sleeve: "#ddd2b4", fore: "#55803a", hand: "#ddd2b4", pants: "#7c2c4c", shin: "#7c2c4c", shoe: "#cfc4a6",
  // gárgula: boina vinho, cabelo preto comprido, olho amarelo e focinho curto com um sorriso de dentes
  head: { y: 1, rows: ["...vvvvv....", "..vVVvvvvv..", ".vVvvvvvvvv.", ".hhvvvvvvvvv", ".hhhhsssss..", ".hhhkkskkk..", ".hhsykssyks.", ".hhssssssSnn", ".hhssssssssn", ".hhhskwkwkw.", ".hhh.sssss..", ".hh....ss..."], bare: ["...hhhhh....", "..hhhhhhhh..", ".hhhhhhhhhh.", ".hhhhhhhhhh.", ".hhhhsssss..", ".hhhkkskkk..", ".hhsykssyks.", ".hhssssssSnn", ".hhssssssssn", ".hhhskwkwkw.", ".hhh.sssss..", ".hh....ss..."], colors: { v: "#7c2438", V: "#c0586c", h: "#1d1a24", s: "#e2d8bc", S: "#fbf4de", y: "#ffcf2a", k: "#3a2a2c", n: "#a08c78", w: "#ffffff" } },
  near: [9, 6], far: [8, 6], grip: 9, aim: 0.1,
  pack: (b, p) => { batWing(b, -3 + p.x, p.sh + 3, p.flare / 4 + (p.sway > 0 ? 0.3 : 0), "#d0c096", "#8a7250"); },
  // cauda comprida com ponta de lança, coberta de folhas
  back: (b, p) => { const s = p.sway; b.limb(-2 + p.x, p.hip, -9 + s * 0.5, p.hip + 8, 1.6, 1.2, "#b9ae90", true); b.limb(-9 + s * 0.5, p.hip + 8, -18 + s, p.hip + 7, 1.2, 0.7, "#b9ae90", true); for (const [u, v] of [[-8, 5], [-12, 6], [-15, 5]]) b.box(u + s, p.hip + v, 2, 2, "#5a8a3a"); b.poly([[-17 + s, p.hip + 5], [-20 + s, p.hip + 2], [-26 + s, p.hip + 4], [-20 + s, p.hip + 9], [-17 + s, p.hip + 8]], "#140d18", true); b.poly([[-18 + s, p.hip + 6], [-20 + s, p.hip + 3], [-24 + s, p.hip + 5], [-20 + s, p.hip + 8]], "#5a7a44"); },
  // orelhas grandes e pontudas, rosadas por dentro
  hat: (b, p) => { const x = p.x, y = p.sh; b.poly([[x + 6, y - 7], [x + 15, y - 13], [x + 10, y - 4]], "#140d18", true); b.poly([[x + 7, y - 7], [x + 13, y - 11], [x + 9, y - 5]], "#b9ae90", true); b.poly([[x - 1, y - 2], [x - 1, y - 8], [x - 13, y - 13], [x - 9, y - 5]], "#140d18", true); b.poly([[x - 1, y - 3], [x - 2, y - 7], [x - 11, y - 11], [x - 8, y - 6]], "#ddd2b4", true); b.poly([[x - 2, y - 4], [x - 3, y - 6], [x - 9, y - 9], [x - 7, y - 6]], "#a87a70", true); },
  chest: (b, p) => { b.box(-3 + p.x, p.sh, 1, 9, "#6a2438"); b.box(3 + p.x, p.sh, 1, 9, "#6a2438"); b.box(0 + p.x, p.sh + 3, 2, 1, "#b3a888"); b.box(0 + p.x, p.sh + 6, 2, 1, "#b3a888"); belt(b, p, 5, "#5c1a30", "#c9a24a"); },
  // calça bufante presa no tornozelo por folhas
  low: (b, p) => { b.ball(3 + p.x * 0.4, p.hip + 5, 3.8, 5, "#642340"); b.ball(-3 + p.x * 0.4, p.hip + 5, 3.8, 5, "#8a3456"); },
  gun: (b, x, y, a, p) => { if (p.tag !== "vine") ivyGun(b, x, y, a); },
};
const LEAF = "#8ae04a";
/** Cipó de luz rente ao chão, com folhas, crescendo de quem cura até o aliado. */
function vine(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, grow: number, k: number, a: number) {
  const n = Math.max(6, Math.round(Math.abs(x1 - x0) / 2));
  for (let i = 0; i <= n * grow; i++) { const q = i / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q - Math.abs(Math.sin(q * 9)) * 7 * Math.sin(q * Math.PI); dot(g, x - 1, y - 1, 3, 3, "#2f6a2a", a); dot(g, x - 1, y - 1, 2, 1, i % 6 === Math.floor(k * 40) % 6 ? "#f0ffd0" : LEAF, a); if (i % 7 === 3) { dot(g, x - 2, y - 5, 4, 2, "#6ac03a", a); dot(g, x - 1, y - 6, 2, 1, "#c8ff8a", a); } if (i % 14 === 10) dot(g, x - 1, y - 4, 3, 3, "#ff8ab8", a); }
}
export const ivy: HeroArt = hero({
  rig: ivyRig, tall: 37, wide: 10, muzzle: muzzleOf(ivyRig, 19, [11, 3]),
  idle: [{ dy: 1 }, { dy: 1, flare: 2 }, { dy: 2 }, { dy: 2 }], ...fire(ivyRig, 10, 0.0735, 0.08, 1),
  // ajoelha, encosta a mão no chão e o cipó sai dela até cada aliado
  cast: [{ dy: 5, flare: 2, spread: 2, tag: "vine", near: [8, 8], far: [6, 8] }, { dy: 9, flare: 4, spread: 4, tag: "vine", near: [11, 13], far: [6, 8], lean: 2 }, ...[0, 1, 2, 3].map((i): Pose => ({ dy: 9, flare: 4 + (i % 2) * 3, spread: 4, tag: "vine", near: [11, 13], far: [8, 4], lean: 2 })), ...[0, 1, 2].map((i): Pose => ({ dy: 0, flare: 7 - (i % 2) * 2, tag: "vine", near: [6, -9], far: [8, -8], head: [0, -1] })), { dy: 1, flare: 2 }],
  special: { frames: 0, time: 1.7, hit: 0.95 },
  shoot(fx, from, to) { bullet(fx, from, to, "#d6f59a", { n: 10, gap: 0.0735, spread: 4, flash: 3 }); casings(fx, from, 10, 0.0735); },
  begin(fx, { self, pals }) { fx.paint(1.65, (g, k) => { const s = self(), t = k * 1.65, grow = Math.min(1, Math.max(0, (t - 0.3) / 0.6)), a = Math.min(1, (1 - k) * 6); if (!grow) return; fx.glow(g, s.x + 10, s.ground, 30, LEAF, 0.6 * a); for (const p of pals()) if (p.id !== s.id) vine(g, s.x + 8, s.ground - 1, p.x, p.ground - 1, grow, k, a); }, "under"); },
  strike(fx, self, _foes, _main, pals) {
    for (const p of pals) {
      fx.burst(p.x, p.ground - 8, LEAF, 12, 60);
      // folhas subindo em espiral e dois ramos abraçando o aliado
      fx.paint(0.85, (g, k) => { const a = Math.min(1, (1 - k) * 3), up = Math.min(1, k * 2.4), h = (p.ground - p.y) * 1.9; fx.glow(g, p.x, p.y, 34, LEAF, 0.55 * a); for (const d of [0, Math.PI]) for (let i = 0; i < 26 * up; i++) { const q = i / 26, t = q * 8 + d; dot(g, p.x + Math.cos(t) * 12, p.ground - q * h, 2, 2, Math.sin(t) > 0 ? "#4d8a3a" : "#8ad04a", a); if (i % 5 === 2) dot(g, p.x + Math.cos(t) * 15, p.ground - q * h - 1, 3, 2, "#c8ff8a", a); } });
    }
    heal(fx, pals, "#b8ff7a"); ring(fx, self.x, self.ground, 60, LEAF);
  },
});

// ---------- Bebop ----------

const RAY = "#4ab8ff";
/** Garfo de duas pontas de metal: corpo âmbar e o raio nascendo entre elas. */
const fork = (tip: string, tip2: string) => sculpt([[-3, 0, 3, 0, 2.8, "#d8432a"], [-2, -2, 2, -2, 0.6, "#ff8a62"], [3, 0, 6, 0, 2.2, "#f0b030"], [6, -2.6, 9, -3.8, 1.1, "#8a8894"], [9, -3.8, 16, -3, 1, "#a8a6b4"], [6, 2.6, 9, 3.8, 1.1, "#6a6876"], [9, 3.8, 16, 3, 1, "#8a8894"], [14, -3, 16, -2.6, 0.9, tip], [14, 3, 16, 2.6, 0.9, tip2], [-2, 3, 5, 3, 0.5, "#2a2730"]]);
const forkOff = fork("#ffa03a", RAY), forkOn = fork("#ffffff", "#ffffff"), forkMax = fork("#f0d0ff", "#f0d0ff");
const HYPER = "#a83aff";
/** Bola de demolição cheia de pregos, com o número pintado. */
const wreck = (b: Brush, x: number, y: number) => {
  for (let i = 0; i < 12; i++) { const a = i * 0.524; b.limb(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a) * 8.4, y + Math.sin(a) * 8.4, 1, 0.5, "!#6a5650"); }
  b.ball(x, y, 6.6, 6.6, "#5c4a48", true); b.ball(x + 0.5, y - 0.5, 3.4, 3.4, "!#c8bcb0"); for (const [dx, dy, w, h] of [[-1, -3, 3, 1], [1, -2, 1, 1], [0, -1, 2, 1], [-1, 0, 1, 1], [-1, 1, 3, 1]]) b.box(x + dx, y + dy, w, h, "#d8303a");
};
const bebopRig: Rig = {
  hip: 13, sh: 25, w: 7, hw: 4.6, leg: 2.4, arm: 2.7, reach: 20, body: "#d8432a", sleeve: "#8a8c98", fore: "#4a4652", hand: "#c8402a", pants: "#8a93a0", shin: "#d8432a", shoe: "#6b4a34", shoeW: 7,
  // cabeça pequena e redonda: cúpula laranja, um olho grande de um lado e a peça de dois olhos do outro
  head: { x: 2, y: 0, rows: ["...a...a...", "...awrra...", "..wwooooo..", ".wwoooooOo.", ".wooooooooo", ".okkkoodddd", ".kGGGkddGGd", ".kGWGkddGWd", ".okkkoodddd", "..oorrodGd.", "..k.jjjjd..", "....jJjj...", "....kkkk..."], bare: ["...........", "....wrr....", "..wwooooo..", ".wwoooooOo.", ".wooooooooo", ".okkkoodddd", ".kGGGkddGGd", ".kGWGkddGWd", ".okkkoodddd", "..oorrodGd.", "..k.jjjjd..", "....jJjj...", "....kkkk..."], colors: { a: "#8a93a0", w: "#f4e8d8", r: "#c03a2a", o: "#e08a34", O: "#ffc070", k: "#3a2420", d: "#5a5a34", G: "#3affc8", W: "#eafff6", j: "#d87a30", J: "#ffb45a" } },
  near: [-8, 16], far: [9, 6], aim: 0.05,
  pack: (b, p) => { b.ball(-7 + p.x, p.hip - 1, 3, 3.6, "#2fae5a", true); b.box(-8 + p.x, p.hip - 2, 2, 1, "#c8ff9a"); },
  // barril do peito, com rebites e a grade escura da barriga
  chest: (b, p) => { b.ball(1 + p.x, p.sh + 5.5, 8, 6, "#d8432a", true); b.ball(5 + p.x, p.sh + 5, 2.4, 2.4, "#f0d8a0"); b.box(4 + p.x, p.sh + 5, 3, 1, "#8a5a34"); b.box(-3 + p.x, p.sh + 1, 8, 2, "#4a4652"); b.poly([[-2 + p.x, p.sh + 9], [6 + p.x, p.sh + 9], [5 + p.x, p.hip], [-2 + p.x, p.hip]], "#6a6876"); b.box(0 + p.x, p.sh + 11, 4, 1, "#2a2730"); for (const [u, v] of [[-5, 4], [-4, 9], [8, 9]]) b.box(u + p.x, p.sh + v, 1, 1, "#ffb090"); },
  // calção cáqui largo amarrado com corda
  low: (b, p) => { b.poly([[-7 + p.x, p.hip - 1], [7 + p.x, p.hip - 1], [9 + p.sway * 0.4, p.hip + 8], [1, p.hip + 7], [0, p.hip + 5], [-1, p.hip + 7], [-9 + p.sway * 0.4, p.hip + 8]], "#c0a270"); b.box(-7 + p.x, p.hip - 1, 14, 2, "#6b4a2a"); b.limb(2 + p.x, p.hip, 3 + p.sway, p.hip + 9, 0.6, 0.6, "!#6b4a2a"); b.ball(7 + p.x, p.hip + 3, 2, 2.8, "#f0a030"); for (let i = 0; i < 3; i++) b.box(-6 + i, p.hip + 2 + i * 2, 4, 1, "#8a3a34"); },
  // ombreira amarela do lado da arma e a placa vermelha enorme do lado da bola
  front: (b, p) => { b.ball(9 + p.x, p.sh + 4, 3.2, 2.8, "#f0b030", true); const x = -9 + p.x, y = p.sh - 1; b.poly([[x - 8, y - 4], [x - 4, y - 8], [x + 6, y - 8], [x + 9, y - 4], [x + 8, y + 5], [x + 4, y + 4], [x + 1, y + 6], [x - 4, y + 5], [x - 8, y + 7]], "#1f0c0a", true); b.poly([[x - 7, y - 3], [x - 3, y - 7], [x + 5, y - 7], [x + 8, y - 3], [x + 7, y + 4], [x + 3, y + 3], [x, y + 5], [x - 4, y + 4], [x - 7, y + 6]], "#e84a2c"); b.box(x - 3, y - 6, 8, 1, "#ff9a78"); b.ball(x - 1, y - 1, 2.6, 2.6, "#a8a6b8"); b.box(x - 1, y - 1, 1, 1, "#4a4652"); for (const [u, v] of [[-6, 2], [5, -4], [5, 1]]) b.box(x + u, y + v, 2, 2, "#c8c6d8"); b.box(x - 5, y - 10, 2, 3, "#8a8894"); b.box(x + 2, y - 10, 2, 3, "#8a8894"); if (p.f % 4 === 1) { b.box(x - 5, y - 13, 2, 2, "#dfe6ee"); b.box(x - 7, y - 15, 2, 2, "#b8c0cc"); } },
  farItem: (b, x, y, p) => (p.tag === "open" ? forkOn : p.tag === "max" ? forkMax : forkOff)(b, x, y, p.aim),
  gun: (b, x, y, _a, p) => { b.limb(-9 + p.x, p.sh + 4, x - 1, y, 3, 2.8, "#8a8c98", true); b.ball(x, y - 3, 3.2, 2.6, "#e84a2c", true); wreck(b, x - (x < 0 ? 1 : 0), y + 4); },
};
const drift = (i: number, o: Pose = {}): Pose => ({ tag: "max", spread: -1, sway: i % 2 ? 2 : -1, dy: i % 2, far: [10, 8], aim: 0.55, near: [-9, 13], ...o });
export const bebop: HeroArt = hero({
  rig: bebopRig, tall: 36, wide: 14, muzzle: [31, -17], idle: [{}, { head: [1, 0], sway: 1 }, { head: [1, 1], dy: 1 }, { head: [0, 1], sway: -1 }],
  ...volley<Pose>(8, 0.1, { ready: { far: [10, 6], aim: 0, tag: "open" }, shot: [{ far: [9, 5], aim: 0, tag: "open", lean: -1 }, { far: [10, 5], aim: 0, tag: "open" }], end: {} }),
  // gancho com a bola de demolição
  close: [{ lean: -2, near: [-13, 12] }, { lean: -5, near: [-17, 4], spread: 1 }, { lean: 5, near: [18, 0], spread: 5 }, { lean: 6, near: [17, 3], spread: 5 }, { lean: 2, near: [2, 14], spread: 2 }, {}],
  // sobe com os jatos dos pés, carrega lá em cima e varre o chão com o feixe roxo
  cast: [{ dy: 3, spread: 2, far: [8, 8] }, { dy: -1, spread: -1, far: [9, 8], aim: 0.3, tag: "max" }, ...[0, 1, 2, 3, 4].map((i) => drift(i)), ...[0, 1, 2, 3, 4].map((i) => drift(i, { lean: -3, aim: 0.5, far: [9 - (i % 2), 7] })), drift(0, { tag: "" }), { dy: 3, spread: 3 }],
  special: { frames: 0, time: 2.1, hit: 1.1 },
  travel: (t) => { const k = t < 0.15 ? 0 : t < 0.6 ? smooth((t - 0.15) / 0.45) : t < 1.72 ? 1 : 1 - smooth((t - 1.72) / 0.34); return { x: (t > 1.1 && t < 1.7 ? -5 * Math.min(1, (t - 1.1) * 4) : 0) * k, y: 44 * k + Math.sin(t * 7) * 2 * k }; },
  // feixe contínuo enquanto segura o gatilho
  shoot(fx, from, to) { fx.paint(0.8, (g, k) => { const a = Math.min(1, (1 - k) * 8), w = Math.sin(k * 90) * 1.5; line(g, from.x, from.y + 1, to.x, to.y + w, 3, "#ff8a2a", 0.55 * a); line(g, from.x, from.y + 1, to.x, to.y + w, 1, "#fff0c0", a); for (let i = 0; i < 4; i++) { const q = (k * 6 + i / 4) % 1; dot(g, from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q + Math.sin(q * 20 + k * 40) * 3, 2, 1, RAY, a); } fx.glow(g, from.x, from.y, 16, "#ff9a3a", 0.8 * a); fx.glow(g, to.x, to.y, 18, "#ff9a3a", a); }); repeat(fx, 6, 0.13, () => fx.burst(to.x, to.y, "#ffb06a", 3, 50)); },
  punch(fx, _from, to) { boom(fx, to.x - 6, to.y, 11, "#ffb06a"); ring(fx, to.x, to.ground, 28, "#ffd9a0", 0.3); fx.toss(to.id, 10, 3, 0.3); fx.shake(0.18); },
  begin(fx, { self }) {
    dim(fx, 2, "#12062a", 0.5); charge(fx, self, 1.1, HYPER, { r: 32, dx: 30, dy: 10 });
    fx.paint(1.85, (g, k) => { const s = self(), y = s.y + 19; if (s.ground - y < 4) return; for (const d of [-5, 4]) { const h = 9 + ((k * 90 + d) % 5); for (let i = 0; i < h; i++) dot(g, s.x + d - (1 - i / h) * 2, y + i, Math.max(1, Math.round((1 - i / h) * 5)), 1, i < h * 0.4 ? "#ffffff" : i < h * 0.7 ? "#e0a0ff" : HYPER, 1 - (i / h) * 0.7); fx.glow(g, s.x + d, y + 4, 13, HYPER, 0.6); } });
  },
  strike(fx, self, foes, main) {
    const all = (foes.length ? foes : main ? [main] : []).slice().sort((a, b) => a.x - b.x), near = all[0]?.x ?? self.x + 70, end = (all.at(-1)?.x ?? near) + 14, ground = (main ?? self).ground - 2;
    fx.shake(0.6);
    fx.paint(0.6, (g, k) => { const x0 = self.x + 28 - 5 * Math.min(1, k * 3), y0 = self.y + 13, x1 = Math.max(self.x + 46, near - 8 + (end - near + 8) * Math.min(1, k * 1.35)), a = Math.min(1, (1 - k) * 4); ray(fx, g, x0, y0, x1, ground, (fx.calm ? 15 : 15 + Math.sin(k * 60) * 2) * (k < 0.1 ? k * 10 : 1), HYPER, a); oval(g, x1, ground, 16 + (k * 60) % 6, 5, "#f0d0ff", 0.8 * a, 2); });
    fx.paint(1, (g, k) => { for (let x = near - 10; x < end; x += 5) dot(g, x, ground + 1 + ((x * 7) % 3), 5, 2, x % 2 ? "#e08aff" : HYPER, 0.8 * (1 - k)); }, "under");
    repeat(fx, 5, 0.11, (i) => { const x = near + (end - near) * (i / 4); fx.burst(x, ground - 4, i % 2 ? "#e0a0ff" : HYPER, 9, 100); fx.shake(0.3); });
    for (const f of all) fx.toss(f.id, 8, 5, 0.5);
  },
});

// ---------- Silver ----------

/** Escopeta preta de alavanca, com madeira na coronha e no apoio. */
const lever = sculpt([[-8, 3, -2, 0, 1.7, "#8a4a28"], [0, 2.4, 4, 4, 0.5, "#c9ced8"], [-2, -1, 7, -1, 2, "#3f3c4a"], [7, -2, 20, -2, 1.2, "#5c5968"], [7, 0.4, 18, 0.4, 0.8, "#3f3c4a"], [9, 0.6, 14, 0.6, 1.2, "#9a5a32"], [-1, -3, 19, -3, 0.4, "#8f8c9c"]]);
const silverRig: Rig = {
  hip: 16, sh: 26, w: 6.6, hw: 4.6, leg: 2.6, arm: 2.7, body: "#1f1c26", sleeve: "#c4682e", fore: "#f0c8ac", hand: "#f0c8ac", pants: "#4a6a94", shin: "#4a6a94", shoe: "#6b4830", shoeW: 6,
  head: { x: -2, y: 1, rows: ["...hhhhhh....", "..hhHHhhhh...", ".hhHHhhhhhh..", "ehhHhhhhhhhh.", "eehhhhhhhhhh.", "heehhhsssss..", "hhhhhkssksk..", "hhhhhwsswsw..", "hhhhhssssss..", "hhhhhssmmw...", "hhhhh.sss....", "hhhkkkkk.....", "hhh.........."], colors: { h: "#e8dec6", H: "#fffaf0", e: "#a87a5a", s: "#f0c8ac", k: "#1a1620", w: "#ffffff", m: "#a04a44" } },
  near: [9, 5], far: [8, 6], grip: 9, aim: 0.1,
  back: (b, p) => { b.limb(-4 + p.x, p.hip, -12 + p.sway, p.hip + 2, 2, 3, "#e4d6b0", true); b.limb(-12 + p.sway, p.hip + 2, -17 + p.sway * 2, p.hip - 5, 3, 1.4, "#e4d6b0", true); b.poly([[-7 + p.x, p.sh - 2], [1 + p.x, p.sh - 2], [-3 + p.x, p.sh + 11], [-9 + p.x - p.sway * 0.5, p.sh + 12]], "#d4c8ac"); b.ball(-6 + p.x, p.sh - 3, 4.4, 5, "#dcd2b8", true); b.limb(-7 + p.x, p.sh, -10 + p.x - p.sway, p.sh + 9, 3.4, 1.6, "#dcd2b8", true); },
  chest: (b, p) => { b.poly([[-7 + p.x, p.sh], [-2 + p.x, p.sh - 1], [-2 + p.x, p.hip - 1], [-6 + p.x, p.hip - 1]], "#c4682e"); b.box(5 + p.x, p.sh, 2, 9, "#c4682e"); b.ball(-4 + p.x, p.sh, 3, 1.8, "#efe4c4"); b.ball(4 + p.x, p.sh, 2.6, 1.6, "#efe4c4"); belt(b, p, 5, "#3a2418", "#c9ced8"); b.box(-4 + p.x, p.hip + 2, 3, 1, "#c9ced8"); b.box(1 + p.x, p.hip + 3, 2, 1, "#f0c8ac"); },
  gun: lever,
};
const wolfRig: Rig = {
  hip: 17, sh: 30, w: 9.4, hw: 5.4, leg: 3.4, arm: 3.2, reach: 20, body: "#ddd0bc", sleeve: "#ddd0bc", fore: "#7a685c", hand: "#40363a", pants: "#46618c", shin: "#7a685c", shoe: "#40363a", shoeW: 8,
  // cabeça de lobo de perfil: orelhas para trás, sobrancelha fechada, olho âmbar e focinho comprido mostrando os dentes
  head: { x: 7, y: 2, rows: [".dd...dd.........", ".dpd..ddd........", ".dppd.dppd.......", "..dpHddpHhd......", ".HHHHHHHhhh......", "HHHHHHhhhhkk.....", "HHHhhhhhhkyyhh...", "HHhhhhhhhhkhhhhh.", "HHhhhhhhhhhhhhhnn", "HHhhhhhhwhwhwhhnn", "HHhhhhhmwmmmwmw..", "HHhhhhhmmmrrr....", "HHHhhhhhwmwmw....", ".HHHhhhhhhhh.....", "..HHHHhhh........"], colors: { h: "#ddd0bc", H: "#fbf4e6", d: "#5a4c4a", p: "#c08a7a", y: "#ffb52a", k: "#33262a", n: "#17141c", w: "#ffffff", m: "#5c1420", r: "#d85a5a" } },
  near: [9, 12], far: [10, 11],
  // cauda enorme de pelo claro
  back: (b, p) => { const s = p.sway; b.limb(-4 + p.x, p.hip, -13 + s, p.hip + 4, 2.6, 4.6, "#e8dcc8", true); b.limb(-13 + s, p.hip + 4, -21 + s * 1.5, p.hip - 2, 4.6, 3.4, "#f4ead8", true); b.poly([[-23 + s * 1.5, p.hip + 1], [-31 + s * 2, p.hip - 9], [-19 + s * 1.5, p.hip - 5]], "#e8b8a0"); },
  // tufos da nuca, que emendam a cabeça na juba
  hat: (b, p) => { const x = p.x, y = p.sh; b.poly([[x - 1, y - 9], [x - 7, y - 9], [x - 5, y - 6], [x - 11, y - 5], [x - 7, y - 2], [x - 12, y + 1], [x - 6, y + 3], [x + 1, y + 5], [x + 5, y + 2], [x, y - 1]], "#140d18", true); b.poly([[x, y - 8], [x - 5, y - 8], [x - 4, y - 5], [x - 9, y - 4], [x - 5, y - 1], [x - 10, y + 1], [x - 5, y + 2], [x + 1, y + 4], [x + 3, y + 2], [x - 1, y - 1]], "#fbf4e6"); b.box(x - 4, y - 3, 3, 1, "#ddd0bc"); b.box(x - 5, y + 1, 4, 1, "#ddd0bc"); },
  // peito claro, short jeans e o que sobrou da jaqueta
  chest: (b, p) => { b.ball(3 + p.x, p.sh + 6, 4.6, 5.6, "#fbf4e6"); for (const [u, v] of [[0, 11], [3, 12], [6, 11]]) b.box(u + p.x, p.sh + v, 1, 2, "#fbf4e6"); b.poly([[-9 + p.x, p.sh + 2], [-5 + p.x, p.sh + 1], [-3 + p.x, p.sh + 8], [-5 + p.x, p.sh + 11], [-7 + p.x, p.sh + 8], [-8 + p.x, p.sh + 12]], "#b8602c"); belt(b, p, 6, "#3a2418", "#c9ced8"); },
  low: (b, p) => { b.poly([[-7 + p.x * 0.6, p.hip], [7 + p.x * 0.6, p.hip], [7 + p.x * 0.4, p.hip + 5], [2, p.hip + 6], [0, p.hip + 4], [-3, p.hip + 6], [-7 + p.x * 0.4, p.hip + 5]], "#46618c"); },
  // juba espessa em tufos sobre o ombro
  front: (b, p) => { const x = p.x, y = p.sh; for (const [u, v, r] of [[-7, 1, 4], [-3, -2, 4.4], [2, 1, 3.4]]) b.ball(u + x, y + v, r, r * 0.9, "#f4ead8"); for (const [u, v] of [[-10, 3], [-7, 5], [-3, 4], [1, 4]]) b.poly([[u - 1 + x, y + v - 2], [u + 2 + x, y + v - 2], [u - 1 + x, y + v + 3]], "#e8dcc8", true); },
  gun: (b, x, y, a) => { const p = turned(x, y, a); for (const v of [-2, 0, 2]) b.limb(...p(1, v), ...p(5, v + 0.5), 0.8, 0.4, "!#17141c"); },
  farItem: (b, x, y) => { for (const v of [-2, 0, 2]) b.limb(x + 1, y + v, x + 5, y + v, 0.8, 0.4, "!#17141c"); },
};
const wolf = (o: Pose) => (b: Brush) => figure(b, wolfRig, o);
export const silver: HeroArt = hero({
  rig: silverRig, tall: 37, wide: 11, muzzle: muzzleOf(silverRig, 19, [11, 3]),
  far: [{ near: [10, 4], aim: 0.03 }, { near: [11, 3], aim: 0 }, { near: [8, 3], aim: 0, lean: -2 }, { near: [7, 2], aim: -0.6, lean: -2 }, { near: [8, 4], aim: -0.8, lean: -1 }, {}],
  close: [{ lean: -2, near: [6, 6] }, { lean: -4, near: [5, 6], aim: -0.6, kick: [8, -9] }, { lean: -5, near: [4, 5], aim: -0.8, kick: [18, -14] }, { lean: -5, near: [4, 5], aim: -0.8, kick: [17, -13] }, { lean: -3, near: [6, 5], aim: -0.4, kick: [9, -5] }, {}],
  cast: [{ dy: 4, lean: 3, near: [3, 8], aim: 0.9, spread: 2 }, { dy: 6, lean: 4, near: [2, 8], aim: 1, spread: 3, tint: (c) => mix(c, "#fff6d8", 0.35) }, wolf({ dy: 7, near: [6, 12], far: [6, 12] }), wolf({ dy: -1, lean: -3, head: [-2, -3], near: [-6, 10], far: [4, 10], aim: 1 }), wolf({ dy: -1, lean: -3, head: [-2, -4], near: [-7, 9], far: [5, 9], aim: 1 }), wolf({ dy: 3, lean: 5, phase: 0.2, near: [2, 11] }), wolf({ dy: 1, lean: 6, near: [15, 7], far: [4, 8], spread: 6, aim: 0.1 }), wolf({ dy: 2, lean: 6, near: [2, 11], far: [16, 7], spread: 6 }), wolf({ dy: 1, lean: 6, near: [16, 9], far: [4, 8], spread: 6, aim: 0.2 }), wolf({ dy: 2, lean: 6, near: [2, 11], far: [16, 5], spread: 6 }), { dy: 4, lean: 2, near: [4, 8], aim: 0.8, tint: (c) => mix(c, "#fff6d8", 0.35) }, { dy: 1 }],
  special: { frames: 0, time: 2.05, hit: 1.05 }, travel: dash(0.82, 1.03, 1.65, 1.95, 2, 10),
  shoot(fx, from, to) { pellets(fx, from, to, "#ffe0a0", { n: 7, spread: 13, flash: 8 }); },
  punch(fx, _from, to) { boom(fx, to.x - 7, to.y + 2, 6, "#ffe2b0", "#ffffff"); fx.toss(to.id, 10, 2, 0.35); fx.shake(0.1); },
  begin(fx, { self }) { fx.paint(1, (g, k) => { const s = self(), a = Math.min(1, k * 4, (1 - k) * 4); fx.glow(g, s.x - 6, s.y - 34, 44, "#dfe8ff", 0.6 * a); oval(g, s.x - 6, s.y - 34, 15, 15, "#eef2ff", 0.9 * a); oval(g, s.x - 10, s.y - 38, 3, 3, "#c4cce4", 0.9 * a); oval(g, s.x - 1, s.y - 30, 2, 2, "#c4cce4", 0.9 * a); }, "under"); when(fx, 0.32, () => { const s = self(); fx.burst(s.x, s.y, "#e4d6b0", 20, 80); }); },
  strike(fx, _self, foes, main) { fx.shake(0.3); const all = foes.length ? foes : main ? [main] : []; for (let i = 0; i < 4; i++) for (const f of all) { slash(fx, f.x + 4, f.y, 22, "#fff0c8", { wait: i * 0.14, n: 3, w: 2, up: i % 2 === 1 }); if (i) when(fx, i * 0.14, () => fx.burst(f.x, f.y, "#e4d6b0", 4, 60)); } },
});

// ---------- Mina ----------

/** Pistolinha prateada: cão em forma de asa de morcego e cabo vermelho. */
const minaGun = sculpt([[-1, 0, -2, 3, 1.2, "#d8243e"], [0, -1, 3, -1, 1.4, "#aeb6c6"], [3, -1.6, 8, -1.6, 0.8, "#eef2f8"], [1, -2.4, 7, -2.4, 0.3, "#ffffff"], [-1, -2.6, -2.4, -5, 0.5, "#8a93a6"], [-2.4, -5, -4, -2.8, 0.4, "#8a93a6"]]);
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
  hip: 19, sh: 28, w: 5.6, hw: 4, leg: 1.9, arm: 2.1, body: "#26305c", sleeve: "#26305c", fore: "#c8203a", hand: "#d83048", pants: "#1a1722", shoe: "#1a1722", shoeW: 4,
  head: { rows: ["...kkkkk...", "..kkKKkkk..", ".kkKkkkkkk.", ".kkkkkkkkk.", ".kkkksskss.", ".kkkesssess", ".dkkwsssws.", ".rdkssssss.", ".rrdssrrs..", "..rr.sss..."], colors: { k: "#3a1c22", K: "#7a4244", d: "#6e1830", r: "#c8203a", s: "#f6e2da", e: "#c8203a", w: "#ffffff" } },
  near: [10, 5], far: [-7, 1], aim: 0.05,
  pack: (b, p) => { if (p.tag === "") brolly(b, -5 + p.x, p.sh + 3, -2.35 + p.sway * 0.05); },
  low: (b, p) => { const s = p.sway, y = p.hip; b.poly([[-5 + p.x, y - 2], [5 + p.x, y - 2], [9 + s, y + 9], [6 + s, y + 6], [3 + s, y + 10], [0 + s, y + 6], [-4 + s, y + 10], [-6 + s, y + 6], [-10 + s - p.flare, y + 9]], "#1d1a28"); b.box(2 + s, y + 6, 2, 3, "#c8203a"); b.box(-5 + s, y + 6, 2, 3, "#c8203a"); },
  chest: (b, p) => { b.ball(-4 + p.x, p.sh + 2, 2.8, 2.4, "#2f3c70"); b.ball(4 + p.x, p.sh + 2, 2.6, 2.2, "#2f3c70"); b.box(0 + p.x, p.sh + 2, 1, 6, "#e0b04a"); belt(b, p, 4, "#c8203a"); },
  gun: (b, x, y, a, p) => (p.tag === "cut" ? closed(b, x, y, a) : p.tag === "open" || p.tag === "para" ? brolly(b, x, y, a) : p.tag === "fold" ? closed(b, x, y, a) : minaGun(b, x, y, a)),
};
export const mina: HeroArt = hero({
  rig: minaRig, tall: 39, wide: 9, muzzle: muzzleOf(minaRig, 8, [12, 3]), ...fire(minaRig, 3, 0.25, 0.3, 1), close: swing({ tag: "cut", far: [-3, 7] }),
  // ergue o guarda-chuva, ele abre e a leva para cima; lá do alto os morcegos descem
  cast: [{ dy: 3, near: [5, 5], aim: -1, tag: "fold", far: [2, 8] }, { dy: 1, near: [5, -9], aim: -1.5, tag: "fold", far: [2, 8], head: [0, -1] }, { dy: -1, near: [5, -13], aim: -1.57, tag: "para", far: [-4, 8], spread: -1 }, ...[0, 1, 2].map((i): Pose => ({ near: [5, -14], aim: -1.57 + (i - 1) * 0.06, tag: "para", far: [-6, 6], spread: -1 + (i % 2), sway: i - 1, kick: [-3 - i, -4] })), ...[0, 1, 2, 3, 4, 5].map((i): Pose => ({ near: [5, -14], aim: -1.57 + (i % 2 ? 0.07 : -0.07), tag: "para", far: [12, 3 + (i % 2)], spread: i % 2, sway: i % 2 ? 2 : -1, flare: 3, lean: 1, kick: [-6, -5 + (i % 2)] })), { near: [5, -13], aim: -1.5, tag: "para", far: [-4, 7], spread: -1 }, { dy: 2, near: [6, 6], aim: 0.5, tag: "fold", far: [2, 8] }],
  special: { frames: 0, time: 2.1, hit: 1.15 },
  travel: (t) => { const k = t < 0.3 ? 0 : t < 0.85 ? smooth((t - 0.3) / 0.55) : t < 1.6 ? 1 : 1 - smooth((t - 1.6) / 0.44); return { x: 5 * k + Math.sin(t * 4) * 2 * k, y: 42 * k + Math.sin(t * 6) * 3 * k }; },
  shoot(fx, from, to) { bullet(fx, from, to, "#ff9aac", { n: 3, gap: 0.25, spread: 1.5, tail: 16 }); },
  punch(fx, _from, to) { slash(fx, to.x + 2, to.y, 19, "#ff4a62"); fx.burst(to.x, to.y, "#ff4a62", 7, 55); },
  begin(fx, { self, foes, target }) {
    dim(fx, 2, "#1c0410", 0.55); fx.paint(1.9, (g, k) => { const s = self(), a = Math.min(1, k * 4, (1 - k) * 5); oval(g, s.x - 6, s.ground - 74, 25, 25, "#a8182e", 0.9 * a); oval(g, s.x - 9, s.ground - 77, 20, 20, "#d83048", 0.8 * a); fx.glow(g, s.x - 6, s.ground - 74, 52, "#ff3a52", 0.4 * a); }, "under");
    // bando saindo da saia e do guarda-chuva, de cima para baixo, cada um em um inimigo
    later(fx, 0.72, 1, (g, k) => { const s = self(), list = foes().length ? foes() : [target()].filter((t) => !!t); if (!list.length) return; for (let i = 0; i < (fx.calm ? 12 : 26); i++) { const q = k * 1.9 - i * 0.034; if (q <= 0 || q >= 1) continue; const f = list[i % list.length], x0 = s.x - 8 + ((i * 7) % 20), y0 = s.y - 4 + ((i * 5) % 14), x = x0 + (f.x - x0) * q ** 1.25 + Math.sin(q * 9 + i * 1.7) * 11 * (1 - q), y = y0 + (f.y - y0) * q ** 0.85 + Math.cos(q * 11 + i) * 5; stamp(g, x, y, Math.floor(k * 34 + i) % 2 ? BAT : BAT2, { r: i % 3 ? "#e82a44" : "#ff8a9a" }, { a: Math.min(1, q * 8) }); } });
  },
  strike(fx, _self, foes, main) {
    const all = foes.length ? foes : main ? [main] : [];
    for (const f of all) { fx.paint(0.7, (g, k) => { for (let i = 0; i < 5; i++) { const a = k * 11 + i * 1.26; stamp(g, f.x + Math.cos(a) * 17, f.y - 4 + Math.sin(a) * 11, Math.floor(k * 18 + i) % 2 ? BAT : BAT2, { r: i % 2 ? "#d8243e" : "#ff7a8a" }, { a: Math.min(1, (1 - k) * 3), flip: Math.sin(a) > 0 }); } }); later(fx, 0.12, 0.6, (g, k) => { for (const d of [-3, 3]) { dot(g, f.x + d - 1, f.y - 4, 2, 2, "#ffffff", 1 - k); dot(g, f.x + d - 1, f.y - 2 + k * 9, 2, 3, "#d8243e", 1 - k); } }); fx.burst(f.x, f.y, "#ff4a62", 9, 60); }
  },
});

// ---------- Celeste ----------

const ICE = "#a8e8ff";
/** Bastão escuro com chama azul-gelo na ponta. */
const baton = sculpt([[-10, 0, 9, 0, 0.8, "#4a4258"], [-10, 0, -9, 0, 1.3, "#8a80a8"], [8, 0, 9, 0, 1.2, "#8a80a8"], [11, 0, 12, 0, 2.2, "#5ac0ff"], [12, 0, 14, 0, 1.2, "#a8e8ff"], [11, 0, 12, 0, 0.8, "#ffffff"]]);
const celesteRig: Rig = {
  hip: 18, sh: 28, w: 5.2, hw: 3.8, leg: 1.9, arm: 1.9, body: "#4a7ae0", sleeve: "#24202e", fore: "#f4d4c4", hand: "#f4d4c4", pants: "#3a3046", shoe: "#1d1a26", shoeW: 4,
  head: { rows: ["............w", "...........W.", "..........wW.", ".........wW..", "...hhhh.wW...", "..hhHhhhWh...", ".hhHhhhhhhh..", ".hhhhhsshhh..", ".hhhkssksk...", ".hhhwsswsw...", "..hhssssss...", "...hssrrs....", "....dsss....."], bare: [".............", ".............", ".............", ".............", "...hhhh......", "..hhHhhhhh...", ".hhHhhhhhhh..", ".hhhhhsshhh..", ".hhhkssksk...", ".hhhwsswsw...", "..hhssssss...", "...hssrrs....", "....dsss....."], colors: { w: "#fff6d8", W: "#e8c8ff", h: "#6a5ae0", H: "#9ab4ff", s: "#f4d4c4", d: "#c4968a", k: "#2a2050", r: "#d84a84" } },
  near: [8, 5], far: [5, 8], aim: -0.7,
  back: (b, p) => { const s = p.sway; const at = (t: number): Pt => [-6 - Math.sin(t * 2.7) * 9 + p.x - s * t * 1.5 - p.flare * t, p.sh - 9 + t * 23]; for (const [o, r, c] of [[0, 4.2, "#5a4ad8"], [-2, 1.4, "#8ab0ff"], [2.4, 1.2, "#b07af0"]] as const) for (let i = 0; i < 7; i++) { const [x0, y0] = at(i / 7), [x1, y1] = at((i + 1) / 7), k = 1 - i / 12; b.limb(x0 + o, y0, x1 + o * (1 - i / 9), y1, r * k, r * (k - 0.08), o ? `!${c}` : c, i === 0); } b.box(-7 + p.x, p.sh - 11, 4, 4, "#ff7ac0"); b.box(-9 + p.x, p.sh - 12, 2, 2, "#ffb0dc"); },
  low: (b, p) => { skirt(b, p, { c: "#ff8ac8", top: 4.4, w: 9, len: 7, hem: "#ffffff" }); for (let i = 0; i < 5; i++) b.box(-7 + i * 3 + p.sway, p.hip + 3, 2, 1, "#ffd6ec"); },
  chest: (b, p) => { b.box(-1 + p.x, p.sh + 2, 2, 7, "#ff8ac8"); b.box(3 + p.x, p.sh + 2, 1, 7, "#ff8ac8"); b.box(-3 + p.x, p.sh, 6, 2, "#f4d4c4"); b.poly([[-6 + p.x, p.sh + 2], [-3 + p.x, p.sh + 1], [-3 + p.x, p.sh + 7], [-6 + p.x, p.sh + 6]], "#24202e"); },
  gun: baton,
};
const dagger = (g: CanvasRenderingContext2D, x: number, y: number, a = 1) => { line(g, x, y - 12, x, y, 3, ICE, a); line(g, x, y - 11, x, y - 1, 1, "#ffffff", a); line(g, x - 4, y - 9, x + 4, y - 9, 2, "#b48aff", a); };
const star4 = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string, a: number) => { dot(g, x - r, y, r * 2 + 1, 1, c, a); dot(g, x, y - r, 1, r * 2 + 1, c, a); dot(g, x - 1, y - 1, 3, 3, "#ffffff", a); };
export const celeste: HeroArt = hero({
  rig: celesteRig, tall: 43, wide: 8, muzzle: [16, -29],
  idle: [{ aim: -0.7 }, { aim: 0.4 }, { aim: 1.5 }, { aim: 2.4 }],
  far: [{ near: [2, -4], aim: 0.4, lean: -1 }, { near: [0, -8], aim: 1.8, lean: -2 }, { near: [11, -1], aim: 0.2, lean: 2, spread: 2 }, { near: [10, 1], aim: 0.6, lean: 2, spread: 2 }, { near: [9, 4], aim: 1.4 }, {}], close: swing(),
  cast: [{ dy: 2, near: [4, 7], far: [4, 7], aim: 0 }, { near: [-3, 3], far: [6, 2], aim: -0.4 }, ...[0, 1, 2, 3, 4, 5, 6].map((i): Pose => ({ near: [-9, -4 - (i % 2)], far: [10, -5 + (i % 2)], aim: i * 0.8, flare: 4, sway: i % 2, spread: -1 })), { dy: 1, near: [4, 6], far: [4, 6] }],
  special: { frames: 0, time: 1.75, hit: 0.95 }, travel: (t) => ({ x: 0, y: 17 * Math.min(1, t / 0.4) * Math.min(1, Math.max(0, (1.7 - t) / 0.3)) }),
  // a bola faz um arco, quica no chão e pula no inimigo
  shoot(fx, from, to) { const mid = { ...to, x: from.x + (to.x - from.x) * 0.6, y: to.ground - 3 }; orb(fx, from, mid, { c: ICE, r: 4, time: 0.24, arc: 24, boom: 3 }); orb(fx, mid, to, { c: ICE, r: 4, time: 0.16, arc: 12, wait: 0.24, boom: 9 }); },
  begin(fx, { self, foes }) { charge(fx, self, 0.95, "#b48aff", { r: 28 }); fx.paint(0.95, (g, k) => { const list = foes(), s = self(); const xs = list.length ? list : [s]; xs.forEach((f, j) => { for (let i = 0; i < 3; i++) { const q = Math.min(1, k * 2 - i * 0.2 - j * 0.1); if (q > 0) dagger(g, f.x - 9 + i * 9, f.y - 46 - i * 5, q); } }); }); },
  strike(fx, _self, foes, main) {
    fx.shake(0.25); (foes.length ? foes : main ? [main] : []).forEach((f, j) => { for (let i = 0; i < 3; i++) { const x = f.x - 9 + i * 9, w = i * 0.07 + j * 0.03; later(fx, w, 0.1, (g, k) => dagger(g, x, f.y - 46 - i * 5 + (f.ground - f.y + 46 + i * 5) * k)); later(fx, w + 0.1, 0.5, (g, k) => { dagger(g, x, f.ground + 2, 1 - k); star4(g, x, f.ground - 6 - k * 8, Math.round(5 * (1 - k)) + 1, i % 2 ? "#ff8ac8" : ICE, 1 - k); }); when(fx, w + 0.1, () => fx.burst(x, f.ground - 6, i % 2 ? "#ff8ac8" : ICE, 5, 60)); } });
  },
});

// ---------- Yamato ----------

const katana = blade({ len: 27, c: "#eef2fa", hilt: "#6a3a9a", curve: 4, r: 0.9, guard: "#e8c04a" });
const yamatoRig: Rig = {
  hip: 17, sh: 27, w: 6, hw: 4.6, leg: 2.2, arm: 2.3, body: "#f2f0f6", sleeve: "#e0b040", hand: "#f8f0ea", pants: "#f2f0f6", shoe: "#c83048",
  head: { rows: ["...hhhhh...", "..hhHHhhh..", ".hhHhhhhhh.", ".hhhhhhhhh.", ".hhhhhsssh.", ".hhhksskss.", ".hhhwssws..", ".hhhssssss.", ".hhhssrrs..", ".hhh.sss...", ".hh........"], colors: { h: "#4a48b0", H: "#8a8af0", s: "#f8f0ea", k: "#3a2070", w: "#a898d0", r: "#c83048" } },
  near: [3, 11], far: [2, 11], aim: 2.7,
  back: (b, p) => { b.limb(-5 + p.x, p.sh - 5, -9 + p.x - p.flare, p.sh + 8, 2.6, 2.2, "#4a48b0", true); b.limb(-9 + p.x - p.flare, p.sh + 8, -12 + p.sway * 2 - p.flare * 2, p.hip + 9, 2.2, 1, "#5c5ac8", true); if (p.tag !== "sheathed") { b.limb(-3 + p.x, p.hip - 1, -22 + p.x, p.hip + 7, 1.6, 1.3, "#5a2a8a", true); b.box(-23 + p.x, p.hip + 6, 3, 2, "#e8c04a"); } },
  low: (b, p) => { const s = p.sway + p.flare * 0.4, y = p.hip; b.poly([[-5 + p.x, y - 2], [5 + p.x, y - 2], [11 + s, -2 + p.dy * 0.4], [-13 + s - p.flare, -2 + p.dy * 0.4]], "#3c48b8"); b.poly([[-12 + s - p.flare, -7], [10 + s, -7], [11 + s, -2 + p.dy * 0.4], [-13 + s - p.flare, -2 + p.dy * 0.4]], "#6a3ab0", true); for (const [t, u] of [[-3, -7], [0, -1], [3, 5]]) b.limb(t + p.x, y, u + s, -5 + p.dy * 0.4, 0.4, 0.4, "!#f0cc62"); },
  chest: (b, p) => { b.poly([[-1 + p.x, p.sh], [4 + p.x, p.sh], [1 + p.x, p.sh + 5]], "#f8f0ea", true); b.box(-5 + p.x, p.hip - 5, 11, 3, "#c83048"); b.box(-5 + p.x, p.hip - 2, 11, 2, "#1d1a28"); },
  // ombreira em lâminas
  gun: (b, x, y, a, p) => { if (p.tag === "sheathed") { const q = turned(x, y, a); b.limb(...q(-6, 0), ...q(1, 0), 1.2, 1.2, "!#e8c04a"); b.limb(...q(2, 0), ...q(25, -3), 1.7, 1.3, "#5a2a8a", true); b.limb(...q(24, -3), ...q(26, -3), 1, 1, "!#e8c04a"); } else { katana(b, x, y, a); if (p.tag === "lit") { const q = turned(x, y, a); b.limb(...q(4, -1), ...q(27, -4), 1.9, 1.3, "!#8a5aff"); b.limb(...q(4, -1), ...q(27, -4), 0.7, 0.5, "!#ffffff"); } } },
  cloak: {
    front: (b, p) => { for (let i = 0; i < 3; i++) b.poly([[-9 + p.x - i * 0.4, p.sh + i * 2.4], [-1 + p.x, p.sh - 1 + i * 2.4], [-1 + p.x, p.sh + 2 + i * 2.4], [-9 + p.x - i * 0.4, p.sh + 3 + i * 2.4]], i % 2 ? "#c8963a" : "#f0c84a"); },
  },
};
const rest: Pose = { tag: "sheathed" };
const draw = (o: Pose = {}): Pose[] => ([{ ...rest, lean: 1, dy: 1 }, { ...rest, lean: 3, dy: 2, spread: 2 }, { near: [13, -2], aim: -0.25, lean: 5, spread: 5, flare: 3, far: [-4, 8] }, { near: [12, 1], aim: 0.05, lean: 5, spread: 5, flare: 2, far: [-4, 8] }, { near: [7, 6], aim: 0.9, lean: 2, spread: 2 }, rest] as Pose[]).map((q) => ({ ...q, ...o }));
/** Onda de corte: lua cheia de energia, grossa no meio e fina nas pontas. */
const wave = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a = 1, c = "#7a5aff") => { for (const [grow, col, b] of [[1, mix(c, "#1a0a4a", 0.45), 0.75], [0.8, c, 1], [0.5, "#d8ccff", 1], [0.24, "#ffffff", 1]] as const) for (let j = -Math.round(r); j <= r; j++) { const q = j / r, edge = Math.sqrt(Math.max(0, 1 - q * q)), w = Math.round(edge * edge * r * 0.62 * grow); if (w > 0) dot(g, x + edge * r * 0.62 - w, y + j, w, 1, col, a * b); } };
const windup = (i: number): Pose => ({ near: [-7 - (i % 2), 5], aim: 2.75 + (i % 2) * 0.05, lean: -3, dy: 4 + (i % 2), spread: 5, flare: 1 + i * 0.6, far: [9, 4], tag: "lit" });
export const yamato: HeroArt = hero({
  rig: yamatoRig, tall: 39, wide: 10, muzzle: [22, -25], idle: [rest, { ...rest, sway: 1 }, rest, { ...rest, sway: -1 }], run: () => rest, ...volley<Pose>(2, 0.42, { ready: { ...rest, lean: 3, dy: 2, spread: 2 }, shot: (i) => (i % 2 ? [{ near: [4, -8], aim: -1.1, lean: 4, spread: 5, flare: 3, far: [-4, 8] }, { near: [3, -7], aim: -1.3, lean: 3, spread: 5, flare: 2, far: [-4, 8] }, { near: [3, -5], aim: -1.2, lean: 2, spread: 3, far: [-4, 8] }] : [{ near: [13, -2], aim: -0.25, lean: 5, spread: 5, flare: 3, far: [-4, 8] }, { near: [12, 1], aim: 0.05, lean: 5, spread: 5, flare: 2, far: [-4, 8] }, { near: [11, 7], aim: 0.8, lean: 3, spread: 4, far: [-4, 8] }]), end: rest }), close: draw({ dy: 1 }),
  // recua a espada, junta energia na lâmina e solta um corte só, enorme
  cast: [{ ...rest, dy: 2 }, { ...rest, dy: 3, lean: 1 }, ...[0, 1, 2, 3, 4].map(windup), { near: [4, -10], aim: -1.3, lean: 3, spread: 6, flare: 4, far: [-4, 6], tag: "lit" }, { near: [14, 0], aim: 0.1, lean: 8, spread: 8, dy: 2, flare: 6, far: [-6, 6], tag: "lit" }, { near: [14, 2], aim: 0.25, lean: 8, spread: 8, dy: 2, flare: 4, far: [-6, 6] }, { near: [13, 3], aim: 0.35, lean: 7, spread: 7, dy: 2, flare: 2, far: [-6, 6] }, { near: [10, 6], aim: 0.8, lean: 3, spread: 4, dy: 1 }, rest],
  special: { frames: 0, time: 1.95, hit: 1.2 },
  // cada corte solta uma lua de energia que voa deitada até o inimigo
  shoot(fx, from, to) { repeat(fx, 2, 0.42, (j) => { fx.paint(0.17, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k; for (let i = 3; i > 0; i--) wave(g, x - i * 7, y, 9 - i, 0.16 * (4 - i)); wave(g, x, y, 11); fx.glow(g, x, y, 24, "#7a5aff", 0.7); }); when(fx, 0.17, () => { cut(fx, to.x, to.y, 30, j ? 0.5 : -0.5, "#b8a4ff"); fx.burst(to.x, to.y, "#b8a4ff", 9, 65); }); }); },
  punch(fx, _from, to) { cut(fx, to.x, to.y, 38, -0.35, "#d8d4ff", 0.06); fx.burst(to.x, to.y, "#ffffff", 6, 60); },
  begin(fx, { self }) {
    dim(fx, 1.7, "#0c0626", 0.5); charge(fx, self, 1.02, "#8a5aff", { r: 44, dx: -14, dy: 4 });
    fx.paint(1.04, (g, k) => { const s = self(); for (let i = 0; i < 12; i++) { const q = (k * 3 + i / 12) % 1; dot(g, s.x - 24 + ((i * 11) % 50), s.ground - q * 40, 1, 4, i % 3 ? "#8a5aff" : "#f0e8ff", (1 - q) * k); } ovalRing(g, s.x, s.ground, 14 + k * 16, k); });
    // a onda sai da espada e cruza o palco inteiro
    let x0 = 0, y0 = 0, base = 0; later(fx, 1.06, 0.42, (g, k) => { if (!x0) { const s = self(); x0 = s.x + 18; y0 = s.ground - 30; base = s.ground; } const x = x0 + (fx.width + 40 - x0) * k ** 1.2, r = 27 + k * 9; for (let i = 5; i > 0; i--) wave(g, x - i * 11 * Math.min(1, k * 4), y0, r - i * 2.4, 0.09 * (6 - i)); wave(g, x, y0, r); fx.glow(g, x, y0, 58, "#8a5aff", 0.9); for (let i = 0; i < 9; i++) dot(g, x - 6 - i * 7, base - ((i * 5) % 7), 5, 2, i % 2 ? "#d8ccff" : "#7a5aff", 1 - i / 9); });
    later(fx, 1.06, 0.8, (g, k) => { if (x0) dot(g, x0, base + 1, Math.round((fx.width - x0) * Math.min(1, k * 2.4)), 2, "#c8b8ff", 1 - k); }, "under");
  },
  strike(fx, _self, foes, main) { fx.shake(0.55); const all = foes.length ? foes : main ? [main] : []; all.forEach((f, j) => { const w = Math.min(0.2, j * 0.04); fx.toss(f.id, 12, 8, 0.45); cut(fx, f.x, f.y, 58, -0.3, "#d8ccff", w); cut(fx, f.x, f.y, 44, 0.35, "#8a5aff", w + 0.08); when(fx, w, () => { boom(fx, f.x, f.y, 16, "#8a5aff", "#ffffff"); fx.burst(f.x, f.y, "#d8ccff", 14, 120); }); }); },
});
const ovalRing = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => oval(g, x, y, r, r * 0.24, "#b8a4ff", a, 1);

// ---------- Rem ----------

const candle = (b: Brush, x: number, y: number, p: Placed) => { b.box(x - 4, y - 2, 9, 4, "#140d18"); b.box(x - 3, y - 1, 7, 1, "#f0c04a"); b.box(x - 1, y, 4, 1, "#b8822a"); b.box(x - 2, y - 9, 5, 8, "#140d18"); b.box(x - 1, y - 8, 3, 7, "#2ab0a8"); b.box(x - 1, y - 8, 1, 6, "#a0f4e8"); b.box(x + 1, y - 6, 1, 3, "#7ae8dc"); if (p.tag !== "out") { b.box(x - 1, y - 11, 3, 3, "#5affe0"); b.box(x, y - 13 - (p.f % 2), 1, 4, "#e8fffa"); } };
/** O travesseiro do Rem: azul-escuro, com estrela e borlas nas pontas. */
const pillow = (b: Brush, x: number, y: number, w: number, h: number) => { b.ball(x, y, w + 1, h + 1, "!#0d1024"); b.poly([[x - w - 1, y - h - 1], [x + w + 1, y - h], [x + w, y + h + 1], [x - w, y + h]], "#0d1024", true); b.poly([[x - w, y - h], [x + w, y - h + 1], [x + w - 1, y + h], [x - w + 1, y + h - 1]], "#4a64d0"); b.box(x - w + 2, y - h + 2, w, 1, "#94acff"); for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.box(x + sx * (w + 1) - 1, y + sy * (h + 1) - 1, 2, 2, "#f0c04a"); b.box(x + 2, y - 1, 5, 1, "#ffe88a"); b.box(x + 4, y - 3, 1, 5, "#ffe88a"); b.box(x + 3, y, 3, 1, "#ffe88a"); };
const REM_K = "#37324e";
const remRig: Rig = {
  hip: 7, sh: 15, w: 5.2, hw: 4.4, leg: 2.1, arm: 1.9, reach: 12, stride: 2.6, body: "#7ab0ee", sleeve: "#7ab0ee", hand: REM_K, pants: REM_K, shoe: "#262236", shoeW: 5,
  // raposinha escura: orelhas enormes para os lados, olhos redondos acesos e gorro de dormir
  head: { x: -5, y: 2, rows: ["........bbb......", ".......bvbbb.....", "......bvbbvbb....", "......bbvbbvb....", "k....bbvbbvbbb...", "kk...bvbbvbbvb..k", "kpk.wwwwwwwwwwwkk", "kppkkkkkkkkkkkkpk", ".kpkkkkkkkkkkkkk.", "..kkkWWWkkkWWWkk.", "...kWWWWkkWWWWk..", "...kWWWWkkWWWWk..", "...kkWWWkkkWWWk..", "...kkkkkkkkkkkkn.", "....kkkkkkkkknn..", "......kkkkkkk...."], bare: [".................", ".................", ".................", ".................", "k................", "kk....kkkkkkk...k", "kpk.kkkkkkkkkkkkk", "kppkkkkkkkkkkkkpk", ".kpkkkkkkkkkkkkk.", "..kkkWWWkkkWWWkk.", "...kWWWWkkWWWWk..", "...kWWWWkkWWWWk..", "...kkWWWkkkWWWk..", "...kkkkkkkkkkkkn.", "....kkkkkkkkknn..", "......kkkkkkk...."], colors: { b: "#6a9cf0", v: "#8a6ae8", w: "#b8dcff", k: "#3a3550", p: "#8a5a84", W: "#f0fffc", n: "#1a1626" } },
  near: [13, 3], far: [4, 3],
  back: (b, p) => { const s = p.sway; b.limb(-3 + p.x, p.hip, -9 + s * 0.5, p.hip + 2, 0.9, 0.5, REM_K, true); b.limb(-9 + s * 0.5, p.hip + 2, -15 + s, p.hip - 1, 0.5, 0.5, REM_K, true); b.poly([[-14 + s, p.hip - 1], [-17 + s, p.hip + 1], [-20 + s, p.hip - 3], [-23 + s, p.hip - 9], [-18 + s, p.hip - 6], [-14 + s, p.hip - 4]], "#0d0916", true); b.poly([[-15 + s, p.hip - 2], [-18 + s, p.hip - 1], [-22 + s, p.hip - 8], [-18 + s, p.hip - 5]], "#4a4468", true); },
  // ponta do gorro caída para trás, com pompom; e as caras de sono
  cap: (b, p) => { const s = p.sway * 0.5, x = p.x; b.limb(4 + x, p.sh - 13, 2 + x - s, p.sh - 18, 3.2, 1.8, "#6a9cf0", true); b.limb(2 + x - s, p.sh - 18, -4 + x - s * 2, p.sh - 17, 1.7, 1.1, "#8a6ae8", true); b.limb(-4 + x - s * 2, p.sh - 17, -6 + x - s * 2, p.sh - 13, 1, 0.8, "#6a9cf0", true); b.ball(-6 + x - s * 2, p.sh - 11, 1.6, 1.9, "#ffffff", true); },
  // orelhas enormes e pontudas, azuis por dentro, e o focinho fino
  hat: (b, p) => { const x = p.x, y = p.sh - 6; b.poly([[x - 4, y + 1], [x - 12, y - 9], [x, y - 4]], REM_K, true); b.poly([[x - 4, y - 1], [x - 10, y - 7], [x - 2, y - 3]], "#6a9cf0"); b.poly([[x + 8, y - 4], [x + 18, y - 11], [x + 13, y + 2]], REM_K, true); b.poly([[x + 10, y - 3], [x + 16, y - 9], [x + 12, y]], "#4a74c8"); b.limb(x + 9, y + 5, x + 13, y + 5, 1.9, 0.9, REM_K, true); b.box(x + 13, y + 4, 2, 1, "#17141f"); if (p.tag === "sleep" || p.tag === "yawn" || p.tag === "hug") { b.box(x, y, 10, 4, REM_K); b.box(x, y + 2, 4, 1, "#f0fffc"); b.box(x + 6, y + 2, 4, 1, "#f0fffc"); } if (p.tag === "wide") for (const d of [0, 6]) { b.box(x + d, y - 1, 4, 5, "#fff6a0"); b.box(x + d + 1, y, 2, 2, "#ffffff"); } if (p.tag === "yawn") b.box(x + 4, y + 5, 3, 3, "#e8566c"); },
  chest: (b, p) => { for (const d of [-3, 1, 4]) b.box(d + p.x, p.sh + 3, 1, 5, "#8a6ae8"); b.box(-4 + p.x, p.sh, 9, 2, "#b8dcff"); b.box(1 + p.x, p.sh + 2, 2, 2, "#8a5230"); },
  // no especial ele abraça o travesseiro com os dois braços
  front: (b, p) => { if (p.tag !== "hug" && p.tag !== "wide") return; pillow(b, 8 + p.x, p.sh + 6, 9, 6); for (const d of [0, 5]) b.limb(-2 + p.x, p.sh + 3 + d, 6 + p.x, p.sh + 4 + d, 1.9, 1.7, "#7ab0ee", true); b.ball(8 + p.x, p.sh + 4, 1.9, 1.9, REM_K, true); b.ball(8 + p.x, p.sh + 9, 1.9, 1.9, REM_K, true); },
  gun: (b, x, y, _a, p) => { if (p.tag === "hug" || p.tag === "wide") return; if (p.tag === "hit") pillow(b, x + 5, y - 2, 6, 4); else candle(b, x, y, p); },
};
const helper = (g: CanvasRenderingContext2D, x: number, y: number) => stamp(g, x, y, ["..bb.", ".bbbw", "kkkkk", "kWkWk", ".kkk."], { b: "#4a78d0", w: "#ffffff", k: "#1d1a26", W: "#ffffff" });
/** Lua crescente e estrelas atrás de quem flutua. */
const moon = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) => { for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j), q = Math.sqrt(Math.max(0, (r * 0.86) ** 2 - (j - r * 0.1) ** 2)), l = x - w, e = q > 0 ? Math.max(l, x + r * 0.42 - q) : x + w; dot(g, l, y + j, Math.max(0, Math.round(e - l)), 1, j < -r * 0.3 ? "#f4fff0" : "#bff4e8", a); } };
export const rem: HeroArt = hero({
  rig: remRig, tall: 32, wide: 10, muzzle: [15, -23],
  idle: [{}, { tag: "sleep", head: [0, 0] }, { tag: "sleep", head: [1, 1] }, { head: [0, -1] }],
  ...volley<Pose>(3, 0.26, { ready: { lean: 1, near: [12, -1] }, shot: [{ lean: 2, near: [14, -1], tag: "out" }, { lean: 2, near: [13, 0], tag: "out" }, { lean: 1, near: [11, 0] }, { lean: 1, near: [12, -1] }], end: {} }),
  close: [{ near: [-4, -3], tag: "hit", lean: -1 }, { near: [-4, -5], tag: "hit", lean: -2 }, { near: [10, -1], tag: "hit", lean: 3, spread: 2 }, { near: [10, 2], tag: "hit", lean: 3, spread: 2 }, { near: [5, 2], tag: "hit" }, {}],
  // boceja, agarra o travesseiro, sobe dormindo, abre os olhos lá em cima e desce no soninho
  cast: [{ tag: "yawn", near: [11, 3] }, { tag: "yawn", dy: -1, near: [11, 3] }, ...[0, 1, 2, 3].map((i): Pose => ({ tag: "hug", spread: -1, sway: i % 2 ? 2 : -1, head: [1, i % 2] })), ...[0, 1, 2, 3, 4, 5].map((i): Pose => ({ tag: "wide", spread: i % 2 ? -1 : 0, sway: i % 2 ? 2 : -1, lean: 1 })), { tag: "hug", spread: -1, head: [1, 1] }, { tag: "hug", spread: -1, head: [1, 2] }, { tag: "sleep", dy: 1 }],
  special: { frames: 0, time: 2.1, hit: 1.15 },
  travel: (t) => { const k = t < 0.28 ? 0 : t < 0.75 ? smooth((t - 0.28) / 0.47) : t < 1.6 ? 1 : 1 - smooth((t - 1.6) / 0.42); return { x: 4 * k, y: 40 * k + Math.sin(t * 7) * 3 * k }; },
  // fogos-fátuos pequenos que voam cada um por um caminho torto
  shoot(fx, from, to) { repeat(fx, 3, 0.26, (i) => { const wave = (q: number): Pt => [from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q - Math.sin(q * Math.PI) * (i - 1) * 14 + Math.sin(q * 11 + i * 2) * 4 * Math.sin(q * Math.PI)]; fx.paint(0.24, (g, k) => { for (let j = 5; j >= 0; j--) { const [x, y] = wave(Math.max(0, k - j * 0.06)); oval(g, x, y, j ? 1 : 2, j ? 1 : 2, j ? "#2ad0c0" : "#e8fffa", 1 - j * 0.15); } const [x, y] = wave(k); fx.glow(g, x, y, 13, "#5affe0", 0.8); }); when(fx, 0.24, () => boom(fx, to.x, to.y + (i - 1) * 4, 5, "#5affe0", "#ffffff")); }); },
  punch(fx, _from, to) { fx.burst(to.x - 6, to.y, "#ffffff", 9, 40, { g: 20 }); fx.paint(0.14, (g, k) => oval(g, to.x - 6, to.y, 5 + k * 5, 5 + k * 5, "#ffffff", 1 - k, 1)); fx.toss(to.id, 9, 3, 0.3); },
  begin(fx, { self, target }) {
    dim(fx, 2, "#0a1030", 0.6);
    fx.paint(1.9, (g, k) => { const s = self(), a = Math.min(1, k * 4, (1 - k) * 5); fx.glow(g, s.x, s.ground - 62, 60, "#7ae8e0", 0.45 * a); moon(g, s.x - 4, s.ground - 62, 30, 0.95 * a); for (let i = 0; i < 9; i++) dot(g, (i * 41 + 13) % fx.width, 12 + ((i * 29) % 56), i % 3 ? 1 : 2, i % 3 ? 1 : 2, "#ffffff", a * (0.5 + 0.5 * Math.sin(k * 20 + i))); }, "under");
    // o olhar desce do alto até quem vai dormir
    let last: ReturnType<typeof target>; later(fx, 0.8, 0.75, (g, k) => { last = target() ?? last; if (!last) return; const s = self(), x = s.x + 8, y = s.y - 6, a = 0.4 * Math.min(1, k * 5, (1 - k) * 5), n = Math.ceil(Math.max(20, last.x - x) / 3); for (let i = 0; i < n * Math.min(1, k * 4); i++) { const q = i / n, h = 3 + q * 40; dot(g, x + i * 3, y + (last.y - y) * q - h / 2, 3, h, "#fff6a0", a); } fx.glow(g, x, y, 22, "#fff6a0", 0.8); });
  },
  strike(fx, _self, foes, main) {
    const all = foes.length ? foes : main ? [main] : []; fx.shake(0.12);
    for (const f of all) fx.paint(1.1, (g, k) => { const a = Math.min(1, (1 - k) * 3), big = f.id === main?.id; fx.glow(g, f.x, f.y, big ? 36 : 24, "#7a8af0", 0.5 * a); });
    if (main) { boom(fx, main.x, main.y, 13, "#8a9aff", "#fff6a0"); fx.paint(1, (g, k) => { for (let i = 0; i < 2; i++) helper(g, main.x + (i ? 19 : -19), main.ground - 3 - Math.abs(Math.sin(k * 11 + i)) * 6); }); }
  },
});

// ---------- Apollo ----------

/** Florete: guarda de bronze em espiral e pomo vermelho. */
const rapier = sculpt([[-4, 0, 0, 0, 0.9, "#4a2a34"], [-5, 0, -5, 0, 1.4, "#e02a38"], [3, 0, 26, 0, 0.5, "#f4f8ff"], [1, -3.4, 3, -1, 0.9, "#c98a3a"], [3, -1, 1, 3.4, 1, "#f0b860"], [1, 3.4, -2, 3, 0.6, "#a8702a"]]);
const apolloRig: Rig = {
  hip: 18, sh: 28, w: 6.4, hw: 4.4, leg: 2.5, arm: 2.5, body: "#c42a36", sleeve: "#c42a36", hand: "#f6f4f0", pants: "#efebe2", shin: "#a8a4ae", shoe: "#f6f4f0",
  head: { rows: ["..n.....n..", "..nn...nn..", "...nhhhnh..", "..hhHHHhhh.", ".hhHHhhhhhh", ".hhhhhhsss.", ".dhssksskk.", ".ddsswssww.", "..dsssssss.", "...ssskks..", "....ssss..."], bare: ["...........", "...........", "....hhhhh..", "..hhHHHhhh.", ".hhHHhhhhhh", ".hhhhhhsss.", ".dhssksskk.", ".ddsswssww.", "..dsssssss.", "...ssskks..", "....ssss..."], colors: { n: "#241820", h: "#d8b888", H: "#f6e2b8", d: "#7a5a48", s: "#d8453e", k: "#3a0c14", w: "#ffe8a0" } },
  near: [10, 4], far: [-6, 6], aim: -0.12,
  back: (b, p) => { const s = p.sway * 1.5; const pts: Pt[] = [[-4 + p.x, p.hip], [-10 + s * 0.4, p.hip + 6], [-17 + s, p.hip + 4], [-20 + s, p.hip - 4]]; for (let i = 0; i < 3; i++) b.limb(...pts[i], ...pts[i + 1], 0.6, 0.5, "#6a3a40", true); b.poly([[-23 + s, p.hip - 4], [-17 + s, p.hip - 4], [-20 + s, p.hip - 11]], "#e8d4a8", true); },
  chest: (b, p) => { b.poly([[0 + p.x, p.sh - 1], [5 + p.x, p.sh - 1], [3 + p.x, p.sh + 6]], "#f6f4f0"); b.box(2 + p.x, p.sh, 1, 5, "#8c1a28"); b.box(-1 + p.x, p.sh, 1, 7, "#9a96a2"); b.box(-4 + p.x, p.sh + 3, 2, 2, "#e8c04a"); b.box(3 + p.x, p.sh + 7, 1, 1, "#ffe08a"); b.box(-4 + p.x, p.hip + 2, 1, 6, "#c42a36"); },
  gun: rapier,
};
const lunge = (o: Pose = {}): Pose[] => ([{ near: [4, 3], aim: -0.2, lean: -2 }, { near: [0, 3], aim: -0.05, lean: -4, spread: 1, dy: 1 }, { near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [10, 3], aim: -0.3, lean: 3, spread: 3, dy: 1 }, {}] as Pose[]).map((q) => ({ ...q, ...o }));
export const apollo: HeroArt = hero({
  rig: apolloRig, tall: 40, wide: 10, muzzle: [36, -22], idle: [{ spread: 2 }, { spread: 2, aim: -0.3 }, { spread: 2, dy: 1 }, { spread: 2, dy: 1, aim: 0.05 }], ...volley<Pose>(2, 0.38, { ready: { near: [0, 3], aim: -0.05, lean: -4, spread: 1, dy: 1 }, shot: [{ near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [14, 1], aim: 0, lean: 8, spread: 8, dy: 4, far: [-11, 4] }, { near: [8, 2], aim: -0.1, lean: 3, spread: 5, dy: 2 }, { near: [0, 3], aim: -0.05, lean: -3, spread: 2, dy: 1 }], end: {} }), close: lunge(),
  cast: [{ near: [4, -6], aim: -1.4, spread: 1 }, { near: [4, -6], aim: -1.4 }, { near: [-2, 4], aim: -0.05, lean: -3, dy: 3, spread: 4 }, { near: [-2, 4], aim: -0.05, lean: -3, dy: 4, spread: 5 }, { near: [14, 1], aim: 0, lean: 9, spread: 9, dy: 5, far: [-11, 4] }, { near: [12, 6], aim: 0.5, lean: 5, spread: 7, dy: 4, far: [-10, 5] }, { near: [8, 8], aim: 0.9, lean: 2, spread: 5, dy: 3 }, { near: [4, -6], aim: -1.4 }, { flip: true, phase: 0.3 }, { flip: true, phase: 0.8 }],
  special: { frames: 0, time: 1.7, hit: 0.86 }, travel: dash(0.66, 0.8, 1.35, 1.66, 34),
  // a estocada solta uma onda da lâmina que voa até o inimigo
  shoot(fx, from, to) { repeat(fx, 2, 0.38, () => { fx.paint(0.2, (g, k) => { const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k; line(g, x - 22 * Math.min(1, k * 3), y, x, y, 1, "#ffb0b0", 0.7); line(g, x - 9, y - 4, x + 2, y, 2, "#ff5a5a"); line(g, x - 9, y + 4, x + 2, y, 2, "#ff5a5a"); line(g, x - 6, y, x + 4, y, 1, "#ffffff"); fx.glow(g, x, y, 16, "#ff5a5a", 0.6); }); when(fx, 0.2, () => fx.burst(to.x, to.y, "#ffd0d0", 7, 50)); }); },
  punch(fx, _from, to) { fx.paint(0.18, (g, k) => line(g, to.x - 26, to.y, to.x + 12, to.y, 1, "#ffffff", 1 - k)); fx.burst(to.x, to.y, "#ffd0d0", 7, 60); },
  begin(fx) { dim(fx, 1.35, "#12040a", 0.62); },
  // os cortes só aparecem depois que ele para
  strike(fx, self, foes, main) { fx.paint(0.3, (g, k) => { line(g, self.x - 120, self.y + 3, self.x + 10, self.y + 3, 2, "#ff3a4a", 1 - k); line(g, self.x - 110, self.y + 3, self.x + 10, self.y + 3, 1, "#ffffff", 1 - k); }); (foes.length ? foes : main ? [main] : []).forEach((f, i) => { const w = 0.16 + i * 0.05; cut(fx, f.x, f.y, 54, -0.35, "#ff3a4a", w); cut(fx, f.x, f.y, 54, 0.4, "#ffffff", w + 0.05); when(fx, w, () => { fx.shake(0.3); fx.burst(f.x, f.y, "#ff6a72", 14, 90); }); }); },
});

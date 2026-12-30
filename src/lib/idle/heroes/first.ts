import { mix, turned, type Brush, type Pt } from "../brush";
import { ahead, at, boom, casings, dot, pellets, repeat, sculpt, volley, bullet, fist as hitFist, line, ring, slam, smooth, type Fx, type HeroArt, type Spot } from "./kit";
import { dressed } from "../dye";
import { covered, loaded, onBack, onChest, onFoot, onHead, onSling } from "./gear";

/** Os quatro primeiros, com corpos próprios: gigante, arqueiro baixo, dupla e fantasma. */

type Legs = { far: number; near: number; hip: number; r: number; pants: string; shoe: string; stride: number; shoeW?: number };
/** Duas pernas. `phase` nulo é parado; senão vai de 0 a 1 num passo completo. */
function legs(b: Brush, o: Legs, phase: number | null, spread = 0) {
  for (const near of [false, true]) {
    const hx = near ? o.near : o.far, a = phase === null ? 0 : (phase + (near ? 0 : 0.5)) * Math.PI * 2;
    const reach = phase === null ? (near ? -spread : spread) : Math.sin(a) * o.stride, lift = phase === null ? 0 : Math.max(0, Math.cos(a)) * o.stride * 0.6;
    const fx = hx + reach, fy = -1 - lift, kx = (hx + fx) / 2 + 1 + lift * 0.4, ky = (o.hip + fy) / 2 - lift * 0.3;
    const pants = near ? o.pants : mix(o.pants, "#0d0916", 0.38), shoe = near ? o.shoe : mix(o.shoe, "#0d0916", 0.38), w = o.shoeW ?? 6;
    b.limb(hx, o.hip, kx, ky, o.r, o.r * 0.86, pants);
    b.limb(kx, ky, fx, fy - 2, o.r * 0.86, o.r * 0.7, pants);
    b.box(fx - 2, fy - 2, w, 3, shoe); b.box(fx - 2, fy - 2, w - 2, 1, mix(shoe, "#ffffff", 0.25)); b.box(fx - 2, fy, w, 1, mix(shoe, "#0d0916", 0.5));
    onFoot(b, b.outfit?.wear, kx, ky, fx, fy, o.r * 0.76, w, near);
  }
}

// ---------- Abrams ----------

const AB = { coat: "#2f63cf", coatIn: "#1b2f74", skin: "#7aa7ea", hair: "#1c1a2c", shirt: "#eef0f2", tie: "#7a3fa8", pants: "#3d3b4c", shoe: "#6b4128", leather: "#8a5228", gold: "#e0b04a", metal: "#aeb7c8", horn: "#d8c8ec" };
const AB_HEAD = [
  "......o...o",
  "..hhhhoo.oo",
  ".hHHhhhosos",
  "hHhhhhsssss",
  "hhhhhskkskk",
  "hhhssswkswk",
  "hdhsssssSss",
  ".dhssssdSS.",
  ".shsshhhhh.",
  "..hhsddsh..",
  "...hhhhhh..",
  "....hhhh...",
];
/** Sem os chifres, para o chapéu assentar. */
const AB_BARE = ["...........", "..hhhhhh...", ".hHHhhhhhs.", "hHhhhhsssss", ...AB_HEAD.slice(4)];

function tome(b: Brush, x: number, y: number) {
  b.box(x - 1, y - 1, 11, 12, "#1f0f0b"); b.box(x + 2, y + 2, 7, 8, "#f0e2ba"); b.box(x + 2, y + 9, 7, 1, "#b39b6c");
  b.box(x, y, 8, 9, "#8a4a24"); b.box(x, y, 8, 1, "#c07c46"); b.box(x, y, 2, 9, "#5a2c16"); b.box(x + 7, y, 1, 2, AB.metal); b.box(x + 7, y + 7, 1, 2, AB.metal);
  // círculo ocultista na capa
  b.box(x + 4, y + 2, 2, 1, AB.gold); b.box(x + 4, y + 6, 2, 1, AB.gold); b.box(x + 3, y + 3, 1, 3, AB.gold); b.box(x + 6, y + 3, 1, 3, AB.gold); b.box(x + 4, y + 4, 2, 1, "#ff6a5c");
}

/** Escopeta de tambor: curta, gorda e escura, com cilindro enorme e madeira no cabo. */
const shotgun = sculpt([[-1, 0, -4, 4, 1.9, "#7a4424"], [0, -1.5, 6, -1.5, 2.3, "#565b6b"], [7, -2.4, 13, -2.4, 1.7, "#6d7386"], [7, 0.2, 11, 0.2, 1.2, "#4a4e5e"], [4, -1, 6, -1, 3.8, "#454a5a"], [3, -3, 7, -3, 0.7, "#a8aec0"], [3, -0.4, 7, -0.4, 0.5, "#23262f"], [8, -3.6, 12, -3.6, 0.4, "#b8becd"], [14, -3.4, 14, -1.2, 0.8, "#23262f"]]);

const fist = (b: Brush, x: number, y: number, c: string) => { b.ball(x, y, 3.4, 3.2, c, true); for (let i = -1; i < 2; i++) b.box(x + i * 2, y - 1, 1, 2, mix(c, "#170d2b", 0.55)); };

/** O livro fora do controle: aberto, com as páginas batendo e o círculo aceso. `a` inclina a capa. */
function wildTome(b: Brush, x: number, y: number, a: number, f: number) {
  const p = turned(x, y, a), flap = f % 2;
  b.poly([p(-9, -8), p(9, -8), p(9, 7), p(-9, 7)], "#1f0f0b", true); b.poly([p(-8, -7), p(8, -7), p(8, 6), p(-8, 6)], "#8a4a24"); b.poly([p(-7, -7), p(-1, -5), p(-1, 5), p(-7, 4)], "#f0e2ba"); b.poly([p(1, -5), p(7, -7), p(7, 4), p(1, 5)], "#fff6d8");
  b.poly([p(0, -4), p(3 + flap * 2, -11 - flap), p(6 + flap, -10), p(2, 2)], "#fffaf0", true); if (flap) b.poly([p(0, -4), p(-5, -10), p(-3, -11), p(1, 2)], "#f6ecd0", true);
  for (const [u, v] of [[-5, -3], [-3, -3], [-6, -1], [-2, -1], [-5, 1], [-3, 1]] as const) b.limb(...p(u, v), ...p(u, v), 0.5, 0.5, "!#ff5a3c"); b.limb(...p(-4, -1), ...p(-4, -1), 0.5, 0.5, "!#ffd23a");
  for (const [u, v] of [[-8, -7], [8, -7], [-8, 6], [8, 6]] as const) b.limb(...p(u, v), ...p(u, v), 0.8, 0.8, `!${AB.metal}`);
}

type AbramsPose = { /** Livro solto: escapando, puxando para cima ou cravado no chão. */ book?: "loose" | "up" | "down"; f?: number; punch?: number; dy?: number; lean?: number; gun?: number; kick?: number; flare?: number; phase?: number | null; spread?: number; open?: boolean; sway?: number };
function abramsBody(b: Brush, o: AbramsPose) {
  const C = dressed(AB, { coat: "top", coatIn: "top", pants: "legs", shoe: "shoes", shirt: "detail", tie: "detail", hair: "hair", skin: "skin" }, b.outfit);
  const dy = o.dy ?? 0, x = o.lean ?? 0, fl = o.flare ?? 0, sway = o.sway ?? 0;
  const spine = { x: x - 6, sh: -33 + (o.dy ?? 0), hip: -17 + (o.dy ?? 0), w: 16, sway: o.sway ?? 0, flare: o.flare ?? 0 };
  if (b.outfit) { onSling(b, b.outfit.wear, spine); onBack(b, b.outfit.wear, spine); }
  // cauda
  b.limb(-7, -13 + dy, -16, -7 + dy - fl, 1.4, 1.2, "#6d4a9c"); b.limb(-16, -7 + dy - fl, -20, -12 + dy - fl + sway, 1.2, 0.7, "#6d4a9c");
  // avesso do sobretudo atrás das pernas
  b.poly([[-10 + x, -22 + dy], [10 + x, -22 + dy], [13 + fl, -6 + dy - fl], [-14 - fl, -5 + dy - fl]], C.coatIn, true);
  // braço de trás, quando não segura a arma
  if (o.book) { const [hx, hy] = o.book === "up" ? [16 + x, -46 + dy] : o.book === "down" ? [18 + x, -13 + dy] : [15 + x, -18 + dy]; b.limb(9 + x, -29 + dy, hx, hy, 4, 3, mix(C.coat, "#170d2b", 0.3)); }
  legs(b, { far: 4, near: -4, hip: -15 + dy, r: 3.6, pants: C.pants, shoe: C.shoe, stride: 6, shoeW: 7 }, o.phase ?? null, o.spread ?? 0);
  // abas do sobretudo
  b.poly([[-11 + x, -20 + dy], [-2 + x, -20 + dy], [-5 - fl * 0.6 + sway, -4 + dy - fl], [-15 - fl + sway, -5 + dy - fl]], C.coat);
  b.poly([[6 + x, -20 + dy], [11 + x, -20 + dy], [13 + fl + sway, -6 + dy - fl], [8 + fl * 0.5 + sway, -5 + dy - fl]], C.coat);
  // tronco
  b.poly([[-13 + x, -33 + dy], [12 + x, -33 + dy], [10 + x, -18 + dy], [-10 + x, -18 + dy]], C.coat);
  b.poly([[1 + x, -33 + dy], [9 + x, -33 + dy], [7 + x, -19 + dy], [2 + x, -19 + dy]], C.shirt);
  b.box(5 + x, -32 + dy, 2, 11, C.tie); b.box(4 + x, -32 + dy, 4, 2, mix(C.tie, "#ffffff", 0.25));
  b.limb(-9 + x, -31 + dy, 1 + x, -21 + dy, 1, 1, C.leather); b.box(-3 + x, -28 + dy, 4, 6, "#5e3519"); b.box(-3 + x, -28 + dy, 4, 1, "#b87a44");
  b.box(-10 + x, -20 + dy, 21, 2, "#5e3519"); b.box(4 + x, -20 + dy, 3, 2, C.gold);
  if (b.outfit) onChest(b, b.outfit.wear, { x, sh: -33 + dy, hip: -18 + dy, w: 12, hw: 10, sway: sway * 0.5 });
  // gola alta e cabeça
  b.poly([[-7 + x, -40 + dy], [-1 + x, -37 + dy], [0 + x, -30 + dy], [-9 + x, -31 + dy]], C.coat);
  const head = covered(b.outfit?.wear) ? AB_BARE : AB_HEAD;
  b.map(-2 + x, -43 + dy, head, { h: C.hair, H: "#3b3a58", s: C.skin, S: "#a9caf7", d: "#4f74bd", k: "#141021", w: "#ffffff", o: C.horn });
  b.poly([[-2 + x, -34 + dy], [3 + x, -31 + dy], [1 + x, -27 + dy], [-5 + x, -31 + dy]], mix(C.coat, "#ffffff", 0.14));
  b.poly([[10 + x, -36 + dy], [12 + x, -33 + dy], [9 + x, -28 + dy], [8 + x, -32 + dy]], C.coat);
  if (b.outfit) onHead(b, b.outfit.wear, -2 + x, -43 + dy, head, sway, AB_HEAD);

  // livro no quadril, preso por uma corrente curta ao cinto
  const bx = -17 + x + sway, by = -15 + dy;
  for (const [cx, cy] of [[-9, -19], [-11, -18], [-12, -16]]) b.box(cx + x + (cy > -18 ? sway : 0), cy + dy, 2, 1, "#e4e9f2");
  if (o.book) {
    // a mão agarra a capa: é o livro que puxa, e o corpo vai atrás
    const up = o.book === "up", down = o.book === "down", f = o.f ?? 0, [hx, hy] = up ? [7 + x, -55 + dy] : down ? [16 + x, -9] : [-17 + x, -34 + dy], [ex, ey] = up ? [-9 + x, -45 + dy] : down ? [2 + x, -19 + dy] : [-17 + x, -26 + dy];
    if (o.book === "loose") for (let i = 0; i < 4; i++) b.box(-9 + x - i * 2, -19 + dy - i * 3, 2, 1, "#e4e9f2");
    wildTome(b, hx + (up ? 2 : 0), hy - (up ? 7 : down ? -1 : 6), up ? -0.12 + (f % 2) * 0.2 : down ? 0.25 : -0.35 + (f % 2) * 0.5, f);
    b.limb(-10 + x, -28 + dy, ex, ey, 4.2, 3.6, C.coat, true); b.limb(ex, ey, hx, hy, 3.6, 2.8, C.coat); fist(b, hx, hy, "#9d9be8");
    return;
  }
  tome(b, bx, by);
  // soco: o braço de trás passa do corpo, com o punho grande na ponta
  if (o.punch !== undefined) { const px = 12 + x + o.punch, py = -26 + dy; b.limb(9 + x, -29 + dy, px - 3, py, 5, 3.8, mix(C.coat, "#170d2b", 0.12), true); b.box(px - 5, py - 3, 2, 7, mix(C.coat, "#ffffff", 0.25)); fist(b, px, py, "#a9a6ec"); }
  // braço da frente dobrado, com a escopeta na altura do peito
  const back = o.punch === undefined ? 0 : 7, a = o.gun ?? 0.12, hx = 3 + x - back - (o.kick ?? 0), hy = -20 + dy + back * 0.3;
  shotgun(b, hx, hy, o.punch === undefined ? a : 0.9);
  b.limb(-11 + x, -29 + dy, -11 + x - back * 0.4, -21 + dy, 5, 4, C.coat, true); b.limb(-11 + x - back * 0.4, -21 + dy, hx - 2, hy, 4, 3, C.coat);
  b.box(hx - 5, hy - 3, 2, 6, mix(C.coat, "#ffffff", 0.25)); b.ball(hx, hy, 2.8, 2.8, "#a9a6ec", true);
}

export const abrams: HeroArt = ({
  tall: 45, wide: 15, muzzle: [18, -22],
  attack: { frames: 6, time: 0.6, hit: 0.2 }, near: { frames: 6, time: 0.55, hit: 0.24 }, special: { frames: 12, time: 1.5, hit: 0.8 },
  draw(b, pose, f) {
    if (pose === "run") return abramsBody(b, { phase: f / 6, dy: -at([0, 1, 2, 0, 1, 2], f), sway: at([0, 1, 1, 0, -1, -1], f), gun: 0.2 });
    if (pose === "attack") return abramsBody(b, at<AbramsPose>([{ gun: 0.06 }, { gun: 0, lean: 1 }, { gun: 0, lean: -3, sway: -2, kick: 3 }, { gun: -0.45, lean: -2, sway: -1, kick: 2 }, { gun: -0.1 }, { gun: 0.12 }], f));
    if (pose === "attack2") return abramsBody(b, at<AbramsPose>([{ lean: -2, punch: -2 }, { lean: -4, punch: -5, spread: 1, sway: -1 }, { lean: 6, punch: 14, spread: 5, sway: 2, flare: 2 }, { lean: 6, punch: 12, spread: 5, flare: 1 }, { lean: 2, punch: 2, spread: 2 }, {}], f));
    if (pose === "special") return abramsBody(b, { f, ...at<AbramsPose>([
      { book: "loose", dy: 1, spread: 1, lean: -2 }, { book: "up", dy: 3, spread: 3, lean: -1, flare: 1 }, { book: "up", dy: -2, spread: -1, flare: 3, sway: 2 }, { book: "up", dy: -2, spread: 1, flare: 4, sway: 3 }, { book: "up", spread: 2, flare: 6, sway: -1, lean: 1 }, { book: "down", dy: 1, flare: 8, lean: 4, spread: 1 },
      { book: "down", dy: 9, spread: 7, lean: 3, flare: 3 }, { book: "down", dy: 9, spread: 7, lean: 3 }, { book: "down", dy: 8, spread: 6, lean: 2 }, { dy: 3, spread: 2 }, { phase: 0.2 }, { phase: 0.6 },
    ], f) });
    abramsBody(b, { dy: at([0, 0, 1, 1], f), gun: 0.14 + at([0, 0.03, 0.06, 0.03], f), sway: at([0, 1, 0, -1], f) });
  },
  travel(t, dx) {
    if (t < 0.24) return { x: 0, y: 0 };
    if (t < 0.8) { const k = (t - 0.24) / 0.56; return { x: dx * smooth(k), y: Math.sin(k * Math.PI) ** 0.7 * 54 }; }
    return { x: dx * (1 - smooth((t - 1.15) / 0.35)), y: 0 };
  },
  shoot(fx, from, to) {
    pellets(fx, from, to, "#ffe0a0", { n: 9, spread: 15, flash: 9 });
    fx.paint(0.55, (g, k) => { const x = from.x - 18 - k * 12, y = from.y - 6 - Math.sin(k * 2.6) * 16 + k * 22; g.fillStyle = "#c8323a"; g.fillRect(Math.round(x), Math.round(y), 3, 2); g.fillStyle = "#e0b04a"; g.fillRect(Math.round(x) + 3, Math.round(y), 1, 2); });
  },
  punch(fx, from, to) { hitFist(fx, from, to); fx.shake(0.08); },
  // o livro acende e deixa um rastro de letras enquanto sobe
  begin(fx, { self }) { const last = { x: 0, y: 0 }; fx.paint(0.8, (g, k) => { const s = self(), down = k > 0.86; last.x = s.x + (down ? 18 : 10); last.y = s.y + (down ? 14 : -45); fx.glow(g, last.x, last.y, 34, "#ff5a3c", 0.75 * Math.min(1, k * 4)); for (let i = 0; i < 8; i++) { const q = (k * 3 + i / 8) % 1; dot(g, last.x + Math.sin(i * 2.6 + k * 9) * (5 + q * 10), last.y + 6 + q * 34, i % 3 ? 1 : 2, 2, i % 2 ? "#ffd23a" : "#ff7a4a", (1 - q) * Math.min(1, k * 4)); } }); },
  strike(fx, self) { const x = self.x + 18; slam(fx, x, self.ground, 70); boom(fx, x, self.ground - 6, 22, "#ff7a3c", "#fff0b0"); ring(fx, x, self.ground, 54, "#ffd23a", 0.5, 0.06); fx.paint(0.7, (g, k) => { for (let i = 0; i < 10; i++) { const a = i * 0.63; dot(g, x + Math.cos(a) * (20 + k * 34), self.ground - 3 + Math.sin(a) * (5 + k * 8) - Math.sin(k * 3) * 12, 2, 2, i % 2 ? "#ffd23a" : "#ff7a4a", 1 - k); } }); },
});

// ---------- Grey Talon ----------

const GT = { tunic: "#f0712b", cloth: "#f2ead8", skin: "#a9683f", hair: "#f4f0e6", pants: "#23493f", apron: "#a5703c", teal: "#4a5c66", quiver: "#2a2a33", jade: "#45c08a", bow: "#efe6cf", gold: "#e3a83a", shoe: "#6b3a26" };
const GT_HEAD = [
  "...HHHHH..",
  ".HHhhhhhH.",
  "HHhhhhhhhh",
  "Hhhhhssggg",
  "hhhhskkgkk",
  "hHhsswkgwk",
  "hHhssssgGg",
  "hHhdsssgG.",
  "hHhdsskkg.",
  "hHhhdssss.",
  ".hHh.ddd..",
];

function bow(b: Brush, x: number, y: number, a: number, pull: number, arrows: number) {
  const p = turned(x, y, a), tip = 4 + pull * 0.35;
  const pt = (t: number): Pt => p(3 - tip * 1.5 * t * t + (Math.abs(t) > 0.85 ? 1.5 : 0), t * (16 - pull * 0.12));
  const string = p(-tip * 0.5 - 1 - pull, 0);
  for (const s of [-1, 1]) {
    const end = pt(s);
    b.limb(...end, ...string, 0.4, 0.4, "!#d9d2c0");
    for (let i = 0; i < 6; i++) b.limb(...pt((s * i) / 6), ...pt((s * (i + 1)) / 6), 2.4 - i * 0.12, 2.2 - i * 0.12, "!#2b2018");
    for (let i = 0; i < 6; i++) b.limb(...pt((s * i) / 6), ...pt((s * (i + 1)) / 6), 1.5 - i * 0.12, 1.4 - i * 0.12, i === 5 ? GT.gold : GT.bow);
  }
  b.limb(...p(2, -3), ...p(2, 3), 2.2, 2.2, GT.jade); b.limb(...p(2, -1), ...p(2, 1), 0.8, 0.8, "!#c9ffe2");
  for (let i = 0; i < arrows; i++) { const v = (i - (arrows - 1) / 2) * 3, s = p(-tip * 0.5 - 1 - pull, 0), e = p(13, v); b.limb(...s, ...e, 0.5, 0.5, "!#8a5a34"); b.limb(...e, ...p(16, v * 1.15), 1.1, 0.5, "!#c9ffe2"); b.limb(...s, ...p(1 - tip * 0.5 - pull, 0), 1.2, 1, "!#ffffff"); }
  return string;
}

function owl(b: Brush, x: number, y: number, look: number) {
  b.ball(x, y, 2.6, 3.2, "#37b277", true); b.box(x - 3, y - 5, 7, 4, "#4fd08f"); b.box(x - 3, y - 6, 1, 1, "#4fd08f"); b.box(x + 3, y - 6, 1, 1, "#4fd08f");
  b.box(x - 2 + look, y - 4, 2, 2, "#f5ffd0"); b.box(x + 1 + look, y - 4, 2, 2, "#f5ffd0"); b.box(x - 1 + look, y - 4, 1, 2, "#0d2a1f"); b.box(x + 2 + look, y - 4, 1, 2, "#0d2a1f"); b.box(x + look, y - 2, 1, 1, GT.gold); b.box(x - 1, y + 1, 2, 1, "#9bf0c4");
}

type TalonPose = { dy?: number; lean?: number; aim?: number; pull?: number; arrows?: number; hand?: "string" | "quiver" | "free" | "rest"; phase?: number | null; spread?: number; air?: number; look?: number; sway?: number };
function talonBody(b: Brush, o: TalonPose) {
  const C = dressed(GT, { tunic: "top", teal: "sleeves", pants: "legs", shoe: "shoes", cloth: "detail", apron: "detail", hair: "hair", skin: "skin" }, b.outfit);
  const dy = (o.dy ?? 0) - 5, x = o.lean ?? 0, sway = o.sway ?? 0, air = o.air ?? 0;
  const spine = { x: x - 2, sh: -23 + dy, hip: -11 + dy, w: 9, sway, flare: air };
  if (b.outfit) { onSling(b, b.outfit.wear, spine); onBack(b, b.outfit.wear, spine); }
  // aljava nas costas, com a coruja pousada nela: saem quando a carta veste outra peça ali
  if (!loaded(b.outfit?.wear)) {
    b.poly([[-15 + x, -25 + dy], [-6 + x, -27 + dy], [-3 + x, -11 + dy], [-12 + x, -9 + dy]], C.quiver);
    for (let i = 0; i < 3; i++) b.limb(-12 + i * 3 + x, -23 + dy, -9.5 + i * 3 + x, -12 + dy, 0.8, 0.8, i === 1 ? "!#6fe0ab" : `!${C.jade}`);
    for (let i = 0; i < 3; i++) { b.box(-14 + i * 3 + x, -29 + dy + (i % 2), 2, 4, "#fff9ea"); b.box(-14 + i * 3 + x, -27 + dy + (i % 2), 1, 2, "#cfc4aa"); }
    owl(b, -12 + x, -28 + dy, o.look ?? 0);
  }
  legs(b, { far: 4, near: -4, hip: -11 + dy, r: 4, pants: C.pants, shoe: C.shoe, stride: 5 }, o.phase ?? null, o.spread ?? 0);
  // braço do arco, atrás do corpo
  const a = o.aim ?? 0.25, hx = 12 + x + (o.pull ? 1 : 0), hy = -17 + dy + a * 9;
  b.limb(6 + x, -19 + dy, hx - 3, hy, 3, 2.3, C.teal);
  // túnica, xale branco e avental
  b.poly([[-9 + x, -22 + dy], [8 + x, -22 + dy], [8 + x, -11 + dy], [-9 + x, -11 + dy]], C.tunic);
  b.poly([[0 + x, -22 + dy], [8 + x, -22 + dy], [8 + x, -13 + dy], [5 + x, -13 + dy]], C.cloth);
  b.poly([[-7 + x, -11 + dy], [5 + x, -11 + dy], [6 + sway + air, -6 + dy - air], [-9 + sway - air, -4 + dy - air]], C.apron);
  b.box(-9 + x, -12 + dy, 17, 2, "#5f3420"); b.box(4 + x, -12 + dy, 4, 4, "#c23b2c"); b.box(4 + x, -12 + dy, 4, 1, "#ef8060"); b.box(-2 + x, -12 + dy, 2, 2, C.gold);
  if (b.outfit) onChest(b, b.outfit.wear, { x: x - 0.5, sh: -22 + dy, hip: -11 + dy, w: 8.5, hw: 7, sway: sway * 0.5 });
  // cabeça e mechas compridas
  b.map(-3 + x, -31 + dy, GT_HEAD, { h: "#d9d3c8", H: C.hair, s: C.skin, S: "#d08d5c", d: "#7a452c", k: "#3a2018", w: "#fff6e0", g: "#3aa85a", G: "#5ad07a" });
  if (b.outfit) onHead(b, b.outfit.wear, -3 + x, -31 + dy, GT_HEAD, sway);
  b.limb(-2 + x, -22 + dy, -1 + x + sway * 0.5, -14 + dy, 1.4, 0.9, C.hair); b.limb(-6 + x, -24 + dy, -9 + x - sway - air, -13 + dy, 1.8, 1.2, C.hair); b.box(-10 + x - sway - air, -13 + dy, 3, 2, "#c23b2c");
  const string = bow(b, hx, hy, a, o.pull ?? 0, o.arrows ?? 0);
  b.ball(hx, hy, 1.9, 1.9, C.skin);
  // braço que puxa a corda
  const hand: Pt = o.hand === "string" ? string : o.hand === "quiver" ? [-9 + x, -30 + dy] : o.hand === "free" ? [-14 + x, -21 + dy] : [-8 + x, -10 + dy];
  const el: Pt = o.hand === "string" ? [Math.min(-8 + x, hand[0] - 3), hand[1] + 1] : o.hand === "quiver" ? [-15 + x, -23 + dy] : [-11 + x, -15 + dy];
  b.limb(-6 + x, -19 + dy, ...el, 3.6, 3, C.cloth, true); b.limb(...el, ...hand, 2.4, 1.8, C.teal, true); b.ball(...hand, 1.9, 1.9, C.teal);
}

const arrow = (g: CanvasRenderingContext2D, x: number, y: number, a: number, alpha = 1) => {
  const c = Math.cos(a), s = Math.sin(a);
  line(g, x - c * 13, y - s * 13, x, y, 1, "#a8713f", alpha); line(g, x - c * 14, y - s * 14, x - c * 10, y - s * 10, 2, "#ffffff", alpha); line(g, x - c * 2, y - s * 2, x + c, y + s, 2, "#c9ffe2", alpha);
};
function flyingArrow(fx: Fx, from: Spot, to: { x: number; y: number }, time: number, stay: number) {
  const a = Math.atan2(to.y - from.y, to.x - from.x), life = time + stay;
  fx.paint(life, (g, k) => {
    const t = Math.min(1, (k * life) / time), x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t;
    if (t < 1) { line(g, x - Math.cos(a) * 34, y - Math.sin(a) * 34, x - Math.cos(a) * 14, y - Math.sin(a) * 14, 1, "#6ff0b4", 0.6); if (!fx.calm) fx.glow(g, x, y, 10, "#6ff0b4", 0.5); }
    arrow(g, x, y + (t >= 1 ? Math.sin(k * 90) * (1 - k) : 0), a, t < 1 ? 1 : Math.min(1, (1 - k) * 4));
  });
}

export const greyTalon: HeroArt = {
  tall: 37, wide: 12, muzzle: [26, -22],
  attack: { frames: 7, time: 0.72, hit: 0.42 }, near: { frames: 5, time: 0.45, hit: 0.2 }, special: { frames: 12, time: 1.7, hit: 0.95 },
  draw(b, pose, f) {
    if (pose === "run") return talonBody(b, { phase: f / 6, dy: -at([0, 1, 1, 0, 1, 1], f), sway: at([0, -1, -1, 0, 1, 1], f), aim: 0.35, hand: "rest" });
    if (pose === "attack") return talonBody(b, at<TalonPose>([{ hand: "quiver", aim: 0.1 }, { hand: "string", aim: 0, arrows: 1, pull: 2 }, { hand: "string", aim: 0, arrows: 1, pull: 6 }, { hand: "string", aim: 0, arrows: 1, pull: 9, lean: -1 }, { hand: "free", aim: 0, lean: -2, sway: -2 }, { hand: "free", aim: 0.05, lean: -1, sway: -1 }, { hand: "rest", aim: 0.2 }], f));
    // de perto ele empurra com o arco
    if (pose === "attack2") return talonBody(b, at<TalonPose>([{ hand: "rest", aim: -0.5, lean: -2 }, { hand: "rest", aim: -0.7, lean: -3, spread: 1 }, { hand: "rest", aim: 0.5, lean: 5, spread: 4 }, { hand: "rest", aim: 0.6, lean: 4, spread: 3 }, { hand: "rest", aim: 0.3 }], f));
    if (pose === "special") return talonBody(b, at<TalonPose>([
      { dy: 4, spread: 2, hand: "quiver", look: 1 }, { dy: -2, hand: "quiver", air: 1 }, { spread: 2, hand: "string", arrows: 3, pull: 3, aim: 0.3, air: 2 }, { spread: 3, hand: "string", arrows: 3, pull: 6, aim: 0.5, air: 2 },
      { spread: 3, hand: "string", arrows: 3, pull: 9, aim: 0.55, air: 2, sway: 1 }, { spread: 3, hand: "string", arrows: 3, pull: 9, aim: 0.55, air: 2 }, { spread: 3, hand: "free", aim: 0.5, air: 3, lean: -2 }, { spread: 3, hand: "free", aim: 0.4, air: 3, lean: -1, sway: 1 },
      { spread: 2, hand: "free", aim: 0.3, air: 4 }, { spread: 2, hand: "free", aim: 0.3, air: 4, sway: 1 }, { dy: 4, spread: 3, hand: "rest", aim: 0.3 }, { dy: 1, hand: "rest", aim: 0.25 },
    ], f));
    talonBody(b, { dy: at([0, 0, 1, 1], f), aim: 0.22, hand: "rest", look: at([0, 1, 1, -1], f), sway: at([0, 1, 1, 0], f) });
  },
  travel(t) {
    if (t < 0.14) return { x: 0, y: 0 };
    if (t < 0.45) return { x: -6 * smooth((t - 0.14) / 0.31), y: 62 * (1 - (1 - (t - 0.14) / 0.31) ** 2) };
    if (t < 1.15) return { x: -6, y: 62 - (t - 0.45) * 10 };
    const k = Math.min(1, (t - 1.15) / 0.3);
    return { x: -6 * (1 - k), y: 55 * (1 - k * k) };
  },
  shoot(fx, from, to) {
    flyingArrow(fx, from, to, 0.13, 0.5);
    fx.paint(0.14, (g, k) => line(g, from.x - 10, from.y - 12 + k * 4, from.x - 10, from.y + 12 - k * 4, 1, "#ffffff", 1 - k));
    fx.burst(to.x, to.y, "#6ff0b4", 6, 42);
  },
  punch: hitFist,
  begin(fx, { self }) {
    // vento sob os pés no salto
    fx.paint(0.5, (g, k) => { const s = self(); for (let i = 0; i < 5; i++) line(g, s.x - 14 + i * 7, s.ground - 4 - k * 34 - (i % 2) * 8, s.x - 14 + i * 7, s.ground + 6 - k * 34 - (i % 2) * 8, 1, "#c9ffe2", 0.7 * (1 - k)); });
  },
  strike(fx, self, foes, main) {
    const target = main ?? foes[0];
    if (!target) return;
    for (let i = 0; i < 9; i++) { const f = i < 5 || !foes.length ? target : foes[i % foes.length]; flyingArrow(fx, self, { x: f.x + (i - 4) * 5, y: f.ground - 2 - (i % 3) * 3 }, 0.13 + i * 0.035, 0.7); }
    ring(fx, target.x, target.ground, 26, "#6ff0b4", 0.5, 0.2);
  },
};

// ---------- Mo & Krill ----------

const MK = { fur: "#e4ded2", spot: "#a49d98", top: "#cdb98a", pants: "#6a55b0", leather: "#94653a", nose: "#f29a94", claw: "#fff4dc", krill: "#5c5288", skin: "#a8aaa4", hair: "#2b2030", earth: "#6b4428" };
const KRILL_HEAD = ["..h.hh.", ".hhhhh.", "hhhHhhh", "hhsssss", "hsskssk", "hsssssS", ".ssmms."];

function claws(b: Brush, x: number, y: number, dx: number, dy: number) {
  b.ball(x, y, 5, 4.6, MK.leather, true); b.box(x - 3, y - 2, 6, 1, "#c99a62");
  for (let i = -1; i < 2; i++) { const ox = dy * i * 3, oy = -dx * i * 3; b.limb(x + dx * 4 + ox, y + dy * 4 + oy, x + dx * 9 + ox, y + dy * 9 + oy, 1.3, 0.5, `!${MK.claw}`); }
}
function mound(b: Brush, f: number) {
  b.poly([[-17, 1], [-11, -6], [-3, -10 - (f % 2)], [5, -9 + (f % 2)], [12, -5], [18, 1]], MK.earth);
  for (let i = 0; i < 6; i++) b.box(-13 + i * 5, -3 - ((i * 7 + f * 3) % 6), 2, 2, i % 2 ? "#9a6a42" : "#432818");
}

/** Fuzil comprido de aço escuro, com coronha e apoio de madeira. */
const krillGun = sculpt([[-7, 2, -2, 0, 1.6, "#8a5530"], [-2, 0, 6, 0, 1.7, "#4c4e5a"], [6, -0.6, 22, -0.6, 1, "#74788a"], [7, 1.2, 13, 1.2, 1, "#a8683a"], [0, -1.6, 20, -1.6, 0.4, "#b4b8c4"], [3, 2, 3, 4, 1, "#2e303a"], [22, -0.6, 23, -0.6, 1.5, "#2e303a"]]);
type MoPose = { dy?: number; lean?: number; phase?: number | null; near?: [number, number, number, number]; far?: [number, number, number, number]; kick?: number; krillAim?: number; ground?: boolean; mound?: boolean; f?: number; head?: number };
function moBody(b: Brush, o: MoPose) {
  const C = dressed(MK, { top: "top", pants: "legs", leather: "hat", krill: "detail", hair: "hair", fur: "skin" }, b.outfit);
  const dy = o.dy ?? 0, x = o.lean ?? 0, hd = o.head ?? 0;
  if (dy < 40) {
    const spine = { x: x - 8, sh: -29 + dy, hip: -9 + dy, w: 18, sway: hd, flare: 0 };
    if (b.outfit) { onSling(b, b.outfit.wear, spine); onBack(b, b.outfit.wear, spine); }
    legs(b, { far: 7, near: -7, hip: -9 + dy, r: 5, pants: C.pants, shoe: "#5b5058", stride: 4, shoeW: 9 }, o.phase ?? null);
    // braço de trás
    const [fex, fey, fhx, fhy] = o.far ?? [17, -15, 15, -5];
    b.limb(9 + x, -23 + dy, fex + x, fey + dy, 5, 4.4, mix(C.fur, "#170d2b", 0.25)); b.limb(fex + x, fey + dy, fhx + x, fhy + dy, 4.4, 4, mix(C.fur, "#170d2b", 0.25)); claws(b, fhx + x, fhy + dy, o.far ? 0.7 : 0.35, o.far ? -0.7 : 0.6);
    // corcunda, regata e calça com a jaqueta amarrada
    b.ball(-3 + x, -20 + dy, 15, 13, C.fur); b.ball(0 + x, -17 + dy, 12, 11, C.top); b.box(-6 + x, -31 + dy, 3, 6, C.top); b.box(6 + x, -29 + dy, 3, 5, C.top);
    for (const [sx, sy, w, h] of [[-14, -22, 4, 3], [-11, -28, 3, 2], [-16, -16, 3, 3]]) b.box(sx + x, sy + dy, w, h, C.spot);
    b.box(1 + x, -14 + dy, 4, 1, "#a08c60"); b.box(-3 + x, -10 + dy, 5, 1, "#a08c60");
    b.poly([[-14 + x, -11 + dy], [13 + x, -11 + dy], [14, -4 + dy], [-14, -4 + dy]], C.pants); b.poly([[-2 + x, -12 + dy], [6 + x, -12 + dy], [8 + x, -3 + dy], [3 + x, -6 + dy], [-2 + x, -2 + dy]], "#8a74d0"); b.ball(2 + x, -11 + dy, 3, 2, "#a08ce0");
    if (b.outfit) onChest(b, b.outfit.wear, { x, sh: -28 + dy, hip: -11 + dy, w: 12, hw: 12, sway: 0 });
    // as peças do armário vão no Krill, que é quem tem rosto à mostra; nas costas, no Mo
    // Krill no ombro
    const ka = o.krillAim ?? 0.12, kx = -9 + x - (o.kick ?? 0), ky = -33 + dy;
    b.limb(kx + 1, ky + 1, kx + 5, ky + 5, 2.4, 2, C.krill, true); b.limb(kx + 5, ky + 5, kx + 5, ky + 9, 1.8, 1.6, "#5b4a94"); b.box(kx + 4, ky + 9, 4, 2, "#e8dcc0");
    b.poly([[kx - 4, ky - 6], [kx + 4, ky - 6], [kx + 4, ky + 3], [kx - 4, ky + 3]], C.krill); b.box(kx - 4, ky + 1, 8, 2, "#7a4e2a"); b.limb(kx - 3, ky - 5, kx + 2, ky, 0.7, 0.7, "!#7a4e2a");
    b.map(kx - 3, ky - 13, KRILL_HEAD, { h: C.hair, H: "#5a4860", s: C.skin, S: "#c8cac2", k: "#1a1220", m: "#8a5a58" });
    if (b.outfit) onHead(b, { ...b.outfit.wear, back: undefined }, kx - 3, ky - 13, KRILL_HEAD, 0);
    // cabeça do Mo: capacete de couro tapando os olhos e focinho rosa
    b.ball(11 + x, -25 + dy + hd, 8, 7, C.fur, true); b.limb(14 + x, -23 + dy + hd, 20 + x, -21 + dy + hd, 4.4, 2.8, C.fur); b.ball(22 + x, -21 + dy + hd, 2.4, 2.4, C.nose); b.box(22 + x, -21 + dy + hd, 1, 1, "#8c3f44"); b.box(14 + x, -18 + dy + hd, 6, 1, "#7a5a58"); b.box(17 + x, -18 + dy + hd, 1, 2, "#ffffff");
    b.poly([[3 + x, -27 + dy + hd], [6 + x, -32 + dy + hd], [13 + x, -33 + dy + hd], [18 + x, -28 + dy + hd], [18 + x, -25 + dy + hd], [4 + x, -25 + dy + hd]], C.leather); b.box(6 + x, -27 + dy + hd, 12, 1, "#5a3719"); b.box(13 + x, -29 + dy + hd, 3, 2, "#e0b04a");
    for (let i = 0; i < 6; i++) b.box(-1 + i * 2 + x, -20 + dy + i, 2, 1, i % 2 ? "#5b6070" : "#9aa1b2");
    // arma do Krill por cima da cabeça do Mo
    const g = turned(kx + 5, ky - 3, ka); krillGun(b, kx + 5, ky - 3, ka);
    b.limb(kx - 1, ky - 4, ...g(3, 1), 1.8, 1.4, C.krill, true); b.ball(...g(4, 1), 1.4, 1.4, C.skin);
    // braço de perto
    const [nex, ney, nhx, nhy] = o.near ?? [-19, -15, -15, -5];
    b.limb(-12 + x, -23 + dy, nex + x, ney + dy, 5.6, 5, C.fur, true); b.limb(nex + x, ney + dy, nhx + x, nhy + dy, 5, 4.4, C.fur); b.box(nex + x - 2, ney + dy - 2, 3, 3, C.spot);
    const ang = Math.atan2(nhy - ney, nhx - nex); claws(b, nhx + x, nhy + dy, o.near ? Math.cos(ang) : 0.35, o.near ? Math.sin(ang) : 0.6);
  }
  if (o.ground) b.bury();
  if (o.mound) mound(b, o.f ?? 0);
}

const moShots = volley<MoPose>(4, 0.19, { ready: { krillAim: 0 }, shot: [{ krillAim: -0.12, kick: 2 }, { krillAim: -0.05, kick: 1 }, { krillAim: 0 }], end: { krillAim: 0.08 } });
export const moKrill: HeroArt = {
  tall: 48, wide: 17, muzzle: [21, -37],
  attack: moShots.attack, near: { frames: 6, time: 0.55, hit: 0.24 }, special: { frames: 16, time: 1.9, hit: 1.1 },
  draw(b, pose, f) {
    if (pose === "run") return moBody(b, { phase: f / 6, dy: -at([0, 1, 1, 0, 1, 1], f), head: at([0, 1, 0, 0, 1, 0], f), near: at([[-18, -14, -11, -5], [-18, -14, -14, -5], [-19, -14, -19, -6], [-19, -14, -21, -7], [-19, -14, -18, -6], [-18, -14, -13, -5]] as [number, number, number, number][], f) });
    if (pose === "attack") return moBody(b, at(moShots.far, f));
    if (pose === "attack2") return moBody(b, at<MoPose>([{ near: [-21, -28, -20, -40], lean: -2 }, { near: [-20, -34, -14, -45], lean: -3, head: -1 }, { near: [2, -30, 18, -24], lean: 5, head: 1 }, { near: [5, -20, 21, -9], lean: 6, head: 2 }, { near: [-3, -16, 9, -5], lean: 3 }, { lean: 1 }], f));
    if (pose === "special") {
      const up: [number, number, number, number] = [-17, -34, -8, -47], upFar: [number, number, number, number] = [18, -34, 17, -47];
      const p: MoPose[] = [
        { near: [-6, -14, 8, -3], lean: 4, head: 3 }, { near: [-6, -14, 8, -3], lean: 5, head: 5, dy: 9, ground: true, mound: true }, { dy: 24, ground: true, mound: true }, { dy: 60, ground: true, mound: true }, { dy: 60, ground: true, mound: true }, { dy: 60, ground: true, mound: true }, { dy: 60, ground: true, mound: true }, { dy: 60, ground: true, mound: true }, { dy: 36, near: up, far: upFar, ground: true, mound: true },
        { near: up, far: upFar, dy: -4 }, { near: up, far: upFar, dy: -8, kick: 1 }, { near: [2, -30, 18, -24], lean: 5 }, { near: [5, -20, 21, -9], lean: 6 }, { near: [-20, -34, -14, -45], lean: -2 }, { near: [5, -20, 21, -9], lean: 6 }, { lean: 1 },
      ];
      return moBody(b, { ...at(p, f), f });
    }
    moBody(b, { dy: at([0, 0, 1, 1], f), krillAim: at([0.12, 0.16, 0.16, 0.1], f), head: at([0, 1, 1, 0], f) });
  },
  travel(t, dx) {
    if (t < 0.4) return { x: 0, y: 0 };
    if (t < 1.05) return { x: dx * smooth((t - 0.4) / 0.6), y: 0 };
    if (t < 1.6) return { x: dx, y: Math.max(0, Math.sin(((t - 1.05) / 0.3) * Math.PI)) * (t < 1.35 ? 14 : 0) };
    const k = Math.min(1, (t - 1.6) / 0.3);
    return { x: dx * (1 - k), y: Math.sin(k * Math.PI) * 18 };
  },
  punch(fx, _from, to) {
    fx.paint(0.24, (g, k) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const t = j / 11, a = -1.3 + t * 1.9; if (t > k * 2.4 || t < k * 2.4 - 1) continue; g.globalAlpha = 1 - k; g.fillStyle = i === 1 ? "#ffffff" : "#ffe2b0"; g.fillRect(Math.round(to.x - 18 + Math.cos(a) * (17 + i * 4)), Math.round(to.y + Math.sin(a) * (15 + i * 4)), 2, 2); } g.globalAlpha = 1; });
    fx.burst(to.x, to.y, "#ffe2b0", 9, 60);
  },
  shoot(fx, from, to) {
    // quatro chumbos por disparo, em sequência
    repeat(fx, 4, 0.19, () => pellets(fx, from, to, "#ffe27a", { n: 4, spread: 7, flash: 5 })); casings(fx, from, 4, 0.19, 20);
  },
  begin(fx, { self }) {
    let last = 0;
    fx.paint(1.05, (_, k) => { if (k - last < 0.05) return; last = k; const s = self(); fx.burst(s.x + (k < 0.38 ? 6 : -10), s.ground - 3, k % 0.1 > 0.05 ? "#9a6a42" : "#5a3820", 4, k < 0.38 ? 70 : 38, { g: 220 }); });
  },
  strike(fx, self, foes) {
    fx.shake(0.45); fx.burst(self.x + 8, self.ground - 2, "#8a5c38", 34, 120, { g: 260 }); fx.burst(self.x + 8, self.ground - 2, "#c99a62", 14, 80, { g: 240 });
    fx.paint(1.3, (g, k) => { g.globalAlpha = 1 - k; g.fillStyle = "#120a08"; g.beginPath(); g.ellipse(Math.round(self.x), self.ground, 22, 5, 0, 0, 7); g.fill(); g.fillStyle = "#7a4e2e"; for (let i = 0; i < 10; i++) g.fillRect(Math.round(self.x + Math.cos(i * 0.63) * 23), Math.round(self.ground + Math.sin(i * 0.63) * 5) - 1, 4, 3); g.globalAlpha = 1; }, "under");
    for (const f of foes) for (let n = 0; n < 2; n++) fx.paint(0.3 + n * 0.22, (g, k) => { const t = (k * (0.3 + n * 0.22) - n * 0.22) / 0.3; if (t < 0) return; for (let i = -1; i < 2; i++) line(g, f.x - 9 + i * 5, f.y - 12 + (n ? 24 : 0), f.x - 9 + i * 5 + 18 * Math.min(1, t * 2), f.y - 12 + (n ? 24 - 24 * Math.min(1, t * 2) : 24 * Math.min(1, t * 2)), 2, i ? "#ffe2b0" : "#ffffff", 1 - t); });
  },
};

// ---------- Vindicta ----------

const VI = { coat: "#cf2438", collar: "#4a1024", skirt: "#3b1733", skin: "#74b2ea", hair: "#e2f5ff", hairIn: "#a3cdf0", copper: "#d98a4e", black: "#2a2630", bow: "#e03048" };
const VI_HEAD = [
  "...hhhhh..",
  "..hhhhhhh.",
  ".hhhhhhshh",
  ".hhhhdsssh",
  "hhhhdssssh",
  "hhhdkkskkh",
  "hhhdswsswS",
  "hhhdsssssS",
  ".hhdsssSs.",
  ".hhddmmms.",
  ".hh.dsss..",
];

function rifle(b: Brush, x: number, y: number, a: number) {
  const p = turned(x, y, a), l = (u0: number, v0: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u0, v0), ...p(u1, v1), r, r, c);
  l(-10, 3, -4, 1, 3, "!#120c16"); l(-4, 0, 26, 0, 2, "!#120c16"); l(3, -4, 13, -4, 2, "!#120c16");
  l(-10, 3, -4, 1, 1.9, VI.black); l(-4, 0, 9, 0, 1.2, VI.black); l(-3, 0, 2, 0, 1.2, VI.copper); l(9, 0, 26, 0, 0.7, VI.copper); l(9, 1, 20, 1, 0.5, "!#5a4650"); l(4, -4, 13, -4, 1, VI.copper); l(13, -4, 13, -4, 1, "!#c9f2ff"); l(25, -1, 26, -1, 0.6, "!#ffd9a8");
  return p;
}
function crow(b: Brush, x: number, y: number, open: number) {
  const c = "#2c2938";
  b.ball(x, y, 3.4, 2.4, c); b.ball(x + 3, y - 3, 2, 1.8, c); b.box(x + 5, y - 3, 2, 1, "#d9a441"); b.box(x + 3, y - 4, 1, 1, "#ff4a3a"); b.limb(x - 3, y, x - 7, y + 1, 1.2, 0.6, c);
  if (open) { b.poly([[x - 3, y - 1], [x + 2, y - 1], [x - 2, y - 9], [x - 7, y - 10]], "#4c475e"); }
  else b.poly([[x - 4, y], [x + 2, y], [x - 3, y + 6], [x - 8, y + 5]], "#4c475e");
}

type VindictaPose = { up?: number; lean?: number; aim?: number; wave: number; back?: number; glint?: boolean };
function vindictaBody(b: Brush, o: VindictaPose) {
  const C = dressed(VI, { coat: "top", collar: "detail", skirt: "legs", hair: "hair", hairIn: "hair", skin: "skin" }, b.outfit);
  const low = -4 - (o.up ?? 0), dy = low + 4, x = o.lean ?? 0, w = (i: number) => Math.sin(o.wave * Math.PI * 2 + i * 0.75) * (0.6 + i * 0.28), back = o.back ?? 0;
  const spine = { x, sh: -29 + dy, hip: -18 + dy, w: 7, sway: w(3), flare: back };
  if (b.outfit) onSling(b, b.outfit.wear, spine);
  // trança enorme, ondulando como na água
  const node = (i: number): Pt => [-8 - i * (1.15 + back * 0.55) + x + w(i) * 0.4, -31 + i * (2.9 - back * 0.3) + dy + w(i) * 0.7];
  for (let i = 9; i >= 0; i--) { const [nx, ny] = node(i), r = i < 7 ? 3.7 - i * 0.1 : 2.8 - (i - 7) * 0.5; b.ball(nx, ny, r, r * 0.86, i % 2 ? C.hairIn : C.hair); }
  const [kx, ky] = node(7); b.ball(kx - 3, ky, 2.6, 1.8, C.bow); b.ball(kx + 3, ky, 2.6, 1.8, C.bow); b.box(kx - 1, ky - 1, 2, 3, "#8c1626");
  if (b.outfit) onBack(b, b.outfit.wear, spine);
  // pés descalços que se apagam
  for (const [lx, s] of [[3, 0.6], [-2, 1]]) { b.limb(lx + x, -7 + low, lx - 1 + x - back + w(3) * 0.3, 0 + low + (s < 1 ? -1 : 0), 1.8, 1.3, mix("#2a4a78", C.skin, s * 0.7)); b.box(lx - 2 + x - back + w(3) * 0.3, 1 + low + (s < 1 ? -1 : 0), 4, 2, mix("#24365e", C.skin, s * 0.35)); }
  // saia rasgada e queimada na barra
  const hem = -3 + low, l = -11 + x - back * 1.4, r = 9 + x - back * 0.6;
  b.poly([[-6 + x, -20 + dy], [6 + x, -20 + dy], [r, hem], [l, hem]], C.skirt); b.poly([[-6 + x, -20 + dy], [6 + x, -20 + dy], [7 + x, -14 + dy], [-8 + x, -14 + dy]], mix(C.coat, C.skirt, 0.45));
  for (let i = 0; i < 10; i++) b.box(l + i * 2, hem, 2, [3, 1, 2, 4, 1, 3, 2, 1, 3, 2][i], i % 2 ? "#2a1026" : C.skirt);
  b.limb(-1 + x, -14 + dy, -3 + x - back, -7 + dy, 0.5, 0.5, "!#5e2850");
  // casaco vermelho, gola e fivela
  b.poly([[-7 + x, -29 + dy], [7 + x, -29 + dy], [6 + x, -19 + dy], [-6 + x, -19 + dy]], C.coat); b.box(-6 + x, -21 + dy, 12, 3, "#1b141e"); b.box(1 + x, -21 + dy, 4, 3, "#d8dfe8"); b.box(2 + x, -20 + dy, 2, 1, "#1b141e");
  for (let i = 0; i < 3; i++) { b.limb(-6 + i * 2 + x, -18 + dy, -8 + i * 2 + x, -13 + dy, 0.7, 0.4, "!#a56a3c"); }
  if (b.outfit) onChest(b, b.outfit.wear, { x, sh: -29 + dy, hip: -18 + dy, w: 6.5, hw: 5, sway: w(3) * 0.5 });
  // cabeça e gola pontuda
  b.map(-4 + x, -39 + dy, VI_HEAD, { h: C.hair, H: C.hairIn, s: C.skin, S: "#a8d8fa", d: "#4477b8", k: "#162a55", w: "#f4ffff", m: "#27406f" });
  b.poly([[-5 + x, -30 + dy], [6 + x, -30 + dy], [9 + x, -27 + dy], [2 + x, -25 + dy], [-7 + x, -26 + dy]], C.collar); b.box(1 + x, -28 + dy, 2, 2, "#e0b04a");
  if (b.outfit) onHead(b, b.outfit.wear, -4 + x, -39 + dy, VI_HEAD, w(2));
  // braços e rifle
  const a = o.aim ?? 0.12, gx = 7 + x, gy = -22 + dy + a * 5;
  b.limb(5 + x, -26 + dy, gx + 6, gy + a * 6, 2.8, 2, mix(C.coat, "#170d2b", 0.25));
  const p = rifle(b, gx, gy, a);
  b.ball(...p(8, 1), 1.7, 1.7, C.skin); b.limb(-5 + x, -26 + dy, -7 + x, -21 + dy, 2.9, 2.4, C.coat, true); b.limb(-7 + x, -21 + dy, ...p(-2, 2), 2.1, 1.5, C.coat); b.ball(...p(-1, 2), 1.7, 1.7, C.skin);
  if (o.glint) { const [ex, ey] = p(14, -4); b.box(ex - 2, ey, 5, 1, "#e6fbff"); b.box(ex, ey - 2, 1, 5, "#e6fbff"); }
  // o corvo voa o tempo todo em cima dela
  const beat = Math.round(o.wave * 12); crow(b, 1 + Math.round(Math.sin(o.wave * Math.PI * 2) * 3), -52 - (o.up ?? 0) + (beat % 2), beat % 2);
}

const vindictaShots = volley<VindictaPose>(3, 0.231, { ready: { wave: 0, aim: 0 }, shot: (i) => [{ wave: i * 0.3 + 0.1, aim: -0.13, lean: -3, back: -1 }, { wave: i * 0.3 + 0.2, aim: -0.06, lean: -2 }, { wave: i * 0.3 + 0.3, aim: 0 }], end: { wave: 0.95, aim: 0.08 } });
export const vindicta: HeroArt = {
  tall: 41, wide: 9, muzzle: [33, -23],
  attack: vindictaShots.attack, near: { frames: 5, time: 0.45, hit: 0.2 }, special: { frames: 12, time: 1.75, hit: 1.15 },
  draw(b, pose, f) {
    if (pose === "run") return vindictaBody(b, { wave: f / 6, up: at([0, 1, 2, 2, 1, 0], f), lean: 2, back: 3, aim: 0.2 });
    if (pose === "attack") return vindictaBody(b, at(vindictaShots.far, f));
    // de perto ela empurra com o cano
    if (pose === "attack2") return vindictaBody(b, at<VindictaPose>([{ wave: 0, aim: -0.4, lean: -3 }, { wave: 0.2, aim: -0.6, lean: -4 }, { wave: 0.4, aim: 0.3, lean: 6, back: 2 }, { wave: 0.6, aim: 0.35, lean: 5, back: 1 }, { wave: 0.8, aim: 0.15 }], f));
    if (pose === "special") return vindictaBody(b, at<VindictaPose>([
      { wave: 0, aim: 0.1 }, { wave: 0.12, back: 2, aim: 0.1 }, { wave: 0.25, aim: 0.18 }, { wave: 0.37, aim: 0.2 }, { wave: 0.5, aim: 0.2, glint: true }, { wave: 0.62, aim: 0.2, glint: true }, { wave: 0.75, aim: 0.2, glint: true },
      { wave: 0.87, aim: -0.3, lean: -7, back: -2 }, { wave: 0, aim: -0.24, lean: -8, back: -2 }, { wave: 0.12, aim: -0.05, lean: -5 }, { wave: 0.25, aim: 0.05, lean: -2 }, { wave: 0.37, aim: 0.1 },
    ], f));
    vindictaBody(b, { wave: f / 4, up: at([0, 1, 2, 1], f) });
  },
  travel(t) {
    const k = t < 0.4 ? smooth(t / 0.4) : t > 1.35 ? 1 - smooth((t - 1.35) / 0.4) : 1;
    return { x: -8 * k, y: 26 * k };
  },
  shoot(fx, from, to) {
    bullet(fx, from, to, "#bfeaff", { n: 3, gap: 0.231, spread: 1, tail: 46, time: 0.08, flash: 6 });
  },
  punch: hitFist,
  begin(fx, { self, target }) {
    // o palco escurece e a mira procura o alvo
    fx.paint(1.35, (g, k) => { g.globalAlpha = 0.55 * Math.min(1, k * 4, (1 - k) * 5); g.fillStyle = "#070b1c"; if (!fx.open) g.fillRect(-9, -9, fx.width + 18, 200); g.globalAlpha = 1; const s = self(); fx.glow(g, s.x, s.y, 44, "#5fb4ff", 0.5 * Math.min(1, k * 4, (1 - k) * 5)); }, "under");
    fx.paint(1.12, (g, k) => {
      const s = self(), to = target();
      if (!to || k < 0.3) return;
      const t = Math.min(1, (k - 0.3) / 0.4), y = to.y + Math.sin(k * 16) * 9 * (1 - t);
      line(g, s.x + 34, s.y - 4, to.x, y, 1, "#9fe0ff", 0.25 + 0.45 * t);
      const r = Math.round(16 - 7 * t); g.fillStyle = "#e6fbff";
      for (const d of [-1, 1]) { g.fillRect(Math.round(to.x + d * r) - 2, Math.round(y), 4, 1); g.fillRect(Math.round(to.x), Math.round(y + d * r) - 2, 1, 4); }
    });
  },
  strike(fx, self, _foes, main) {
    const x0 = self.x + 34, y0 = self.y - 5;
    if (!main) return;
    const to = ahead(x0, main);
    fx.shake(0.4);
    const far = { x: x0 + (to.x - x0) * 1.6, y: y0 + (to.y - y0) * 1.6 };
    fx.paint(0.42, (g, k) => { for (const [w, c, a] of [[9, "#3b8fe0", 0.35], [5, "#8fd8ff", 0.8], [2, "#ffffff", 1]] as const) line(g, x0, y0, far.x, far.y, Math.max(1, Math.round(w * (1 - k))), c, a * (1 - k)); fx.glow(g, x0, y0, 40, "#8fd8ff", 0.9 * (1 - k)); fx.glow(g, to.x, to.y, 46, "#8fd8ff", 0.9 * (1 - k)); });
    fx.burst(to.x, to.y, "#d6f0ff", 26, 110); fx.burst(to.x, to.y, "#2c2938", 14, 60, { g: 40 });
  },
};


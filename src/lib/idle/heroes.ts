import { mix, turned, type Brush, type Pt } from "./brush";

/**
 * Os heróis do Deadlock em pixel. A descrição que guia cada um está em docs/idle-herois.md.
 * Cada herói é um corpo desenhado por código (poses e quadros) mais os efeitos dos golpes dele.
 */

export type ArtPose = "idle" | "run" | "attack" | "attack2" | "special" | "down";
/** Um lugar no palco, em pixels: `y` é a altura do peito e `ground` a do chão. */
export type Spot = { x: number; y: number; ground: number };
type Paint = (g: CanvasRenderingContext2D, k: number) => void;
/** O que um golpe pode fazer no palco. `k` do paint vai de 0 a 1 ao longo da vida do efeito. */
export type Fx = {
  calm: boolean; width: number;
  burst: (x: number, y: number, color: string, n: number, force?: number, opts?: { g?: number; add?: boolean; vx?: number }) => void;
  paint: (life: number, draw: Paint, layer?: "under" | "over") => void;
  glow: (g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number) => void;
  shake: (n: number) => void;
};
type Move = { frames: number; /** Duração e momento do acerto, em segundos. */ time: number; hit: number };

export type HeroArt = {
  /** Altura para a barra de vida, do chão ao topo da cabeça. */
  tall: number; wide: number;
  /** Ponta da arma, a partir dos pés. */
  muzzle: Pt;
  attack: Move; special: Move;
  /** A cada quantos ataques entra o segundo golpe. */
  every2?: number;
  draw: (b: Brush, pose: ArtPose, f: number) => void;
  /** Para onde o corpo vai durante o especial; `dx` é a distância até o alvo. */
  travel?: (t: number, dx: number) => { x: number; y: number };
  shoot: (fx: Fx, from: Spot, to: Spot, second: boolean) => void;
  /** Começo do especial: mira, luz, preparação. */
  begin?: (fx: Fx, self: () => Spot, target: () => Spot | undefined) => void;
  strike: (fx: Fx, self: Spot, foes: Spot[], main: Spot | undefined) => void;
};

const at = <T,>(list: readonly T[], f: number): T => list[Math.max(0, Math.min(list.length - 1, f))];
const smooth = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };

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
  }
}

const line = (g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, c: string, a = 1) => {
  // traço em pixels inteiros, sem borda borrada
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  g.globalAlpha = a; g.fillStyle = c;
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2), w, w);
  g.globalAlpha = 1;
};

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

function tome(b: Brush, x: number, y: number, open: boolean) {
  if (open) {
    b.poly([[x - 8, y], [x, y + 2], [x, y + 10], [x - 8, y + 8]], "#efe0b8"); b.poly([[x, y + 2], [x + 8, y], [x + 8, y + 8], [x, y + 10]], "#efe0b8");
    b.box(x - 6, y + 3, 4, 1, "#9a3b34"); b.box(x - 6, y + 5, 4, 1, "#7d6a4c"); b.box(x + 2, y + 3, 4, 4, "#9a3b34"); b.box(x + 3, y + 4, 2, 2, "#efe0b8"); b.box(x - 8, y + 9, 17, 2, "#5f3519");
    return;
  }
  b.box(x - 1, y - 1, 12, 14, "#1f0f0b"); b.box(x + 2, y + 2, 9, 11, "#f0e2ba"); b.box(x + 2, y + 11, 9, 1, "#b39b6c"); b.box(x + 10, y + 3, 1, 9, "#b39b6c");
  b.box(x, y, 10, 11, "#8a4a24"); b.box(x, y, 10, 1, "#c07c46"); b.box(x, y, 2, 11, "#5a2c16"); b.box(x + 8, y, 2, 2, AB.metal); b.box(x + 8, y + 9, 2, 2, AB.metal);
  // círculo ocultista na capa
  b.box(x + 4, y + 3, 3, 1, AB.gold); b.box(x + 4, y + 7, 3, 1, AB.gold); b.box(x + 3, y + 4, 1, 3, AB.gold); b.box(x + 7, y + 4, 1, 3, AB.gold); b.box(x + 5, y + 5, 1, 1, "#ff6a5c");
}

function shotgun(b: Brush, x: number, y: number, a: number) {
  const p = turned(x, y, a), l = (u0: number, v0: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u0, v0), ...p(u1, v1), r, r, c);
  l(-1, 0, -5, 4, 2.6, "!#1a1220"); l(1, -1.5, 17, -1.5, 2.9, "!#1a1220");
l(-1, 0, -5, 4, 1.6, "!#9a5a2c"); l(-2, 0, -5, 3, 0.5, "!#cf8a4e"); l(1, -0.5, 17, -0.5, 1.2, "!#69728a"); l(1, -2.6, 17, -2.6, 0.9, "!#dfe5f0"); l(9, -1.6, 17, -1.6, 0.4, "!#a3adc2");
  l(4.5, -1.5, 5.5, -1.5, 3.2, "!#1a1220"); l(4.5, -1.5, 5.5, -1.5, 2.4, "!#8c96ad"); l(4, -2.6, 6, -2.6, 0.8, "!#f4f7fc"); l(4, 0, 6, 0, 0.5, "!#c8323a"); l(17, -2.5, 17, 0, 0.7, "!#2b2f3d");
}

const fist = (b: Brush, x: number, y: number, c: string) => { b.ball(x, y, 3.4, 3.2, c, true); for (let i = -1; i < 2; i++) b.box(x + i * 2, y - 1, 1, 2, mix(c, "#170d2b", 0.55)); };

type AbramsPose = { dy?: number; lean?: number; gun?: number | null; fists?: "up" | "down"; flare?: number; phase?: number | null; spread?: number; open?: boolean; sway?: number };
function abramsBody(b: Brush, o: AbramsPose) {
  const dy = o.dy ?? 0, x = o.lean ?? 0, fl = o.flare ?? 0, sway = o.sway ?? 0;
  // cauda
  b.limb(-7, -13 + dy, -16, -7 + dy - fl, 1.4, 1.2, "#6d4a9c"); b.limb(-16, -7 + dy - fl, -20, -12 + dy - fl + sway, 1.2, 0.7, "#6d4a9c");
  // avesso do sobretudo atrás das pernas
  b.poly([[-10 + x, -22 + dy], [10 + x, -22 + dy], [13 + fl, -6 + dy - fl], [-14 - fl, -5 + dy - fl]], AB.coatIn, true);
  // braço de trás, quando não segura a arma
  if (o.fists === "up") b.limb(9 + x, -30 + dy, 13 + x, -44 + dy, 4, 3, mix(AB.coat, "#170d2b", 0.3));
  if (o.fists === "down") b.limb(9 + x, -28 + dy, 17 + x, -12 + dy, 4, 3, mix(AB.coat, "#170d2b", 0.3));
  legs(b, { far: 4, near: -4, hip: -15 + dy, r: 3.6, pants: AB.pants, shoe: AB.shoe, stride: 6, shoeW: 7 }, o.phase ?? null, o.spread ?? 0);
  // abas do sobretudo
  b.poly([[-11 + x, -20 + dy], [-2 + x, -20 + dy], [-5 - fl * 0.6 + sway, -4 + dy - fl], [-15 - fl + sway, -5 + dy - fl]], AB.coat);
  b.poly([[6 + x, -20 + dy], [11 + x, -20 + dy], [13 + fl + sway, -6 + dy - fl], [8 + fl * 0.5 + sway, -5 + dy - fl]], AB.coat);
  // tronco
  b.poly([[-13 + x, -33 + dy], [12 + x, -33 + dy], [10 + x, -18 + dy], [-10 + x, -18 + dy]], AB.coat);
  b.poly([[1 + x, -33 + dy], [9 + x, -33 + dy], [7 + x, -19 + dy], [2 + x, -19 + dy]], AB.shirt);
  b.box(5 + x, -32 + dy, 2, 11, AB.tie); b.box(4 + x, -32 + dy, 4, 2, mix(AB.tie, "#ffffff", 0.25));
  b.limb(-9 + x, -31 + dy, 1 + x, -21 + dy, 1, 1, AB.leather); b.box(-3 + x, -28 + dy, 4, 6, "#5e3519"); b.box(-3 + x, -28 + dy, 4, 1, "#b87a44");
  b.box(-10 + x, -20 + dy, 21, 2, "#5e3519"); b.box(4 + x, -20 + dy, 3, 2, AB.gold);
  // gola alta e cabeça
  b.poly([[-7 + x, -40 + dy], [-1 + x, -37 + dy], [0 + x, -30 + dy], [-9 + x, -31 + dy]], AB.coat);
  b.map(-2 + x, -43 + dy, AB_HEAD, { h: AB.hair, H: "#3b3a58", s: AB.skin, S: "#a9caf7", d: "#4f74bd", k: "#141021", w: "#ffffff", o: AB.horn });
  b.poly([[-2 + x, -34 + dy], [3 + x, -31 + dy], [1 + x, -27 + dy], [-5 + x, -31 + dy]], mix(AB.coat, "#ffffff", 0.14));
  b.poly([[10 + x, -36 + dy], [12 + x, -33 + dy], [9 + x, -28 + dy], [8 + x, -32 + dy]], AB.coat);

  if (o.fists) {
    const down = o.fists === "down", [ex, ey, hx, hy] = down ? [-7, -18, 7, -4 - dy] : [-15, -40, -6, -51];
    b.limb(-11 + x, -29 + dy, ex + x, ey + dy, 5, 4, AB.coat, true); b.limb(ex + x, ey + dy, hx + x, hy + dy, 4, 3.4, AB.coat);
    fist(b, down ? 9 + x : hx + x + 1, down ? -3 : hy + dy, "#9d9be8");
    fist(b, down ? 19 + x : 13 + x, down ? -4 : -48 + dy, "#7f7ccb");
    if (!down) tome(b, -20 + x, -42 + dy, true);
    return;
  }
  // braço da frente estendido com a escopeta
  const a = o.gun ?? 0.45, hx = 14 + x, hy = -22 + dy + a * 8;
  b.limb(10 + x, -29 + dy, hx - 2, hy, 4, 3, mix(AB.coat, "#170d2b", 0.18));
  shotgun(b, hx, hy, a);
  b.ball(hx, hy, 2.6, 2.6, "#a9a6ec");
  // braço de perto e o livro preso na corrente
  const bx = -19 + x + sway, by = -19 + dy;
  b.limb(-11 + x, -29 + dy, -15 + x, -22 + dy, 5, 4.2, AB.coat, true); b.limb(-15 + x, -22 + dy, -15 + x, -17 + dy, 4.2, 3.2, AB.coat);
  b.box(-18 + x, -16 + dy, 7, 2, mix(AB.coat, "#ffffff", 0.22)); b.ball(-14 + x, -13 + dy, 2.6, 2.6, "#a9a6ec");
  tome(b, bx - 1, by + 7, !!o.open);
  for (const [cx, cy] of [[-12, -11], [-11, -9], [-12, -7], [-14, -6]]) b.box(cx + x + sway, cy + dy, 1, 2, "#e4e9f2");
}

const abrams: HeroArt = {
  tall: 45, wide: 15, muzzle: [31, -25],
  attack: { frames: 6, time: 0.6, hit: 0.2 }, special: { frames: 12, time: 1.5, hit: 0.8 },
  draw(b, pose, f) {
    if (pose === "run") return abramsBody(b, { phase: f / 6, dy: -at([0, 1, 2, 0, 1, 2], f), sway: at([0, 1, 1, 0, -1, -1], f), gun: 0.4 });
    if (pose === "attack") return abramsBody(b, at<AbramsPose>([{ gun: 0.15 }, { gun: 0, lean: 1 }, { gun: -0.42, lean: -3, sway: -2 }, { gun: -0.62, lean: -2, sway: -1 }, { gun: -0.15 }, { gun: 0.25 }], f));
    if (pose === "special") return abramsBody(b, at<AbramsPose>([
      { dy: 3, gun: 0.6, spread: 2 }, { dy: 6, fists: "down", spread: 3, lean: 2 }, { dy: -2, fists: "up", flare: 1, spread: 1 }, { fists: "up", flare: 2 }, { fists: "up", flare: 4 }, { dy: 2, fists: "down", flare: 7, lean: 2 },
      { dy: 9, fists: "down", spread: 7, lean: 3, flare: 3 }, { dy: 9, fists: "down", spread: 7, lean: 3 }, { dy: 7, fists: "down", spread: 5, lean: 2 }, { dy: 3, gun: 0.5, spread: 2 }, { gun: 0.4, phase: 0.2 }, { gun: 0.4, phase: 0.6 },
    ], f));
    abramsBody(b, { dy: at([0, 0, 1, 1], f), gun: 0.45 + at([0, 0.03, 0.06, 0.03], f), sway: at([0, 1, 0, -1], f) });
  },
  travel(t, dx) {
    if (t < 0.24) return { x: 0, y: 0 };
    if (t < 0.8) { const k = (t - 0.24) / 0.56; return { x: dx * smooth(k), y: Math.sin(k * Math.PI) ** 0.7 * 128 }; }
    return { x: dx * (1 - smooth((t - 1.15) / 0.35)), y: 0 };
  },
  shoot(fx, from, to) {
    fx.paint(0.09, (g) => { g.fillStyle = "#fff6d8"; g.fillRect(from.x, from.y - 3, 9, 7); g.fillStyle = "#ffb347"; g.fillRect(from.x + 7, from.y - 6, 4, 13); g.fillRect(from.x + 11, from.y - 2, 5, 5); fx.glow(g, from.x + 6, from.y, 30, "#ffb347", 0.8); });
    fx.paint(0.13, (g, k) => { for (let i = 0; i < 7; i++) { const x = from.x + 8 + k * 34, y = from.y + (i - 3) * (1 + k * 4); line(g, x - 5, y - (i - 3) * 0.5, x, y, 1, i % 2 ? "#ffe9b0" : "#ffcf6b"); } });
    fx.paint(0.55, (g, k) => { const x = from.x - 18 - k * 12, y = from.y - 6 - Math.sin(k * 2.6) * 16 + k * 22; g.fillStyle = "#c8323a"; g.fillRect(Math.round(x), Math.round(y), 3, 2); g.fillStyle = "#e0b04a"; g.fillRect(Math.round(x) + 3, Math.round(y), 1, 2); });
    fx.burst(to.x - 4, to.y + 2, "#ffcf6b", 7, 48);
  },
  strike(fx, self, foes) {
    const { x, ground: y } = self, cracks = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * Math.PI * 2 + 0.2, n: 22 + ((i * 13) % 20) }));
    fx.shake(0.6);
    fx.paint(1.5, (g, k) => {
      for (const c of cracks) { const l = c.n * Math.min(1, k * 9), mx = x + Math.cos(c.a) * l * 0.5 + 3, my = y + Math.sin(c.a) * l * 0.16; line(g, x, y, mx, my, 2, "#07060c", 1 - k); line(g, mx, my, x + Math.cos(c.a) * l, y + Math.sin(c.a) * l * 0.3, 1, "#07060c", 1 - k); }
      if (k < 0.3) fx.glow(g, x, y, 60, "#6ea2ff", 0.7 * (1 - k / 0.3));
    }, "under");
    fx.paint(0.38, (g, k) => { g.globalAlpha = 1 - k; g.strokeStyle = "#cfe0ff"; g.lineWidth = 2; g.beginPath(); g.ellipse(Math.round(x), y, 10 + k * 62, 3 + k * 15, 0, 0, 7); g.stroke(); g.globalAlpha = 1; });
    fx.burst(x, y, "#8f97ad", 26, 95, { g: 230 }); fx.burst(x, y, "#4d5266", 18, 70, { g: 230 });
    // o livro puxa a vida de quem foi atingido
    for (const f of foes) fx.paint(0.7, (g, k) => { for (let i = 0; i < 5; i++) { const t = Math.min(1, Math.max(0, k * 1.7 - i * 0.13)); if (t <= 0 || t >= 1) continue; g.fillStyle = i % 2 ? "#ff8f9c" : "#ff4d67"; g.fillRect(Math.round(f.x + (x - 14 - f.x) * t), Math.round(f.y + (y - 26 - f.y) * t - Math.sin(t * Math.PI) * 12), 2, 2); } });
  },
};

// ---------- Grey Talon ----------

const GT = { tunic: "#f0712b", cloth: "#f2ead8", skin: "#a9683f", hair: "#f4f0e6", pants: "#23493f", apron: "#a5703c", teal: "#3f7f86", quiver: "#2a2a33", jade: "#45c08a", bow: "#efe6cf", gold: "#e3a83a", shoe: "#6b3a26" };
const GT_HEAD = [
  "...HHHHH..",
  ".HHhhhhhH.",
  "HHhhhhhhhh",
  "Hhhhhsssss",
  "hhhhskkskk",
  "hHhsswkswk",
  "hHhsssssSs",
  "hHhdsssdS.",
  "hHhdsskks.",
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

type TalonPose = { dy?: number; lean?: number; aim?: number; pull?: number; arrows?: number; hand?: "string" | "quiver" | "free" | "rest"; phase?: number | null; spread?: number; air?: number; look?: number; sway?: number; noOwl?: boolean };
function talonBody(b: Brush, o: TalonPose) {
  const dy = o.dy ?? 0, x = o.lean ?? 0, sway = o.sway ?? 0, air = o.air ?? 0;
  // trança e aljava nas costas
  b.poly([[-15 + x, -29 + dy], [-6 + x, -31 + dy], [-3 + x, -11 + dy], [-12 + x, -9 + dy]], GT.quiver);
  for (let i = 0; i < 3; i++) b.limb(-12 + i * 3 + x, -27 + dy, -9.5 + i * 3 + x, -12 + dy, 0.8, 0.8, i === 1 ? "!#6fe0ab" : `!${GT.jade}`);
  for (let i = 0; i < 3; i++) { b.box(-14 + i * 3 + x, -34 + dy + (i % 2), 2, 4, "#fff9ea"); b.box(-14 + i * 3 + x, -32 + dy + (i % 2), 1, 2, "#cfc4aa"); }
  if (!o.noOwl) owl(b, -11 + x, -35 + dy, o.look ?? 0);
  legs(b, { far: 4, near: -4, hip: -11 + dy, r: 4, pants: GT.pants, shoe: GT.shoe, stride: 5 }, o.phase ?? null, o.spread ?? 0);
  // braço do arco, atrás do corpo
  const a = o.aim ?? 0.25, hx = 12 + x + (o.pull ? 1 : 0), hy = -17 + dy + a * 9;
  b.limb(6 + x, -19 + dy, hx - 3, hy, 3, 2.3, GT.teal);
  // túnica, xale branco e avental
  b.poly([[-9 + x, -22 + dy], [8 + x, -22 + dy], [8 + x, -11 + dy], [-9 + x, -11 + dy]], GT.tunic);
  b.poly([[0 + x, -22 + dy], [8 + x, -22 + dy], [8 + x, -13 + dy], [5 + x, -13 + dy]], GT.cloth);
  b.poly([[-7 + x, -11 + dy], [5 + x, -11 + dy], [6 + sway + air, -6 + dy - air], [-9 + sway - air, -4 + dy - air]], GT.apron);
  b.box(-9 + x, -12 + dy, 17, 2, "#5f3420"); b.box(4 + x, -12 + dy, 4, 4, "#c23b2c"); b.box(4 + x, -12 + dy, 4, 1, "#ef8060"); b.box(-2 + x, -12 + dy, 2, 2, GT.gold);
  // cabeça e mechas compridas
  b.map(-3 + x, -31 + dy, GT_HEAD, { h: "#d9d3c8", H: GT.hair, s: GT.skin, S: "#d08d5c", d: "#7a452c", k: "#3a2018", w: "#fff6e0" });
  b.limb(-2 + x, -22 + dy, -1 + x + sway * 0.5, -14 + dy, 1.4, 0.9, GT.hair); b.limb(-6 + x, -24 + dy, -9 + x - sway - air, -13 + dy, 1.8, 1.2, GT.hair); b.box(-10 + x - sway - air, -13 + dy, 3, 2, "#c23b2c");
  const string = bow(b, hx, hy, a, o.pull ?? 0, o.arrows ?? 0);
  b.ball(hx, hy, 1.9, 1.9, GT.skin);
  // braço que puxa a corda
  const hand: Pt = o.hand === "string" ? string : o.hand === "quiver" ? [-9 + x, -30 + dy] : o.hand === "free" ? [-14 + x, -21 + dy] : [-8 + x, -10 + dy];
  const el: Pt = o.hand === "string" ? [Math.min(-8 + x, hand[0] - 3), hand[1] + 1] : o.hand === "quiver" ? [-15 + x, -23 + dy] : [-11 + x, -15 + dy];
  b.limb(-6 + x, -19 + dy, ...el, 3.6, 3, GT.tunic, true); b.limb(...el, ...hand, 2.3, 1.7, o.hand === "string" ? GT.tunic : GT.skin, true); b.ball(...hand, 1.9, 1.9, GT.skin);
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

// a coruja de lado, mergulhando de garras à frente
const OWL_COLORS: Record<string, string> = { k: "#0d2a1f", g: "#4fe39a", l: "#b8ffd8", d: "#2a9a66", y: "#f5ffd0", o: "#e3a83a" };
const OWL_UP = [".kkk..............", "kllgk.............", "kgllgkk...........", ".kgllggk...kk.kk..", "..kgglggk.kggkggk.", "...kdggggkgggggggk", "..kkdggggggggyykgk", "kkddggggggggglykgk", "kdddggggggggggoogk", ".kkkddggggggggggk.", "....kkddggggggkk..", "......kkkokkok....", ".........oo.oo...."];
const OWL_DOWN = ["...........kk.kk..", "..........kggkggk.", ".........kgggggggk", "..kkkkkkkggggyykgk", "kkddggggggggglykgk", "kdddggggggggggoogk", ".kkkdgglggggggggk.", "...kdggllgggggkk..", "..kdgggllgkkokk...", ".kdggglgk..ooo....", ".kgglgkk..........", "..kkkk............"];

const greyTalon: HeroArt = {
  tall: 32, wide: 12, muzzle: [26, -17],
  attack: { frames: 7, time: 0.72, hit: 0.42 }, special: { frames: 12, time: 1.7, hit: 0.95 },
  draw(b, pose, f) {
    if (pose === "run") return talonBody(b, { phase: f / 6, dy: -at([0, 1, 1, 0, 1, 1], f), sway: at([0, -1, -1, 0, 1, 1], f), aim: 0.35, hand: "rest" });
    if (pose === "attack") return talonBody(b, at<TalonPose>([{ hand: "quiver", aim: 0.1 }, { hand: "string", aim: 0, arrows: 1, pull: 2 }, { hand: "string", aim: 0, arrows: 1, pull: 6 }, { hand: "string", aim: 0, arrows: 1, pull: 9, lean: -1 }, { hand: "free", aim: 0, lean: -2, sway: -2 }, { hand: "free", aim: 0.05, lean: -1, sway: -1 }, { hand: "rest", aim: 0.2 }], f));
    if (pose === "special") return talonBody(b, at<TalonPose>([
      { dy: 4, spread: 2, hand: "quiver", look: 1 }, { dy: -2, hand: "quiver", air: 1, noOwl: true }, { spread: 2, hand: "string", arrows: 3, pull: 3, aim: 0.3, air: 2, noOwl: true }, { spread: 3, hand: "string", arrows: 3, pull: 6, aim: 0.5, air: 2, noOwl: true },
      { spread: 3, hand: "string", arrows: 3, pull: 9, aim: 0.55, air: 2, noOwl: true, sway: 1 }, { spread: 3, hand: "string", arrows: 3, pull: 9, aim: 0.55, air: 2, noOwl: true }, { spread: 3, hand: "free", aim: 0.5, air: 3, lean: -2, noOwl: true }, { spread: 3, hand: "free", aim: 0.4, air: 3, lean: -1, noOwl: true, sway: 1 },
      { spread: 2, hand: "free", aim: 0.3, air: 4, noOwl: true }, { spread: 2, hand: "free", aim: 0.3, air: 4, noOwl: true, sway: 1 }, { dy: 4, spread: 3, hand: "rest", aim: 0.3 }, { dy: 1, hand: "rest", aim: 0.25 },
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
  begin(fx, self) {
    // vento sob os pés no salto
    fx.paint(0.5, (g, k) => { const s = self(); for (let i = 0; i < 5; i++) line(g, s.x - 14 + i * 7, s.ground - 4 - k * 34 - (i % 2) * 8, s.x - 14 + i * 7, s.ground + 6 - k * 34 - (i % 2) * 8, 1, "#c9ffe2", 0.7 * (1 - k)); });
  },
  strike(fx, self, foes, main) {
    const target = main ?? foes[0];
    if (!target) return;
    for (let i = 0; i < 9; i++) { const f = i < 5 || !foes.length ? target : foes[i % foes.length]; flyingArrow(fx, self, { x: f.x + (i - 4) * 5, y: f.ground - 2 - (i % 3) * 3 }, 0.13 + i * 0.035, 0.7); }
    // a coruja mergulha e explode no alvo
    fx.paint(0.62, (g, k) => {
      const t = Math.min(1, k * 1.25), x = self.x - 10 + (target.x - self.x + 10) * t, y = self.y - 26 + (target.y - self.y + 26) * t * t, flap = Math.floor(k * 14) % 2;
      if (t >= 1) return;
      fx.glow(g, x, y, 26, "#4dffa6", 0.7);
      for (let i = 1; i < 5; i++) { g.globalAlpha = 0.35 / i; g.fillStyle = "#7dffc0"; g.fillRect(Math.round(x - i * 7), Math.round(y - i * 3), 5, 2); }
      g.globalAlpha = 1;
      const rows = flap ? OWL_UP : OWL_DOWN;
      rows.forEach((row, n) => { for (let c = 0; c < row.length; c++) { const color = OWL_COLORS[row[c]]; if (color) { g.fillStyle = color; g.fillRect(Math.round(x) - 9 + c, Math.round(y) - 7 + n, 1, 1); } } });
    });
    fx.paint(0.85, (g, k) => { const t = (k * 0.85 - 0.5) / 0.35; if (t < 0) return; fx.glow(g, target.x, target.y, 48, "#4dffa6", 0.9 * (1 - t)); g.globalAlpha = 1 - t; g.strokeStyle = "#c9ffe2"; g.lineWidth = 2; g.beginPath(); g.ellipse(Math.round(target.x), Math.round(target.y), 6 + t * 30, 6 + t * 24, 0, 0, 7); g.stroke(); g.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; g.fillStyle = i % 2 ? "#4fe39a" : "#eafff3"; g.globalAlpha = 1 - t; g.fillRect(Math.round(target.x + Math.cos(a) * t * 34), Math.round(target.y + Math.sin(a) * t * 26 + t * t * 14), 3, 2); } g.globalAlpha = 1; });
  },
};

// ---------- Mo & Krill ----------

const MK = { fur: "#e4ded2", spot: "#a49d98", top: "#cdb98a", pants: "#6a55b0", leather: "#94653a", nose: "#f29a94", claw: "#fff4dc", krill: "#7c66c8", skin: "#cbb8b0", hair: "#2b2030", earth: "#6b4428" };
const KRILL_HEAD = ["..h.hh.", ".hhhhh.", "hhhHhhh", "hhsssss", "hsskssk", "hsssssS", ".ssmms."];

function claws(b: Brush, x: number, y: number, dx: number, dy: number) {
  b.ball(x, y, 5, 4.6, MK.leather, true); b.box(x - 3, y - 2, 6, 1, "#c99a62");
  for (let i = -1; i < 2; i++) { const ox = dy * i * 3, oy = -dx * i * 3; b.limb(x + dx * 4 + ox, y + dy * 4 + oy, x + dx * 9 + ox, y + dy * 9 + oy, 1.3, 0.5, `!${MK.claw}`); }
}
function mound(b: Brush, f: number) {
  b.poly([[-17, 1], [-11, -6], [-3, -10 - (f % 2)], [5, -9 + (f % 2)], [12, -5], [18, 1]], MK.earth);
  for (let i = 0; i < 6; i++) b.box(-13 + i * 5, -3 - ((i * 7 + f * 3) % 6), 2, 2, i % 2 ? "#9a6a42" : "#432818");
}

type MoPose = { dy?: number; lean?: number; phase?: number | null; near?: [number, number, number, number]; far?: [number, number, number, number]; kick?: number; krillAim?: number; ground?: boolean; mound?: boolean; f?: number; head?: number };
function moBody(b: Brush, o: MoPose) {
  const dy = o.dy ?? 0, x = o.lean ?? 0, hd = o.head ?? 0;
  if (dy < 40) {
    legs(b, { far: 7, near: -7, hip: -9 + dy, r: 5, pants: MK.pants, shoe: "#5b5058", stride: 4, shoeW: 9 }, o.phase ?? null);
    // braço de trás
    const [fex, fey, fhx, fhy] = o.far ?? [17, -15, 15, -5];
    b.limb(9 + x, -23 + dy, fex + x, fey + dy, 5, 4.4, mix(MK.fur, "#170d2b", 0.25)); b.limb(fex + x, fey + dy, fhx + x, fhy + dy, 4.4, 4, mix(MK.fur, "#170d2b", 0.25)); claws(b, fhx + x, fhy + dy, o.far ? 0.7 : 0.35, o.far ? -0.7 : 0.6);
    // corcunda, regata e calça com a jaqueta amarrada
    b.ball(-3 + x, -20 + dy, 15, 13, MK.fur); b.ball(0 + x, -17 + dy, 12, 11, MK.top); b.box(-6 + x, -31 + dy, 3, 6, MK.top); b.box(6 + x, -29 + dy, 3, 5, MK.top);
    for (const [sx, sy, w, h] of [[-14, -22, 4, 3], [-11, -28, 3, 2], [-16, -16, 3, 3]]) b.box(sx + x, sy + dy, w, h, MK.spot);
    b.box(1 + x, -14 + dy, 4, 1, "#a08c60"); b.box(-3 + x, -10 + dy, 5, 1, "#a08c60");
    b.poly([[-14 + x, -11 + dy], [13 + x, -11 + dy], [14, -4 + dy], [-14, -4 + dy]], MK.pants); b.poly([[-2 + x, -12 + dy], [6 + x, -12 + dy], [8 + x, -3 + dy], [3 + x, -6 + dy], [-2 + x, -2 + dy]], "#8a74d0"); b.ball(2 + x, -11 + dy, 3, 2, "#a08ce0");
    // Krill no ombro
    const ka = o.krillAim ?? 0.12, kx = -9 + x - (o.kick ?? 0), ky = -33 + dy;
    b.limb(kx + 1, ky + 1, kx + 5, ky + 5, 2.4, 2, MK.krill, true); b.limb(kx + 5, ky + 5, kx + 5, ky + 9, 1.8, 1.6, "#5b4a94"); b.box(kx + 4, ky + 9, 4, 2, "#e8dcc0");
    b.poly([[kx - 4, ky - 6], [kx + 4, ky - 6], [kx + 4, ky + 3], [kx - 4, ky + 3]], MK.krill); b.box(kx - 4, ky + 1, 8, 2, "#7a4e2a"); b.limb(kx - 3, ky - 5, kx + 2, ky, 0.7, 0.7, "!#7a4e2a");
    b.map(kx - 3, ky - 13, KRILL_HEAD, { h: MK.hair, H: "#5a4860", s: MK.skin, S: "#e4d4ca", k: "#1a1220", m: "#8a5a58" });
    // cabeça do Mo: capacete de couro tapando os olhos e focinho rosa
    b.ball(11 + x, -25 + dy + hd, 8, 7, MK.fur, true); b.limb(14 + x, -23 + dy + hd, 20 + x, -21 + dy + hd, 4.4, 2.8, MK.fur); b.ball(22 + x, -21 + dy + hd, 2.4, 2.4, MK.nose); b.box(22 + x, -21 + dy + hd, 1, 1, "#8c3f44"); b.box(14 + x, -18 + dy + hd, 6, 1, "#7a5a58"); b.box(17 + x, -18 + dy + hd, 1, 2, "#ffffff");
    b.poly([[3 + x, -27 + dy + hd], [6 + x, -32 + dy + hd], [13 + x, -33 + dy + hd], [18 + x, -28 + dy + hd], [18 + x, -25 + dy + hd], [4 + x, -25 + dy + hd]], MK.leather); b.box(6 + x, -27 + dy + hd, 12, 1, "#5a3719"); b.box(13 + x, -29 + dy + hd, 3, 2, "#e0b04a");
    for (let i = 0; i < 6; i++) b.box(-1 + i * 2 + x, -20 + dy + i, 2, 1, i % 2 ? "#5b6070" : "#9aa1b2");
    // arma do Krill por cima da cabeça do Mo
    const g = turned(kx + 5, ky - 3, ka), l = (u0: number, u1: number, v: number, r: number, c: string) => b.limb(...g(u0, v), ...g(u1, v), r, r, c);
    l(-4, 21, 0, 2, "!#1a1220"); l(-4, 4, 0.5, 1.4, "#9a5a2c"); l(5, 21, 0, 1, "#a8947a"); l(8, 14, 0, 1.3, "!#e0b04a"); l(5, 8, 2, 1, "#6a4a34");
    b.limb(kx - 1, ky - 4, ...g(3, 1), 1.8, 1.4, MK.krill, true); b.ball(...g(4, 1), 1.4, 1.4, MK.skin);
    // braço de perto
    const [nex, ney, nhx, nhy] = o.near ?? [-19, -15, -15, -5];
    b.limb(-12 + x, -23 + dy, nex + x, ney + dy, 5.6, 5, MK.fur, true); b.limb(nex + x, ney + dy, nhx + x, nhy + dy, 5, 4.4, MK.fur); b.box(nex + x - 2, ney + dy - 2, 3, 3, MK.spot);
    const ang = Math.atan2(nhy - ney, nhx - nex); claws(b, nhx + x, nhy + dy, o.near ? Math.cos(ang) : 0.35, o.near ? Math.sin(ang) : 0.6);
  }
  if (o.ground) b.bury();
  if (o.mound) mound(b, o.f ?? 0);
}

const moKrill: HeroArt = {
  tall: 48, wide: 17, muzzle: [18, -36], every2: 2,
  attack: { frames: 6, time: 0.55, hit: 0.24 }, special: { frames: 16, time: 1.9, hit: 1.1 },
  draw(b, pose, f) {
    if (pose === "run") return moBody(b, { phase: f / 6, dy: -at([0, 1, 1, 0, 1, 1], f), head: at([0, 1, 0, 0, 1, 0], f), near: at([[-18, -14, -11, -5], [-18, -14, -14, -5], [-19, -14, -19, -6], [-19, -14, -21, -7], [-19, -14, -18, -6], [-18, -14, -13, -5]] as [number, number, number, number][], f) });
    if (pose === "attack") return moBody(b, at<MoPose>([{ krillAim: 0.05 }, { krillAim: 0 }, { krillAim: -0.12, kick: 2 }, { krillAim: 0.02, kick: 1 }, { krillAim: -0.1, kick: 2 }, { krillAim: 0.1 }], f));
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
  shoot(fx, from, to, second) {
    if (second) {
      fx.paint(0.24, (g, k) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 12; j++) { const t = j / 11, a = -1.3 + t * 1.9; if (t > k * 2.4 || t < k * 2.4 - 1) continue; g.globalAlpha = 1 - k; g.fillStyle = i === 1 ? "#ffffff" : "#ffe2b0"; g.fillRect(Math.round(to.x - 18 + Math.cos(a) * (17 + i * 4)), Math.round(to.y + Math.sin(a) * (15 + i * 4)), 2, 2); } g.globalAlpha = 1; });
      fx.burst(to.x, to.y, "#ffe2b0", 9, 60);
      return;
    }
    for (let i = 0; i < 3; i++) fx.paint(0.12 + i * 0.09, (g, k) => { const life = 0.12 + i * 0.09, t = (k * life - i * 0.09) / 0.12; if (t < 0) return; const x = from.x + (to.x - from.x) * t, y = from.y + (to.y - from.y) * t; line(g, x - 8, y - ((to.y - from.y) / Math.max(20, to.x - from.x)) * 8, x, y, 1, "#ffe27a"); if (t < 0.35) { g.fillStyle = "#fff6d8"; g.fillRect(from.x - 1, from.y - 2, 5, 4); fx.glow(g, from.x, from.y, 16, "#ffcf5a", 0.7); } });
    fx.burst(to.x, to.y, "#ffe27a", 4, 40);
  },
  begin(fx, self) {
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
  else b.box(x - 3, y - 1, 5, 1, "#565070");
}

type VindictaPose = { up?: number; lean?: number; aim?: number; wave: number; crow?: "barrel" | "fly" | "none"; back?: number; glint?: boolean };
function vindictaBody(b: Brush, o: VindictaPose) {
  const dy = -6 - (o.up ?? 0), x = o.lean ?? 0, w = (i: number) => Math.sin(o.wave * Math.PI * 2 + i * 0.75) * (0.6 + i * 0.28), back = o.back ?? 0;
  // trança enorme, ondulando como na água
  const node = (i: number): Pt => [-8 - i * (1.15 + back * 0.55) + x + w(i) * 0.4, -31 + i * (3.3 - back * 0.35) + dy + w(i) * 0.7];
  for (let i = 9; i >= 0; i--) { const [nx, ny] = node(i), r = i < 7 ? 3.7 - i * 0.1 : 2.8 - (i - 7) * 0.5; b.ball(nx, ny, r, r * 0.86, i % 2 ? VI.hairIn : VI.hair); }
  const [kx, ky] = node(7); b.ball(kx - 3, ky, 2.6, 1.8, VI.bow); b.ball(kx + 3, ky, 2.6, 1.8, VI.bow); b.box(kx - 1, ky - 1, 2, 3, "#8c1626");
  // pés descalços que se apagam
  for (const [lx, s] of [[3, 0.6], [-2, 1]]) { b.limb(lx + x, -7 + dy, lx - 1 + x - back + w(3) * 0.3, 0 + dy + (s < 1 ? -1 : 0), 1.8, 1.3, mix("#2a4a78", VI.skin, s * 0.7)); b.box(lx - 2 + x - back + w(3) * 0.3, 1 + dy + (s < 1 ? -1 : 0), 4, 2, mix("#24365e", VI.skin, s * 0.35)); }
  // saia rasgada e queimada na barra
  const hem = -5 + dy, l = -11 + x - back * 1.4, r = 9 + x - back * 0.6;
  b.poly([[-6 + x, -20 + dy], [6 + x, -20 + dy], [r, hem], [l, hem]], VI.skirt); b.poly([[-6 + x, -20 + dy], [6 + x, -20 + dy], [7 + x, -14 + dy], [-8 + x, -14 + dy]], mix(VI.coat, VI.skirt, 0.45));
  for (let i = 0; i < 10; i++) b.box(l + i * 2, hem, 2, [3, 1, 2, 4, 1, 3, 2, 1, 3, 2][i], i % 2 ? "#2a1026" : VI.skirt);
  b.limb(-1 + x, -14 + dy, -3 + x - back, -7 + dy, 0.5, 0.5, "!#5e2850");
  // casaco vermelho, gola e fivela
  b.poly([[-7 + x, -29 + dy], [7 + x, -29 + dy], [6 + x, -19 + dy], [-6 + x, -19 + dy]], VI.coat); b.box(-6 + x, -21 + dy, 12, 3, "#1b141e"); b.box(1 + x, -21 + dy, 4, 3, "#d8dfe8"); b.box(2 + x, -20 + dy, 2, 1, "#1b141e");
  for (let i = 0; i < 3; i++) { b.limb(-6 + i * 2 + x, -18 + dy, -8 + i * 2 + x, -13 + dy, 0.7, 0.4, "!#a56a3c"); }
  // cabeça e gola pontuda
  b.map(-4 + x, -39 + dy, VI_HEAD, { h: VI.hair, H: VI.hairIn, s: VI.skin, S: "#a8d8fa", d: "#4477b8", k: "#162a55", w: "#f4ffff", m: "#27406f" });
  b.poly([[-5 + x, -30 + dy], [6 + x, -30 + dy], [9 + x, -27 + dy], [2 + x, -25 + dy], [-7 + x, -26 + dy]], VI.collar); b.box(1 + x, -28 + dy, 2, 2, "#e0b04a");
  // braços e rifle
  const a = o.aim ?? 0.12, gx = 7 + x, gy = -22 + dy + a * 5;
  b.limb(5 + x, -26 + dy, gx + 6, gy + a * 6, 2.8, 2, mix(VI.coat, "#170d2b", 0.25));
  const p = rifle(b, gx, gy, a);
  b.ball(...p(8, 1), 1.7, 1.7, VI.skin); b.limb(-5 + x, -26 + dy, -7 + x, -21 + dy, 2.9, 2.4, VI.coat, true); b.limb(-7 + x, -21 + dy, ...p(-2, 2), 2.1, 1.5, VI.coat); b.ball(...p(-1, 2), 1.7, 1.7, VI.skin);
  if (o.glint) { const [ex, ey] = p(14, -4); b.box(ex - 2, ey, 5, 1, "#e6fbff"); b.box(ex, ey - 2, 1, 5, "#e6fbff"); }
  if (o.crow === "barrel") { const [cx, cy] = p(19, -4); crow(b, cx, cy, 0); }
  if (o.crow === "fly") crow(b, -15 + x + w(1), -40 + dy, Math.round(o.wave * 6) % 2);
}

const vindicta: HeroArt = {
  tall: 45, wide: 9, muzzle: [33, -29],
  attack: { frames: 6, time: 0.6, hit: 0.24 }, special: { frames: 12, time: 1.75, hit: 1.15 },
  draw(b, pose, f) {
    if (pose === "run") return vindictaBody(b, { wave: f / 6, up: at([0, 1, 2, 2, 1, 0], f), lean: 2, back: 3, aim: 0.2, crow: "fly" });
    if (pose === "attack") return vindictaBody(b, at<VindictaPose>([{ wave: 0, aim: 0.05, crow: "fly" }, { wave: 0.15, aim: 0, crow: "fly" }, { wave: 0.3, aim: -0.22, lean: -4, back: -1, crow: "fly" }, { wave: 0.45, aim: -0.14, lean: -4, crow: "fly" }, { wave: 0.6, aim: 0, lean: -2, crow: "fly" }, { wave: 0.8, aim: 0.08, crow: "fly" }], f));
    if (pose === "special") return vindictaBody(b, at<VindictaPose>([
      { wave: 0, crow: "none", aim: 0.1 }, { wave: 0.12, crow: "none", back: 2, aim: 0.1 }, { wave: 0.25, crow: "none", aim: 0.18 }, { wave: 0.37, crow: "none", aim: 0.2 }, { wave: 0.5, crow: "none", aim: 0.2, glint: true }, { wave: 0.62, crow: "none", aim: 0.2, glint: true }, { wave: 0.75, crow: "none", aim: 0.2, glint: true },
      { wave: 0.87, crow: "none", aim: -0.3, lean: -7, back: -2 }, { wave: 0, crow: "none", aim: -0.24, lean: -8, back: -2 }, { wave: 0.12, crow: "none", aim: -0.05, lean: -5 }, { wave: 0.25, crow: "none", aim: 0.05, lean: -2 }, { wave: 0.37, crow: "none", aim: 0.1 },
    ], f));
    vindictaBody(b, { wave: f / 4, up: at([0, 1, 2, 1], f), crow: "barrel" });
  },
  travel(t) {
    const k = t < 0.4 ? smooth(t / 0.4) : t > 1.35 ? 1 - smooth((t - 1.35) / 0.4) : 1;
    return { x: -8 * k, y: 26 * k };
  },
  shoot(fx, from, to) {
    fx.paint(0.1, (g) => { g.fillStyle = "#f4ffff"; g.fillRect(from.x, from.y - 2, 7, 4); g.fillStyle = "#8fd8ff"; g.fillRect(from.x + 5, from.y - 5, 3, 10); fx.glow(g, from.x + 4, from.y, 22, "#6cc4ff", 0.8); });
    fx.paint(0.16, (g, k) => { const t = Math.min(1, k * 2); line(g, from.x + (to.x - from.x) * Math.max(0, t - 0.5), from.y + (to.y - from.y) * Math.max(0, t - 0.5), from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, 1, "#bfeaff", 1 - k * 0.6); });
    fx.burst(to.x, to.y, "#8fd8ff", 7, 46);
  },
  begin(fx, self, target) {
    // o palco escurece e a mira procura o alvo
    fx.paint(1.35, (g, k) => { g.globalAlpha = 0.55 * Math.min(1, k * 4, (1 - k) * 5); g.fillStyle = "#070b1c"; g.fillRect(-9, -9, fx.width + 18, 200); g.globalAlpha = 1; const s = self(); fx.glow(g, s.x, s.y, 44, "#5fb4ff", 0.5 * Math.min(1, k * 4, (1 - k) * 5)); }, "under");
    fx.paint(1.12, (g, k) => {
      const s = self(), to = target();
      if (!to || k < 0.3) return;
      const t = Math.min(1, (k - 0.3) / 0.4), y = to.y + Math.sin(k * 16) * 9 * (1 - t);
      line(g, s.x + 34, s.y - 4, to.x, y, 1, "#9fe0ff", 0.25 + 0.45 * t);
      const r = Math.round(16 - 7 * t); g.fillStyle = "#e6fbff";
      for (const d of [-1, 1]) { g.fillRect(Math.round(to.x + d * r) - 2, Math.round(y), 4, 1); g.fillRect(Math.round(to.x), Math.round(y + d * r) - 2, 1, 4); }
    });
    // o corvo rodeia enquanto ela mira
    fx.paint(1.7, (g, k) => { const s = self(), a = k * 13, x = Math.round(s.x + Math.cos(a) * 24), y = Math.round(s.y - 12 + Math.sin(a) * 9), up = Math.floor(k * 22) % 2; g.fillStyle = "#1b1926"; g.fillRect(x - 4, y, 8, 3); g.fillStyle = "#4c475e"; g.fillRect(x - 3, y + (up ? -5 : 3), 5, 5); g.fillStyle = "#ff4a3a"; g.fillRect(x + (Math.sin(a) < 0 ? 3 : -3), y, 1, 1); });
  },
  strike(fx, self, _foes, main) {
    const x0 = self.x + 34, y0 = self.y - 5, to = main;
    if (!to) return;
    fx.shake(0.4);
    const far = { x: x0 + (to.x - x0) * 1.6, y: y0 + (to.y - y0) * 1.6 };
    fx.paint(0.42, (g, k) => { for (const [w, c, a] of [[9, "#3b8fe0", 0.35], [5, "#8fd8ff", 0.8], [2, "#ffffff", 1]] as const) line(g, x0, y0, far.x, far.y, Math.max(1, Math.round(w * (1 - k))), c, a * (1 - k)); fx.glow(g, x0, y0, 40, "#8fd8ff", 0.9 * (1 - k)); fx.glow(g, to.x, to.y, 46, "#8fd8ff", 0.9 * (1 - k)); });
    fx.burst(to.x, to.y, "#d6f0ff", 26, 110); fx.burst(to.x, to.y, "#2c2938", 14, 60, { g: 40 });
  },
};

const ART: Record<string, HeroArt> = { Abrams: abrams, "Grey Talon": greyTalon, "Mo & Krill": moKrill, Vindicta: vindicta };
/** A arte do herói da carta, ou nada enquanto ele não foi desenhado (aí entra o boneco genérico). */
export const artOf = (hero?: string): HeroArt | undefined => ART[hero ?? ""];
export const ART_HEROES = Object.keys(ART);

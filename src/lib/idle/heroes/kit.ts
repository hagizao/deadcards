import { mix, turned, type Brush, type Pt } from "../brush";
import { dyer, paletteOf } from "../dye";
import { covered, loaded, onBack, onChest, onFoot, onHead, onShoulder, onSling, shirted } from "./gear";

/**
 * Peças comuns dos heróis em pixel: o corpo articulado, as armas e os efeitos dos golpes.
 * A descrição que guia cada herói está em docs/idle-herois.md.
 */

/** `attack` é o golpe de longe e `attack2`, o de perto. */
export type ArtPose = "idle" | "run" | "attack" | "attack2" | "special" | "down";
/** Um lugar no palco, em pixels: `y` é a altura do peito e `ground` a do chão. */
export type Spot = { id: number; x: number; y: number; ground: number; /** Efeito em volta dele, como o cubo do Viscous. */ form?: string };
type G = CanvasRenderingContext2D;
type Paint = (g: G, k: number) => void;
/** O que um golpe pode fazer no palco. `k` do paint vai de 0 a 1 ao longo da vida do efeito. */
export type Fx = {
  calm: boolean; /** Fundo transparente: nada de escurecer o palco inteiro por cima. */ open?: boolean; width: number;
  burst: (x: number, y: number, color: string, n: number, force?: number, opts?: { g?: number; add?: boolean }) => void;
  paint: (life: number, draw: Paint, layer?: "under" | "over") => void;
  glow: (g: G, x: number, y: number, r: number, color: string, a: number) => void;
  shake: (n: number) => void;
  /** Ergue ou arrasta um inimigo e devolve ao lugar no fim do tempo. */
  toss: (id: number, dx: number, dy: number, time: number) => void;
};
export type Move = { frames: number; /** Duração e momento do acerto, em segundos. */ time: number; hit: number };
export type Stage = { self: () => Spot; target: () => Spot | undefined; foes: () => Spot[]; pals: () => Spot[] };

export type HeroArt = {
  /** Altura para a barra de vida, do chão ao topo da cabeça. */
  tall: number; wide: number;
  /** Corpo maior que o dos outros. */
  zoom?: number;
  /** Ponta da arma, a partir dos pés. */
  muzzle: Pt;
  attack: Move; near: Move; special: Move;
  draw: (b: Brush, pose: ArtPose, f: number) => void;
  /** Para onde o corpo vai durante o especial; `dx` é a distância até o alvo. */
  travel?: (t: number, dx: number) => { x: number; y: number };
  shoot: (fx: Fx, from: Spot, to: Spot) => void;
  punch: (fx: Fx, from: Spot, to: Spot) => void;
  /** Preparo do especial: mira, luz, carga. */
  begin?: (fx: Fx, on: Stage) => void;
  strike: (fx: Fx, self: Spot, foes: Spot[], main: Spot | undefined, pals: Spot[]) => void;
};

export const FAR: Move = { frames: 6, time: 0.54, hit: 0.2 };
export const NEAR: Move = { frames: 6, time: 0.5, hit: 0.22 };

export const at = <T,>(list: readonly T[], f: number): T => list[Math.max(0, Math.min(list.length - 1, f))];
export const smooth = (k: number) => { const c = Math.max(0, Math.min(1, k)); return c * c * (3 - 2 * c); };
const INK = "#0d0916";

// ---------- corpo ----------

export type Pose = {
  /** Agachar é positivo. `lean` inclina o tronco para a frente. */
  dy?: number; lean?: number; phase?: number | null; spread?: number;
  /** Mãos em relação ao próprio ombro. */
  near?: Pt; far?: Pt;
  /** Chute: onde vai o pé de trás, a partir do chão. */
  kick?: Pt;
  /** Ângulo da arma: 0 aponta para o inimigo, negativo sobe. */
  aim?: number; sway?: number; flare?: number; head?: Pt; f?: number; tag?: string;
  flip?: boolean; tint?: (c: string) => string; upside?: number; lift?: number;
};
export type Placed = Required<Pick<Pose, "sway" | "flare" | "aim" | "f">> & { x: number; dy: number; sh: number; hip: number; near: Pt; far: Pt; tag: string; run: boolean; lift: number };
type Part = (b: Brush, p: Placed) => void;

export type Rig = {
  /** Alturas do quadril e do ombro a partir do chão, meia largura do ombro e do quadril. */
  hip: number; sh: number; w: number; hw: number; leg: number; arm: number; reach?: number;
  body: string; sleeve: string; fore?: string; hand: string; pants: string; shin?: string; shoe: string; shoeW?: number;
  head: { rows: string[]; colors: Record<string, string>; x?: number; y?: number; /** A mesma cabeça sem o chapéu, o chifre ou o coque dela: entra quando a carta veste outro chapéu. */ bare?: string[] };
  /** Onde ficam as mãos paradas. */
  near: Pt; far: Pt; aim?: number;
  /** `back` é corpo, cabelo, rabo e aba de casaco: fica sempre. O que é capa ou manto vai em `cloak`. */
  back?: Part; low?: Part; chest?: Part; hat?: Part; front?: Part;
  /** O que o herói carrega nas costas: sai quando a carta veste outra peça ali. `packOver` desenha por cima de `back`. */
  pack?: Part; packOver?: boolean; /** O `pack` é uma capa: sai também com a camisa. */ packCape?: boolean;
  /** Capa, manto e gola solta, camada por camada: saem quando a carta veste uma camisa, senão ficariam por cima dela. */
  cloak?: Partial<Record<"back" | "low" | "chest" | "front", Part>>;
  /** Parte do chapéu que passa do desenho da cabeça: sai junto com ele. */
  cap?: Part;
  /** Cachecol: sai só quando a carta veste outro. */
  neck?: Part;
  /** Arma na mão da frente. `grip` leva a outra mão até ela. */
  gun?: (b: Brush, x: number, y: number, a: number, p: Placed) => void; grip?: number;
  farItem?: (b: Brush, x: number, y: number, p: Placed) => void;
  stride?: number; noLegs?: boolean;
};

function elbow(sx: number, sy: number, hx: number, hy: number, len: number, side: number): Pt {
  const dx = hx - sx, dy = hy - sy, d = Math.max(0.1, Math.hypot(dx, dy)), half = Math.min(d / 2, len / 2), up = Math.sqrt(Math.max(0, (len / 2) ** 2 - half ** 2));
  return [sx + dx / 2 - (dy / d) * up * side, sy + dy / 2 + (dx / d) * up * side];
}

function legs(b: Brush, r: Rig, p: Placed, phase: number | null, spread: number, kick?: Pt) {
  const stride = r.stride ?? 5, gap = r.hw * 0.5;
  for (const near of [false, true]) {
    const hx = (near ? -gap : gap) + p.x * 0.4, a = phase === null ? 0 : (phase + (near ? 0 : 0.5)) * Math.PI * 2;
    const reach = phase === null ? (near ? -spread : spread) : Math.sin(a) * stride, lift = phase === null ? 0 : Math.max(0, Math.cos(a)) * stride * 0.6;
    const up = !near && kick, fx = up ? up[0] : (near ? -gap : gap) + reach, fy = up ? up[1] : -1 - lift, kx = (hx + fx) / 2 + 1 + lift * 0.4 + Math.max(0, p.dy) * 0.5, ky = (p.hip + fy) / 2 - lift * 0.3;
    const far = (c: string) => (near ? c : mix(c, INK, 0.38)), pants = far(r.pants), shin = far(r.shin ?? r.pants), shoe = far(r.shoe), w = r.shoeW ?? 5;
    b.limb(hx, p.hip, kx, ky, r.leg, r.leg * 0.86, pants);
    b.limb(kx, ky, fx, fy - 2, r.leg * 0.86, r.leg * 0.68, shin);
    b.box(fx - 2, fy - 2, w, 3, shoe); b.box(fx - 2, fy - 2, w - 2, 1, mix(shoe, "#ffffff", 0.25)); b.box(fx - 2, fy, w, 1, mix(shoe, INK, 0.5));
    onFoot(b, b.outfit?.wear, kx, ky, fx, fy, r.leg * 0.76, w, near);
  }
}

/** Desenha o herói inteiro numa pose. A ordem das camadas é sempre a mesma: costas, braço de trás, pernas, tronco, cabeça, arma, braço da frente. */
export function figure(b: Brush, rig: Rig, o: Pose) {
  // vestida: o corpo já nasce na cor escolhida; nas peças soltas quem troca é o pincel. Arma e objetos ficam como são
  const pal = paletteOf(rig), { limb } = pal, paint = b.outfit && dyer(pal, b.outfit), on = (loose: boolean) => { b.dye = paint && ((c) => paint(c, loose)); }, off = () => { b.dye = null; };
  const is = (at: "body" | "sleeve" | "hand" | "pants" | "shoe") => paint?.(rig[at], false, limb[at]) ?? rig[at], or = (at: "fore" | "shin") => { const c = rig[at]; return c && (paint?.(c, false, limb[at]) ?? c); };
  const r: Rig = paint ? { ...rig, body: is("body"), sleeve: is("sleeve"), fore: or("fore"), hand: is("hand"), pants: is("pants"), shin: or("shin"), shoe: is("shoe") } : rig;
  b.flip = !!o.flip; b.tint = o.tint ?? null; b.upside = o.upside ?? 0; b.lift = o.lift ?? 0;
  const dy = o.dy ?? 0, x = o.lean ?? 0, sh = -r.sh + dy, hip = -r.hip + dy, len = r.reach ?? r.sh * 0.52;
  const ns: Pt = [-r.w * 0.62 + x, sh + 3], fs: Pt = [r.w * 0.62 + x, sh + 3], aim = o.aim ?? r.aim ?? 0.12;
  const nh = o.near ?? r.near, near: Pt = [ns[0] + nh[0], ns[1] + nh[1]];
  const fh = o.far ?? r.far, grip = r.grip !== undefined && !o.far ? turned(near[0], near[1], aim)(r.grip, 1) : null;
  const far: Pt = grip ?? [fs[0] + fh[0], fs[1] + fh[1]];
  const p: Placed = { x, dy, sh, hip, sway: o.sway ?? 0, flare: o.flare ?? 0, aim, f: o.f ?? 0, near, far, tag: o.tag ?? "", run: o.phase !== undefined && o.phase !== null, lift: o.lift ?? 0 };
  const forward = far[0] > r.w + x + 5, shade = mix(r.sleeve, "#170d2b", 0.24), fore = mix(r.fore ?? r.sleeve, "#170d2b", 0.24);
  const farArm = () => {
    const e = elbow(fs[0], fs[1], far[0], far[1], len, 1);
    b.limb(...fs, ...e, r.arm, r.arm * 0.86, shade); b.limb(...e, ...far, r.arm * 0.86, r.arm * 0.66, fore, forward && !grip);
    b.ball(far[0], far[1], r.arm * 0.72, r.arm * 0.72, mix(r.hand, "#170d2b", 0.12)); r.farItem?.(b, far[0], far[1], p);
  };
  const worn = b.outfit?.wear, bare = shirted(worn), pack = loaded(worn) || (bare && r.packCape) ? undefined : r.pack, cloak = bare ? undefined : r.cloak;
  const spine = { x: p.x, sh: p.sh, hip: p.hip, w: r.w, sway: p.sway, flare: p.flare };
  if (worn) onSling(b, worn, spine);
  on(true); if (!r.packOver) pack?.(b, p); cloak?.back?.(b, p); r.back?.(b, p); if (r.packOver) pack?.(b, p); off();
  // por cima do cabelo, do rabo e do casaco: senão a peça some atrás de quem tem trança ou manto
  if (worn) onBack(b, worn, spine);
  if (!forward) farArm();
  if (!r.noLegs) legs(b, r, p, o.phase ?? null, o.spread ?? 0, o.kick);
  b.poly([[-r.w + x, sh + 1], [-r.w * 0.5 + x, sh - 1], [r.w * 0.6 + x, sh - 1], [r.w + x, sh + 1], [r.hw + 1 + x * 0.7, hip + 2], [-r.hw - 1 + x * 0.7, hip + 2]], r.body);
  on(true); cloak?.low?.(b, p); r.low?.(b, p); cloak?.chest?.(b, p); r.chest?.(b, p); off();
  if (worn) onChest(b, worn, { x, sh, hip, w: r.w, hw: r.hw, sway: p.sway * 0.5 });
  const [hx, hy] = o.head ?? [0, 0], h = r.head, rows = (covered(worn) && h.bare) || h.rows;
  const top = { ...p, x: x + hx + (h.x ?? 0), sh: sh + hy + (h.y ?? 0) };
  on(false); b.map(top.x - 4, top.sh + 1 - rows.length, rows, h.colors);
  on(true); if (!covered(worn)) r.cap?.(b, top); r.hat?.(b, top); off();
  if (worn) onHead(b, worn, top.x - 4, top.sh + 1 - rows.length, rows, p.sway, h.rows);
  if (forward) farArm();
  r.gun?.(b, near[0], near[1], aim, p);
  const e = elbow(ns[0], ns[1], near[0], near[1], len, 1);
  b.limb(...ns, ...e, r.arm, r.arm * 0.88, r.sleeve, true); b.limb(...e, ...near, r.arm * 0.88, r.arm * 0.68, r.fore ?? r.sleeve);
  b.ball(near[0], near[1], r.arm * 0.74, r.arm * 0.74, r.hand);
  if (worn) onShoulder(b, worn, ns[0], ns[1], r.arm);
  on(true); if (worn?.back !== "scarf") r.neck?.(b, p); cloak?.front?.(b, p); r.front?.(b, p); off();
  b.flip = false; b.tint = null; b.upside = 0; b.lift = 0;
}

/** Ponta da arma no quadro do tiro, para o clarão sair do lugar certo. */
export const muzzleOf = (r: Rig, len: number, hand: Pt = r.near, a = 0): Pt => { const p = turned(-r.w * 0.62 + hand[0], -r.sh + 3 + hand[1], a)(len, -1); return [Math.round(p[0]), Math.round(p[1])]; };

type Frame = Pose | ((b: Brush, f: number) => void);
type Draft = Omit<HeroArt, "draw" | "attack" | "near" | "punch"> & {
  rig: Rig; attack?: Move; near?: Move; punch?: HeroArt["punch"];
  idle?: Pose[]; run?: (f: number) => Pose; far: Frame[]; close?: Frame[]; cast: Frame[];
};
const BOB = [0, 0, 1, 1];
/** Soco com o braço de trás: recolhe, estica com o corpo junto e volta. */
export const jab = (r: Rig, o: Pose = {}): Pose[] => {
  const hold: Pt = [r.near[0] * 0.4 - 2, r.near[1] * 0.9], reach = r.reach ?? r.sh * 0.52;
  return [{ lean: -1, far: [0, 5], near: hold }, { lean: -3, far: [-4, 4], near: hold, spread: 1 }, { lean: 5, far: [reach + 1, 1], near: hold, spread: 4 }, { lean: 5, far: [reach, 2], near: hold, spread: 4 }, { lean: 2, far: [6, 4], near: hold, spread: 2 }, { lean: 0 }].map((p) => ({ ...p, ...o }) as Pose);
};
/** Corte com o que estiver na mão da frente: ergue, desce atravessando e volta. */
export const swing = (o: Pose = {}): Pose[] => ([{ near: [-4, -8], aim: -1.9, lean: -2 }, { near: [-3, -11], aim: -2.2, lean: -3, spread: 1 }, { near: [12, 0], aim: 0.1, lean: 4, spread: 4 }, { near: [11, 7], aim: 0.8, lean: 5, spread: 4 }, { near: [8, 8], aim: 0.6, lean: 2, spread: 2 }, {}] as Pose[]).map((p) => ({ ...p, ...o }));

/** Ritmo de tiro do jogo: `n` disparos a cada `gap` segundos, com um movimento para cada um. `bursts` repete a rajada depois de `rest` segundos parado. */
export function volley<P>(n: number, gap: number, o: { ready: P; shot: P[] | ((i: number) => P[]); end: P; bursts?: number; rest?: number }): { attack: Move; far: P[] } {
  const per = Math.max(2, Math.round(gap / 0.07)), d = gap / per, still = Math.max(1, Math.ceil(0.1 / d)), hold = (k: number): P[] => Array.from({ length: k }, () => o.ready);
  const burst = Array.from({ length: n }, (_, i) => { const p = typeof o.shot === "function" ? o.shot(i) : o.shot; return Array.from({ length: per }, (_, j) => p[Math.floor((j * p.length) / per)]); }).flat();
  const far = [...hold(still), ...burst, ...Array.from({ length: (o.bursts ?? 1) - 1 }, () => [...hold(Math.round((o.rest ?? 0) / d)), ...burst]).flat(), ...Array.from({ length: still }, () => o.end)];
  return { far, attack: { frames: far.length, time: far.length * d, hit: still * d } };
}
/** `volley` com o coice de uma arma de fogo. */
export const fire = (r: Rig, n: number, gap: number, kick = 0.12, back = 1, o: Pose = {}, more: { bursts?: number; rest?: number } = {}) => {
  const x = r.near[0] + 2, y = r.near[1] - 2, pose = (k: number): Pose => ({ aim: -kick * k, near: [x - back * k, y - k * 0.6], lean: -back * 0.5 * k, ...o });
  return volley<Pose>(n, gap, { ready: pose(0), shot: gap < 0.12 ? [pose(1), pose(0)] : [{ ...pose(0), near: [x - back, y] }, pose(1), pose(0.5), pose(0)], end: o, ...more });
};

export function hero(d: Draft): HeroArt {
  const { rig, idle, run, far, close, cast, attack = FAR, near = NEAR, punch = fist, ...rest } = d;
  const show = (b: Brush, list: Frame[], f: number) => { const p = at(list, f); if (typeof p === "function") p(b, f); else figure(b, rig, { f, ...p }); };
  return {
    ...rest, attack: { ...attack, frames: far.length }, near: { ...near, frames: (close ?? jab(rig)).length }, special: { ...d.special, frames: cast.length }, punch,
    draw(b, pose, f) {
      if (pose === "run") figure(b, rig, { phase: f / 6, dy: -at([0, 1, 1, 0, 1, 1], f), sway: at([0, 1, 1, 0, -1, -1], f), lean: 1, f, ...run?.(f) });
      else if (pose === "attack") show(b, far, f);
      else if (pose === "attack2") show(b, close ?? jab(rig), f);
      else if (pose === "special") show(b, cast, f);
      else figure(b, rig, { dy: at(BOB, f), sway: at([0, 1, 0, -1], f), f, ...(idle && at(idle, f)) });
    },
  };
}

/** O mesmo herói num corpo maior: desenho, barra de vida e ponta da arma crescem juntos. */
export const grown = (a: HeroArt, zoom: number): HeroArt => ({ ...a, zoom, tall: Math.round(a.tall * zoom), wide: Math.round(a.wide * zoom), muzzle: [Math.round(a.muzzle[0] * zoom), Math.round(a.muzzle[1] * zoom)] });

// ---------- roupas e objetos ----------

/** Abas de casaco comprido: uma atrás e outra na frente, abrindo com `flare`. */
export function coat(b: Brush, p: Placed, o: { c: string; w: number; len: number; lining?: string; open?: number }) {
  const { x, hip } = p, end = hip + o.len - p.flare * 0.5, s = p.sway, f = p.flare;
  if (o.lining) b.poly([[-o.w + x, hip], [o.w + x, hip], [o.w + 1 + f + s, end - 1], [-o.w - 2 - f + s, end - 1]], o.lining, true);
  return () => {
    b.poly([[-o.w + x, hip - 2], [-(o.open ?? 1) + x, hip - 2], [-(o.open ?? 1) - 3 + s - f * 0.6, end], [-o.w - 3 + s - f, end - 1]], o.c);
    b.poly([[(o.open ?? 1) + 3 + x, hip - 2], [o.w + x, hip - 2], [o.w + 2 + s + f, end - 1], [(o.open ?? 1) + 5 + s + f * 0.5, end]], o.c);
  };
}
export function skirt(b: Brush, p: Placed, o: { c: string; top: number; w: number; len: number; hem?: string }) {
  const { x, hip } = p, end = hip + o.len, s = p.sway + p.flare * 0.4;
  b.poly([[-o.top + x, hip - 2], [o.top + x, hip - 2], [o.w + s, end], [-o.w + s - p.flare, end]], o.c);
  if (o.hem) b.box(-o.w + s - p.flare, end - 1, o.w * 2 + p.flare, 1, o.hem);
}
export const belt = (b: Brush, p: Placed, w: number, c: string, buckle?: string) => { b.box(-w + p.x, p.hip - 1, w * 2, 2, c); if (buckle) b.box(p.x + 1, p.hip - 1, 3, 2, buckle); };

type Gun = { len: number; body: string; barrel: string; stock?: string; thick?: number; mag?: string; drum?: string; scope?: string; tip?: string; wide?: number };
/** Arma de fogo de lado, com contorno, montada por partes. */
export const gun = (o: Gun) => (b: Brush, x: number, y: number, a: number) => {
  const p = turned(x, y, a), l = (u0: number, v0: number, u1: number, v1: number, r: number, c: string) => b.limb(...p(u0, v0), ...p(u1, v1), r, r, `!${c}`), t = o.thick ?? 1.2, half = o.len * 0.45, wide = o.wide ?? t * 0.7;
  if (o.stock) l(-7, 3, -2, 0, t + 1.1, "#140d18");
  l(-2, -1, half, -1, t + 1.1, "#140d18"); l(half, -1, o.len, -1, wide + 1.1, "#140d18");
  if (o.mag) { l(half * 0.6, 1, half * 0.6 - 1, 5, 2, "#140d18"); l(half * 0.6, 1, half * 0.6 - 1, 5, 1, o.mag); }
  if (o.drum) { b.ball(...p(half * 0.65, 3), 3.6, 3.6, "!#140d18"); b.ball(...p(half * 0.65, 3), 2.7, 2.7, o.drum); }
  if (o.stock) { l(-7, 3, -2, 0, t, o.stock); l(-7, 2, -3, -0.4, 0.4, mix(o.stock, "#fff3cf", 0.35)); }
  l(half, -1, o.len, -1, wide, o.barrel); l(half, -1 - wide * 0.7, o.len, -1 - wide * 0.7, 0.4, mix(o.barrel, "#ffffff", 0.45));
  l(-2, -1, half, -1, t, o.body); l(-1, -1 - t * 0.7, half - 1, -1 - t * 0.7, 0.4, mix(o.body, "#ffffff", 0.4));
  if (o.scope) { l(1, -3 - t, half + 1, -3 - t, 1.6, "#140d18"); l(1, -3 - t, half + 1, -3 - t, 0.7, o.scope); }
  if (o.tip) l(o.len - 1, -1, o.len, -1, wide, o.tip);
};
type Stroke = readonly [u0: number, v0: number, u1: number, v1: number, r: number, c: string];
/** Arma montada traço a traço, com o contorno em volta do conjunto: `u` vai da mão para a ponta e `v` desce. */
export const sculpt = (strokes: Stroke[]) => (b: Brush, x: number, y: number, a: number) => {
  const p = turned(x, y, a);
  for (const [u0, v0, u1, v1, r] of strokes) b.limb(...p(u0, v0), ...p(u1, v1), r + 1, r + 1, "!#140d18");
  for (const [u0, v0, u1, v1, r, c] of strokes) b.limb(...p(u0, v0), ...p(u1, v1), r, r, `!${c}`);
};
/** Lançador bojudo de boca larga: o do Kelvin e o do Viscous são da mesma família. */
export const launcher = (body: string, light: string, core: string) => sculpt([[-5, -1, 0, -1, 2.2, body], [-1, 2, -2, 5, 1.2, "#2a2832"], [6, 3, 6, 6, 1.1, "#2a2832"], [0, -1, 11, -1, 2.9, body], [1, -3.6, 8, -3.6, 0.6, light], [9, -3.4, 9, 1.4, 0.7, light], [3, -1, 6, -1, 1, core], [13, -1, 14, -1, 2.4, "#3a3844"], [16, -4.6, 16, 2.6, 1.1, "#2b2934"], [17, -2, 17, 0, 1, core]]);
/** Lâmina: `len` comprida, `curve` curva para cima. */
export const blade = (o: { len: number; c: string; hilt: string; curve?: number; r?: number; guard?: string }) => (b: Brush, x: number, y: number, a: number) => {
  const p = turned(x, y, a), n = 6, r = o.r ?? 0.9, v = (t: number) => -(o.curve ?? 0) * t * t;
  for (const [c, e] of [["#140d18", 1], [o.c, 0]] as const) for (let i = 0; i < n; i++) b.limb(...p(2 + (o.len * i) / n, v(i / n)), ...p(2 + (o.len * (i + 1)) / n, v((i + 1) / n)), r + e, i === n - 1 ? e * 0.8 + 0.2 : r + e, `!${c}`);
  b.limb(...p(-4, 0), ...p(1, 0), 1, 1, `!${o.hilt}`); if (o.guard) b.limb(...p(2, -2), ...p(2, 2), 0.7, 0.7, `!${o.guard}`);
};

// ---------- efeitos ----------

/** Alvo colado no herói: o tiro forte segue em frente em vez de dobrar para baixo. */
export const ahead = (x: number, to: Spot, min = 46): Spot => (to.x > x + min ? to : { ...to, x: x + min });


const TAU = Math.PI * 2;
export const line = (g: G, x0: number, y0: number, x1: number, y1: number, w: number, c: string, a = 1) => {
  // traço em pixels inteiros, sem borda borrada
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c;
  for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2), w, w);
  g.globalAlpha = 1;
};
export const dot = (g: G, x: number, y: number, w: number, h: number, c: string, a = 1) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); g.globalAlpha = 1; };
export const oval = (g: G, x: number, y: number, rx: number, ry: number, c: string, a = 1, w = 0) => {
  // disco cheio ou, com `w`, só o anel, também em pixels inteiros
  g.fillStyle = c; g.globalAlpha = Math.max(0, Math.min(1, a));
  if (w) { const n = Math.ceil((rx + ry) * 2.4); for (let i = 0; i < n; i++) { const t = (i / n) * TAU; g.fillRect(Math.round(x + Math.cos(t) * rx - w / 2), Math.round(y + Math.sin(t) * ry - w / 2), w, w); } }
  else for (let j = -Math.floor(ry); j <= ry; j++) { const h = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + 0.4)) ** 2))); g.fillRect(Math.round(x) - h, Math.round(y) + j, h * 2 + 1, 1); }
  g.globalAlpha = 1;
};
/** Figura ponto a ponto no palco (coruja, rato, morcego). */
export const stamp = (g: G, x: number, y: number, rows: string[], colors: Record<string, string>, o: { a?: number; flip?: boolean; s?: number } = {}) => {
  const w = rows[0].length, s = o.s ?? 1, x0 = Math.round(x - (w * s) / 2), y0 = Math.round(y - (rows.length * s) / 2);
  g.globalAlpha = Math.max(0, Math.min(1, o.a ?? 1));
  rows.forEach((row, j) => { for (let i = 0; i < w; i++) { const c = colors[row[o.flip ? w - 1 - i : i]]; if (c) { g.fillStyle = c; g.fillRect(x0 + i * s, y0 + j * s, s, s); } } });
  g.globalAlpha = 1;
};
/** Desenho que só começa depois de um tempo. */
export const later = (fx: Fx, wait: number, life: number, draw: Paint, layer?: "under" | "over") => fx.paint(wait + life, (g, k) => { const t = (k * (wait + life) - wait) / life; if (t >= 0) draw(g, t); }, layer);
export const when = (fx: Fx, wait: number, run: () => void) => { let done = false; fx.paint(wait + 0.06, (_, k) => { if (!done && k * (wait + 0.06) >= wait) { done = true; run(); } }); };

export const flash = (fx: Fx, at: Spot, c: string, n = 6, core = "#fff6d8") => fx.paint(0.08, (g) => { dot(g, at.x, at.y - n / 2, n, n, core); dot(g, at.x + n, at.y - n * 0.7, Math.ceil(n / 2), Math.ceil(n * 1.4), c); fx.glow(g, at.x + n / 2, at.y, n * 4, c, 0.8); });
/** Repete um disparo no ritmo da arma. */
export const repeat = (fx: Fx, n: number, gap: number, run: (i: number) => void) => { run(0); for (let i = 1; i < n; i++) when(fx, i * gap, () => run(i)); };
/** Bala com rastro. `n` repete a cada `gap` segundos, seguindo a mesma linha com um pequeno desvio de `spread` pixels. */
export function bullet(fx: Fx, from: Spot, to: Spot, c: string, o: { n?: number; gap?: number; w?: number; tail?: number; spread?: number; flash?: number; time?: number } = {}) {
  const n = o.n ?? 1, w = o.w ?? 1;
  repeat(fx, n, o.gap ?? 0.07, (i) => {
    const y1 = to.y + (n > 1 ? Math.sin(i * 2.7 + 1) * (o.spread ?? 2) : 0), dx = to.x - from.x, dy = y1 - from.y, d = Math.hypot(dx, dy) || 1, tail = Math.min(o.tail ?? 12, d) / d;
    if (o.flash !== 0) flash(fx, from, c, o.flash ?? 4);
    fx.paint(o.time ?? 0.11, (g, k) => { const q = Math.max(0, k - tail); line(g, from.x + dx * q, from.y + dy * q, from.x + dx * k, from.y + dy * k, w, c); dot(g, from.x + dx * k - w, from.y + dy * k - w, w + 1, w + 1, "#ffffff"); });
    when(fx, o.time ?? 0.11, () => fx.burst(to.x, y1, c, n > 2 ? 3 : 6, 44));
  });
}
/** Tiro de escopeta: `n` chumbos de uma vez, abrindo até `spread` pixels para cada lado. */
export function pellets(fx: Fx, from: Spot, to: Spot, c: string, o: { n: number; spread?: number; time?: number; flash?: number; w?: number }) {
  const n = o.n, open = o.spread ?? 13, time = o.time ?? 0.12;
  if (o.flash !== 0) flash(fx, from, c, o.flash ?? 7);
  fx.paint(time, (g, k) => { for (let i = 0; i < n; i++) { const v = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, q = Math.min(1, k * (0.9 + ((i * 5) % 4) * 0.05)), x = from.x + (to.x - from.x) * q, y = from.y + (to.y - from.y + v * open) * q; line(g, x - 5, y - (v * open * 5) / Math.max(30, to.x - from.x), x, y, o.w ?? 1, c); dot(g, x, y, 1, 1, "#ffffff"); } });
  when(fx, time, () => fx.burst(to.x, to.y, c, 4 + Math.round(n / 2), 55));
}
/** Cápsulas que pulam da arma automática. */
export const casings = (fx: Fx, from: Spot, n: number, gap: number, back = 16) => { for (let i = 0; i < n; i += 2) later(fx, i * gap, 0.45, (g, k) => dot(g, from.x - back - k * (10 + (i % 3) * 3), from.y - 2 - Math.sin(k * 2.6) * 11 + k * 22, 2, 1, "#e8c56a")); };
/** Projétil redondo, reto ou em arco, com estouro. */
export function orb(fx: Fx, from: Spot, to: Spot, o: { c: string; core?: string; r?: number; time?: number; arc?: number; wait?: number; boom?: number; draw?: (g: G, x: number, y: number, k: number) => void }) {
  const time = o.time ?? 0.18, r = o.r ?? 3, wait = o.wait ?? 0;
  later(fx, wait, time, (g, k) => {
    const x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * (o.arc ?? 0);
    fx.glow(g, x, y, r * 4, o.c, 0.6);
    if (o.draw) return o.draw(g, x, y, k);
    for (let i = 1; i < 4; i++) { const q = Math.max(0, k - i * 0.07); oval(g, from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q - Math.sin(q * Math.PI) * (o.arc ?? 0), Math.max(1, r - i), Math.max(1, r - i), o.c, 0.5 / i); }
    oval(g, x, y, r, r, o.c); oval(g, x, y, r * 0.5, r * 0.5, o.core ?? "#ffffff");
  });
  when(fx, wait + time, () => boom(fx, to.x, to.y, o.boom ?? r * 3, o.c, o.core));
}
export const boom = (fx: Fx, x: number, y: number, r: number, c: string, core = "#fff6d8") => {
  fx.paint(0.24, (g, k) => { fx.glow(g, x, y, r * 2, c, 0.8 * (1 - k)); if (k < 0.5) { const q = r * (0.45 + k * 0.9); oval(g, x, y, q, q, c, 0.85 - k); oval(g, x, y, q * 0.72, q * 0.72, mix(c, core, 0.5), 0.9 - k); oval(g, x, y, q * 0.4, q * 0.4, core, 1 - k); } else oval(g, x, y, r * (0.5 + k * 0.8), r * (0.5 + k * 0.8), c, 1 - k, 2); });
  fx.burst(x, y, c, Math.min(24, 4 + r), 30 + r * 3);
};
/** Onda que corre rente ao chão. */
export const ring = (fx: Fx, x: number, y: number, r: number, c: string, life = 0.4, wait = 0) => later(fx, wait, life, (g, k) => oval(g, x, y, 6 + r * k, 2 + r * 0.24 * k, c, 1 - k, 2));
/** Risco curvo de lâmina ou garra, sempre no sentido do golpe. */
export function slash(fx: Fx, x: number, y: number, r: number, c: string, o: { life?: number; wait?: number; up?: boolean; n?: number; w?: number; tilt?: number } = {}) {
  later(fx, o.wait ?? 0, o.life ?? 0.2, (g, k) => {
    for (let j = 0; j < (o.n ?? 1); j++) for (let i = 0; i <= 22; i++) {
      const t = i / 22; if (t > k * 2.2 || t < k * 2.2 - 1.1) continue;
      const a = (o.tilt ?? 0) + (o.up ? 1.2 - t * 2.4 : -1.2 + t * 2.4), thick = Math.max(1, Math.round(Math.sin(t * Math.PI) * (o.w ?? 3))), rr = r - j * 5;
      dot(g, x - r * 0.75 + Math.cos(a) * rr, y + Math.sin(a) * rr, thick, thick, i > 15 ? "#ffffff" : c, 1 - k * 0.7);
    }
  });
}
export const cut = (fx: Fx, x: number, y: number, len: number, a: number, c: string, wait = 0) => later(fx, wait, 0.2, (g, k) => { const l = len * Math.min(1, k * 3), dx = Math.cos(a), dy = Math.sin(a), s = len / 2; line(g, x - dx * s, y - dy * s, x - dx * s + dx * l, y - dy * s + dy * l, k < 0.5 ? 2 : 1, c, 1 - k); line(g, x - dx * s * 0.6, y - dy * s * 0.6, x - dx * s * 0.6 + dx * l * 0.6, y - dy * s * 0.6 + dy * l * 0.6, 1, "#ffffff", 1 - k); });
/** Impacto de soco. */
export function fist(fx: Fx, _from: Spot, to: Spot) {
  const x = to.x - 7, y = to.y - 1;
  fx.paint(0.16, (g, k) => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; line(g, x + Math.cos(a) * (3 + k * 5), y + Math.sin(a) * (3 + k * 5), x + Math.cos(a) * (6 + k * 9), y + Math.sin(a) * (6 + k * 9), 1, "#fff3cf", 1 - k); } if (k < 0.4) oval(g, x, y, 4, 4, "#ffffff"); });
  fx.burst(x, y, "#ffe2b0", 6, 55);
}
export const zap = (g: G, x0: number, y0: number, x1: number, y1: number, c: string, a = 1, seed = 0) => {
  let px = x0, py = y0; const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 11));
  for (let i = 1; i <= n; i++) { const w = i === n ? 0 : 1, j = Math.sin(i * 91.7 + seed * 37.3) * 7 * w, m = Math.cos(i * 53.1 + seed * 19.7) * 5 * w, nx = x0 + ((x1 - x0) * i) / n + j, ny = y0 + ((y1 - y0) * i) / n + m; line(g, px, py, nx, ny, 2, c, a * 0.7); line(g, px, py, nx, ny, 1, "#ffffff", a); px = nx; py = ny; }
};
export const cracks = (fx: Fx, x: number, y: number, size = 30, c = "#07060c", life = 1.3) => {
  const arms = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * TAU + 0.2, n: size * (0.7 + ((i * 13) % 10) / 16) }));
  fx.paint(life, (g, k) => { for (const q of arms) { const l = q.n * Math.min(1, k * 9), mx = x + Math.cos(q.a) * l * 0.5 + 3, my = y + Math.sin(q.a) * l * 0.16; line(g, x, y, mx, my, 2, c, 1 - k); line(g, mx, my, x + Math.cos(q.a) * l, y + Math.sin(q.a) * l * 0.3, 1, c, 1 - k); } }, "under");
};
export const slam = (fx: Fx, x: number, y: number, r = 60, c = "#cfe0ff") => { fx.shake(0.5); cracks(fx, x, y, r * 0.55); ring(fx, x, y, r, c); fx.burst(x, y, "#8f97ad", 22, 95, { g: 230 }); fx.burst(x, y, "#4d5266", 14, 70, { g: 230 }); };
/** Escurece o palco atrás dos bonecos por um tempo. */
export const dim = (fx: Fx, life: number, c = "#070b1c", a = 0.55) => fx.paint(life, (g, k) => dot(g, -9, -9, fx.width + 18, 200, c, a * Math.min(1, k * 5, (1 - k) * 5)), "under");
/** Um quadro de feixe grosso, em qualquer ângulo. */
export const ray = (fx: Fx, g: G, x: number, y: number, x1: number, y1: number, w: number, c: string, a = 1) => {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x, y1 - y) / 3));
  for (const [q, col, b] of [[1.5, c, 0.12], [1, c, 0.5], [0.62, mix(c, "#ffffff", 0.45), 0.8], [0.3, "#ffffff", 1]] as const) { const h = Math.max(1, Math.round(w * q)); for (let i = 0; i <= n; i++) dot(g, x + ((x1 - x) * i) / n - h / 2, y + ((y1 - y) * i) / n - h / 2, h, h, col, a * b); }
  fx.glow(g, x, y, w * 2.4, c, a * 0.8); fx.glow(g, x1, y1, w * 2.6, c, a * 0.7);
};
/** Luz juntando em volta de alguém durante o preparo. */
export const charge = (fx: Fx, on: () => Spot, life: number, c: string, o: { r?: number; dx?: number; dy?: number } = {}) => fx.paint(life, (g, k) => { const s = on(), x = s.x + (o.dx ?? 0), y = s.y + (o.dy ?? 0), r = o.r ?? 30; fx.glow(g, x, y, r * (0.5 + k * 0.6), c, 0.3 + 0.5 * k); for (let i = 0; i < (fx.calm ? 4 : 9); i++) { const t = (k * 2.4 + i / 9) % 1, a = i * 2.4; dot(g, x + Math.cos(a) * r * (1 - t), y + Math.sin(a) * r * (1 - t), t > 0.6 ? 1 : 2, t > 0.6 ? 1 : 2, i % 2 ? "#ffffff" : c, t); } });
export const heal = (fx: Fx, pals: Spot[], c = "#7dffb0") => { for (const p of pals) fx.paint(0.7, (g, k) => { for (let i = 0; i < 5; i++) { const x = p.x - 10 + i * 5, y = p.ground - 4 - ((k * 30 + i * 9) % 34); dot(g, x - 1, y, 3, 1, c, 1 - k); dot(g, x, y - 1, 1, 3, c, 1 - k); } }); };
/** Investida: vai até o alvo, fica e volta. */
export const dash = (go: number, hit: number, back: number, end: number, extra = 0, hop = 0) => (t: number, dx: number) => ({ x: t < go ? 0 : t < hit ? (dx + extra) * smooth((t - go) / (hit - go)) : (dx + extra) * (1 - smooth((t - back) / (end - back))), y: t > go && t < hit ? Math.sin(((t - go) / (hit - go)) * Math.PI) * hop : 0 });

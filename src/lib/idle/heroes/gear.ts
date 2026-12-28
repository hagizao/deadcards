import { mix, type Brush, type Pt } from "../brush";
import { cosmetic, type Back, type Face, type Hat } from "../cosmetics";
import type { SetKey } from "../items";
import type { Dress, Wardrobe } from "../wardrobe";

/** As peças de cabeça, rosto e costas, que servem em qualquer herói. A cor de cada uma está em cosmetics.ts. */

type Body = { x: number; sh: number; hip: number; w: number; sway: number; flare: number };
const INK = "#140d18", CREAM = "#f4ecdc", GOLD = "#f0b83a", RED = "#d8303a", light = (c: string) => mix(c, "#ffffff", 0.35), deep = (c: string) => mix(c, "#170d2b", 0.4);
const base = (key: string) => cosmetic(key)?.color ?? "#888888";

/** O que fica atrás do corpo. `ox, oy` é o meio das costas. */
type BackArt = (b: Brush, c: string, o: Body & { ox: number; oy: number }) => void;
/** Haste com contorno, para cabos e correias. */
const rod = (b: Brush, x0: number, y0: number, x1: number, y1: number, r: number, c: string) => b.limb(x0, y0, x1, y1, r, r, c, true);
const plate = (b: Brush, x: number, y: number, w: number, h: number, c: string) => { b.box(x - 1, y - 1, w + 2, h + 2, INK); b.box(x, y, w, h, c); b.box(x, y, w, 1, light(c)); b.box(x + w - 1, y + 1, 1, h - 1, deep(c)); };
const poly = (b: Brush, pts: Pt[], c: string) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; b.poly(pts.map(([x, y]): Pt => [x + Math.sign(x - cx) * 1.2, y + Math.sign(y - cy) * 1.2]), INK, true); b.poly(pts, c); };

const BACKS: Record<Back, BackArt> = {
  cape(b, c, { x, sh, hip, w, sway: s, flare: f }) {
    const end = hip * 0.22, l = -w - 7 + s * 1.5 - f * 1.4;
    b.poly([[-w * 0.7 + x - 1, sh - 1], [w * 0.8 + x, sh - 1], [w * 0.5 + x + s, end], [l - 1, end + 1]], INK, true);
    b.poly([[-w * 0.7 + x, sh], [w * 0.7 + x, sh], [w * 0.4 + x + s, end - 1], [l, end]], c);
    for (const k of [0.35, 0.62]) b.limb(-w * 0.4 + x, sh + 4, l + (w * 1.6 + 6) * k, end - 2, 0.5, 0.6, `!${deep(c)}`);
  },
  wings(b, c, { ox, oy, sway: s }) {
    // penas em leque: as de cima compridas, as de baixo curtas; a asa de trás espia por cima
    for (const [dx, dy, far] of [[5, -3, true], [0, 0, false]] as const) for (let i = 4; i >= 0; i--) {
      const a = 1.05 - i * 0.42 + s * 0.06 + (far ? 0.12 : 0), L = [17, 17, 14, 11, 8][i];
      b.limb(ox + dx, oy + dy, ox + dx - Math.cos(a) * L, oy + dy - Math.sin(a) * L, 2, 1.1, far ? deep(c) : i % 2 ? mix(c, "#170d2b", 0.12) : c, true);
    }
  },
  scarf(b, c, { x, sh, w, sway: s, flare: f }) {
    // a ponta do cachecol voa atrás; a volta no pescoço vem com a cabeça
    const pts: Pt[] = [[-3 + x, sh], [-w - 1 + x - f * 0.5, sh + 3], [-w - 4 + x - f + s * 0.6, sh + 8], [-w - 5 + x - f * 1.4 + s * 1.4, sh + 14]];
    for (let i = 0; i < 3; i++) b.limb(...pts[i], ...pts[i + 1], 1.7, 1.7, c, true);
    b.box(pts[3][0] - 1, pts[3][1] - 1, 4, 1, light(c)); b.box(pts[3][0] - 1, pts[3][1] + 2, 1, 2, c); b.box(pts[3][0] + 1, pts[3][1] + 2, 1, 2, c);
  },
  pack(b, c, { ox, oy }) { plate(b, ox - 9, oy - 2, 10, 14, c); plate(b, ox - 11, oy + 5, 5, 6, deep(c)); b.box(ox - 9, oy + 3, 10, 1, INK); b.box(ox - 6, oy + 2, 2, 3, GOLD); rod(b, ox - 8, oy - 4, ox, oy - 4, 1.4, mix(c, "#e8dcc0", 0.6)); },
  quiver(b, c, { ox, oy }) { for (const [d, col] of [[-3, CREAM], [0, RED], [3, CREAM]] as const) { rod(b, ox - 5, oy, ox - 9 + d, oy - 11, 0.4, "#a8703a"); b.box(ox - 10 + d, oy - 14, 3, 4, col); } b.limb(ox - 5, oy - 2, ox + 1, oy + 12, 3, 2.4, c, true); b.box(ox - 8, oy - 3, 6, 1, light(c)); },
  flag(b, c, { ox, oy, sway: s, flare: f }) { rod(b, ox - 1, oy + 8, ox - 5, oy - 24, 0.7, "#c8a878"); for (let i = 0; i < 14; i++) { const v = Math.sin(i * 0.7 + s * 1.6) * 1.5; b.box(ox - 7 - i - f * 0.2, oy - 24 + v, 1, 11, INK); b.box(ox - 7 - i - f * 0.2, oy - 23 + v, 1, 9, i % 5 === 4 ? deep(c) : c); if (i > 4 && i < 9) b.box(ox - 7 - i, oy - 20 + v, 1, 3, CREAM); } },
  shell(b, c, { ox, oy }) { b.ball(ox - 3, oy + 6, 8, 10, c, true); for (const [u, v] of [[-3, 0], [-7, 6], [-1, 7], [-5, 12]]) b.box(ox + u, oy + v, 3, 3, deep(c)); b.box(ox - 8, oy + 1, 1, 9, "#e8d8a0"); },
  balloons(b, c, { ox, oy, sway: s }) { for (const [u, v, col] of [[-12, -19, "#4a9ae8"], [-3, -24, GOLD], [-9, -28, c]] as const) { const px = ox + u + s * 1.4, py = oy + v; b.limb(ox, oy + 2, px, py + 5, 0.4, 0.4, "!#d8d0c8"); b.ball(px, py, 4, 5, col, true); b.box(px - 2, py - 3, 1, 2, "#ffffff"); } },
  guitar(b, c, { ox, oy }) { b.limb(ox - 4, oy + 4, ox - 12, oy - 17, 1, 1, "#4a2c1c", true); plate(b, ox - 15, oy - 21, 4, 5, "#2a1a14"); b.ball(ox - 2, oy + 9, 6, 6, c, true); b.ball(ox - 4, oy + 3, 4, 4, c, true); b.ball(ox - 3, oy + 6, 1.6, 1.6, `!${INK}`); b.box(ox - 5, oy + 11, 6, 1, CREAM); },
  parasol(b, c, { ox, oy, sway: s }) { const cx = ox - 7 + s * 0.5, cy = oy - 21; rod(b, ox - 1, oy + 8, cx, cy, 0.6, "#c8a878"); poly(b, [[cx - 14, cy + 4], [cx - 9, cy - 4], [cx, cy - 8], [cx + 9, cy - 4], [cx + 14, cy + 4]], c); for (const k of [-9, -3, 3, 9]) b.limb(cx, cy - 7, cx + k, cy + 3, 0.4, 0.4, `!${deep(c)}`); for (let i = -14; i < 14; i += 4) b.box(cx + i, cy + 4, 2, 1, light(c)); },
  katana(b, c, { ox, oy }) { b.limb(ox + 5, oy + 10, ox - 13, oy - 9, 1.3, 1.1, c, true); b.box(ox + 1, oy + 5, 2, 2, GOLD); b.box(ox - 15, oy - 13, 5, 5, INK); b.box(ox - 14, oy - 12, 3, 3, GOLD); b.limb(ox - 14, oy - 11, ox - 19, oy - 17, 1.1, 1.1, RED, true); },
  tail(b, c, { ox, hip, sway: s, flare: f }) { const y = hip + 1, a: Pt = [ox - 8 - f * 0.5, y + 5 + s * 0.6], z: Pt = [ox - 17 - f, y - 5 + s * 1.6]; b.limb(ox + 1, y, ...a, 2, 3.6, c, true); b.limb(...a, ...z, 3.6, 3, c, true); b.limb(z[0] + 1, z[1] + 1, z[0] - 2, z[1] - 4, 2.6, 0.8, CREAM, true); },
  shield(b, c, { ox, oy }) { b.ball(ox - 3, oy + 7, 9, 9, "#b8bcc8", true); b.ball(ox - 3, oy + 7, 7, 7, c); b.ball(ox - 3, oy + 7, 2.4, 2.4, GOLD, true); for (const [u, v] of [[-10, 7], [4, 7], [-3, 0], [-3, 14]]) b.box(ox + u, oy + v, 1, 1, "#ffffff"); },
  sword(b, c, { ox, oy }) { poly(b, [[ox + 5, oy + 15], [ox - 11, oy - 8], [ox - 6, oy - 11], [ox + 9, oy + 12]], c); b.limb(ox - 7, oy - 8, ox + 6, oy + 12, 0.5, 0.5, `!${deep(c)}`); b.limb(ox - 15, oy - 5, ox - 4, oy - 13, 1.3, 1.3, GOLD, true); b.limb(ox - 10, oy - 10, ox - 15, oy - 17, 1.1, 1.1, "#6a4028", true); b.ball(ox - 16, oy - 18, 1.6, 1.6, RED, true); },
  jetpack(b, c, { ox, oy, sway: s }) { for (const u of [-9, -2]) { b.limb(ox + u, oy, ox + u, oy + 11, 2.8, 2.8, c, true); b.ball(ox + u, oy - 2, 2.6, 2.6, RED, true); b.box(ox + u - 2, oy + 14, 5, 2, INK); const h = 6 + Math.round((s + 1.5) * 1.6); b.poly([[ox + u - 2, oy + 16], [ox + u + 3, oy + 16], [ox + u + 0.5, oy + 16 + h]], "#ff8a2a", true); b.box(ox + u, oy + 16, 1, h - 3, "#fff0a0"); } },
  rocket(b, c, { ox, oy }) { b.limb(ox - 3, oy + 12, ox - 7, oy - 11, 3.4, 3.4, CREAM, true); poly(b, [[ox - 11, oy - 12], [ox - 9, oy - 21], [ox - 4, oy - 13]], c); b.box(ox - 7, oy - 4, 4, 4, INK); b.box(ox - 6, oy - 3, 2, 2, "#6ad8ff"); poly(b, [[ox - 6, oy + 6], [ox - 12, oy + 16], [ox - 5, oy + 14]], c); poly(b, [[ox, oy + 6], [ox + 4, oy + 15], [ox - 1, oy + 14]], c); },
  bat(b, c, { ox, oy, sway: s }) { for (const [d, col] of [[4, deep(c)], [0, c]] as const) { const y = oy - d * 0.7 + s * 0.6; poly(b, [[ox + d, y + 2], [ox - 7 + d, y - 13], [ox - 21 + d, y - 10 + s], [ox - 18 + d, y - 2], [ox - 14 + d, y - 1], [ox - 12 + d, y + 6], [ox - 7 + d, y + 4], [ox - 3 + d, y + 10]], col); for (const [u, v] of [[-20, -9 + s], [-14, -2], [-11, 5]]) b.limb(ox - 7 + d, y - 12, ox + u + d, y + v, 0.5, 0.4, `!${light(col)}`); } },
  butterfly(b, c, { ox, oy, sway: s }) { const k = 1 - Math.abs(s) * 0.09; for (const [d, col] of [[4, deep(c)], [0, c]] as const) { b.ball(ox - 9 * k + d, oy - 6, 9 * k, 8, col, true); b.ball(ox - 7 * k + d, oy + 8, 6 * k, 6, mix(col, "#f06ad0", 0.45), true); } b.ball(ox - 10 * k, oy - 7, 3.4 * k, 3, `!${light(c)}`); b.ball(ox - 8 * k, oy + 9, 1.8, 1.8, "!#ffe8a0"); for (const [u, v] of [[-17, -7], [-14, -12], [-6, -13]]) b.box(ox + u * k, oy + v, 1, 1, "#ffffff"); },
  coffin(b, c, { ox, oy }) { poly(b, [[ox - 9, oy - 14], [ox - 1, oy - 14], [ox + 3, oy - 6], [ox, oy + 16], [ox - 10, oy + 16], [ox - 13, oy - 6]], c); b.limb(ox - 5, oy - 10, ox - 5, oy + 1, 0.8, 0.8, `!${GOLD}`); b.box(ox - 8, oy - 7, 7, 2, GOLD); for (const v of [6, 12]) b.box(ox - 11, oy + v, 11, 1, deep(c)); },
  arms(b, c, { ox, oy, sway: s }) { for (const [d, k, col] of [[5, -1, deep(c)], [0, 1, c]] as const) for (const [u, v, eu, ev] of [[-10, -11, -6, -23], [-14, 1, -21, -9]]) { const w = s * k; rod(b, ox + d, oy + 4, ox + u + d, oy + v + w, 1.1, col); b.limb(ox + u + d, oy + v + w, ox + eu + d, oy + ev + w, 0.9, 0.8, col, true); b.ball(ox + u + d, oy + v + w, 1.8, 1.8, GOLD, true); b.box(ox + eu + d - 2, oy + ev + w - 3, 1, 4, col); b.box(ox + eu + d + 2, oy + ev + w - 3, 1, 4, col); b.box(ox + eu + d, oy + ev + w - 1, 1, 1, "#ff5a4a"); } },
  crystals(b, c, { ox, oy, sway: s }) { for (const [u, v, h, w, col] of [[3, -5, 13, 2.4, deep(c)], [-2, -4, 21, 3, c], [-7, 0, 17, 2.8, light(c)], [-10, 6, 12, 2.4, c]] as const) { const tx = ox + u - h * 0.45, ty = oy + v - h + s * 0.4; poly(b, [[ox + u - w, oy + v + 2], [tx - w * 0.6, ty + 4], [tx - 1, ty], [tx + w, ty + 4], [ox + u + w, oy + v + 4]], col); b.box(tx, ty + 3, 1, h * 0.4, "#ffffff"); } },
  ghost(b, c, { ox, oy, sway: s }) { const gx = ox - 13, gy = oy - 14 + s * 1.6; b.limb(gx + 1, gy + 2, gx + 6, gy + 15, 5, 0.8, c, true); b.ball(gx, gy, 6, 6, c, true); b.box(gx - 2, gy - 1, 2, 3, INK); b.box(gx + 2, gy - 1, 2, 3, INK); b.box(gx, gy + 3, 2, 1, INK); b.limb(gx + 4, gy + 4, gx + 9, gy + 3 + s, 1.4, 1, c, true); b.box(gx - 4, gy - 4, 2, 1, "#ffffff"); },
  moon(b, c, { ox, oy, sway: s }) {
    // lua crescente enorme, com estrelas presas nela
    const cx = ox + 2, cy = oy - 4; for (let i = 0; i <= 40; i++) { const a = 0.9 + (i / 40) * 4.3, r = 19, k = Math.sin((i / 40) * Math.PI) * 5 + 0.5; b.limb(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.5, 1.5, `!${INK}`); }
    for (let i = 0; i <= 60; i++) { const a = 0.9 + (i / 60) * 4.3, r = 19, k = Math.sin((i / 60) * Math.PI) * 5 + 0.5; b.limb(cx + Math.cos(a) * (r - k), cy + Math.sin(a) * (r - k), cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.6, 0.6, `!${i % 9 === 4 ? deep(c) : c}`); b.box(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, "#ffffff"); }
    for (const [u, v, d] of [[-23, -8, 1], [-13, -24, -1], [5, -26, 1], [-19, 12, -1]]) { const y = cy + v + s * d; b.box(cx + u - 1, y, 3, 1, c); b.box(cx + u, y - 1, 1, 3, "#ffffff"); }
  },
};

export function onBack(b: Brush, wear: Dress, o: Body) {
  if (wear.back) BACKS[wear.back](b, wear.backColor ?? base(wear.back), { ...o, ...strap(o) });
}
const strap = (o: Body) => ({ ox: -o.w * 0.45 + o.x, oy: o.sh + 4 });
/** Nas costas cabe uma coisa só, como na cabeça: cosmético, depois arma do equipamento, depois o que o herói já traz. */
export const loaded = (wear?: Dress) => !!(wear?.back || wear?.kit?.weapon);
/** Camisa do equipamento: com ela no corpo, a capa e o manto do herói saem. */
export const shirted = (wear?: Dress) => !!wear?.kit?.chest;
/** A arma do equipamento. Vai antes de tudo: o cabelo, o rabo e o casaco do herói ficam por cima dela. */
export function onSling(b: Brush, wear: Dress, o: Body) {
  const arm = wear.back ? undefined : wear.kit?.weapon, { ox, oy } = strap(o);
  if (arm) SLUNG[arm.set](b, arm.rim, ox, oy);
}

// ---------- equipamento da mochila ----------

/** A arma do conjunto vai presa nas costas: na mão fica a do herói, que é a dos golpes dele. */
const SLUNG: Record<SetKey, (b: Brush, rim: string, ox: number, oy: number) => void> = {
  baxter(b, rim, ox, oy) {
    const at = (k: number): Pt => { const a = 2.1 + k * 2.6; return [ox + 3 + Math.cos(a) * 13, oy - 1 + Math.sin(a) * 15]; }, [x0, y0] = at(0), [x1, y1] = at(1);
    b.limb(x0, y0, x1, y1, 0.4, 0.4, "!#cfc6b2");
    for (const edge of [true, false]) for (let i = 0; i < 12; i++) b.limb(...at(i / 12), ...at((i + 1) / 12), 1.1, 1.1, edge ? "#8a5a2e" : "#a87440", edge);
    for (const [x, y] of [[x0, y0], [x1, y1], at(0.5)]) b.box(x - 1, y - 1, 2, 3, rim);
  },
  rats(b, rim, ox, oy) {
    rod(b, ox + 6, oy + 13, ox - 9, oy - 11, 0.9, "#8a5e38");
    b.limb(ox - 17, oy - 5, ox - 10, oy - 12, 0.7, 1.6, "#aab0bd", true); b.limb(ox - 10, oy - 12, ox, oy - 15, 1.6, 0.7, "#aab0bd", true);
    b.limb(ox - 15, oy - 8, ox - 10, oy - 13, 0.4, 0.4, "!#eef2f8"); b.box(ox - 11, oy - 13, 3, 3, rim);
  },
  coven(b, rim, ox, oy) {
    rod(b, ox + 6, oy + 14, ox - 7, oy - 7, 0.9, "#9a6a3a");
    poly(b, [[ox - 9, oy - 5], [ox - 4, oy - 8], [ox - 9, oy - 20], [ox - 18, oy - 14]], "#d9a441");
    for (const [x, y] of [[-16, -14], [-13, -16], [-11, -18]]) b.limb(ox + x, oy + y, ox - 7, oy - 7, 0.3, 0.3, "!#a8742a");
    b.limb(ox - 10, oy - 6, ox - 5, oy - 10, 0.9, 0.9, rim);
  },
};

const CLOTH: Record<SetKey, string> = { baxter: "#6a4c30", rats: "#35605f", coven: "#5e3f86" }, BOOT: Record<SetKey, string> = { baxter: "#8a5630", rats: "#4a7a70", coven: "#e3b52f" };
/** Casaco do conjunto, aberto na frente para a roupa do herói continuar à vista. `w` e `hw` são as meias larguras do ombro e do quadril. */
export function onChest(b: Brush, wear: Dress, { x, sh, hip, w, hw, sway }: { x: number; sh: number; hip: number; w: number; hw: number; sway: number }) {
  const it = wear.kit?.chest;
  if (!it) return;
  const c = CLOTH[it.set], tail = it.set === "rats" ? hip + 1 : hip * 0.45, l = -w + x, r = w + x, open = x + w * 0.05, shut = x + w * 0.6;
  poly(b, [[l, sh + 1], [open, sh], [open - 1, hip], [x - 2, tail], [-hw - 3 + x - sway, tail], [-hw - 1 + x, hip]], c);
  poly(b, [[shut, sh], [r, sh + 1], [hw + 1 + x, hip], [hw + 3 + x - sway, tail], [hw + x - 1, tail], [shut, hip]], deep(c));
  if (it.set === "baxter") { for (let y = sh + 3; y < hip - 1; y += 3) b.box(open - 2, y, 1, 1, it.rim); b.limb(open - 1, sh + 1, open + 2, sh + 4, 1, 0.8, light(c)); }
  if (it.set === "rats") { b.box(l + 1, hip - 2, r - l - 2, 2, "#8a5e38"); for (const u of [l + 2, x - 1, r - 5]) { b.box(u, hip - 2, 3, 4, "#c99a5b"); b.box(u, hip, 3, 1, "#6a4428"); } b.box(open + 1, hip - 2, 2, 2, it.rim); }
  if (it.set === "coven") { b.box(l + 1, (sh + hip) / 2, open - l - 1, 2, "#ff9d2e"); b.box(shut, (sh + hip) / 2, r - shut - 1, 2, "#d87a1e"); b.box(-hw - 2 + x - sway, tail - 2, hw, 1, "#ff9d2e"); b.box(open - 4, sh + 2, 2, 2, it.rim); }
}
/** Ombreira do casaco, por cima do braço da frente: sem ela o braço cobriria quase tudo. */
export function onShoulder(b: Brush, wear: Dress, x: number, y: number, r: number) {
  const it = wear.kit?.chest;
  if (!it) return;
  b.ball(x, y, r + 0.7, r + 0.5, CLOTH[it.set], true); b.box(x - r, y + r, r * 2, 1, it.set === "coven" ? "#ff9d2e" : it.rim);
}
/** Bota do conjunto, do meio da canela até o pé. (kx, ky) é o joelho e (fx, fy) o pé. */
export function onFoot(b: Brush, wear: Dress | undefined, kx: number, ky: number, fx: number, fy: number, r: number, w: number, near: boolean) {
  const it = wear?.kit?.boots;
  if (!it) return;
  const far = (c: string) => (near ? c : mix(c, "#0d0916", 0.38)), c = far(BOOT[it.set]), mx = kx + (fx - kx) * 0.35, my = ky + (fy - 2 - ky) * 0.35;
  b.limb(mx, my, fx, fy - 1, r + 0.3, r, c); b.box(fx - 2, fy - 2, w, 3, c); b.box(fx - 2, fy, w, 1, deep(c)); b.box(mx - r - 0.5, my - 1, r * 2 + 2, 2, far(it.rim));
}
/** Chapéu do conjunto. */
const HEADS: Record<SetKey, (b: Brush, rim: string, h: Head) => void> = {
  baxter(b, rim, h) { HATS.fedora(b, "#7a5434", h); b.box(h.l + 1, h.t - 1, h.w - 2, 1, rim); b.limb(h.l + 2, h.t - 1, h.l - 2, h.t - 11, 1.1, 0.5, "#d8503e", true); },
  rats(b, rim, h) { HATS.hardhat(b, "#98a0ae", h); b.box(h.r - 4, h.t - 4, 5, 5, INK); b.box(h.r - 3, h.t - 3, 4, 3, "#ffe77a"); b.box(h.r, h.t - 3, 1, 3, "#ffffff"); b.box(h.r - 3, h.t - 4, 4, 1, rim); },
  coven(b, rim, h) { HATS.witch(b, "#6a479a", h); b.box(h.cx - 1, h.t - 2, 3, 3, INK); b.box(h.cx, h.t - 1, 2, 2, rim); },
};
/** Algo do armário ou da mochila cobre a cabeça: o chapéu do herói sai. */
export const covered = (wear?: Dress) => !!(wear?.hat || wear?.kit?.head);

/** Onde ficam a testa e os olhos num rosto desenhado ponto a ponto. */
function features(rows: string[], full = rows) {
  const top = Math.max(0, rows.findIndex((r) => r.replaceAll(".", "").length >= 4)), eyes = full.findIndex((r, i) => i > 2 && /k.*w|w.*k|k.*k/.test(r));
  const mid = rows[Math.min(rows.length - 1, top + 3)], left = mid.search(/[^.]/), right = mid.length - 1 - [...mid].reverse().findIndex((c) => c !== ".");
  return { top, eye: eyes < 0 ? Math.min(rows.length - 3, top + 4) : eyes, left, right };
}
/** A cabeça: lados, meio, topo do crânio, linha dos olhos e queixo. `f` é onde começa a frente do rosto. */
type Head = { l: number; r: number; w: number; cx: number; t: number; e: number; n: number; f: number; s: number };

const FACES: Record<Face, (b: Brush, c: string, h: Head) => void> = {
  specs(b, c, { l, r, e, f }) { b.box(l + 1, e, f - l, 1, c); for (const x of [f - 1, r - 3]) { b.box(x, e - 1, 4, 4, c); b.box(x + 1, e, 2, 2, "#cfeaff"); } },
  nose(b, c, { r, e }) { b.ball(r, e + 3, 1.9, 1.9, c, true); b.box(r - 1, e + 2, 1, 1, "#ffffff"); },
  tache(b, c, { r, e, f }) { b.box(f, e + 3, r - f + 1, 2, c); b.box(f - 1, e + 4, 2, 2, c); b.box(r, e + 4, 2, 2, c); b.box(f + 1, e + 3, r - f - 1, 1, light(c)); },
  bandage(b, c, { l, r, e, f }) { b.limb(l + 1, e - 3, r - 1, e, 0.8, 0.8, `!${c}`); b.box(f, e + 3, 4, 2, c); b.box(f + 1, e + 3, 1, 2, deep(c)); },
  shades(b, c, { l, r, w, e, f }) { b.box(l + 1, e, w - 1, 1, deep(c)); b.box(f, e, r - f, 2, c); b.box(f, e + 2, Math.max(2, (r - f) / 2 - 1), 1, c); b.box(r - 2, e + 2, 2, 1, c); b.box(f + 1, e, 1, 1, "#ffffff"); b.box(r - 2, e, 1, 1, "#ffffff"); },
  mask(b, c, { l, w, e, n, s }) { b.box(l + 1, e + 2, w - 1, n - e - 2, c); b.box(l + 1, e + 2, w - 1, 1, light(c)); b.box(l, e + 2, 2, 2, deep(c)); b.limb(l, e + 3, l - 3 - s * 0.5, e + 5 + s, 1, 0.7, c); },
  patch(b, c, { l, r, e, f }) { b.limb(l, e + 1, r - 1, e - 3, 0.4, 0.4, `!${c}`); b.box(f, e - 1, 4, 3, c); b.box(f + 1, e + 2, 2, 1, c); b.box(f + 1, e - 1, 1, 1, light(c)); },
  beard(b, c, { l, r, e, n, f }) { poly(b, [[l + 2, e + 1], [f, e + 3], [r, e + 3], [r, n + 1], [f + 2, n + 5], [l + 3, n]], c); b.box(f + 1, e + 4, r - f - 1, 1, INK); },
  goggles(b, c, { l, r, w, e, f }) { b.box(l, e, w, 2, "#3a2a24"); for (const x of [f - 1, r - 3]) { b.box(x - 1, e - 2, 6, 6, INK); b.box(x, e - 1, 4, 4, c); b.box(x + 1, e, 2, 2, "#8af0ff"); b.box(x + 1, e, 1, 1, "#ffffff"); } },
  cigar(b, c, { r, e, s }) { b.limb(r - 2, e + 4, r + 4, e + 3, 0.9, 0.9, c, true); b.box(r + 5, e + 2, 1, 2, "#ff8a3a"); b.box(r + 5 - s * 0.5, e - 1, 1, 1, "#d8d4e0"); b.box(r + 6 + s * 0.5, e - 4, 2, 1, "#a8a4b0"); },
  hearts(b, c, { l, r, e, f }) { b.box(l + 1, e, f - l, 1, c); for (const x of [f - 2, r - 3]) { b.box(x, e - 1, 2, 2, c); b.box(x + 3, e - 1, 2, 2, c); b.box(x, e, 5, 2, c); b.box(x + 1, e + 2, 3, 1, c); b.box(x + 2, e + 3, 1, 1, c); b.box(x + 1, e, 1, 1, "#ffffff"); } },
  stereo(b, c, { l, r, w, e, f }) { b.box(l + 1, e, w - 1, 1, c); b.box(f - 2, e - 1, r - f + 3, 4, c); b.box(f - 1, e, 3, 2, "#e83a4a"); b.box(r - 3, e, 3, 2, "#3aa8f0"); },
  monocle(b, c, { r, e, n }) { b.ball(r - 2, e + 0.5, 2.6, 2.6, `!${INK}`); b.ball(r - 2, e + 0.5, 2.2, 2.2, `!${c}`); b.box(r - 3, e, 2, 2, "#dff4ff"); b.limb(r - 1, e + 3, r - 3, n + 3, 0.3, 0.3, `!${c}`); },
  domino(b, c, { l, w, r, e, f, s }) { b.box(l, e - 1, w, 4, c); b.box(l, e - 1, w, 1, light(c)); b.box(f, e, 2, 1, "#ffffff"); b.box(r - 2, e, 2, 1, "#ffffff"); b.limb(l, e, l - 4, e + 2 + s, 0.8, 0.6, c); },
  paint(b, c, { l, r, e, f }) { b.box(f - 1, e + 2, 4, 1, c); b.box(f, e + 4, 3, 1, c); b.box(r - 2, e + 2, 2, 1, c); b.box(r - 1, e + 4, 1, 1, c); b.box(l + 2, e - 2, r - l - 3, 1, c); b.box(f + 1, e - 4, 1, 2, c); },
  visor(b, c, { l, w, e }) { b.box(l, e - 1, w, 4, INK); b.box(l + 2, e, w - 2, 2, c); b.box(l + 3, e, w - 5, 1, light(c)); },
  gas(b, c, { l, r, e, n, f }) { poly(b, [[l + 2, e - 2], [r, e - 2], [r + 1, n - 1], [l + 3, n]], c); for (const x of [f - 1, r - 3]) { b.box(x, e - 1, 4, 4, INK); b.box(x + 1, e, 2, 2, "#ffd84a"); } b.ball(r + 1, e + 5, 2.6, 2.6, "#8a8c98", true); b.box(r + 1, e + 4, 2, 2, INK); },
  hockey(b, c, { l, r, w, e, n, f }) { poly(b, [[l + 2, e - 4], [r, e - 4], [r + 1, e + 3], [r - 2, n + 1], [l + 3, n]], c); b.box(f, e, 2, 2, INK); b.box(r - 2, e, 2, 2, INK); for (const [u, v] of [[0, 3], [2, 3], [4, 3], [1, 5], [3, 5]]) b.box(f + u, e + v, 1, 1, INK); b.box(f + 1, e - 4, 2, 2, RED); b.box(l, e, w * 0.25, 1, "#6a4028"); },
  fox(b, c, { l, r, e, n, f }) { poly(b, [[l + 2, e - 3], [r, e - 3], [r + 3, e + 3], [f + 2, n]], c); poly(b, [[l + 2, e - 3], [l + 3, e - 9], [l + 6, e - 4]], c); poly(b, [[r - 4, e - 4], [r - 1, e - 9], [r, e - 3]], c); b.box(l + 3, e - 7, 1, 3, RED); b.box(r - 2, e - 7, 1, 3, RED); b.box(f, e, 2, 1, INK); b.box(r - 2, e, 2, 1, INK); b.box(r + 1, e + 2, 2, 1, INK); b.box(f, e + 2, 3, 1, RED); },
  plague(b, c, { l, r, e, n, f }) { poly(b, [[l + 2, e - 3], [r, e - 3], [r + 9, e + 7], [r - 1, e + 5], [l + 3, n]], c); b.limb(r, e + 1, r + 7, e + 6, 0.4, 0.4, `!${light(c)}`); b.box(f, e - 1, 4, 4, GOLD); b.box(f + 1, e, 2, 2, "#e83a3a"); },
  skull(b, c, { l, r, e, n, f }) { poly(b, [[l + 1, e - 4], [r, e - 4], [r + 1, e + 3], [r - 1, n + 1], [l + 4, n + 1]], c); b.box(f - 1, e - 1, 3, 3, INK); b.box(r - 2, e - 1, 2, 3, INK); b.box(r - 4, e + 3, 1, 1, INK); for (let x = f; x < r; x += 2) b.box(x, n - 2, 1, 2, INK); },
  oni(b, c, { l, r, e, n, f }) { poly(b, [[l + 1, e - 4], [r, e - 4], [r + 2, e + 3], [r - 1, n + 2], [l + 3, n + 1]], c); for (const [x, d] of [[f - 1, -1], [r - 1, 1]]) b.limb(x, e - 4, x + d * 1.5, e - 9, 1.3, 0.5, GOLD, true); b.box(f, e, 2, 1, "#ffe84a"); b.box(r - 2, e, 2, 1, "#ffe84a"); b.box(f - 1, e - 2, 3, 1, INK); b.box(r - 2, e - 2, 2, 1, INK); b.box(f, n - 2, r - f + 1, 2, INK); b.box(f, n - 3, 1, 3, "#ffffff"); b.box(r - 1, n - 3, 1, 3, "#ffffff"); },
  laser(b, c, { r, e, f, s }) { const L = 9 + s * 2; for (const [x, y] of [[r - 1, e]]) { b.box(x, y - 1, L + 4, 4, mix(c, "#3a0a1a", 0.35)); b.box(x, y, L + 6, 2, c); b.box(x, y, L + 2, 1, "#ffffff"); } b.box(f - 1, e - 1, r - f + 1, 4, mix(c, "#3a0a1a", 0.35)); b.box(f, e, r - f, 2, c); b.box(f + 1, e, r - f - 1, 1, "#ffffff"); },
};

const brim = (b: Brush, x0: number, x1: number, y: number, c: string) => { b.box(x0 - 1, y - 1, x1 - x0 + 2, 4, INK); b.box(x0, y, x1 - x0, 2, c); b.box(x0, y, x1 - x0, 1, light(c)); };
const dome = (b: Brush, c: string, { l, r, t, cx }: Head, up = 3) => { b.poly([[l - 1, t + 3], [l, t - up + 2], [cx - 2, t - up - 1], [cx + 2, t - up - 1], [r, t - up + 2], [r + 1, t + 3]], INK, true); b.poly([[l, t + 3], [l + 1, t - up + 3], [cx - 2, t - up], [cx + 2, t - up], [r - 1, t - up + 3], [r, t + 3]], c); };

const HATS: Record<Hat, (b: Brush, c: string, h: Head) => void> = {
  cap(b, c, h) { const { cx, r, t } = h; dome(b, c, h, 2); b.box(cx, t + 2, r - cx + 4, 2, INK); b.box(cx, t + 1, r - cx + 4, 2, deep(c)); b.box(cx, t + 1, r - cx + 3, 1, light(c)); },
  beanie(b, c, h) { const { l, w, cx, t } = h; dome(b, c, h, 4); b.ball(cx, t - 6, 2, 2, CREAM, true); b.box(l - 1, t + 1, w + 2, 3, INK); b.box(l, t + 1, w, 2, light(c)); for (let x = l + 1; x < l + w; x += 2) b.box(x, t + 1, 1, 2, c); },
  bowler(b, c, h) { dome(b, c, h, 5); b.box(h.l + 1, h.t, h.w - 2, 1, RED); brim(b, h.l - 2, h.r + 2, h.t + 1, c); },
  party(b, c, { l, r, cx, t }) { b.poly([[l + 1, t + 2], [cx, t - 13], [r - 1, t + 2]], INK, true); b.poly([[l + 2, t + 1], [cx, t - 11], [r - 2, t + 1]], c); for (const [v, k] of [[-2, 3], [-6, 2]]) b.box(cx - k, t + v, k * 2, 1, "#ffe84a"); b.ball(cx, t - 12, 1.8, 1.8, "#4ad8e8", true); },
  chef(b, c, { l, r, w, cx, t }) { for (const [x, y] of [[l + 1, t - 6], [r - 2, t - 6], [cx - 0.5, t - 8]]) b.ball(x, y, 3.6, 3.4, c, true); b.box(l, t - 5, w, 5, c); b.box(l - 1, t - 3, w + 2, 6, INK); b.box(l, t - 2, w, 4, c); b.box(l + 2, t - 6, 1, 3, deep(c)); b.box(cx + 1, t - 6, 1, 3, deep(c)); b.box(l, t + 1, w, 1, deep(c)); },
  hardhat(b, c, h) { dome(b, c, h, 4); b.box(h.cx - 1, h.t - 5, 3, 6, light(c)); brim(b, h.l - 1, h.r + 3, h.t + 1, c); },
  fedora(b, c, { l, r, w, t }) { b.poly([[l, t + 1], [l + 1, t - 7], [l + w * 0.45, t - 5], [r - 1, t - 8], [r, t + 1]], INK, true); b.poly([[l + 1, t + 1], [l + 2, t - 6], [l + w * 0.45, t - 4], [r - 2, t - 7], [r - 1, t + 1]], c); b.box(l + 1, t - 1, w - 2, 2, INK); brim(b, l - 3, r + 3, t + 1, c); },
  cowboy(b, c, { l, r, w, t }) { b.poly([[l, t + 1], [l + 1, t - 8], [l + w * 0.5, t - 6], [r - 1, t - 8], [r, t + 1]], INK, true); b.poly([[l + 1, t + 1], [l + 2, t - 7], [l + w * 0.5, t - 5], [r - 2, t - 7], [r - 1, t + 1]], c); b.box(l + 1, t - 1, w - 2, 1, GOLD); b.limb(l - 6, t - 2, l, t + 2, 0.9, 1.1, c, true); b.limb(r, t + 2, r + 6, t - 2, 1.1, 0.9, c, true); b.limb(l, t + 2, r, t + 2, 1.1, 1.1, c, true); },
  phones(b, c, { l, w, t, e }) { b.box(l + 1, t - 3, w - 2, 1, INK); b.box(l + 1, t - 2, w - 2, 2, c); b.box(l + 2, t - 2, w - 5, 1, light(c)); b.box(l, t - 1, 2, e - t, c); b.box(l - 1, t - 1, 1, e - t, INK); b.box(l - 1, e - 2, 5, 6, INK); b.box(l, e - 1, 3, 4, c); b.box(l, e - 1, 1, 3, light(c)); },
  cat(b, c, { l, r, t }) { for (const x of [l, r - 5]) { poly(b, [[x, t + 2], [x + 1, t - 6], [x + 5, t + 1]], c); b.box(x + 1, t - 3, 1, 3, "#f08aa8"); b.box(x + 2, t - 1, 1, 1, "#f08aa8"); } },
  bunny(b, c, { l, r, t, s }) { for (const [x, d] of [[l + 2, -1], [r - 3, 0.6]]) { b.limb(x, t + 1, x + d - s * 0.4, t - 12, 1.8, 1.5, c, true); b.limb(x, t - 2, x + d * 0.8 - s * 0.3, t - 10, 0.5, 0.4, "!#f08aa8"); } },
  propeller(b, c, h) { const { l, cx, t, s } = h, k = 7 - Math.abs(s) * 3; dome(b, c, h, 3); b.box(l + 2, t - 1, 3, 3, GOLD); b.box(cx + 1, t - 2, 2, 4, RED); b.box(cx, t + 2, h.r - cx + 4, 2, INK); b.box(cx, t + 1, h.r - cx + 3, 2, GOLD); b.box(cx - 1, t - 7, 1, 4, INK); b.box(cx - k - 1, t - 9, k * 2 + 1, 3, INK); b.box(cx - k, t - 8, k, 1, RED); b.box(cx, t - 8, k - 1, 1, GOLD); },
  flowers(b, c, { l, r, w, t }) { b.limb(l, t + 2, r - 1, t + 1, 1, 1, "#3f8a3a", true); for (let i = 0; i < 4; i++) { const x = l + (i * (w - 1)) / 3, col = i % 2 ? "#ffd84a" : c, y = t + (i === 0 || i === 3 ? 1 : -0.5); b.ball(x, y, 1.9, 1.9, col, true); b.box(x, y, 1, 1, i % 2 ? "#ffffff" : "#ffe84a"); } },
  tophat(b, c, { l, r, w, t }) { b.box(l, t - 8, w, 11, INK); b.poly([[l + 1, t - 7], [r - 1, t - 7], [r - 1, t + 2], [l + 1, t + 2]], c); b.box(l + 1, t - 1, w - 2, 2, RED); brim(b, l - 2, r + 2, t + 1, c); },
  pirate(b, c, { l, r, cx, t }) { poly(b, [[l - 5, t + 2], [l - 3, t - 3], [cx - 3, t - 9], [cx + 3, t - 9], [r + 3, t - 3], [r + 5, t + 2]], c); b.limb(l - 4, t + 1, r + 4, t + 1, 0.4, 0.4, `!${GOLD}`); b.box(cx - 2, t - 6, 4, 3, CREAM); b.box(cx - 1, t - 5, 1, 1, INK); b.box(cx + 1, t - 5, 1, 1, INK); b.box(cx - 1, t - 3, 2, 1, CREAM); },
  viking(b, c, h) { const { l, r, w, cx, t } = h; for (const [x, d] of [[l, -1], [r - 1, 1]]) { b.limb(x, t, x + d * 5, t - 2, 1.8, 1.5, CREAM, true); b.limb(x + d * 5, t - 2, x + d * 6, t - 8, 1.4, 0.5, CREAM, true); } dome(b, c, h, 4); b.box(l, t + 1, w, 2, GOLD); b.box(cx - 1, t - 4, 2, 5, GOLD); },
  mohawk(b, c, { l, w, t }) { for (const pass of [0, 1]) for (let i = 0; i < 5; i++) { const x = l + 1 + (i * (w - 3)) / 4, h = [5, 8, 10, 9, 6][i]; if (!pass) b.poly([[x - 2, t + 2], [x - 1, t - h - 1], [x + 1, t - h - 1], [x + 3, t + 2]], INK, true); else b.poly([[x - 1, t + 2], [x - 1, t - h], [x + 1, t - h], [x + 2, t + 2]], i % 2 ? light(c) : c, true); } },
  horns(b, c, { l, r, t }) { for (const [x, d] of [[l + 1, -1], [r - 2, 1]]) { b.limb(x, t + 1, x + d * 4, t - 2, 1.8, 1.5, c, true); b.limb(x + d * 4, t - 2, x + d * 4, t - 7, 1.5, 0.6, c, true); b.box(x + d * 4, t - 8, 1, 2, light(c)); } },
  antlers(b, c, { l, r, t }) { for (const [x, d] of [[l + 2, -1], [r - 3, 1]]) { for (const [u0, v0, u1, v1] of [[0, 1, 3, -5], [3, -5, 7, -8], [3, -5, 3, -12], [1, -2, 6, -3], [7, -8, 7, -13]]) b.limb(x + d * u0, t + v0, x + d * u1, t + v1, 1, 0.7, c, true); for (const [u0, v0, u1, v1] of [[0, 1, 3, -5], [3, -5, 7, -8]]) b.limb(x + d * u0, t + v0, x + d * u1, t + v1, 0.8, 0.6, c); } },
  witch(b, c, { l, r, w, cx, t, s }) { b.poly([[l, t + 2], [cx - 5 - s, t - 13], [r, t + 2]], INK, true); b.poly([[l + 1, t + 2], [cx - 3 - s, t - 11], [r - 1, t + 2]], c); b.limb(cx - 3 - s, t - 10, cx - 7 - s, t - 9, 1.2, 0.6, c); b.box(l + 1, t - 1, w - 2, 2, "#e8842a"); b.box(cx, t - 1, 2, 2, GOLD); brim(b, l - 3, r + 3, t + 1, c); },
  candles(b, c, { l, r, cx, t, s }) { b.limb(l, t + 2, r - 1, t + 2, 1.2, 1.2, GOLD, true); for (const [x, h, k] of [[l + 1, 4, 1], [cx - 0.5, 7, -1], [r - 2, 4, 1]]) { b.box(x - 1, t - h, 4, h + 2, INK); b.box(x, t - h + 1, 2, h, c); b.box(x, t - h - 3 + (s * k > 0 ? 0 : 1), 2, 3, "#ff9a2a"); b.box(x + (s * k > 0 ? 1 : 0), t - h - 4, 1, 3, "#fff0a0"); } },
  pigeon(b, c, { cx, t, s }) { b.limb(cx - 4, t - 4, cx - 9, t - 3, 1.6, 0.8, deep(c), true); b.ball(cx - 1, t - 3, 5, 3.8, c, true); b.ball(cx + 3, t - 8 + s * 0.4, 2.6, 2.6, c, true); b.box(cx + 2, t - 6, 3, 2, "#4ac8a0"); b.box(cx + 1, t - 5, 3, 1, "#a86ae0"); b.box(cx + 4, t - 9 + s * 0.4, 1, 1, "#ff8a2a"); b.box(cx + 6, t - 8 + s * 0.4, 2, 1, "#f0c04a"); b.box(cx - 4, t - 3, 5, 2, deep(c)); b.box(cx - 1, t + 1, 1, 1, "#ff8a6a"); b.box(cx + 1, t + 1, 1, 1, "#ff8a6a"); },
  crown(b, c, { l, r, cx, t }) { const x0 = Math.round(l) - 1, w = Math.round(r) - x0 + 1, at = [0, Math.round(w / 2) - 1, w - 2]; b.box(x0 - 1, t - 2, w + 2, 5, INK); for (const u of at) b.box(x0 + u - 1, t - 7, 4, 6, INK); for (const [i, u] of at.entries()) { b.box(x0 + u, t - 5, 2, 5, c); b.box(x0 + u, t - 6, 2, 2, i === 1 ? "#4ad8ff" : "#e0283a"); } b.box(x0, t - 1, w, 3, c); b.box(x0, t - 1, w, 1, light(c)); b.box(cx - 1, t, 2, 1, "#e0283a"); },
  halo(b, c, { cx, t }) { for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; b.box(cx + Math.cos(a) * 7 - 1, t - 6 + Math.sin(a) * 2, 2, 1, Math.sin(a) > 0 ? light(c) : c); } },
  apple(b, c, { cx, t, s }) {
    // a Maçã Amaldiçoada, mordida, com a fumaça verde da maldição
    for (const [u, v, k] of [[-8, -9, 1], [7, -12, -1], [-5, -17, -1], [9, -5, 1]]) { b.box(cx + u + s * k, t + v, 2, 2, "#4aff9a"); b.box(cx + u + s * k * 1.4, t + v - 3, 1, 1, "#c8ffe0"); }
    b.ball(cx - 2.5, t - 4, 4.4, 5, c, true); b.ball(cx + 2, t - 4, 4.4, 5, c, true); b.box(cx - 3, t - 8, 6, 8, c); b.box(cx - 5, t - 7, 2, 2, "#ffb0a8"); b.ball(cx + 6, t - 4, 2, 2.2, "!#ffe8c0"); b.box(cx - 1, t - 12, 2, 4, "#5a3a24"); b.limb(cx + 1, t - 11, cx + 5, t - 13, 1.2, 0.6, "#4ab83a", true); b.box(cx - 3, t - 5, 2, 2, INK); b.box(cx + 1, t - 5, 2, 2, INK); b.box(cx - 3, t - 5, 1, 1, "#4aff9a"); b.box(cx + 1, t - 5, 1, 1, "#4aff9a"); b.box(cx - 2, t - 2, 4, 1, INK);
  },
};

/** O que vai na cabeça, já sem o chapéu do herói. (x, y) é o canto do desenho do rosto; `full` é a cabeça de sempre, que diz onde ficam os olhos. */
export function onHead(b: Brush, wear: Dress, x: number, y: number, rows: string[], s: number, full = rows) {
  if (!covered(wear) && !wear.face && wear.back !== "scarf") return;
  const f = features(rows, full), l = x + f.left, r = x + f.right + 1, cx = (l + r) / 2, h: Head = { l, r, w: r - l, cx, t: y + f.top, e: y + f.eye, n: y + rows.length, f: cx - 1, s };
  if (wear.back === "scarf") { const c = wear.backColor ?? base("scarf"), n = h.n + 1; b.limb(l + 1, n - 1, r - 2, n, 1.3, 1.3, c, true); b.box(cx + 1, n + 1, 3, 4, c); b.box(cx + 1, n + 4, 3, 1, light(c)); }
  if (wear.face) FACES[wear.face](b, wear.faceColor ?? base(wear.face), h);
  if (wear.hat) HATS[wear.hat](b, wear.hatColor ?? base(wear.hat), h);
  // o cosmético ganha do equipamento: foi escolhido só pela aparência
  else if (wear.kit?.head) HEADS[wear.kit.head.set](b, wear.kit.head.rim, h);
}

/** Cabeça de manequim, para a peça aparecer sozinha no ícone. */
const DUMMY = ["..sssss..", ".sssssss.", ".sssssss.", ".sssssss.", ".ssskswk.", ".sssssss.", ".ssssss..", "..ssss..."];
const DUMMY_COLORS = { s: "#4a6670", k: "#22343c", w: "#22343c" };
/** Ícone de um cosmético: a peça no manequim, num quadro de 44 pontos. */
export function mannequin(b: Brush, wear: Wardrobe) {
  if (wear.back) {
    onBack(b, wear, { x: 7, sh: -26, hip: -10, w: 8, sway: 0, flare: 0 });
    b.poly([[2, -26], [12, -26], [12, -9], [3, -9]], "#4a6670"); b.box(4, -9, 3, 6, "#3a525c"); b.box(8, -9, 3, 6, "#3a525c");
    b.map(3, -34, DUMMY, DUMMY_COLORS); onHead(b, wear, 3, -34, DUMMY, 0);
    return;
  }
  b.map(-4, -20, DUMMY, DUMMY_COLORS); b.box(-2, -12, 5, 3, "#3a525c"); onHead(b, wear, -4, -20, DUMMY, 0);
}

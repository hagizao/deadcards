import { mix, type Brush, type Pt } from "../brush";
import { cosmetic, type Back, type Face, type Hat } from "../cosmetics";
import type { Dress, Wardrobe } from "../wardrobe";
import { BOOTS, COATS, HEADS } from "./suit";

/** As peças de cabeça, rosto e costas, que servem em qualquer herói. A cor de cada uma está em cosmetics.ts. */

type Body = { x: number; sh: number; hip: number; w: number; sway: number; flare: number };
const INK = "#140d18", CREAM = "#f4ecdc", GOLD = "#f0b83a", RED = "#d8303a", light = (c: string) => mix(c, "#ffffff", 0.35), deep = (c: string) => mix(c, "#170d2b", 0.4);
const base = (key: string) => cosmetic(key)?.color ?? "#888888";

/** O que fica atrás do corpo. `ox, oy` é o meio das costas. */
type BackArt = (b: Brush, c: string, o: Body & { ox: number; oy: number }) => void;
/** Haste com contorno, para cabos e correias. */
const rod = (b: Brush, x0: number, y0: number, x1: number, y1: number, r: number, c: string) => b.limb(x0, y0, x1, y1, r, r, c, true);
export const plate = (b: Brush, x: number, y: number, w: number, h: number, c: string) => { b.box(x - 1, y - 1, w + 2, h + 2, INK); b.box(x, y, w, h, c); b.box(x, y, w, 1, light(c)); b.box(x + w - 1, y + 1, 1, h - 1, deep(c)); };
export const poly = (b: Brush, pts: Pt[], c: string) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; b.poly(pts.map(([x, y]): Pt => [x + Math.sign(x - cx) * 1.2, y + Math.sign(y - cy) * 1.2]), INK, true); b.poly(pts, c); };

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
  anchor(b, c, { ox, oy }) { b.limb(ox - 4, oy - 12, ox - 4, oy + 14, 1.6, 1.6, c, true); b.limb(ox - 10, oy - 7, ox + 2, oy - 7, 1.1, 1.1, "#6a4028", true); b.ball(ox - 4, oy - 15, 3, 3, c, true); b.ball(ox - 4, oy - 15, 1.2, 1.2, `!${INK}`); b.limb(ox - 4, oy + 15, ox - 13, oy + 8, 1.7, 1, c, true); b.limb(ox - 4, oy + 15, ox + 5, oy + 8, 1.7, 1, c, true); poly(b, [[ox - 16, oy + 9], [ox - 13, oy + 3], [ox - 10, oy + 8]], light(c)); poly(b, [[ox + 2, oy + 8], [ox + 5, oy + 3], [ox + 8, oy + 9]], c); b.box(ox - 5, oy - 10, 1, 20, light(c)); },
  streetlamp(b, c, { ox, oy, sway: s }) { rod(b, ox - 1, oy + 14, ox - 6, oy - 20, 0.9, "#4a5248"); b.limb(ox - 6, oy - 20, ox - 14, oy - 23, 0.8, 0.8, "#4a5248", true); const x = ox - 15, y = oy - 19 + s * 0.4; b.ball(x, y + 3, 7, 7, `!${mix(c, "#3a2a24", 0.62)}`); plate(b, x - 3, y - 2, 7, 9, "#4a5248"); b.box(x - 2, y, 5, 6, c); b.box(x - 1, y + 1, 3, 4, "#fff3c0"); poly(b, [[x - 4, y - 2], [x, y - 6], [x + 5, y - 2]], "#38403a"); },
  phoenix(b, c, { ox, oy, sway: s }) {
    for (const [dx, dy, far] of [[5, -3, true], [0, 0, false]] as const) for (let i = 5; i >= 0; i--) {
      const a = 1.25 - i * 0.4 + s * 0.09 + (far ? 0.12 : 0), L = [20, 21, 18, 15, 12, 10][i], x = ox + dx - Math.cos(a) * L, y = oy + dy - Math.sin(a) * L;
      b.limb(ox + dx, oy + dy, x, y, 2.2, 0.9, far ? deep(c) : i % 2 ? mix(c, "#ffd84a", 0.5) : c, true);
      if (!far) { b.box(x - 1, y - 2 - (s > 0 ? i % 2 : 0), 2, 2, "#fff0a0"); b.box(x, y - 4, 1, 1, "#ffd84a"); }
    }
  },
  tentacles(b, c, { ox, oy, sway: s }) { for (const [u, v, k, far] of [[-13, -17, 1, true], [-20, -6, -1, true], [-5, -22, -1, false], [-18, -13, 1, false], [-17, 6, -1, false]] as const) { const col = far ? deep(c) : c, mx = ox + u * 0.55, my = oy + v * 0.35 + 3, ex = ox + u + s * k, ey = oy + v - s * k; b.limb(ox, oy + 5, mx, my, 2.7, 2.2, col, true); b.limb(mx, my, ex, ey, 2.2, 1.3, col, true); b.limb(ex, ey, ex + 4 * k, ey - 3, 1.3, 0.7, col, true); if (!far) for (const q of [0.3, 0.6, 0.9]) b.box(mx + (ex - mx) * q, my + (ey - my) * q, 1, 1, "#ffc8e8"); } },
  blades(b, c, { ox, oy, sway: s }) {
    // sete lâminas soltas no ar, em leque, cada uma no próprio balanço
    for (let i = 0; i < 7; i++) { const a = 2.75 - i * 0.36, r = 11 + (i % 2 ? s : -s) * 0.9, cx = ox + 1, cy = oy - 1, X = (d: number) => cx + Math.cos(a) * d, Y = (d: number) => cy - Math.sin(a) * d; b.limb(X(r), Y(r), X(r + 14), Y(r + 14), 1.5, 0.5, i % 2 ? mix(c, "#6ad8ff", 0.35) : c, true); b.limb(X(r + 1), Y(r + 1), X(r + 12), Y(r + 12), 0.4, 0.3, "!#ffffff"); b.ball(X(r), Y(r), 1.7, 1.7, GOLD, true); b.limb(X(r - 1), Y(r - 1), X(r - 4), Y(r - 4), 0.7, 0.7, "#3a2a50", true); }
  },
  portal(b, c, { ox, oy, sway: s }) {
    // um rasgo redondo que gira atrás do herói, com faíscas sendo puxadas
    const cx = ox - 4, cy = oy - 5; b.ball(cx, cy, 18, 19, c, true); b.ball(cx, cy, 16, 17, `!${mix(c, "#6af0ff", 0.45)}`); b.ball(cx, cy, 14, 15, `!${deep(c)}`); b.ball(cx, cy, 11, 12, "!#1a1030");
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 22; i++) { const a = arm * 2.09 + i * 0.17 + s * 0.35, r = 14 - i * 0.55; b.box(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.05, i < 9 ? 2 : 1, i < 9 ? 2 : 1, i < 5 ? "#c8f8ff" : i < 13 ? light(c) : c); }
    for (const [u, v, k] of [[-22, -9, 1], [-19, 12, -1], [6, -25, 1], [-9, -27, -1]]) { b.box(cx + u + s * k, cy + v, 2, 2, light(c)); b.box(cx + u * 0.9 + s * k, cy + v * 0.9, 1, 1, "#ffffff"); }
  },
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
/** Com um cosmético nas costas, o que o herói já traz ali sai. */
export const loaded = (wear?: Dress) => !!wear?.back;
/** Camisa do equipamento: com ela no corpo, a capa e o manto do herói saem. */
export const shirted = (wear?: Dress) => !!wear?.kit?.chest;
// ---------- equipamento da mochila ----------

/** Peça de tronco. `w` e `hw` são as meias larguras do ombro e do quadril. O casaco fica aberto na frente, para a roupa do herói continuar à vista. */
export function onChest(b: Brush, wear: Dress, { x, sh, hip, w, hw, sway }: { x: number; sh: number; hip: number; w: number; hw: number; sway: number }) {
  const it = wear.kit?.chest;
  if (!it) return;
  const { c, drop, shut: whole, trim, art } = COATS[it.set][it.rank], tail = hip + 1 + (hip * 0.45 - hip - 1) * drop, l = -w + x, r = w + x, open = x + w * 0.05, shut = x + w * 0.6;
  if (whole) poly(b, [[l, sh + 1], [x - w * 0.4, sh], [x + w * 0.5, sh], [r, sh + 1], [hw + 1 + x, hip], [hw + 1 + drop * 2 + x - sway, tail], [-hw - 1 - drop * 2 + x - sway, tail], [-hw - 1 + x, hip]], c);
  else {
    poly(b, [[l, sh + 1], [open, sh], [open - 1, hip], [x - 2, tail], [-hw - 3 + x - sway, tail], [-hw - 1 + x, hip]], c);
    poly(b, [[shut, sh], [r, sh + 1], [hw + 1 + x, hip], [hw + 3 + x - sway, tail], [hw + x - 1, tail], [shut, hip]], deep(c));
  }
  art?.(b, { l, r, x, sh, hip, tail, open, shut, hw, sway }, it.rim);
  if (trim && drop > 1) b.box(-hw - 2 + x - sway, tail - 2, hw, 1, trim);
}
/** Ombreira, por cima do braço da frente: sem ela o braço cobriria quase tudo. Colete não tem. */
export function onShoulder(b: Brush, wear: Dress, x: number, y: number, r: number) {
  const it = wear.kit?.chest, coat = it && COATS[it.set][it.rank];
  if (!it || !coat?.arm) return;
  b.ball(x, y, r + 0.7, r + 0.5, coat.arm, true); b.box(x - r, y + r, r * 2, 1, coat.trim ?? it.rim);
}
/** Calçado, da canela até o pé. (kx, ky) é o joelho e (fx, fy) o pé. */
export function onFoot(b: Brush, wear: Dress | undefined, kx: number, ky: number, fx: number, fy: number, r: number, w: number, near: boolean) {
  const it = wear?.kit?.boots;
  if (!it) return;
  const { c: own, high, sole, knee, art } = BOOTS[it.set][it.rank], far = (c: string) => (near ? c : mix(c, "#0d0916", 0.38)), c = far(own), mx = kx + (fx - kx) * high, my = ky + (fy - 2 - ky) * high;
  if (high < 0.8) b.limb(mx, my, fx, fy - 1, r + 0.3, r, c);
  b.box(fx - 2, fy - 2, w, 3, c); b.box(fx - 2, fy, w, 1, far(sole ?? deep(own)));
  if (high < 0.8) b.box(mx - r - 0.5, my - 1, r * 2 + 2, 2, far(it.rim)); else b.box(fx - 1, fy - 2, 2, 1, far(it.rim));
  if (knee) b.ball(mx, my - 1, r + 0.6, r + 0.4, far(knee), true);
  art?.(b, { mx, my, fx, fy, w, r, far }, it.rim);
}
/** Algo do armário ou da mochila cobre a cabeça: o chapéu do herói sai. */
export const covered = (wear?: Dress) => !!(wear?.hat || wear?.kit?.head);

/** Onde ficam a testa e os olhos num rosto desenhado ponto a ponto. */
function features(rows: string[], full = rows) {
  const top = Math.max(0, rows.findIndex((r) => r.replaceAll(".", "").length >= 4)), eyes = full.findIndex((r, i) => i > 2 && /k.*w|w.*k|k.*k/.test(r));
  const mid = rows[Math.min(rows.length - 1, top + 3)], left = mid.search(/[^.]/), right = mid.length - 1 - [...mid].reverse().findIndex((c) => c !== ".");
  return { top, eye: eyes < 0 ? Math.min(rows.length - 3, top + 4) : eyes, left, right };
}
/** A cabeça: lados, meio, topo do crânio, linha dos olhos e queixo. `f` é onde começa a frente do rosto. */
export type Head = { l: number; r: number; w: number; cx: number; t: number; e: number; n: number; f: number; s: number };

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
  muzzle(b, c, { l, r, e, n, f }) { poly(b, [[f - 2, e + 1], [r, e], [r + 7, e + 3], [r + 6, e + 6], [f, n + 1]], c); b.box(r + 6, e + 2, 3, 2, INK); b.limb(f + 1, e + 5, r + 5, e + 6, 0.4, 0.4, `!${INK}`); b.box(r + 1, e + 6, 1, 2, "#ffffff"); b.box(r + 4, e + 6, 1, 2, "#ffffff"); b.box(f, e + 2, r - f + 2, 1, light(c)); b.limb(l, e, f - 1, e + 3, 0.6, 0.6, "!#5a3a24"); },
  opera(b, c, { l, r, e, n, f }) { poly(b, [[l + 2, e - 4], [r, e - 4], [r + 1, e + 2], [f + 1, e + 4], [f - 1, n - 1], [l + 3, n - 1]], c); b.box(f, e, 2, 2, INK); b.box(r - 2, e, 2, 2, INK); b.box(f - 1, e - 2, 4, 1, GOLD); b.box(r - 2, e - 2, 3, 1, GOLD); b.box(l + 3, e + 3, 1, 3, GOLD); b.box(f - 2, e + 3, 1, 1, RED); },
  dial(b, c, { l, r, e, f, s }) { b.box(l, e, r - l, 1, "#6a4028"); const x = f + 1.5, a = s * 0.6 - 0.9; b.ball(x, e + 0.5, 4.6, 4.6, c, true); b.ball(x, e + 0.5, 3.2, 3.2, "!#f8f0d8"); b.limb(x, e + 0.5, x + Math.cos(a) * 2.6, e + 0.5 + Math.sin(a) * 2.6, 0.4, 0.4, `!${INK}`); b.limb(x, e + 0.5, x, e - 1.4, 0.4, 0.4, `!${RED}`); for (const [u, v] of [[-6, 0], [4, -4], [-4, -4], [-4, 5], [4, 5]]) b.box(x + u, e + v, 2, 2, c); },
  mothEyes(b, c, { l, r, e, f, s }) { b.box(l + 1, e - 2, r - l, 6, "#2a2230"); for (const x of [f - 1, r - 1]) { b.ball(x, e + 0.5, 3.4, 3.4, `!${mix(c, "#2a0a14", 0.5)}`); b.ball(x, e + 0.5, 2.5, 2.5, `!${c}`); b.box(x - 1, e - 1, 1, 1, "#ffffff"); b.box(x + 1, e + 1, 1, 1, "#ffb0a0"); } for (const [x, d] of [[f, -1], [r - 1, 1]]) { b.limb(x, e - 4, x + d * 3, e - 11 + s * 0.4, 0.5, 0.4, "#8a7a98", true); b.box(x + d * 3 - 1, e - 12 + s * 0.4, 3, 2, "#c8b8d8"); } },
  abyss(b, c, { l, r, e, n, f, s }) { poly(b, [[l + 1, e - 5], [r, e - 5], [r + 1, e + 3], [r - 1, n + 1], [l + 3, n + 1]], "#120a26"); for (const [u, v, k] of [[1, -3, 1], [3, 4, -1], [6, -4, -1], [5, 5, 1], [2, 1, 1]]) b.box(l + u, e + v, 1, 1, s * k > 0 ? "#ffffff" : light(c)); for (const x of [f, r - 2]) { b.box(x - 1, e - 1, 4, 3, mix(c, "#120a26", 0.5)); b.box(x, e, 2, 1, "#ffffff"); } b.limb(l + 1, e - 5, l - 3, e - 9 + s, 1.2, 0.5, c); b.limb(l + 2, n, l - 3, n + 2 - s, 1.2, 0.5, c); b.limb(r, n - 1, r + 3, n + 3 + s, 1, 0.4, c); b.box(l + 1, e - 5, r - l, 1, c); },
  thirdEye(b, c, { l, r, e, f, s }) { const x = (f + r) / 2, y = e - 4; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + s * 0.12, d = 6.5 + (i % 2) * 2; b.box(x + Math.cos(a) * d, y + Math.sin(a) * d, i % 2 ? 1 : 2, i % 2 ? 1 : 2, i % 2 ? "#ffffff" : c); } b.ball(x, y, 4.4, 3, INK); b.ball(x, y, 3.6, 2.2, "!#fff8e8"); b.ball(x, y, 1.9, 1.9, `!${c}`); b.box(x - 0.5, y - 1, 1, 2, INK); b.box(l + 1, e, r - l - 1, 1, INK); b.box(f, e + 2, 1, 3, c); b.box(r - 1, e + 2, 1, 2, c); },
  laser(b, c, { r, e, f, s }) { const L = 9 + s * 2; for (const [x, y] of [[r - 1, e]]) { b.box(x, y - 1, L + 4, 4, mix(c, "#3a0a1a", 0.35)); b.box(x, y, L + 6, 2, c); b.box(x, y, L + 2, 1, "#ffffff"); } b.box(f - 1, e - 1, r - f + 1, 4, mix(c, "#3a0a1a", 0.35)); b.box(f, e, r - f, 2, c); b.box(f + 1, e, r - f - 1, 1, "#ffffff"); },
};

const brim = (b: Brush, x0: number, x1: number, y: number, c: string) => { b.box(x0 - 1, y - 1, x1 - x0 + 2, 4, INK); b.box(x0, y, x1 - x0, 2, c); b.box(x0, y, x1 - x0, 1, light(c)); };
export const dome = (b: Brush, c: string, { l, r, t, cx }: Head, up = 3) => { b.poly([[l - 1, t + 3], [l, t - up + 2], [cx - 2, t - up - 1], [cx + 2, t - up - 1], [r, t - up + 2], [r + 1, t + 3]], INK, true); b.poly([[l, t + 3], [l + 1, t - up + 3], [cx - 2, t - up], [cx + 2, t - up], [r - 1, t - up + 3], [r, t + 3]], c); };

export const HATS: Record<Hat, (b: Brush, c: string, h: Head) => void> = {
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
  pumpkin(b, c, { l, r, cx, t, e }) { const w = (r - l) / 2 + 2, y = t - 3; b.ball(cx - w * 0.45, y, w * 0.6, 6.4, deep(c), true); b.ball(cx + w * 0.45, y, w * 0.6, 6.4, c, true); b.ball(cx, y, w * 0.62, 6.8, c, true); b.box(cx - 1, y - 11, 3, 5, "#4a7a2a"); b.limb(cx + 1, y - 9, cx + 5, y - 8, 0.8, 0.5, "#6aa83a", true); for (const x of [cx - 4, cx + 2]) { b.box(x, y - 2, 3, 2, "#ffe84a"); b.box(x + 1, y - 3, 1, 1, "#ffe84a"); } b.box(cx - 4, y + 2, 9, 2, "#ffe84a"); b.box(cx - 2, y + 2, 1, 1, INK); b.box(cx + 2, y + 3, 1, 1, INK); b.box(l, Math.min(e - 2, t + 3), r - l, 1, deep(c)); },
  gramophone(b, c, { l, r, cx, t, s }) { plate(b, l, t - 3, r - l, 5, "#6a4028"); b.box(l + 1, t - 4, r - l - 2, 1, INK); b.limb(cx - 2, t - 5, cx - 4, t - 10, 0.8, 0.8, c, true); poly(b, [[cx - 5, t - 10], [cx + 3, t - 19], [cx + 9, t - 13], [cx - 2, t - 8]], c); b.ball(cx + 6, t - 16, 3.6, 4.2, `!${deep(c)}`); b.ball(cx + 6, t - 16, 1.8, 2.2, `!${INK}`); b.box(cx - 1, t - 15, 5, 1, light(c)); for (const [u, v, k] of [[12, -20, 1], [15, -15, -1]]) { b.box(cx + u, t + v + s * k, 2, 2, CREAM); b.box(cx + u + 1, t + v - 3 + s * k, 1, 3, CREAM); } b.box(l + 2, t - 1, 2, 2, GOLD); },
  medusa(b, c, { l, r, cx, t, s }) { for (const [x0, x1, y1, k, far] of [[l + 2, l - 5, -3, 1, 1], [r - 2, r + 5, -4, -1, 1], [l + 2, l - 3, -10, -1, 0], [cx - 1, cx - 3, -14, 1, 0], [cx + 1, cx + 4, -13, -1, 0], [r - 2, r + 3, -9, 1, 0]]) { const col = far ? deep(c) : c, mx = (x0 + x1) / 2 + s * k * 1.2, my = t + y1 * 0.45, ex = x1 - s * k * 0.6, ey = t + y1; b.limb(x0, t + 2, mx, my, 1.7, 1.5, col, true); b.limb(mx, my, ex, ey, 1.5, 1.2, col, true); b.ball(ex, ey, 2, 1.7, col, true); b.box(ex + (x1 > cx ? 1 : -1), ey - 1, 1, 1, "#ffe84a"); b.box(ex + (x1 > cx ? 2 : -3), ey + 1, 2, 1, RED); } b.limb(l, t + 2, r - 1, t + 2, 1.2, 1.2, c, true); },
  cloud(b, c, { cx, t, s }) { const y = t - 9 + s * 0.5; for (const [u, v, k] of [[-7, 1, 4], [7, 1, 4], [-2, -2, 5.4], [4, -1, 4.4]]) b.ball(cx + u, y + v, k, k * 0.85, c, true); for (const [u, v, k] of [[-7, 1, 3.4], [7, 1, 3.4], [-2, -2, 4.8], [4, -1, 3.8]]) b.ball(cx + u, y + v, k, k * 0.8, `!${c}`); b.box(cx - 5, y - 5, 5, 1, light(c)); b.box(cx - 9, y - 1, 3, 1, light(c)); b.box(cx - 9, y + 3, 18, 1, deep(c)); if (s > -0.4) for (const [u, v] of [[0, 4], [-1, 6], [1, 7], [0, 9]]) b.box(cx + u, y + v, 2, 2, "#ffe84a"); for (const [u, k] of [[-7, 1], [6, -1]]) b.box(cx + u, y + 6 + (s * k > 0 ? 2 : 0), 1, 3, "#8ad8ff"); },
  pigeon(b, c, { cx, t, s }) { b.limb(cx - 4, t - 4, cx - 9, t - 3, 1.6, 0.8, deep(c), true); b.ball(cx - 1, t - 3, 5, 3.8, c, true); b.ball(cx + 3, t - 8 + s * 0.4, 2.6, 2.6, c, true); b.box(cx + 2, t - 6, 3, 2, "#4ac8a0"); b.box(cx + 1, t - 5, 3, 1, "#a86ae0"); b.box(cx + 4, t - 9 + s * 0.4, 1, 1, "#ff8a2a"); b.box(cx + 6, t - 8 + s * 0.4, 2, 1, "#f0c04a"); b.box(cx - 4, t - 3, 5, 2, deep(c)); b.box(cx - 1, t + 1, 1, 1, "#ff8a6a"); b.box(cx + 1, t + 1, 1, 1, "#ff8a6a"); },
  crown(b, c, { l, r, cx, t }) { const x0 = Math.round(l) - 1, w = Math.round(r) - x0 + 1, at = [0, Math.round(w / 2) - 1, w - 2]; b.box(x0 - 1, t - 2, w + 2, 5, INK); for (const u of at) b.box(x0 + u - 1, t - 7, 4, 6, INK); for (const [i, u] of at.entries()) { b.box(x0 + u, t - 5, 2, 5, c); b.box(x0 + u, t - 6, 2, 2, i === 1 ? "#4ad8ff" : "#e0283a"); } b.box(x0, t - 1, w, 3, c); b.box(x0, t - 1, w, 1, light(c)); b.box(cx - 1, t, 2, 1, "#e0283a"); },
  halo(b, c, { cx, t }) { for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; b.box(cx + Math.cos(a) * 7 - 1, t - 6 + Math.sin(a) * 2, 2, 1, Math.sin(a) > 0 ? light(c) : c); } },
  flames(b, c, { l, r, cx, t, s }) {
    // a cabeça em chamas da cor do Patrono: três camadas que dançam
    for (const [k, col] of [[1, deep(c)], [0.8, c], [0.5, mix(c, "#ffffff", 0.7)]] as const) for (const [u, h, d] of [[-1.25, 10, 1], [-0.65, 16, -1], [0.05, 19, 1], [0.7, 14, -1], [1.25, 11, 1]]) { const x = cx + u * ((r - l) / 2) * (0.55 + k * 0.45), w = 3.1 * k, H = h * k + s * d * 1.6; b.poly([[x - w, t + 3], [x - w * 0.8, t - H * 0.45], [x + s * d, t - H], [x + w * 0.8, t - H * 0.4], [x + w, t + 3]], col, true); }
    for (const [u, v, k] of [[-8, -14, 1], [7, -17, -1], [2, -24, 1]]) b.box(cx + u, t + v + s * k * 2, 1, 2, light(c));
  },
  midnight(b, c, { cx, t, s }) {
    // o mostrador inteiro atrás da cabeça, parado perto da meia-noite, com os ponteiros tremendo
    const y = t - 9, R = 11; b.ball(cx, y, R + 1.5, R + 1.5, c, true); b.ball(cx, y, R - 0.5, R - 0.5, "!#1c1a3a"); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; b.box(cx + Math.cos(a) * (R - 2.6) - 0.5, y + Math.sin(a) * (R - 2.6) - 0.5, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 3 ? c : "#ffffff"); }
    const a = -Math.PI / 2 - 0.14 + s * 0.07; b.limb(cx, y, cx + Math.cos(a) * 8, y + Math.sin(a) * 8, 0.6, 0.4, "!#ffffff"); b.limb(cx, y, cx + Math.cos(a - 0.5) * 5, y + Math.sin(a - 0.5) * 5, 0.8, 0.5, `!${light(c)}`); b.ball(cx, y, 1.4, 1.4, `!${RED}`);
    poly(b, [[cx - 4, y - R - 1], [cx, y - R - 6], [cx + 4, y - R - 1]], c); b.box(cx - 0.5, y - R - 4, 1, 1, "#ffffff");
  },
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
  else if (wear.kit?.head) HEADS[wear.kit.head.set][wear.kit.head.rank](b, wear.kit.head.rim, h);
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

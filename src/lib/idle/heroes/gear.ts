import { mix, type Brush, type Pt } from "../brush";
import { GEAR, type Wardrobe } from "../wardrobe";

/** As peças do armário, que servem em qualquer herói: chapéu, rosto e costas. */

type Body = { x: number; sh: number; hip: number; w: number; sway: number; flare: number };
const INK = "#140d18", light = (c: string) => mix(c, "#ffffff", 0.35), deep = (c: string) => mix(c, "#170d2b", 0.4);

/** O que fica atrás do corpo. */
export function onBack(b: Brush, wear: Wardrobe, { x, sh, hip, w, sway: s, flare: f }: Body) {
  if (!wear.back) return;
  const c = wear.backColor ?? GEAR[wear.back];
  if (wear.back === "cape") {
    const end = hip * 0.22, l = -w - 7 + s * 1.5 - f * 1.4;
    b.poly([[-w * 0.7 + x - 1, sh - 1], [w * 0.8 + x, sh - 1], [w * 0.5 + x + s, end], [l - 1, end + 1]], INK, true);
    b.poly([[-w * 0.7 + x, sh], [w * 0.7 + x, sh], [w * 0.4 + x + s, end - 1], [l, end]], c);
    for (const k of [0.35, 0.62]) b.limb(-w * 0.4 + x, sh + 4, l + (w * 1.6 + 6) * k, end - 2, 0.5, 0.6, `!${deep(c)}`);
  } else if (wear.back === "wings") {
    // penas em leque: as de cima compridas, as de baixo curtas; a asa de trás espia por cima
    const ox = -w * 0.45 + x, oy = sh + 4;
    for (const [dx, dy, far] of [[5, -3, true], [0, 0, false]] as const) for (let i = 4; i >= 0; i--) {
      const a = 1.05 - i * 0.42 + s * 0.06 + (far ? 0.12 : 0), L = [17, 17, 14, 11, 8][i], ex = ox + dx - Math.cos(a) * L, ey = oy + dy - Math.sin(a) * L;
      b.limb(ox + dx, oy + dy, ex, ey, 2, 1.1, far ? deep(c) : i % 2 ? mix(c, "#170d2b", 0.12) : c, true);
    }
  } else {
    // a ponta do cachecol voa atrás; a volta no pescoço vem com a cabeça
    const pts: Pt[] = [[-3 + x, sh], [-w - 1 + x - f * 0.5, sh + 3], [-w - 4 + x - f + s * 0.6, sh + 8], [-w - 5 + x - f * 1.4 + s * 1.4, sh + 14]];
    for (let i = 0; i < 3; i++) b.limb(...pts[i], ...pts[i + 1], 1.7, 1.7, c, true);
    b.box(pts[3][0] - 1, pts[3][1] - 1, 4, 1, light(c)); b.box(pts[3][0] - 1, pts[3][1] + 2, 1, 2, c); b.box(pts[3][0] + 1, pts[3][1] + 2, 1, 2, c);
  }
}

/** Onde ficam a testa e os olhos num rosto desenhado ponto a ponto. */
function features(rows: string[]) {
  const top = Math.max(0, rows.findIndex((r) => r.replaceAll(".", "").length >= 4)), eyes = rows.findIndex((r, i) => i > 2 && /k.*w|w.*k|k.*k/.test(r));
  const mid = rows[Math.min(rows.length - 1, top + 3)], left = mid.search(/[^.]/), right = mid.length - 1 - [...mid].reverse().findIndex((c) => c !== ".");
  return { top, eye: eyes < 0 ? Math.min(rows.length - 3, top + 4) : eyes, left, right };
}
/** O que vai na cabeça, por cima do chapéu e do cabelo do herói. (x, y) é o canto do desenho do rosto. */
export function onHead(b: Brush, wear: Wardrobe, x: number, y: number, rows: string[], s: number) {
  if (!wear.hat && !wear.face && wear.back !== "scarf") return;
  const f = features(rows), l = x + f.left, r = x + f.right + 1, w = r - l, cx = (l + r) / 2, t = y + f.top, e = y + f.eye;
  if (wear.back === "scarf") { const c = wear.backColor ?? GEAR.scarf, n = y + rows.length + 1; b.limb(l + 1, n - 1, r - 2, n, 1.3, 1.3, c, true); b.box(cx + 1, n + 1, 3, 4, c); b.box(cx + 1, n + 4, 3, 1, light(c)); }
  if (wear.face) {
    const c = wear.faceColor ?? GEAR[wear.face], fx = cx - 1, fw = r - fx;
    if (wear.face === "shades") { b.box(l + 1, e, w - 1, 1, deep(c)); b.box(fx, e, fw, 2, c); b.box(fx, e + 2, Math.max(2, fw / 2 - 1), 1, c); b.box(r - 2, e + 2, 2, 1, c); b.box(fx + 1, e, 1, 1, "#ffffff"); b.box(r - 2, e, 1, 1, "#ffffff"); }
    else if (wear.face === "visor") { b.box(l, e - 1, w, 4, INK); b.box(l + 2, e, w - 2, 2, c); b.box(l + 3, e, w - 5, 1, light(c)); }
    else { b.box(l + 1, e + 2, w - 1, rows.length - f.eye - 2, c); b.box(l + 1, e + 2, w - 1, 1, light(c)); b.box(l, e + 2, 2, 2, deep(c)); b.limb(l, e + 3, l - 3 - s * 0.5, e + 5 + s, 1, 0.7, c); }
  }
  if (!wear.hat) return;
  const c = wear.hatColor ?? GEAR[wear.hat];
  if (wear.hat === "cap") { b.poly([[l - 1, t + 3], [l, t - 1], [cx, t - 3], [r - 1, t - 1], [r, t + 3]], INK, true); b.poly([[l, t + 3], [l + 1, t], [cx, t - 2], [r - 1, t], [r, t + 3]], c); b.box(cx, t + 2, r - cx + 4, 2, INK); b.box(cx, t + 1, r - cx + 4, 2, deep(c)); b.box(cx, t + 1, r - cx + 3, 1, light(c)); }
  else if (wear.hat === "tophat") { b.box(l, t - 8, w, 11, INK); b.poly([[l + 1, t - 7], [r - 1, t - 7], [r - 1, t + 2], [l + 1, t + 2]], c); b.box(l + 1, t - 1, w - 2, 2, light(c)); b.box(l - 3, t + 1, w + 6, 3, INK); b.box(l - 2, t + 1, w + 4, 2, c); b.box(l - 2, t + 1, w + 4, 1, light(c)); }
  else if (wear.hat === "witch") { b.poly([[l, t + 2], [cx - 5 - s, t - 13], [r, t + 2]], INK, true); b.poly([[l + 1, t + 2], [cx - 3 - s, t - 11], [r - 1, t + 2]], c); b.limb(cx - 3 - s, t - 10, cx - 7 - s, t - 9, 1.2, 0.6, c); b.box(l + 1, t, w - 2, 2, light(c)); b.box(l - 4, t + 1, w + 8, 3, INK); b.box(l - 3, t + 1, w + 6, 2, c); b.box(l - 3, t + 1, w + 6, 1, light(c)); }
  else if (wear.hat === "crown") { b.box(l, t - 3, w, 6, INK); b.box(l + 1, t, w - 2, 2, c); for (let i = 0; i < 3; i++) { const px = l + 1 + Math.round((i * (w - 4)) / 2); b.box(px - 1, t - 5, 4, 6, INK); b.box(px, t - 3, 2, 4, c); b.box(px, t - 4, 2, 1, light(c)); } b.box(l + 1, t, w - 2, 1, light(c)); b.box(cx - 1, t + 1, 2, 1, "#e0283a"); }
  else if (wear.hat === "horns") for (const [ox, d] of [[l + 1, -1], [r - 2, 1]]) { b.limb(ox, t + 1, ox + d * 4, t - 2, 1.8, 1.5, c, true); b.limb(ox + d * 4, t - 2, ox + d * 4, t - 7, 1.5, 0.6, c, true); b.box(ox + d * 4, t - 8, 1, 2, light(c)); }
  else if (wear.hat === "halo") { for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; b.box(cx + Math.cos(a) * 7 - 1, t - 6 + Math.sin(a) * 2, 2, 1, Math.sin(a) > 0 ? light(c) : c); } }
  else { b.box(l + 1, t - 3, w - 2, 1, INK); b.box(l + 1, t - 2, w - 2, 2, c); b.box(l + 2, t - 2, w - 5, 1, light(c)); b.box(l, t - 1, 2, e - t, c); b.box(l - 1, t - 1, 1, e - t, INK); b.box(l - 1, e - 2, 5, 6, INK); b.box(l, e - 1, 3, 4, c); b.box(l, e - 1, 1, 3, light(c)); }
}

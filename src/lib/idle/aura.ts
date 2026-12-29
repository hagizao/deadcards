import { FRAME_PRESETS } from "../rarity";
import type { Frame } from "../types";

/** As auras, desenhadas em pixels em volta do boneco. Cada borda de carta especial tem a sua, na cor da borda. */

/** `style` é a borda da carta. */
export type Aura = { style: string; c1: string; c2: string };
/** Só carta especial tem aura, e ela vem da borda: quem troca a borda no Editor já troca a aura. */
export function auraOf({ special, frame }: { special?: boolean; frame?: Frame }): Aura | undefined {
  if (!special) return undefined;
  const style = frame && Object.hasOwn(FRAME_PRESETS, frame.style) ? frame.style : "deco", own = FRAME_PRESETS[style], hex = /^#[0-9a-f]{6}$/i;
  return { style, c1: hex.test(frame?.c1 ?? "") ? frame!.c1! : own.c1, c2: hex.test(frame?.c2 ?? "") ? frame!.c2! : own.c2 };
}

type G = CanvasRenderingContext2D;
type Glow = (g: G, x: number, y: number, r: number, color: string, a: number) => void;
const vis = (hex: string) => { const n = parseInt(hex.slice(1), 16), v = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; return v < 0.16 ? "#6a5a72" : hex; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

/** (x, y) são os pés. `front` é a metade que passa na frente do corpo. `power` é a força, de 0 a 1. */
export function drawAura(g: G, glow: Glow, { style, c1, c2 }: Aura, x: number, y: number, tall: number, wide: number, t: number, front: boolean, power = 1) {
  const A = vis(c1), B = vis(c2), R = wide + 9, X = Math.round(x), Y = Math.round(y);
  const px = (u: number, v: number, w: number, h: number, c: string, a = 1) => { g.globalAlpha = Math.max(0, Math.min(1, a * power)); g.fillStyle = c; g.fillRect(Math.round(X + u), Math.round(Y + v), w, h); g.globalAlpha = 1; };
  const line = (u0: number, v0: number, u1: number, v1: number, c: string, a = 1, w = 1) => { const n = Math.ceil(Math.max(Math.abs(u1 - u0), Math.abs(v1 - v0), 1)); for (let q = 0; q <= n; q++) px(u0 + ((u1 - u0) * q) / n, v0 + ((v1 - v0) * q) / n, w, w, c, a); };
  const side = (i: number) => (i % 2 ? 1 : -1);
  if (!front) glow(g, X, Y - tall * 0.45, R + tall * 0.5, A, 0.3 * power);
  switch (style) {
    case "chamas":
      for (let i = 0; i < (front ? 7 : 15); i++) { const n = front ? 6 : 14, u = -R + (i / n) * R * 2, e = 1 - Math.abs(u) / (R + 5), h = (front ? 5 : tall * 0.85) * e * (0.6 + 0.4 * Math.sin(t * 9 + i * 2.1)) + 2; px(u - 1, -h, 3, h, A, 0.7); px(u, -h * 0.6, 2, h * 0.6, B, 0.85); }
      if (!front) for (let i = 0; i < 8; i++) { const k = (t * 0.7 + rnd(i)) % 1; px((rnd(i + 9) - 0.5) * R * 2, -10 - k * tall, 2, 2, B, 1 - k); }
      break;
    case "tempestade":
      if (front) return;
      // cada raio risca num lugar, com um galho, e logo some
      for (let j = 0; j < 4; j++) {
        const f = Math.floor(t * 7 + j * 0.45) + j * 11;
        if (rnd(f * 1.7) < 0.3) continue;
        const s = side(j), long = tall * (0.45 + rnd(f) * 0.5); let u = s * (R - 5 + rnd(f + 1) * 9), v = -tall - 4 + rnd(f + 2) * tall * 0.4;
        for (let i = 0; i < 5; i++) { const n = u + (rnd(f + i * 3) - 0.5) * 11, h = Math.ceil(long / 5); for (let q = 0; q < h; q++) { px(u + ((n - u) * q) / h - 1, v + q, 3, 1, A, 0.45); px(u + ((n - u) * q) / h, v + q, 1, 1, B, 1); } if (i === 2) for (let q = 0; q < 5; q++) px(n + s * q, v + h + q, 1, 1, A, 0.9); u = n; v += h; }
      }
      break;
    case "orbita":
      for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; if (Math.sin(a) > 0 === front) px(Math.cos(a) * (R + 4), -tall * 0.45 + Math.sin(a) * 6 + Math.cos(a) * 4, 2, 1, A, 0.45); }
      for (let i = 0; i < 3; i++) for (let q = 0; q < 4; q++) { const a = t * 2 + i * 2.094 - q * 0.13; if (Math.sin(a) > 0 === front) px(Math.cos(a) * (R + 4) - 1, -tall * 0.45 + Math.sin(a) * 6 + Math.cos(a) * 4 - 1, q ? 2 : 3, q ? 2 : 3, q ? A : i ? B : "#ffffff", 1 - q * 0.24); }
      break;
    case "circuito":
      if (front) return;
      for (let i = 0; i < 6; i++) { const s = side(i), v = -5 - i * (tall / 7), L = 7 + (i % 3) * 4, u = s * (wide + 1), k = (t * 0.9 + i * 0.3) % 1; px(s > 0 ? u : u - L, v, L, 1, A, 0.8); px(u + s * L, v - 5, 1, 6, A, 0.8); px(u + s * L - 1, v - 7, 3, 3, B); px(u + s * L * k, v - 1, 2, 3, "#ffffff", 0.9); }
      break;
    case "almas":
      for (let i = 0; i < 6; i++) { if (i % 3 === 0 !== front) continue; const k = (t * 0.28 + i / 6) % 1, u = side(i) * (R - 3) + Math.sin(k * 9 + i) * 4, v = -2 - k * (tall + 6), a = Math.min(1, k * 6, (1 - k) * 2.4); for (let q = 0; q < 7; q++) px(u + Math.sin(q * 0.8 + t * 5) * 1.5, v + q + 3, Math.max(1, 3 - Math.floor(q * 0.4)), 1, A, a * (1 - q / 7)); px(u - 1, v, 5, 4, B, a); px(u, v + 1, 1, 1, "#2a2234", a); px(u + 2, v + 1, 1, 1, "#2a2234", a); }
      break;
    case "ritual":
      if (front) return;
      glow(g, X, Y - 2, R + 10, A, 0.45 * power);
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; px(Math.cos(a) * (R + 8), Math.sin(a) * 6, 2, 1, A, 0.9); }
      for (let i = 0; i < 5; i++) { const a = t * 0.6 + (i * Math.PI * 2) / 5, b = a + (Math.PI * 4) / 5; line(Math.cos(a) * (R + 5), Math.sin(a) * 4.6, Math.cos(b) * (R + 5), Math.sin(b) * 4.6, B, 0.7); }
      for (let i = 0; i < 6; i++) { const k = (t * 0.35 + i / 6) % 1; px(side(i) * (R - 1 + (i % 3) * 2), -3 - k * tall * 0.8, 1, 4, B, Math.sin(k * Math.PI)); }
      break;
    case "gelo":
      // cristais que nascem do chão e neve caindo
      for (let i = 0; i < 6; i++) { if (i % 3 === 2 !== front) continue; const s = side(i), u = s * (R - 4 + (i % 3) * 5), h = (front ? 6 : 10 + rnd(i) * 9) + Math.sin(t * 1.4 + i) * 1.2; for (let q = 0; q < h; q++) { const w = Math.max(1, Math.round((1 - q / h) * 4)); px(u + s * q * 0.35 - w / 2, -q, w, 1, A, 0.8); px(u + s * q * 0.35 - w / 2, -q, 1, 1, B, 0.95); } }
      for (let i = 0; i < 12; i++) { if (i % 3 === 0 !== front) continue; const k = (t * (0.2 + rnd(i) * 0.15) + rnd(i + 4)) % 1, u = (rnd(i + 11) - 0.5) * R * 2.4 + Math.sin(t * 1.6 + i) * 4, v = -tall - 6 + k * (tall + 6), a = Math.min(1, k * 5, (1 - k) * 5); if (i % 4) px(u, v, 1, 1, B, a); else { px(u - 1, v, 3, 1, B, a); px(u, v - 1, 1, 3, B, a); } }
      break;
    case "deco": {
      if (front) return;
      // leque de raios de sol, como no topo da borda, e uma linha que corre por eles
      const cy = -tall * 0.5, pulse = (t * 0.6) % 1;
      for (let i = 0; i < 13; i++) { const a = -Math.PI * (i / 12), long = i % 2 ? tall * 0.5 : tall * 0.66, u = Math.cos(a), v = Math.sin(a), r0 = wide * 0.8; line(u * r0, cy + v * r0, u * (r0 + long * 0.75), cy + v * (r0 + long * 0.75), A, i % 2 ? 0.45 : 0.85); const q = r0 + long * 0.75; px(u * q - 1, cy + v * q - 1, i % 2 ? 2 : 3, i % 2 ? 2 : 3, B, 0.95); const m = r0 + long * 0.75 * pulse; px(u * m, cy + v * m, 1, 1, "#ffffff", 1 - pulse); }
      for (const w of [R + 4, R - 2]) { px(-w, 0, w * 2, 1, w > R ? A : B, 0.8); px(-w, -2, 1, 2, A, 0.8); px(w - 1, -2, 1, 2, A, 0.8); }
      break;
    }
    case "letreiro": {
      // lâmpadas de teatro em arco, acendendo em sequência
      if (front) return;
      const n = 19, H = tall + 6, beat = Math.floor(t * 7);
      for (let i = 0; i < n; i++) { const a = Math.PI * (i / (n - 1)), u = -Math.cos(a) * (R + 3), v = -Math.sin(a) * H * 0.96 - 2, on = (i + beat) % 3 === 0; if (on) glow(g, X + u, Y + v, 6, B, 0.55 * power); px(u - 1, v - 1, 3, 3, on ? B : A, on ? 1 : 0.6); if (on) px(u, v, 1, 1, "#ffffff"); }
      break;
    }
    case "engrenagens":
      if (front) return;
      for (const [u, v, r, dir, c] of [[-R + 1, -tall * 0.34, 9, 1, A], [R, -tall * 0.72, 7, -1.3, A], [-R + 5, -tall * 0.9, 5, -1.8, B], [R + 1, -tall * 0.2, 5, 1.8, B]] as const) {
        for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; px(u + Math.cos(a) * r - 1, v + Math.sin(a) * r - 1, 2, 2, c, 0.85); }
        for (let i = 0; i < 8; i++) { const a = t * dir * 0.8 + (i / 8) * Math.PI * 2; px(u + Math.cos(a) * (r + 2) - 1, v + Math.sin(a) * (r + 2) - 1, 3, 3, c, 0.9); if (i % 2) line(u, v, u + Math.cos(a) * r, v + Math.sin(a) * r, c, 0.6); }
        px(u - 1, v - 1, 3, 3, "#1a1218");
      }
      break;
    case "fechadura": {
      if (front) return;
      // a luz que passa pelo buraco da fechadura, com chaves girando em volta
      const cy = -tall * 0.72, r = wide + 1, soft = 0.24 + Math.sin(t * 1.6) * 0.05;
      for (let q = -r; q <= r; q++) { const h = Math.round(Math.sqrt(r * r - q * q)); px(-h, cy + q, h * 2, 1, B, soft); px(-h - 1, cy + q, 2, 1, A, 0.8); px(h, cy + q, 2, 1, A, 0.8); }
      for (let q = Math.round(cy + r * 0.7); q <= 0; q++) { const h = Math.round(r * 0.7 + ((q - cy) / -cy) * r * 0.6); px(-h, q, h * 2, 1, B, soft); px(-h - 1, q, 1, 1, A, 0.8); px(h, q, 1, 1, A, 0.8); }
      for (let i = 0; i < 3; i++) { const a = t * 0.9 + i * 2.094, u = Math.cos(a) * (R + 6), v = -tall * 0.5 + Math.sin(a) * tall * 0.42; px(u - 1, v - 2, 3, 3, B); px(u, v - 1, 1, 1, "#1a1a26"); px(u, v + 1, 1, 5, B); px(u + 1, v + 3, 1, 1, B); px(u + 1, v + 5, 1, 1, B); }
      break;
    }
  }
}

let shine: HTMLCanvasElement | null = null;
/**
 * Brilho de quem veste peça lendária, no pedestal da tela do time: um reflexo branco que atravessa o herói de tempos em tempos e faíscas
 * subindo em volta, mais quanto mais peças. (x, y) é o meio dos pés e `at`, o canto do desenho do herói.
 */
export function drawLegends(g: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, at: { x: number; y: number }, x: number, y: number, tall: number, wide: number, pieces: number, t: number) {
  if (!pieces) return;
  shine ??= document.createElement("canvas");
  if (shine.width !== img.width || shine.height !== img.height) { shine.width = img.width; shine.height = img.height; }
  const s = shine.getContext("2d")!, sweep = (t % 4.8) / 1.2;
  if (sweep < 1) {
    s.globalCompositeOperation = "copy"; s.drawImage(img, 0, 0); s.globalCompositeOperation = "source-in"; s.fillStyle = "#ffffff";
    const from = x - at.x - wide - 14 + sweep * (wide * 2 + 28 + tall / 2);
    // uma faixa larga e uma fina, inclinadas, linha por linha para ficar no pixel
    s.beginPath(); for (let v = 0; v < img.height; v++) for (const [d, w] of [[0, 5], [7, 2]]) s.rect(Math.round(from + d - (v - (y - at.y - tall)) / 2), v, w, 1);
    s.fill(); s.globalCompositeOperation = "source-over";
    g.globalAlpha = 0.6; g.drawImage(shine, at.x, at.y);
  }
  for (let i = 0; i < Math.min(9, 2 + pieces); i++) {
    const life = t * 0.42 + i * 0.381, k = life % 1, turn = Math.floor(life) * 7 + i * 13, px = Math.round(x + (rnd(turn) - 0.5) * (wide * 2 + 10)), py = Math.round(y - 2 - rnd(turn + 3) * tall * 0.7 - k * 12), big = k > 0.3 && k < 0.6;
    g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = i % 3 ? "#ffffff" : "#ffd86b"; g.fillRect(px, py, 1, 1);
    if (big) { g.fillRect(px - 1, py, 3, 1); g.fillRect(px, py - 1, 1, 3); }
  }
  g.globalAlpha = 1;
}

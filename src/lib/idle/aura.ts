import type { Aura } from "./wardrobe";

/** As auras, desenhadas em pixels em volta do boneco. */

type G = CanvasRenderingContext2D;
type Glow = (g: G, x: number, y: number, r: number, color: string, a: number) => void;
const vis = (hex: string) => { const n = parseInt(hex.slice(1), 16), v = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; return v < 0.16 ? "#6a5a72" : hex; };
const rnd = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };

/** (x, y) são os pés. `front` é a metade que passa na frente do corpo. `power` é a força, de 0 a 1. */
export function drawAura(g: G, glow: Glow, { kind, c1, c2, soft }: Aura, x: number, y: number, tall: number, wide: number, t: number, front: boolean, power = 1) {
  // discreta: menos pontos e mais transparente; a escolhida à mão ou de carta especial aparece inteira
  const A = vis(c1), B = vis(c2), P = (soft ? 0.55 : 1) * power, few = soft ? 0.55 : 1, R = wide + 9, X = Math.round(x), Y = Math.round(y);
  const px = (u: number, v: number, w: number, h: number, c: string, a = 1) => { g.globalAlpha = Math.max(0, Math.min(1, a * P)); g.fillStyle = c; g.fillRect(Math.round(X + u), Math.round(Y + v), w, h); g.globalAlpha = 1; };
  const many = (n: number) => Math.max(2, Math.round(n * few)), side = (i: number) => (i % 2 ? 1 : -1);
  if (!front && kind !== "ritual") glow(g, X, Y - tall * 0.45, R + tall * (kind === "glow" ? 0.7 : 0.45), A, (kind === "glow" ? 0.55 + Math.sin(t * 2.4) * 0.1 : 0.26) * P);
  switch (kind) {
    case "glow":
      if (front) return;
      glow(g, X, Y - tall * 0.5, R * 0.9 + 6, B, 0.35 * P);
      for (let i = 0; i < many(6); i++) { const k = (t * 0.35 + rnd(i)) % 1; px((rnd(i + 5) - 0.5) * R * 2.2, -4 - k * tall, 1, 2, B, Math.sin(k * Math.PI)); }
      break;
    case "sparks":
      for (let i = 0; i < many(12); i++) { if (i % 3 === 0 !== front) continue; const k = (t * (0.5 + rnd(i) * 0.4) + rnd(i + 3)) % 1, s = k > 0.6 ? 1 : 2; px((rnd(i + 9) - 0.5) * R * 2.3 + Math.sin(t * 3 + i) * 2, -2 - k * (tall + 10), s, s, i % 2 ? A : B, Math.min(1, (1 - k) * 2)); }
      break;
    case "orbit":
      for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; if (Math.sin(a) > 0 === front) px(Math.cos(a) * (R + 4), -tall * 0.45 + Math.sin(a) * 6 + Math.cos(a) * 4, 2, 1, A, 0.45); }
      for (let i = 0; i < 3; i++) for (let q = 0; q < 4; q++) { const a = t * 2 + i * 2.094 - q * 0.13; if (Math.sin(a) > 0 === front) px(Math.cos(a) * (R + 4) - 1, -tall * 0.45 + Math.sin(a) * 6 + Math.cos(a) * 4 - 1, q ? 2 : 3, q ? 2 : 3, q ? A : i ? B : "#ffffff", 1 - q * 0.24); }
      break;
    case "storm":
      if (front) return;
      // cada raio risca num lugar, com um galho, e logo some
      for (let j = 0; j < many(4); j++) {
        const f = Math.floor(t * 7 + j * 0.45) + j * 11;
        if (rnd(f * 1.7) < 0.3) continue;
        const s = side(j), long = tall * (0.45 + rnd(f) * 0.5); let u = s * (R - 5 + rnd(f + 1) * 9), v = -tall - 4 + rnd(f + 2) * tall * 0.4;
        for (let i = 0; i < 5; i++) { const n = u + (rnd(f + i * 3) - 0.5) * 11, h = Math.ceil(long / 5); for (let q = 0; q < h; q++) { px(u + ((n - u) * q) / h - 1, v + q, 3, 1, A, 0.45); px(u + ((n - u) * q) / h, v + q, 1, 1, B, 1); } if (i === 2) for (let q = 0; q < 5; q++) px(n + s * q, v + h + q, 1, 1, A, 0.9); u = n; v += h; }
      }
      break;
    case "circuit":
      if (front) return;
      for (let i = 0; i < 6; i++) { const s = side(i), v = -5 - i * (tall / 7), L = 7 + (i % 3) * 4, u = s * (wide + 1), k = (t * 0.9 + i * 0.3) % 1; px(s > 0 ? u : u - L, v, L, 1, A, 0.8); px(u + s * L, v - 5, 1, 6, A, 0.8); px(u + s * L - 1, v - 7, 3, 3, B); px(u + s * L * k, v - 1, 2, 3, "#ffffff", 0.9); }
      break;
    case "smoke":
      // novelos redondos que nascem no chão, incham e somem; dois tons para não virar mancha
      for (let i = 0; i < many(16); i++) {
        if (i % 4 === 0 !== front) continue;
        const k = (t * (0.2 + rnd(i) * 0.12) + rnd(i + 2)) % 1, r = 2 + Math.sin(k * Math.PI) * (3.5 + rnd(i) * 2.5), u = (rnd(i + 7) - 0.5) * R * 2 * (1 + k * 0.4) + Math.sin(t * 0.9 + i) * 3, v = -1 - k ** 1.3 * tall * 0.95, a = Math.sin(k * Math.PI) * 0.34;
        for (let q = -Math.ceil(r); q <= r; q++) { const h = Math.round(Math.sqrt(Math.max(0, r * r - q * q))); if (h) px(u - h, v + q * 0.8, h * 2, 1, q < -r * 0.3 ? B : A, q < -r * 0.3 ? a * 0.8 : a); }
      }
      break;
    case "souls":
      for (let i = 0; i < many(6); i++) { if (i % 3 === 0 !== front) continue; const k = (t * 0.28 + i / 6) % 1, u = side(i) * (R - 3) + Math.sin(k * 9 + i) * 4, v = -2 - k * (tall + 6), a = Math.min(1, k * 6, (1 - k) * 2.4); for (let q = 0; q < 7; q++) px(u + Math.sin(q * 0.8 + t * 5) * 1.5, v + q + 3, Math.max(1, 3 - Math.floor(q * 0.4)), 1, A, a * (1 - q / 7)); px(u - 1, v, 5, 4, B, a); px(u, v + 1, 1, 1, "#2a2234", a); px(u + 2, v + 1, 1, 1, "#2a2234", a); }
      break;
    case "ritual":
      if (front) return;
      glow(g, X, Y - 2, R + 10, A, 0.45 * P);
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; px(Math.cos(a) * (R + 8), Math.sin(a) * 6, 2, 1, A, 0.9); }
      for (let i = 0; i < 5; i++) { const a = t * 0.6 + (i * Math.PI * 2) / 5, b = a + (Math.PI * 4) / 5, u0 = Math.cos(a) * (R + 5), v0 = Math.sin(a) * 4.6, u1 = Math.cos(b) * (R + 5), v1 = Math.sin(b) * 4.6; for (let q = 0; q < 22; q++) px(u0 + ((u1 - u0) * q) / 22, v0 + ((v1 - v0) * q) / 22, 1, 1, B, 0.7); }
      for (let i = 0; i < many(6); i++) { const k = (t * 0.35 + i / 6) % 1; px(side(i) * (R - 1 + (i % 3) * 2), -3 - k * tall * 0.8, 1, 4, B, Math.sin(k * Math.PI)); }
      break;
    case "fire":
      for (let i = 0; i < (front ? 7 : 15); i++) { const n = front ? 6 : 14, u = -R + (i / n) * R * 2, e = 1 - Math.abs(u) / (R + 5), h = (front ? 5 : tall * 0.85) * e * (0.6 + 0.4 * Math.sin(t * 9 + i * 2.1)) + 2; px(u - 1, -h, 3, h, A, 0.7); px(u, -h * 0.6, 2, h * 0.6, B, 0.85); }
      if (!front) for (let i = 0; i < many(8); i++) { const k = (t * 0.7 + rnd(i)) % 1; px((rnd(i + 9) - 0.5) * R * 2, -10 - k * tall, 2, 2, B, 1 - k); }
      break;
    case "flakes":
      for (let i = 0; i < many(13); i++) { if (i % 3 === 0 !== front) continue; const k = (t * (0.2 + rnd(i) * 0.15) + rnd(i + 4)) % 1, turn = Math.sin(t * 4 + i * 2) > 0; px((rnd(i + 11) - 0.5) * R * 2.4 + Math.sin(t * 1.6 + i) * 4, -tall - 6 + k * (tall + 6), turn ? 3 : 2, turn ? 1 : 2, i % 2 ? A : B, Math.min(1, k * 5, (1 - k) * 5)); }
      break;
  }
}

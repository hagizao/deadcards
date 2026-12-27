import type { Outfit } from "./dye";

/** Pincel de pixel art: formas sem borda borrada, com luz de cima e da esquerda. O ponto (0, 0) fica entre os pés do boneco e o y sobe negativo. */

const channels = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Mistura duas cores: k = 0 é a primeira, k = 1 é a segunda. */
export function mix(a: string, b: string, k: number): string {
  const q = channels(b);
  return `#${channels(a).map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
}
// a sombra puxa para o roxo e a luz para o creme: fica menos chapado que só escurecer e clarear
const dark = (c: string) => mix(c, "#170d2b", 0.42);
const lit = (c: string) => mix(c, "#fff3cf", 0.34);
const ink = (c: string) => mix(c, "#0e0914", 0.74);

export type Pt = readonly [number, number];

export class Brush {
  private g: CanvasRenderingContext2D;
  private ox: number;
  private oy: number;
  /** Muda todas as cores de uma vez: estátua, sombra, fúria. */
  tint: ((c: string) => string) | null = null;
  /** Troca a cor da roupa antes da luz e da sombra: o volume nasce na cor nova. */
  dye: ((c: string) => string) | null = null;
  /** Como a carta está vestida, para quem desenha o corpo. */
  outfit: Outfit | null = null;
  /** Espelha o desenho: quem gira ou volta correndo. */
  flip = false;
  /** Vira de cabeça para baixo em volta desta altura. */
  upside = 0;
  /** Sobe o desenho inteiro: em cima de uma pilha, de pernas compridas. */
  lift = 0;
  /** Aumenta o boneco inteiro, sempre em pixels inteiros. */
  zoom = 1;
  constructor(g: CanvasRenderingContext2D, ox: number, oy: number) { this.g = g; this.ox = ox; this.oy = oy; }

  /** O contorno escuro quase não muda, senão o boneco vira uma mancha. */
  private tinted(c: string): string {
    if (!this.tint) return c;
    const [r, g, b] = channels(c), to = this.tint(c);
    return r + g + b < 130 ? mix(to, c, 0.7) : to;
  }

  box(x: number, y: number, w: number, h: number, c: string) { this.put(x, y, w, h, this.dye ? this.dye(c) : c); }
  private put(x: number, y: number, w: number, h: number, c: string) {
    this.g.fillStyle = this.tinted(c);
    let px = Math.round(x), py = Math.round(y) - this.lift;
    if (this.zoom !== 1) { const z = this.zoom, x0 = px, y0 = py; px = Math.round(x0 * z); py = Math.round(y0 * z); w = Math.round((x0 + w) * z) - px; h = Math.round((y0 + h) * z) - py; }
    this.g.fillRect((this.flip ? -px - w : px) + this.ox, (this.upside ? 2 * this.upside - py - h : py) + this.oy, w, h);
  }

  /** Forma fechada. `flat` tira a luz e a sombra das bordas. */
  poly(pts: Pt[], c0: string, flat = false) {
    const c = this.dye ? this.dye(c0) : c0;
    const ys = pts.map((p) => p[1]), top = Math.round(Math.min(...ys)), end = Math.round(Math.max(...ys));
    for (let y = top; y < end; y++) {
      const cross: number[] = [];
      pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length], m = y + 0.5;
        if (a[1] <= m !== b[1] <= m) cross.push(a[0] + ((m - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      });
      cross.sort((a, b) => a - b);
      for (let i = 0; i + 1 < cross.length; i += 2) {
        const x0 = Math.round(cross[i]), w = Math.round(cross[i + 1]) - x0;
        if (w <= 0) continue;
        this.put(x0, y, w, 1, c);
        if (flat || w < 3) continue;
        this.put(x0, y, 1, 1, lit(c));
        const d = Math.max(1, Math.round(w * 0.24));
        this.put(x0 + w - d, y, d, 1, dark(c));
      }
    }
  }

  /** Membro: um traço grosso de uma ponta à outra, com volume. `edge` põe um contorno por dentro, para separar do que está atrás. */
  limb(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, c: string, edge = false) { this.rod(x0, y0, x1, y1, r0, r1, this.dye ? this.dye(c) : c, edge); }
  private rod(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number, c: string, edge: boolean) {
    if (edge) this.rod(x0, y0, x1, y1, r0 + 1, r1 + 1, `!${ink(c)}`, false);
    const flat = c[0] === "!", base = flat ? c.slice(1) : c, big = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - big); y <= Math.max(y0, y1) + big; y++) for (let x = Math.floor(Math.min(x0, x1) - big); x <= Math.max(x0, x1) + big; x++) {
      const k = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len)), r = r0 + (r1 - r0) * k;
      const ex = x - (x0 + dx * k), ey = y - (y0 + dy * k);
      if (ex * ex + ey * ey > r * r + 0.3) continue;
      const n = (ex * 0.62 + ey * 0.78) / Math.max(1, r);
      this.put(x, y, 1, 1, flat || r < 1.2 ? base : n < -0.5 ? lit(base) : n > 0.38 ? dark(base) : base);
    }
  }

  ball(cx: number, cy: number, rx: number, ry: number, c: string, edge = false) { this.disc(cx, cy, rx, ry, this.dye ? this.dye(c) : c, edge); }
  private disc(cx: number, cy: number, rx: number, ry: number, c: string, edge: boolean) {
    if (edge) this.disc(cx, cy, rx + 1, ry + 1, `!${ink(c)}`, false);
    const flat = c[0] === "!", base = flat ? c.slice(1) : c;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const ex = (x - cx) / rx, ey = (y - cy) / ry;
      if (ex * ex + ey * ey > 1.04) continue;
      const n = ex * 0.62 + ey * 0.78;
      this.put(x, y, 1, 1, flat ? base : n < -0.52 ? lit(base) : n > 0.4 ? dark(base) : base);
    }
  }

  /** Desenho ponto a ponto, para rostos: cada letra é uma cor e o ponto é vazio. */
  map(x: number, y: number, rows: string[], colors: Record<string, string>) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") this.box(x + i, y + j, 1, 1, colors[row[i]]); });
  }

  /** Apaga tudo abaixo do chão: quem está entrando na terra some da cintura para baixo. */
  bury() { this.g.clearRect(0, this.oy, 999, 999); }
}

/** Leva um ponto do objeto (u à frente, v para baixo) para o desenho, girado em volta da mão. */
export const turned = (x: number, y: number, angle: number) => (u: number, v: number): Pt => [x + u * Math.cos(angle) - v * Math.sin(angle), y + u * Math.sin(angle) + v * Math.cos(angle)];

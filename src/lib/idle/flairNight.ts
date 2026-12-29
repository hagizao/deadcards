import { VIEW_H, box, noise, stroke, tower } from "./scenes";
import { canvas, shade } from "./sprites";
import { glow } from "./render";

/** O fundo lendário do perfil: o Maelstrom aberto sobre a cidade, puxando nuvens, luz e pedaços dela para dentro. */
type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

/** Desenha a parte de baixo de um quadro alto num pedaço menor. */
export function drawAt(g: G, w: number, h: number, draw: (g: G) => void) { g.save(); g.translate(0, h - VIEW_H + 56); draw(g); g.restore(); }

// ---------- nuvem de ruído que emenda nas quatro bordas ----------
const N = 256, CLOUD = new Float32Array(N * N);
let ready = false;
function cloud() {
  if (ready) return CLOUD;
  ready = true;
  for (let o = 0, cells = 4, amp = 0.5; o < 5; o++, cells *= 2, amp *= 0.52) {
    const at = (x: number, y: number) => noise((x % cells) * 1.31 + (y % cells) * 57.7 + o * 311);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x / N) * cells, v = (y / N) * cells, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
      CLOUD[y * N + x] += amp * ((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q);
    }
  }
  return CLOUD;
}

/** Do céu da noite ao clarão do centro. Tons próximos, para o texto por cima seguir legível. */
const RAMP = ["#070414", "#0c0720", "#130b2e", "#1b113e", "#24184f", "#2c2260", "#2f2f70", "#2f4080", "#2d568c", "#2f7094", "#3a8c9a", "#54aaa2", "#7cc8b0", "#b0e4c8", "#e4f8e4"];
const INKS = new Uint32Array(RAMP.map((c) => { const n = parseInt(c.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); }));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16 - 0.5);

type Sky = { w: number; h: number; cx: number; cy: number; R: number; c: HTMLCanvasElement; g: G; pic: ImageData; ink: Uint32Array; /** Por ponto: volta e fundura no redemoinho, em casas da nuvem, e a luz que ele tem parado. */ u: Float32Array; v: Float32Array; base: Float32Array; gain: Float32Array; town: HTMLCanvasElement };
let sky: Sky | null = null;
function skyOf(w: number, h: number): Sky {
  if (sky?.w === w && sky.h === h) return sky;
  // na página inteira o olho fica na margem direita, fora do conteúdo, e os braços atravessam a tela; na prova, ele cabe inteiro
  const page = h > 200 && w > h * 1.4, cx = w * (page ? 0.91 : w > h * 1.1 ? 0.64 : 0.5), cy = h * (page ? 0.42 : 0.37), R = h * (page ? 0.86 : 0.62), n = w * h, { c, g } = canvas(w, h), pic = g.createImageData(w, h);
  const u = new Float32Array(n), v = new Float32Array(n), base = new Float32Array(n), gain = new Float32Array(n);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / (R * 0.56), r = Math.hypot(dx, dy), l = Math.log(r + 0.015), i = y * w + x;
    // espiral logarítmica: a mesma forma em qualquer fundura, então a nuvem corre para dentro sem se rasgar
    u[i] = (Math.atan2(dy, dx) / TAU) * N * 2 + l * 150; v[i] = l * 62;
    base[i] = 1.6 + 7 * Math.exp(-r * 1.9) + 7.5 * Math.exp(-(((r - 0.17) / 0.075) ** 2)) - 13 * Math.exp(-((r / 0.115) ** 4)) + (y / h) * 1.2;
    gain[i] = (page ? 4.6 : 3.2) * Math.min(1, r / 0.14) + 7.5 * Math.exp(-(((r - 0.5) / (page ? 0.8 : 0.55)) ** 2)) * Math.min(1, r / 0.14);
  }
  const { c: town, g: f } = canvas(w, h), k = h / 180;
  for (let i = 0; i * 21 * k < w + 30; i++) tower(f, i * 21 * k - 6, Math.round(19 * k), (26 + noise(i * 7 + 2) * 38) * k, i % 2 ? "#110a24" : "#160e2e", i % 3 ? "#e8b878" : "#7cc8b0", i + 910, { cap: i % 4 === 1, on: 0.24, foot: h - Math.round(8 * k) });
  for (let y = Math.round(h * 0.72); y < h; y++) { f.globalAlpha = Math.min(0.42, ((y / h - 0.72) / 0.2) * 0.42); box(f, 0, y, w, 1, "#24305c"); } f.globalAlpha = 1;
  for (let i = 0; i * 31 * k < w + 40; i++) tower(f, i * 31 * k - 14, Math.round(30 * k), (12 + noise(i * 5 + 8) * 22) * k, "#080512", "#d8a064", i + 960, { on: 0.2, foot: h });
  return (sky = { w, h, cx, cy, R, c, g, pic, ink: new Uint32Array(pic.data.buffer), u, v, base, gain, town });
}

/** Um pedaço de prédio arrancado do chão, com as janelas ainda acesas. */
function chunk(g: G, x: number, y: number, s: number, i: number) {
  const w = Math.max(2, Math.round(s * (0.8 + noise(i) * 0.5))), h = Math.max(2, Math.round(s * (0.9 + noise(i * 3) * 0.9))), c = i % 2 ? "#1a1230" : "#22183c";
  box(g, x, y, w, h, c); box(g, x, y, w, 1, "#5a78a8"); box(g, x, y, 1, h, shade(c, 0.3));
  // a parte de baixo é quebrada
  for (let j = 0; j < w; j += 2) box(g, x + j, y + h, 1, 1 + Math.round(noise(i * 7 + j) * s * 0.3), c);
  if (s > 5) for (let a = 2; a < w - 1; a += 3) for (let b = 2; b < h - 1; b += 4) if (noise(i + a * 3 + b) > 0.45) box(g, x + a, y + b, 1, 2, "#e8b878");
}

export function vortexNight(g: G, w: number, h: number, t: number) {
  const s = skyOf(w, h), tex = cloud(), { u, v, base, gain, ink } = s, p = Math.floor(t * 1.9), f = t * 1.9 - p, q = Math.floor(t * 1.3), e = t * 1.3 - q, flash = noise(Math.floor(t * 1.1) + 5) > 0.84 ? Math.max(0, 1 - ((t * 1.1) % 1) * 3) : 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const r = v[i] | 0, c = u[i] | 0, r2 = (v[i] * 1.7 + 90) | 0, c2 = (u[i] * 0.5) | 0;
    // entre uma casa e a próxima as duas se misturam: a nuvem escorre em vez de andar aos pulos
    const a = tex[((r + p) & 255) * N + ((c + p * 2) & 255)] * (1 - f) + tex[((r + p + 1) & 255) * N + ((c + p * 2 + 2) & 255)] * f;
    const b = tex[((r2 + q * 2) & 255) * N + ((c2 - q) & 255)] * (1 - e) + tex[((r2 + q * 2 + 2) & 255) * N + ((c2 - q - 1) & 255)] * e;
    const k = base[i] + (a * 1.35 + b * 0.65 - 0.98) * gain[i] * 1.7 + flash * 1.3 + BAYER[(y & 3) * 4 + (x & 3)] * 0.9;
    ink[i] = INKS[k < 0 ? 0 : k > 14 ? 14 : k | 0];
  }
  s.g.putImageData(s.pic, 0, 0);
  g.drawImage(s.c, 0, 0);
  const { cx, cy, R } = s, z = h / 180;
  glow(g, cx, cy, R * 0.55, "#7cc8b0", 0.2 + Math.sin(t * 0.9) * 0.04 + flash * 0.2);
  // o que ele arranca da cidade sobe em espiral e some no centro
  for (let i = 0; i < 26; i++) {
    const k = (noise(i) + t * (0.012 + noise(i * 7) * 0.012)) % 1, r = Math.pow(1 - k, 1.35) * R * 1.5 + R * 0.13, a = noise(i * 5) * TAU + Math.log(r / R) * -3.4, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.56 + (1 - k) * 14 * z;
    if (x < -20 || x > w + 20) continue;
    g.globalAlpha = Math.min(1, k * 8, (1 - k) * 9); chunk(g, Math.round(x), Math.round(y), Math.max(1.5, Math.min(1.15, r / R) * (5 + (i % 5) * 2.2) * z), i);
  }
  // raio fino, de vez em quando, do centro para os telhados
  if (flash > 0) { const n = Math.floor(t * 1.1); let x = cx + (noise(n) - 0.5) * 30 * z, y = cy + 14 * z; const lean = (noise(n * 3) - 0.5) * 16 * z; g.globalAlpha = flash; for (let j = 0; y < h * 0.8 && j < 14; j++) { const nx = x + lean + (noise(n * 5 + j * 3) - 0.5) * 20 * z, ny = y + (6 + noise(j + n) * 7) * z; stroke(g, x, y, nx, ny, 1, "#e4f8e4"); x = nx; y = ny; } glow(g, x, y, 26 * z, "#7cc8b0", 0.7 * flash); }
  g.globalAlpha = 1;
  g.drawImage(s.town, 0, 0);
  // brasas de luz saindo dos telhados
  for (let i = 0; i < 34; i++) { const k = (noise(i * 3 + 1) + t * 0.05) % 1, x = noise(i * 11) * w, y = h * (0.86 - k * 0.42); g.globalAlpha = Math.sin(k * Math.PI) * 0.8; box(g, x + (cx - x) * k * k * 0.35, y, 1, 1, i % 3 ? "#7cc8b0" : "#e8d0a0"); }
  g.globalAlpha = 1;
}

import { glow } from "./render";
import { box, disc, noise } from "./scenes";

/**
 * O que passa no céu do Esconderijo, entre a cidade e a mureta: de tempos em tempos a Ave Lendária, branca como a raridade, com a cauda
 * de luz das almas; no intervalo dela, um bando de corvos. Tudo sai de `t`, então nada fica guardado entre um quadro e outro.
 */
type G = CanvasRenderingContext2D;
const PEARL = "#f7f5ff", SHADE = "#b4bfe6", DEEP = "#6f7cb4", SOUL = "#7dffd0", GOLD = "#ffd86b", CROW = "#4f7c84";
/** Segundos entre uma passagem e a próxima, quanto dura cada uma e em que ponto começa. */
const EVERY = 26, BIRD = { at: 2, lasts: 12 }, CROWS = { at: 16, lasts: 9 };

export function skyLife(g: G, w: number, h: number, t: number) {
  const round = Math.floor(t / EVERY), now = t % EVERY, part = ({ at, lasts }: typeof BIRD) => (now - at) / lasts;
  const bird = part(BIRD), crows = part(CROWS);
  if (bird > 0 && bird < 1) legend(g, w, h, t, bird, round);
  if (crows > 0 && crows < 1) flock(g, w, h, t, crows, round);
}

/** Uma asa: as penas correm para trás, uma linha por ponto da envergadura. `lift` vai de -1 (embaixo) a 1 (em cima). */
function wing(g: G, x: number, y: number, dir: number, lift: number, far: boolean) {
  const SPAN = 19, face = far ? DEEP : PEARL, under = far ? "#53609a" : SHADE;
  for (let i = 0; i < SPAN; i++) {
    const k = i / SPAN, rise = lift * i * (1 - k * 0.15) + Math.sin(k * Math.PI) * 3, back = k * k * 9 * (1.2 - Math.abs(lift) * 0.5);
    const long = Math.max(2, 13 - k * 9 + (i % 4 === 3 ? 2 : 0)), px = x - dir * back, py = y - rise, left = dir > 0 ? px - long : px;
    box(g, left, py, long, 2, under); box(g, dir > 0 ? px - long * 0.6 : px, py, long * 0.6, 2, face);
    if (!far && i > SPAN - 5) box(g, dir > 0 ? px - long : px + long - 2, py, 2, 1, GOLD);
  }
}

function legend(g: G, w: number, h: number, t: number, k: number, round: number) {
  const dir = round % 2 ? -1 : 1, high = h * (0.2 + noise(round * 7 + 3) * 0.14);
  /** Onde a ave estava há `ago` segundos: a cauda e as faíscas seguem o caminho dela. */
  const at = (ago: number): [number, number] => { const q = k - ago / BIRD.lasts, run = -50 + q * (w + 130); return [dir > 0 ? run : w - run, high + Math.sin(q * 9) * 9 - Math.sin(q * Math.PI) * 8]; };
  const [x, y] = at(0), beat = Math.sin(t * 5.2), lift = beat > 0 ? beat : beat * 0.85;
  // poeira de luz que fica para trás e cai devagar
  for (let i = 0; i < 26; i++) {
    const born = Math.floor(t * 9) - i, ago = t - born / 9, [px, py] = at(ago + 0.35), fade = 1 - ago / 2.9;
    if (fade <= 0 || noise(born) < 0.25) continue;
    g.globalAlpha = fade * (noise(born + Math.floor(t * 6)) > 0.4 ? 0.95 : 0.4);
    const sx = px + (noise(born * 3) - 0.5) * 12, sy = py + (noise(born * 5) - 0.5) * 12 + ago * 6;
    box(g, sx, sy, 1, 1, i % 3 ? SOUL : GOLD); if (i % 5 === 0) { box(g, sx - 1, sy, 3, 1, PEARL); box(g, sx, sy - 1, 1, 3, PEARL); }
  }
  g.globalAlpha = 1;
  glow(g, x, y, 46, "#9fdcff", 0.27 + beat * 0.05); glow(g, x, y, 22, "#ffffff", 0.3);
  // três fitas de cauda, da mais longa para a mais curta
  for (const [n, len, c] of [[-1, 46, "#4fbfa8"], [1, 40, SOUL], [0, 30, PEARL]] as const) for (let i = 0; i < len; i++) {
    const q = i / len, [, py] = at(i * 0.018), wave = Math.sin(t * 5 - i * 0.2 + n * 1.3) * q * 5 + n * q * 7;
    g.globalAlpha = (1 - q) * (n ? 0.85 : 1); box(g, x - dir * (8 + i), py + 2 + wave, 1, q > 0.75 ? 1 : 2, c);
  }
  g.globalAlpha = 1;
  wing(g, x + dir * 7, y - 1, dir, lift * 0.75 + 0.22, true);
  // corpo, pescoço, cabeça com crista e bico
  disc(g, x, y + 1, 9, 4, SHADE); disc(g, x + dir, y, 8, 3, PEARL);
  disc(g, x + dir * 9, y - 3, 4, 3, PEARL); disc(g, x + dir * 13, y - 5, 3, 3, PEARL); box(g, x + dir * 10 - 1, y, 3, 1, SHADE);
  box(g, dir > 0 ? x + 16 : x - 19, y - 5, 4, 1, GOLD); box(g, dir > 0 ? x + 16 : x - 17, y - 4, 2, 1, "#c98f34"); box(g, x + dir * 14, y - 6, 1, 1, "#1b2440");
  for (let i = 0; i < 3; i++) box(g, x + dir * (11 - i * 2), y - 9 - i + (beat > 0 ? 0 : 1), 2, 2, i % 2 ? SOUL : GOLD);
  wing(g, x, y, dir, lift, false);
}

/** Bando de corvos bem longe: só a silhueta, clareada pela lua para não sumir no céu. */
function flock(g: G, w: number, h: number, t: number, k: number, round: number) {
  const dir = round % 2 ? 1 : -1, head = -20 + k * (w + 90), y = h * (0.16 + noise(round * 5 + 1) * 0.12);
  for (let i = 0; i < 7; i++) {
    const run = head - Math.ceil(i / 2) * 9 - noise(i + 2) * 4, x = Math.round(dir > 0 ? run : w - run), cy = Math.round(y + Math.ceil(i / 2) * (i % 2 ? 4 : -3) + Math.sin(t * 1.3 + i) * 2), up = Math.floor(t * 6 + i * 1.7) % 4, v = [-2, 0, 1, 0][up];
    box(g, x - 1, cy, 3, 1, CROW); box(g, x + dir * 2, cy, 1, 1, CROW);
    for (const s of [-1, 1]) { box(g, x + s * 2 - 0.5, cy + Math.sign(v), 2, 1, CROW); box(g, x + s * 4 - 0.5, cy + v, 2, 1, CROW); }
  }
}

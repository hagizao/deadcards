import { mix } from "./brush";
import { disc, noise } from "./scenes";
import { canvas } from "./sprites";
import { ARM_COLOR, ARM_KEYS, TREE, treeNode, type NodeKind, type TreeNode } from "./tree";
import { PERK_ICONS, TALENT_ICONS } from "./treeIcons";

/** Desenhos da árvore de habilidades: a madeira, a maçã no meio, os nós e os ícones. Tudo em pontos de 2 px do mapa. */
type G = CanvasRenderingContext2D;
export const DOT = 2;
/** Do centro até a ponta do mapa, em px. */
export const REACH = 930;
export type Look = "on" | "ready" | "off";
const INK = "#0a1014", CREAM = "#ffefd7";
/** Tamanho de cada nó, em pontos, e quantas vezes o ícone dele aumenta. */
const SIZE: Record<NodeKind, readonly [number, number]> = { small: [22, 1], root: [30, 1], mid: [28, 1], bridge: [32, 1], big: [38, 2], final: [46, 2] };
export const nodeSize = (kind: NodeKind) => SIZE[kind][0] * DOT;

const iconOf = (n: TreeNode) => (n.talent ? TALENT_ICONS[n.talent] : PERK_ICONS[Object.keys(n.perks)[0] as keyof typeof PERK_ICONS]);
/** O ponto está dentro da forma do nó? `r` vai do centro à borda. */
function inside(kind: NodeKind, x: number, y: number, r: number): boolean {
  const ax = Math.abs(x), ay = Math.abs(y);
  if (kind === "small") return Math.max(ax, ay) <= r && ax + ay <= r * 2 - 2;
  if (kind === "root") return Math.hypot(ax, ay) <= r + 0.2;
  if (kind === "bridge") return ax + ay <= r + 1;
  if (kind === "final") return (Math.max(ax, ay) <= r - 5 && ax + ay <= (r - 5) * 1.45) || ax + ay * 3 <= r + 1 || ay + ax * 3 <= r + 1 || (Math.abs(ax - ay) <= 2 && ax + ay <= r * 1.42);
  return Math.max(ax, ay) <= r && ax + ay <= r * 1.45;
}
const urls = new Map<string, string>();
export function nodeArt(n: TreeNode, look: Look): string {
  const icon = iconOf(n), key = `${n.kind}|${n.arm}|${look}|${icon}`, hit = urls.get(key);
  if (hit) return hit;
  const [size, zoom] = SIZE[n.kind], { c, g } = canvas(size, size), color = ARM_COLOR[n.arm], mid = (size - 1) / 2, r = size / 2 - 0.5;
  const rim = look === "on" ? color : look === "ready" ? mix(color, "#47727c", 0.25) : "#365660";
  const ring = n.kind === "final" || n.kind === "big" ? 3 : 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - mid, dy = y - mid, at = (k: number) => inside(n.kind, dx, dy, r - k);
    if (!at(0)) continue;
    // contorno, aro com luz em cima, sombra e o fundo
    const face = look === "on" ? mix(color, "#0b191f", 0.62 + (dy / size) * 0.3) : look === "ready" ? mix("#122831", color, 0.1) : "#0d1d24";
    g.fillStyle = !at(1) ? INK : !at(ring) ? (dy + dx * 0.4 < -size * 0.12 ? mix(rim, "#fff3cf", look === "off" ? 0.12 : 0.45) : dy > size * 0.24 ? mix(rim, INK, 0.35) : rim) : !at(ring + 1) ? mix(face, INK, 0.55) : face;
    g.fillRect(x, y, 1, 1);
  }
  const dim = (hex: string) => (look === "off" ? mix(hex, "#29464f", 0.66) : look === "ready" ? mix(hex, "#1b3640", 0.12) : hex);
  const inks: Record<string, string> = { "#": dim(color), o: dim(mix(color, "#fff3cf", 0.55)), d: dim(mix(color, "#170d2b", 0.5)), w: dim(CREAM) };
  const rows = icon.split("/"), left = Math.round((size - rows[0].length * zoom) / 2), top = Math.round((size - rows.length * zoom) / 2);
  for (const shadow of [true, false]) rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    g.fillStyle = shadow ? INK : inks[ch];
    if (shadow) g.fillRect(left + x * zoom - 1, top + y * zoom - 1, zoom + 2, zoom + 2); else g.fillRect(left + x * zoom, top + y * zoom, zoom, zoom);
  }));
  const url = c.toDataURL();
  urls.set(key, url);
  return url;
}

/** Luz em pontos, mais rala para fora: o mesmo pontilhado do resto do jogo, em qualquer tamanho. */
const GRID = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function haze(g: G, x: number, y: number, r: number, color: string, a: number) {
  g.fillStyle = color;
  for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) {
    const k = 1 - Math.hypot(i, j) / r, px = Math.round((x + i) / 2), py = Math.round((y + j) / 2);
    if (k > 0 && k * k * a > (GRID[(px & 3) + (py & 3) * 4] + 0.5) / 16) g.fillRect(px * 2, py * 2, 2, 2);
  }
}

type P = readonly [number, number];
/** Um galho torto de um ponto a outro. Devolve o caminho, para folhas e luz seguirem a mesma curva. */
function path(a: P, b: P, seed: number, bend: number): P[] {
  const far = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(far), nx = -(b[1] - a[1]) / far, ny = (b[0] - a[0]) / far, off = (noise(seed) - 0.5) * bend * far;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = Math.sin(t * Math.PI) * off + Math.sin(t * 9 + seed) * 0.8; return [a[0] + (b[0] - a[0]) * t + nx * s, a[1] + (b[1] - a[1]) * t + ny * s] as const; });
}
const WOOD = ["#241824", "#4a2f35", "#6d463f", "#94664c"] as const;

/** A maçã amaldiçoada: vermelha, mordida e soltando almas. */
function apple(g: G, x: number, y: number) {
  haze(g, x, y, 110, "#6b1c28", 1); haze(g, x, y, 76, "#a83440", 0.9);
  const a = canvas(96, 96), m = a.g, red = "#cf3a34", deep = "#7d1f28", lit = "#ff9c86";
  disc(m, 34, 54, 25, 29, INK); disc(m, 60, 54, 25, 29, INK); disc(m, 47, 64, 28, 24, INK);
  disc(m, 34, 54, 23, 27, red); disc(m, 60, 54, 23, 27, red); disc(m, 47, 64, 26, 22, red);
  disc(m, 62, 62, 18, 20, "#a82c30"); disc(m, 50, 76, 18, 8, deep); disc(m, 66, 68, 10, 12, deep);
  disc(m, 26, 44, 7, 10, "#e85a4c"); disc(m, 24, 40, 4, 6, lit); disc(m, 22, 36, 2, 2, "#fff3cf");
  // a mordida, com a polpa em volta
  disc(m, 80, 44, 14, 15, "#f3dfae"); disc(m, 76, 58, 10, 9, "#f3dfae"); disc(m, 73, 47, 4, 5, "#c9a86a");
  m.globalCompositeOperation = "destination-out"; disc(m, 84, 43, 13, 14, "#000"); disc(m, 80, 58, 9, 8, "#000"); m.globalCompositeOperation = "source-over";
  disc(m, 47, 29, 9, 4, deep);
  for (let i = 0; i < 18; i++) { m.fillStyle = INK; m.fillRect(45 + Math.round(i * i * 0.014), 28 - i, 6, 2); m.fillStyle = i % 3 ? WOOD[2] : WOOD[3]; m.fillRect(46 + Math.round(i * i * 0.014), 28 - i, 4, 1); }
  disc(m, 64, 17, 12, 6, INK); disc(m, 64, 17, 10, 4, "#3f8f62"); disc(m, 61, 16, 6, 2, "#8fe8a8");
  g.drawImage(a.c, Math.round(x - 47), Math.round(y - 52));
}

/** O fundo inteiro do mapa, com os galhos de quem já aprendeu acesos na cor do braço. */
export function treeMap(learned: readonly string[]): HTMLCanvasElement {
  const size = (REACH * 2) / DOT, mid = size / 2, { c, g } = canvas(size, size), has = new Set(learned);
  const at = (n: TreeNode): P => [mid + n.x / DOT, mid + n.y / DOT];
  ARM_KEYS.forEach((arm, a) => {
    const turn = ((-90 + a * 60) * Math.PI) / 180, lit = Math.min(1, TREE.filter((n) => n.arm === arm && has.has(n.id)).length / 14);
for (const [far, r] of [[160, 130], [290, 150]] as const) haze(g, mid + Math.cos(turn) * far, mid + Math.sin(turn) * far, r, mix(ARM_COLOR[arm], "#0a1014", 0.78 - lit * 0.18), 0.35 + lit * 0.4);
  });

  // cada ligação uma vez, da ponta para o tronco: o grosso fica por cima
  const seen = new Set<string>(), limbs: { way: P[]; from: number; to: number; color: string; on: boolean; seed: number; leafy: boolean }[] = [];
  TREE.forEach((n, i) => {
    if (n.kind === "root") { limbs.push({ way: path([mid, mid], at(n), i + 2, 0.12), from: 11, to: 8, color: ARM_COLOR[n.arm], on: has.has(n.id), seed: i, leafy: false }); }
    for (const l of n.links) {
      const key = [n.id, l].sort().join(), other = treeNode(l)!;
      if (seen.has(key)) continue;
      seen.add(key);
      const [a, b] = Math.hypot(n.x, n.y) < Math.hypot(other.x, other.y) ? [n, other] : [other, n], trunk = /root|hub/.test(a.id) && /hub|final/.test(b.id), span = a.kind === "bridge" || b.kind === "bridge";
      const wide = trunk ? 8 - Number(a.id.match(/hub(\d)/)?.[1] ?? -1) * 1.3 : span ? 2.4 : 3.6;
      limbs.push({ way: path(at(a), at(b), i * 3 + 1, trunk ? 0.05 : 0.22), from: wide, to: wide - (trunk ? 1.3 : 0.9), color: ARM_COLOR[b.kind === "bridge" ? a.arm : b.arm], on: has.has(a.id) && has.has(b.id), seed: i * 5, leafy: !trunk && !span });
    }
  });
  limbs.sort((a, b) => a.from - b.from);
  const dab = (l: (typeof limbs)[number], grow: number, dx: number, dy: number, color: string) => l.way.forEach(([x, y], i) => { const r = Math.max(0.6, (l.from + ((l.to - l.from) * i) / l.way.length) / 2 + grow); disc(g, Math.round(x + dx), Math.round(y + dy), Math.round(r), Math.round(r), color); });
  // halo dos galhos acesos, pontilhado para fora
  for (const l of limbs) if (l.on) l.way.forEach(([x, y], i) => { if (i % 12 === 0) haze(g, x, y, 26, mix(l.color, "#0a1014", 0.5), 0.55); });
  for (const l of limbs) dab(l, 1.4, 0, 0, INK);
  for (const l of limbs) {
    const fine = l.from < 5;
    dab(l, 0, 0, 0, l.on ? mix(WOOD[1], l.color, 0.18) : WOOD[fine ? 1 : 0]);
    if (!fine) dab(l, -1, -1, -1, l.on ? mix(WOOD[2], l.color, 0.15) : WOOD[1]);
    // casca: riscos claros e nós na madeira
    l.way.forEach(([x, y], i) => { if (!fine && noise(i * 3 + l.seed) > 0.72) { g.fillStyle = l.on ? WOOD[3] : WOOD[2]; g.fillRect(Math.round(x - 2 + noise(i + l.seed) * 3), Math.round(y - 2 + noise(i + 9) * 3), 2, 1); } });
    // aceso: a seiva corre no meio do galho
    if (l.on) { dab(l, -l.from / 2 + 0.8, 0, 0, l.color); l.way.forEach(([x, y], i) => { if (i % 7 < 3) { g.fillStyle = mix(l.color, "#fff3cf", 0.6); g.fillRect(Math.round(x), Math.round(y), 1, 1); } }); }
    if (l.leafy) l.way.forEach(([x, y], i) => {
      if (i % 9 !== 4 || i < 8 || i > l.way.length - 8) return;
      const side = noise(i + l.seed) > 0.5 ? 1 : -1, [nx, ny] = [l.way[i + 1][1] - l.way[i - 1][1], l.way[i - 1][0] - l.way[i + 1][0]], len = Math.hypot(nx, ny) || 1, cx = Math.round(x + (nx / len) * 5 * side), cy = Math.round(y + (ny / len) * 5 * side), leaf = l.on ? mix(l.color, "#2c6a4c", 0.35) : "#22424a";
      disc(g, cx, cy, 4, 3, INK); disc(g, cx, cy, 3, 2, leaf); g.fillStyle = l.on ? mix(l.color, "#fff3cf", 0.5) : "#35606a"; g.fillRect(cx - 1, cy - 1, 2, 1);
    });
  }
  apple(g, mid, mid);
  return c;
}

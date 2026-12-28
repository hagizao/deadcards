import { mix } from "./brush";
import { disc, noise } from "./scenes";
import { canvas } from "./sprites";
import { ARM_COLOR, ARM_KEYS, TREE, treeNode, type NodeKind, type TreeNode } from "./tree";
import { INKS, NAMED_ICONS, SMALL_ICONS, TALENT_ICONS, type Ink } from "./treeIcons";

/** Desenhos da árvore de habilidades: a madeira, a maçã no meio, os nós e os ícones. Tudo em pontos de 2 px do mapa. */
type G = CanvasRenderingContext2D;
export const DOT = 2;
/** Do centro até a ponta do mapa, em px. */
export const REACH = 1116;
export type Look = "on" | "ready" | "off";
const INK = "#0a1014";
/** Tamanho de cada nó e do ícone dele, em pontos. */
const SIZE: Record<NodeKind, readonly [number, number]> = { small: [28, 18], root: [36, 22], mid: [32, 21], bridge: [42, 20], strong: [38, 25], big: [42, 28], final: [52, 32] };
export const nodeSize = (kind: NodeKind) => SIZE[kind][0] * DOT;

/** As pequenas de mesmo efeito têm um desenho cada, na ordem em que aparecem no mapa. */
const DRAWN = new Map<string, string>();
{
  const seen: Record<string, number> = {};
  for (const n of TREE) {
    const perk = Object.keys(n.perks)[0] as keyof typeof SMALL_ICONS, list = SMALL_ICONS[perk], nth = (seen[perk] ??= 0);
    if (n.talent) DRAWN.set(n.id, TALENT_ICONS[n.talent]); else if (n.name) DRAWN.set(n.id, NAMED_ICONS[n.name]); else if (list) { DRAWN.set(n.id, list[nth % list.length]); seen[perk]++; }
  }
}
export const iconOf = (id: string) => DRAWN.get(id)!;

/** O ponto (x, y) está dentro da forma? Tudo na grade de 20. */
function covers(op: string, v: number[], x: number, y: number): boolean {
  const [a, b, c, d, e, f] = v;
  switch (op) {
    case "o": case "e": return ((x - a) / c) ** 2 + ((y - b) / d) ** 2 <= 1;
    case "r": return x >= a && x < a + c && y >= b && y < b + d;
    case "l": { const dx = c - a, dy = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a - dx * t, y - b - dy * t) <= e / 2; }
    case "a": { const turn = (((Math.atan2(y - b, x - a) * 180) / Math.PI - e) % 360 + 360) % 360; return Math.abs(Math.hypot(x - a, y - b) - c) <= d / 2 && turn <= f - e; }
    case "s": { const step = Math.PI / e, turn = Math.abs((((Math.atan2(y - b, x - a) - (f * Math.PI) / 180) % (step * 2)) + step * 3) % (step * 2) - step), k = Math.sin(step) * d, far = c - Math.cos(step) * d; return Math.hypot(x - a, y - b) * (Math.sin(turn) * far + Math.cos(turn) * k) <= c * k; }
    case "h": { const u = (x - a) / c * 1.2, w = -(y - b) / c * 1.15 + 0.12; return (u * u + w * w - 1) ** 3 - u * u * w ** 3 <= 0; }
    default: { let inside = false; for (let i = 0, j = v.length - 2; i < v.length; j = i, i += 2) if (v[i + 1] > y !== v[j + 1] > y && x < ((v[j] - v[i]) * (y - v[i + 1])) / (v[j + 1] - v[i + 1]) + v[i]) inside = !inside; return inside; }
  }
}
/** Pinta um ícone em `size` por `size` pontos: luz na borda de cima, sombra na de baixo. Vazio é transparente. */
export function paintIcon(spec: string, size: number): (string | undefined)[] {
  const out: (string | undefined)[] = Array.from({ length: size * size }), unit = 20 / size;
  for (const part of spec.split("|")) {
    const [kind, ink, ...rest] = part.split(" "), op = kind.toLowerCase(), v = rest.join(",").split(",").map(Number);
    const at = (i: number, j: number) => i >= 0 && j >= 0 && i < size && j < size && covers(op, v, (i + 0.5) * unit, (j + 0.5) * unit);
    const [lit, mid, low] = INKS[ink as Ink] ?? [];
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
      if (!at(i, j)) { if (kind !== op && out[j * size + i] && (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1))) out[j * size + i] = mix(low, INK, 0.55); continue; }
      const up = !at(i, j - 1) || !at(i - 1, j), down = !at(i, j + 1) || !at(i + 1, j);
      out[j * size + i] = op === "e" ? undefined : up === down ? mid : up ? lit : low;
    }
  }
  return out;
}
/** O ponto está dentro da forma do nó? `r` vai do centro à borda. */
function inside(kind: NodeKind, x: number, y: number, r: number): boolean {
  const ax = Math.abs(x), ay = Math.abs(y);
  if (kind === "small") return Math.max(ax, ay) <= r && ax + ay <= r * 2 - 2;
  if (kind === "strong") return Math.max(ax, ay) <= r && ax + ay <= r * 1.72;
  if (kind === "root") return Math.hypot(ax, ay) <= r + 0.2;
  if (kind === "bridge") return ax + ay <= r + 1;
  if (kind === "final") return (Math.max(ax, ay) <= r - 5 && ax + ay <= (r - 5) * 1.45) || ax + ay * 3 <= r + 1 || ay + ax * 3 <= r + 1 || (Math.abs(ax - ay) <= 2 && ax + ay <= r * 1.42);
  return Math.max(ax, ay) <= r && ax + ay <= r * 1.45;
}
const gray = (hex: string) => { const n = parseInt(hex.slice(1), 16), v = Math.round((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11); return `#${v.toString(16).padStart(2, "0").repeat(3)}`; };
const urls = new Map<string, string>();
export function nodeArt(n: TreeNode, look: Look): string {
  const key = `${n.id}|${look}`, hit = urls.get(key);
  if (hit) return hit;
  const [size, wide] = SIZE[n.kind], { c, g } = canvas(size, size), color = ARM_COLOR[n.arm], mid = (size - 1) / 2, r = size / 2 - 0.5;
  const rim = look === "on" ? color : look === "ready" ? mix(color, "#d9a040", 0.25) : "#6b5160";
  const ring = n.kind === "final" || n.kind === "big" || n.kind === "strong" ? 3 : 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - mid, dy = y - mid, at = (k: number) => inside(n.kind, dx, dy, r - k);
    if (!at(0)) continue;
    // contorno, aro com luz em cima, sombra e o fundo
    const face = look === "on" ? mix(color, "#160d18", 0.58 + (dy / size) * 0.3) : look === "ready" ? mix("#33203a", color, 0.14) : "#21162a";
    g.fillStyle = !at(1) ? INK : !at(ring) ? (dy + dx * 0.4 < -size * 0.12 ? mix(rim, "#fff3cf", look === "off" ? 0.12 : 0.45) : dy > size * 0.24 ? mix(rim, INK, 0.35) : rim) : !at(ring + 1) ? mix(face, INK, 0.55) : face;
    g.fillRect(x, y, 1, 1);
  }
  // fechada fica quase sem cor; aberta, um pouco apagada; aprendida, inteira
  const dim = (hex: string) => (look === "off" ? mix(mix(gray(hex), hex, 0.4), "#3a2b40", 0.3) : look === "ready" ? mix(hex, "#33203a", 0.12) : hex);
  const icon = paintIcon(iconOf(n.id), wide), left = Math.round((size - wide) / 2);
  const put = (i: number, color: string, grow: number) => { g.fillStyle = color; g.fillRect(left + (i % wide) - grow, left + Math.floor(i / wide) - grow, 1 + grow * 2, 1 + grow * 2); };
  icon.forEach((hex, i) => hex && put(i, INK, 1));
  icon.forEach((hex, i) => hex && put(i, dim(hex), 0));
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
/** Um galho torto de um ponto a outro. Devolve o caminho, para a casca e a luz seguirem a mesma curva. */
function path(a: P, b: P, seed: number, bend: number): P[] {
  const far = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(far), nx = -(b[1] - a[1]) / far, ny = (b[0] - a[0]) / far, off = (noise(seed) - 0.5) * bend * far;
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = Math.sin(t * Math.PI) * off + Math.sin(t * 9 + seed) * 0.8; return [a[0] + (b[0] - a[0]) * t + nx * s, a[1] + (b[1] - a[1]) * t + ny * s] as const; });
}
const WOOD = ["#3a2430", "#6b4238", "#946040", "#c98f4e"] as const;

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
    for (const [far, r] of [[190, 155], [350, 180]] as const) haze(g, mid + Math.cos(turn) * far, mid + Math.sin(turn) * far, r, mix(ARM_COLOR[arm], "#0a1014", 0.78 - lit * 0.18), 0.35 + lit * 0.4);
  });

  // cada ligação uma vez, da ponta para o tronco: o grosso fica por cima
  const seen = new Set<string>(), limbs: { way: P[]; from: number; to: number; color: string; on: boolean; seed: number }[] = [];
  TREE.forEach((n, i) => {
    if (n.kind === "root") { limbs.push({ way: path([mid, mid], at(n), i + 2, 0.12), from: 11, to: 8, color: ARM_COLOR[n.arm], on: has.has(n.id), seed: i }); }
    for (const l of n.links) {
      const key = [n.id, l].sort().join(), other = treeNode(l)!;
      if (seen.has(key)) continue;
      seen.add(key);
      const [a, b] = Math.hypot(n.x, n.y) < Math.hypot(other.x, other.y) ? [n, other] : [other, n], trunk = /root|hub/.test(a.id) && /hub|final/.test(b.id), span = a.kind === "bridge" || b.kind === "bridge";
      const wide = trunk ? 8 - Number(a.id.match(/hub(\d)/)?.[1] ?? -1) * 1.3 : span ? 2.4 : 3.6;
      limbs.push({ way: path(at(a), at(b), i * 3 + 1, trunk ? 0.05 : 0.22), from: wide, to: wide - (trunk ? 1.3 : 0.9), color: ARM_COLOR[b.kind === "bridge" ? a.arm : b.arm], on: has.has(a.id) && has.has(b.id), seed: i * 5 });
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
  }
  apple(g, mid, mid);
  return c;
}

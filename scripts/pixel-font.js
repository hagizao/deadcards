/* global document */
/**
 * Gera as duas fontes pixeladas do jogo idle; o contorno dos pontos vira um TTF. Roda no navegador, com o `npm run dev` aberto:
 *   const f = await import("/scripts/pixel-font.js");
 *   await f.shrink("VALVE Pulp", 800, 14, "Cardslock Pixel Display", 125)  // títulos: a fonte do site escrita bem pequena
 *   f.drawn("Cardslock Pixel")                                            // textos: desenhada à mão aqui embaixo, em 11 px
 * O resultado (ArrayBuffer) é salvo em src/assets/fonts/. No CSS, use múltiplos inteiros do tamanho (11, 22 / 14, 28...).
 */
const U = 64;
const CHARS = [...Array.from({ length: 95 }, (_, i) => 32 + i), ...Array.from({ length: 95 }, (_, i) => 161 + i), 0x2013, 0x2014, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2026, 0x2212].filter((c) => c !== 173).sort((a, b) => a - b);

/** Contorno dos pontos cheios: as bordas internas se anulam e o resto vira polígonos fechados. */
function trace(on, w, h) {
  const edges = new Map(), key = (x, y) => `${x},${y}`;
  const add = (x0, y0, x1, y1) => {
    const back = edges.get(key(x1, y1)), i = back ? back.findIndex((e) => e[0] === x0 && e[1] === y0) : -1;
    if (i >= 0) { back.splice(i, 1); if (!back.length) edges.delete(key(x1, y1)); return; }
    (edges.get(key(x0, y0)) ?? edges.set(key(x0, y0), []).get(key(x0, y0))).push([x1, y1]);
  };
  // y da fonte cresce para cima; o contorno de fora segue o sentido do relógio
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { add(x, y, x, y + 1); add(x, y + 1, x + 1, y + 1); add(x + 1, y + 1, x + 1, y); add(x + 1, y, x, y); }
  const loops = [];
  while (edges.size) {
    const [start] = edges.keys(), pts = [];
    let at = start.split(",").map(Number), dir = null;
    do {
      const out = edges.get(key(...at));
      // num canto em que dois pontos só se tocam, vira à direita: cada ponto fica com o seu contorno
      const i = out.length > 1 && dir ? Math.max(0, out.findIndex((e) => dir[0] * (e[1] - at[1]) - dir[1] * (e[0] - at[0]) < 0)) : 0;
      const next = out.splice(i, 1)[0];
      if (!out.length) edges.delete(key(...at));
      const d = [next[0] - at[0], next[1] - at[1]];
      if (!dir || d[0] !== dir[0] || d[1] !== dir[1]) pts.push(at);
      dir = d; at = next;
    } while (key(...at) !== start);
    loops.push(pts);
  }
  return loops;
}

const bytes = (list) => { const a = []; for (const [size, v] of list) for (let s = size - 8; s >= 0; s -= 8) a.push(Math.floor(v < 0 ? v + 2 ** size : v) / 2 ** s & 255); return a; };
const u16 = (v) => [16, v], u32 = (v) => [32, v];

/** Letras de texto, uma por linha: da altura da maiúscula (7 linhas) para baixo; o que passa disso desce da linha de base. */
const DRAWN = `
A .###./#...#/#...#/#####/#...#/#...#/#...#
B ####./#...#/#...#/####./#...#/#...#/####.
C .###./#...#/#..../#..../#..../#...#/.###.
D ####./#...#/#...#/#...#/#...#/#...#/####.
E ####/#.../#.../###./#.../#.../####
F ####/#.../#.../###./#.../#.../#...
G .###./#...#/#..../#.###/#...#/#...#/.###.
H #...#/#...#/#...#/#####/#...#/#...#/#...#
I ###/.#./.#./.#./.#./.#./###
J ..###/...#./...#./...#./...#./#..#./.##..
K #...#/#..#./#.#../##.../#.#../#..#./#...#
L #.../#.../#.../#.../#.../#.../####
M #...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#
N #...#/##..#/##..#/#.#.#/#..##/#..##/#...#
O .###./#...#/#...#/#...#/#...#/#...#/.###.
P ####./#...#/#...#/####./#..../#..../#....
Q .###./#...#/#...#/#...#/#.#.#/#..#./.##.#
R ####./#...#/#...#/####./#.#../#..#./#...#
S .####/#..../#..../.###./....#/....#/####.
T #####/..#../..#../..#../..#../..#../..#..
U #...#/#...#/#...#/#...#/#...#/#...#/.###.
V #...#/#...#/#...#/#...#/#...#/.#.#./..#..
W #...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#
X #...#/#...#/.#.#./..#../.#.#./#...#/#...#
Y #...#/#...#/.#.#./..#../..#../..#../..#..
Z #####/....#/...#./..#../.#.../#..../#####
a ..../..../.##./...#/.###/#..#/.###
b #.../#.../###./#..#/#..#/#..#/###.
c ..../..../.###/#.../#.../#.../.###
d ...#/...#/.###/#..#/#..#/#..#/.###
e ..../..../.##./#..#/####/#.../.###
f .##/.#./###/.#./.#./.#./.#.
g ..../..../.###/#..#/#..#/#..#/.###/...#/.##.
h #.../#.../###./#..#/#..#/#..#/#..#
i #/./#/#/#/#/#
j .#/../.#/.#/.#/.#/.#/.#/#.
k #.../#.../#..#/#.#./##../#.#./#..#
l #./#./#./#./#./#./.#
m ...../...../####./#.#.#/#.#.#/#.#.#/#.#.#
n ..../..../###./#..#/#..#/#..#/#..#
o ..../..../.##./#..#/#..#/#..#/.##.
p ..../..../###./#..#/#..#/#..#/###./#.../#...
q ..../..../.###/#..#/#..#/#..#/.###/...#/...#
r .../.../#.#/##./#../#../#..
s ..../..../.###/#.../.##./...#/###.
t .#./.#./###/.#./.#./.#./..#
u ..../..../#..#/#..#/#..#/#..#/.###
v ...../...../#...#/#...#/#...#/.#.#./..#..
w ...../...../#...#/#.#.#/#.#.#/#.#.#/.#.#.
x ..../..../#..#/#..#/.##./#..#/#..#
y ..../..../#..#/#..#/#..#/#..#/.###/...#/.##.
z ..../..../####/...#/.##./#.../####
0 .##./#..#/#..#/#..#/#..#/#..#/.##.
1 .#../##../.#../.#../.#../.#../###.
2 .##./#..#/...#/..#./.#../#.../####
3 ###./...#/...#/.##./...#/...#/###.
4 ..#./.##./#.#./#.#./####/..#./..#.
5 ####/#.../###./...#/...#/...#/###.
6 .##./#.../#.../###./#..#/#..#/.##.
7 ####/...#/...#/..#./..#./.#../.#..
8 .##./#..#/#..#/.##./#..#/#..#/.##.
9 .##./#..#/#..#/.###/...#/...#/.##.
. ./././././#/#
, ../../../../../.#/.#/#.
: ./#/#/././#/#
; ../.#/.#/../../.#/.#/#.
! #/#/#/#/#/./#
? .##./#..#/...#/..#./..#./..../..#.
¡ ././#/./#/#/#/#/#
¿ .#../..../.#../.#../#.../#..#/.##.
- .../.../.../###/.../.../...
– ..../..../..../####/..../..../....
— ...../...../...../#####/...../...../.....
+ ...../...../..#../..#../#####/..#../..#..
− ..../..../..../..../####/..../....
/ ...#/...#/..#./..#./.#../.#../#...
( .#/#./#./#./#./#./.#
) #./.#/.#/.#/.#/.#/#.
% ##..#/##..#/...#./..#../.#.../#..##/#..##
' #/#/./././././.
’ .#/.#/#./../../../..
‘ .#/#./#./../../../..
" #.#/#.#/.../.../.../.../...
“ .#.#/#.#./#.#./..../..../..../....
” .#.#/.#.#/#.#./..../..../..../....
· ./././#/././.
• ../../##/##/../../..
… ...../...../...../...../...../...../#.#.#
= ..../..../####/..../####/..../....
× .../.../#.#/.#./#.#/.../...
& .##../#..#./#..#./.##../#.#.#/#..#./.##.#
# .#.#./.#.#./#####/.#.#./#####/.#.#./.#.#.
* .../#.#/.#./#.#/.../.../...
< ..#/.#./#../#../.#./..#/...
> #../.#./..#/..#/.#./#../...
@ .###./#...#/#.###/#.#.#/#.###/#..../.###.
_ ..../..../..../..../..../..../####
ª .##/#.#/.##/.../###/.../...
º .#./#.#/.#./.../###/.../...
° .#./#.#/.#./.../.../.../...
ı ././#/#/#/#/#
`.trim().split("\n").map((l) => [l[0], l.slice(2).split("/")]);
// acentos: duas linhas, encaixadas acima da minúscula ou da maiúscula
const MARKS = { "\u0301": [".#", "#."], "\u0300": ["#.", ".#"], "\u0302": [".#.", "#.#"], "\u0303": [".#.#", "#.#."], "\u0308": ["#.#", "..."] };

export function drawn(name) {
  const em = 11, map = new Map(DRAWN), blank = { adv: 5, loops: [] };
  const glyphs = [blank, ...CHARS.map((code) => {
    const [base, mark] = [...String.fromCodePoint(code).normalize("NFD")], rows = map.get(mark && base === "i" ? "ı" : base);
    if (code === 32) return { adv: 4, loops: [] };
    if (!rows) return blank;
    const w = rows[0].length, dots = new Set(), put = (x, y) => dots.add(`${x},${y}`);
    rows.forEach((r, i) => [...r].forEach((c, x) => { if (c === "#") put(x, 6 - i + 3); }));
    if (mark === "\u0327") { put(w >> 1, 2); put((w >> 1) - 1, 1); }
    else if (mark && MARKS[mark]) { const m = MARKS[mark], up = base === base.toUpperCase(), left = Math.max(0, Math.ceil((w - m[0].length) / 2)); m.forEach((r, i) => [...r].forEach((c, x) => { if (c === "#") put(left + x, (up ? 12 : 10) - i); })); }
    return { adv: w + 1, loops: trace((x, y) => dots.has(`${x},${y}`), 12, 16).map((l) => l.map(([x, y]) => [x, y - 3])) };
  })];
  return pack(glyphs, em, name);
}

export async function shrink(family, weight, em, name, cut = 105) {
  const css = `${weight} ${em}px "${family}"`;
  await document.fonts.load(css);
  const c = document.createElement("canvas"), W = em * 3, H = em * 3, base = em * 2;
  c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  const glyphs = [{ adv: em, loops: [] }, ...CHARS.map((code) => {
    const ch = String.fromCodePoint(code);
    g.clearRect(0, 0, W, H); g.font = css; g.fillStyle = "#fff"; g.fillText(ch, 4, base);
    const d = g.getImageData(0, 0, W, H).data, on = (x, y) => d[((base - 1 - y + em) * W + x) * 4 + 3] > cut;
    let last = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on(x, y)) last = Math.max(last, x);
    const adv = Math.max(Math.round(g.measureText(ch).width) + 1, last ? last - 4 + 2 : 0);
    return { adv, loops: trace(on, W, H).map((l) => l.map(([x, y]) => [x - 4, y - em])) };
  })];
  return pack(glyphs, em, name);
}

/** Monta o TTF: glyphs são [largura, contornos] na ordem de CHARS, com o vazio na frente. */
function pack(glyphs, em, name) {
  let xMin = 0, yMin = 0, xMax = 0, yMax = 0, maxP = 0, maxC = 0;
  const glyf = [], loca = [0], hmtx = [];
  for (const { adv, loops } of glyphs) {
    const pts = loops.flat(), xs = pts.map((p) => p[0] * U), ys = pts.map((p) => p[1] * U);
    hmtx.push(u16(adv * U), u16(pts.length ? Math.min(...xs) : 0));
    if (pts.length) {
      const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      xMin = Math.min(xMin, box[0]); yMin = Math.min(yMin, box[1]); xMax = Math.max(xMax, box[2]); yMax = Math.max(yMax, box[3]); maxP = Math.max(maxP, pts.length); maxC = Math.max(maxC, loops.length);
      let end = -1;
      const deltas = (v) => v.map((n, i) => u16(n - (i ? v[i - 1] : 0)));
      const b = bytes([u16(loops.length), ...box.map(u16), ...loops.map((l) => u16((end += l.length))), u16(0), ...pts.map(() => [8, 1]), ...deltas(xs), ...deltas(ys)]);
      while (b.length % 4) b.push(0);
      for (const v of b) glyf.push(v);
    }
    loca.push(glyf.length);
  }
  const n = glyphs.length, asc = Math.round(em * 1.0) * U, desc = -Math.round(em * 0.3) * U;
  // um trecho do cmap por sequência de códigos vizinhos
  const seg = []; CHARS.forEach((code, i) => { const s = seg.at(-1); if (s && s.end === code - 1) s.end = code; else seg.push({ start: code, end: code, delta: i + 1 - code }); });
  seg.push({ start: 0xffff, end: 0xffff, delta: 1 });
  const sc = seg.length, pow = 2 ** Math.floor(Math.log2(sc)), cmapLen = 16 + sc * 8;
  const names = [[1, name], [2, "Regular"], [4, name], [6, name.replaceAll(" ", "")]], strs = names.map(([, s]) => [...s].flatMap((ch) => [0, ch.charCodeAt(0)]));
  let so = 0;
  const table = {
    "OS/2": bytes([u16(4), u16(Math.round(em * 0.6) * U), u16(400), u16(5), u16(0), ...Array(10).fill(u16(U * 4)), u16(0), ...Array(10).fill([8, 0]), u32(3), u32(0), u32(0), u32(0), u32(0x20202020), u16(64), u16(32), u16(0x2212), u16(asc), u16(desc), u16(0), u16(asc), u16(-desc), u32(1), u32(0), u16(Math.round(em * 0.5) * U), u16(Math.round(em * 0.7) * U), u16(0), u16(32), u16(1)]),
    cmap: bytes([u16(0), u16(1), u16(3), u16(1), u32(12), u16(4), u16(cmapLen), u16(0), u16(sc * 2), u16(pow * 2), u16(Math.log2(pow)), u16((sc - pow) * 2), ...seg.map((s) => u16(s.end)), u16(0), ...seg.map((s) => u16(s.start)), ...seg.map((s) => u16(((s.delta % 65536) + 65536) % 65536)), ...seg.map(() => u16(0))]),
    glyf,
    head: bytes([u32(0x10000), u32(0x10000), u32(0), u32(0x5f0f3cf5), u16(3), u16(em * U), u32(0), u32(0), u32(0), u32(0), u16(xMin), u16(yMin), u16(xMax), u16(yMax), u16(0), u16(em), u16(2), u16(1), u16(0)]),
    hhea: bytes([u32(0x10000), u16(asc), u16(desc), u16(0), u16(Math.max(...glyphs.map((x) => x.adv)) * U), u16(xMin), u16(0), u16(xMax), u16(1), ...Array(6).fill(u16(0)), u16(0), u16(n)]),
    hmtx: bytes(hmtx), loca: bytes(loca.map(u32)),
    maxp: bytes([u32(0x10000), u16(n), u16(maxP), u16(maxC), u16(0), u16(0), u16(2), ...Array(8).fill(u16(0))]),
    name: [...bytes([u16(0), u16(names.length), u16(6 + names.length * 12), ...names.flatMap(([id], i) => { const r = [u16(3), u16(1), u16(0x409), u16(id), u16(strs[i].length), u16(so)]; so += strs[i].length; return r; })]), ...strs.flat()],
    post: bytes([u32(0x30000), u32(0), u16(-U), u16(U), u32(0), u32(0), u32(0), u32(0), u32(0)]),
  };
  const sum = (b) => { let s = 0; for (let i = 0; i < b.length; i += 4) s = (s + (((b[i] ?? 0) << 24) >>> 0) + ((b[i + 1] ?? 0) << 16) + ((b[i + 2] ?? 0) << 8) + (b[i + 3] ?? 0)) % 2 ** 32; return s; };
  const tags = Object.keys(table), tp = 2 ** Math.floor(Math.log2(tags.length)), dir = [u32(0x10000), u16(tags.length), u16(tp * 16), u16(Math.log2(tp)), u16((tags.length - tp) * 16)], body = [];
  let off = 12 + tags.length * 16, headAt = 0;
  for (const tag of tags) {
    const b = table[tag];
    if (tag === "head") headAt = off;
    dir.push(...[...tag].map((ch) => [8, ch.charCodeAt(0)]), u32(sum(b)), u32(off), u32(b.length));
    for (const v of b) body.push(v);
    while (body.length % 4) body.push(0);
    off = 12 + tags.length * 16 + body.length;
  }
  const file = new Uint8Array([...bytes(dir), ...body]);
  new DataView(file.buffer).setUint32(headAt + 8, (0xb1b0afba - sum(file) + 2 ** 32) % 2 ** 32);
  return file.buffer;
}

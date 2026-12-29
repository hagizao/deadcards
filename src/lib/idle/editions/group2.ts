import { TAU, cos, fade, loop, rnd, sin, type Edition, type Kit } from "./kit";

/** Skins 12 a 22, na ordem do guia em docs/idle-herois.md. */

const tomb = ({ px, disc }: Kit, u: number, w: number, h: number, c: string, lit: string) => { px(u - w / 2, -h, w, h, c); disc(u, -h, w / 2, w / 2, c); px(u - w / 2, -h, 1, h, lit); px(u - 1, -h + 1, 3, 8, lit); px(u - 3, -h + 3, 7, 2, lit); };
export const graves: Edition = {
  c: ["#9aff5a", "#e8ffc0", "#2a2436"], wear: { top: "#e8e4f0", sleeves: "#3a2a5a", legs: "#241a38", detail: "#c8ff9a", hat: "#9aff5a" }, body: "ghost", flow: "up", motes: 6,
  mote: [".www.", "wkwkw", "wwwww", ".w.w."],
  // cemitério: lápides e a mão do lich, enorme, saindo da terra
  back(k) {
    const { t, R, H, A, B, disc, line, glow, px } = k, open = sin(t * 1.5) * 0.12;
    glow(0, -H * 0.5, R + 18, A, 0.42);
    px(-7, -H * 0.5, 15, H * 0.5, "#4a6a3e"); px(-7, -H * 0.5, 3, H * 0.5, "#6a9454"); disc(0, -H * 0.58, R * 0.58, H * 0.16, "#4a6a3e");
    [-1.08, -0.62, -0.1, 0.42].forEach((q, i) => { const a = q - Math.PI / 2 + 0.33 + (q + 0.33) * open, l = H * [0.36, 0.46, 0.5, 0.44][i], u = q * R * 0.42 + 4, v = -H * 0.64, m = [u + cos(a) * l * 0.6, v + sin(a) * l * 0.6], n = [m[0] + cos(a + 0.24 + open) * l * 0.5, m[1] + sin(a + 0.24 + open) * l * 0.5]; line(u, v, m[0], m[1], "#5a7e48", 1, 5); line(m[0], m[1], n[0], n[1], "#6a9454", 1, 4); disc(m[0], m[1], 3, 3, "#84b066"); px(n[0] - 1, n[1] - 4, 3, 5, B); });
    line(R * 0.4, -H * 0.5, R * 0.86, -H * 0.72, "#4c6844", 1, 5); px(R * 0.86, -H * 0.78, 3, 5, B);
    tomb(k, -R * 0.92, 14, 17, "#4a465a", "#8a86a0"); tomb(k, R * 0.92, 12, 13, "#4a465a", "#8a86a0");
    for (let i = 0; i < 8; i++) disc(-R + i * (R / 3.5), 0, 6, 3, "#2a1f24");
    for (let i = 0; i < 4; i++) { const p = loop(t, 2.2, i / 4); disc((i % 2 ? 1 : -1) * R * 0.75, -12 - p * H * 0.6, 3 - p * 2, 4 - p * 2, A, fade(p) * 0.7); }
  },
};

export const talon: Edition = {
  c: ["#4ae0a0", "#e0fff0", "#14453a"], wear: { top: "#1f6a5a", detail: "#e0fff0", legs: "#1a2f38", sleeves: "#2c3a44", hair: "#b8ffe0", shoes: "#14303a" }, body: "runes", flow: "fall", motes: 6,
  mote: ["..ab", ".aab", "aab.", "ab..", "c..."],
  // Rohan em tamanho de guardião, abrindo as asas atrás dele
  back({ t, R, H, A, B, C, disc, line, glow, px, poly }) {
    const y = -H * 0.86, flap = sin(t * 1.5) * 4;
    glow(0, y + 8, R + 22, A, 0.5);
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -0.95 + i * 0.27, l = R * (1.32 - i * 0.09); line(s * 7, y + 12, s * (7 + cos(a) * l * 0.92), y + 12 + sin(a) * l * 0.9 - flap * (1 - i / 7), i % 2 ? C : "#1f6a52", 1, 5); line(s * 9, y + 12, s * (7 + cos(a) * l * 0.92), y + 12 + sin(a) * l * 0.9 - flap * (1 - i / 7), A, 0.8); }
    disc(0, y + 16, 13, 17, C); disc(0, y, 13, 11, "#1f6a52"); for (const s of [-1, 1]) poly([[s * 12, y - 2], [s * 13, y - 15], [s * 3, y - 8]], "#1f6a52");
    const blink = loop(t, 4) > 0.95 ? 0.2 : 1; for (const s of [-1, 1]) { disc(s * 6, y - 1, 5, 5 * blink, B); disc(s * 6, y - 1, 2, 3 * blink, "#0c2a20"); } px(-1, y + 2, 3, 4, "#ffc85a");
  },
};

export const haze: Edition = {
  c: ["#ffb03a", "#fff0b8", "#181420"], wear: { top: "#e8e4ee", sleeves: "#2a2438", detail: "#ffb03a", legs: "#3a2c58", hair: "#5a3a98", hat: "#fff0b8", shoes: "#ffb03a" }, body: "ink", flow: "up", motes: 5,
  mote: ["....b", "...b.", "a.b..", ".a...", "a.a.."],
  // o pesadelo: um olho dourado se abre dentro da fumaça
  back({ t, R, H, A, B, C, disc, hoop, glow, poly, px }) {
    const y = -H * 0.72, wake = Math.min(1, Math.max(0.1, 1.05 + sin(t * 1.1) * 1.05)), w = R * 1.08, h = R * 0.52 * wake, look = sin(t * 0.6) * 4;
    for (let i = 0; i < 16; i++) { const q = (i / 16) * TAU + t * 0.25, r = R * (0.72 + 0.2 * sin(t * 0.8 + i * 1.7)); disc(cos(q) * r, y + 6 + sin(q) * r * 0.86, 9 + (i % 3) * 2, 8 + (i % 3) * 2, i % 2 ? C : "#2e2444", 0.8); }
    glow(0, y, R + 14, A, 0.45 * wake);
    const lid = (k: number): [number, number][] => Array.from({ length: 17 }, (_, i) => { const u = -w + (i / 16) * w * 2; return [u, y + k * h * (1 - (u / w) ** 2)]; });
    poly([...lid(-1.12), ...lid(1.12).reverse()], "#0c0812"); poly([...lid(-0.92), ...lid(0.92).reverse()], A);
    disc(look, y, h * 0.92, h * 0.92, "#c86a1a"); hoop(look, y, h * 0.92, h * 0.92, B); px(look - 2, y - h * 0.85, 4, h * 1.7, "#0c0812");
    for (let i = 0; i < 7; i++) { const p = loop(t, 3, i / 7); disc((i % 2 ? 1 : -1) * R * (0.5 + rnd(i) * 0.5), -p * H * 0.5, 7 * (1 - p) + 2, 4, "#2e2444", fade(p) * 0.8); }
  },
};

export const holliday: Edition = {
  c: ["#ff9a4a", "#ffe6a8", "#7a2a44"], wear: { top: "#f0e4cc", sleeves: "#24344e", hat: "#f4ead2", legs: "#24344e", detail: "#ffc84a", hair: "#a8502a", shoes: "#8a3a24" }, body: "shine", flow: "orbit", motes: 4,
  mote: ["..a..", "aabaa", ".aba.", ".a.a."],
  // pôr do sol no deserto, com cacto e poeira
  back({ t, R, H, A, B, C, disc, px, glow, poly }) {
    const y = -H * 0.5, r = R * 1.04;
    glow(0, y, R + 22, A, 0.5); disc(0, y, r, r, A);
    for (let i = 0; i < 6; i++) { const h = 1 + i * 0.7; px(-r, y + i * r * 0.17 + 2 + sin(t + i), r * 2 + 1, h, C, 0.85); }
    disc(0, y - r * 0.4, r * 0.6, r * 0.36, B, 0.6);
    poly([[-R - 8, 1], [-R - 6, -12], [-R * 0.7, -12], [-R * 0.6, -6], [-R * 0.3, -5], [0, 1]], "#5a2038"); poly([[R + 8, 1], [R + 5, -16], [R * 0.72, -16], [R * 0.62, -7], [R * 0.2, 1]], "#6e2a3c");
    for (const [u, h] of [[-R * 0.84, 30], [R * 0.98, 24]] as const) { px(u - 2, -h, 5, h, "#1f3a34"); px(u - 2, -h, 1, h, "#4a7a58"); px(u - 8, -h * 0.72, 3, h * 0.3, "#1f3a34"); px(u - 8, -h * 0.48, 7, 3, "#1f3a34"); px(u + 6, -h * 0.86, 3, h * 0.3, "#1f3a34"); px(u + 2, -h * 0.62, 7, 3, "#1f3a34"); }
    for (let i = 0; i < 6; i++) { const p = loop(t, 3.6, i / 6); px(-R - 6 + p * (R * 2 + 12), -2 - (i % 3) * 3, 5, 1, B, fade(p) * 0.7); }
  },
};

export const infernus: Edition = {
  c: ["#ff5a1e", "#ffe070", "#6a1410"], wear: { top: "#ffd86a", sleeves: "#2a1418", skin: "#3a1420", legs: "#1c1014", detail: "#ffe070", hat: "#1c1014", shoes: "#ff5a1e" }, body: "lava", flow: "up", motes: 9,
  mote: ["b.", "ab", "aa"],
  // parede de fogo em três camadas, com um demônio de chama no alto
  back({ t, R, H, A, B, px, glow, line }) {
    glow(0, -H * 0.4, R + 26, A, 0.6);
    for (const s of [-1, 1]) { const f = sin(t * 5) * 1.5; line(s * R * 0.3, -H * 0.84, s * R * 0.66, -H * 0.98, "#ff7a2a", 1, 5); line(s * R * 0.66, -H * 0.98, s * R * 0.72, -H * 1.2 + f, "#ffa02e", 1, 4); line(s * R * 0.72, -H * 1.2 + f, s * R * 0.58, -H * 1.34 + f, B, 1, 2); }
    // cada língua de fogo sobe num ritmo, e a ponta afina
    for (const [c, scale, n, sp] of [["#8a1c12", 1.12, 7, 4], [A, 0.94, 7, 5.5], ["#ffa02e", 0.7, 6, 7], [B, 0.4, 5, 9]] as const) for (let i = 0; i < n; i++) { const q = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, u = q * R * 0.94, h = H * scale * (1 - q * q * 0.36) * (0.8 + 0.2 * sin(t * sp + i * 2.3)), w = (R * 1.5) / n; for (let v = 0; v < h; v += 1) { const p = v / h, l = w * Math.pow(1 - p, 0.7) * (0.9 + 0.1 * sin(v * 0.5 + t * sp)); px(u - l + sin(v * 0.18 - t * sp + i) * 3 * p, -v, l * 2, 1, c, 0.96); } }
  },
  front({ t, R, px, A, B }) { for (let u = -R; u <= R; u += 3) { const h = 3 + 4 * Math.abs(sin(t * 8 + u * 0.7)); px(u, -h + 2, 3, h, A, 0.75); px(u + 1, -h / 2 + 2, 1, h / 2, B, 0.9); } },
};

const FLOWER = [".bb.bb.", "bbbbbbb", ".bwwwb.", "bbwawbb", ".bwwwb.", "bbbbbbb", ".bb.bb."];
export const ivy: Edition = {
  c: ["#6ad04a", "#ff9ad0", "#2a5a2e"], wear: { skin: "#f0e4f0", sleeves: "#ff9ad0", legs: "#3a8a48", hat: "#ff9ad0", shoes: "#c86aa0", detail: "#2a5a2e" }, body: "dapple", flow: "fall", motes: 7,
  mote: [".bb", "bbb", "bb."],
  // arco de trepadeiras que floresce
  back({ t, R, H, A, C, hoop, art, glow, line, px }) {
    glow(0, -H * 0.55, R + 16, A, 0.4);
    for (const [d, c, w] of [[0, "#2f7036", 5], [-1, "#4fa04a", 2]] as const) hoop(0, -2, R + d, H * 1.02 + d, c, 1, w, Math.PI, TAU);
    for (let i = 0; i < 24; i++) { const q = Math.PI * (1 + i / 23), s = i % 2 ? 1 : -1, u = cos(q) * (R + s * 4), v = -2 + sin(q) * (H * 1.02 + s * 4) + sin(t * 2 + i) * 0.8; px(u - 2, v - 1, 4, 3, i % 3 ? A : "#8ae86a"); px(u - 1, v - 2, 2, 5, i % 3 ? A : "#8ae86a"); }
    for (const [i, q] of [0.06, 0.24, 0.5, 0.76, 0.94].entries()) { const n = Math.PI * (1 + q); art(cos(n) * R, -2 + sin(n) * H * 1.02 + sin(t * 1.4 + i) * 0.8, FLOWER); }
    for (let i = 0; i < 12; i++) { const u = -R + (i / 11) * R * 2, h = 5 + rnd(i) * 8, w = sin(t * 1.8 + i) * 2; line(u, 0, u + w, -h, i % 2 ? A : C, 1, 2); }
  },
  front({ t, R, A, line, px }) { for (let i = 0; i < 7; i++) { const u = -R + (i / 6) * R * 2; line(u, 3, u + sin(t * 1.8 + i) * 1.5, -2 - rnd(i) * 3, A, 1); if (i % 3 === 0) px(u - 1, -4, 3, 3, "#ffd0ea"); } },
};

export const kelvin: Edition = {
  c: ["#7adcff", "#f0fcff", "#2a6ab0"], wear: { top: "#f0f8ff", legs: "#5a9ad0", detail: "#7adcff", hat: "#d0f4ff", skin: "#7ab8e8", shoes: "#2a6ab0" }, body: "frost", flow: "fall", motes: 9,
  mote: [".b.b.", "b.b.b", ".bbb.", "b.b.b", ".b.b."],
  // muralha de cristais de gelo com a aurora acima
  back({ t, R, H, A, B, C, px, poly, glow, line }) {
    for (let u = -R - 4; u < R + 4; u += 2) { const m = -H * 0.92 + sin(u * 0.13 + t * 0.9) * 6, h = 15 + sin(u * 0.3 - t * 1.3) * 7; for (let q = 0; q < h; q += 2) px(u, m - q, 2, 2, q < 5 ? "#8affc8" : "#6ab0ff", 0.65 * (1 - q / h) * Math.min(1, (R + 4 - Math.abs(u)) / 11)); }
    glow(0, -H * 0.4, R + 16, A, 0.45);
    for (const [q, h, w, tilt] of [[-0.95, 0.52, 9, -7], [0.98, 0.58, 9, 8], [-0.62, 0.84, 12, -6], [0.6, 0.9, 12, 5], [-0.2, 1.02, 12, -2], [0.25, 0.96, 10, 3]] as const) { const u = q * R, y = -H * h; poly([[u - w / 2, 0], [u - w / 2 + tilt, y + 9], [u + tilt, y], [u + w / 2 + tilt, y + 9], [u + w / 2, 0]], C); poly([[u - w / 2, 0], [u - w / 2 + tilt, y + 9], [u + tilt, y], [u + tilt * 0.6, 0]], A, 0.9); line(u - w / 4, -3, u - w / 4 + tilt, y + 10, B, 0.9); }
    for (let i = 0; i < 6; i++) { const a = sin(t * 2.5 + i * 2); if (a > 0) { const u = (rnd(i) - 0.5) * R * 2, v = -rnd(i + 4) * H; px(u - 2, v, 5, 1, "#ffffff", a); px(u, v - 2, 1, 5, "#ffffff", a); } }
  },
  front({ R, A, B, poly, line }) { for (const [q, h] of [[-0.9, 9], [-0.55, 6], [0.62, 7], [0.95, 10]] as const) { const u = q * R; poly([[u - 3, 3], [u, -h], [u + 4, 3]], A); line(u - 1, 2, u, -h + 1, B); } },
};

export const geist: Edition = {
  c: ["#5affa0", "#f0ffe8", "#143a34"], wear: { top: "#3a1440", legs: "#20101f", detail: "#5affa0", hair: "#1c141f", hat: "#ff5a8a", skin: "#f6e4dc", shoes: "#5affa0" }, body: "ghost", flow: "fall", motes: 6,
  mote: [".cc", "acc", "aa."],
  // espelho antigo com o espírito olhando de dentro
  back({ t, R, H, A, B, C, disc, hoop, glow, px, art }) {
    const y = -H * 0.6, w = R * 0.94, h = H * 0.56;
    glow(0, y, R + 18, A, 0.45); disc(0, y, w + 3, h + 3, "#4a3418"); hoop(0, y, w + 2, h + 2, "#d8a850", 1, 2); disc(0, y, w - 1, h - 1, C); disc(-w * 0.2, y - h * 0.1, w * 0.62, h * 0.7, "#1f5a4c", 0.7);
    const f = sin(t * 1.1) * 3; for (const s of [-1, 1]) { disc(s * w * 0.56 + f, y - h * 0.16, 4, 3, A); px(s * w * 0.56 + f, y - h * 0.16, 2, 2, B); }
    for (let i = 0; i < 17; i++) { const u = -w * 0.62 + (i / 16) * w * 1.24 + f, v = y + h * 0.32 + (1 - ((i - 8) / 8) ** 2) * 7; px(u, v, 2, i % 2 ? 4 : 2, A, 0.9); }
    for (let i = 0; i < 3; i++) { const p = loop(t, 3.2, i / 3), u = -w + p * w * 2; for (let v = -h; v < h; v += 1) if ((u - v * 0.4) ** 2 / w ** 2 + (v / h) ** 2 < 0.88) px(u - v * 0.4, y + v, 2, 1, B, 0.22 * fade(p)); }
    for (const [u, v] of [[0, y - h - 4], [-w * 0.74, y + h * 0.78], [w * 0.74, y + h * 0.78]]) art(u, v, [".aaa.", "aabaa", "abcba", "aabaa", ".aaa."]);
  },
};

export const lash: Edition = {
  c: ["#ffd23a", "#fff6c8", "#1f4ab8"], wear: { top: "#ffd23a", detail: "#1f4ab8", legs: "#1f4ab8", shoes: "#f4ece0", hair: "#e84a2a" }, body: "shine", flow: "fall", motes: 9,
  mote: ["ab", "ba"],
  // ringue de campeão: cordas, refletores e o cinturão no alto
  back({ t, R, H, A, B, C, px, poly, glow, disc, hoop }) {
    for (const [i, s] of [-1, 1].entries()) { const u = s * R * 0.95, to = -s * 6 + sin(t * 1.2 + i * 2) * 10; poly([[u - 2, -H * 1.1], [u + 2, -H * 1.1], [to + 13, 0], [to - 13, 0]], B, 0.24); disc(u, -H * 1.1, 4, 3, "#ffffff"); glow(u, -H * 1.1, 14, B, 0.8); }
    for (const s of [-1, 1]) { px(s * (R + 2) - 3, -H * 0.62, 6, H * 0.62, "#23202c"); px(s * (R + 2) - 3, -H * 0.62, 6, 5, s < 0 ? "#e84a2a" : C); px(s * (R + 2) - 3, -H * 0.36, 6, 4, "#f0ece4"); }
    [0.56, 0.36, 0.16].forEach((q, i) => { const dip = sin(t * 5 + i) * 0.8; for (let n = -10; n <= 10; n++) px((n / 10) * (R + 1) - 1, -H * q + (1 - (n / 10) ** 2) * (2 + dip), (R + 1) / 10 + 1, 2, ["#e84a2a", "#f0ece4", C][i]); });
    const y = -H * 0.98; px(-R * 0.72, y - 3, R * 1.44, 7, "#3a2430"); disc(0, y, 11, 9, "#b87a1a"); disc(0, y, 9, 7, A); hoop(0, y, 6, 5, "#b87a1a"); px(-1, y - 3, 3, 6, "#ffffff"); for (const s of [-1, 1]) { disc(s * R * 0.52, y, 5, 5, A); px(s * R * 0.52 - 1, y - 2, 2, 3, B); }
  },
};

const cog = ({ hoop, px, disc, line }: Kit, u: number, v: number, r: number, q: number, c: string, dark: string) => { disc(u, v, r, r, c); hoop(u, v, r, r, dark); for (let i = 0; i < 8; i++) { const a = q + (i / 8) * TAU; px(u + cos(a) * (r + 2) - 2, v + sin(a) * (r + 2) - 2, 4, 4, c); if (i < 4) line(u - cos(a) * r * 0.7, v - sin(a) * r * 0.7, u + cos(a) * r * 0.7, v + sin(a) * r * 0.7, dark, 0.7); } disc(u, v, r * 0.3, r * 0.3, dark); };
export const mcginnis: Edition = {
  c: ["#ffb02e", "#7affb0", "#5a3a1c"], wear: { top: "#f0a02a", detail: "#7affb0", legs: "#3a3244", hat: "#7affb0", hair: "#c84a2a", shoes: "#2a2430" }, body: "circuit", flow: "up", motes: 6,
  mote: [".aa.", "a..a", "a..a", ".aa."],
  // a oficina: engrenagens que se encaixam e duas torretas vigiando
  back(k) {
    const { t, R, H, A, B, C, px, glow, disc, line } = k;
    glow(0, -H * 0.55, R + 16, A, 0.4);
    cog(k, 0, -H * 0.66, R * 0.62, t * 0.5, "#a8702a", C); cog(k, -R * 0.86, -H * 0.94, R * 0.27, -t * 1.1, "#8a8494", "#3a3644"); cog(k, R * 0.88, -H * 0.9, R * 0.3, -t, A, C);
    for (const s of [-1, 1]) { const u = s * R * 0.92, aim = sin(t * 1.3 + s) * 3; for (const q of [-7, -2, 3, 8]) line(u, -10, u + q, 0, "#3a3644", 1, 2); px(u - 6, -20, 13, 11, "#d8942a"); px(u - 6, -20, 13, 2, "#ffd88a"); px(u - 2, -17, 5, 5, "#1c2a26"); px(u - 1, -16, 3, 3, B, 0.6 + 0.4 * sin(t * 6)); px(u + s * 6 - (s < 0 ? 8 : 0), -16 + aim * 0.3, 9, 3, "#3a3644"); disc(u, -22, 3, 2, "#c83a2e"); }
    for (let i = 0; i < 4; i++) { const p = loop(t, 0.7, i / 4); px(R * 0.5 + p * 12, -H * 0.72 + p * p * 20 - i * 2, 2, 1, "#fff0a8", 1 - p); }
  },
};

const BAT = [["a.......a", "aa.aaa.aa", ".aaabaaa.", "..a.a.a.."], ["..a.a.a..", ".aaaaaaa.", "aaaabaaaa", "a...a...a"]];
export const mina: Edition = {
  c: ["#c81e3c", "#ffb8b8", "#1c0c18"], wear: { top: "#f4e8ea", sleeves: "#8a1028", legs: "#5a0c20", hair: "#f0e8f0", detail: "#ffd06a", shoes: "#c81e3c", hat: "#ffb8b8" }, body: "ink", flow: "fall", motes: 4,
  mote: ["aa.aa", "aaaaa", ".aaa.", "..a.."],
  // a lua vermelha no vitral do castelo, com os morcegos passando
  back({ t, R, H, A, B, C, disc, hoop, glow, art, poly, px }) {
    const y = -H * 0.64, r = R * 0.98;
    glow(0, y, R + 24, A, 0.6); disc(0, y, r, r, "#a81830"); disc(-r * 0.16, y - r * 0.14, r * 0.74, r * 0.74, "#d83a4a"); for (const [u, v, n] of [[-0.5, -0.4, 4], [0.56, 0.1, 5], [0.42, -0.6, 3], [-0.62, 0.3, 3]]) disc(u * r, y + v * r, n, n, "#8a1028", 0.7); hoop(0, y, r, r, B, 0.7);
    for (const [u, h, w] of [[-0.98, 24, 9], [-0.7, 34, 7], [0.76, 30, 8], [1.02, 21, 9]] as const) { px(u * R - w / 2, -h, w, h, C); poly([[u * R - w / 2 - 1, -h], [u * R, -h - 12], [u * R + w / 2 + 1, -h]], C); px(u * R - 1, -h + 5, 2, 4, "#ffc85a", 0.7 + 0.3 * sin(t * 4 + u * 9)); } px(-R - 6, -9, R * 2 + 12, 9, C, 0.95);
    for (let i = 0; i < 5; i++) { const p = loop(t, 4.2, i / 5); art(-R - 8 + p * (R * 2 + 16), y - r * 0.5 + sin(p * 9 + i * 2) * 9 + i * 5, BAT[Math.floor(t * 9 + i) % 2].map((n) => n.replaceAll("a", "k").replaceAll("b", "a")), fade(p)); }
  },
};

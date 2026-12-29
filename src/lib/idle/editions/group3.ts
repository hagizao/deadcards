import { TAU, cos, fade, loop, rnd, sin, type Edition, type Kit } from "./kit";

/** Skins 23 a 33, na ordem do guia em docs/idle-herois.md. */

export const mirage: Edition = {
  c: ["#f0b85a", "#ffeab8", "#8a2a5a"], wear: { top: "#f4e8d0", legs: "#1f5a68", detail: "#f0b85a", shoes: "#8a2a5a", hair: "#3a1f2a" }, body: "dapple", flow: "swirl", motes: 7,
  mote: [".a.a.", "abbba", ".bcb.", "abbba", ".a.a."],
  // tornado de areia com os olhos do djinn no alto
  back({ t, R, H, A, B, C, px, glow, disc, hoop }) {
    glow(0, -H * 0.5, R + 16, A, 0.4);
    // anéis de areia empilhados: finos no chão, largos no alto, cada um puxado para um lado
    for (let v = 0; v < H * 1.02; v += 3) { const p = v / (H * 1.02), w = R * (0.22 + p ** 1.5 * 0.92), u = sin(t * 2.4 + p * 6) * (6 - p * 2), q = t * 6 + v * 0.5; disc(u, -v, w, 3 + p * 3, ["#7a4e24", "#a8763a", "#c8924a"][(v / 3) % 3], 0.94); hoop(u, -v, w, 3 + p * 3, A, 0.9, 1, 0.1, Math.PI - 0.1); hoop(u, -v, w * 0.96, 3 + p * 3, B, 1, 1, (((q % Math.PI) + Math.PI) % Math.PI) * 0.8, (((q % Math.PI) + Math.PI) % Math.PI) * 0.8 + 0.7); }
    disc(sin(t * 2.4 + 6) * 4, -H * 1.02, R * 1.06, 5, "#4a2c18", 0.9);
    const y = -H * 0.8; for (const s of [-1, 1]) { disc(s * R * 0.5 + 2, y, 7, 4, C); px(s * R * 0.5, y - 1, 5, 2, "#ff8ac8"); glow(s * R * 0.5 + 2, y, 9, "#ff8ac8", 0.5); }
    for (let i = 0; i < 8; i++) { const p = loop(t, 1.4, i / 8); disc((i % 2 ? 1 : -1) * p * (R + 6), -1, 6 * (1 - p) + 2, 3, "#d8a860", (1 - p) * 0.8); }
  },
  front({ t, R, H, B, px }) { for (let i = 0; i < 7; i++) { const q = t * 5 + i * 0.9, v = -(i / 7) * H; if (sin(q) > 0) px(cos(q) * R * (0.4 + (i / 7) * 0.7) - 4, v, 8, 1, B, 0.8); } },
};

export const moKrill: Edition = {
  c: ["#b06aff", "#f0d0ff", "#2e1a4a"], wear: { top: "#5a3a8a", legs: "#24183a", hat: "#ffb84a", skin: "#c8b8e0", detail: "#ffb84a" }, body: "frost", flow: "up", motes: 6,
  mote: ["..b..", ".bab.", "baaab", ".aca.", "..c.."],
  // boca de mina forrada de cristais, com o lampião balançando
  back({ t, R, H, A, B, C, px, poly, glow, line, disc }) {
    disc(0, -H * 0.46, R * 0.98, H * 0.5, "#120a1c", 0.95); glow(0, -H * 0.5, R + 10, A, 0.4);
    for (const s of [-1, 1]) { px(s * R * 0.92 - 3, -H * 0.94, 7, H * 0.94, "#5a3a22"); px(s * R * 0.92 - 3, -H * 0.94, 2, H * 0.94, "#8a5e38"); } px(-R - 6, -H * 1.02, R * 2 + 12, 7, "#6a4628"); px(-R - 6, -H * 1.02, R * 2 + 12, 1, "#a87848");
    for (const [q, h, w, tilt] of [[-1.04, 20, 8, -6], [-0.76, 31, 9, -3], [0.78, 34, 9, 4], [1.06, 22, 8, 6], [0.55, 18, 7, 1], [-0.52, 17, 7, 1]] as const) { const u = q * R; poly([[u - w / 2, 1], [u - w / 2 + tilt, -h + 6], [u + tilt, -h], [u + w / 2 + tilt, -h + 6], [u + w / 2, 1]], A); poly([[u, 1], [u + tilt, -h], [u + w / 2 + tilt, -h + 6], [u + w / 2, 1]], C, 0.75); line(u - w / 4, -2, u - w / 4 + tilt, -h + 7, B, 0.6 + 0.4 * sin(t * 2 + q * 9)); }
    const sw = sin(t * 1.7) * 4; line(R * 0.5, -H * 1.02 + 7, R * 0.5 + sw, -H * 0.82, "#2a1f24"); px(R * 0.5 + sw - 2, -H * 0.82, 5, 6, "#ffc85a"); glow(R * 0.5 + sw, -H * 0.82 + 3, 18, "#ffb84a", 0.75);
  },
};

export const harrow: Edition = {
  c: ["#ff5a6e", "#e8fff8", "#1f6a68"], wear: { top: "#1f2a38", hat: "#ff5a6e", detail: "#ff5a6e", hair: "#e8e0e8", legs: "#141c28", shoes: "#ff5a6e" }, body: "pulse", flow: "up", motes: 6,
  mote: [".aa.", "abba", "abba", ".aa."],
  // a ala de possessões: monitor com o batimento e dois frascos ligados por tubos
  back({ t, R, H, A, B, C, px, glow, line, disc, hoop }) {
    const y = -H * 1.04, h = H * 0.62, w = R * 0.98;
    glow(0, y + h / 2, R + 18, "#4affd0", 0.35); px(-w - 2, y - 2, w * 2 + 4, h + 4, "#d8e4e6"); px(-w - 2, y + h, w * 2 + 4, 2, "#8a9aa4"); px(-w, y, w * 2, h, "#0c2426");
    for (let i = 1; i < 6; i++) px(-w, y + (i * h) / 6, w * 2, 1, C, 0.5); for (let u = -w + 6; u < w; u += 8) px(u, y, 1, h, C, 0.4);
    const head = loop(t, 2) * w * 2, wave = (u: number) => { const q = (((u + w) % 26) + 26) % 26; return q < 12 ? 0 : q < 15 ? -(q - 12) * 4 : q < 19 ? -12 + (q - 15) * 6 : q < 22 ? 12 - (q - 19) * 4 : 0; };
    for (let u = -w; u < w; u++) { const d = (((head - (u + w)) % (w * 2)) + w * 2) % (w * 2), a = 1 - d / (w * 1.7), v = y + h * 0.46; if (a > 0) line(u, v + wave(u), u + 1, v + wave(u + 1), "#6affd8", a, 2); }
    for (const s of [-1, 1]) { const u = s * (R + 2), fill = 0.5 + 0.3 * sin(t * 1.2 + s); px(u - 5, -26, 11, 26, "#c8e8e8", 0.4); px(u - 4, -25 * fill, 9, 25 * fill, s < 0 ? A : "#4ad8b0"); hoop(u, -26, 5, 2, B); px(u - 4, -24, 1, 22, "#ffffff", 0.8); px(u - 5, -1, 11, 2, "#5a6a74"); for (let i = 0; i < 3; i++) { const p = loop(t, 1.8, i / 3); disc(u - 2 + i * 2, -2 - p * 22 * fill, 1, 1, "#ffffff", fade(p)); } line(u, -28, s * (w - 4), y + h, "#8aa0a8", 0.9, 2); }
  },
};

export const paige: Edition = {
  c: ["#ff6a4a", "#fff4d8", "#2a5a9a"], wear: { top: "#2a4a8a", legs: "#f0ead8", detail: "#ffc84a", hat: "#ff6a4a", shoes: "#8a2a3a" }, body: "runes", flow: "up", motes: 7,
  mote: ["bbbb", "bkkb", "bbbb", "bkbb"],
  // livro de dobraduras: o castelo e o dragão saltam das páginas
  back({ t, R, H, A, B, C, px, poly, line, glow, disc }) {
    glow(0, -H * 0.5, R + 18, B, 0.35);
    const tower = (u: number, w: number, h: number, c: string) => { px(u - w / 2, -h, w, h, c); for (let i = 0; i < w; i += 4) px(u - w / 2 + i, -h - 3, 2, 3, c); px(u - w / 2, -h, 1, h, "#ffffff", 0.5); poly([[u - w / 2 - 2, -h - 3], [u, -h - 15], [u + w / 2 + 2, -h - 3]], A); px(u - 1, -h + 6, 3, 5, C); line(u, -h - 15, u, -h - 20, "#5a3a2a"); const f = sin(t * 5 + u) > 0 ? 1 : 0; px(u + 1, -h - 20 + f, 6, 3, "#ffc84a"); };
    px(-R * 0.6, -H * 0.5, R * 1.2, H * 0.5, "#c8bca0"); tower(-R * 0.68, 12, H * 0.62, "#e8dcc0"); tower(R * 0.36, 11, H * 0.78, "#d8ccb0"); tower(-R * 0.16, 12, H * 0.86, "#e8dcc0");
    // o dragão de papel balança num fio
    const y = -H * 0.66 + sin(t * 1.8) * 3, u = R * 0.94, f = sin(t * 4) * 5; line(u - 9, y + 6, u - 3, y + 1, "#3a9a5a", 1, 3); line(u - 3, y + 1, u + 4, y + 4, "#3a9a5a", 1, 4); line(u + 4, y + 4, u + 9, y - 3, "#3a9a5a", 1, 3); px(u + 6, y - 7, 7, 5, "#4ab86a"); px(u + 11, y - 6, 1, 1, "#ffffff"); poly([[u - 2, y + 1], [u - 8, y - 9 - f], [u + 4, y + 1]], "#7ad88a"); poly([[u + 1, y + 2], [u + 1, y - 11 - f], [u + 6, y + 2]], "#7ad88a");
    if (loop(t, 2.4) < 0.4) for (let i = 0; i < 5; i++) { const p = loop(t, 0.5, i / 5); disc(u + 14 + p * 7, y - 4 + sin(i * 3) * 2, 1 + p * 2, 1 + p * 2, i % 2 ? A : "#ffc84a", 1 - p); }
    for (const s of [-1, 1]) { poly([[0, 1], [s * (R + 7), -5], [s * (R + 7), 0], [0, 6]], B); poly([[0, 6], [s * (R + 7), 0], [s * (R + 7), 2], [0, 8]], A); }
  },
};

export const paradox: Edition = {
  c: ["#4ac8ff", "#e8faff", "#c88a3a"], wear: { top: "#1f2a4a", sleeves: "#ff5a9a", detail: "#4ac8ff", legs: "#141a30", skin: "#0e1420", shoes: "#c88a3a", hat: "#e8faff" }, body: "scan", flow: "fall", motes: 6,
  mote: ["bbbbb", ".aaa.", "..a..", ".b.b.", "baaab"],
  // relógio gigante: os ponteiros correm, param e voltam
  back({ t, R, H, A, B, C, disc, hoop, line, glow, px }) {
    const y = -H * 0.62, r = R * 1.02, p = loop(t, 4), run = p < 0.6 ? p * 12 : p < 0.75 ? 7.2 : 7.2 - (p - 0.75) * 28.8;
    glow(0, y, R + 20, A, 0.45); disc(0, y, r, r, "#5a3818"); disc(0, y, r - 3, r - 3, "#101a34"); hoop(0, y, r - 1, r - 1, C, 1, 2); hoop(0, y, r - 6, r - 6, A, 0.45);
    for (let i = 0; i < 12; i++) { const q = (i / 12) * TAU; line(cos(q) * (r - 5), y + sin(q) * (r - 5), cos(q) * (r - (i % 3 ? 8 : 11)), y + sin(q) * (r - (i % 3 ? 8 : 11)), i % 3 ? A : B, 1, i % 3 ? 1 : 2); }
    const m = run - Math.PI / 2, h = run / 12 - 2.4; for (let i = 3; i > 0; i--) line(0, y, cos(m - i * 0.12) * (r - 7), y + sin(m - i * 0.12) * (r - 7), A, 0.22 * (4 - i)); line(0, y, cos(m) * (r - 7), y + sin(m) * (r - 7), B, 1, 2); line(0, y, cos(h) * r * 0.62, y + sin(h) * r * 0.62, C, 1, 3); disc(0, y, 3, 3, C);
    for (let i = 0; i < 14; i++) { const q = loop(t, 1.6, i / 14); px(-R - 1 + sin(i * 4) * 2, -H * 0.5 + q * H * 0.5, 1, 2, A, 0.8); px(R + 1 + sin(i * 3) * 2, -H * 0.5 + q * H * 0.5, 1, 2, A, 0.8); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) px(s * (R + 1) - (5 - i) * 1.6, -i, (5 - i) * 3.2, 1, A, 0.9);
  },
};

export const pocket: Edition = {
  c: ["#4ae0b0", "#fff0a0", "#1f3a30"], wear: { top: "#5a2a68", legs: "#2a3a4a", detail: "#4ae0b0", hair: "#e8c84a", shoes: "#2a1f30", skin: "#e8bc98" }, body: "dapple", flow: "up", motes: 9,
  mote: [".b.", "bwb", ".b."],
  // a criatura-sapo que mora na mala, com a isca de luz na testa
  back({ t, R, H, A, B, C, disc, hoop, glow, line, px, poly }) {
    const up = sin(t * 1.2) * 2, y = -H * 0.56 + up, r = R * 0.98, blink = loop(t, 3) > 0.94 ? 0.2 : 1;
    glow(0, y, R + 14, A, 0.35); poly([[-r * 0.8, y], [r * 0.8, y], [r * 0.98, 0], [-r * 0.98, 0]], "#27705a"); disc(0, y + 4, r, r * 0.62, "#2f8a6c"); disc(0, y + 14, r * 0.8, r * 0.34, "#8ad8a0", 0.7);
    for (const s of [-1, 1]) { disc(s * r * 0.64, y - r * 0.42, 9, 9, "#2f8a6c"); disc(s * r * 0.64, y - r * 0.44, 6, 6 * blink, B); px(s * r * 0.64 - 4 + sin(t) * 1.5, y - r * 0.44 - 1, 9, 3 * blink, "#1a1420"); for (const [u, v] of [[0.82, 0.3], [0.7, 0.55], [0.9, 0.6]]) disc(s * r * u, y + v * r * 0.6, 2, 2, C, 0.7); }
    hoop(0, y + 2, r * 0.86, r * 0.42, "#103024", 1, 2, 0.15, Math.PI - 0.15);
    const lx = R * 0.36 + sin(t * 1.5) * 4, ly = -H * 1.06 + cos(t * 1.9) * 2; line(0, y - r * 0.5, R * 0.16, ly - 3, "#2f8a6c", 1, 2); line(R * 0.16, ly - 3, lx, ly - 1, "#2f8a6c", 1, 2); disc(lx, ly + 3, 4, 4, B); disc(lx, ly + 3, 2, 2, "#ffffff"); glow(lx, ly + 3, 24, B, 0.75);
    px(-R - 5, -7, R * 2 + 10, 8, "#7a4a28"); px(-R - 5, -7, R * 2 + 10, 2, "#b07a44"); for (const u of [-R * 0.62, R * 0.62]) { px(u - 3, -8, 6, 6, "#ffc85a"); px(u - 1, -5, 2, 2, "#5a3418"); }
  },
};

const RAT = [["....aa..", ".aaaaak.", "aaaaaaab", "c.a..a.."], ["....aa..", ".aaaaak.", "caaaaaab", "..a.a..."]];
export const ratKing: Edition = {
  c: ["#ffc83a", "#fff0b0", "#8a1f3a"], wear: { top: "#f0eaf4", legs: "#5a1a30", hat: "#ffc83a" }, body: "shine", flow: "fall", motes: 6,
  mote: ["a.a.a", "aaaaa", "acaca"],
  // trono de Ratannia: encosto dourado, estandartes e súditos correndo
  back({ t, R, H, A, B, C, px, poly, disc, glow, hoop, line, art }) {
    const top = -H * 1.02, w = R * 0.56;
    glow(0, -H * 0.6, R + 16, A, 0.4);
    for (const s of [-1, 1]) { const u = s * R * 0.95, f = sin(t * 2.4 + s) * 2; px(u - 1, top - 2, 3, -top + 2, "#6a4a24"); disc(u, top - 3, 2, 2, A); poly([[u - 9, top + 3], [u + 9, top + 3], [u + 8 + f, top + H * 0.56], [u + f, top + H * 0.46], [u - 8 + f, top + H * 0.58]], C); px(u - 9, top + 3, 18, 2, A); disc(u + f / 2, top + H * 0.24, 4, 4, A); px(u - 3 + f / 2, top + H * 0.24 - 5, 2, 3, A); px(u + 2 + f / 2, top + H * 0.24 - 5, 2, 3, A); }
    poly([[-w, 0], [-w - 2, top + 13], [-w * 0.5, top + 5], [0, top + 1], [w * 0.5, top + 5], [w + 2, top + 13], [w, 0]], "#8a5a1a"); poly([[-w + 4, 0], [-w + 2, top + 15], [0, top + 6], [w - 2, top + 15], [w - 4, 0]], C); line(-w - 2, top + 13, 0, top + 1, A, 1, 2); line(0, top + 1, w + 2, top + 13, A, 1, 2);
    for (const s of [-1, 1]) { hoop(s * w * 0.9, top + 6, 6, 6, A, 1, 2); disc(s * w * 0.9, top + 6, 3, 3, "#e88aa0"); } px(-1, top - 7, 3, 7, A); disc(0, top - 7, 2, 2, B);
    for (let i = 0; i < 4; i++) { const p = loop(t, 3.6, i / 4); art(-R - 6 + p * (R * 2 + 12), -1 - (i % 2) * 2, RAT[Math.floor(t * 10 + i) % 2].map((n) => n.replaceAll("a", "k").replaceAll("b", "c")), fade(p), false); }
  },
};

export const rem: Edition = {
  c: ["#a8b8ff", "#fff4c0", "#2c2a5e"], wear: { top: "#fff0c8", hat: "#ffd86a", detail: "#6a5ad0", legs: "#4a3fa0", shoes: "#fff0c8" }, body: "stars", flow: "up", motes: 6,
  mote: ["bbbb", "..b.", ".b..", "bbbb"],
  // lua crescente com gorro de dormir, sobre uma cama de nuvens
  back({ t, R, H, B, C, disc, glow, px, poly, hoop, line }) {
    const y = -H * 0.72, r = R * 0.96;
    disc(0, -H * 0.56, R * 1.08, H * 0.56, C, 0.78); glow(0, y, R + 16, B, 0.4);
    for (let i = 0; i < 12; i++) { const a = 0.5 + 0.5 * sin(t * 2 + i * 2); px((rnd(i) - 0.5) * R * 2, -rnd(i + 9) * H * 1.05, 1, 1, "#ffffff", a); }
    // o crescente, linha por linha: o que sobra do disco sem o disco de dentro
    for (let v = -Math.floor(r); v <= r; v++) { const a = Math.sqrt(Math.max(0, r * r - v * v)), b = (r * 0.84) ** 2 - (v + 2) ** 2; px(-a, y + v, Math.max(1, b > 0 ? Math.min(a, r * 0.42 - Math.sqrt(b)) + a : a * 2), 1, B); }
    hoop(-r * 0.66, y + 1, 3, 2, "#a8803a", 1, 1, 0, Math.PI);
    poly([[-r * 0.95, y - r * 0.36], [-r * 0.1, y - r * 0.92], [-r * 0.9, y - r * 1.3], [-r * 1.3, y - r * 0.6]], "#6a7ae0"); line(-r * 0.95, y - r * 0.38, -r * 0.1, y - r * 0.9, "#ffffff", 1, 3); disc(-r * 1.3, y - r * 0.5 + sin(t * 1.6) * 2, 3, 3, "#ffffff");
    for (let i = 0; i < 7; i++) { const u = -R - 2 + (i / 6) * (R * 2 + 4) + sin(t * 0.7 + i) * 2; disc(u, -3, 9 + (i % 2) * 3, 6 + (i % 2) * 2, i % 2 ? "#e4e8ff" : "#c0c8f8"); }
  },
  front({ t, R, disc }) { for (let i = 0; i < 4; i++) disc(-R + (i / 3) * R * 2 + sin(t * 0.7 + i * 2) * 2, 2, 8, 3, "#f4f6ff", 0.9); },
};

const bolt = ({ line, A }: Kit, u0: number, v0: number, u1: number, v1: number, f: number, a = 1) => { let u = u0, v = v0; const n = 6; for (let i = 1; i <= n; i++) { const m = i === n ? 0 : 1, x = u0 + ((u1 - u0) * i) / n + (rnd(f + i) - 0.5) * 11 * m, y = v0 + ((v1 - v0) * i) / n + (rnd(f + i + 20) - 0.5) * 9 * m; line(u, v, x, y, A, a * 0.7, 3); line(u, v, x, y, "#ffffff", a); u = x; v = y; } };
export const seven: Edition = {
  c: ["#5ab8ff", "#e8f8ff", "#26304a"], wear: { top: "#26304a", sleeves: "#1a2030", legs: "#3a5a9a", detail: "#8ae8ff", hat: "#e8f8ff", shoes: "#141a26" }, body: "static", flow: "up", motes: 6,
  mote: ["..aa", ".aa.", "abba", ".ab.", ".b.."],
  // nuvem de tempestade alimentada por duas bobinas de Tesla
  back(k) {
    const { t, R, H, A, B, C, px, disc, glow, hoop } = k, f = Math.floor(t * 8), y = -H * 1.02, hit = rnd(f * 1.3) > 0.45;
    for (const s of [-1, 1]) { const u = s * R * 0.94, h = H * 0.56; px(u - 5, -5, 11, 5, "#3a3240"); px(u - 2, -h, 5, h - 4, "#8a5a34"); for (let v = 6; v < h; v += 3) px(u - 3, -v, 7, 1, "#e8a05a"); disc(u, -h - 3, 7, 4, "#a8b4c8"); disc(u - 1, -h - 4, 4, 2, "#ffffff"); hoop(u, -h - 3, 7, 4, C); glow(u, -h - 3, 18, A, hit ? 0.9 : 0.5); }
    if (hit) { bolt(k, -R * 0.94, -H * 0.62, -R * 0.4, y + 6, f); glow(-R * 0.4, y + 4, 24, B, 0.6); } if (rnd(f * 2.1 + 4) > 0.5) bolt(k, R * 0.94, -H * 0.62, R * 0.45, y + 6, f + 40); if (rnd(f + 8) > 0.72) bolt(k, -R * 0.94, -H * 0.6, R * 0.94, -H * 0.6, f + 77, 0.9);
    // nuvem alta e fofa: base escura, barriga cinza e topo aceso no clarão
    for (const [d, c, r] of [[5, "#121828", 1], [0, "#2c3852", 0.92], [-4, hit ? "#7a9ad8" : "#46567a", 0.7]] as const) [[-0.86, 7], [-0.5, 11], [-0.1, 14], [0.32, 12], [0.66, 9], [0.94, 6]].forEach(([q, n], i) => disc(q * R + sin(t * 0.7 + i) * 2, y + d - n * 0.12, n * r, n * r * 0.8, c));
  },
};

const KNIFE = (k: Kit, u: number, v: number, q: number, l: number) => { const { line } = k, x = cos(q), y = sin(q); line(u, v, u + x * l * 0.34, v + y * l * 0.34, "#3a2420", 1, 3); line(u + x * l * 0.34 - y * 2, v + y * l * 0.34 + x * 2, u + x * l * 0.34 + y * 2, v + y * l * 0.34 - x * 2, "#c89a4a", 1, 2); line(u + x * l * 0.4, v + y * l * 0.4, u + x * l * 0.86, v + y * l * 0.86, "#c8d0dc", 1, 3); line(u + x * l * 0.4, v + y * l * 0.4, u + x * l, v + y * l, "#ffffff"); };
export const shiv: Edition = {
  c: ["#ff2e3e", "#ffd0c0", "#3a0c14"], wear: { top: "#241c24", sleeves: "#8a1420", legs: "#f0e8dc", hair: "#ff2e3e", shoes: "#3a0c14" }, body: "rage", flow: "up", motes: 7,
  mote: ["..a", ".a.", "a.."],
  // roda de facas que gira devagar e as marcas da fúria
  back(k) {
    const { t, R, H, A, C, disc, hoop, glow, line } = k, y = -H * 0.6;
    glow(0, y, R + 20, A, 0.55); disc(0, y, R * 0.84, R * 0.84, C, 0.85);
    for (let i = 0; i < 3; i++) { const u = -R * 0.55 + i * R * 0.5; line(u, y - R * 0.62, u + 9, y + R * 0.5, A, 0.65, 3); line(u + 1, y - R * 0.5, u + 8, y + R * 0.4, "#ff9a8a", 0.5); }
    hoop(0, y, R * 0.84, R * 0.84, A, 0.7 + 0.3 * sin(t * 7), 2);
    for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU + t * 0.7; KNIFE(k, cos(q) * R * 0.66, y + sin(q) * R * 0.66, q, R * 0.62); }
  },
  front({ t, R, H, A, line }) { const p = loop(t, 1.9); if (p < 0.2) { const l = Math.min(1, p * 12), s = Math.floor(t / 1.9) % 2 ? 1 : -1; line(-s * R, -H * 0.8, -s * R + s * R * 2 * l, -H * 0.8 + H * 0.62 * l, "#ffffff", 1 - p * 4, 2); line(-s * R, -H * 0.8 + 3, -s * R + s * R * 2 * l, -H * 0.8 + 3 + H * 0.62 * l, A, 1 - p * 4, 2); } },
};

export const silver: Edition = {
  c: ["#c8d8f0", "#ffffff", "#1c2438"], wear: { top: "#3a4a6a", sleeves: "#8a96b0", hair: "#e8f0ff", legs: "#1c2438", detail: "#c8d8f0", shoes: "#2a3040", hat: "#6a7a9a" }, body: "shine", flow: "fall", motes: 7,
  mote: [".a.", "aba", ".a."],
  // lua cheia, pinheiros e o lobo uivando na pedra
  back({ t, R, H, A, B, disc, hoop, glow, poly, line, px }) {
    const y = -H * 0.66, r = R;
    glow(0, y, R + 26, A, 0.5); disc(0, y, r, r, "#a8b8d4"); disc(-r * 0.12, y - r * 0.12, r * 0.82, r * 0.82, "#dce6f6"); for (const [u, v, n] of [[-0.5, -0.36, 5], [0.5, -0.5, 4], [0.62, 0.16, 6], [-0.66, 0.2, 4]]) disc(u * r, y + v * r, n, n * 0.8, "#a8b8d4"); hoop(0, y, r, r, B);
    for (const [q, h] of [[-1.12, 36], [-0.8, 27], [-0.5, 18]] as const) for (let i = 0; i < 4; i++) poly([[q * R - 8 + i * 1.6, -i * h * 0.22], [q * R, -h * 0.4 - i * h * 0.22], [q * R + 8 - i * 1.6, -i * h * 0.22]], "#101828");
    // o lobo no alto da pedra, contra a lua, com a cabeça erguida
    const u = R * 0.7, v = -H * 0.62, up = sin(t * 0.9) > 0.1, n = up ? -3 : 0; poly([[u - 13, v], [u + 12, v], [R + 12, -H * 0.4], [R + 14, 1], [R * 0.2, 1], [u - 17, -H * 0.34]], "#101828"); line(u - 13, v, u + 12, v, "#5a6a8a");
    for (const q of [-9, -6, 3, 6]) px(u + q, v - 5, 3, 5, "#101828"); poly([[u - 11, v - 4], [u - 11, v - 10], [u - 2, v - 12], [u + 5, v - 17], [u + 10, v - 13], [u + 9, v - 4]], "#101828"); poly([[u + 2, v - 12], [u + 4, v - 19], [u + 9 + (up ? 2 : 6), v - 21 + n * 2], [u + 10 + (up ? 2 : 6), v - 18 + n], [u + 9, v - 12]], "#101828"); line(u + 5, v - 18, u + 2, v - 21, "#101828", 1, 2); line(u - 10, v - 11, u - 16, v - 6, "#101828", 1, 3); px(u + 7, v - 18 + n / 2, 1, 1, "#ffe45a");
    if (up) for (let i = 0; i < 3; i++) { const p = loop(t, 1.3, i / 3); hoop(u + 13, v - 27, 2 + p * 9, 2 + p * 7, B, (1 - p) * 0.9, 1, -1.9, -0.2); }
  },
};

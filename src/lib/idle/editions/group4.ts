import { TAU, cos, fade, loop, rnd, sin, twig, type Edition, type Kit } from "./kit";

/** Skins 34 a 44, na ordem do guia em docs/idle-herois.md. */

const BUNNY = ["b.b..", "b.b..", "bbb..", "bkbb.", "bbbbb", ".bbbb", ".b.b."];
export const sinclair: Edition = {
  c: ["#d0344e", "#fff0f4", "#5a1230"], wear: { top: "#fff0f4", sleeves: "#8a1a3a", legs: "#8a1a3a", detail: "#ffd06a", hat: "#8a1a3a", shoes: "#241a24" }, body: "shine", flow: "up", motes: 5,
  mote: BUNNY,
  // o palco: cortina de veludo, luzes da ribalta e um coelho que pula da cartola
  back({ t, R, H, A, B, C, px, glow, disc, art, poly }) {
    const top = -H * 1.08, w = R + 5, open = R * 0.52 + sin(t * 0.8) * 2;
    px(-w, top, w * 2, -top, "#1c0e1a"); poly([[-6, top], [7, top], [R * 0.7, 0], [-R * 0.7, 0]], "#ffe8b0", 0.22);
    for (const s of [-1, 1]) for (let u = open; u < w; u += 1) { const f = sin((u - open) * 0.95 + s), v = u - open < 8 ? (u - open < 4 ? 5 : 2) : 0; px(s * u - (s < 0 ? 1 : 0), top, 1, -top - v, f > 0.3 ? A : f > -0.4 ? "#a8243e" : C); }
    for (let i = 0; i < 7; i++) { const u = -w + (i + 0.5) * ((w * 2) / 7); disc(u, top + 4, w / 7, 6, i % 2 ? A : "#b82a44"); px(u - w / 7, top + 9, (w * 2) / 7, 1, "#ffd06a"); } px(-w - 1, top - 3, w * 2 + 2, 4, "#c8923a");
    for (let i = 0; i < 8; i++) { const u = -R + (i / 7) * R * 2, on = (Math.floor(t * 5) + i) % 4 !== 0; disc(u, 0, 2, 2, on ? "#fff0b0" : "#8a6a3a"); if (on) glow(u, -1, 9, "#ffd88a", 0.45); }
    const p = loop(t, 2.8), hop = p < 0.5 ? sin(p * 2 * Math.PI) * 22 : 0, u = -R * 0.98; if (p < 0.5) art(u, -13 - hop, BUNNY, 1, p > 0.25); px(u - 5, -11, 11, 10, "#17121c"); px(u - 8, -12, 17, 2, "#2e2636"); px(u - 5, -5, 11, 2, A); glow(u, -14, 12, B, p < 0.5 ? 0.6 : 0.15);
  },
};

const piece = ({ px, disc, poly }: Kit, u: number, h: number, kind: number, c: string, lit: string) => {
  px(u - 7, -3, 15, 3, c); px(u - 5, -6, 11, 3, c); poly([[u - 4, -6], [u - 2, -h + 8], [u + 3, -h + 8], [u + 5, -6]], c); px(u - 4, -h + 7, 9, 2, c);
  if (kind === 0) { disc(u, -h + 3, 4, 5, c); px(u - 1, -h - 6, 2, 5, c); px(u - 3, -h - 5, 6, 2, c); } else if (kind === 1) { px(u - 5, -h, 11, 7, c); for (const q of [-5, -1, 3]) px(u + q, -h - 3, 3, 3, c); } else { poly([[u - 4, -h + 7], [u - 5, -h - 2], [u, -h - 7], [u + 7, -h - 1], [u + 7, -h + 2], [u + 1, -h + 2], [u + 4, -h + 7]], c); px(u + 1, -h - 2, 1, 1, "#4aff9a"); }
  px(u - 3, -h + 9, 1, h - 16, lit); px(u - 6, -3, 13, 1, lit);
};
export const solomon: Edition = {
  c: ["#4aff9a", "#e8f8e0", "#1f3a34"], wear: { top: "#1c1f26", sleeves: "#e8e8e8", legs: "#1c1f26", detail: "#4aff9a", hat: "#f4f4f0", shoes: "#4a5258" }, body: "scan", flow: "orbit", motes: 5,
  mote: [".b.", "bbb", ".b.", "bbb"],
  // tabuleiro em perspectiva com as peças de pedra atrás dele
  back(k) {
    const { t, R, H, A, B, px, glow } = k;
    glow(0, -H * 0.4, R + 16, A, 0.4);
    const lit = Math.floor(t * 2.2);
    for (let j = 0; j < 4; j++) { const w = R * (0.92 + j * 0.13), h = 2 + j, y = -4 + [0, 2, 5, 9][j]; for (let i = 0; i < 8; i++) { const on = (i + j) % 2 === 0, hot = rnd(lit + i * 7 + j * 31) > 0.86; px(-w + (i * w) / 4, y, w / 4 + 1, h, hot ? A : on ? "#d8dcc8" : "#2f4a40", hot ? 1 : 0.95); } }
    piece(k, -R * 0.86, H * 0.62 + sin(t * 1.4) * 1.2, 1, "#6a7470", "#a8b4ac"); piece(k, R * 0.88, H * 0.7 + sin(t * 1.4 + 2) * 1.2, 2, "#6a7470", "#a8b4ac"); piece(k, -R * 0.36, H * 0.98, 0, "#4a5a54", "#8a9a90"); piece(k, R * 0.4, H * 0.9, 1, "#4a5a54", "#8a9a90");
    const u = Math.floor(loop(t, 6) * 8), at = -R * 0.9 + u * R * 0.26; glow(at, -2, 14, B, 0.4);
  },
};

export const venator: Edition = {
  c: ["#ffd86a", "#fff6d8", "#6a1f6a"], wear: { top: "#f4eee0", legs: "#f4eee0", detail: "#ffd86a", hat: "#ffd86a", hair: "#8a8490", shoes: "#6a1f6a" }, body: "runes", flow: "up", motes: 6,
  mote: [".a.", "aba", ".a.", ".a."],
  // vitral de catedral com a luz atravessando
  back({ t, R, H, A, B, C, px, disc, hoop, glow, line }) {
    const w = R * 0.94, top = -H * 1.1, spring = top + w * 0.95, half = (v: number) => (v >= spring ? w : w * Math.sqrt(Math.max(0, 1 - ((spring - v) / (spring - top)) ** 1.7))), glass = ["#c8344e", "#3a6ad0", "#e0a02e", "#7a3ab0", "#2e9a7a"];
    glow(0, -H * 0.6, R + 20, A, 0.5);
    for (let v = Math.round(top); v < 0; v++) { const h = half(v) + 3; px(-h, v, h * 2, 1, "#2a2430"); }
    for (let v = Math.round(top) + 3; v < -3; v++) { const h = half(v - 1); for (let u = -h; u < h; u += 1) { const i = Math.floor((u + 60) / 7) + Math.floor((v + 80 + (Math.floor((u + 60) / 7) % 2) * 4) / 8) * 3; if ((u + 60) % 7 < 1 || (v + 80 + (Math.floor((u + 60) / 7) % 2) * 4) % 8 < 1) continue; px(u, v, 1, 1, glass[((i % 5) + 5) % 5], 0.72 + 0.28 * sin(t * 1.3 + i)); } }
    const y = spring - 2; disc(0, y, 11, 11, "#2a2430"); disc(0, y, 9, 9, B); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU + t * 0.2; line(0, y, cos(q) * 9, y + sin(q) * 9, i % 2 ? A : C, 1, 2); } hoop(0, y, 9, 9, A);
    hoop(0, 0, R + 2, 5, A, 0.9);
  },
};

export const victor: Edition = {
  c: ["#c8ff4a", "#f8ffd8", "#5a2030"], wear: { top: "#3a2a4a", sleeves: "#c84a5a", skin: "#a8c890", detail: "#c8ff4a", legs: "#2a2030", hair: "#e8e8f0", shoes: "#c8ff4a" }, body: "pulse", flow: "up", motes: 6,
  mote: ["a.a", ".a.", "a.a"],
  // o coração costurado, batendo na máquina do laboratório
  back({ t, R, H, A, C, disc, glow, line, px, hoop }) {
    const b = loop(t, 1.1), beat = 1 + Math.max(0, 1 - b * 5) * 0.12 + Math.max(0, 1 - Math.abs(b - 0.28) * 9) * 0.08, y = -H * 0.62, r = R * 0.56 * beat;
    glow(0, y, R + 20, "#ff4a5a", 0.35 * beat);
    for (const s of [-1, 1]) { const u = s * (R + 3); px(u - 2, -H * 0.94, 4, H * 0.94, "#4a4654"); px(u - 2, -H * 0.94, 1, H * 0.94, "#9a96a8"); for (const q of [0.3, 0.5, 0.7]) px(u - 4, -H * q, 8, 3, "#8a6a3a"); disc(u, -H * 0.98, 5, 5, "#c8a050"); disc(u - 1, -H * 0.98 - 1, 2, 2, "#fff6d0"); }
    for (const s of [-1, 1]) disc(s * r * 0.72, y - r * 0.34, r * 0.92, r * 0.88, "#a82a40");
    for (let v = 0; v < r * 1.7; v++) { const w = r * 1.6 * (1 - (v / (r * 1.7)) ** 1.5); px(-w, y + v, w * 2, 1, "#a82a40"); }
    disc(-r * 0.9, y - r * 0.5, r * 0.42, r * 0.34, "#e05a6a"); line(r * 0.3, y - r * 1.1, r * 0.6, y - r * 1.9, C, 1, 6); line(-r * 0.4, y - r * 1.1, -r * 0.2, y - r * 1.7, C, 1, 5);
    for (let i = 0; i < 6; i++) { const v = y - r * 0.8 + i * r * 0.4, u = r * 1.02 - Math.max(0, i - 2) * r * 0.2; line(u, v, u - 5, v + 2, "#f0e0c8", 1, 2); } line(r * 0.86, y - r * 0.9, r * 0.5, y + r, "#4a1020", 1);
    const f = Math.floor(t * 9); if (b < 0.45) for (const s of [-1, 1]) { let u = s * (R + 3), v = -H * 0.98; for (let i = 1; i <= 6; i++) { const n = s * (R + 3 - (i / 6) * (R + 3 - r * 1.5)) + (rnd(f + i + s * 9) - 0.5) * 6, m = -H * 0.98 + (i / 6) * (y - r * 0.3 + H * 0.98) + (rnd(f + i * 3) - 0.5) * 7; line(u, v, n, m, A, 0.8, 2); line(u, v, n, m, "#ffffff", 1); u = n; v = m; } glow(s * (R + 3), -H * 0.98, 16, A, 0.8); }
    hoop(0, 0, R + 2, 5, A, 0.4 + 0.5 * (1 - b), 1);
  },
};

const CROW = [["kk....kk.", ".kkkkkkk.", "...kkkkkb", "....k...."], ["....k....", "..kkkkkkb", ".kkkkkkk.", "kk...kk.."]];
export const vindicta: Edition = {
  c: ["#6ac8ff", "#e8f8ff", "#162a48"], wear: { top: "#e8f0fa", detail: "#6ac8ff", legs: "#3a5a8a", hair: "#2a3a5e", skin: "#b8e4ff" }, body: "ghost", flow: "fall", motes: 6,
  mote: ["..kk", ".kkk", "kka.", "k..."],
  // o carvalho de Salem sob a névoa, com fogo-fátuo e corvos
  back(k) {
    const { t, R, H, A, B, C, disc, line, glow, art, px } = k;
    disc(0, -H * 0.58, R * 1.06, H * 0.56, C, 0.8); glow(0, -H * 0.62, R + 20, A, 0.45); disc(R * 0.42, -H * 0.86, 10, 10, B); glow(R * 0.42, -H * 0.86, 24, B, 0.5);
    twig(k, -R * 0.5, 1, -1.66, H * 0.36, 5, "#0a1220"); line(-R * 0.5 - 7, 1, -R * 0.5 - 1, -7, "#0a1220", 1, 3); line(-R * 0.5 + 8, 1, -R * 0.5 + 1, -7, "#0a1220", 1, 3);
    for (let i = 0; i < 3; i++) { const p = loop(t, 5, i / 3); art(R + 6 - p * (R * 2 + 12), -H * (0.96 - i * 0.18) + sin(p * 8 + i) * 5, CROW[Math.floor(t * 8 + i) % 2], fade(p), true); }
    for (let i = 0; i < 3; i++) { const u = [-0.95, 0.7, 1.05][i] * R + sin(t * 1.3 + i * 2) * 3, v = -12 - i * 9 + cos(t * 1.7 + i) * 3; glow(u, v, 14, A, 0.8); for (let q = 0; q < 8; q++) px(u - (4 - q / 2) / 2 + sin(t * 7 + q) * 0.8, v - q, Math.max(1, 4 - q / 2), 1, q < 3 ? "#ffffff" : A); }
    for (let i = 0; i < 6; i++) disc(-R + ((i * 11 + t * 4) % (R * 2)), -1, 10, 3, "#5a86b0", 0.45);
  },
};

export const violet: Edition = {
  c: ["#b04aff", "#ff4a7a", "#2ed8c8"], wear: { top: "#241f3a", hair: "#ff4a9a", hat: "#2ed8c8", detail: "#ffd23a", shoes: "#b04aff" }, body: "ink", flow: "fall", motes: 7,
  mote: [".b.", ".b.", "bbb", "bbb", ".b."],
  // a tela dela no cavalete, sendo pintada em tempo real
  back({ t, R, H, A, B, C, px, line, disc, glow }) {
    const w = R * 0.98, top = -H * 1.06, h = H * 0.8, paint = loop(t, 5), tones = [A, B, "#ffd23a", C, "#4a7aff"];
    line(-R * 0.6, top + h, -R * 0.95, 1, "#5a3a24", 1, 3); line(R * 0.6, top + h, R * 0.95, 1, "#5a3a24", 1, 3); px(-1, top - 5, 3, 6, "#5a3a24"); px(-w - 2, top - 2, w * 2 + 4, h + 4, "#7a5030"); px(-w, top, w * 2, h, "#f4eee2");
    // céu em pinceladas, como a noite estrelada
    const wet = Math.min(1, paint * 1.6);
    for (let j = 0; j < 9; j++) { const go = Math.max(0, Math.min(1, wet * 9 - j)); for (let u = 0; u < w * 2 * go; u += 2) { const v = top + 3 + j * (h / 9) + sin(u * 0.16 + j * 0.9 + t * 0.8) * 3; if (v < top + h - 4) px(-w + u, v, 2, 4, tones[(j + Math.floor(u / 13)) % 5], 0.95); } }
    for (const [u, v, r, c] of [[-0.66, 0.26, 6, "#ffd23a"], [0.68, 0.3, 7, B], [0.6, 0.76, 5, C]] as const) if (wet > v) { disc(u * w, top + v * h, r, r, c); disc(u * w - 1, top + v * h - 1, r * 0.5, r * 0.5, "#fff8e0"); }
    for (let i = 0; i < 6; i++) { const u = -w + (i + 0.6) * (w / 3), d = 4 + rnd(i) * 12 * wet; px(u, top + h, 2, d, tones[i % 5]); disc(u, top + h + d, 1, 2, tones[i % 5]); }
    for (let i = 0; i < 5; i++) disc((rnd(i) - 0.5) * R * 2.2, 1, 5 + rnd(i + 3) * 4, 2, tones[i]); glow(0, top + h / 2, R + 16, A, 0.25);
  },
};

export const viscous: Edition = {
  c: ["#3ac8ff", "#d8fff4", "#ff7aa8"], wear: { top: "#2a8ae0", legs: "#1f6ac0", hat: "#a8f4ff", detail: "#ff7aa8", shoes: "#ff7aa8" }, body: "liquid", flow: "up", motes: 9,
  mote: [".bb.", "b..b", "b..a", ".aa."],
  // o fundo do mar: água, corais, algas e um peixe de passagem
  back({ t, R, H, A, B, C, px, disc, glow, line, poly }) {
    for (let v = 0; v < H * 1.07; v++) { const e = Math.sqrt(1 - (v / (H * 1.08)) ** 4), w = (R + 3) * e + sin(v * 0.3 + t * 2) * 1.5; px(-w, -v, w * 2, 1, v > H * 0.7 ? "#1f7ab0" : v > H * 0.35 ? "#17608e" : "#10466e", 0.88); px(-w, -v, 2, 1, B, 0.6); px(w - 2, -v, 2, 1, A, 0.6); }
    for (let i = 0; i < 3; i++) poly([[-R * 0.5 + i * 14, -H], [-R * 0.5 + i * 14 + 5, -H], [-R * 0.9 + i * 22 + sin(t + i) * 4 + 9, -8], [-R * 0.9 + i * 22 + sin(t + i) * 4, -8]], B, 0.14);
    for (const [q, h] of [[-0.94, 30], [-0.74, 20], [0.98, 26]] as const) { let u = q * R; for (let v = 0; v < h; v++) { const n = q * R + sin(v * 0.24 + t * 1.8 + q) * (v * 0.16); line(u, -v, n, -v - 1, v % 6 < 3 ? "#2fae6a" : "#1f8a54", 1, 3); if (v % 7 === 3) px(n + (v % 14 === 3 ? 2 : -4), -v, 3, 2, "#5ad88a"); u = n; } }
    for (const [q, c] of [[0.72, C], [-0.52, "#ffb04a"]] as const) { const u = q * R; for (const [a, l] of [[-1.57, 17], [-2.1, 13], [-1.05, 13], [-2.5, 9], [-0.65, 9]]) { line(u, 0, u + cos(a) * l, sin(a) * l, c, 1, 3); disc(u + cos(a) * l, sin(a) * l, 2, 2, "#ffe0ea"); } }
    const p = loop(t, 5), u = R - p * R * 2, v = -H * 0.8 + sin(t * 2) * 3, wag = sin(t * 12) * 2; disc(u, v, 5, 3, "#ffc84a", fade(p)); poly([[u + 4, v], [u + 9, v - 4 + wag], [u + 9, v + 4 + wag]], "#ff8a3a", fade(p)); px(u - 3, v - 1, 1, 1, "#14202e", fade(p)); glow(0, -H * 0.5, R + 12, A, 0.3);
  },
};

export const vyper: Edition = {
  c: ["#ffd83a", "#fff6b0", "#6a2a8a"], wear: { top: "#f0c02e", hat: "#fff0a0", shoes: "#f0c02e", legs: "#2a1f3a", detail: "#3a2452" }, body: "shine", flow: "fall", motes: 6,
  mote: [".a.", ".a.", "aba", "aaa", ".a."],
  // naja gigante de capelo aberto, armando o bote
  back({ t, R, H, A, B, disc, hoop, glow, line, px, poly }) {
    const sway = sin(t * 1.4) * 4, y = -H * 0.92, tongue = loop(t, 1.6) < 0.35;
    glow(0, -H * 0.6, R + 18, A, 0.4);
    for (const [v, w] of [[-3, R + 4], [-9, R * 0.9], [-15, R * 0.72]] as const) { disc(0, v, w, 5, "#4a1f64"); hoop(0, v, w, 5, "#8a4ab0", 0.9); for (let i = -4; i <= 4; i++) px((i / 4.6) * w - 1, v + 1, 3, 2, A, 0.8); }
    poly([[-7, -14], [-R * 0.5 + sway * 0.5, -H * 0.4], [-R * 0.98 + sway, -H * 0.66], [-R * 0.72 + sway, y], [-7 + sway, y - 7], [7 + sway, y - 7], [R * 0.72 + sway, y], [R * 0.98 + sway, -H * 0.66], [R * 0.5 + sway * 0.5, -H * 0.4], [7, -14]], "#5a2678"); poly([[-5, -16], [-R * 0.34 + sway * 0.5, -H * 0.44], [-R * 0.78 + sway, -H * 0.67], [-R * 0.55 + sway, y + 4], [R * 0.55 + sway, y + 4], [R * 0.78 + sway, -H * 0.67], [R * 0.34 + sway * 0.5, -H * 0.44], [5, -16]], "#c89a3a"); for (let i = 0; i < 6; i++) px(-R * 0.6 + sway * (1 - i / 8) + i * 2, -H * 0.8 + i * 5, R * 1.2 - i * 4, 1, "#7a5a1f", 0.8);
    for (const s of [-1, 1]) { disc(s * R * 0.62 + sway, -H * 0.7, 5, 6, "#5a2678"); disc(s * R * 0.62 + sway, -H * 0.7, 3, 4, B); px(s * R * 0.62 + sway, -H * 0.7 - 3, 1, 7, "#1a0c24"); }
    // a cabeça em cunha: larga atrás, focinho para baixo, olhos em fenda
    poly([[sway - 9, y - 13], [sway + 9, y - 13], [sway + 14, y - 5], [sway + 6, y + 6], [sway - 6, y + 6], [sway - 14, y - 5]], "#3a1650"); poly([[sway - 8, y - 12], [sway + 8, y - 12], [sway + 12, y - 5], [sway + 5, y + 4], [sway - 5, y + 4], [sway - 12, y - 5]], "#9a4ac8"); poly([[sway - 3, y - 12], [sway + 3, y - 12], [sway + 2, y + 2], [sway - 2, y + 2]], "#c07ae0");
    for (const s of [-1, 1]) { line(sway + s * 10, y - 7, sway + s * 4, y - 3, A, 1, 3); px(sway + s * 7, y - 6, 1, 3, "#1a0c24"); line(sway + s * 11, y - 9, sway + s * 4, y - 5, "#3a1650"); px(sway + s * 3 - 1, y + 5, 2, 5, "#ffffff"); }
    if (tongue) line(sway, y + 6, sway + 1, y + 12, "#ff4a6a");
  },
};

export const warden: Edition = {
  c: ["#8a6aff", "#ffe08a", "#1c1838"], wear: { top: "#e8e4f4", detail: "#ffd06a", legs: "#3a2a6e", hat: "#ffd06a", shoes: "#3a2a6e", hair: "#e8e4f4" }, body: "runes", flow: "orbit", motes: 5,
  mote: ["..a..", ".aba.", ".aba.", "abbba", "aaaaa"],
  // o grande círculo de alquimia, preso ao chão por correntes
  back({ t, R, H, A, B, C, hoop, line, disc, glow, px }) {
    const y = -H * 0.6, r = R * 1.06, q = t * 0.35;
    glow(0, y, R + 22, A, 0.55); disc(0, y, r, r, C, 0.82); hoop(0, y, r, r, B, 1, 2); hoop(0, y, r - 5, r - 5, A, 0.9); hoop(0, y, r * 0.52, r * 0.52, B, 0.8);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const a = (j ? -q : q) + (i / 3) * TAU + j * Math.PI, b = a + TAU / 3; line(cos(a) * (r - 5), y + sin(a) * (r - 5), cos(b) * (r - 5), y + sin(b) * (r - 5), j ? A : B, 0.9); }
    for (let i = 0; i < 12; i++) { const a = -q + (i / 12) * TAU, u = cos(a) * (r - 2), v = y + sin(a) * (r - 2); px(u - 1, v - 1, 2, 3, i % 3 ? A : "#ffffff"); }
    for (let i = 0; i < 4; i++) { const a = q * 1.4 + (i / 4) * TAU, u = cos(a) * r * 0.76, v = y + sin(a) * r * 0.76; disc(u, v, 4, 4, C); hoop(u, v, 4, 4, [A, "#ff8a5a", "#5ad8ff", "#8aff9a"][i]); disc(u, v, 1, 1, [A, "#ff8a5a", "#5ad8ff", "#8aff9a"][i]); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const p = i / 6, u = s * (r * 0.7 + p * (R * 0.42)), v = y + r * 0.72 + p * (-y - r * 0.72); hoop(u, v, i % 2 ? 1 : 2, i % 2 ? 2 : 2, "#a8a4b8"); }
  },
};

const card = ({ px, art, poly, A, B }: Kit, u: number, v: number, q: number, w: number, h: number, red: boolean) => { const f = (a: number, b: number) => [u + a * cos(q) - b * sin(q), v + a * sin(q) + b * cos(q)] as const; poly([f(-w / 2 - 1, -h - 1), f(w / 2 + 1, -h - 1), f(w / 2 + 1, 1), f(-w / 2 - 1, 1)], "#1a1020"); poly([f(-w / 2, -h), f(w / 2, -h), f(w / 2, 0), f(-w / 2, 0)], B); const m = f(0, -h * 0.68), n = f(-w / 2 + 3, -h + 4); art(m[0], m[1], red ? [".c.c.", "ccccc", ".ccc.", "..c.."] : ["..k..", ".kkk.", "kkkkk", "..k.."]); px(n[0] - 1, n[1] - 1, 2, 2, red ? "#d02a6a" : A); };
export const wraith: Edition = {
  c: ["#c86aff", "#f8ecff", "#d02a6a"], wear: { top: "#241430", sleeves: "#c8a050", legs: "#1c1424", detail: "#c86aff", hat: "#c86aff", hair: "#f0e0ff", shoes: "#d02a6a" }, body: "shine", flow: "swirl", motes: 6,
  mote: ["bbbb", "bbcb", "bcbb", "bbbb"],
  // leque de cartas nas mãos da telecinese
  back(k) {
    const { t, R, H, A, glow, hoop, disc } = k, open = 0.92 + sin(t * 1.1) * 0.1;
    glow(0, -H * 0.6, R + 20, A, 0.55); disc(0, -H * 0.5, R * 0.8, H * 0.4, "#2a1440", 0.7);
    for (let i = 0; i < 7; i++) { const s = (i - 3) / 3, q = s * open; card(k, sin(q) * 5, -H * 0.24 + sin(t * 2 + i) * 0.8, q, 13, H * 0.84, i % 2 === 1); }
    for (const p of [loop(t, 1.8), loop(t, 1.8, 0.5)]) hoop(0, 0, R * (0.5 + p * 0.7), 6 * (0.5 + p * 0.7), A, 1 - p, 2);
  },
};

export const yamato: Edition = {
  c: ["#ff5a5a", "#ffd0dc", "#5a1a2a"], wear: { top: "#2a1a34", sleeves: "#d83a4a", legs: "#d83a4a", hair: "#f0e4f0", detail: "#ffc85a", shoes: "#2a1a34" }, body: "dapple", flow: "fall", motes: 10,
  mote: [".bb", "bab", "bb."],
  // o sol nascente por trás do portal, com o espírito do irmão de vigia
  back({ t, R, H, A, B, C, disc, glow, px, poly, line }) {
    const y = -H * 0.6, r = R * 0.8;
    glow(0, y, R + 20, A, 0.45); disc(0, y, r, r, "#e8404a"); disc(-r * 0.2, y - r * 0.2, r * 0.7, r * 0.7, "#ff6a62", 0.6); for (let i = 0; i < 3; i++) { const u = sin(t * 0.4 + i * 2) * 5; px(-r - 3 + u + i * 4, y + r * (0.24 + i * 0.26), r * 1.5, 2, "#ffe0d8", 0.85); }
    for (const s of [-1, 1]) { poly([[s * R * 0.78 - 3, -H * 0.94], [s * R * 0.78 + 3, -H * 0.94], [s * R * 0.92 + 3, 0], [s * R * 0.92 - 3, 0]], "#a82434"); line(s * R * 0.76 - 1, -H * 0.94, s * R * 0.9 - 2, -2, "#e85a5a"); px(s * R * 0.92 - 4, -4, 9, 4, "#1c1420"); }
    px(-R * 0.96, -H * 0.78, R * 1.92, 4, "#a82434"); px(-R * 0.96, -H * 0.78, R * 1.92, 1, "#e85a5a"); poly([[-R - 9, -H * 1.12], [-R * 0.5, -H * 1.04], [R * 0.5, -H * 1.04], [R + 9, -H * 1.12], [R + 6, -H * 0.97], [R * 0.5, -H * 0.93], [-R * 0.5, -H * 0.93], [-R - 6, -H * 0.97]], "#1c1420"); line(-R - 6, -H * 0.97, -R * 0.5, -H * 0.93, A); line(-R * 0.5, -H * 0.93, R * 0.5, -H * 0.93, A); line(R * 0.5, -H * 0.93, R + 6, -H * 0.97, A); px(-4, -H * 0.93, 9, 8, C); px(-2, -H * 0.93 + 2, 5, 4, "#ffc85a");
    // ramo de cerejeira
    line(R + 8, -H * 0.72, R * 0.52, -H * 0.6 + sin(t) * 1, "#3a2028", 1, 2); for (let i = 0; i < 7; i++) disc(R * 0.5 + i * 3.4, -H * 0.62 - i * 0.7 + sin(t + i) * 1.4 - (i % 2) * 4, 3, 2, i % 2 ? B : "#ff9ab8");
  },
};

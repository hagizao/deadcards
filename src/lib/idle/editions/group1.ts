import { TAU, cos, loop, rnd, sin, twig, type Edition } from "./kit";

/** Skins 1 a 11, na ordem do guia em docs/idle-herois.md. */

export const abrams: Edition = {
  c: ["#ff8a2e", "#ffe0a0", "#4a2418"], wear: { top: "#2c2430", legs: "#1e1a22", detail: "#f0c890", skin: "#6a86c8" }, body: "lava", flow: "up",
  mote: ["bbb.", "bcbb", "bbbb", ".bbb"],
  // o livro proibido aberto atrás dele, virando a página sozinho
  back({ t, R, H, A, B, C, poly, line, hoop, glow }) {
    const y = -H * 0.93 + sin(t * 1.3) * 1.5, w = R + 3, d = H * 0.56;
    glow(0, y + d * 0.5, R + 16, A, 0.4);
    for (const s of [-1, 1]) {
      poly([[0, y + 8], [s * (w + 2), y - 2], [s * (w + 2), y + d], [0, y + d + 9]], C);
      poly([[0, y + 6], [s * w, y - 3], [s * w, y + d - 4], [0, y + d + 5]], "#d9b478");
      for (let i = 0; i < 6; i++) { const v = y + 5 + i * (d / 7); line(s * 5, v + 4, s * (w - 4), v - 3 + (i % 2) * 1, "#7a4a28", 0.75); }
      hoop(s * w * 0.74, y + d * 0.42, 5, 5, A, 0.9); line(s * w * 0.74 - 3, y + d * 0.42 + 2, s * w * 0.74 + 3, y + d * 0.42 + 2, A); line(s * w * 0.74, y + d * 0.42 - 4, s * w * 0.74 + 3, y + d * 0.42 + 2, A); line(s * w * 0.74, y + d * 0.42 - 4, s * w * 0.74 - 3, y + d * 0.42 + 2, A);
    }
    const q = loop(t, 2.4) * Math.PI, u = cos(q) * w, up = sin(q) * 10;
    poly([[0, y + 6], [u, y - 3 - up], [u, y + d - 4 - up], [0, y + d + 5]], B, 0.85);
    hoop(0, 0, R + 4, 6, A, 0.9); hoop(0, 0, R - 2, 4, B, 0.55);
  },
};

export const apollo: Edition = {
  c: ["#ffc84a", "#fff2c0", "#a8323a"], wear: { top: "#f6efdc", detail: "#ffc84a", legs: "#7a1c2a", hair: "#fff0b8", shoes: "#c89030" }, body: "shine", flow: "orbit", motes: 5,
  mote: ["..b..", "..a..", "bawab", "..a..", "..b.."],
  // sol de floretes: os raios são lâminas
  back({ t, R, H, A, B, C, line, disc, hoop, px, glow }) {
    const y = -H * 0.58;
    glow(0, y, R + 20, A, 0.45); disc(0, y, R * 0.72, R * 0.72, C, 0.85); hoop(0, y, R * 0.72, R * 0.72, A, 1, 2); hoop(0, y, R * 0.6, R * 0.6, B, 0.4);
    for (let i = 0; i < 16; i++) {
      const q = (i / 16) * TAU + t * 0.12, long = i % 2 ? R * 0.96 : R * 1.24, u = cos(q), v = sin(q);
      if (y + v * long > 0) continue;
      line(u * R * 0.76, y + v * R * 0.76, u * long, y + v * long, i % 2 ? A : B, 0.95, i % 2 ? 1 : 2);
      if (!(i % 2)) { px(u * R * 0.84 - 1, y + v * R * 0.84 - 1, 3, 3, A); px(u * (long + 2), y + v * (long + 2), 1, 1, "#ffffff"); }
    }
    hoop(0, 0, R + 3, 5, A, 0.8);
  },
};

const PIGEON = [["..aa.....", ".baaa..c.", "..aaaaccc", "...aaaac.", "....bb..."], ["......cc.", "..aa.ccc.", ".baaaaac.", "..aaaaacc", "...aa...."]];
export const baba: Edition = {
  c: ["#a88ae0", "#f0e2ff", "#4a3a78"], wear: { top: "#2e4a4a", hat: "#8a5ad8", legs: "#33284a", shoes: "#4a3a78" }, body: "ghost", flow: "fall", motes: 6,
  mote: ["..b", ".ba", "ba.", "c.."],
  // a revoada de pombos-espírito em volta do poste da praça
  back({ t, R, H, A, B, C, px, disc, hoop, glow, art }) {
    const u = -R + 1, y = -H * 1.02;
    glow(u, y + 2, 22, "#ffd88a", 0.6); px(u - 1, y + 6, 3, -y - 6, "#241f30"); px(u - 4, -3, 9, 3, "#241f30"); px(u - 2, y + 14, 5, 2, "#3a334a"); disc(u, y + 2, 4, 4, "#ffe9b0"); hoop(u, y + 2, 5, 5, "#241f30"); px(u - 3, y - 5, 7, 2, "#241f30");
    disc(4, -H * 0.62, R * 0.82, R * 0.82, C, 0.75); hoop(4, -H * 0.62, R * 0.82, R * 0.82, A, 0.8);
    for (let i = 0; i < 6; i++) { const q = t * 0.9 + (i * TAU) / 6; art(4 + cos(q) * (R * 0.98), -H * 0.66 + sin(q) * H * 0.4, PIGEON[Math.floor(t * 8 + i) % 2].map((n) => n.replaceAll("a", "w").replaceAll("c", "a")), 0.95, sin(q) > 0); }
    hoop(0, 0, R, 5, B, 0.5);
  },
};

export const bebop: Edition = {
  c: ["#3ae0d0", "#ff6ad0", "#242046"], wear: { top: "#26345e", sleeves: "#3a4a78", hat: "#3ae0d0", legs: "#2a2c48", detail: "#ff6ad0", shoes: "#26345e" }, body: "circuit", flow: "up", motes: 6,
  mote: [".aaa", ".a.a", ".a.a", "aaaa", "aaaa"],
  // clube de jazz em néon: disco girando e as barras do som
  back({ t, R, H, A, B, C, px, disc, hoop, line, glow }) {
    const y = -H * 0.6, r = R * 0.94;
    glow(0, y, R + 16, B, 0.35); disc(0, y, r, r, "#15121f", 0.92);
    for (const q of [0.9, 0.76, 0.62]) hoop(0, y, r * q, r * q, "#3a3450", 0.9);
    for (let i = 0; i < 2; i++) { const q = t * 1.6 + i * Math.PI; hoop(0, y, r * 0.84, r * 0.84, "#8a80b0", 0.8, 1, q, q + 0.7); hoop(0, y, r * 0.7, r * 0.7, "#8a80b0", 0.7, 1, q + 0.1, q + 0.6); }
    hoop(0, y, r, r, A, 1, 2);
    for (let i = 0; i < 10; i++) { const s = i < 5 ? -1 : 1, n = i % 5, h = 4 + Math.abs(sin(t * (4 + n) + i * 1.7)) * H * 0.42, u = s * (R * 0.42 + n * (R * 0.18)); for (let v = 0; v < h; v += 3) px(u - 1, -v - 3, 3, 2, v > H * 0.28 ? B : A, 0.95); }
    line(-R - 4, 0, R + 4, 0, C, 0.9, 2); line(-R - 4, 0, R + 4, 0, B, 0.8);
  },
};

export const billy: Edition = {
  c: ["#ff4a8a", "#f0ff5a", "#2a2030"], wear: { top: "#ff4a8a", sleeves: "#1c1a24", hair: "#b8ff3a", legs: "#6a2a4a", shoes: "#2a2430" }, body: "rage", flow: "up", motes: 6,
  mote: ["..bb", ".bb.", "bbbb", "..b.", ".b.."],
  // paredão de caixas de som batendo no ritmo do show
  back({ t, R, H, A, B, C, px, disc, hoop, glow }) {
    const beat = Math.max(0, 1 - loop(t, 0.5) * 2.4), w = R * 0.62;
    for (const s of [-1, 1]) {
      glow(s * R * 0.75, -H * 0.5, 24, A, 0.25 + beat * 0.3);
      for (const [v, h, r] of [[0, H * 0.46, w * 0.36], [H * 0.48, H * 0.4, w * 0.3]] as const) {
        const u = s * (R * 0.72), y = -v - h;
        px(u - w / 2 - 1, y, w + 2, h, "#0f0c14"); px(u - w / 2, y + 1, w, h - 2, C); px(u - w / 2, y + 1, w, 1, "#5a4a66");
        disc(u, y + h / 2, r + 1, r + 1, "#0f0c14"); hoop(u, y + h / 2, r, r, A, 0.9); disc(u, y + h / 2, r * (0.45 + beat * 0.25), r * (0.45 + beat * 0.25), beat > 0.5 ? B : A);
      }
      for (let i = 0; i < 2; i++) { const p = loop(t, 0.5, i / 2); hoop(s * R * 0.9, -H * 0.24, 5 + p * 12, 7 + p * 15, B, (1 - p) * 0.75, 1, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9); }
    }
  },
};

export const calico: Edition = {
  c: ["#9a6af0", "#ffe45a", "#1c1430"], wear: { top: "#1e1a2c", detail: "#ffe45a", legs: "#3a2a68", shoes: "#ffe45a", hat: "#ffe45a", hair: "#4a2a80" }, body: "shine", flow: "up", motes: 6,
  mote: [".a.a.", "a...a", ".aaa.", ".aaa."],
  // a sombra gigante da gata Ava, que pisca atrás dela
  back({ t, R, H, A, B, C, disc, poly, line, glow, px, hoop }) {
    const y = -H * 0.66, r = R * 0.92, wag = sin(t * 1.6) * 6;
    glow(0, y, R + 18, A, 0.45);
    let u = r * 0.5, v = -4; for (let i = 0; i < 16; i++) { const n = r * 0.5 + i * 1.4 + sin(i * 0.4) * wag * 0.4, m = -4 - i * 1.9; line(u, v, n, m, C, 1, 4); u = n; v = m; }
    for (const s of [-1, 1]) { poly([[s * r * 0.98, y], [s * r * 0.86, y - r * 0.98], [s * r * 0.2, y - r * 0.6]], C); poly([[s * r * 0.8, y - r * 0.35], [s * r * 0.76, y - r * 0.8], [s * r * 0.4, y - r * 0.55]], A, 0.7); }
    disc(0, y, r, r * 0.8, C); hoop(0, y, r, r * 0.8, A, 0.75); poly([[-r * 0.8, y + r * 0.4], [r * 0.8, y + r * 0.4], [r * 0.95, 0], [-r * 0.95, 0]], C);
    const blink = loop(t, 3.4) > 0.95 ? 0.2 : 1;
    for (const s of [-1, 1]) { disc(s * r * 0.64, y - 1, 6, 5 * blink, B); glow(s * r * 0.64, y, 9, B, 0.4 * blink); px(s * r * 0.64 + sin(t * 0.8) * 2, y - 1 - 4 * blink, 2, 9 * blink, "#120c1c"); for (const q of [-2, 2]) line(s * r * 0.72, y + 9 + q, s * (r + 9), y + 8 + q * 2.4, A, 0.8); }
  },
};

export const celeste: Edition = {
  c: ["#ff8ae0", "#8ae8ff", "#ffe48a"], wear: { top: "#fff0fa", sleeves: "#ffb8ec", hair: "#ff8ae0", detail: "#8ae8ff", legs: "#c8a8ff", shoes: "#ffe48a" }, body: "prism", flow: "orbit", motes: 6,
  mote: ["..b..", ".bwb.", "bwwwb", ".bwb.", "..b.."],
  // carrossel de estrelas sob um arco-íris
  back({ t, R, H, A, B, C, hoop, glow, line, px, disc }) {
    glow(0, -H * 0.6, R + 20, A, 0.4);
    const list = ["#ff7a9a", "#ffb86a", "#ffe98a", "#8af0b0", "#7ad8ff", "#b090ff"];
    list.forEach((c, i) => hoop(0, -4, R + 5 - i * 2, H * 0.98 - i * 2.2, c, 0.9, 2, Math.PI, TAU));
    for (const s of [-1, 1]) for (const [d, r] of [[0, 6], [6, 4], [-6, 4]]) disc(s * (R + 1) + d, -3, r, r * 0.8, "#f4ecff", 0.95);
    // constelação do unicórnio
    const dots = [[-0.6, 0.42], [-0.3, 0.62], [0.05, 0.94], [0.34, 0.64], [0.62, 0.5], [0.5, 0.26]].map(([u, v]) => [u * R, -v * H] as const);
    dots.forEach(([u, v], i) => { const n = dots[i + 1]; if (n) line(u, v, n[0], n[1], B, 0.4); const a = 0.6 + 0.4 * sin(t * 3 + i); px(u - 1, v, 3, 1, "#ffffff", a); px(u, v - 1, 1, 3, "#ffffff", a); });
    hoop(0, 0, R, 5, C, 0.8);
  },
};

export const danny: Edition = {
  c: ["#ff7a2a", "#ffe06a", "#5a5662"], wear: { top: "#b8322a", sleeves: "#8a2420", legs: "#f0e8d8", detail: "#ffd84a", shoes: "#2a2430", hat: "#f0e8d8" }, body: "lava", flow: "up", motes: 6,
  mote: [".cc.", "cccc", "cccc", ".cc."],
  // decolagem: dois jatos de fogo e o alvo de teste pintado atrás
  back({ t, R, H, A, B, C, disc, hoop, px, glow, line }) {
    const y = -H * 0.64, r = R * 0.86;
    for (const [q, c] of [[1, "#e8dcc4"], [0.78, "#b8322a"], [0.54, "#e8dcc4"], [0.3, "#b8322a"]] as const) disc(0, y, r * q, r * q, c, 0.9);
    hoop(0, y, r, r, "#2a2230"); line(-r - 4, y, r + 4, y, "#2a2230", 0.8); line(0, y - r - 4, 0, y + r, "#2a2230", 0.8);
    for (const s of [-1, 1]) {
      const u = s * (R + 1); glow(u, -8, 26, A, 0.65);
      for (let i = 0; i < 26; i++) { const p = i / 26, w = Math.max(1, (1 - p) * 8 * (0.8 + 0.2 * sin(t * 22 + i))); px(u - w / 2, -26 + i, w, 1, A, 0.95); if (p < 0.7) px(u - w / 4, -26 + i, w / 2, 1, p < 0.35 ? "#ffffff" : B); }
      px(u - 3, -38, 7, 12, C); px(u - 3, -38, 2, 12, "#a8a4b4"); px(u - 2, -41, 5, 3, "#b8322a"); px(u - 1, -43, 3, 2, "#b8322a"); px(u - 4, -28, 9, 2, "#2a2630");
      for (let i = 0; i < 4; i++) { const p = loop(t, 0.9, i / 4); disc(u + s * p * 9, -p * 3, 2 + p * 4, 2 + p * 3, "#8a8490", (1 - p) * 0.75); }
    }
  },
};

export const doorman: Edition = {
  c: ["#ffd070", "#7ae0ff", "#3a1428"], wear: { top: "#1c2a4e", detail: "#ffd070", legs: "#141c34", hat: "#1c2a4e", shoes: "#ffd070", hair: "#f0e0b8" }, body: "stars", flow: "orbit", motes: 4,
  mote: ["aa...", "a.aaa", "aa.a."],
  // a porta dupla do Baroness aberta para outro lugar
  back({ t, R, H, A, B, C, px, poly, glow, hoop, disc }) {
    const w = R * 0.68, top = -H * 1.06;
    glow(0, -H * 0.5, R + 16, B, 0.45); px(-w - 3, top - 2, w * 2 + 6, -top + 2, C); px(-w - 3, top - 2, w * 2 + 6, 2, A); px(-w - 3, top, 2, -top, A); px(w + 1, top, 2, -top, A);
    px(-w, top + 2, w * 2, -top - 2, "#16244e");
    for (let i = 0; i < 5; i++) hoop(0, -H * 0.55, loop(t, 4, i / 5) * w, loop(t, 4, i / 5) * H * 0.5, i % 2 ? B : A, 0.5 * (1 - loop(t, 4, i / 5)));
    for (let i = 0; i < 16; i++) px((rnd(i) - 0.5) * w * 1.9, top + 4 + rnd(i + 9) * (-top - 8), 1, 1, i % 3 ? "#ffffff" : B, 0.5 + 0.5 * sin(t * 3 + i));
    for (const s of [-1, 1]) { const o = R * 0.5 + sin(t * 0.8) * 1.5; poly([[s * w, top + 2], [s * (w + o), top + 8], [s * (w + o), 3], [s * w, 0]], "#6a2038"); poly([[s * (w + 3), top + 8], [s * (w + o - 3), top + 12], [s * (w + o - 3), top + H * 0.5], [s * (w + 3), top + H * 0.48]], "#8a3048"); poly([[s * (w + 3), top + H * 0.58], [s * (w + o - 3), top + H * 0.6], [s * (w + o - 3), -1], [s * (w + 3), -4]], "#8a3048"); px(s * (w + o - 3) - 1, -H * 0.46, 3, 3, A); }
    px(-5, top - 6, 11, 4, A); disc(0, top - 6, 3, 3, A); px(0, top - 11, 1, 2, "#ffffff");
  },
};

export const drifter: Edition = {
  c: ["#e03a3a", "#ffb0a0", "#1a1018"], wear: { top: "#1c1820", detail: "#ff3a3a", legs: "#2a2028", hat: "#141018", hair: "#d8d0d4", shoes: "#141018" }, body: "ink", flow: "fall", motes: 6,
  mote: [".a.", ".a.", "aaa", "aba", ".a."],
  // floresta morta na noite sem fim, com olhos que abrem e fecham no escuro
  back(k) {
    const { t, R, H, A, px, disc, glow } = k, y = -H * 0.6;
    disc(0, y, R * 1.06, H * 0.52, "#3a0e1a", 0.9); disc(0, y + 3, R * 0.86, H * 0.4, "#5e1624", 0.9); disc(R * 0.1, y - 2, R * 0.52, R * 0.52, "#ff6a5a", 0.9); disc(R * 0.1 + 5, y - 5, R * 0.46, R * 0.46, "#5e1624"); glow(0, y, R + 18, A, 0.35);
    twig(k, -R * 0.86, 2, -1.5, H * 0.38, 5, "#0a060c"); twig(k, R * 0.84, 2, -1.66, H * 0.4, 5, "#0a060c");
    for (let i = 0; i < 6; i++) { const a = sin(t * 0.9 + i * 1.8), u = (i % 2 ? 1 : -1) * R * (0.56 + rnd(i) * 0.44), v = -H * (0.14 + rnd(i + 5) * 0.4); if (a > -0.2) { const h = a > 0.15 ? 2 : 1; px(u - 4, v - 1, 9, 4, "#0a060c", 0.8); px(u - 3, v, 2, h, "#ffd0a0"); px(u + 2, v, 2, h, "#ffd0a0"); } }
    for (let i = 0; i < 6; i++) disc(-R + ((i * 11 + t * 5) % (R * 2)), 0, 9, 3, "#6a2430", 0.6);
  },
  front({ t, R, H, A, line }) { const p = loop(t, 2.6); if (p < 0.16) for (let i = 0; i < 3; i++) line(-R * 0.7 + i * 7, -H * 0.85 + i * 2, -R * 0.7 + i * 7 + 16 * Math.min(1, p * 12), -H * 0.85 + i * 2 + 24 * Math.min(1, p * 12), A, 1 - p * 5, 2); },
};

export const dynamo: Edition = {
  c: ["#ffa04a", "#fff0c8", "#5a3ab0"], wear: { top: "#241a48", sleeves: "#3a2a6e", detail: "#ffa04a", legs: "#1c1638", hat: "#6a4ac0", shoes: "#ffa04a" }, body: "stars", flow: "orbit", motes: 7,
  mote: [".b.", "bwb", ".b."],
  // a estrela que virou buraco negro, com o disco de luz em volta
  back({ t, R, H, A, B, C, disc, hoop, glow, px }) {
    const y = -H * 0.62, r = R * 0.8;
    glow(0, y, R + 24, C, 0.7); glow(0, y, R + 8, A, 0.5);
    for (let i = 0; i < 3; i++) hoop(0, y, r + 5 - i * 2, r + 5 - i * 2, [C, A, B][i], 0.95, 2);
    disc(0, y, r, r, "#07050f");
    for (let i = 0; i < 46; i++) { const q = t * (0.5 + rnd(i) * 0.5) + rnd(i + 3) * TAU, d = R * (1 + rnd(i + 8) * 0.34); if (sin(q) < 0.1) px(cos(q) * d, y + sin(q) * d * 0.28 + cos(q) * 5, 2, 1, [A, B, C][i % 3], 0.9); }
  },
  front({ t, R, H, A, B, C, px }) { const y = -H * 0.62; for (let i = 0; i < 40; i++) { const q = t * (0.5 + rnd(i) * 0.5) + rnd(i + 3) * TAU, d = R * (1 + rnd(i + 8) * 0.34); if (sin(q) >= 0.1 && Math.abs(cos(q)) > 0.5) px(cos(q) * d, y + sin(q) * d * 0.28 + cos(q) * 5, 2, 1, [A, B, C][i % 3], 0.9); } },
};

import { mix, type Brush, type Pt } from "./brush";
import { bend, type Foe, type FoePose } from "./foeArt";
import { INK, TAU, flame, rope, shadow, wave } from "./foeBosses";

/**
 * Os chefões mais marcantes do Deadlock, refeitos pelo que a wiki mostra: o Walker, a mão da Lich e os dois Patronos.
 * Os Patronos têm uma segunda forma, para quando estão quase caindo. Mesma regra dos outros: olham para a esquerda, pés no (0, 0).
 */
const lean = (pose: FoePose, back = 4, ahead = -6) => (pose === "hit" ? ahead : pose === "wind" ? back : 0);
/** Galho que se divide: a galhada do Hidden King. */
const twig = (b: Brush, x: number, y: number, d: number, k: number, c: string) => {
  const at = (u: number, v: number): Pt => [x + d * u * k, y - v * k];
  const stem: Pt[] = [at(0, 0), at(7, 8), at(9, 18), at(16, 28), at(15, 38)];
  for (let i = 0; i < 4; i++) b.limb(...stem[i], ...stem[i + 1], 1.9 - i * 0.35, 1.5 - i * 0.35, c, true);
  for (const [from, u, v] of [[1, 16, 10], [2, 2, 26], [2, 19, 19], [3, 25, 32], [3, 9, 37]] as const) { b.limb(...stem[from], ...at(u, v), 1.1, 0.4, c); }
};

export const PATRON_ART: Record<"walker" | "lich" | "king" | "king2" | "mother" | "mother2", Foe> = {
  // ---------- autômato: corpo de sino com escotilha, quatro patas curtas e o olho erguido nas mãos ----------
  walker: {
    tall: 108, wide: 40, muzzle: [-22, -88], shot: "#ff9a3c", bits: "#b08a5a",
    draw: (b, { pose, f, s, c, walk }) => {
      const tan = "#c49a62", dark = "#7f5e3c", brass = "#e8bd5c", iron = "#4a4048", on = pose === "cast", y = pose === "wind" ? -3 : pose === "hit" ? 5 : Math.round(s), x = lean(pose);
      const leg = (px: number, st: number, col: string, up = 0) => { const h = Math.max(0, st) * 6 + up, fx = px - st * 4; b.limb(px + x * 0.4, -34 + y, fx, -10 - h, 7, 6, col, true); for (let i = 0; i < 3; i++) b.box(fx - 6, -26 + i * 6 - h * 0.7, 12, 1, shadow(col, 0.5)); b.poly([[fx - 10, -h], [fx - 9, -8 - h], [fx - 6, -11 - h], [fx + 7, -11 - h], [fx + 10, -8 - h], [fx + 11, -h]], iron); b.box(fx - 9, -9 - h, 18, 2, brass); for (let i = 0; i < 4; i++) b.box(fx - 8 + i * 5, -4 - h, 2, 2, "#fff0c0"); };
      leg(12, -walk, shadow(dark)); leg(-14, walk, shadow(dark));
      // braço de trás, corpo de sino e o cinto de rebites
      const ex = -7 + (pose === "wind" ? 12 : pose === "hit" ? -26 : on ? -11 : 0) + Math.round(c * 0.8), ey = -92 + (pose === "wind" ? -4 : pose === "hit" ? 26 : 0) + y;
      bend(b, [19 + x, -66 + y], [28 + x, -84 + y], [ex + 11, ey + 6], 4, shadow(dark, 0.15), true); b.ball(28 + x, -84 + y, 4.4, 4.4, brass, true);
      b.poly([[-20 + x, -74 + y], [-9 + x, -81 + y], [11 + x, -81 + y], [22 + x, -74 + y], [29 + x, -56 + y], [30 + x, -36 + y], [22 + x, -29 + y], [-21 + x, -29 + y], [-29 + x, -36 + y], [-27 + x, -56 + y]], tan);
      for (const px of [-19, 13, 22]) b.limb(px * 0.7 + x, -78 + y, px + x, -36 + y, 0.6, 0.6, `!${dark}`);
      b.box(-29 + x, -41 + y, 59, 7, dark); b.box(-29 + x, -41 + y, 59, 1, brass); b.box(-29 + x, -35 + y, 59, 1, brass); for (let i = 0; i < 9; i++) b.box(-26 + i * 6.6 + x, -39 + y, 2, 2, "#fff0c0");
      b.box(-10 + x, -84 + y, 22, 4, brass); for (const px of [16, 22]) { b.box(px + x, -82 + y, 4, 12, iron); const q = (f + px) % 6; b.ball(px + 2 + x + q, -85 + y - q * 1.6, 1.6 + q * 0.4, 1.6 + q * 0.4, `!${mix("#a49cac", INK, q / 9)}`); }
      // escotilha: o vidro com a fornalha dentro
      b.ball(-6 + x, -58 + y, 14.5, 14.5, brass, true); b.ball(-6 + x, -58 + y, 11, 11, "!#1a1018"); b.ball(-6 + x, -57 + y, 9, 9, `!${on || pose === "hit" ? "#e8641e" : "#7a2e16"}`); b.ball(-6 + x, -55 + y, 6, 5, `!${on ? "#fff0a0" : "#d8762a"}`); b.box(-17 + x, -59 + y, 22, 2, iron); b.box(-7 + x, -69 + y, 2, 22, iron); b.box(-13 + x, -66 + y, 4, 2, "#ffffff"); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.4; b.box(-6 + x + Math.cos(a) * 12.6, -58 + y + Math.sin(a) * 12.6, 2, 2, "#fff6d0"); }
      leg(27, walk, dark); leg(-27, -walk, tan);
      // o olho com pétalas de fogo, seguro acima da cabeça
      const open = on ? 6 : pose === "wind" ? 4 : pose === "hit" ? 3 : 0; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + f * 0.05, r = 15 + open + (i % 2) * 2; b.poly([[ex + Math.cos(a - 0.24) * 9, ey + Math.sin(a - 0.24) * 9], [ex + Math.cos(a) * r, ey + Math.sin(a) * r], [ex + Math.cos(a + 0.24) * 9, ey + Math.sin(a + 0.24) * 9]], i % 2 ? "#ff7a22" : "#ffb03a"); }
      b.ball(ex, ey, 10.5, 10.5, "#f0e4cc", true); b.ball(ex - 2, ey, 6.6, 6.6, `!${on ? "#ff7a2a" : "#c8542a"}`); b.ball(ex - 3, ey, 4.4, 4.4, `!${on ? "#ffe07a" : "#ff9a3c"}`); b.ball(ex - 3, ey, 1.8 + (on ? f % 2 : 0), 2.8, `!${on ? "#ffffff" : INK}`); b.box(ex - 5, ey - 7, 4, 2, "#ffffff");
      bend(b, [-22 + x, -66 + y], [-31 + x * 0.6, -82 + y], [ex - 9, ey + 8], 4.2, tan, true); b.ball(-31 + x * 0.6, -82 + y, 4.6, 4.6, brass, true); b.ball(-22 + x, -66 + y, 5.4, 5.4, brass, true); for (let i = 0; i < 3; i++) { b.limb(ex - 10 + i * 4, ey + 11, ex - 9 + i * 4, ey + 5, 1.5, 1, brass, true); b.limb(ex + 6 + i * 3, ey + 9 - i * 2, ex + 4 + i * 3, ey + 4 - i * 2, 1.4, 1, brass, true); }
    },
  },

  // ---------- A Lich: só restou a mão cortada, que anda na ponta dos dedos com a caixa de chumbo presa no pulso ----------
  lich: {
    tall: 98, wide: 44, muzzle: [-34, -50], shot: "#9affa0", bits: "#8f967c",
    draw: (b, { pose, f, s, c, walk }) => {
      const flesh = "#93a085", pale = "#c0c8a8", old = "#5f6a58", bone = "#e8dfc4", nail = "#2a2030", soul = "#8fff9a", y = pose === "wind" ? -7 : pose === "hit" ? 5 : Math.round(s * 1.4), x = lean(pose, 6, -8), lit = pose === "cast" || pose === "hit";
      /** Um dedo inteiro: junta de cima, junta do meio e a unha no chão. */
      const finger = (bx: number, by: number, kx: number, ky: number, tx: number, ty: number, r: number, col: string) => { b.limb(bx + x, by + y, kx + x * 0.6, ky + y, r + 0.8, r, col, true); b.limb(kx + x * 0.6, ky + y, (kx + tx) / 2 + (tx - bx) * 0.12, (ky + ty) / 2 - 4, r, r - 0.7, col, true); b.limb((kx + tx) / 2 + (tx - bx) * 0.12, (ky + ty) / 2 - 4, tx, ty - 2, r - 0.7, r - 1.6, col, true); b.ball(kx + x * 0.6, ky + y, r + 0.7, r + 0.4, mix(col, pale, 0.4), true); b.limb(tx, ty - 3, tx - 3 * Math.sign(bx - tx || 1), ty, 1.7, 0.6, `!${nail}`); };
      const st = (i: number) => walk * (i % 2 ? 5 : -5), up = (i: number) => Math.max(0, walk * (i % 2 ? 1 : -1)) * -5;
      // pulso cortado, osso, caixa de chumbo aberta e o véu
      b.poly([[20 + x, -66 + y], [32 + wave(f, 0, 2), -44 + y], [43 + wave(f, 0.2, 3), -26 + y], [36 + wave(f, 0.35, 3), -14 + y], [27, -30 + y], [16, -34 + y]], "#4a3f5e"); for (let i = 0; i < 3; i++) b.limb(23 + i * 3, -54 + y, 28 + i * 4 + wave(f, i * 0.2, 2), -26 + y, 0.5, 0.4, "!#8a7aa8");
      b.limb(12 + x, -52 + y, 27 + x, -78 + y, 13, 9.5, old, true); b.limb(26 + x, -78 + y, 31 + x, -90 + y, 3.4, 2.8, bone, true); b.limb(31 + x, -76 + y, 37 + x, -86 + y, 2.6, 2.2, bone, true); b.ball(31 + x, -91 + y, 3.6, 3, bone, true); b.ball(37 + x, -87 + y, 3, 2.6, bone, true);
      for (const [px, py] of [[17, -68], [24, -72], [31, -70]] as const) b.poly([[px + x, py + y], [px + 6 + x, py + 2 + y], [px + 4 + x, py - 8 + y + (px % 2) * 2]], "#8a4a50");
      b.limb(9 + x, -64 + y, 28 + x, -56 + y, 3, 3, "#5a6070", true); b.limb(9 + x, -65 + y, 28 + x, -57 + y, 0.6, 0.6, "!#b8c0d0"); for (let i = 0; i < 4; i++) b.limb(28 + i * 2 + x * 0.5, -55 + i * 6 + y, 29 + i * 2 + x * 0.5, -51 + i * 6 + y, 1.4, 1.4, "#8a90a0", true); b.poly([[26, -32 + y], [46, -30 + y], [44, -14 + y], [27, -15 + y]], "#5a6070"); b.box(27, -31 + y, 18, 2, "#a8b0c0"); b.ball(36, -22 + y, 3.4, 3.4, `!${soul}`); b.ball(36, -22 + y, 1.6, 1.6, "!#ffffff");
      // dedos de trás e o polegar
      finger(14, -40, 33, -39, 40 + st(1), up(1), 7, shadow(old, 0.1)); finger(-8, -50, -20, -59, -22 + st(2), up(2), 6.4, shadow(flesh, 0.35));
      // as costas da mão, com tendões e a marca acesa
      b.ball(4 + x, -48 + y, 25, 19, flesh, true); b.ball(-12 + x, -48 + y, 13, 14, flesh); for (let i = 0; i < 4; i++) b.limb(12 - i * 2 + x, -58 + i * 4 + y, -13 + i * 2 + x, -61 + i * 7 + y, 1.1, 0.8, `!${pale}`); for (const [px, py] of [[8, -42], [-3, -39], [13, -50]] as const) b.ball(px + x, py + y, 2.6, 1.8, `!${old}`);
      b.ball(2 + x, -50 + y, 7.5, 7, "!#14301c"); b.ball(2 + x, -50 + y, 5.5, 5, `!${lit ? "#c8ffd0" : "#4fc870"}`); b.poly([[1 + x, -55 + y], [4 + x, -50 + y], [1 + x, -45 + y], [-1 + x, -50 + y]], lit ? "#ffffff" : "#0e2414", true); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + f * 0.12; b.box(2 + x + Math.cos(a) * 11, -50 + y + Math.sin(a) * 9.5, 2, 2, soul); }
      // dedos da frente: o indicador aponta quando ela lança o feitiço
      finger(9, -36, 15, -31, 13 + st(3), up(3), 7, flesh); finger(-8, -38, -21, -39, -21 + st(4), up(4), 7, flesh); b.limb(-20 + x * 0.6, -36 + y, -24 + x * 0.4, -28 + y * 0.6, 7, 6.6, "#e8bd5c", true); b.ball(-25 + x * 0.5, -32 + y * 0.8, 2.4, 2.4, "!#c86aff");
      if (pose === "wind") { b.limb(-15 + x, -54 + y, -28, -76, 7.4, 6.6, flesh, true); b.limb(-28, -76, -21, -95, 6.2, 4.6, flesh, true); b.ball(-28, -76, 7, 6.4, pale, true); b.limb(-20, -97, -19, -103, 1.8, 0.6, `!${nail}`); }
      else if (lit) { const py = -54 + (pose === "cast" ? Math.round(c * 2) : 6); b.limb(-15 + x, -52 + y, -31, py - 5, 7.4, 6.6, flesh, true); b.limb(-31, py - 5, -47, py + 2, 6.2, 4.4, flesh, true); b.ball(-31, py - 5, 7, 6.4, pale, true); b.limb(-47, py + 2, -53, py + 4, 1.8, 0.6, `!${nail}`); b.ball(-55, py + 4, 3 + (f % 2), 3 + (f % 2), `!${soul}`); }
      else finger(-15, -50, -35, -54, -43 + st(5), up(5), 7, flesh);
    },
  },

  // ---------- Hidden King: a sombra alta, de galhada fina e mãos douradas, presa à efígie em chamas ----------
  king: {
    tall: 112, wide: 38, muzzle: [-34, -66], floats: true, shot: "#ff9a2a", bits: "#1c1424",
    draw: (b, { pose, f, s, c }) => {
      const cloak = "#1b1426", fold = "#332643", gold = "#d8a24a", straw = "#c08a48", dark = "#5a3a20", y = Math.round(s * 1.8) - (pose === "wind" ? 5 : 0) + (pose === "hit" ? 3 : 0), x = lean(pose, 5, -8), FIRE = ["#d8431c", "#ff9a2a", "#fff0a0"] as const;
      // a efígie de vime caída embaixo dele, queimando
      for (let i = 0; i < 6; i++) flame(b, -25 + i * 11, 0, 22 + (i % 3) * 6 + (pose === "cast" ? 6 : 0), f, i, FIRE);
      b.limb(-28, -5, 28, -9, 4.4, 5, straw, true); b.limb(-16, -4, -30, -15, 2.4, 1.8, straw, true); b.limb(14, -8, 24, -20, 2.6, 1.8, straw, true); b.ball(31, -11, 5.6, 5.6, straw, true); b.box(28, -13, 2, 2, "#ffd23a"); b.box(32, -13, 2, 2, "#ffd23a"); for (let i = 0; i < 7; i++) b.limb(-24 + i * 7, -10, -21 + i * 7, -3, 0.5, 0.5, `!${dark}`);
      for (let i = 0; i < 5; i++) flame(b, -21 + i * 12, 1, 11 + (i % 2) * 4, f, i + 9, FIRE);
      // cordas que o prendem à efígie
      for (const [u, v] of [[-17, -14], [18, -16]] as const) rope(b, [[u, -6], [u * 0.9 + wave(f, 0.2, 1), -20], [v * 0.3 + x * 0.5, -40 + y]], 0.8, 0.8, "#c8b890");
      // manto rasgado
      b.poly([[-9 + x, -90 + y], [13 + x, -91 + y], [23 + x * 0.5, -72 + y], [28 + wave(f, 0, 2), -44 + y], [35 + wave(f, 0.1, 3), -20 + y], [26 + wave(f, 0.2, 3), -26 + y], [21 + wave(f, 0.3, 3), -11 + y], [12 + wave(f, 0.4, 2), -23 + y], [4 + wave(f, 0.5, 3), -9 + y], [-5 + wave(f, 0.6, 2), -22 + y], [-14 + wave(f, 0.7, 3), -12 + y], [-19 + wave(f, 0.8, 2), -36 + y], [-18 + x * 0.6, -66 + y]], cloak);
      for (let i = 0; i < 6; i++) b.limb(-7 + i * 4 + x, -80 + y, -14 + i * 8 + wave(f, i * 0.14, 2), -22 + y, 1, 0.6, `!${fold}`); b.limb(1 + x, -78 + y, 2 + x * 0.4, -30 + y, 1.6, 0.8, "!#4a2a1c"); for (let i = 0; i < 4; i++) b.box(0 + x * (1 - i / 5), -72 + i * 9 + y, 3, 2, i % 2 ? "#ff9a2a" : "#ffd23a");
      // gola alta
      b.poly([[-18 + x, -98 + y], [-8 + x, -84 + y], [-10 + x, -73 + y], [-19 + x, -78 + y]], fold); b.poly([[24 + x, -99 + y], [13 + x, -85 + y], [14 + x, -73 + y], [25 + x, -79 + y]], shadow(fold, 0.3)); b.limb(-18 + x, -98 + y, -10 + x, -76 + y, 0.6, 0.6, `!${gold}`); b.limb(24 + x, -99 + y, 14 + x, -76 + y, 0.6, 0.6, `!${shadow(gold, 0.3)}`);
      // braço de trás, comprido e dourado
      const arm = (sh: Pt, el: Pt, hd: Pt, spread: number, col: string) => { b.limb(...sh, ...el, 4.4, 3, cloak, true); b.limb(...el, ...hd, 2.6, 1.8, col, true); b.ball(...hd, 3.2, 3, col, true); for (let i = 0; i < 4; i++) { const a = Math.PI + (i - 1.5) * 0.42 + spread, k: Pt = [hd[0] + Math.cos(a) * 7, hd[1] + Math.sin(a) * 7]; b.limb(...hd, ...k, 1.5, 1.2, col, true); b.limb(...k, k[0] + Math.cos(a - 0.5) * 6, k[1] + Math.sin(a - 0.5) * 6, 1.1, 0.4, col); } };
      arm([17 + x, -78 + y], [30, -66 + y], pose === "cast" ? [40, -88 + y] : [36, -48 + y], pose === "cast" ? 2.3 : -2.2, shadow(gold, 0.25));
      // cabeça: escuridão com dois olhos pequenos e a galhada
      const hx = 1 + x, hy = -90 + y; twig(b, hx + 6, hy - 6, 1, 0.62, "#8a745a"); twig(b, hx - 4, hy - 6, -1, 0.62, "#c0a680");
      b.poly([[hx - 8, hy - 4], [hx - 4, hy - 9], [hx + 5, hy - 9], [hx + 10, hy - 3], [hx + 8, hy + 8], [hx, hy + 16], [hx - 7, hy + 8]], "#0b0711"); b.limb(hx - 8, hy - 3, hx - 7, hy + 7, 0.5, 0.5, "!#5a4678");
      const big = pose === "wind" || pose === "hit" || pose === "cast" ? 1 : 0; b.box(hx - 6, hy - 1, 4 + big, 2 + big, "#ffd23a"); b.box(hx + 2, hy - 1, 4 + big, 2 + big, "#ffd23a"); b.box(hx - 5, hy - 1, 2, 1, "#ffffff"); b.box(hx + 3, hy - 1, 2, 1, "#ffffff"); if (big) { b.poly([[hx - 4, hy + 5], [hx + 4, hy + 5], [hx, hy + 11]], "#ff7a1e", true); }
      arm([-14 + x, -78 + y], pose === "hit" ? [-30, -72] : pose === "wind" ? [-29, -86] : [-28, -66 + y], pose === "hit" ? [-46, -52] : pose === "wind" ? [-26, -104] : pose === "cast" ? [-42, -76 + y] : [-37, -50 + y + Math.round(c)], pose === "wind" ? 1.2 : pose === "cast" ? 0.3 : -0.5, gold);
    },
  },
  // segunda forma: a cabeça de tábuas partidas, acesa por dentro
  king2: {
    tall: 100, wide: 36, muzzle: [-24, -42], floats: true, shot: "#ffd23a", bits: "#8a5a34",
    draw: (b, { pose, f, s }) => {
      const wood = "#8a5c38", pale = "#b8824e", dark = "#4a2c1c", glow = pose === "cast" || pose === "hit" ? "#fff6c0" : "#ffd23a", y = Math.round(s * 3) - 16, x = lean(pose, 7, -14), jaw = pose === "cast" ? 9 + (f % 2) * 2 : pose === "hit" ? 11 : pose === "wind" ? 5 : 3, FIRE = ["#d8431c", "#ff9a2a", "#fff0a0"] as const;
      twig(b, 14 + x, -62 + y, 1, 0.85, "#8a745a"); twig(b, -8 + x, -62 + y, -1, 0.85, "#c0a680");
      for (let i = 0; i < 6; i++) flame(b, -14 + i * 8 + x * 0.6, -48 + y - (i % 2) * 6, 24 + (i % 3) * 5, f, i, FIRE);
      // fogo de dentro, e as tábuas por cima com vãos
      b.ball(2 + x, -36 + y, 23, 25, "!#5a1810"); b.ball(1 + x, -34 + y, 18, 19, "!#d8581c"); b.ball(0 + x, -33 + y, 11, 12, `!${glow}`);
      const plank = (x0: number, y0: number, x1: number, y1: number, r: number, col: string) => { b.limb(x0 + x, y0 + y, x1 + x, y1 + y, r, r * 0.85, col, true); b.limb(x0 + x + 1, y0 + y, x1 + x - 1, y1 + y, 0.4, 0.4, `!${dark}`); };
      plank(-22, -58, 26, -62, 4.4, wood); plank(-25, -48, -9, -52, 4, pale); plank(10, -53, 29, -48, 4, wood); plank(-1, -52, 2, -30, 3.4, pale); plank(-26, -40, -22, -20, 3.8, pale); plank(28, -42, 25, -18, 4.2, shadow(wood, 0.2)); plank(-21, -29, -8, -27, 3.4, wood); plank(12, -29, 23, -28, 3.6, wood);
      for (let i = 0; i < 6; i++) b.poly([[-17 + i * 7 + x, -25 + y], [-12 + i * 7 + x, -25 + y], [-14 + i * 7 + x, -17 + y + (i % 2) * 3]], pale);
      plank(-20 + (jaw > 4 ? 2 : 0), -11 + jaw, 20, -9 + jaw, 4.2, wood); for (let i = 0; i < 5; i++) b.poly([[-15 + i * 7 + x, -13 + jaw + y], [-10 + i * 7 + x, -13 + jaw + y], [-12 + i * 7 + x, -20 + jaw + y]], pale);
      for (const [px, k] of [[-14, 1], [13, -1]] as const) { b.poly([[px - 7 + x, -45 + y - k * 2], [px + 7 + x, -45 + y + k * 2], [px + 5 + x, -36 + y], [px - 5 + x, -36 + y]], glow, true); b.box(px - 2 + x, -42 + y, 4, 4, "#ffffff"); }
      for (const [px, py] of [[-22, -58], [24, -61], [-24, -30], [26, -28]] as const) b.box(px + x, py + y, 2, 2, "#e8d8c0");
      // tábuas soltas girando em volta
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + (f / 6) * (TAU / 5), px = 2 + Math.cos(a) * 40, py = -34 + Math.sin(a) * 28 + y; b.limb(px + x * 0.5, py, px + x * 0.5 + Math.cos(a + 1) * 9, py + Math.sin(a + 1) * 9, 1.9, 1.4, i % 2 ? wood : pale, true); }
    },
  },

  // ---------- Archmother: o manto claro de braços abertos, a máscara rachada e a efígie de cristal ----------
  mother: {
    tall: 114, wide: 40, muzzle: [-34, -70], floats: true, shot: "#6ab8ff", bits: "#a8d8f0",
    draw: (b, { pose, f, s, c }) => {
      const robe = "#b8d8f0", fold = "#7aa0cc", deep = "#46689a", verd = "#8fc0b0", ice = "#8fe0ff", core = "#f4fcff", y = Math.round(s * 1.8) - (pose === "wind" ? 5 : 0) + (pose === "hit" ? 3 : 0), x = lean(pose, 5, -8), BLUE = ["#1f5ad8", "#5ab8ff", "#ffffff"] as const;
      // efígie de cristal com fogo azul
      for (let i = 0; i < 6; i++) flame(b, -25 + i * 11, 0, 20 + (i % 3) * 6 + (pose === "cast" ? 6 : 0), f, i, BLUE);
      for (const [px, h, w] of [[-26, 17, 5], [-14, 25, 6], [0, 19, 6], [13, 27, 6], [26, 16, 5]] as const) { b.poly([[px - w, 0], [px - w + 1, -h * 0.6], [px + 1, -h], [px + w, -h * 0.55], [px + w - 1, 0]], px % 4 ? "#5aa8e8" : ice); b.limb(px - 1, -h + 4, px - 2, -3, 0.5, 0.4, `!${core}`); }
      // halo de raios atrás
      for (let i = 0; i < 9; i++) { const a = -2.75 + i * 0.3; b.limb(2 + x + Math.cos(a) * 25, -82 + y + Math.sin(a) * 25, 2 + x + Math.cos(a) * (30 + (i % 2) * 4), -82 + y + Math.sin(a) * (30 + (i % 2) * 4), 0.8, 0.4, `!${ice}`); }
      // manto comprido, transparente embaixo
      b.poly([[-9 + x, -76 + y], [13 + x, -77 + y], [20 + x * 0.5, -54 + y], [23 + wave(f, 0, 2), -36 + y], [31 + wave(f, 0.1, 3), -14 + y], [20 + wave(f, 0.2, 3), -20 + y], [13 + wave(f, 0.3, 3), -9 + y], [4 + wave(f, 0.4, 2), -18 + y], [-5 + wave(f, 0.5, 3), -8 + y], [-13 + wave(f, 0.6, 2), -20 + y], [-24 + wave(f, 0.7, 3), -13 + y], [-18 + wave(f, 0.8, 2), -40 + y], [-15 + x * 0.6, -58 + y]], robe);
      for (let i = 0; i < 7; i++) b.limb(-7 + i * 3.2 + x, -70 + y, -17 + i * 7 + wave(f, i * 0.12, 2), -18 + y, 1, 0.7, `!${i % 2 ? fold : core}`); b.limb(-12 + x, -73 + y, 16, -46 + y, 3, 3.4, fold, true); b.ball(-6 + x, -69 + y, 3, 3, "#e8d08a", true); b.box(-7 + x, -70 + y, 2, 2, ice);
      // mangas largas e as mãos abertas
      const arm = (sh: Pt, el: Pt, hd: Pt, back: boolean) => { const col = back ? fold : robe; b.poly([[sh[0], sh[1] - 4], [el[0], el[1] - 4], [hd[0], hd[1] - 2], [hd[0] + (back ? -3 : 3), hd[1] + 9 + wave(f, back ? 0.2 : 0.6, 2)], [el[0], el[1] + 13 + wave(f, 0.4, 2)], [sh[0], sh[1] + 8]], col); b.limb(sh[0], sh[1] - 3, el[0], el[1] - 3, 0.6, 0.6, `!${core}`); const d = hd[0] < 0 ? -1 : 1; b.ball(hd[0] + d * 2, hd[1], 2.6, 2.4, verd, true); for (let i = -1; i <= 1; i++) b.limb(hd[0] + d * 2, hd[1], hd[0] + d * 9, hd[1] - 3 + i * 3, 1.1, 0.5, verd, true); };
      const lift = pose === "cast" ? -14 : pose === "wind" ? -20 : 0; arm([14 + x, -72 + y], [28, -70 + y + lift * 0.5], [40, -72 + y + lift + Math.round(c)], true);
      arm([-11 + x, -72 + y], pose === "hit" ? [-28, -68] : [-27, -70 + y + lift * 0.5], pose === "hit" ? [-46, -56] : [-38, -72 + y + lift - Math.round(c)], false);
      if (pose === "cast" || pose === "wind") for (const px of [-42, 44]) { const py = -84 + y + lift; b.poly([[px, py - 11], [px + 5, py], [px, py + 9], [px - 5, py]], ice); b.box(px - 1, py - 6, 1, 9, core); }
      // cabeça: máscara da Liberdade, coroa de sete raios e a rachadura
      const hx = 0 + x, hy = -87 + y; b.limb(hx + 2, hy + 9, 2 + x, -72 + y, 4, 4.6, deep); b.ball(hx + 4, hy, 10, 11, "#5a8a88", true);
      for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.38, r = i === 3 ? 26 : 23; b.limb(hx + 1 + Math.cos(a) * 9, hy - 4 + Math.sin(a) * 9, hx + 1 + Math.cos(a) * r, hy - 4 + Math.sin(a) * r, 1.9, 0.5, verd, true); }
      b.poly([[hx - 11, hy - 8], [hx - 5, hy - 13], [hx + 8, hy - 13], [hx + 13, hy - 8], [hx + 12, hy - 4], [hx - 10, hy - 4]], verd); for (let i = 0; i < 5; i++) b.box(hx - 8 + i * 4, hy - 9, 2, 2, "#2f5a60");
      b.poly([[hx - 9, hy - 5], [hx + 7, hy - 5], [hx + 7, hy + 5], [hx + 2, hy + 12], [hx - 5, hy + 12], [hx - 9, hy + 5]], mix(verd, "#f0fff8", 0.45)); b.box(hx - 7, hy - 2, 5, 1, "#3f6a68"); b.box(hx, hy - 2, 5, 1, "#3f6a68"); for (const px of [-7, 0]) { b.box(hx + px, hy, 5, 3, "#0c1830"); b.box(hx + px + 1, hy, 3, 2, pose === "cast" || pose === "hit" ? "#ffffff" : ice); } b.limb(hx - 3, hy, hx - 4, hy + 5, 0.5, 0.7, "!#e8fff8"); b.box(hx - 5, hy + 8, 5, 1, "#3f6a68"); if (pose === "cast" || pose === "hit") b.box(hx - 5, hy + 8, 5, 3, "#0c1830");
      for (const [ax, ay, bx, by] of [[5, -13, 3, -5], [3, -5, 6, 1], [6, 1, 2, 6], [2, 6, 4, 11], [6, 1, 8, 3]] as const) b.limb(hx + ax, hy + ay, hx + bx, hy + by, 0.6, 0.6, "!#2a78e8"); 
    },
  },
  // segunda forma: a cabeça de pedra rachada, com o azul vazando
  mother2: {
    tall: 100, wide: 34, muzzle: [-24, -46], floats: true, shot: "#8fe8ff", bits: "#5a80b0",
    draw: (b, { pose, f, s }) => {
      const stone = "#54749c", pale = "#86a8cc", dark = "#26385a", cy = pose === "cast" || pose === "hit" ? "#ffffff" : "#7af0ff", y = Math.round(s * 3) - 16, x = lean(pose, 7, -14), jaw = pose === "cast" ? 7 + (f % 2) * 2 : pose === "hit" ? 9 : pose === "wind" ? 4 : 1, BLUE = ["#1f5ad8", "#5ab8ff", "#ffffff"] as const;
      for (let i = 0; i < 7; i++) { const a = -2.8 + i * 0.41, r = i === 3 ? 50 : 44 + (i % 2) * 3, broken = i === 5 ? 0.72 : 1, bx = 2 + x + Math.cos(a) * 22, by = -42 + y + Math.sin(a) * 22; b.poly([[bx - Math.sin(a) * 5, by + Math.cos(a) * 5], [2 + x + Math.cos(a) * r * broken, -42 + y + Math.sin(a) * r * broken], [bx + Math.sin(a) * 5, by - Math.cos(a) * 5]], i % 2 ? stone : pale); }
      for (let i = 0; i < 5; i++) flame(b, -12 + i * 8 + x * 0.6, 0 + y + jaw, 15 + (i % 2) * 6, f, i, BLUE);
      b.poly([[-22 + x, -58 + y], [-11 + x, -68 + y], [14 + x, -68 + y], [27 + x, -56 + y], [28 + x, -30 + y], [20 + x, -16 + y], [-14 + x, -16 + y], [-22 + x, -28 + y]], stone); b.box(-24 + x, -58 + y, 52, 6, pale); b.box(-24 + x, -53 + y, 52, 1, dark); for (let i = 0; i < 6; i++) b.box(-19 + i * 8 + x, -57 + y, 4, 3, dark);
      b.poly([[-14 + x, -14 + jaw + y], [19 + x, -14 + jaw + y], [12 + x, -1 + jaw + y], [-7 + x, -1 + jaw + y]], pale); b.box(-14 + x, -16 + y, 33, 2 + jaw, "#0c1830"); if (jaw > 3) b.box(-9 + x, -14 + y, 24, jaw - 2, cy);
      for (const px of [-16, 6]) { b.poly([[px + x, -46 + y], [px + 13 + x, -44 + y], [px + 11 + x, -36 + y], [px + 2 + x, -36 + y]], "#0c1830", true); b.box(px + 3 + x, -43 + y, 7, 5, cy); b.box(px + 5 + x, -42 + y, 3, 3, "#ffffff"); b.limb(px + x, -48 + y, px + 13 + x, -47 + y, 1.2, 1.2, pale, true); } b.poly([[-2 + x, -44 + y], [2 + x, -44 + y], [3 + x, -26 + y], [-5 + x, -26 + y]], pale); b.box(-10 + x, -20 + y, 22, 1, dark);
      for (const l of [[[10, -68], [14, -58], [21, -50], [19, -38], [25, -28]], [[21, -50], [28, -47]], [[-18, -60], [-13, -52], [-20, -44]], [[-15, -34], [-9, -28], [-13, -19]], [[19, -38], [12, -32], [15, -22]]]) for (let i = 0; i + 1 < l.length; i++) b.limb(l[i][0] + x, l[i][1] + y, l[i + 1][0] + x, l[i + 1][1] + y, 1, 0.8, `!${cy}`);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU - (f / 6) * (TAU / 6), px = 2 + Math.cos(a) * 41, py = -38 + Math.sin(a) * 27 + y, h = 5 + (i % 2) * 3; b.poly([[px + x * 0.5, py - h], [px + 4 + x * 0.5, py], [px + x * 0.5, py + h], [px - 4 + x * 0.5, py]], i % 2 ? pale : "#8fe0ff"); }
    },
  },
};

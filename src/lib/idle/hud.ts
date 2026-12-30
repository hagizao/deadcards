import { ACTS_AT, type SceneKey } from "./places";
import { drawConsole } from "./furnitureArt";
import { levelColor } from "./level";
import { fit, labelWidth, pixelLabel } from "./pixelLabel";
import { VIEW_H } from "./scenes";
import { canvas, type Sprite } from "./sprites";

/** Painel do jogo, desenhado no próprio palco: a placa da onda em cima e, embaixo do chão, os heróis e os números da pessoa. */

type G = CanvasRenderingContext2D;
export type HudText = { wave: (n: number) => string; scenes: Record<SceneKey, string>; best: string; souls: string; /** Quanto falta para o herói voltar. */ secs: (n: number) => string; /** Nível por extenso e curto, para o palco estreito. */ level: (n: number) => string; lv: (n: number) => string };
/** O que muda fora da luta e o motor não sabe. */
export type HudStats = { /** Recorde já escrito, "4-130". */ best: string; souls: number; names: string[]; /** Nível da carta de cada vaga. */ levels?: (number | undefined)[]; /** Quanto falta para o próximo nível de cada uma, de 0 a 1. */ shares?: (number | undefined)[]; /** Parte da largura embaixo do menu aberto, à direita: a luta e as plaquinhas dos heróis cabem no que sobra. */ menu?: number; /** O alvo da run, já escrito. */ goal?: string };
export type HudHero = { name: string; level?: number; share?: number; face: Sprite; tall: number; ring: string; hp: number; shield: number; charge: number; dead: boolean; back: number };

/** Altura do painel de baixo: os três heróis e, sob eles, uma faixa com os números. */
export const HUD_H = 73;
/** No palco estreito, até onde vão as placas dos heróis; o resto é a faixa dos números. */
export const TEAM_H = 43;
/** No palco largo os números vão para o canto de cima e sobra só a faixa dos heróis. */
export const WIDE_H = 32;

const INK = "#0a1014", CREAM = "#ffefd7", GOLD = "#dfb15e";
const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

function bar(g: G, x: number, y: number, w: number, h: number, k: number, c: string, hi: string) {
  box(g, x, y, w, h, INK); box(g, x + 1, y + 1, w - 2, h - 2, "#1c100d");
  const full = Math.round((w - 2) * Math.max(0, Math.min(1, k)));
  if (full > 0) { box(g, x + 1, y + 1, full, h - 2, c); box(g, x + 1, y + 1, full, 1, hi); }
}

/** Os ícones dos números, com até 11 por 11 pontos. */
const ICONS = {
  best: ["..hhhhhhh..", "ooyhyyyyooo", "o.yhyyyyo.o", "oo.yhyyo.oo", "..o.yyo.o..", "....yyo....", ".....o.....", "....yyo....", "..hyyyyyo..", "..ooooooo.."],
  souls: ["....x....", "...xx....", "..xoxx...", "..xooxxx.", ".xooooox.", "xoowoooxx", "xowwwooox", "xoowwooox", ".xooooox.", "..xxxxx.."],
};
const INKS: Record<string, string> = { h: "#ffe6a8", y: GOLD, o: "#b07a30" };
const SOUL_INKS: Record<string, string> = { x: "#1f8f7a", o: "#6fffdc", w: "#ffffff" };
function icon(g: G, key: keyof typeof ICONS, cx: number, cy: number) {
  const rows = ICONS[key], inks = key === "souls" ? SOUL_INKS : INKS, x = Math.round(cx - rows[0].length / 2), y = Math.round(cy - rows.length / 2);
  for (const [dx, dy, shadow] of [[1, 1, true], [0, 0, false]] as const) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ".") box(g, x + i + dx, y + j + dy, 1, 1, shadow ? INK : inks[c]); }));
}

/** Onda e lugar, no alto e no centro. `pop` é o destaque de quando a onda vira. */
export function wavePlate(g: G, vw: number, wave: number, scene: SceneKey, text: HudText, pop: number, /** De quantas em quantas ondas vem o chefão. */ every = 0) {
  const name = text.wave(wave).toUpperCase();
  pixelLabel(g, name, vw / 2, 13, "display", pop > 0 ? "#ffffff" : CREAM);
  pixelLabel(g, text.scenes[scene], vw / 2, 26, "text", "#a8c4c2");
  if (every) road(g, vw / 2, 36, ((wave - 1) % every) / (every - 1));
}
/** Largura do caminho até o chefão, e a altura do alvo da run quando ele fica embaixo do caminho. */
const ROAD = 84;
export const GOAL_Y = 49;
/** O caminho até o chefão: enche a cada onda, com um marco onde o cenário muda e a caveira no fim. */
function road(g: G, cx: number, y: number, k: number) {
  const w = ROAD, x = Math.round(cx - w / 2) - 4, near = k >= ACTS_AT[1];
  box(g, x, y - 1, w, 4, INK); box(g, x + 1, y, w - 2, 2, "#2c3a40"); box(g, x + 1, y, (w - 2) * k, 2, near ? "#e0554a" : GOLD); box(g, x + 1, y, (w - 2) * k, 1, near ? "#ffa08a" : "#ffe6a8");
  for (const a of ACTS_AT) { const m = x + w * a; box(g, m - 2, y - 2, 4, 6, INK); box(g, m - 1, y - 1, 2, 4, k >= a ? "#ffe6a8" : "#5a6c72"); }
  const s = x + w + 4, c = near ? "#ffd8c8" : "#8a9a9e"; box(g, s - 5, y - 4, 10, 8, INK); box(g, s - 3, y - 5, 6, 11, INK); box(g, s - 4, y - 3, 8, 6, c); box(g, s - 3, y - 4, 6, 1, c); box(g, s - 2, y + 3, 4, 2, c); box(g, s - 3, y - 1, 2, 2, near ? "#c82a2a" : INK); box(g, s + 1, y - 1, 2, 2, near ? "#c82a2a" : INK);
}
/** Na luta com o chefão a barra dele toma o centro e a onda vai para o canto, se couber. */
export function waveCorner(g: G, vw: number, wave: number) {
  const n = String(wave), w = labelWidth(n, "display") + 8;
  if (vw < 300) return;
  pixelLabel(g, n, vw - w / 2 - 1, 28, "display", CREAM);
}

/** A madeira do painel fica pronta: só é refeita quando muda a largura, o time ou quem está de pé. */
let wood: { key: string; c: HTMLCanvasElement } | undefined;
function backing(vw: number, h: number, each: number, heroes: HudHero[], tall: boolean) {
  const key = [vw, h, each, ...heroes.map((u) => u.ring + u.dead)].join();
  if (wood?.key !== key) { const { c, g } = canvas(vw, h); drawConsole(g, vw, h, tall ? TEAM_H : h, heroes.map((u, i) => ({ x: 2 + i * (each + 2), w: each, tint: u.dead ? "#4a4644" : u.ring }))); wood = { key, c }; }
  return wood.c;
}

export function consolePanel(g: G, vw: number, heroes: HudHero[], stats: HudStats | null, text: HudText, fmt: (n: number) => string, time: number, /** Quem chama escreve os números, em outra escala. */ bare = false, /** Largura livre do menu. */ clear = vw) {
  const top = VIEW_H + 3, each = Math.floor((clear - 8) / 3);
  // no palco estreito o nível tem linha própria, senão ele cortaria o nome
  const tall = !!stats, row = tall ? 11 : 0, pad = tall ? 0 : 2;
  g.drawImage(backing(vw, tall ? HUD_H : WIDE_H, each, heroes, tall), 0, VIEW_H);
  heroes.forEach((h, i) => {
    const x = 2 + i * (each + 2), dim = h.dead, ready = h.charge >= 1 && !dim;
    // retrato: a cabeça do boneco sobre a cor do time
    const py = top + 2 + Math.floor(row / 2), fx = x + 4 + pad;
    box(g, fx - 1, py - 1, 19, 24, INK); box(g, fx, py, 17, 22, dim ? "#241a17" : h.ring); box(g, fx, py, 17, 22, "rgba(20,10,8,0.45)");
    g.save(); g.globalAlpha = dim ? 0.35 : 1;
    g.drawImage(h.face.img, h.face.fx - 8, Math.max(0, h.face.fy - h.tall - 2), 17, 22, fx, py, 17, 22);
    g.restore();
    const bx = x + 24 + pad, bw = each - 28 - pad * 2;
    const full = h.level ? text.level(h.level) : "", level = !full || labelWidth(full, "text") + (tall ? 0 : labelWidth(h.name, "text") + 6) <= bw ? full : text.lv(h.level!), lw = level ? labelWidth(level, "text") : 0;
    pixelLabel(g, fit(h.name, "text", tall || !level ? bw : bw - lw - 6), bx, top + 8, "text", dim ? "#cdb8aa" : CREAM, 1, "left");
    if (level && !(tall && dim)) pixelLabel(g, level, tall ? bx : bx + bw - lw, tall ? top + 19 : top + 8, "text", dim ? "#cdb8aa" : levelColor(h.level!), 1, "left");
    // vida, carga e nível empilhados, com o contorno em comum; o do nível é o mais fino e segue com quem caiu, que também ganha experiência
    if (h.share !== undefined && h.level) bar(g, bx, top + 22 + row, bw, 4, h.share, levelColor(h.level), "#ffffff");
    if (dim) { pixelLabel(g, fit(text.secs(h.back), "text", bw), bx, top + (tall ? 19 : 17), "text", "#ffcf7a", 1, "left"); return; }
    bar(g, bx, top + 14 + row, bw, 5, h.hp, h.hp > 0.35 ? "#35b86c" : "#d0413c", h.hp > 0.35 ? "#8fe8a8" : "#ff9a84");
    if (h.shield > 0) box(g, bx + 1, top + 15 + row, (bw - 2) * Math.min(1, h.shield), 1, "#cfe4ff");
    // carga do especial; cheia, um brilho corre nela
    bar(g, bx, top + 18 + row, bw, 5, h.charge, ready ? "#ffc84a" : "#c9852a", ready ? "#fff0b0" : "#dfb15e");
    if (ready) box(g, bx + 1 + ((time * 40) % (bw - 4)), top + 19 + row, 2, 3, "#ffffff");
  });
  if (stats && !bare) facts(g, vw, top + 56, stats, text, fmt);
}

/** Recorde e almas, um em cada metade: ícone, nome e valor. `y` é o meio da linha. */
export function facts(g: G, vw: number, y: number, stats: HudStats, text: HudText, fmt: (n: number) => string) {
  const list = [["best", text.best, stats.best, CREAM], ["souls", text.souls, fmt(stats.souls), "#8fffe0"]] as const, half = Math.floor((vw - 8) / 2);
  list.forEach(([key, name, value, color], i) => {
    const x = 2 + i * (half + 2), right = x + 26 + labelWidth(name, "text");
    icon(g, key, x + 12, y);
    pixelLabel(g, name, x + 24, y, "text", "#cdb8aa", 1, "left");
    pixelLabel(g, fit(value, "text", half - (right - x)), right + 1, y, "text", color, 1, "left");
  });
}

/** Números no canto do palco largo. Contra o chefão (`wave`), a barra dele pede espaço: some o nome de cada um e entra a onda. */
export function statsCorner(g: G, stats: HudStats, text: HudText, fmt: (n: number) => string, wave: number, /** O centro do caminho até o chefão. */ cx: number, /** Há um aviso no alto do palco. */ busy: boolean) {
  const facts = [["best", text.best, stats.best, CREAM], ["souls", text.souls, fmt(stats.souls), "#8fffe0"]] as const;
  facts.forEach(([key, name, value, color], i) => {
    const y = 11 + i * 14;
    icon(g, key, 11, y);
    pixelLabel(g, value, 21, y, "text", color, 1, "left");
    if (!wave) pixelLabel(g, name, 25 + labelWidth(value, "text"), y, "text", "#d6e3e0", 1, "left");
  });
  // texto comprido chega ao caminho até o chefão: desce uma linha, a que o aviso usa quando aparece
  const long = !!stats.goal && 5 + labelWidth(stats.goal, "text") > cx - ROAD / 2 - 8;
  if (!wave && stats.goal && !(long && busy)) pixelLabel(g, stats.goal, 5, long ? GOAL_Y : 39, "text", "#ffd98a", 1, "left");
  if (wave) pixelLabel(g, text.wave(wave), 5, 39, "text", CREAM, 1, "left");
}

/** Aviso no alto do palco; se não couber na fonte de título, vai na de texto. */
export function notice(g: G, vw: number, text: string, color: string, time: number) {
  const font = labelWidth(text, "display") < vw - 24 ? "display" : "text", w = labelWidth(text, font), y = 52;
  // faixa escura que some para os lados
  for (let i = 0; i < 6; i++) box(g, (vw - w) / 2 - 24 + i * 4, y - 10, w + 48 - i * 8, 20, "rgba(14,12,20,0.24)");
  pixelLabel(g, text, vw / 2, y, font, Math.sin(time * 6) > 0 ? color : CREAM);
}

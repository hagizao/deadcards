import type { SceneKey } from "./foes";
import { fit, labelWidth, pixelLabel } from "./pixelLabel";
import { VIEW_H } from "./scenes";
import type { Sprite } from "./sprites";

/** Painel do jogo, desenhado no próprio palco: a placa da onda em cima e, embaixo do chão, os heróis e os números da pessoa. */

type G = CanvasRenderingContext2D;
export type HudText = { wave: (n: number) => string; scenes: Record<SceneKey, string>; best: string; souls: string; run: string; waves: (n: number) => string };
/** O que muda fora da luta e o motor não sabe. */
export type HudStats = { best: number; souls: number; runs: number; names: string[] };
export type HudHero = { name: string; face: Sprite; tall: number; ring: string; hp: number; shield: number; charge: number; dead: boolean; back: number };

/** Altura do painel de baixo: os três heróis e, sob eles, uma faixa com os números. */
export const HUD_H = 66;

const INK = "#0a1014", CREAM = "#ffefd7", GOLD = "#f2bd57";
const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

/** Placa com o canto recortado, no metal dos botões do site. */
function plate(g: G, x: number, y: number, w: number, h: number, gold = false) {
  box(g, x + 1, y - 1, w - 2, h + 2, INK); box(g, x - 1, y + 1, w + 2, h - 2, INK); box(g, x, y, w, h, INK);
  box(g, x + 1, y, w - 2, h, gold ? "#b07a30" : "#47727c"); box(g, x, y + 1, w, h - 2, gold ? "#b07a30" : "#47727c");
  box(g, x + 1, y, w - 2, 1, gold ? "#ffe6a8" : "#8fc0c8"); box(g, x + 1, y + h - 1, w - 2, 1, gold ? "#5a3a1c" : "#1a3740");
  box(g, x + 1, y + 1, w - 2, h - 2, "#17303a"); box(g, x + 1, y + 1, w - 2, 1, "#21434f");
}

function bar(g: G, x: number, y: number, w: number, h: number, k: number, c: string, hi: string) {
  box(g, x, y, w, h, INK); box(g, x + 1, y + 1, w - 2, h - 2, "#0b191f");
  const full = Math.round((w - 2) * Math.max(0, Math.min(1, k)));
  if (full > 0) { box(g, x + 1, y + 1, full, h - 2, c); box(g, x + 1, y + 1, full, 1, hi); }
}

/** Os três ícones dos números, com até 11 por 11 pontos. */
const ICONS = {
  best: ["..hhhhhhh..", "ooyhyyyyooo", "o.yhyyyyo.o", "oo.yhyyo.oo", "..o.yyo.o..", "....yyo....", ".....o.....", "....yyo....", "..hyyyyyo..", "..ooooooo.."],
  souls: ["....x....", "...xx....", "..xoxx...", "..xooxxx.", ".xooooox.", "xoowoooxx", "xowwwooox", "xoowwooox", ".xooooox.", "..xxxxx.."],
  run: ["w.........s", "ww.......ss", ".ww.....ss.", "..ww...ss..", "...ww.ss...", "....wss....", "...ss.ww...", "o.ss...ww.o", ".oo.....oo.", ".oyo...oyo.", "o.........o"],
};
const INKS: Record<string, string> = { h: "#ffe6a8", y: GOLD, o: "#b07a30", w: "#ffffff", s: "#8fc0c8" };
const SOUL_INKS: Record<string, string> = { x: "#1f8f7a", o: "#6fffdc", w: "#ffffff" };
function icon(g: G, key: keyof typeof ICONS, cx: number, cy: number) {
  const rows = ICONS[key], inks = key === "souls" ? SOUL_INKS : INKS, x = Math.round(cx - rows[0].length / 2), y = Math.round(cy - rows.length / 2);
  for (const [dx, dy, shadow] of [[1, 1, true], [0, 0, false]] as const) rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ".") box(g, x + i + dx, y + j + dy, 1, 1, shadow ? INK : inks[c]); }));
}

/** Onda e lugar, no alto e no centro. `pop` é o destaque de quando a onda vira. */
export function wavePlate(g: G, vw: number, wave: number, scene: SceneKey, text: HudText, pop: number) {
  const name = text.wave(wave).toUpperCase(), w = labelWidth(name, "display") + 18, x = Math.round((vw - w) / 2);
  plate(g, x, 4, w, 18, true);
  for (const s of [x - 4, x + w + 1]) { box(g, s, 12, 3, 3, INK); box(g, s + 1, 11, 1, 5, INK); box(g, s + 1, 13, 1, 1, GOLD); }
  pixelLabel(g, name, vw / 2, 13, "display", pop > 0 ? "#ffffff" : CREAM);
  // o lugar numa aba presa embaixo da placa
  const at = labelWidth(text.scenes[scene], "text") + 12, left = Math.round((vw - at) / 2);
  box(g, left - 1, 23, at + 2, 12, INK); box(g, left, 35, at, 1, INK); box(g, left, 23, at, 12, "#17303a"); box(g, left, 34, at, 1, "#47727c");
  pixelLabel(g, text.scenes[scene], vw / 2, 28, "text", "#e9dfd0");
}
/** Na luta com o chefão a barra dele toma o centro e a onda vai para o canto, se couber. */
export function waveCorner(g: G, vw: number, wave: number) {
  const n = String(wave), w = labelWidth(n, "display") + 8;
  if (vw < 300) return;
  plate(g, vw - w - 1, 19, w, 18, true); pixelLabel(g, n, vw - w / 2 - 1, 28, "display", CREAM);
}

export function consolePanel(g: G, vw: number, heroes: HudHero[], stats: HudStats, text: HudText, fmt: (n: number) => string, time: number) {
  const top = VIEW_H + 3, each = Math.floor((vw - 8) / 3);
  box(g, 0, VIEW_H, vw, HUD_H, "#0f2128"); box(g, 0, VIEW_H, vw, 1, INK);
  heroes.forEach((h, i) => {
    const x = 2 + i * (each + 2), dim = h.dead, ready = h.charge >= 1 && !dim;
    plate(g, x, top, each, 29);
    // retrato: a cabeça do boneco sobre a cor do time
    box(g, x + 2, top + 2, 19, 25, INK); box(g, x + 3, top + 3, 17, 23, dim ? "#14242a" : h.ring); box(g, x + 3, top + 14, 17, 12, "rgba(0,0,0,0.35)");
    g.save(); g.globalAlpha = dim ? 0.35 : 1;
    g.drawImage(h.face.img, h.face.fx - 8, Math.max(0, h.face.fy - h.tall - 2), 17, 23, x + 3, top + 3, 17, 23);
    g.restore();
    const bx = x + 24, bw = each - 28;
    pixelLabel(g, fit(h.name, "text", bw), bx, top + 8, "text", dim ? "#a8c4c2" : CREAM, 1, "left");
    if (dim) { pixelLabel(g, fit(text.waves(h.back), "text", bw), bx, top + 20, "text", "#ffcf7a", 1, "left"); return; }
    bar(g, bx, top + 15, bw, 5, h.hp, h.hp > 0.35 ? "#35b86c" : "#d0413c", h.hp > 0.35 ? "#8fe8a8" : "#ff9a84");
    if (h.shield > 0) box(g, bx + 1, top + 16, (bw - 2) * Math.min(1, h.shield), 1, "#cfe4ff");
    // carga do especial; cheia, um brilho corre nela
    bar(g, bx, top + 21, bw, 5, h.charge, ready ? "#ffc84a" : "#c9852a", ready ? "#fff0b0" : "#f2bd57");
    if (ready) box(g, bx + 1 + ((time * 40) % (bw - 4)), top + 22, 2, 3, "#ffffff");
  });
  // os números, cada um na sua placa, alinhados com os heróis: ícone, nome em cima e valor grande embaixo
  const facts = [["best", text.best, fmt(stats.best), GOLD], ["souls", text.souls, fmt(stats.souls), "#8fffe0"], ["run", text.run, fmt(stats.runs), CREAM]] as const;
  facts.forEach(([key, name, value, color], i) => {
    const x = 2 + i * (each + 2), y = top + 32;
    plate(g, x, y, each, 28, true);
    box(g, x + 2, y + 2, 18, 24, "#0b191f"); box(g, x + 20, y + 2, 1, 24, "#b07a30");
    icon(g, key, x + 11, y + 14);
    pixelLabel(g, fit(name, "text", each - 25), x + 24, y + 7, "text", "#a8c4c2", 1, "left");
    pixelLabel(g, fit(value, "display", each - 25), x + 24, y + 19, "display", color, 1, "left");
  });
}

/** Aviso no alto do palco; se não couber na fonte de título, vai na de texto. */
export function notice(g: G, vw: number, text: string, color: string, time: number) {
  const font = labelWidth(text, "display") < vw - 24 ? "display" : "text", w = labelWidth(text, font), y = 52;
  // faixa escura que some para os lados
  for (let i = 0; i < 6; i++) box(g, (vw - w) / 2 - 24 + i * 4, y - 10, w + 48 - i * 8, 20, "rgba(14,12,20,0.24)");
  pixelLabel(g, text, vw / 2, y, font, Math.sin(time * 6) > 0 ? color : CREAM);
}

import { canvas } from "./sprites";

/**
 * Letreiro pixelado com as fontes do jogo (scripts/pixel-font.js), sempre no tamanho em que cada ponto da letra é um ponto do
 * palco: tem os acentos das três línguas, contorno escuro e nenhuma borda borrada. "display" é a de títulos e números.
 */
export type LabelFont = "display" | "text";
const FONTS: Record<LabelFont, { family: string; size: number }> = { display: { family: '"Cardslock Pixel Display"', size: 14 }, text: { family: '"Cardslock Pixel"', size: 11 } };
/** A letra é escrita ampliada e lida no centro de cada ponto: no tamanho real o suavizado do sistema entope os vãos de um ponto. */
const ZOOM = 6;
const cache = new Map<string, HTMLCanvasElement>();
let asked = false;

function label(text: string, font: LabelFont, color: string): HTMLCanvasElement {
  if (!asked) { asked = true; void Promise.all(Object.values(FONTS).map((f) => document.fonts?.load(`${f.size}px ${f.family}`))).then(() => cache.clear(), () => {}); }
  const key = `${text}|${font}|${color}`, hit = cache.get(key);
  if (hit) return hit;
  const { family, size } = FONTS[font], css = `${size * ZOOM}px ${family}`, probe = canvas(1, 1).g;
  probe.font = css;
  const w = Math.ceil(probe.measureText(text).width / ZOOM) + 3, h = size + 6, { c, g } = canvas(w, h);
  const big = canvas(w * ZOOM, h * ZOOM).g;
  big.font = css; big.fillText(text, ZOOM, (size + 1) * ZOOM);
  const d = big.getImageData(0, 0, w * ZOOM, h * ZOOM), out = g.createImageData(w, h), on = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d.data[((y * ZOOM + ZOOM / 2) * w * ZOOM + x * ZOOM + ZOOM / 2) * 4 + 3] > 127;
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (on(x, y)) out.data.set([...rgb, 255], i);
    else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) || on(x - 1, y - 1)) out.data.set([14, 12, 20, 255], i);
  }
  g.putImageData(out, 0, 0);
  // a lista não cresce sem fim
  if (cache.size > 120) cache.clear();
  cache.set(key, c);
  return c;
}

export const labelWidth = (text: string, font: LabelFont) => label(text, font, "#ffefd7").width - 2;

/** `x` é o centro, o começo ou o fim do texto, conforme `align`; `y` é o meio da altura das letras. */
export function pixelLabel(g: CanvasRenderingContext2D, text: string, x: number, y: number, font: LabelFont, color: string, alpha = 1, align: "center" | "left" | "right" = "center") {
  const img = label(text, font, color), { size } = FONTS[font];
  g.globalAlpha = alpha;
  g.drawImage(img, Math.round(align === "center" ? x - img.width / 2 : align === "left" ? x - 1 : x - img.width + 2), Math.round(y - size + size * 0.36));
  g.globalAlpha = 1;
}

/** O texto que cabe na largura, cortado com reticências. */
export function fit(text: string, font: LabelFont, max: number): string {
  if (labelWidth(text, font) <= max) return text;
  let n = text.length - 1;
  while (n > 1 && labelWidth(`${text.slice(0, n).trimEnd()}…`, font) > max) n--;
  return `${text.slice(0, n).trimEnd()}…`;
}

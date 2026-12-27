import { canvas } from "./sprites";

/**
 * Letreiro pixelado com a fonte do Deadlock: o texto é escrito bem pequeno e cada ponto vira cheio ou vazio,
 * então tem os acentos das três línguas e combina com o palco.
 */
const cache = new Map<string, HTMLCanvasElement>();
const font = (size: number) => `800 ${size}px "VALVE Pulp"`;
let asked = false;

export function pixelLabel(g: CanvasRenderingContext2D, text: string, cx: number, y: number, size: number, color: string, alpha = 1) {
  if (!asked) { asked = true; void document.fonts?.load(font(size)).then(() => cache.clear(), () => {}); }
  const key = `${text}|${size}|${color}`;
  let img = cache.get(key);
  if (!img) {
    const probe = canvas(1, 1).g;
    probe.font = font(size); probe.letterSpacing = "1px";
    const w = Math.ceil(probe.measureText(text).width) + 4, h = Math.ceil(size * 1.5), { c, g: t } = canvas(w, h);
    t.font = font(size); t.letterSpacing = "1px"; t.textBaseline = "middle"; t.fillStyle = color; t.fillText(text, 1, h / 2);
    const d = t.getImageData(0, 0, w, h), out = t.createImageData(w, h), on = (x: number, yy: number) => x >= 0 && yy >= 0 && x < w && yy < h && d.data[(yy * w + x) * 4 + 3] > 105;
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    for (let yy = 0; yy < h; yy++) for (let x = 0; x < w; x++) {
      const i = (yy * w + x) * 4;
      if (on(x, yy)) out.data.set([...rgb, 255], i);
      else if (on(x - 1, yy) || on(x + 1, yy) || on(x, yy - 1) || on(x, yy + 1) || on(x - 1, yy - 1)) out.data.set([14, 12, 20, 255], i);
    }
    t.putImageData(out, 0, 0);
    // a lista não cresce sem fim
    if (cache.size > 60) cache.clear();
    cache.set(key, (img = c));
  }
  g.globalAlpha = alpha;
  g.drawImage(img, Math.round(cx - img.width / 2), Math.round(y - img.height / 2));
  g.globalAlpha = 1;
}

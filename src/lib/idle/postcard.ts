import { ENDLESS, PARK, PLACES } from "./places";
import { sceneArt } from "./sceneActs";
import { GROUND, TILE } from "./scenes";
import { lairArt } from "./sceneLairs";
import { foeSprite } from "./sprites";

/** Tamanho da vista de cada local no mapa da jornada, em pixels do jogo. */
export const POSTCARD = { small: { w: 180, h: 116 }, wide: { w: 260, h: 150 } };
/** Trecho do cenário que aparece em cada um, para mostrar o que ele tem de próprio. */
const VIEW_AT: Partial<Record<string, number>> = { square: 118, park: 96, avenue: 84 };

/** Uma vista parada do local, com o chefão à direita: escuro onde a pessoa ainda não chegou, e só a sombra dele até vencer. */
export function drawPostcard(g: CanvasRenderingContext2D, w: number, h: number, place: number, { open, seen, step = 1 }: { open: boolean; seen: boolean; /** Quadro da respiração do chefão. */ step?: number }) {
  const { scene, boss, hunt } = PLACES[place], art = (hunt && lairArt(boss)) || sceneArt(scene), from = VIEW_AT[scene] ?? 60, top = GROUND + 24 - h;
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, w, h);
  // o infinito é uma fatia de cada cenário, lado a lado
  if (place === ENDLESS) {
    for (let i = 0; i <= PARK; i++) {
      const x0 = Math.round((i * w) / (PARK + 1)), x1 = Math.round(((i + 1) * w) / (PARK + 1)), view = (VIEW_AT[PLACES[i].scene] ?? 60) + 60;
      g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0 - (i < PARK ? 1 : 0), h); g.clip();
      for (const { img } of sceneArt(PLACES[i].scene).layers) g.drawImage(img, x0 - view, -top);
      g.restore();
    }
    if (!open) { g.fillStyle = "rgba(6,10,16,0.72)"; g.fillRect(0, 0, w, h); }
    return;
  }
  for (const { img } of art.layers) for (const x of [-from, TILE - from]) g.drawImage(img, x, -top);
  const s = foeSprite(boss, 3, "idle", step), x = Math.round(w * 0.68), y = h - 11;
  g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(x - 30, y - 1, 60, 3);
  if (seen) g.drawImage(s.img, x - s.fx, y - s.fy);
  else {
    const c = document.createElement("canvas"); c.width = s.w; c.height = s.h;
    const q = c.getContext("2d")!; q.drawImage(s.img, 0, 0); q.globalCompositeOperation = "source-in"; q.fillStyle = open ? "#0b0a14" : "#05070b"; q.fillRect(0, 0, s.w, s.h);
    g.drawImage(c, x - s.fx, y - s.fy);
  }
  if (!open) { g.fillStyle = "rgba(6,10,16,0.72)"; g.fillRect(0, 0, w, h); }
}

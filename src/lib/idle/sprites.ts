import { Brush } from "./brush";
import { artOf } from "./heroes";
import type { ArtPose } from "./heroes/kit";
import type { SetKey, Slot } from "./items";
import type { Form } from "./specials";

/**
 * Bonecos provisórios do jogo idle, desenhados por código (a arte final é dos artistas do site).
 * Cada quadro é pintado uma vez num canvas pequeno, ganha contorno escuro e fica guardado.
 */

export type Sprite = { img: HTMLCanvasElement; flash: HTMLCanvasElement; w: number; h: number; /** Onde ficam os pés no desenho. */ fx: number; fy: number };
export type HeroLook = { skin: string; hair: string; cloth: string; trim: string; role: string; gear: Partial<Record<Slot, SetKey | null>>; /** Cor da raridade da arma, no brilho dela. */ glow?: string };
export type Pose = "idle" | "run" | "attack" | "down";

const OUTLINE = [14, 12, 20] as const;
const cache = new Map<string, Sprite>();

type Pen = (x: number, y: number, w: number, h: number, color: string) => void;

export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  return { c, g };
}

const channels = (hex: string) => {
  const n = parseInt(/^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "8a8a8a", 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
/** Clareia (k > 0) ou escurece (k < 0) uma cor. */
export function shade(hex: string, k: number): string {
  const to = k > 0 ? 255 : 0, a = Math.abs(k);
  return `#${channels(hex).map((v) => Math.round(v + (to - v) * a).toString(16).padStart(2, "0")).join("")}`;
}
/** Cor de jogador muito escura ou muito clara vira roupa que dá para ver no cenário. */
function clothOf(hex: string): string {
  const [r, g, b] = channels(hex);
  const l = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
  const base = `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  return l < 0.28 ? shade(base, 0.32) : l > 0.75 ? shade(base, -0.28) : base;
}

/** Muda as cores de um desenho pronto: o mesmo inimigo em pedra ou dormindo. */
type Tone = (r: number, g: number, b: number) => [number, number, number];
const TONES: Partial<Record<Form, Tone>> = {
  stone: (r, g, b) => { const v = Math.min(235, 58 + (r * 0.4 + g * 0.45 + b * 0.15) * 0.72); return [v, v * 1.01, v * 1.05]; },
  sleep: (r, g, b) => [r * 0.6 + 18, g * 0.64 + 24, b * 0.7 + 70],
};
function bake(key: string, w: number, h: number, fx: number, fy: number, draw: (p: Pen, g: CanvasRenderingContext2D) => void, tone?: Tone): Sprite {
  const hit = cache.get(key);
  if (hit) return hit;
  const { c, g } = canvas(w, h);
  draw((x, y, pw, ph, color) => { g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), pw, ph); }, g);
  const src = g.getImageData(0, 0, w, h), out = g.createImageData(w, h), white = g.createImageData(w, h);
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && src.data[(y * w + x) * 4 + 3] > 120;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (solid(x, y)) {
      const [r, gr, b] = tone ? tone(src.data[i], src.data[i + 1], src.data[i + 2]) : [src.data[i], src.data[i + 1], src.data[i + 2]];
      out.data.set([r, gr, b, src.data[i + 3]], i);
      white.data.set([255, 250, 235, 255], i);
    } else if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
      out.data.set([...OUTLINE, 255], i);
      white.data.set([255, 250, 235, 255], i);
    }
  }
  g.putImageData(out, 0, 0);
  const f = canvas(w, h);
  f.g.putImageData(white, 0, 0);
  const sprite = { img: c, flash: f.c, w, h, fx, fy };
  cache.set(key, sprite);
  return sprite;
}

/** Bloco com luz em cima e à esquerda e sombra embaixo e à direita: dá volume sem desenhar pixel a pixel. */
const block = (p: Pen, x: number, y: number, w: number, h: number, c: string) => {
  p(x, y, w, h, c);
  p(x, y, w, 1, shade(c, 0.22));
  p(x, y + h - 1, w, 1, shade(c, -0.3));
  if (w > 3) p(x + w - 1, y, 1, h, shade(c, -0.3));
};

// ---------- heróis ----------

const HOLD: Record<Pose, [number, number]> = { idle: [0, 0], run: [0, 0], attack: [3, -1], down: [0, 0] };

function weapon(p: Pen, look: HeroLook, hx: number, hy: number, pose: Pose) {
  const set = look.gear.weapon, up = pose === "attack";
  const g = look.glow ?? "#ffe9b0";
  if (set === "baxter") {
    // arco de caça
    const wood = "#8a5a2e";
    p(hx + 2, hy - 8, 2, 2, wood); p(hx + 4, hy - 6, 2, 4, wood); p(hx + 5, hy - 2, 2, 5, shade(wood, 0.2)); p(hx + 4, hy + 3, 2, 4, wood); p(hx + 2, hy + 7, 2, 2, wood);
    p(hx + (up ? 2 : 0), hy, up ? 8 : 6, 1, "#e8dcc0"); p(hx + (up ? 9 : 6), hy - 1, 2, 3, g);
    p(hx + 1, hy - 6, 1, 13, "#cfc6b2");
  } else if (set === "rats") {
    // picareta: em pé no ombro, abaixada no golpe
    if (up) { p(hx, hy, 10, 2, "#7a5230"); p(hx + 9, hy - 5, 3, 12, "#aab0bd"); p(hx + 9, hy - 5, 1, 12, "#dfe4ee"); p(hx + 8, hy + 6, 3, 2, g); }
    else { p(hx + 1, hy - 10, 2, 14, "#7a5230"); p(hx - 4, hy - 12, 12, 3, "#aab0bd"); p(hx - 4, hy - 12, 12, 1, "#dfe4ee"); p(hx - 5, hy - 10, 2, 3, g); p(hx + 7, hy - 10, 2, 3, g); }
  } else if (set === "coven") {
    // vassoura encantada
    if (up) { p(hx - 3, hy, 11, 2, "#9a6a3a"); p(hx + 8, hy - 3, 6, 7, "#d9a441"); p(hx + 10, hy - 3, 1, 7, "#a8742a"); p(hx + 13, hy - 2, 2, 5, g); }
    else { p(hx + 1, hy - 5, 2, 15, "#9a6a3a"); p(hx - 1, hy - 13, 6, 8, "#d9a441"); p(hx - 1, hy - 6, 6, 1, "#7d2f45"); p(hx + 1, hy - 13, 1, 7, "#a8742a"); p(hx, hy - 15, 4, 2, g); }
  } else if (look.role === "Frontline") {
    // sem arma: soqueiras
    p(hx, hy - 1, 5, 4, "#c7a14a"); p(hx, hy - 1, 5, 1, "#f2d98a");
  } else if (look.role === "Suporte") {
    // lanterna
    p(hx + 2, hy - 1, 1, 3, "#8c8c96"); p(hx, hy + 2, 5, 6, "#5b5560"); p(hx + 1, hy + 3, 3, 4, "#7fffd4"); p(hx + 2, hy + 4, 1, 2, "#ffffff");
  } else if (look.role === "Flex") {
    p(hx, hy, 2, 2, "#6b4a2c"); p(hx + 2, hy - 1, 7, 2, "#cdd3de"); p(hx + 2, hy - 1, 7, 1, "#ffffff");
  } else {
    // pistola; a do OffCarry é mais gorda
    const fat = look.role === "OffCarry" ? 1 : 0;
    p(hx, hy, 2, 4, "#6b4a2c"); p(hx, hy - 2 - fat, 9 - fat, 3 + fat, "#70747f"); p(hx, hy - 2 - fat, 9 - fat, 1, "#b4bac6");
  }
}

export function heroSprite(look: HeroLook, pose: Pose, frame: number): Sprite {
  const gearKey = [look.gear.weapon, look.gear.head, look.gear.chest, look.gear.boots].map((v) => v ?? "-").join("");
  const key = `hero|${look.skin}${look.hair}${look.cloth}${look.trim}${look.role}${gearKey}${look.glow}|${pose}${frame}`;
  return bake(key, 52, 52, 24, 47, (p) => {
    const cloth = clothOf(look.cloth), trim = clothOf(look.trim), { head, chest, boots } = look.gear;
    const bob = pose === "run" ? [0, -1, 0, -1][frame % 4] : pose === "idle" ? frame % 2 : 0;
    const x = 19 + (pose === "attack" ? 1 : 0), y = 30 + bob;
    const big = look.role === "Frontline" ? 1 : 0;

    // pernas: na corrida trocam de lado
    const [la, lb] = pose === "run" ? ([[-2, 3], [0, 1], [3, -2], [1, 0]] as const)[frame % 4] : [0, 0];
    const bootColor = boots === "baxter" ? "#6b4426" : boots === "rats" ? "#3f5d57" : boots === "coven" ? "#e3b52f" : "#3a3440";
    const pants = shade(cloth, -0.45);
    const leg = (lx: number, back: boolean) => {
      p(lx, 39, 4, 5, back ? shade(pants, -0.3) : pants);
      const h = boots ? 5 : 3;
      p(lx, 47 - h, 4, h, back ? shade(bootColor, -0.3) : bootColor); p(lx + 3, 45, 2, 2, back ? shade(bootColor, -0.3) : bootColor);
      if (boots) p(lx, 47 - h, 4, 1, shade(bootColor, 0.35));
    };
    leg(x + 1 + lb, true); leg(x + 6 + la, false);

    // braço de trás
    p(x - 1 - big, y + 2, 3, 6, shade(cloth, -0.35));

    // tronco: o casaco da Baxter e o uniforme do Coven descem pela perna
    const top = chest === "baxter" ? "#54402c" : chest === "rats" ? "#2f4f50" : chest === "coven" ? "#51356f" : cloth;
    block(p, x - big, y, 11 + big * 2, 10, top);
    p(x + 4, y + 1, 3, 8, chest ? cloth : trim);
    if (chest === "baxter") { p(x - big, y + 9, 4, 6, top); p(x + 8, y + 9, 3 + big, 6, shade(top, -0.2)); p(x + 7, y + 2, 1, 7, "#d8b25a"); p(x + 1, y + 3, 2, 2, "#d8b25a"); }
    if (chest === "rats") { p(x - big, y + 6, 11 + big * 2, 2, "#7a5230"); p(x + 2, y + 6, 2, 3, "#c99a5b"); p(x + 8, y + 6, 2, 3, "#c99a5b"); p(x + 5, y + 6, 1, 2, "#f0d27a"); }
    if (chest === "coven") { p(x - big, y + 4, 11 + big * 2, 2, "#ff9d2e"); p(x - big, y + 9, 11 + big * 2, 3, top); p(x - big, y + 11, 11 + big * 2, 1, "#ff9d2e"); p(x + 8, y + 1, 2, 2, "#f6efd8"); }

    // cabeça
    const hy = y - 10, skin = look.skin;
    block(p, x, hy, 11, 10, skin);
    p(x + 6, hy + 4, 1, 3, "#1a1420"); p(x + 9, hy + 4, 1, 3, "#1a1420");
    p(x + 7, hy + 8, 2, 1, shade(skin, -0.35));
    p(x, hy, 4, 7, look.hair); p(x, hy - 1, 11, 3, look.hair); p(x + 1, hy - 1, 7, 1, shade(look.hair, 0.3));
    if (head === "baxter") {
      p(x - 4, hy, 19, 2, "#6b4a2c"); p(x - 4, hy, 19, 1, "#8d6640"); block(p, x, hy - 5, 11, 5, "#6b4a2c"); p(x, hy - 2, 11, 1, "#d8b25a"); p(x + 1, hy - 8, 2, 5, "#c8483a");
    } else if (head === "rats") {
      block(p, x - 1, hy - 4, 13, 6, "#8a8f9b"); p(x - 1, hy + 1, 14, 1, "#5e626d"); p(x + 8, hy - 3, 5, 4, "#4d505a"); p(x + 9, hy - 2, 4, 2, "#ffe77a"); p(x + 12, hy - 2, 1, 2, "#ffffff");
    } else if (head === "coven") {
      p(x - 4, hy, 19, 2, "#51356f"); p(x - 4, hy, 19, 1, "#7a55a3"); p(x, hy - 4, 11, 4, "#51356f"); p(x + 1, hy - 8, 7, 4, "#5e3f80"); p(x, hy - 12, 5, 4, "#51356f"); p(x - 3, hy - 13, 4, 2, "#5e3f80"); p(x, hy - 1, 11, 1, "#ff9d2e"); p(x + 5, hy - 2, 2, 2, "#ffe77a");
    }

    // braço da frente e arma
    if (pose !== "down") {
      const [ax, ay] = HOLD[pose];
      const hx = x + 9 + big + ax, handY = y + 5 + ay;
      p(x + 7 + big, y + 3 + ay, 3 + ax, 3, chest ? top : shade(cloth, 0.1));
      weapon(p, look, hx + 2, handY, pose);
      p(hx, handY - 1, 3, 3, skin);
    }
  });
}

/** Quadro de um herói do Deadlock já desenhado. O desenho é grande porque o especial levanta braços e o rifle passa do corpo. */
export function artSprite(hero: string, pose: ArtPose, frame: number): Sprite {
  return bake(`art|${hero}|${pose}${frame}`, 136, 100, 60, 90, (_, g) => { const art = artOf(hero), b = new Brush(g, 60, 90); b.zoom = art?.zoom ?? 1; art?.draw(b, pose, frame); });
}

// ---------- inimigos: todo Haunt tem um olho só ----------

const eye = (p: Pen, x: number, y: number, c: string, s = 1) => {
  p(x, y, 5 + s, 5 + s, shade(c, -0.45)); p(x + 1, y, 3 + s, 5 + s, c); p(x, y + 1, 5 + s, 3 + s, c);
  p(x + 1, y + 1, 2 + s, 2 + s, shade(c, 0.55)); p(x + 1, y + 2, 2, 2, "#10101a");
};

function ghoul(p: Pen, frame: number, attack: boolean, big: boolean) {
  const c = big ? "#5c6470" : "#8fa39b", dark = shade(c, -0.35), b = frame % 2, reach = attack ? 5 : 0;
  const s = big ? 6 : 0;
  // corcunda pálido de braços compridos
  p(18 + s, 30 - s, 4, 12 + s, dark); p(25 + s, 31 - s, 4, 11 + s, dark); p(16 + s, 41, 6, 2, dark); p(24 + s, 41, 6, 2, dark);
  block(p, 13, 18 - s + b, 17 + s, 14 + s, c); block(p, 17, 13 - s + b, 14 + s, 9, shade(c, 0.05));
  for (let i = 0; i < 3 + (big ? 1 : 0); i++) p(19 + i * 4, 11 - s + b, 2, 3, dark);
  block(p, 7, 17 - s + b, 11, 10, shade(c, 0.12));
  eye(p, 7, 19 - s + b, big ? "#ff6a4a" : "#3fe0cf", big ? 1 : 0);
  p(8, 26 - s + b, 7, 1, "#22202a");
  p(12 - reach, 28 - s + b, 4, 11 + s - (attack ? 6 : 0), c); p(9 - reach, 38 - (attack ? 7 : 0), 7, 3, shade(c, 0.15)); p(8 - reach, 40 - (attack ? 7 : 0), 2, 3, "#efe9d8"); p(11 - reach, 40 - (attack ? 7 : 0), 2, 3, "#efe9d8");
}

function stagehand(p: Pen, frame: number, attack: boolean) {
  // mão de marionete: luva preta, olho na palma, gola vermelha de teatro
  const b = [0, 1, 2, 1][frame % 4], y = 3 + b, glove = "#2b2733", spread = attack ? 1 : 0;
  p(5, 0, 1, y + 6, "#cfc6b2"); p(20, 0, 1, y + 3, "#cfc6b2"); p(33, 0, 1, y + 8, "#cfc6b2");
  const finger = (x: number, fy: number, h: number) => { block(p, x, fy, 4, h, glove); p(x, fy + 3, 4, 1, "#e9e2d2"); };
  finger(4 - spread, y + 6, 11); finger(11 - spread, y + 1, 12); finger(18, y, 12); finger(25 + spread, y + 2, 12);
  block(p, 32 + spread, y + 12, 4, 9, glove); p(29, y + 18, 6, 4, glove);
  block(p, 8, y + 12, 22, 15, glove);
  eye(p, 14, y + 16, "#ffd23f", 2);
  for (let i = 0; i < 7; i++) p(8 + i * 3, y + 27 + (i % 2), 3, 5, i % 2 ? "#b3202e" : "#e23b46");
  p(13, y + 32, 13, 5, "#7d1420"); p(15, y + 36, 9, 3, "#5c0e18");
}

function shroom(p: Pen, frame: number, attack: boolean) {
  const b = frame % 2, y = 4 + b, hat = "#6f9b2f";
  p(12, 39, 5, 3, "#a89a6c"); p(21, 39, 5, 3, "#a89a6c");
  block(p, 11, y + 20, 16, 16, "#d3c593"); p(13, y + 30, 12, 6, "#3f7d4a"); p(11, y + 28, 16, 2, "#2f5f3a");
  // chapéu de bruxa: aba larga e ponta torta, com pintas que brilham
  p(2, y + 17, 34, 4, shade(hat, -0.3)); p(3, y + 15, 32, 3, hat); p(3, y + 15, 32, 1, shade(hat, 0.3));
  p(9, y + 10, 20, 5, hat); p(12, y + 5, 14, 5, shade(hat, 0.05)); p(16, y + 1, 8, 4, hat); p(20, y - 2, 7, 3, shade(hat, -0.15));
  p(12, y + 11, 3, 2, "#d8ff7a"); p(22, y + 7, 2, 2, "#d8ff7a"); p(29, y + 16, 3, 1, "#d8ff7a");
  eye(p, 12, y + 21, attack ? "#ff8a3c" : "#ffe14a", 1);
  p(6 - (attack ? 3 : 0), y + 24, 5 + (attack ? 3 : 0), 3, "#d3c593"); p(27, y + 24, 4, 3, "#b9ab7c");
}

function midboss(p: Pen, frame: number, attack: boolean) {
  // vulto verde que escorre, com um olho roxo enorme
  const b = [0, 1, 2, 1][frame % 4], c = "#4f7046", d = shade(c, -0.35), l = shade(c, 0.22), y = 4 + b;
  for (let i = 0; i < 9; i++) { const h = 10 + ((i * 7) % 9); p(6 + i * 8, 84 - h, 7, h, i % 2 ? c : d); p(6 + i * 8, 84 - h, 2, h, l); }
  block(p, 14, y + 34, 54, 44 - b, c);
  block(p, 20, y + 14, 42, 34, shade(c, 0.05));
  p(26, y + 6, 30, 10, c); p(32, y + 1, 18, 6, l); p(26, y + 6, 30, 1, l);
  for (const [x, yy, h] of [[16, 40, 26], [26, 50, 20], [56, 38, 30], [64, 48, 18], [46, 56, 16]]) { p(x, y + yy, 3, h, d); p(x, y + yy + h, 3, 2, l); }
  // órbita, olho e dentes
  p(22, y + 15, 26, 22, "#1b2018"); p(24, y + 17, 22, 18, "#7a3fc4"); p(26, y + 16, 18, 20, "#7a3fc4"); p(27, y + 19, 15, 14, "#b98cff"); p(29, y + 21, 10, 10, "#e9dcff");
  p(30, y + 23, 5, 6, "#170b28"); p(37, y + 20, 3, 3, "#ffffff");
  p(24, y + 42, 28, attack ? 11 : 6, "#161a13");
  for (let i = 0; i < 6; i++) { p(25 + i * 5, y + 42, 2, 3, "#e8e2c8"); p(27 + i * 5, y + (attack ? 50 : 45), 2, 3, "#e8e2c8"); }
  const reach = attack ? 6 : 0;
  block(p, 4 - Math.min(reach, 4), y + 44 - reach, 13, 26, c); for (let i = 0; i < 3; i++) p(3 - Math.min(reach, 3) + i * 5, y + 69 - reach, 3, 7, "#e8e2c8");
}

function troubadour(p: Pen, frame: number, attack: boolean) {
  // músico alto e magro; a capa é de penas e o rosto fica na sombra do chapéu
  const b = frame % 2, y = 6 + b, coat = "#26222e", feather = "#15131c";
  p(23, 58, 4, 12, "#1c1924"); p(31, 58, 4, 12, "#1c1924"); p(20, 68, 7, 3, "#3b2a20"); p(29, 68, 7, 3, "#3b2a20");
  for (let i = 0; i < 6; i++) { p(17 + i * 4, y + 26, 4, 34 + ((i * 5) % 8), i % 2 ? feather : "#221f2b"); p(17 + i * 4, y + 56 + ((i * 5) % 8), 2, 4, "#3a3648"); }
  block(p, 20, y + 24, 17, 28, coat); p(27, y + 26, 3, 24, "#7d1f2b"); p(27, y + 24, 5, 3, "#e8e0cc");
  p(15, y + 22, 27, 5, feather); for (let i = 0; i < 7; i++) p(15 + i * 4, y + 19 + (i % 2) * 2, 3, 5, "#2c2838");
  block(p, 22, y + 11, 13, 12, "#b9ad9c"); p(22, y + 11, 13, 6, "#1a1722");
  p(24, y + 14, 3, 2, "#ff4a3a"); p(30, y + 14, 3, 2, "#ff4a3a"); p(24, y + 19, 7, 1, "#4a2028"); p(23, y + 18, 1, 1, "#4a2028");
  p(13, y + 9, 31, 3, "#2c2430"); p(13, y + 9, 31, 1, "#4b4052"); block(p, 20, y, 17, 9, "#2c2430"); p(20, y + 6, 17, 2, "#7d1f2b"); p(35, y - 5, 2, 9, "#3a3648"); p(36, y - 6, 3, 4, "#524c66");
  // violão
  const gy = y + 36 - (attack ? 3 : 0);
  p(1, gy - 12, 3, 5, "#3b2a20"); p(3, gy - 9, 3, 4, "#6b4426"); p(6, gy - 6, 4, 4, "#6b4426"); p(10, gy - 3, 4, 4, "#6b4426");
  block(p, 12, gy - 3, 10, 9, "#b06a2e"); block(p, 18, gy, 12, 11, "#c47a36"); p(19, gy + 3, 4, 4, "#1c1410"); p(12, gy - 1, 14, 1, "#efe3c4");
  p(attack ? 21 : 24, gy + 2, 5, 3, "#b9ad9c");
}

export const ENEMY_FRAMES = 4;
const RABBIT = [["..w..w...", "..wp.wp..", "..wp.wp..", "..wwwww..", ".wwkwwkw.", ".wwwwnww.", "..wwwww..", ".wwwwwww.", "wwwwwwww.", "wwwwwwww.", ".ww..ww.."], [".........", "...ww.ww.", "..wpwwpw.", "..wwwww..", ".wwkwwkw.", ".wwwwnww.", "..wwwwww.", "wwwwwwwww", "wwwwwwww.", ".wwwwww..", "ww....ww."]], FUR: Record<string, string> = { w: "#f6f2fa", p: "#ff9ab8", k: "#c82a4a", n: "#ff9ab8" };
/** Inimigo no quadro certo. `form` troca o desenho: pedra e sono param no mesmo quadro, coelho pula. */
export function enemySprite(kind: string, frame: number, attack: boolean, form: Form | "" = ""): Sprite {
  if (form === "bunny") {
    // olhando para o time, como todo inimigo
    const s = kind === "midboss" || kind === "troubadour" ? 4 : 2, f = frame % 2;
    return bake(`bunny|${s}|${f}`, 9 * s + 4, 11 * s + 4, 4.5 * s + 2, 11 * s + 2, (p) => RABBIT[f].forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") p(2 + (8 - i) * s, 2 + j * s, s, s, FUR[row[i]]); }));
  }
  const tone = form ? TONES[form] : undefined, f = tone ? 0 : frame % ENEMY_FRAMES, hit = attack && !tone, key = `foe|${kind}|${f}|${hit}|${form}`;
  switch (kind) {
    case "bigGhoul": return bake(key, 48, 46, 24, 44, (p) => ghoul(p, f, hit, true), tone);
    case "stagehand": return bake(key, 40, 48, 20, 48, (p) => stagehand(p, f, hit), tone);
    case "shroom": return bake(key, 40, 46, 19, 43, (p) => shroom(p, f, hit), tone);
    case "midboss": return bake(key, 84, 88, 42, 85, (p) => midboss(p, f, hit), tone);
    case "troubadour": return bake(key, 52, 74, 28, 71, (p) => troubadour(p, f, hit), tone);
    default: return bake(key, 40, 46, 21, 44, (p) => ghoul(p, f, hit, false), tone);
  }
}

export const crowSprite = (frame: number): Sprite => bake(`crow|${frame % 2}`, 16, 14, 8, 7, (p) => {
  const c = "#23202c";
  p(4, 6, 8, 3, c); p(2, 6, 3, 2, c); p(1, 7, 2, 1, "#d9a441"); p(11, 7, 3, 2, "#34303f"); p(3, 6, 1, 1, "#ff4a3a");
  if (frame % 2) { p(6, 2, 4, 4, "#34303f"); p(8, 1, 4, 2, c); } else { p(6, 9, 4, 3, "#34303f"); p(8, 11, 4, 1, c); }
});

export const pianoSprite = (): Sprite => bake("piano", 48, 34, 24, 32, (p) => {
  const c = "#2a1d22";
  block(p, 4, 3, 40, 18, c); p(6, 5, 36, 2, "#53383f"); p(2, 20, 44, 6, "#3a272d"); p(4, 20, 40, 3, "#f3ecda");
  for (let i = 0; i < 10; i++) p(6 + i * 4, 20, 2, 2, "#17121a");
  p(6, 26, 4, 6, c); p(38, 26, 4, 6, c); p(18, 10, 12, 6, "#d8b25a"); p(20, 11, 8, 4, "#f0d88e");
});

export const urnSprite = (): Sprite => bake("urn", 20, 24, 10, 22, (p) => {
  p(6, 1, 8, 2, "#7a55a3"); p(8, 0, 4, 1, "#ff9d2e"); block(p, 4, 5, 12, 13, "#51356f"); p(5, 3, 10, 2, "#ff9d2e"); p(6, 18, 8, 3, "#3d2755"); p(7, 9, 6, 5, "#7fffd4"); p(9, 10, 2, 3, "#ffffff"); p(2, 7, 2, 5, "#7a55a3"); p(16, 7, 2, 5, "#7a55a3");
});

// ---------- ícones de item (16x16) ----------

const ICONS: Record<string, (p: Pen, rim: string) => void> = {
  "baxter:weapon": (p, g) => { p(9, 1, 2, 2, "#8a5a2e"); p(11, 3, 2, 3, "#8a5a2e"); p(12, 6, 2, 4, "#a87440"); p(11, 10, 2, 3, "#8a5a2e"); p(9, 13, 2, 2, "#8a5a2e"); p(8, 2, 1, 12, "#cfc6b2"); p(2, 7, 11, 1, "#e8dcc0"); p(13, 6, 2, 3, g); p(1, 6, 2, 1, "#c8483a"); p(1, 8, 2, 1, "#c8483a"); },
  "rats:weapon": (p, g) => { p(7, 4, 2, 11, "#7a5230"); p(2, 2, 12, 3, "#aab0bd"); p(2, 2, 12, 1, "#dfe4ee"); p(1, 4, 2, 3, g); p(13, 4, 2, 3, g); },
  "coven:weapon": (p, g) => { p(3, 12, 2, 2, "#9a6a3a"); p(5, 10, 2, 2, "#9a6a3a"); p(7, 8, 2, 2, "#9a6a3a"); p(9, 3, 4, 6, "#d9a441"); p(8, 5, 2, 4, "#b9822f"); p(12, 1, 3, 5, "#d9a441"); p(13, 1, 2, 2, g); },
  "baxter:head": (p, g) => { p(1, 10, 14, 2, "#6b4a2c"); p(1, 10, 14, 1, "#8d6640"); block(p, 4, 4, 8, 6, "#6b4a2c"); p(4, 8, 8, 1, g); p(5, 1, 2, 5, "#c8483a"); },
  "rats:head": (p, g) => { block(p, 2, 5, 11, 7, "#8a8f9b"); p(1, 11, 14, 2, "#5e626d"); p(9, 6, 5, 4, "#4d505a"); p(10, 7, 4, 2, g); },
  "coven:head": (p, g) => { p(1, 12, 14, 2, "#51356f"); p(4, 8, 8, 4, "#5e3f80"); p(5, 4, 5, 4, "#51356f"); p(3, 2, 4, 2, "#5e3f80"); p(4, 11, 8, 1, "#ff9d2e"); p(7, 10, 2, 2, g); },
  "baxter:chest": (p, g) => { block(p, 3, 2, 10, 13, "#54402c"); p(1, 3, 2, 7, "#46351f"); p(13, 3, 2, 7, "#46351f"); p(7, 2, 2, 13, "#2c2118"); p(5, 5, 1, 1, g); p(5, 8, 1, 1, g); p(5, 11, 1, 1, g); },
  "rats:chest": (p, g) => { block(p, 3, 2, 10, 12, "#2f4f50"); p(1, 3, 2, 7, "#264041"); p(13, 3, 2, 7, "#264041"); p(3, 9, 10, 2, "#7a5230"); p(4, 9, 2, 4, "#c99a5b"); p(10, 9, 2, 4, "#c99a5b"); p(7, 9, 2, 2, g); },
  "coven:chest": (p, g) => { block(p, 3, 2, 10, 13, "#51356f"); p(1, 3, 2, 7, "#412a59"); p(13, 3, 2, 7, "#412a59"); p(3, 7, 10, 2, "#ff9d2e"); p(3, 13, 10, 1, "#ff9d2e"); p(9, 4, 3, 2, g); },
  "baxter:boots": (p, g) => { block(p, 3, 3, 5, 9, "#6b4426"); p(3, 11, 10, 3, "#543319"); p(3, 5, 5, 1, g); p(3, 8, 5, 1, "#8d6640"); },
  "rats:boots": (p, g) => { block(p, 3, 2, 6, 10, "#3f5d57"); p(3, 11, 11, 3, "#2f4742"); p(3, 2, 6, 2, g); },
  "coven:boots": (p, g) => { block(p, 3, 4, 6, 8, "#e3b52f"); p(3, 11, 10, 3, "#b88c1b"); p(3, 4, 6, 2, g); },
  "relic:cheatDeath": (p, g) => { p(3, 2, 2, 13, "#8a6a4a"); p(5, 2, 8, 2, "#cdd3de"); p(10, 4, 4, 2, "#cdd3de"); p(13, 6, 1, 3, "#ffffff"); p(8, 8, 6, 6, "#efe3c4"); p(9, 10, 4, 1, g); p(9, 12, 3, 1, g); },
  "relic:luckyShot": (p, g) => { p(6, 1, 4, 3, "#ffe9b0"); p(5, 4, 6, 8, "#d8b25a"); p(5, 4, 1, 8, "#fff0be"); p(4, 12, 8, 2, "#a87f2e"); p(7, 6, 2, 4, g); p(6, 7, 4, 2, g); },
  "relic:echoShard": (p, g) => { p(7, 1, 3, 13, g); p(5, 4, 2, 8, shade(g, -0.35)); p(10, 5, 2, 6, shade(g, 0.4)); p(2, 8, 2, 5, shade(g, -0.2)); p(13, 3, 2, 4, shade(g, -0.2)); },
  "relic:piano": (p, g) => { block(p, 1, 3, 14, 7, "#3a272d"); p(1, 9, 14, 3, "#f3ecda"); for (let i = 0; i < 5; i++) p(2 + i * 3, 9, 1, 2, "#17121a"); p(2, 12, 2, 3, "#2a1d22"); p(12, 12, 2, 3, "#2a1d22"); p(5, 5, 6, 2, g); },
  "relic:sacrifice": (p, g) => { p(7, 1, 2, 9, "#dfe4ee"); p(6, 1, 1, 8, "#9aa1ae"); p(4, 9, 8, 2, g); p(7, 11, 2, 4, "#7d1f2b"); p(12, 3, 2, 3, "#d3303c"); p(2, 5, 2, 2, "#d3303c"); },
  "relic:goose": (p, g) => { p(5, 2, 6, 2, "#ffe07a"); p(4, 4, 8, 4, "#f5b82e"); p(3, 7, 10, 5, "#f5b82e"); p(4, 12, 8, 2, "#b97f14"); p(5, 4, 2, 4, "#fff3c4"); p(9, 9, 2, 2, g); },
  "relic:rejuvenator": (p, g) => { p(6, 1, 4, 2, shade(g, 0.4)); p(4, 3, 8, 5, "#ffd86b"); p(5, 8, 6, 4, "#e0a52f"); p(7, 12, 2, 3, "#a87414"); p(7, 4, 2, 5, "#ffffff"); p(5, 5, 6, 2, "#ffffff"); p(1, 7, 2, 4, g); p(13, 7, 2, 4, g); },
  "relic:crowFeather": (p, g) => { p(11, 1, 3, 3, "#4c4760"); p(8, 3, 5, 4, "#34303f"); p(5, 6, 6, 4, "#2a2634"); p(3, 9, 5, 3, "#34303f"); p(2, 12, 2, 3, "#cfc6b2"); p(4, 10, 2, 2, g); p(7, 7, 2, 2, g); p(10, 4, 2, 2, g); },
};

const iconCache = new Map<string, string>();
/** Ícone do item como imagem, com os detalhes na cor da raridade. */
export function itemIcon(def: string, rim: string): string {
  const key = def + rim;
  let url = iconCache.get(key);
  if (!url) {
    url = bake(`icon|${key}`, 18, 18, 0, 0, (p) => ICONS[def]?.((x, y, w, h, c) => p(x + 1, y + 1, w, h, c), rim)).img.toDataURL();
    iconCache.set(key, url);
  }
  return url;
}

import { abrams, apollo, baba, bebop, billy, calico, celeste, danny, doorman, drifter, dynamo } from "./editions/group1";
import { geist, graves, haze, holliday, infernus, ivy, kelvin, lash, mcginnis, mina, talon } from "./editions/group2";
import { harrow, mirage, moKrill, paige, paradox, pocket, ratKing, rem, seven, shiv, silver } from "./editions/group3";
import { sinclair, solomon, venator, victor, vindicta, violet, viscous, vyper, warden, wraith, yamato } from "./editions/group4";
import { drawAura, type Aura } from "./aura";
import { mix } from "./brush";
import { drawBody, drift, fade, kitOf, loop, rnd, TAU, type Edition, type Glow } from "./editions/kit";
import type { Sprite } from "./sprites";
import type { Wardrobe } from "./wardrobe";

/**
 * As skins: cada herói tem uma, que só aparece quando a carta dele no time é especial.
 * Ela troca as cores da roupa, põe um brilho que corre pelo corpo, um cenário atrás e, no golpe especial, toma o palco.
 */
const EDITIONS: Record<string, Edition> = {
  Abrams: abrams, Apollo: apollo, Baba: baba, Bebop: bebop, Billy: billy, Calico: calico, Celeste: celeste, "Deadman Danny": danny, "The Doorman": doorman, Drifter: drifter, Dynamo: dynamo,
  Graves: graves, "Grey Talon": talon, Haze: haze, Holliday: holliday, Infernus: infernus, Ivy: ivy, Kelvin: kelvin, "Lady Geist": geist, Lash: lash, McGinnis: mcginnis, Mina: mina,
  Mirage: mirage, "Mo & Krill": moKrill, "Nurse Harrow": harrow, Paige: paige, Paradox: paradox, Pocket: pocket, "Rat King": ratKing, Rem: rem, Seven: seven, Shiv: shiv, Silver: silver,
  Sinclair: sinclair, Solomon: solomon, Venator: venator, Victor: victor, Vindicta: vindicta, Violet: violet, Viscous: viscous, Vyper: vyper, Warden: warden, Wraith: wraith, Yamato: yamato,
};
/** A skin do herói, ou nada para um herói novo ainda sem desenho: aí a carta especial fica com a aura da borda. */
export const editionOf = (hero?: string): Edition | undefined => (hero && Object.hasOwn(EDITIONS, hero) ? EDITIONS[hero] : undefined);

/** O armário de uma carta com a skin por baixo: a cor escolhida no Editor continua valendo. */
export function wearOf({ hero, special, skin }: { hero: string; special?: boolean; skin?: Wardrobe }): Wardrobe | undefined {
  const own = special ? editionOf(hero) : undefined;
  return own ? { ...skin, colors: { ...own.wear, ...skin?.colors } } : skin;
}

type G = CanvasRenderingContext2D;
/** O cenário e as partículas em volta do herói. (x, y) são os pés, `front` é a metade que passa na frente e `surge`, a força do especial. */
export function drawEdition(g: G, glow: Glow, e: Edition, x: number, y: number, tall: number, wide: number, t: number, front: boolean, power = 1, surge = 0, scene = 1) {
  const k = kitOf(g, glow, e.c, x, y, tall, wide, t, power, surge);
  // `scene` apaga só o cenário: as partículas ficam
  if (scene > 0) { const s = scene < 1 ? kitOf(g, glow, e.c, x, y, tall, wide, t, power * scene, surge) : k; if (front) e.front?.(s); else e.back(s); }
  drift(k, e, front, surge);
}

const rims = new WeakMap<Sprite, HTMLCanvasElement>();
/** Um fio de luz por fora do contorno do herói, guardado junto com o quadro dele. */
function rimOf(s: Sprite, color: string) {
  let c = rims.get(s);
  if (!c) {
    c = document.createElement("canvas"); c.width = s.w; c.height = s.h;
    const g = c.getContext("2d")!;
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(s.flash, u, v);
    g.globalCompositeOperation = "destination-out"; g.drawImage(s.flash, 0, 0);
    g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, s.w, s.h);
    rims.set(s, c);
  }
  return c;
}
let skin: HTMLCanvasElement | null = null;
const dull: Glow = () => {};
/** O brilho por dentro do corpo, desenhado logo depois do herói. (x, y) são os pés. */
export function drawSkin(g: G, s: Sprite, e: Edition, x: number, y: number, tall: number, wide: number, t: number, power = 1, surge = 0) {
  skin ??= document.createElement("canvas");
  if (skin.width !== s.w || skin.height !== s.h) { skin.width = s.w; skin.height = s.h; }
  const q = skin.getContext("2d")!, at = [Math.round(x) - s.fx, Math.round(y) - s.fy] as const;
  q.globalCompositeOperation = "source-over"; q.clearRect(0, 0, s.w, s.h);
  drawBody(kitOf(q, dull, e.c, s.fx, s.fy, tall, wide, t), e.body, tall, wide);
  q.globalCompositeOperation = "destination-in"; q.drawImage(s.img, 0, 0);
  g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.min(1, (0.62 + surge * 0.1) * power); g.drawImage(skin, ...at);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = Math.min(1, (0.72 + 0.18 * Math.sin(t * 2.6) + surge * 0.3) * power); g.drawImage(rimOf(s, e.c[1]), ...at);
  g.globalAlpha = 1;
}

/** O que envolve uma carta especial: a skin do herói ou, num herói sem skin, a aura da borda. `back` vai antes do boneco e `front`, depois. */
export function halo(g: G, glow: Glow, { hero, edition, aura }: { hero?: string; edition?: boolean; aura?: Aura }, x: number, y: number, tall: number, wide: number, t: number, power = 1, surge = 0, scene = 1) {
  const e = edition ? editionOf(hero) : undefined;
  return {
    back() { if (e) drawEdition(g, glow, e, x, y, tall, wide, t, false, power, surge, scene); else if (aura) drawAura(g, glow, aura, x, y, tall, wide, t, false, power); },
    front(s?: Sprite) { if (e) { if (s) drawSkin(g, s, e, x, y, tall, wide, t, power, surge); drawEdition(g, glow, e, x, y, tall, wide, t, true, power, surge, scene); } else if (aura) drawAura(g, glow, aura, x, y, tall, wide, t, true, power); },
  };
}

/** Com duas ou mais skins juntas, os cenários se revezam: um por vez, `turn` segundos cada, com uma troca suave. */
export function sceneTurn(skins: { edition?: boolean }[], slot: number, t: number, turn = 6) {
  const all = skins.flatMap((s, i) => (s.edition ? [i] : [])), at = all.indexOf(slot);
  if (all.length < 2 || at < 0) return 1;
  const p = (t / turn) % all.length - at;
  return p < 0 || p >= 1 ? 0 : Math.min(1, p * 12, (1 - p) * 12);
}

/**
 * A aura da skin na luta: fica colada no corpo e não tem cenário, para três cartas especiais juntas não cobrirem o combate.
 * O desenho vem de como as partículas da skin andam, e a cor e a partícula são só dela. (x, y) são os pés.
 */
export function fightHalo(g: G, glow: Glow, e: Edition, x: number, y: number, tall: number, wide: number, t: number, power = 1, surge = 0) {
  const k = kitOf(g, glow, e.c, x, y, tall, wide, t, power, surge), { A, B } = k, W = wide + 7 + surge * 4, H = tall + 4 + surge * 8;
  const veil = (front: boolean) => {
    if (!front) { k.glow(0, -H * 0.45, W + 12 + surge * 14, A, 0.34 + surge * 0.2); k.disc(0, 0, W + 4, 5, A, 0.22); k.hoop(0, 0, W + 4, 5, A, 0.9); }
    if (e.flow === "up") for (let i = 0; i < (front ? 5 : 13); i++) {
      const n = front ? 4 : 12, u = -W + (i / n) * W * 2, side = Math.abs(u) / W, h = (front ? 5 : H * (0.32 + side * 0.4)) * (0.7 + 0.3 * Math.sin(t * 6 + i * 2.3));
      k.px(u - 1, -h, 3, h, A, 0.5); k.px(u, -h * 0.65, 1, h * 0.65, B, 0.75); k.px(u, -h - 2, 1, 2, A, 0.6);
    }
    else if (e.flow === "fall") { if (!front) for (let i = 0; i < 12; i++) { const u = (i % 2 ? 1 : -1) * (W - 1 - Math.floor(i / 2) * 1.6), q = loop(t, 1.7 + rnd(i), rnd(i + 3)), h = 8 + rnd(i + 6) * 9; k.px(u, -H + q * (H - h), 1, h, i % 3 ? A : B, fade(q) * 0.8); } }
    else if (e.flow === "orbit") for (const [v, s, c] of [[-H * 0.3, 1, A], [-H * 0.62, -1.3, B]] as const) {
      k.hoop(0, v, W + 3, 6, c, 0.55, 1, front ? 0 : Math.PI, front ? Math.PI : TAU);
      for (let j = 0; j < 6; j++) { const q = t * 2.4 * s - j * 0.12 * s; if (Math.sin(q) > 0 === front) k.px(Math.cos(q) * (W + 3) - 1, v + Math.sin(q) * 6 - 1, j ? 2 : 3, j ? 2 : 3, j ? c : "#ffffff", 1 - j * 0.14); }
    }
    else for (let i = 0; i < 46; i++) { const p = i / 45, q = p * 9 - t * 3.2; if (Math.sin(q) > 0 === front) k.px(Math.cos(q) * W * (1.1 - p * 0.45), -p * H, 2, 2, i % 5 ? A : B, 0.75 * fade(p)); }
    if (front) for (let i = 0; i < 4; i++) { const q = t * 0.9 + (i * TAU) / 4; if (Math.sin(q) > 0) k.px(Math.cos(q) * (W + 4) - 1, Math.sin(q) * 5 - 1, 3, 2, B, 0.9); }
    drift(k, { ...e, motes: 5 }, front, surge);
  };
  return { back: () => veil(false), front: (s?: Sprite) => { if (s) drawSkin(g, s, e, x, y, tall, wide, t, power, surge); veil(true); } };
}

let dyed: HTMLCanvasElement | null = null;
/** Repinta um desenho já pronto com as cores da skin: o claro e o escuro ficam, só a cor muda. É o que faz o golpe da carta especial ser outro. */
export function dye(layer: HTMLCanvasElement, e: Edition) {
  dyed ??= document.createElement("canvas");
  if (dyed.width !== layer.width || dyed.height !== layer.height) { dyed.width = layer.width; dyed.height = layer.height; }
  const q = dyed.getContext("2d")!;
  q.globalCompositeOperation = "copy"; q.globalAlpha = 1; q.drawImage(layer, 0, 0);
  q.globalCompositeOperation = "color"; q.globalAlpha = 0.9; q.fillStyle = e.c[0]; q.fillRect(0, 0, layer.width, layer.height);
  q.globalAlpha = 1; q.globalCompositeOperation = "destination-in"; q.drawImage(layer, 0, 0);
  return dyed;
}

type Mark = { x: number; y: number; ground: number };
/** O acerto do golpe de carta especial: a marca da skin se abre atrás do herói e estoura em cada inimigo. `k` vai de 0 a 1. */
export function drawEditionHit(g: G, glow: Glow, e: Edition, me: Mark, foes: Mark[], k: number) {
  const p = kitOf(g, glow, e.c, 0, 0, 0, 0, 0, 1), out = 1 - k, s = 2 + Math.round(Math.min(1, k * 5) * 3);
  glow(g, me.x, me.y - 14, 60, e.c[0], 0.5 * out);
  p.art(me.x, me.y - 30 - k * 8, e.mote, out * 0.85, false, s);
  for (const q of foes.slice(0, 6)) {
    const r = 6 + Math.sqrt(k) * 26;
    glow(g, q.x, q.y, 26, e.c[0], 0.45 * out);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.5; p.art(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.75, e.mote, out, i % 2 === 0); }
    p.hoop(q.x, q.ground, 4 + k * 26, 1 + k * 6, e.c[1], out, 2);
  }
}

/** O palco durante o especial: escurece no tom da skin e as partículas dela atravessam a tela. `k` vai de 0 a 1 ao longo do golpe. */
export function drawEditionStage(g: G, glow: Glow, e: Edition, w: number, h: number, x: number, y: number, t: number, k: number) {
  const a = Math.min(1, k * 6, (1 - k) * 4), p = kitOf(g, glow, e.c, 0, 0, 0, 0, t, a);
  if (a <= 0) return;
  p.px(0, 0, w, h, mix(e.c[0], "#0a0612", 0.84), 0.5); glow(g, x, y - 20, 130, e.c[0], 0.3 * a);
  for (let i = 0; i < 34; i++) {
    const life = 2.2 + rnd(i) * 2, q = loop(t, life, rnd(i + 9)), side = e.flow === "orbit" || e.flow === "swirl", across = (rnd(i + 3) * (w + 40) + Math.sin(t + i) * 6) % (w + 40), high = rnd(i + 5) * h;
    p.art(side ? -10 + q * (w + 20) : across - 10, side ? high + Math.sin(t * 2 + i) * 6 : e.flow === "up" ? h - q * h : q * h, e.mote, fade(q) * (i % 3 ? 0.4 : 0.75), i % 2 === 0, i % 5 === 0 ? 2 : 1);
  }
  for (const d of [0, 0.12]) { const r = (k - d) / 0.4; if (r > 0 && r < 1) p.hoop(x, y, 20 + r * 120, 5 + r * 26, d ? e.c[1] : e.c[0], 1 - r, 2); }
}

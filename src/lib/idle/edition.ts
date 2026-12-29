import { abrams, apollo, baba, bebop, billy, calico, celeste, danny, doorman, drifter, dynamo } from "./editions/group1";
import { geist, graves, haze, holliday, infernus, ivy, kelvin, lash, mcginnis, mina, talon } from "./editions/group2";
import { harrow, mirage, moKrill, paige, paradox, pocket, ratKing, rem, seven, shiv, silver } from "./editions/group3";
import { sinclair, solomon, venator, victor, vindicta, violet, viscous, vyper, warden, wraith, yamato } from "./editions/group4";
import { drawAura, type Aura } from "./aura";
import { mix } from "./brush";
import { drawBody, drift, fade, kitOf, loop, rnd, type Edition, type Glow } from "./editions/kit";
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

/** O palco durante o especial: escurece no tom da skin e as partículas dela atravessam a tela. `k` vai de 0 a 1 ao longo do golpe. */
export function drawEditionStage(g: G, glow: Glow, e: Edition, w: number, h: number, x: number, y: number, t: number, k: number) {
  const a = Math.min(1, k * 6, (1 - k) * 4), p = kitOf(g, glow, e.c, 0, 0, 0, 0, t, a);
  if (a <= 0) return;
  p.px(0, 0, w, h, mix(e.c[0], "#0a0612", 0.84), 0.6); glow(g, x, y - 20, 130, e.c[0], 0.3 * a);
  for (let i = 0; i < 34; i++) {
    const life = 2.2 + rnd(i) * 2, q = loop(t, life, rnd(i + 9)), side = e.flow === "orbit" || e.flow === "swirl", across = (rnd(i + 3) * (w + 40) + Math.sin(t + i) * 6) % (w + 40), high = rnd(i + 5) * h;
    p.art(side ? -10 + q * (w + 20) : across - 10, side ? high + Math.sin(t * 2 + i) * 6 : e.flow === "up" ? h - q * h : q * h, e.mote, fade(q) * (i % 3 ? 0.4 : 0.75), i % 2 === 0, i % 5 === 0 ? 2 : 1);
  }
  for (const d of [0, 0.12]) { const r = (k - d) / 0.4; if (r > 0 && r < 1) p.hoop(x, y, 20 + r * 120, 5 + r * 26, d ? e.c[1] : e.c[0], 1 - r, 2); }
}

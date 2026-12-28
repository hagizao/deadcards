import { FOE_FRAMES, foeArt, type FoeKind } from "./foeArt";
import type { Tier } from "./foes";
import { artOf } from "./heroes";
import { PLACES } from "./places";
import { glow, type HeroSkin } from "./render";
import { sceneArt } from "./sceneActs";
import { lairArt } from "./sceneLairs";
import { GROUND, TILE, box, noise } from "./scenes";
import { artSprite, foeSprite, heroSprite, type Sprite } from "./sprites";

export type Outcome = { place: number; /** `quit` é a desistência: o time vai embora andando. */ how: "won" | "fell" | "quit"; skins: HeroSkin[]; /** Quem ficou de pé contra o time. Na vitória é o chefão do local. */ foe?: { key: string; tier: Tier; captain?: boolean } };
type G = CanvasRenderingContext2D;

const body = (skin: HeroSkin, f: number) => (artOf(skin.hero) && skin.hero ? artSprite(skin.hero, "idle", f % 4, skin.wear) : heroSprite(skin.look, "idle", f));
/** Caído no chão, de costas: o mesmo desenho, deitado. */
function lying(g: G, s: Sprite, x: number, y: number, tall: number, wide: number, dir: 1 | -1) {
  g.save(); g.translate(Math.round(x), Math.round(y - wide)); g.rotate((dir * Math.PI) / 2); g.drawImage(s.img, -s.fx, -s.fy + Math.round(tall / 2)); g.restore();
}

/**
 * O retrato do fim da luta. Vencendo, o lugar volta a ser o que era, com o time em pé e o chefão no chão;
 * caindo, fica o cenário tomado, o time no chão e quem derrubou ele olhando.
 */
export function drawOutcome(g: G, w: number, h: number, t: number, calm: boolean, { place, how, skins, foe }: Outcome) {
  const { scene, boss, hunt } = PLACES[place], won = how === "won", fell = how === "fell", y = h - 12, beat = calm ? 0 : t;
  const art = hunt ? (lairArt(boss) ?? sceneArt(scene, 0)) : sceneArt(scene, fell ? 2 : 0);
  g.clearRect(0, 0, w, h);
  for (const { img } of art.layers) for (let x = -70; x < w; x += TILE) g.drawImage(img, x, y - GROUND - 8);
  if (fell) { g.fillStyle = "rgba(10,8,20,0.5)"; g.fillRect(0, 0, w, h); }
  const mid = w * 0.34, far = w * 0.76;
  if (won) {
    // a luz da manhã entra por trás do time
    glow(g, mid, y - 26, 92, "#e8b868", 0.3);
    if (!calm) for (let i = 0; i < 26; i++) { const k = (t * (0.05 + noise(i) * 0.06) + noise(i * 3)) % 1; g.globalAlpha = Math.min(1, k * 5, (1 - k) * 3) * 0.8; box(g, noise(i * 7) * w + Math.sin(t + i) * 4, y - k * (h - 8), 1, 1 + (i % 2), i % 3 ? "#ffe0a0" : "#ffffff"); }
    g.globalAlpha = 1;
  }
  if (foe) {
    const { tall, wide } = foeArt(foe.key as FoeKind, foe.tier, foe.captain), f = Math.floor(beat * 6) % FOE_FRAMES.idle, s = foeSprite(foe.key as FoeKind, foe.tier, "idle", won ? 0 : f, "", foe.captain);
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(Math.round(far - 26), y - 1, 52, 3);
    if (won) { g.save(); g.filter = "brightness(0.55) saturate(0.6)"; lying(g, s, far, y + 5, tall, wide, 1); g.restore(); }
    // chefão mais alto que o quadro fica mais perto: some o pé, nunca a cabeça
    else { glow(g, far, y - 30, 64, "#c8584a", 0.32); g.drawImage(s.img, Math.round(far - s.fx), y - s.fy + Math.max(0, tall - h + 16)); }
  }
  skins.forEach((skin, i) => {
    // a frente fica à direita, perto do inimigo
    const x = fell ? w * 0.13 + (2 - i) * Math.min(52, w * 0.19) : mid + (1 - i) * 34, tall = artOf(skin.hero)?.tall ?? 36;
    if (fell) { g.save(); g.filter = "brightness(0.72) saturate(0.5)"; lying(g, body(skin, 0), x, y + 1 + (i % 2) * 8, tall, 9, -1); g.restore(); return; }
    const hop = won && !calm ? Math.max(0, Math.sin(t * 4.2 + i * 1.3)) * 6 : 0, s = body(skin, Math.floor(beat * 4 + i * 1.3));
    g.fillStyle = "rgba(0,0,0,0.4)"; g.fillRect(Math.round(x - 11 + hop / 3), y - 1, Math.round(22 - hop / 1.5), 3);
    if (how === "quit") { g.save(); g.translate(Math.round(x), 0); g.scale(-1, 1); g.drawImage(s.img, -s.fx, y - s.fy); g.restore(); } else g.drawImage(s.img, Math.round(x - s.fx), Math.round(y - hop) - s.fy);
  });
}

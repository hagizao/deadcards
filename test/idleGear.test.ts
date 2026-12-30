import { describe, expect, it } from "vitest";
import { Brush } from "../src/lib/idle/brush";
import { ART_HEROES, artOf } from "../src/lib/idle/heroes";
import { GEAR_ICONS, RELIC_ICONS } from "../src/lib/idle/itemIcons";
import { RELICS, SET_KEYS } from "../src/lib/idle/items";
import type { Dress } from "../src/lib/idle/wardrobe";

/** Quem carrega algo nas costas e quem tem algo na cabeça: é a tabela de docs/idle-herois.md. O resto não tem peça própria ali. */
const BACK = ["Grey Talon", "Paradox", "Venator", "Pocket", "Holliday", "Ivy", "Bebop", "Mina", "Wraith", "Lash", "Kelvin", "Nurse Harrow", "McGinnis", "Deadman Danny", "Dynamo", "Rat King", "Graves"];
const HEAD = ["Abrams", "Mirage", "Shiv", "Billy", "Lady Geist", "Holliday", "Ivy", "Bebop", "Celeste", "Rem", "Apollo", "Calico", "Wraith", "Lash", "Warden", "Infernus", "Drifter", "Baba", "The Doorman", "Nurse Harrow", "Seven", "Violet", "Sinclair", "McGinnis", "Deadman Danny", "Rat King", "Graves"];

/** Tudo o que o pincel pinta, com a posição e a cor. */
function strokes(hero: string, wear: Dress, pose: "idle" | "run" = "idle") {
  const out: string[] = [], art = artOf(hero)!;
  const g = { fillStyle: "", fillRect(...at: number[]) { out.push(`${at.join()}${this.fillStyle}`); }, clearRect() {} };
  const b = new Brush(g as unknown as CanvasRenderingContext2D, 0, 0);
  b.outfit = { wear };
  art.draw(b, pose, 0);
  return out;
}
/** Quanto do desenho original deixou de ser pintado. */
const gone = (hero: string, wear: Dress, pose?: "idle" | "run") => { const now = new Set(strokes(hero, wear, pose)); return strokes(hero, {}, pose).filter((s) => !now.has(s)).length; };

describe("peça do herói sai quando a carta veste outra", () => {
  it.each(ART_HEROES)("%s", (hero) => {
    for (const pose of ["idle", "run"] as const) {
      expect(gone(hero, { back: "katana" }, pose) > 0, `costas, ${pose}`).toBe(BACK.includes(hero));
      expect(gone(hero, { hat: "witch" }, pose) > 0, `cabeça, ${pose}`).toBe(HEAD.includes(hero));
      expect(gone(hero, { face: "specs" }, pose), `rosto não tira nada, ${pose}`).toBe(0);
    }
  });
});

/** Quem tem capa, manto, casaco solto ou gola alta: sai quando a carta veste uma camisa, que senão ficaria embaixo. */
const CAPE = ["Solomon", "Wraith", "Nurse Harrow", "Rat King", "Drifter", "Lady Geist", "Yamato", "Calico", "Infernus", "The Doorman", "Seven", "Sinclair", "Dynamo"];
describe("camisa do equipamento tira a capa", () => {
  it.each(ART_HEROES)("%s", (hero) => {
    for (const set of SET_KEYS) for (const pose of ["idle", "run"] as const) expect(gone(hero, { kit: { chest: { set, rank: 2, rim: "#123456" } } }, pose) > 0, `${set}, ${pose}`).toBe(CAPE.includes(hero));
  });
});

/** Quem não tem pé no chão para calçar bota: a Baba vai sentada no banco e a Vindicta flutua. */
const BAREFOOT = ["Baba", "Vindicta"];
describe("equipamento da mochila aparece no herói", () => {
  it.each(ART_HEROES)("%s", (hero) => {
    const plain = new Set(strokes(hero, {}));
    const added = (wear: Dress) => strokes(hero, wear).filter((s) => !plain.has(s)).length;
    for (const set of SET_KEYS) for (const slot of ["head", "chest", "boots"] as const) for (let rank = 0; rank < 6; rank++) {
      const n = added({ kit: { [slot]: { set, rank, rim: "#123456" } } });
      if (slot === "boots" && BAREFOOT.includes(hero)) expect(n).toBe(0);
      else expect(n, `${set}, ${slot}, ${rank}`).toBeGreaterThan(4);
    }
    // o cosmético ganha do capacete do equipamento
    expect(strokes(hero, { hat: "crown", kit: { head: { set: "rats", rank: 2, rim: "#123456" } } })).toEqual(strokes(hero, { hat: "crown" }));
  });
});

it("cada raridade tem um desenho só dela, no corpo e no ícone", () => {
  for (const set of SET_KEYS) for (const slot of ["head", "chest", "boots"] as const) {
    const looks = [0, 1, 2, 3, 4, 5].map((rank) => strokes("Haze", { kit: { [slot]: { set, rank, rim: "#123456" } } }).join());
    expect(new Set(looks).size, `${set}, ${slot}`).toBe(6);
  }
  for (const set of SET_KEYS) for (const slot of ["weapon", "head", "chest", "boots"] as const) {
    const icons = GEAR_ICONS[`${set}:${slot}`].map((draw) => { const out: string[] = []; draw((...at) => out.push(at.join()), "#123456"); return out.join("|"); });
    expect(new Set(icons).size, `${set}, ${slot}`).toBe(6);
  }
  expect(Object.keys(RELIC_ICONS).sort()).toEqual(RELICS.map((r) => `relic:${r}`).sort());
});

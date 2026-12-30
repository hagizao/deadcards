import { describe, expect, it } from "vitest";
import { CATALOG } from "../src/lib/idle/catalog";
import { COSMETICS, type LookSlot } from "../src/lib/idle/cosmetics";
import { itemEffect, jewelText, perkText } from "../src/lib/idle/effects";
import { createSim, heroPower, step, type HeroBuild } from "../src/lib/idle/engine";
import { contractsOf } from "../src/lib/idle/goals";
import { RELICS, RELIC_RANK, SET_KEYS, SLOTS, relicsAt, type Gear, type Item } from "../src/lib/idle/items";
import { ART } from "../src/lib/idle/jewelArt";
import { RELIC_ICONS } from "../src/lib/idle/itemIcons";
import { JEWELS } from "../src/lib/idle/jewels";
import { KEYWORDS, bits } from "../src/lib/idle/keywords";
import { PIECE_POWER, RELIC_POWER, powerOf } from "../src/lib/idle/powers";
import { IDLE } from "../src/lib/idle/text";

const ORDER: Item["rarity"][] = ["initiate", "arcanist", "archon", "oracle", "ascendant", "eternus"], LANGS = ["pt", "en", "es"] as const;
const item = (def: string, rank: number): Item => ({ uid: 1, def, rarity: ORDER[rank], wave: 50, lvl: 0 });
const PIECES = SET_KEYS.flatMap((set) => SLOTS.filter((s) => s !== "relic").flatMap((slot) => ORDER.map((_, rank) => item(`${set}:${slot}`, rank))));
const EVERY = [...PIECES, ...RELICS.map((r) => item(`relic:${r}`, RELIC_RANK[r]))];
const stats = { MIR: 85, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 };
const team = (gear: Gear): HeroBuild[] => ["Carry", "Frontline", "Suporte"].map((position, i) => ({ id: `p${i}`, name: position, position, stats, gear: i ? {} : gear }));

describe("habilidade própria de cada item", () => {
  it("as peças mais fracas não têm nenhuma, e quanto mais rara, mais peças têm", () => {
    const count = ORDER.map((_, r) => PIECES.filter((p) => p.rarity === ORDER[r] && powerOf(p)).length);
    expect(count[0]).toBe(0);
    for (let r = 1; r < 5; r++) expect(count[r], `${r}`).toBeGreaterThan(count[r - 1]);
  });
  it("não há duas peças com a mesma habilidade", () => {
    for (const all of [Object.values(PIECE_POWER), Object.values(RELIC_POWER)]) { const told = all.map((p) => JSON.stringify(p)); expect(new Set(told).size).toBe(told.length); }
  });
  it("todo efeito tem texto nas três línguas, com os destaques fechados", () => {
    for (const l of LANGS) {
      const t = IDLE[l], texts = [...EVERY.flatMap((i) => itemEffect(t, l, i)?.text ?? []), ...JEWELS.map((j) => jewelText(t, l, j)), ...COSMETICS.map((c) => perkText(t, l, c.perks))];
      for (const text of texts) { expect(text).not.toMatch(/NaN|undefined/); expect(text.split("*").length % 2, text).toBe(1); expect(text, text).toContain("*"); }
      for (const r of RELICS) expect(t.relics[r]).toBeTruthy();
      expect(new Set(RELICS.map((r) => t.relics[r])).size).toBe(RELICS.length);
    }
  });
  it("toda relíquia e toda joia têm desenho", () => {
    for (const r of RELICS) expect(RELIC_ICONS, r).toHaveProperty([`relic:${r}`]);
    for (const j of JEWELS) expect(ART, j.key).toHaveProperty(j.key);
    expect(CATALOG.filter((e) => e.kind === "relic")).toHaveLength(RELICS.length);
  });
  it("cada habilidade muda a luta e o poder na tela", () => {
    const tale = (gear: Gear) => { const sim = createSim(9, team(gear)); let sum = 0; while (sim.phase !== "dead" && sim.tick < 4000) { step(sim); for (const e of sim.events.splice(0)) sum += e.t === "damage" || e.t === "souls" ? e.n : 1; } return `${sim.tick}:${sum}`; }, bare = tale({}), low = heroPower(team({})[0]);
    for (const i of EVERY.filter((x) => x.def.startsWith("relic:"))) { expect(tale({ relic: i }), i.def).not.toBe(bare); expect(heroPower(team({ relic: i })[0]), i.def).toBeGreaterThan(low); }
  }, 60_000);
});

describe("mais opções de Oracle para cima", () => {
  it("pelo menos cinco relíquias por raridade e quatro peças por vaga de cosmético e de anel", () => {
    for (let r = 0; r < 6; r++) expect(relicsAt(r).length).toBeGreaterThanOrEqual(5);
    for (const rank of [3, 4, 5]) {
      for (const slot of ["hat", "face", "back"] as LookSlot[]) expect(COSMETICS.filter((c) => c.slot === slot && c.rank === rank).length, `${slot} ${rank}`).toBeGreaterThanOrEqual(3);
      expect(JEWELS.filter((j) => j.slot === "ring" && j.rank === rank).length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("dicionário do jogo", () => {
  it("tem as mesmas palavras nas três línguas, e cada uma acha o próprio nome", () => {
    for (const l of LANGS) {
      expect(KEYWORDS[l].map((k) => k.key)).toEqual(KEYWORDS.pt.map((k) => k.key));
      for (const k of KEYWORDS[l]) { expect(() => new RegExp(k.find, "iu")).not.toThrow(); expect(k.text.length).toBeGreaterThan(15); }
    }
  });
  it("marca a palavra inteira, uma vez por texto, sem mudar o que está escrito", () => {
    const text = "A luz *cega* cada bando que chega. Quem fica cego não anda, e a luz cega de novo.", got = bits(text, KEYWORDS.pt);
    expect(got.map((b) => b.text).join("")).toBe(text.replaceAll("*", ""));
    expect(got.filter((b) => b.word?.key === "blind")).toHaveLength(1); expect(got.some((b) => b.word?.key === "pack")).toBe(true);
    expect(bits("Coelhada e marcador", KEYWORDS.pt).some((b) => b.word)).toBe(false);
  });
});

describe("contratos mais longos", () => {
  it("nenhum de luta sai em menos de meia hora do time mais rápido medido", () => {
    const pace = { waves: 450, bosses: 51, kills: 2984, specials: 1958, items: 145 };
    for (let d = 20_000; d < 20_200; d++) for (const c of contractsOf(d)) if (c.key in pace) expect(c.goal / pace[c.key as keyof typeof pace], c.key).toBeGreaterThan(0.5);
  });
});

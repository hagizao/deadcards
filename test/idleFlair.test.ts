import { describe, expect, it } from "vitest";
import { cleanSave, unfair } from "../src/lib/idle/fair";
import { FLAIRS, FLAIR_POOL, LEGEND_BG, PLACE_BGS, flairPrice, rollFlair } from "../src/lib/idle/flair";
import { FLAIR_TEXT } from "../src/lib/idle/flairText";
import { FORGE } from "../src/lib/idle/forge";
import { ALL_BGS, TITLES, addFlair, forgeBg, hasBg, hasTitle, pinMark, shownMarks, showcaseOf, titleRank, wearFront } from "../src/lib/idle/front";
import { claimAll } from "../src/lib/idle/rewards";
import { FINISHED, PARK, scoreOf } from "../src/lib/idle/places";
import { xpAt } from "../src/lib/idle/level";
import { newSave, parseSave, startOver, type Save } from "../src/lib/idle/save";
import { PRICE, SHARD_PRICE, stockOf } from "../src/lib/idle/shop";

const NOW = Date.UTC(2026, 11, 28, 15);
const far = (place: number, wave: number, more: Partial<Save> = {}): Save => ({ ...newSave(), far: scoreOf(place, wave), best: 5, ...more });

describe("peças de perfil", () => {
  it("são 13 fundos, 12 efeitos, 10 molduras de carta, 10 de foto e 36 títulos, com nome nas três línguas e um lendário só", () => {
    expect([ALL_BGS.length, FLAIRS.filter((f) => f.kind === "fx").length, FLAIRS.filter((f) => f.kind === "mount").length, FLAIRS.filter((f) => f.kind === "frame").length, TITLES.length]).toEqual([13, 12, 10, 10, 36]);
    expect(FLAIRS.filter((f) => f.rank === 5).map((f) => f.id)).toEqual([LEGEND_BG]);
    for (const l of ["pt", "en", "es"] as const) {
      expect(new Set(FLAIRS.map((f) => FLAIR_TEXT[l].flair[f.id])).size).toBe(FLAIRS.length);
      expect(new Set(TITLES.map((k) => FLAIR_TEXT[l].titles[k])).size).toBe(TITLES.length);
    }
  });
  it("a sorte nunca dá o lendário, e a peça mais rara sai menos", () => {
    const r = { s: 7 }, seen = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 200_000; i++) { const id = rollFlair(r); if (id) seen[FLAIRS.find((f) => f.id === id)!.rank]++; }
    expect(seen[5]).toBe(0);
    for (let k = 1; k < 5; k++) expect(seen[k]).toBeLessThan(seen[k - 1]);
    expect(seen[0] / 200_000).toBeCloseTo(1 / 180, 3);
  });
  it("repetida vira almas", () => {
    const s = addFlair(newSave(), "fx:storm"), piece = FLAIRS.find((f) => f.id === "fx:storm")!;
    expect(s.flair).toEqual(["fx:storm"]);
    expect(addFlair(s, "fx:storm")).toMatchObject({ flair: ["fx:storm"], souls: s.souls + flairPrice(piece) });
  });
  it("só usa o que é da pessoa; a mesma de novo tira", () => {
    const s = addFlair(newSave(), "frame:crown"), on = wearFront(s, "frame", "crown");
    expect(on.front).toEqual({ frame: "crown" });
    expect(wearFront(on, "frame", "crown").front).toBeUndefined();
    expect(wearFront(s, "frame", "kraken").front).toBeUndefined();
    expect(wearFront(s, "bg", "maelstrom").front).toBeUndefined();
    expect(wearFront(s, "mount", "dragon").front).toBeUndefined();
    expect(wearFront(addFlair(on, "mount:dragon"), "mount", "dragon").front).toEqual({ frame: "crown", mount: "dragon" });
  });
  it("cada local vencido dá o fundo dele, e o de onde a pessoa está ainda não", () => {
    const s = far(3, 20);
    expect(PLACE_BGS.filter((k) => hasBg(s, k))).toEqual(PLACE_BGS.slice(0, 3));
    expect(PLACE_BGS.every((k) => hasBg(far(PARK, 1), k))).toBe(true);
  });
  it("o fundo lendário sai da forja uma vez só e gasta o que uma lendária custa", () => {
    const rich: Save = { ...newSave(), shards: FORGE.shards * 2, iron: FORGE.iron * 2 }, made = forgeBg(rich);
    expect(made).toMatchObject({ flair: [LEGEND_BG], shards: FORGE.shards, iron: FORGE.iron });
    expect(forgeBg(made)).toBe(made);
    const poor = { ...rich, shards: FORGE.shards - 1 };
    expect(forgeBg(poor)).toBe(poor);
  });
});

describe("títulos e vitrine", () => {
  it("recomeçar uma carta não tira título nem conquista de nível", () => {
    const s = far(2, 5, { cards: { a: { xp: xpAt(100), tree: [] } } });
    expect(hasTitle(s, "legend")).toBe(true);
    const after = startOver(claimAll(s, NOW), "a");
    expect(after.cards!.a.xp).toBe(0);
    for (const k of ["legend", "veteran", "reborn"] as const) expect(hasTitle(after, k)).toBe(true);
  });
  it("os títulos novos saem do que a pessoa fez, e quem ainda não fez não tem", () => {
    const none = newSave(), cards = { a: { xp: xpAt(50), tree: [] }, b: { xp: xpAt(60), tree: [] }, c: { xp: 0, tree: [], again: 1 } };
    expect(TITLES.filter((k) => hasTitle(none, k))).toEqual([]);
    expect(hasTitle(far(0, 50), "rookie")).toBe(true); expect(hasTitle(far(0, 49), "rookie")).toBe(false);
    expect(hasTitle({ ...none, cards }, "trio")).toBe(true); expect(hasTitle({ ...none, cards: { a: cards.a, b: cards.b } }, "trio")).toBe(false);
    expect(hasTitle({ ...none, vault: [{ uid: 1, def: "rats:head", rarity: "eternus", wave: 9, lvl: 0 }] }, "golden")).toBe(true);
    expect(hasTitle(far(PARK, 300), "maelstrom")).toBe(false); expect(hasTitle({ ...none, far: FINISHED }, "maelstrom")).toBe(true);
    expect(hasTitle({ ...none, endless: 500 }, "storm")).toBe(true); expect(hasTitle({ ...none, endless: 999 }, "abyss")).toBe(false);
    expect([...new Set(TITLES.map(titleRank))].sort()).toEqual([0, 1, 2]);
  });
  it("mostra até três conquistas: com a quarta, a mais antiga sai", () => {
    let s = far(1, 50, { life: { kills: 1e6, bosses: 1e4, items: 1e6, chests: 100 } });
    expect(shownMarks(s)).toHaveLength(3);
    s = { ...s, front: { marks: ["kills", "bosses", "items"] } };
    expect(pinMark(s, "chests").front?.marks).toEqual(["bosses", "items", "chests"]);
    expect(pinMark(s, "kills").front?.marks).toEqual(["bosses", "items"]);
  });
  it("quem nunca lutou não tem vitrine, e ela não leva o que é só da pessoa", () => {
    expect(showcaseOf(newSave())).toBeNull();
    const s = far(1, 9, { souls: 777, bag: [{ uid: 1, def: "rats:head", rarity: "eternus", wave: 90, lvl: 9 }], gear: [{ head: { uid: 2, def: "rats:head", rarity: "oracle", wave: 90, lvl: 9 } }, {}, {}] });
    const show = showcaseOf(s)!;
    expect(show).toMatchObject({ far: s.far, gear: [{ head: { def: "rats:head", rarity: "oracle", lvl: 0 } }, {}, {}] });
    expect(JSON.stringify(show)).not.toMatch(/777|bag|"wave":90/);
  });
  it("save mexido à mão perde o que não é dele", () => {
    const s = { ...far(0, 5), flair: ["fx:dust", "fx:nada", "fx:dust"], front: { bg: "cemetery", fx: "dust", frame: "crown", title: "legend", marks: ["wave", "xis"] } };
    const back = parseSave(JSON.stringify(s));
    expect(back.flair).toEqual(["fx:dust"]);
    expect(back.front).toEqual({ fx: "dust" });
    expect(cleanSave(s)?.front).toEqual({ fx: "dust" });
  });
});

describe("loja e servidor", () => {
  it("as duas ofertas de perfil vêm depois das quatro do time, sem lendário e sem repetir", () => {
    for (let day = 20_000; day < 20_300; day++) {
      const all = stockOf(day), front = all.slice(4);
      expect(all.map((o) => o.id)).toEqual([0, 1, 2, 3, 4, 5].map((i) => `${day}.0.${i}`));
      expect(front.every((o) => o.kind === "flair" && o.rank < 5 && o.price === PRICE[o.rank])).toBe(true);
      expect(new Set(front.map((o) => o.kind === "flair" && o.key)).size).toBe(2);
      expect(all.slice(0, 4).every((o) => o.kind !== "flair" && (o.rank < 5 || o.price === SHARD_PRICE))).toBe(true);
    }
  });
  it("o servidor recusa peça demais para o tempo e fundo lendário sem estilhaço", () => {
    const old = far(0, 5);
    expect(unfair(old, { ...old, flair: FLAIR_POOL.map((f) => f.id) }, 1, NOW)).toBe("flair");
    expect(unfair(old, { ...old, flair: [LEGEND_BG] }, 60, NOW)).not.toBeNull();
    const rich = { ...old, shards: FORGE.shards, iron: FORGE.iron };
    expect(unfair(rich, forgeBg(rich), 10, NOW)).toBeNull();
  });
});

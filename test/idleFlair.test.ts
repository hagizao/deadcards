import { describe, expect, it } from "vitest";
import { shield } from "../src/lib/idle/flairMount";
import { RARITY_TIERS, cardOutline } from "../src/lib/rarity";
import { cleanSave, unfair } from "../src/lib/idle/fair";
import { FLAIRS, FLAIR_POOL, LEGEND_BG, PLACE_BGS, TROPHIES, flairPrice, rollFlair } from "../src/lib/idle/flair";
import { FLAIR_TEXT } from "../src/lib/idle/flairText";
import { FORGE } from "../src/lib/idle/forge";
import { ALL_BGS, INKS, TITLES, addFlair, bossMount, forgeBg, hasBg, hasFlair, hasTitle, inkOf, newTrophies, pinMark, shownMarks, showcaseOf, titleRank, wearFront } from "../src/lib/idle/front";
import { claimAll } from "../src/lib/idle/rewards";
import { FINISHED, HUNTS, PARK, PLACES, scoreOf } from "../src/lib/idle/places";
import { xpAt } from "../src/lib/idle/level";
import { newSave, parseSave, startOver, type Save } from "../src/lib/idle/save";
import { PRICE, SHARD_PRICE, stockOf } from "../src/lib/idle/shop";

const NOW = Date.UTC(2026, 11, 28, 15);
const far = (place: number, wave: number, more: Partial<Save> = {}): Save => ({ ...newSave(), far: scoreOf(place, wave), best: 5, ...more });

describe("peças de perfil", () => {
  it("são 19 fundos, 12 efeitos, 15 molduras de carta, 10 de foto e 36 títulos, com nome nas três línguas e um lendário só", () => {
    expect([ALL_BGS.length, FLAIRS.filter((f) => f.kind === "fx").length, FLAIRS.filter((f) => f.kind === "mount").length, FLAIRS.filter((f) => f.kind === "frame").length, TITLES.length]).toEqual([19, 12, 15, 10, 36]);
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
    const s = addFlair(newSave(), "bg:deep"), on = wearFront(s, "bg", "deep");
    expect(on.front).toEqual({ bg: "deep" });
    expect(wearFront(on, "bg", "deep").front).toBeUndefined();
    expect(wearFront(s, "frame", "kraken").front).toBeUndefined();
    expect(wearFront(s, "bg", "maelstrom").front).toBeUndefined();
    expect(wearFront(s, "mount", "dragon").front).toBeUndefined();
    expect(wearFront(addFlair(on, "fx:storm"), "fx", "storm").front).toEqual({ bg: "deep", fx: "storm" });
  });
  it("cada local vencido dá o fundo dele, e o de onde a pessoa está ainda não", () => {
    const s = far(3, 20);
    expect(PLACE_BGS.filter((k) => hasBg(s, k))).toEqual(PLACE_BGS.slice(0, 3));
    expect(PLACE_BGS.every((k) => hasBg(far(PARK, 1), k))).toBe(true);
  });
  it("moldura não se vende nem cai: cada chefão dá a dele, e a da foto vem do chefe da onda 100", () => {
    const frames = FLAIRS.filter((f) => f.kind === "mount" || f.kind === "frame").map((f) => f.id);
    expect([...TROPHIES.keys()].sort()).toEqual([...frames].sort());
    expect(FLAIR_POOL.some((f) => TROPHIES.has(f.id))).toBe(false);
    // na última onda ainda não; com o próximo local aberto, sim
    expect(hasFlair(far(2, 200), "mount:gator")).toBe(false); expect(hasFlair(far(3, 1), "mount:gator")).toBe(true);
    expect(hasFlair(far(2, 100), "frame:cogs")).toBe(false); expect(hasFlair(far(2, 101), "frame:cogs")).toBe(true);
    expect(hasFlair({ ...newSave(), far: FINISHED }, "mount:antlers")).toBe(true); expect(hasFlair({ ...newSave(), far: FINISHED, endless: 201 }, "mount:deco")).toBe(true);
    expect(newTrophies(far(2, 200), far(3, 1))).toEqual(["mount:gator"]);
    // cada chefão da jornada e os dois da caçada têm a sua
    const bosses = PLACES.filter((p) => !p.endless).map((p) => bossMount(PLACES.indexOf(p)));
    expect(new Set(bosses).size).toBe(11); expect(bosses[HUNTS[1]]).toBe("mount:mother"); expect(bosses[HUNTS[0]]).toBe("mount:antlers");
    // save que diz ter comprado uma perde a moldura
    expect(cleanSave({ ...far(0, 5), flair: ["mount:dragon", "frame:crown", "fx:dust"], front: { mount: "dragon" } })).toMatchObject({ flair: ["fx:dust"] });
  });
  it("a moldura da Mãe só entra com a vitória da caçada", () => {
    const old = far(PARK, 5);
    expect(unfair(old, { ...old, flair: ["mount:mother"] }, 60, NOW)).toBe("flair");
  });
  it("a cor dos títulos é sempre legível, e o que não é cor sai", () => {
    expect(inkOf("#7cc8e8")).toBe("#7cc8e8"); expect(inkOf(inkOf("#000040"))).toBe(inkOf("#000040")); expect(inkOf("#000040")).not.toBe("#000040");
    for (const c of INKS) expect(inkOf(c)).toBe(c);
    for (const bad of ["red", "#fff", "#12345g", 5, "url(x)", undefined]) expect(inkOf(bad)).toBeUndefined();
    expect(cleanSave({ ...far(0, 5), front: { ink: "red;background:url(//x)" } })?.front).toBeUndefined();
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

describe("moldura no formato da carta", () => {
  it.each(RARITY_TIERS.map((t) => [t.key, t] as const))("%s: a moldura fica toda por fora da carta", (_, tier) => {
    const w = 138, h = 183, gap = 20, card = cardOutline(tier), s = shield(w, h, gap, card);
    for (const [x, y] of card) expect(s.wide(Math.min(gap + ((h - gap * 2) * y) / 100, h - gap - 0.01), 0) + 0.2).toBeGreaterThanOrEqual(Math.abs(((w - gap * 2) * (x - 50)) / 100));
    // o miolo da moldura aparece em toda a volta, inclusive embaixo
    expect(new Set(s.walk(5, 6).map((p) => p.side))).toEqual(new Set(["top", "right", "foot", "left"]));
    for (const p of s.walk(5, 6)) expect(Math.abs(p.x - s.cx)).toBeGreaterThanOrEqual(s.wide(p.y, 0) - 0.01);
  });
  it("base reta na carta Initiate e ponta na Arcanist", () => {
    const at = (key: string) => shield(138, 183, 20, cardOutline(RARITY_TIERS.find((t) => t.key === key)!));
    expect(at("initiate").wide(162, 0)).toBeGreaterThan(40); expect(at("arcanist").wide(162, 0)).toBeLessThan(5);
  });
});

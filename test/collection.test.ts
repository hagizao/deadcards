import { describe, expect, it } from "vitest";
import { collectionAlbums, collectionList, collectionStorageKey, DEFAULT_COLLECTION, parseCollectionPrefs } from "../src/lib/collection";
import type { Player, Team } from "../src/lib/types";

const team: Team = { id: "team", name: "Brasil", tag: "BRA", region: "Brasil" };
const player = (id: string, extra: Partial<Player> = {}): Player => ({ id, teamId: team.id, name: id, position: "Carry", hero: "Abrams", stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, history: [], c1: "#000000", c2: "#000000", ...extra });
const cards = [player("main"), player("alt", { variantOf: "main", altHero: true, hero: "Wraith", ovr: 78 }), player("retired", { variantOf: "main", altHero: true, inactive: true }), player("special", { special: true, position: "Sup", ovr: 95 }), player("inactive", { inactive: true })];

describe("Coleção e álbuns", () => {
  it("recupera filtros válidos por versão e mantém contas e visitante separados", () => {
    const filters = { ...DEFAULT_COLLECTION, mode: "missing", team: "team", hero: "Wraith", sort: "name", q: "nome", view: "albums" };
    expect(parseCollectionPrefs(JSON.stringify({ version: 1, filters }))).toEqual(filters);
    expect(collectionStorageKey("alice")).not.toBe(collectionStorageKey("bob"));
    expect(collectionStorageKey("alice")).not.toBe(collectionStorageKey());
    for (const raw of [null, "bad", "null", '{"version":2,"filters":{}}']) expect(parseCollectionPrefs(raw)).toEqual(DEFAULT_COLLECTION);
  });
  it("recusa estados inválidos sem quebrar a navegação", () => {
    expect(parseCollectionPrefs(JSON.stringify({ version: 1, filters: { mode: "admin", sort: "unknown", heroMode: 1, q: "a".repeat(500), onlySpecial: "yes", team: 2 } }))).toEqual(DEFAULT_COLLECTION);
  });
  it("filtra faltantes pela posse atual e preserva as demais buscas e ordenação", () => {
    const owned = new Set(["main", "retired", "inactive"]);
    expect(collectionList(cards, [team], owned, { ...DEFAULT_COLLECTION, mode: "missing" }).map((card) => card.id)).toEqual(["special", "alt"]);
    expect(collectionList(cards, [team], null, { ...DEFAULT_COLLECTION, mode: "missing" })).toEqual([]);
    expect(collectionList(cards, [team], owned, { ...DEFAULT_COLLECTION, mode: "missing", hero: "Wraith", q: "brasil" }).map((card) => card.id)).toEqual(["alt"]);
    expect(collectionList(cards, [team], owned, { ...DEFAULT_COLLECTION, mode: "all", heroMode: "signature", onlySpecial: true }).map((card) => card.id)).toEqual(["special"]);
  });
  it("álbuns contam só cartas ativas e recalculam o progresso após uma troca", () => {
    const owned = new Set(["main", "retired"]);
    expect(collectionAlbums(cards, [team], owned, "team")[0]).toMatchObject({ name: "Brasil", owned: 1, total: 3, percent: 33 });
    expect(collectionAlbums(cards, [team], new Set(["main", "alt", "special"]), "team")[0].percent).toBe(100);
    expect(collectionAlbums(cards, [team], new Set(["alt", "special"]), "team")[0].percent).toBe(67);
    expect(collectionAlbums([], [team], owned, "team")).toEqual([]);
  });
  it("agrupa também por herói e função, contando versões e especiais", () => {
    expect(collectionAlbums(cards, [team], new Set(["main"]), "hero").map((album) => [album.name, album.total, album.owned])).toEqual([["Abrams", 2, 1], ["Wraith", 1, 0]]);
    expect(collectionAlbums(cards, [team], null, "role").map((album) => [album.name, album.total])).toEqual([["Carry", 2], ["Sup", 1]]);
  });
});

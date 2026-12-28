import { describe, expect, it } from "vitest";
import { JOURNEY_PLACES, achievementsFor, isGame } from "../src/lib/achievements";
import { JOURNEY, featsOf, showcaseOf } from "../src/lib/idle/front";
import { FINISHED, scoreOf } from "../src/lib/idle/places";
import { newSave } from "../src/lib/idle/save";
import type { Player, Team } from "../src/lib/types";

const card = (id: string, teamId: string, extra: Partial<Player> = {}) =>
  ({ id, teamId, name: id, position: "Flex", hero: "Abrams", stats: {}, ovr: 80, c1: "#000", c2: "#000", history: [], ...extra }) as Player;
const team = (id: string, region: string): Team => ({ id, name: id.toUpperCase(), tag: id.toUpperCase(), region });

const teams = [team("lev", "Europa"), team("c9", "América do Norte"), team("kas", "Europa"), team("fa", "Sem Time"), team("be", "Europa")];
const players = [
  card("a", "lev", { position: "Carry", ovr: 95 }),
  card("b", "lev", { position: "Suporte" }),
  card("c", "lev", { position: "Frontline" }),
  card("a-mina", "lev", { variantOf: "a", hero: "Mina", altHero: true }),
  card("a-haze", "lev", { variantOf: "a", hero: "Haze", altHero: true }),
  card("x", "c9"), card("y", "c9"), card("w", "c9"),
  card("k1", "kas"), card("k2", "kas"), card("k3", "kas"),
  card("z1", "be"), card("z2", "be"),
  card("free1", "fa"), card("free2", "fa"), card("free3", "fa"),
  card("a-gold", "c9", { variantOf: "a", special: true }),
];
const get = (owned: string[], extra: Parameters<typeof achievementsFor>[3] = { profileCard: false, favorites: 0 }) => {
  const list = achievementsFor(players, teams, owned, extra);
  return (id: string) => list.find((a) => a.id === id)!;
};

describe("Conquistas do perfil", () => {
  it("coleção vazia não desbloqueia nada e mostra o progresso zerado", () => {
    const list = achievementsFor(players, teams, [], { profileCard: false, favorites: 0 });
    expect(list.some((a) => a.done)).toBe(false);
    expect(list.every((a) => a.value === 0)).toBe(true);
    expect(new Set(list.map((a) => a.rarity))).toEqual(new Set(["bronze", "silver", "gold", "diamond"]));
  });

  it("primeira carta, carta de perfil e favorita", () => {
    const a = get(["b"], { profileCard: true, favorites: 1 });
    expect(a("first-card").done).toBe(true);
    expect(a("profile-card").done).toBe(true);
    expect(a("first-favorite").done).toBe(true);
    expect(a("five-cards")).toMatchObject({ value: 1, goal: 5, done: false });
  });

  it("complete 1, 2 e 3 times conta só times de verdade com elenco de 3 ou mais", () => {
    // Sem Time e o BE (2 cartas) não contam como time completo
    expect(get(["free1", "free2", "free3", "z1", "z2"])("roster-1").done).toBe(false);
    expect(get(["a", "b", "c"])("roster-1").done).toBe(true);
    const two = get(["a", "b", "c", "k1", "k2", "k3"]);
    expect(two("roster-2").done).toBe(true);
    expect(two("roster-3")).toMatchObject({ value: 2, goal: 3, done: false });
    // versão em outro time entra no elenco: o C9 só fecha com a especial
    expect(get(["a", "b", "c", "k1", "k2", "k3", "x", "y", "w"])("roster-3").done).toBe(false);
    expect(get(["a", "b", "c", "k1", "k2", "k3", "x", "y", "w", "a-gold"])("roster-3").done).toBe(true);
  });

  it("volta ao mundo conta só regiões com time", () => {
    expect(get(["a", "free1"])("world")).toMatchObject({ value: 1, goal: 2, done: false });
    expect(get(["a", "x"])("world").done).toBe(true);
  });

  it("jogador completo, especial, OVR e mesmo herói", () => {
    expect(get(["a", "a-mina", "a-haze"])("full-player")).toMatchObject({ value: 3, goal: 4, done: false });
    const a = get(["a", "a-mina", "a-haze", "a-gold"]);
    expect(a("full-player").done).toBe(true);
    expect(a("special-1").done).toBe(true);
    expect(a("ovr-95").done).toBe(true);
    expect(get(["b", "c", "x", "y", "w"])("same-hero").done).toBe(true);
  });

  it("resgate diário conta pelo recorde e pelos ciclos", () => {
    const a = get([], { profileCard: false, favorites: 0, streakBest: 12, cycles: 3 });
    expect(a("streak-7").done).toBe(true);
    expect(a("streak-30")).toMatchObject({ value: 12, goal: 30, done: false });
    expect(a("cycles-3").done).toBe(true);
  });

  it("as do Cards Game saem do save, e quem não jogou tem todas zeradas", () => {
    expect(JOURNEY_PLACES).toBe(JOURNEY);
    const none = achievementsFor(players, teams, [], { profileCard: false, favorites: 0 }).filter((a) => isGame(a.id));
    expect(none).toHaveLength(14);
    expect(none.some((a) => a.done || a.value > 0)).toBe(false);
    const a = get([], { profileCard: false, favorites: 0, game: featsOf({ ...newSave(), far: scoreOf(5, 3), life: { bosses: 40, hunts: 1, kills: 900 } }) });
    for (const id of ["game-waves", "game-bosses", "game-place-1", "game-place-5", "game-hunt"]) expect(a(id).done, id).toBe(true);
    expect(a("game-journey")).toMatchObject({ value: 5, goal: 10, done: false });
    expect(a("game-kills")).toMatchObject({ value: 900, done: false });
  });

  it("fechar a jornada conta o último local, e recomeçar uma carta não tira conquista de nível", () => {
    expect(featsOf({ ...newSave(), far: FINISHED }).places).toBe(JOURNEY);
    expect(featsOf({ ...newSave(), far: FINISHED - 1 }).places).toBe(JOURNEY - 1);
    expect(featsOf({ ...newSave(), cards: { a: { xp: 0, tree: [], again: 1 } } }).level).toBe(50);
    expect(featsOf({ ...newSave(), marks: { level: 6 } }).level).toBe(100);
    expect(showcaseOf({ ...newSave(), far: 12 })?.feats.waves).toBe(12);
  });
});

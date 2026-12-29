import { describe, expect, it } from "vitest";
import { Game } from "../src/lib/idle/game";
import { loadSave, newSave, parseSave } from "../src/lib/idle/save";
import { xpAt } from "../src/lib/idle/level";
import { SEATS, castOf, dutyOf, firstTeam } from "../src/lib/idle/cast";
import { ART_HEROES } from "../src/lib/idle/heroes";
import { choices, seatIn } from "../src/lib/idle/swap";
import { crewOf } from "../src/lib/idle/loan";
import type { Player } from "../src/lib/types";

const card = (id: string, n = 70) => ({ id, name: id.toUpperCase(), position: "Carry", hero: "Haze", stats: { MIR: n, MAC: n, SUP: n, MOV: n, POL: n, CON: n } }) as Player;
const players = ["a", "b", "c", "d", "e", "f"].map((id, i) => card(id, 70 + i));
const start = ["a", "b", "c"], save = { ...(parseSave("{}") ?? loadSave()), cards: { d: { xp: xpAt(5), tree: [] } } };
const ids = (l: { card: Player }[]) => l.map((c) => c.card.id);

describe("troca de carta", () => {
  it("só oferece a coleção e o resto do time, com a de maior nível na frente", () => {
    const list = choices(players, new Set(["b", "d", "e"]), start, ["a", "b", "f"], 0, save);
    expect(ids(list)).toEqual(["d", "e", "c", "b"]);
    expect(list.find((c) => c.card.id === "d")).toMatchObject({ level: 5, own: true });
    expect(list.find((c) => c.card.id === "c")).toMatchObject({ own: false, seat: 2 });
  });
  it("quem sai não aparece na lista", () => expect(ids(choices(players, new Set(["a", "d", "e"]), start, start, 0, save))).not.toContain("a"));
  it("visitante e coleção pequena escolhem também entre as do time de saída", () => {
    expect(ids(choices(players, null, ["a", "b", "c"], ["a", "e", "f"], 0, save)).sort()).toEqual(["b", "c", "e", "f"]);
    expect(ids(choices(players, new Set(["d"]), start, ["e"], 0, save)).sort()).toEqual(["b", "c", "d", "e"]);
  });
  it("a carta que já está no time troca de lugar, sem repetir", () => {
    expect(seatIn(start, 0, "c")).toEqual(["c", "b", "a"]);
    expect(seatIn(start, 1, "f")).toEqual(["a", "f", "c"]);
  });

  // três cartas do mesmo jogador: a principal, a de outro herói e a especial
  const zerg = [card("z", 95), { ...card("z-mina", 93), variantOf: "z" }, { ...card("z-gold", 97), variantOf: "z", special: true }] as Player[], all = [...players, ...zerg];
  it("cada jogador entra com uma carta só: as outras dele ficam por último, travadas, menos para a própria vaga", () => {
    const mine = new Set(["z", "z-mina", "z-gold", "d", "e", "f"]), team = ["z", "b", "c"];
    const list = choices(all, mine, team, start, 1, save);
    expect(ids(list.filter((c) => c.taken))).toEqual(["z-gold", "z-mina"]);
    expect(ids(list).slice(-2)).toEqual(["z-gold", "z-mina"]);
    expect(list.find((c) => c.card.id === "z")).toMatchObject({ seat: 0 });
    expect(choices(all, mine, team, start, 0, save).some((c) => c.taken)).toBe(false);
  });
  it("time salvo com o mesmo jogador repetido se ajeita com o time de saída", () => {
    expect(castOf(all, ["z", "z-mina", "z-gold"], ["a", "b", "c"]).map((p) => p?.id)).toEqual(["z", "b", "c"]);
    expect(castOf(all, ["b", "z", "z-mina"], ["a", "e", "b"]).map((p) => p?.id)).toEqual(["b", "z", "a"]);
    expect(castOf(all, ["z-gold", "", "a"], ["z", "z", "c"]).map((p) => p?.id)).toEqual(["z-gold", "c", "a"]);
    const first = firstTeam(all).filter(Boolean); expect(new Set(first).size).toBe(first.length);
  });
  it("três cartas de um jogador só não contam como três: o time de saída continua emprestado", () => {
    expect(ids(choices(all, new Set(["z", "z-mina", "z-gold"]), ["z", "a", "b"], ["a", "b", "c"], 1, save))).toContain("c");
  });
});

describe("empréstimo da primeira run", () => {
  const none = new Set<string>(), played = { ...save, best: 12 }, names = (c: { cards: (Player | undefined)[] }) => c.cards.map((p) => p?.id);
  it("antes da primeira run o time vem emprestado e pode sair", () => {
    const crew = crewOf(players, save, start, none, true);
    expect(names(crew)).toEqual(start); expect(crew.lent).toEqual([true, true, true]); expect(crew.owing).toBe(false);
    expect(crewOf(players, { ...save, team: ["d"] }, start, new Set(["d"]), true)).toMatchObject({ lent: [false, true, true], owing: false });
  });
  it("na luta e no resumo da primeira run o time continua, mas outra run não começa", () => {
    const crew = crewOf(players, played, start, none, false);
    expect(names(crew)).toEqual(start); expect(crew.owing).toBe(true);
  });
  it("de volta ao Esconderijo as emprestadas saem, mesmo as que a pessoa tinha escolhido", () => {
    const crew = crewOf(players, { ...played, team: ["a", "d", "b"] }, start, new Set(["d"]), true);
    expect(names(crew)).toEqual([undefined, "d", undefined]); expect(crew.owing).toBe(true);
  });
  it("com três cartas da coleção, de jogadores diferentes, o time sai", () => {
    expect(crewOf(players, { ...played, team: ["d", "e", "f"] }, start, new Set(["d", "e", "f"]), true)).toMatchObject({ lent: [false, false, false], owing: false });
  });
  it("enquanto a coleção não chega, o time não muda e ninguém sai", () => {
    const crew = crewOf(players, { ...played, team: ["d", "e", "f"] }, start, null, true);
    expect(names(crew)).toEqual(["d", "e", "f"]); expect(crew.lent).toEqual([false, false, false]); expect(crew.owing).toBe(true);
  });
  it("com o time incompleto o jogo não começa por caminho nenhum", () => {
    const game = new Game({ ...newSave(), best: 12 });
    game.setHeroes(start.map((id) => ({ id, name: id, position: "Carry", hero: "Haze", stats: card(id).stats })));
    game.hold(true); game.start(); expect(game.getView().home).toBe(true); game.again(); expect(game.getView().home).toBe(true);
    game.hold(false); game.start(); expect(game.getView().home).toBe(false);
  });
});

describe("função do herói no filtro da troca", () => {
  it("os 44 heróis estão na lista, e a posição da carta não muda a função deles", () => {
    const count = SEATS.map((s) => ART_HEROES.filter((hero) => dutyOf({ hero, position: "Flex" }) === s).length);
    expect(count).toEqual([13, 17, 14]);
    for (const hero of ART_HEROES) expect(new Set(["Carry", "OffCarry", "Flex", "Frontline", "Suporte"].map((position) => dutyOf({ hero, position }))).size, hero).toBe(1);
  });
  it("herói novo segue a posição da carta", () => {
    expect(["Carry", "OffCarry", "Flex", "Frontline", "Suporte"].map((position) => dutyOf({ hero: "Novo", position }))).toEqual(["Carry", "Carry", "Frontline", "Frontline", "Suporte"]);
  });
});

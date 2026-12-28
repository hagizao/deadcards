import { describe, expect, it } from "vitest";
import { loadSave, parseSave } from "../src/lib/idle/save";
import { xpAt } from "../src/lib/idle/level";
import { SEATS, castOf, dutyOf, firstTeam } from "../src/lib/idle/cast";
import { ART_HEROES } from "../src/lib/idle/heroes";
import { choices, seatIn } from "../src/lib/idle/swap";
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

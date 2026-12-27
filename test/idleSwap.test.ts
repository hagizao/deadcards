import { describe, expect, it } from "vitest";
import { loadSave, parseSave } from "../src/lib/idle/save";
import { xpAt } from "../src/lib/idle/level";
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
});

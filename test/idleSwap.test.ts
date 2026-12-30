import { afterEach, describe, expect, it, vi } from "vitest";
import { Game } from "../src/lib/idle/game";
import { loadSave, newSave, parseSave } from "../src/lib/idle/save";
import { xpAt } from "../src/lib/idle/level";
import { castOf, firstTeam } from "../src/lib/idle/cast";
import { heroPower, type HeroBuild } from "../src/lib/idle/engine";
import { choices, powerGap, seatIn } from "../src/lib/idle/swap";
import { cleanSave } from "../src/lib/idle/fair";
import { crewOf, drawLoan, lineupOf } from "../src/lib/idle/loan";
import type { Player } from "../src/lib/types";

const card = (id: string, n = 70) => ({ id, name: id.toUpperCase(), position: "Carry", hero: "Haze", stats: { MIR: n, MAC: n, SUP: n, MOV: n, POL: n, CON: n } }) as Player;
const players = ["a", "b", "c", "d", "e", "f"].map((id, i) => card(id, 70 + i));
const start = ["a", "b", "c"], save = { ...(parseSave("{}") ?? loadSave()), cards: { d: { xp: xpAt(5), tree: [] } } };
const ids = (l: { card: Player }[]) => l.map((c) => c.card.id);

describe("troca de carta", () => {
  it("só oferece a coleção e o resto do time, com a de maior nível na frente", () => {
    const list = choices(players, new Set(["b", "d", "e"]), start, 0, save);
    expect(ids(list)).toEqual(["d", "e", "c", "b"]);
    expect(list.find((c) => c.card.id === "d")).toMatchObject({ level: 5, own: true });
    expect(list.find((c) => c.card.id === "c")).toMatchObject({ own: false, seat: 2 });
  });
  it("quem sai não aparece na lista", () => expect(ids(choices(players, new Set(["a", "d", "e"]), start, 0, save))).not.toContain("a"));
  it("visitante e coleção pequena não escolhem emprestada de fora do time", () => {
    expect(ids(choices(players, null, start, 0, save)).sort()).toEqual(["b", "c"]);
    expect(ids(choices(players, new Set(["d"]), start, 0, save)).sort()).toEqual(["b", "c", "d"]);
  });
  it("a carta que já está no time troca de lugar, sem repetir", () => {
    expect(seatIn(start, 0, "c")).toEqual(["c", "b", "a"]);
    expect(seatIn(start, 1, "f")).toEqual(["a", "f", "c"]);
  });

  // três cartas do mesmo jogador: a principal, a de outro herói e a especial
  const zerg = [card("z", 95), { ...card("z-mina", 93), variantOf: "z" }, { ...card("z-gold", 97), variantOf: "z", special: true }] as Player[], all = [...players, ...zerg];
  it("cada jogador entra com uma carta só: as outras dele ficam por último, travadas, menos para a própria vaga", () => {
    const mine = new Set(["z", "z-mina", "z-gold", "d", "e", "f"]), team = ["z", "b", "c"];
    const list = choices(all, mine, team, 1, save);
    expect(ids(list.filter((c) => c.taken))).toEqual(["z-gold", "z-mina"]);
    expect(ids(list).slice(-2)).toEqual(["z-gold", "z-mina"]);
    expect(list.find((c) => c.card.id === "z")).toMatchObject({ seat: 0 });
    expect(choices(all, mine, team, 0, save).some((c) => c.taken)).toBe(false);
  });
  it("time salvo com o mesmo jogador repetido se ajeita com o time de saída", () => {
    expect(castOf(all, ["z", "z-mina", "z-gold"], ["a", "b", "c"]).map((p) => p?.id)).toEqual(["z", "b", "c"]);
    expect(castOf(all, ["b", "z", "z-mina"], ["a", "e", "b"]).map((p) => p?.id)).toEqual(["b", "z", "a"]);
    expect(castOf(all, ["z-gold", "", "a"], ["z", "z", "c"]).map((p) => p?.id)).toEqual(["z-gold", "c", "a"]);
    const first = firstTeam(all).filter(Boolean); expect(new Set(first).size).toBe(first.length);
  });
  it("três cartas de um jogador só não contam como três: o empréstimo continua", () => {
    expect(crewOf(all, { team: ["z-mina"], loan: start }, new Set(["z", "z-mina", "z-gold"]))).toMatchObject({ cards: [{ id: "z-mina" }, { id: "b" }, { id: "c" }], lent: [false, true, true], owing: false });
  });
});

describe("cartas emprestadas", () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  const none = new Set<string>(), names = (c: { cards: (Player | undefined)[] }) => c.cards.map((p) => p?.id), base = { ...newSave(), loan: start };
  const pool = [...["Frontline", "Flex", "Carry", "OffCarry", "Suporte", "Suporte"].map((position, i) => ({ ...card(`p${i}`), position })), { ...card("star", 99), special: true }, { ...card("rare", 99), exclusive: true }, { ...card("gone", 99), inactive: true }, { ...card("p0-alt", 99), variantOf: "p0" }] as Player[];
  it("sorteia uma vez três jogadores diferentes, só entre cartas principais, e não muda mais", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const s = drawLoan(pool, newSave(), new Set(["p1"]));
      expect(new Set(s.loan).size).toBe(3); for (const id of s.loan!) { expect(id).toMatch(/^p[0-5]$/); expect(id).not.toBe("p1"); seen.add(id); }
      expect(drawLoan(pool, s, none)).toBe(s);
    }
    expect(seen.size).toBe(5);
    expect(parseSave(JSON.stringify(base)).loan).toEqual(start); expect(cleanSave(base)?.loan).toEqual(start);
    expect(parseSave(JSON.stringify({ ...base, loan: ["a", 1, "c"] })).loan).toBeUndefined();
  });
  it("carta sorteada que saiu do site é trocada, e só ela", () => {
    const s = drawLoan(pool, { ...newSave(), loan: ["p0", "sumiu", "p4"] }, none);
    expect([s.loan![0], s.loan![2]]).toEqual(["p0", "p4"]); expect(["p2", "p3"]).toContain(s.loan![1]);
  });
  it("quem já jogava com o time de saída fica com as cartas que têm nível", () => {
    const old = { ...newSave(), best: 60, team: ["p0", "", ""], cards: { p0: { xp: 90, tree: [] }, star: { xp: 90, tree: [] }, p4: { xp: 90, tree: [] } } }, stars = pool.map((p) => (p.id === "star" ? { ...p, position: "Carry" } : p));
    expect([...drawLoan(stars, old, none).loan!].sort()).toEqual(["p0", "p4", "star"]);
  });
  it("com menos de três jogadores a run sempre pode sair: as cartas da pessoa entram e as emprestadas completam", () => {
    expect(crewOf(players, base, none)).toMatchObject({ lent: [true, true, true], owing: false });
    const one = crewOf(players, { ...base, team: start }, new Set(["d"]));
    expect(names(one)).toContain("d"); expect(one.lent.filter(Boolean)).toHaveLength(2); expect(one.owing).toBe(false);
    // a emprestada que é do mesmo jogador da coleção dá lugar a outra
    const two = crewOf(players, base, new Set(["a", "e"]));
    expect(new Set(names(two)).size).toBe(3); expect(two.lent.filter(Boolean)).toHaveLength(1); expect(names(two)).toEqual(expect.arrayContaining(["a", "e"]));
  });
  it("com três jogadores só valem cartas da coleção, e falta escolher as que não são dela", () => {
    const mine = new Set(["d", "e", "f"]);
    expect(crewOf(players, { ...base, team: ["a", "d", "b"] }, mine)).toMatchObject({ cards: [undefined, { id: "d" }, undefined], owing: true });
    expect(crewOf(players, { ...base, team: ["d", "e", "f"] }, mine)).toMatchObject({ lent: [false, false, false], owing: false });
  });
  it("sem saber da coleção o time fica como estava, e o da run em andamento não muda", () => {
    expect(names(crewOf(players, { ...base, team: ["d", "e", "f"] }, null))).toEqual(["d", "e", "f"]);
    expect(lineupOf(players, base, new Set(["d", "e", "f"]), start)).toMatchObject({ lent: [true, true, true], owing: false });
  });
  const infos = start.map((id) => ({ id, name: id, position: "Carry", hero: "Haze", stats: card(id).stats }));
  it("com o time incompleto o jogo não começa por caminho nenhum", () => {
    const game = new Game({ ...newSave(), best: 12 });
    game.setHeroes(infos);
    game.hold(true); game.start(); expect(game.getView().home).toBe(true); game.again(); expect(game.getView().home).toBe(true);
    game.hold(false); game.start(); expect(game.getView().home).toBe(false);
  });
  it("a luta que ficou no meio na 1.26.0 continua, com o time e os itens dela", () => {
    const disk = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
    // aquela versão não guardava o time de saída no save, só na run
    const old = { ...newSave(), best: 60, far: 60, souls: 900, uid: 2, bag: [{ uid: 1, def: "rats:head", rarity: "archon", wave: 40, lvl: 3 }], cards: Object.fromEntries(start.map((id) => [id, { xp: 90, tree: [] }])) };
    const before = new Game({ ...parseSave(JSON.stringify(old)) }); before.setHeroes(infos); before.start();
    const sim = { ...before.getSim(), wave: 7, units: before.getSim().units.map((u) => ({ ...u, hp: 40, maxHp: 400, atk: 5 })) };
    disk.set("cardslock-idle-run-1", JSON.stringify({ sim, run: before.getView().run, team: start.join() }));
    const save = drawLoan(players, parseSave(JSON.stringify(old)), none), game = new Game(save);
    expect([...save.loan!].sort()).toEqual(start);
    expect(names(lineupOf(players, save, none, game.getView().lineup!))).toEqual(start);
    game.setHeroes(infos);
    expect(game.getView()).toMatchObject({ home: false, lineup: start }); expect(game.getSim().wave).toBe(7);
    for (let i = 0; i < 300; i++) game.advance(0.1);
    expect(game.getSim().units.every((u) => Number.isFinite(u.hp))).toBe(true);
    expect(game.save).toMatchObject({ far: expect.any(Number), cards: old.cards && expect.objectContaining({ a: expect.anything() }) }); expect(game.save.far).toBeGreaterThanOrEqual(60); expect(game.save.bag).toContainEqual(old.bag[0]);
    expect(cleanSave(JSON.parse(JSON.stringify(game.save)))).not.toBeNull();
  });
  it("a run guarda quem saiu até a volta, e recomeçar do zero não sorteia de novo", () => {
    const game = new Game({ ...base });
    game.setHeroes(infos); expect(game.getView().lineup).toBeNull();
    game.start(); expect(game.getView().lineup).toEqual(start); expect(game.save.team).toEqual(start);
    game.giveUp(); expect(game.getView().lineup).toEqual(start);
    game.goHome(); expect(game.getView().lineup).toBeNull();
    game.restart(); expect(game.save.loan).toEqual(start);
  });
});

describe("de onde vem a diferença de poder", () => {
  const stats = { MIR: 70, MAC: 70, SUP: 70, MOV: 70, POL: 70, CON: 70 }, low: HeroBuild = { id: "a", name: "a", position: "Carry", hero: "Haze", stats, gear: {}, level: 1, tree: [] };
  it("as causas somam a diferença exata, e só entra o que mudou", () => {
    const up = powerGap(low, { ...low, id: "b", level: 60 });
    expect(up.by.level).toBe(up.to - up.from); expect(up.by.level).toBeGreaterThan(0); expect([up.by.tree, up.by.stats, up.by.role]).toEqual([0, 0, 0]);
    const all: HeroBuild = { ...low, id: "c", position: "Suporte", hero: "Kelvin", level: 40, tree: ["CON-root", "CON-hub0"], stats: { ...stats, SUP: 95, CON: 90 } }, gap = powerGap(low, all);
    expect(gap.from).toBe(heroPower(low)); expect(gap.to).toBe(heroPower(all)); expect(Object.values(gap.by).reduce((x, y) => x + y, 0)).toBe(gap.to - gap.from);
    const back = powerGap(all, low); expect(back.by.level).toBe(-gap.by.level);
  });
});

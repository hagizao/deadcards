import { beforeAll, describe, expect, it, vi } from "vitest";
import { skinOf } from "../src/lib/idle/cast";
import { editionOf, fightHalo, sceneTurn, wearOf } from "../src/lib/idle/edition";
import { kitOf } from "../src/lib/idle/editions/kit";
import { ART_HEROES, artOf } from "../src/lib/idle/heroes";
import { partsOf } from "../src/lib/idle/sprites";
import { cleanWardrobe } from "../src/lib/idle/wardrobe";
import type { Player } from "../src/lib/types";

const card = (more: Partial<Player>) => ({ id: "a", hero: "Wraith", c1: "#112233", c2: "#445566", position: "Carry", ...more }) as Player;
const skin = (p: Player) => skinOf(p, 0, {}, undefined);

// o desenho do herói pede um canvas; aqui só interessa que pedaços ele pinta
beforeAll(() => {
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {}, data: [] }), set: () => true });
  vi.stubGlobal("document", { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) });
  return () => vi.unstubAllGlobals();
});

describe("skin da carta especial", () => {
  it("todo herói tem a sua, e nenhuma é igual a outra", () => {
    const all = ART_HEROES.map((h) => editionOf(h));
    expect(ART_HEROES.filter((_, i) => !all[i])).toEqual([]);
    expect(new Set(all).size).toBe(ART_HEROES.length);
    expect(new Set(all.map((e) => String(e!.back))).size).toBe(ART_HEROES.length);
    expect(new Set(all.map((e) => e!.c.join())).size).toBe(ART_HEROES.length);
  });

  it.each(ART_HEROES)("%s: só pinta pedaço que o herói tem, com cor válida", (hero) => {
    const { wear, c } = editionOf(hero)!, parts = partsOf(hero);
    expect(Object.keys(wear).filter((p) => !(p in parts))).toEqual([]);
    expect(Object.keys(wear).length).toBeGreaterThan(0);
    expect(cleanWardrobe({ colors: wear })?.colors).toEqual(wear);
    for (const color of c) expect(color).toMatch(/^#[0-9a-f]{6}$/);
  });

  it.each(ART_HEROES)("%s: o cenário desenha em volta do herói em qualquer instante, até no auge do especial", (hero) => {
    const e = editionOf(hero)!, art = artOf(hero)!, rects: number[][] = [];
    const g = { fillStyle: "", globalAlpha: 1, globalCompositeOperation: "", fillRect: (...r: number[]) => rects.push(r) } as unknown as CanvasRenderingContext2D;
    for (const surge of [0, 1]) for (let t = 0; t < 9; t += 0.37) { const k = kitOf(g, () => {}, e.c, 0, 0, art.tall, art.wide, t, 1, surge); e.back(k); e.front?.(k); }
    expect(rects.length).toBeGreaterThan(100);
    expect(rects.every((r) => r.every(Number.isFinite))).toBe(true);
  });

  it.each(ART_HEROES)("%s: na luta tem a própria aura, sem o cenário", (hero) => {
    const e = editionOf(hero)!, art = artOf(hero)!, back = vi.spyOn(e, "back"), rects: number[][] = [];
    const g = { fillStyle: "", globalAlpha: 1, globalCompositeOperation: "", save() {}, restore() {}, fillRect: (...r: number[]) => rects.push(r) } as unknown as CanvasRenderingContext2D;
    for (const surge of [0, 1]) for (let t = 0; t < 6; t += 0.5) { const h = fightHalo(g, () => {}, e, 0, 0, art.tall, art.wide, t, 1, surge); h.back(); h.front(); }
    expect(rects.length).toBeGreaterThan(20); expect(rects.every((r) => r.every(Number.isFinite))).toBe(true); expect(back).not.toHaveBeenCalled();
    back.mockRestore();
  });

  it("só entra na carta especial, e aí a aura da borda não vem junto", () => {
    const plain = skin(card({})), star = skin(card({ special: true }));
    expect(plain.edition).toBeUndefined();
    expect(plain.aura).toBeUndefined();
    expect(plain.wear).toBeUndefined();
    expect(star.edition).toBe(true);
    expect(star.aura).toBeUndefined();
    expect(star.wear?.colors).toEqual(editionOf("Wraith")!.wear);
  });

  it("herói novo, ainda sem skin, fica com a aura da borda", () => {
    const s = skin(card({ hero: "Herói Novo", special: true }));
    expect(s.edition).toBeUndefined();
    expect(s.aura?.style).toBe("deco");
    expect(editionOf("constructor")).toBeUndefined();
  });

  it("a cor escolhida no Editor continua valendo por cima da skin", () => {
    const [part] = Object.keys(editionOf("Wraith")!.wear), colors = { [part]: "#010203" };
    expect(wearOf({ hero: "Wraith", special: true, skin: { colors, hat: "witch" } })).toEqual({ hat: "witch", colors: { ...editionOf("Wraith")!.wear, ...colors } });
    expect(wearOf({ hero: "Wraith", skin: { colors } })).toEqual({ colors });
  });
});

describe("cenários com várias cartas especiais", () => {
  const on = { edition: true }, off = {};
  it("uma só fica sempre com o cenário", () => {
    for (let t = 0; t < 20; t += 0.5) expect(sceneTurn([off, on, off], 1, t)).toBe(1);
  });
  it("duas ou três se revezam: nunca dois cenários ao mesmo tempo, e todas têm a vez", () => {
    for (const team of [[on, off, on], [on, on, on]]) {
      const seen = new Set<number>();
      for (let t = 0; t < 40; t += 0.1) {
        const lit = team.flatMap((s, i) => (s === on && sceneTurn(team, i, t) > 0 ? [i] : []));
        expect(lit.length).toBeLessThanOrEqual(1);
        lit.forEach((i) => seen.add(i));
      }
      expect(seen.size).toBe(team.filter((s) => s === on).length);
    }
  });
});

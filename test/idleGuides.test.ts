import { describe, expect, it } from "vitest";
import { BEASTS, beastFacts, cleanMet, meet, metOf } from "../src/lib/idle/beasts";
import { CATALOG } from "../src/lib/idle/catalog";
import { createSim, lineup, step } from "../src/lib/idle/engine";
import { FAMILY_KEYS, RARES } from "../src/lib/idle/foes";
import { cleanSave } from "../src/lib/idle/fair";
import { GUIDES_MAX, POINTS_MAX, cleanGuides, cleanPlan, codeOf, dropGuide, dropNode, followGuide, guideFor, nextNode, putGuide, reachNode, readCode, type Guide } from "../src/lib/idle/guides";
import { GUIDES } from "../src/lib/idle/guidesText";
import { BOSSES } from "../src/lib/idle/items";
import { NEWS } from "../src/lib/idle/newsText";
import { newSave, parseSave } from "../src/lib/idle/save";
import { heroSheet } from "../src/lib/idle/sheet";
import { SPECIAL_TEXT } from "../src/lib/idle/specialText";
import { TREE, treeNode, validTree } from "../src/lib/idle/tree";
import { DEADLOCK_HEROES } from "../src/lib/neededHeroes";

const plan = (more: object = {}) => ({ name: "Frente", hero: "Abrams", tree: ["CON-root", "CON-hub0"], set: "rats", relic: "goose", ...more });
const guide = (id: string, more: object = {}): Guide => ({ ...cleanPlan(plan(more))!, id });

describe("builds por código", () => {
  it("lê o código como a pessoa colar e recusa o que não é um", () => {
    expect(readCode(" k7qf 2m9x ")).toBe("K7QF-2M9X"); expect(readCode("K7QF2M9X")).toBe("K7QF-2M9X");
    for (const bad of ["", "K7QF", "K7QF-2M9XX", "O0I1-AAAA"]) expect(readCode(bad)).toBeNull();
    for (let i = 0; i < 50; i++) { const code = codeOf(crypto.getRandomValues(new Uint8Array(8))); expect(readCode(code)).toBe(code); }
  });

  it("só aceita plano que dá para montar, e joga fora o que não conhece", () => {
    expect(cleanPlan(plan({ extra: 1, note: "  oi\n\nvocê " }))).toEqual({ ...plan(), note: "oi você" });
    expect(cleanPlan(plan({ set: "nada", relic: 3, neck: "x", ring: null }))).toEqual({ name: "Frente", hero: "Abrams", tree: ["CON-root", "CON-hub0"] });
    for (const bad of [null, 1, {}, plan({ name: "  " }), plan({ hero: "Ninguém" }), plan({ tree: ["CON-hub0"] }), plan({ tree: ["CON-root", "CON-root"] }), plan({ tree: "x" })]) expect(cleanPlan(bad)).toBeNull();
    expect(cleanPlan(plan({ name: "a".repeat(99) }))!.name).toHaveLength(28);
  });

  it("cada herói segue uma build por vez, e apagar a build para de seguir", () => {
    let s = putGuide(putGuide(newSave(), guide("a")), guide("b"));
    s = followGuide(followGuide(s, "a", true), "b", true);
    expect(guideFor(s, "Abrams")?.id).toBe("b"); expect(guideFor(s, "Haze")).toBeUndefined();
    expect(guideFor(followGuide(s, "b", false), "Abrams")).toBeUndefined(); expect(guideFor(dropGuide(s, "b"), "Abrams")).toBeUndefined();
    // trocar o herói da build também solta
    expect(guideFor(putGuide(s, guide("b", { hero: "Haze" })), "Abrams")).toBeUndefined();
    for (let i = 0; i < 20; i++) s = putGuide(s, guide(`n${i}`));
    expect(s.guides).toHaveLength(GUIDES_MAX);
    const kept = cleanSave(s)!;
    expect(kept.guides).toEqual(s.guides); expect(kept.follow).toEqual({ Abrams: "b" }); expect(parseSave(JSON.stringify(s)).follow).toEqual({ Abrams: "b" });
  });

  it("build estragada some sem levar o resto do progresso", () => {
    expect(cleanGuides([guide("a"), { id: "x" }, null, { ...guide("a") }], { Abrams: "x", Haze: "a" })).toEqual({ guides: [guide("a")], follow: undefined });
    expect(parseSave(JSON.stringify({ ...newSave(), souls: 7, guides: "oi", follow: 3, met: [1, "nada"] }))).toMatchObject({ souls: 7 });
  });

  it("monta o caminho até qualquer habilidade e tira só o que dependia dela", () => {
    for (const n of TREE.filter((t) => t.kind !== "final")) { const tree = reachNode([], n.id)!; expect(tree.at(-1), n.id).toBe(n.id); expect(validTree(tree, POINTS_MAX), n.id).toBe(true); }
    // o poder final só entra com o braço aberto, e o rival fica de fora
    expect(reachNode([], "MIR-final0")).toBeNull();
    let full: string[] = [];
    for (const n of TREE.filter((t) => t.arm === "MIR" && !["final", "bridge"].includes(t.kind))) full = reachNode(full, n.id) ?? full;
    full = reachNode(full, "MIR-final0")!;
    expect(validTree(full, POINTS_MAX)).toBe(true); expect(reachNode(full, "MIR-final1")).toBeNull();
    const less = dropNode(full, "MIR-hub1");
    expect(less).not.toContain("MIR-hub1"); expect(less).not.toContain("MIR-final0"); expect(less).toContain("MIR-root"); expect(validTree(less, POINTS_MAX)).toBe(true);
  });

  it("a próxima habilidade segue a ordem da build, mesmo de quem saiu dela", () => {
    const g = cleanPlan(plan({ tree: reachNode([], "CON-hub1") }))!;
    expect(nextNode(g, [])).toBe("CON-root"); expect(nextNode(g, ["CON-root"])).toBe("CON-hub0"); expect(nextNode(g, g.tree)).toBeNull();
    expect(nextNode(g, ["MIR-root"])).toBe("CON-root"); expect(treeNode(nextNode(g, ["CON-root", "MIR-root"])!)).toBeDefined();
  });
});

describe("Jornal e Bestiário", () => {
  it("todo inimigo do jogo está no Bestiário, com números e história nas três línguas", () => {
    expect(new Set(BEASTS.map((b) => b.kind))).toEqual(new Set([...FAMILY_KEYS, ...Object.keys(RARES), ...BOSSES]));
    for (const b of BEASTS) {
      const f = beastFacts(b, 150); expect(f.hit, b.id).toBeGreaterThan(0); expect(f.every, b.id).toBeGreaterThan(0);
      if (b.group === "family") { expect(f.hp, b.id).toBeGreaterThan(0); expect(f.homes.length, b.id).toBeGreaterThan(0); }
      for (const lang of ["pt", "en", "es"] as const) expect(NEWS[lang].lore[b.kind as "ghoul"], `${lang} ${b.kind}`).toBeTruthy();
    }
    expect(new Set(CATALOG.map((e) => e.id)).size).toBe(CATALOG.length);
  });

  it("anota quem apareceu na luta uma vez só, e quem já venceu um local conhece os de lá", () => {
    const sim = createSim(4, []); sim.units = [];
    expect(meet(newSave(), sim.units)).toEqual(newSave());
    const team = [{ id: "a", name: "A", position: "Carry", stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, gear: {} }], fight = createSim(4, team);
    while (fight.phase !== "fight") step(fight);
    const s = meet(newSave(), fight.units);
    expect(s.met!.length).toBeGreaterThan(0); expect(meet(s, fight.units)).toBe(s); expect(cleanSave(s)!.met).toEqual(s.met);
    expect(cleanMet(["ghoul:2", "ghoul:2", "ghoul:9", 4])).toEqual(["ghoul:2"]); expect(cleanMet("x")).toBeUndefined();
    expect(metOf(newSave()).size).toBe(0);
    const old = metOf({ ...newSave(), far: 500 });
    expect(old.size).toBeGreaterThan(5);
  });

  it("a ficha explica a ult dos 44 heróis nas três línguas, sem número quebrado", () => {
    for (const hero of DEADLOCK_HEROES) {
      const sim = createSim(1, [{ id: "a", name: "A", hero, position: "Flex", stats: { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, gear: {} }]), team = lineup(sim), { special } = heroSheet(team[0], team);
      for (const lang of ["pt", "en", "es"] as const) { const text = SPECIAL_TEXT[lang].tell(special, { num: String, sec: (n) => `${n}s`, pct: String }); expect(text.length, `${lang} ${hero}`).toBeGreaterThan(20); expect(text, hero).not.toMatch(/NaN|undefined|null/); }
    }
    expect(Object.keys(GUIDES.en)).toEqual(Object.keys(GUIDES.pt)); expect(Object.keys(GUIDES.es)).toEqual(Object.keys(GUIDES.pt));
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSim, step, type Sim } from "../src/lib/idle/engine";
import { Game } from "../src/lib/idle/game";
import { LIVE_MAX, cleanLive, type Live, type LiveLook } from "../src/lib/idle/live";
import { Caster, Viewer } from "../src/lib/idle/liveRun";
import { HOLD, PARK, scoreOf } from "../src/lib/idle/places";
import { newSave } from "../src/lib/idle/save";

const heroes = [["Frontline", "Abrams"], ["Carry", "Haze"], ["Suporte", "Kelvin"]].map(([position, hero], i) => ({ id: "abc"[i], name: "abc"[i], position, hero, stats: { MIR: 95, MAC: 95, SUP: 95, MOV: 95, POL: 95, CON: 95 } }));
const look: LiveLook = { lang: "pt", skins: [], names: ["a", "b", "c"], levels: [1, 1, 1], shares: [0, 0, 0], best: "1-1", souls: 0 };
/** O caminho pela conta: vira texto, é conferida e volta. */
const sent = (live: Live | null) => { const text = JSON.stringify(live); expect(text.length).toBeLessThan(LIVE_MAX); const got = cleanLive(JSON.parse(text)); expect(got).not.toBeNull(); return got!; };
const pose = (s: Sim) => s.units.map((u) => [u.id, u.kind, u.hp, u.x, u.dead]);
const open = (far = 0) => { const game = new Game({ ...newSave(), far }); game.setHeroes(heroes.map((h) => ({ ...h, gear: {} }))); return game; };
const play = (game: Game, seconds: number) => { for (let i = 0; i < seconds * 10; i++) game.advance(0.1001); };

beforeEach(() => { const disk = new Map<string, string>(); vi.stubGlobal("localStorage", { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) }); });
afterEach(() => { vi.unstubAllGlobals(); });

describe("Cards Game: widget do OBS", () => {
  it("a mesma foto dá a mesma luta, golpe por golpe", () => {
    const mine = createSim(9, heroes.map((h) => ({ ...h, gear: {} })), { place: 1 });
    for (let i = 0; i < 700; i++) step(mine);
    mine.events.length = 0;
    const view = new Viewer();
    view.take(sent({ ...look, run: "r", phase: "run", wait: 0, sim: mine }), 0);
    for (let i = 0; i < 1500; i++) { step(mine); mine.events.length = 0; }
    view.advance(150.0001);
    expect(view.sim!.tick).toBe(mine.tick); expect(pose(view.sim!)).toEqual(pose(mine));
  });

  it("no Esconderijo manda o time descansando; na run manda no começo, a cada minuto e no fim", () => {
    const game = open(), cast = new Caster(game);
    expect(cast.poll(0, look)?.phase).toBe("rest");
    game.start();
    const first = cast.poll(1000, look)!;
    expect(first.phase).toBe("run"); expect(cast.poll(2000, look)).toBeNull();
    expect(cast.poll(61_500, look)?.run).toBe(first.run);
    game.getSim().phase = "dead";
    expect(cast.poll(62_000, look)).toMatchObject({ phase: "lost", run: first.run }); expect(cast.poll(200_000, look)).toBeNull();
    // em casa, o widget mostra o time descansando e só recebe outra foto se algo dele mudar
    game.goHome(); expect(game.getView().home).toBe(true); expect(cast.poll(201_000, look)?.phase).toBe("rest"); expect(cast.poll(300_000, look)).toBeNull(); expect(cast.poll(300_500, { ...look, best: "1-9" })?.best).toBe("1-9");
    game.start();
    expect(cast.poll(202_000, look)!.run).not.toBe(first.run);
  });

  it("o widget para na derrota sem esperar a foto do fim, e só volta com outra run", () => {
    const game = open(scoreOf(PARK, 1)), cast = new Caster(game), view = new Viewer();
    game.start();
    expect(view.take(sent(cast.poll(0, look)), 0)).toBe(true);
    for (let i = 0; i < 6000 && view.phase === "run"; i++) view.advance(1);
    expect(view.phase).toBe("lost");
    const { tick } = view.sim!; expect(view.advance(30)).toEqual([]); expect(view.sim!.tick).toBe(tick);
    game.getSim().phase = "dead"; game.start();
    expect(view.take(sent(cast.poll(1000, look)), 1)).toBe(true); expect(view.phase).toBe("run");
  });

  it("uma foto nova da mesma run entra sem pular, e quem ficou para trás alcança", () => {
    const game = open(), cast = new Caster(game), view = new Viewer();
    game.start();
    view.take(sent(cast.poll(0, look)), 0);
    play(game, 60);
    view.advance(63.0001);
    const { tick } = view.sim!;
    expect(view.take(sent(cast.poll(61_000, look)), 1)).toBe(false);
    expect(view.sim!.tick).toBe(tick);
    const late = new Viewer(); late.take(view.live!, 0); const from = late.sim!.tick; late.take(sent({ ...view.live!, sim: { ...late.sim! } }), 30);
    expect(late.sim!.tick - from).toBe(300);
  });

  it("vencer o local segura a run; ir para casa dali mostra o descanso, e fechar a página, a pausa", () => {
    const game = open(), cast = new Caster(game), view = new Viewer(), sim = () => game.getSim();
    game.start();
    sim().wave = 199; sim().bossAt = 200;
    view.take(sent(cast.poll(0, look)), 0);
    for (let i = 0; i < 4000 && !game.getView().victory; i++) { for (const u of sim().units) if (u.side === "hero") u.hp = u.maxHp; else u.hp = Math.min(u.hp, 1); game.advance(0.1001); }
    const shot = cast.poll(9000, look)!;
    expect(shot.wait).toBeGreaterThan(HOLD - 2);
    view.take(sent(shot), 0);
    const { tick } = view.sim!; view.advance(5); expect(view.sim!.tick).toBe(tick); expect(view.phase).toBe("run");
    expect(cast.leave(look)?.phase).toBe("off");
    game.retire();
    view.take(sent(cast.poll(12_000, look)), 0); expect(view.phase).toBe("rest"); expect(cast.poll(90_000, look)).toBeNull(); expect(cast.leave(look)).toBeNull();
  });
});

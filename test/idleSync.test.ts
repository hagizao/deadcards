import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { IdleGet, IdlePut } from "../src/lib/idle/fair";
import { Game } from "../src/lib/idle/game";
import { newSave, trainedOf, type Save } from "../src/lib/idle/save";
import { Sync } from "../src/lib/idle/sync";

/** Conta de mentira: guarda por cima só de quem parte da última gravação. */
let cloud: { user: string | null; save: Save | null; rev: string | null }, puts: IdlePut[], disk: Map<string, string>, down: boolean;
const played = (xp: number): Save => ({ ...newSave(), best: 20, cards: { a: { xp, tree: [] } } });
const xpOf = (g: Game) => trainedOf(g.save, "a").xp;
const settle = () => vi.advanceTimersByTimeAsync(50);
const open = async (save: Save) => { const game = new Game(save), sync = new Sync(game); sync.start(); await settle(); return { game, sync }; };

beforeEach(() => {
  vi.useFakeTimers();
  cloud = { user: "u1", save: null, rev: null }; puts = []; disk = new Map(); down = false;
  vi.stubGlobal("localStorage", { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  vi.stubGlobal("BroadcastChannel", undefined);
  vi.stubGlobal("fetch", async (_: string, init?: RequestInit) => {
    if (down) throw new Error("sem rede");
    if (init?.method !== "PUT") return Response.json({ ...cloud } satisfies IdleGet);
    if (!cloud.user) return Response.json({}, { status: 401 });
    const put = JSON.parse(init.body as string) as IdlePut;
    if (put.base !== cloud.rev) return Response.json({}, { status: 409 });
    puts.push(put);
    cloud = { ...cloud, save: put.save, rev: put.rev };
    return Response.json({ ok: true });
  });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Cards Game: jogo e conta", () => {
  it("a última aba aberta joga, e a anterior para sem gravar por cima", async () => {
    const rooms = new Set<{ onmessage?: () => void }>();
    vi.stubGlobal("BroadcastChannel", class { onmessage?: () => void; constructor() { rooms.add(this); } postMessage() { for (const r of rooms) if (r !== this) r.onmessage?.(); } close() { rooms.delete(this); } });
    cloud.user = null;
    const a = await open(played(50)), b = await open(played(60));
    expect(a.sync.getState()).toBe("elsewhere"); expect(a.game.paused).toBe(true); expect(b.game.paused).toBe(false);
    a.game.edit((s) => ({ ...s, souls: 999 }));
    expect(a.game.save.souls).toBe(0);
    a.sync.stop(); b.sync.stop();
  });
  it("ligado, parado e ligado de novo antes de a conta responder, só a última partida grava", async () => {
    cloud = { user: "u1", save: played(900), rev: "r1" };
    const game = new Game(newSave()), sync = new Sync(game);
    sync.start(); sync.stop(); sync.start(); await settle();
    expect(sync.getState()).toBe("saved"); expect(xpOf(game)).toBe(900); expect(puts).toHaveLength(1);
    sync.stop();
  });
  it("visitante joga só no navegador", async () => {
    cloud.user = null;
    const { game, sync } = await open(played(50));
    expect(sync.getState()).toBe("guest"); expect(game.paused).toBe(false); expect(puts).toHaveLength(0);
    sync.stop();
  });
  it("subir no ranking da semana chega à conta em 20 s, e o aviso só vem depois de gravado", async () => {
    const { game, sync } = await open(played(50)), climb = (best: number, id = 1) => { game.save = { ...game.save, week: { id, best } }; game.onStore?.(game.save, false); };
    expect(sync.getRanked()).toBe(0);
    climb(30); await vi.advanceTimersByTimeAsync(19_000);
    expect(cloud.save!.week).toBeUndefined(); expect(sync.getRanked()).toBe(0);
    await vi.advanceTimersByTimeAsync(1100);
    expect(cloud.save!.week?.best).toBe(30); expect(sync.getRanked()).toBeGreaterThan(0);
    // sem subir, continua a cada minuto
    const n = puts.length; climb(30); await vi.advanceTimersByTimeAsync(59_000); expect(puts).toHaveLength(n);
    await vi.advanceTimersByTimeAsync(1100); expect(puts).toHaveLength(n + 1);
    // semana nova: a pontuação recomeça baixa e também sobe em 20 s
    climb(2, 2); await vi.advanceTimersByTimeAsync(20_100); expect(cloud.save!.week).toEqual({ id: 2, best: 2 });
    sync.stop();
  });
  it("no primeiro login, o progresso do navegador sobe", async () => {
    const { game, sync } = await open(played(50));
    expect(sync.getState()).toBe("saved"); expect(game.paused).toBe(false); expect(trainedOf(cloud.save!, "a").xp).toBe(50);
    sync.stop();
  });
  it("aparelho novo recebe o progresso da conta", async () => {
    cloud = { user: "u1", save: played(900), rev: "r1" };
    const { game, sync } = await open(newSave());
    expect(xpOf(game)).toBe(900); expect(sync.getState()).toBe("saved");
    sync.stop();
  });
  it("com progresso dos dois lados, espera a pessoa escolher", async () => {
    cloud = { user: "u1", save: played(900), rev: "r1" };
    const { game, sync } = await open(played(50));
    expect(sync.getState()).toMatchObject({ local: { cards: { a: { xp: 50 } } }, cloud: { cards: { a: { xp: 900 } } } });
    expect(game.paused).toBe(true); expect(puts).toHaveLength(0);
    sync.choose("local"); await settle();
    expect(puts[0]).toMatchObject({ fresh: true, base: "r1" }); expect(trainedOf(cloud.save!, "a").xp).toBe(50);
    sync.stop();
  });
  it("abrir em outro lugar para o primeiro, e dá para voltar", async () => {
    const one = await open(played(50));
    disk = new Map();
    const two = await open(newSave());
    expect(xpOf(two.game)).toBe(50);
    one.game.edit((s) => s); one.game.onStore?.(one.game.save, true);
    await vi.advanceTimersByTimeAsync(3000);
    expect(one.sync.getState()).toBe("elsewhere"); expect(one.game.paused).toBe(true);
    one.sync.playHere(); await settle();
    expect(one.sync.getState()).toBe("saved"); expect(one.game.paused).toBe(false);
    one.sync.stop(); two.sync.stop();
  });
  it("recarregar com a última gravação ainda no caminho segue daqui", async () => {
    const first = await open(played(50));
    first.game.onStore?.(first.game.save, true);
    first.sync.stop();
    const { game, sync } = await open(played(60));
    expect(sync.getState()).toBe("saved"); expect(xpOf(game)).toBe(60);
    sync.stop();
  });
  it("save de outra conta não vai para esta", async () => {
    const first = await open(played(500)); first.sync.stop(); await settle();
    cloud = { user: "u2", save: null, rev: null };
    const { game, sync } = await open(played(500));
    expect(xpOf(game)).toBe(0); expect(trainedOf(cloud.save!, "a").xp).toBe(0);
    sync.stop();
  });
  it("recusa seguida avisa que não está guardando, e o aviso some quando a conta aceita", async () => {
    let refuse = true;
    const real = globalThis.fetch;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => (refuse && init?.method === "PUT" ? Response.json({}, { status: 422 }) : real(url, init)));
    const { sync } = await open(played(50));
    expect(sync.getState()).toBe("saving");
    await vi.advanceTimersByTimeAsync(3 * 46_000);
    expect(sync.getState()).toBe("failed");
    refuse = false;
    await vi.advanceTimersByTimeAsync(46_000);
    expect(sync.getState()).toBe("saved");
    sync.stop();
  });
  it("sem rede o jogo segue e sobe quando ela volta", async () => {
    down = true;
    const { game, sync } = await open(played(50));
    expect(sync.getState()).toBe("failed"); expect(game.paused).toBe(false);
    down = false; await vi.advanceTimersByTimeAsync(50_000);
    expect(sync.getState()).toBe("saved"); expect(trainedOf(cloud.save!, "a").xp).toBe(50);
    sync.stop();
  });
});

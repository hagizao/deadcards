import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { createSim } from "../../src/lib/idle/engine";
import { LIVE_MAX, WIDGET_PATH, type Live, type WidgetGet } from "../../src/lib/idle/live";

const call = (path: string, cookie?: string, method = "GET", body?: unknown) =>
  SELF.fetch(`http://test${WIDGET_PATH}${path}`, { method, headers: { ...(cookie ? { cookie } : {}), origin: "http://test", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
const read = async (key: string, rev = 0) => (await (await call(`/${key}?rev=${rev}`)).json()) as WidgetGet;
const make = async (cookie: string) => ((await (await call("", cookie, "POST")).json()) as { key: string }).key;
const live: Live = { run: "run-1", phase: "run", lang: "pt", wait: 0, best: "1-3", souls: 5, skins: [], names: ["Ana"], levels: [3, null], shares: [0.5], sim: createSim(1, []) };

describe("Cards Game: widget do OBS", () => {
  it("só quem tem login cria o link, e sem link nada é guardado", async () => {
    expect((await call("", undefined, "POST")).status).toBe(401); expect((await call("", undefined, "PUT", live)).status).toBe(401);
    expect(await (await call("")).json()).toEqual({ key: null });
    const { cookie } = await login("streamer");
    expect(await (await call("", cookie)).json()).toEqual({ key: null });
    expect((await call("", cookie, "PUT", live)).status).toBe(404);
  });

  it("quem tem o link vê a run sem login, só lê, e não baixa duas vezes a mesma foto", async () => {
    const { cookie } = await login("aovivo"), key = await make(cookie);
    expect(key).toMatch(/^[0-9a-f]{32}$/); expect(await (await call("", cookie)).json()).toEqual({ key });
    expect((await read(key)).live).toBeNull();
    expect((await call("", cookie, "PUT", { ...live, extra: "x" })).status).toBe(200);
    const got = await read(key);
    expect(got.live).toMatchObject({ run: "run-1", names: ["Ana"], best: "1-3" }); expect(got.live).not.toHaveProperty("extra"); expect(got.age).toBeLessThan(10);
    expect(await read(key, got.rev)).not.toHaveProperty("live");
    expect((await call("", cookie, "PUT", { ...live, phase: "lost" })).status).toBe(200);
    const next = await read(key, got.rev);
    expect(next.rev).toBeGreaterThan(got.rev); expect(next.live?.phase).toBe("lost");
    for (const method of ["POST", "PUT", "DELETE"]) expect((await call(`/${key}`, cookie, method, live)).status).toBe(405);
  });

  it("trocar o link desliga o antigo", async () => {
    const { cookie } = await login("trocou"), old = await make(cookie), key = await make(cookie);
    expect(key).not.toBe(old); expect((await call(`/${old}`)).status).toBe(404); expect((await call(`/${key}`)).status).toBe(200);
    for (const bad of ["x", "0".repeat(32), "%27%20OR%201=1"]) expect((await call(`/${bad}`)).status).toBe(404);
  });

  it("recusa o que não é uma run", async () => {
    const { cookie } = await login("torto"); await make(cookie);
    for (const bad of [null, "x", {}, { ...live, phase: "outro" }, { ...live, lang: "xx" }, { ...live, names: ["a", "b", "c", "d"] }, { ...live, names: ["a".repeat(61)] }, { ...live, wait: 999 }, { ...live, sim: { ...live.sim, place: 99 } }, { ...live, sim: { ...live.sim, units: ["x"] } }]) expect((await call("", cookie, "PUT", bad)).status).toBe(400);
    expect((await call("", cookie, "PUT", { ...live, run: "a".repeat(LIVE_MAX) })).status).toBe(413);
  });
});

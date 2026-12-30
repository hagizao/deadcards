import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";
import { GUIDES_PATH } from "../../src/lib/idle/guides";

const call = (path = "", cookie?: string, method = "GET", body?: unknown) =>
  SELF.fetch(`http://test${GUIDES_PATH}${path}`, { method, headers: { ...(cookie ? { cookie } : {}), origin: "http://test", "content-type": "application/json" }, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) });
const plan = { name: "Frente", hero: "Abrams", tree: ["CON-root", "CON-hub0"], set: "rats" };
const codeFrom = async (r: Response) => ((await r.json()) as { code: string }).code;

describe("Cards Game: builds por código", () => {
  it("cria o código com login, repete o mesmo para a mesma build e qualquer um lê", async () => {
    expect((await call("", undefined, "POST", plan)).status).toBe(401);
    const { cookie } = await login("montador"), code = await codeFrom(await call("", cookie, "POST", { ...plan, extra: "x" }));
    expect(code).toMatch(/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
    expect(await codeFrom(await call("", cookie, "POST", plan))).toBe(code);
    expect(await codeFrom(await call("", cookie, "POST", { ...plan, name: "Outra" }))).not.toBe(code);
    const got = (await (await call(`/${code.toLowerCase().replace("-", "")}`)).json()) as Record<string, unknown>;
    expect(got).toMatchObject({ code, plan }); expect(got.by).toBeTruthy(); expect(Object.keys(got).sort()).toEqual(["by", "code", "plan"]);
    // a mesma build de outra pessoa tem o código dela
    const other = await login("copiador");
    expect(await codeFrom(await call("", other.cookie, "POST", plan))).not.toBe(code);
  });

  it("recusa build inválida, grande demais, código que não existe e outros métodos", async () => {
    const { cookie } = await login("bagunceiro");
    for (const bad of [{ ...plan, tree: ["CON-hub0"] }, { ...plan, hero: "Ninguém" }, "{", null]) expect((await call("", cookie, "POST", bad === null ? "null" : bad)).status).toBe(400);
    expect((await call("", cookie, "POST", { ...plan, note: "a".repeat(7000) })).status).toBe(413);
    expect((await call("/ZZZZ-ZZZZ")).status).toBe(404); expect((await call("/'; DROP")).status).toBe(404); expect((await call()).status).toBe(404);
    expect((await call("", cookie, "DELETE")).status).toBe(405);
  });

  it("cada conta tem um limite de códigos", async () => {
    const { cookie } = await login("spammer");
    const answers = await Promise.all(Array.from({ length: 62 }, (_, i) => call("", cookie, "POST", { ...plan, name: `Build ${i}` }).then((r) => r.status)));
    expect(answers.filter((s) => s === 200)).toHaveLength(60); expect(answers.filter((s) => s === 429)).toHaveLength(2);
  });
});

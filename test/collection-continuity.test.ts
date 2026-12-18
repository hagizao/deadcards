import { describe, expect, it } from "vitest";
import { albumSessionKey, defaultAlbumSession, parseAlbumSession } from "../src/lib/albumSession";
import { tradeTimeLeft } from "../src/lib/tradeDeadline";

describe("Continuidade da coleção", () => {
  it("restaura o álbum, suas páginas e rolagem sem misturar contas", () => {
    const prefs = { kind: "hero", query: "Abrams", selected: "Abrams", missing: true, limit: 72, scrollY: 1840 };
    expect(parseAlbumSession(JSON.stringify({ version: 1, prefs }))).toEqual(prefs);
    expect(albumSessionKey("a")).not.toBe(albumSessionKey("b"));
    expect(albumSessionKey("a")).not.toBe(albumSessionKey());
  });
  it("ignora preferências corrompidas e posições ou limites inválidos", () => {
    for (const raw of [null, "oops", "null", '{"version":2}', JSON.stringify({ version: 1, prefs: { ...defaultAlbumSession(), limit: -1 } }), JSON.stringify({ version: 1, prefs: { ...defaultAlbumSession(), scrollY: "900" } }), JSON.stringify({ version: 1, prefs: { ...defaultAlbumSession(), kind: "invalid" } })]) {
      expect(parseAlbumSession(raw)).toEqual(defaultAlbumSession());
    }
  });
});
describe("Prazo das trocas", () => {
  it("não vence antecipadamente e mantém precisão para os últimos minutos", () => {
    expect(tradeTimeLeft(101, 100)).toEqual({ value: 1, unit: "minute" });
    expect(tradeTimeLeft(3701, 100)).toEqual({ value: 2, unit: "hour" });
    expect(tradeTimeLeft(86501, 100)).toEqual({ value: 2, unit: "day" });
    expect(tradeTimeLeft(100, 100)).toEqual({ value: 0, unit: "second" });
    expect(tradeTimeLeft(99, 100)).toEqual({ value: 0, unit: "second" });
  });
});

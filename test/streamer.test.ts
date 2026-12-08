import { describe, expect, it } from "vitest";
import { steamAccountId } from "../src/lib/steam";
import { defaultStreamConfig, linkParticipant, makeStreamSnapshot, normalizeMatches, validateStreamConfig, type Participant } from "../src/lib/streamer";
import type { Player } from "../src/lib/types";

const main: Player = { id: "main", accountId: "42", name: "Player", teamId: "pro-team", position: "Carry", hero: "Abrams", c1: "#000000", c2: "#000000", stats: { MIR: 90, MAC: 85, SUP: 80, MOV: 87, POL: 83, CON: 86 }, history: [] };
const slot: Participant = { id: "p0", team: 1, accountId: "42", name: "", heroId: 2, hero: "Haze", cardId: null, binding: "pending", candidates: [], mismatch: false };

describe("Streamer identities and configuration", () => {
  it("normalizes Steam identities without precision loss or nickname guessing", () => {
    for (const id of [42, "42", "[U:1:42]", "STEAM_0:0:21", "76561197960265770", "https://steamcommunity.com/profiles/76561197960265770/"]) expect(steamAccountId(id)).toBe("42");
    for (const id of ["Player", "https://steamcommunity.com/id/player", "https://steamcommunity.com/profiles/42", Number("76561197960265770"), 0, -1, "4294967296", null, "1e3", "[U:2:42]"]) expect(steamAccountId(id)).toBeNull();
    expect(steamAccountId("76561202255233023")).toBe("4294967295");
  });
  it("prefers the current hero, exposes alternatives and falls back only with a warning", () => {
    const alt = { ...main, id: "alt", variantOf: "main", hero: "Haze", altHero: true };
    expect(linkParticipant(slot, [main, alt])).toMatchObject({ cardId: "alt", team: 1, binding: "automatic", mismatch: false });
    expect(linkParticipant(slot, [main])).toMatchObject({ cardId: "main", candidates: ["main"], mismatch: true });
    expect(linkParticipant(slot, [main, alt, { ...alt, id: "special", special: true }])).toMatchObject({ cardId: null, binding: "pending", candidates: ["alt", "special"] });
    expect(linkParticipant(slot, [main, { ...alt, inactive: true }]).cardId).toBe("main");
    expect(linkParticipant({ ...slot, accountId: "84", name: main.name }, [main]).cardId).toBeNull();
    expect(linkParticipant(slot, [main, { ...main, id: "duplicate" }]).binding).toBe("pending");
  });
  it("uses match sides, does not pad incomplete rosters or assign spectators", () => {
    const result = normalizeMatches([{ match_id: 100, players: [
      { account_id: 42, hero_id: 2, team_parsed: "Team1", team: 0 },
      { account_id: 99, hero_id: 1, team: 0 },
      { account_id: 100, team_parsed: "Spectator" },
      { account_id: 101 },
    ] }], [{ id: 1, name: "Abrams" }, { id: 2, name: "Haze" }], [main]);
    expect(result[0].participants).toHaveLength(2);
    expect(result[0]).toMatchObject({ matchId: "100", unassigned: 2 });
    expect(result[0].participants[0]).toMatchObject({ team: 1, accountId: "42", hero: "Haze", mismatch: true });
    expect(result[0].participants[1]).toMatchObject({ team: 0, binding: "pending", cardId: null });
    expect(normalizeMatches([], [], [main])).toEqual([]);
  });
  it("accepts manual neutrals and rejects invalid modes, slots, dimensions and focus", () => {
    const config = { ...defaultStreamConfig(), mode: "match", participants: [{ ...slot, accountId: null, name: "Guest" }] };
    expect(validateStreamConfig(config)).not.toBeNull();
    for (const patch of [{ mode: "hack" }, { scale: 201 }, { scale: NaN }, { x: -1 }, { y: 101 }, { gap: 100 }, { animations: 1 },
      { presentation: "focus", focusId: "absent" }, { presentation: "team", team: 0 }, { participants: [slot, slot] },
      { participants: Array.from({ length: 7 }, (_, i) => ({ ...slot, id: `slot-${i}`, accountId: String(i + 1) })) },
      { participants: [{ ...slot, hero: "x".repeat(81) }] }, { cards: ["<script>", null] }, { lang: "xx" }]) expect(validateStreamConfig({ ...config, ...patch })).toBeNull();
  });
  it("public snapshots include only selected assets and strip the Steam binding", () => {
    const c = { ...defaultStreamConfig(), cards: ["main", null] as [string, null] };
    const snap = makeStreamSnapshot(c, { players: [main, { ...main, id: "other" }], teams: [], heroes: {}, settings: { homeFeatured: ["other"] } });
    expect(snap.players).toHaveLength(1);
    expect(snap.players[0].stats).toEqual(main.stats);
    expect(snap.players[0].accountId).toBeUndefined();
    expect(snap.settings.homeFeatured).toBeUndefined();
    expect(main.accountId).toBe("42");
  });
});

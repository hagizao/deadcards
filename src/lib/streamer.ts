import { isMainCard, isRetired } from "./cardKinds";
import { steamAccountId } from "./steam";
import type { HeroArt, Player, Settings, Team } from "./types";

export type StreamSide = 0 | 1;
export type Participant = {
  id: string; team: StreamSide; name: string; hero: string; heroId: number | null;
  accountId: string | null; cardId: string | null;
  binding: "automatic" | "manual" | "pending";
  candidates: string[]; mismatch: boolean;
};
export type StreamConfig = {
  mode: "single" | "compare" | "match";
  cards: [string | null, string | null];
  matchId: string | null; participants: Participant[];
  presentation: "both" | "team" | "focus"; team: StreamSide; focusId: string | null;
  orientation: "horizontal" | "vertical"; swap: boolean; compact: boolean;
  scale: number; x: number; y: number; align: "start" | "center" | "end"; gap: number;
  animations: boolean; lang: "pt" | "en" | "es";
};
export type StreamSnapshot = {
  config: StreamConfig; players: Player[]; teams: Team[]; heroes: Record<string, HeroArt>; settings: Settings;
};
export type StreamPublic = { revision: number; visible: boolean; snapshot: StreamSnapshot | null };
export type StreamOwner = StreamPublic & { token: string; config: StreamConfig | null };
export type LiveMatch = { matchId: string; participants: Participant[]; unassigned: number };
export type MatchList = { matches: LiveMatch[]; stale: boolean; retryAfter: number; fetchedAt: number | null; heroesAvailable: boolean };

export const defaultStreamConfig = (): StreamConfig => ({
  mode: "single", cards: [null, null], matchId: null, participants: [],
  presentation: "both", team: 0, focusId: null, orientation: "horizontal", swap: false, compact: true,
  scale: 100, x: 50, y: 90, align: "center", gap: 24, animations: true, lang: "pt",
});

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const finite = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max && ![...v].some((c) => c.charCodeAt(0) < 32);
const id = (v: unknown) => typeof v === "string" && /^[\w-]{1,64}$/.test(v);

/** Strict boundary shared by the worker and preview; card existence is checked in D1 at publication. */
export function validateStreamConfig(v: unknown): StreamConfig | null {
  if (!record(v) || !["single", "compare", "match"].includes(String(v.mode)) ||
    !["both", "team", "focus"].includes(String(v.presentation)) || !["horizontal", "vertical"].includes(String(v.orientation)) ||
    !["start", "center", "end"].includes(String(v.align)) || !["pt", "en", "es"].includes(String(v.lang)) ||
    (v.team !== 0 && v.team !== 1) || !finite(v.scale, 25, 200) || !finite(v.x, 0, 100) || !finite(v.y, 0, 100) || !finite(v.gap, 0, 96) ||
    typeof v.swap !== "boolean" || typeof v.compact !== "boolean" || typeof v.animations !== "boolean" ||
    !Array.isArray(v.cards) || v.cards.length !== 2 || !v.cards.every((c) => c === null || id(c)) ||
    (v.matchId !== null && !(typeof v.matchId === "string" && /^\d{1,20}$/.test(v.matchId))) ||
    (v.focusId !== null && !id(v.focusId)) || !Array.isArray(v.participants) || v.participants.length > 12) return null;
  const participants: Participant[] = [];
  for (const p of v.participants) {
    if (!record(p) || !id(p.id) || (p.team !== 0 && p.team !== 1) || !text(p.name, 80) || !text(p.hero, 80) ||
      (p.heroId !== null && !(finite(p.heroId, 0, 4294967295) && Number.isInteger(p.heroId))) ||
      (p.accountId !== null && (typeof p.accountId !== "string" || steamAccountId(p.accountId) !== p.accountId)) ||
      (p.cardId !== null && !id(p.cardId)) || !["automatic", "manual", "pending"].includes(String(p.binding)) ||
      typeof p.mismatch !== "boolean" || !Array.isArray(p.candidates) || p.candidates.length > 100 || !p.candidates.every(id)) return null;
    // Pick only supported fields. Client-supplied stats/art/OVR can never reach a snapshot.
    participants.push({ id: p.id as string, team: p.team, name: p.name as string, hero: p.hero as string,
      heroId: p.heroId as number | null, accountId: p.accountId as string | null, cardId: p.cardId as string | null,
      binding: p.binding as Participant["binding"], mismatch: p.mismatch, candidates: p.candidates as string[] });
  }
  if (new Set(participants.map((p) => p.id)).size !== participants.length ||
    [0, 1].some((side) => participants.filter((p) => p.team === side).length > 6)) return null;
  const accounts = participants.flatMap((p) => p.accountId ? [p.accountId] : []);
  if (new Set(accounts).size !== accounts.length) return null;
  if (v.mode === "single" && !v.cards[0]) return null;
  if (v.mode === "compare" && (!v.cards[0] || !v.cards[1])) return null;
  if (v.mode === "match" && (!participants.length ||
    (v.presentation === "team" && !participants.some((p) => p.team === v.team)) ||
    (v.presentation === "focus" && !participants.some((p) => p.id === v.focusId)))) return null;
  return { mode: v.mode as StreamConfig["mode"], cards: v.cards as StreamConfig["cards"], matchId: v.matchId as string | null,
    participants, presentation: v.presentation as StreamConfig["presentation"], team: v.team, focusId: v.focusId as string | null,
    orientation: v.orientation as StreamConfig["orientation"], swap: v.swap, compact: v.compact,
    scale: v.scale as number, x: v.x as number, y: v.y as number, align: v.align as StreamConfig["align"], gap: v.gap as number,
    animations: v.animations, lang: v.lang as StreamConfig["lang"] };
}

/** Only trusted, admin-maintained Steam links participate. Duplicated identities remain pending. */
export function linkParticipant(p: Participant, players: Player[]): Participant {
  const mains = players.filter((c) => isMainCard(c) && p.accountId !== null && steamAccountId(c.accountId) === p.accountId);
  if (mains.length !== 1) return { ...p, cardId: null, candidates: [], binding: "pending", mismatch: false };
  const main = mains[0];
  const family = players.filter((c) => (c.id === main.id || c.variantOf === main.id) && !isRetired(c));
  const exact = p.hero ? family.filter((c) => c.hero.toLowerCase() === p.hero.toLowerCase()) : [];
  const candidates = exact.length ? exact : [main];
  return { ...p, name: main.name, candidates: candidates.map((c) => c.id), cardId: candidates.length === 1 ? candidates[0].id : null,
    binding: candidates.length === 1 ? "automatic" : "pending", mismatch: !exact.length };
}

/** Nullable API fields remain unknown; spectators/unknown teams are never assigned by roster or nickname. */
export function normalizeMatches(raw: unknown, heroes: { id: number; name: string }[], players: Player[]): LiveMatch[] {
  if (!Array.isArray(raw) || raw.length > 200) throw new Error("invalid upstream");
  return raw.flatMap((m) => {
    if (!record(m) || !Array.isArray(m.players) || !Number.isSafeInteger(m.match_id) || Number(m.match_id) < 1) return [];
    const participants: Participant[] = [];
    let unassigned = 0;
    for (const [i, rawPlayer] of m.players.entries()) {
      if (!record(rawPlayer)) { unassigned++; continue; }
      const p = rawPlayer;
      const side = p.team_parsed === "Team0" ? 0 : p.team_parsed === "Team1" ? 1 : p.team_parsed != null ? null : p.team === 0 || p.team === 1 ? p.team : null;
      if (side === null || participants.filter((x) => x.team === side).length >= 6) { unassigned++; continue; }
      const accountId = steamAccountId(p.account_id);
      if (accountId && participants.some((x) => x.accountId === accountId)) { unassigned++; continue; }
      const heroId = typeof p.hero_id === "number" && Number.isInteger(p.hero_id) && p.hero_id >= 0 ? p.hero_id : null;
      const hero = heroes.find((h) => h.id === heroId)?.name ?? "";
      participants.push(linkParticipant({ id: `slot-${i}`, team: side, name: "", hero, heroId, accountId, cardId: null,
        binding: "pending", candidates: [], mismatch: false }, players));
    }
    return [{ matchId: String(m.match_id), participants, unassigned }];
  });
}

export function streamCardIds(config: StreamConfig): string[] {
  return [...new Set(config.mode === "match" ? config.participants.flatMap((p) => p.cardId ? [p.cardId] : []) : config.cards.slice(0, config.mode === "single" ? 1 : 2).filter((c): c is string => !!c))];
}

/** The public snapshot contains only the selected cards and their rendering assets. */
export function makeStreamSnapshot(config: StreamConfig, data: Pick<StreamSnapshot, "players" | "teams" | "heroes" | "settings">): StreamSnapshot {
  const ids = streamCardIds(config);
  const players = data.players.filter((p) => ids.includes(p.id)).map((p) => {
    const copy = { ...p };
    delete copy.accountId;
    return copy;
  });
  return { config: { ...config, participants: config.participants.map((p) => ({ ...p, name: p.name || (p.accountId ? `#${p.accountId}` : ""), accountId: null, candidates: [] })) }, players,
    teams: data.teams.filter((t) => players.some((p) => p.teamId === t.id)),
    heroes: Object.fromEntries(Object.entries(data.heroes).filter(([name]) => players.some((p) => p.hero === name))),
    settings: { tierConfig: data.settings.tierConfig } };
}

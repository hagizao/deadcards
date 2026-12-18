import { getPlayerOvr, isMainCard, isRetired } from "./cardKinds";
import type { Player, Team } from "./types";

export type CollectionMode = "mine" | "all" | "missing";
export type CollectionSort = "ovr" | "name" | "MIR" | "MAC" | "SUP" | "MOV" | "POL" | "CON";
export type CollectionPrefs = { mode: CollectionMode; heroMode: "signature" | "every"; q: string; team: string; hero: string; role: string; sort: CollectionSort; onlySpecial: boolean; view: "cards" | "albums" };
export const DEFAULT_COLLECTION: CollectionPrefs = { mode: "mine", heroMode: "every", q: "", team: "ALL", hero: "ALL", role: "ALL", sort: "ovr", onlySpecial: false, view: "cards" };

export function parseCollectionPrefs(raw: string | null): CollectionPrefs {
  let value: Record<string, unknown>;
  try {
    const saved = JSON.parse(raw ?? "null") as { version?: unknown; filters?: unknown } | null;
    if (saved?.version !== 1 || !saved.filters || typeof saved.filters !== "object") return { ...DEFAULT_COLLECTION };
    value = saved.filters as Record<string, unknown>;
  } catch { return { ...DEFAULT_COLLECTION }; }
  const text = (key: "q" | "team" | "hero" | "role") => typeof value[key] === "string" && value[key].length <= 160 ? value[key] : DEFAULT_COLLECTION[key];
  return {
    mode: ["mine", "all", "missing"].includes(String(value.mode)) ? value.mode as CollectionMode : "mine",
    heroMode: value.heroMode === "signature" ? "signature" : "every", q: text("q"), team: text("team"), hero: text("hero"), role: text("role"),
    sort: ["ovr", "name", "MIR", "MAC", "SUP", "MOV", "POL", "CON"].includes(String(value.sort)) ? value.sort as CollectionSort : "ovr",
    onlySpecial: value.onlySpecial === true, view: value.view === "albums" ? "albums" : "cards",
  };
}

export const collectionStorageKey = (userId?: string | null) => `cardslock:collection:v1:${userId ?? "guest"}`;
export function readCollectionPrefs(userId?: string | null) {
  try { return parseCollectionPrefs(localStorage.getItem(collectionStorageKey(userId))); } catch { return { ...DEFAULT_COLLECTION }; }
}
export function saveCollectionPrefs(userId: string | undefined, filters: CollectionPrefs) {
  try { localStorage.setItem(collectionStorageKey(userId), JSON.stringify({ version: 1, filters })); } catch { /* Navegação continua quando o armazenamento do navegador está bloqueado. */ }
}

export function collectionList(players: Player[], teams: Team[], owned: Set<string> | null, filters: CollectionPrefs): Player[] {
  const names = new Map(teams.map((team) => [team.id, team.name]));
  const query = filters.q.trim().toLowerCase();
  return players.filter((player) => !isRetired(player) || owned?.has(player.id))
    .filter((player) => filters.mode === "all" || (owned !== null && (filters.mode === "mine" ? owned.has(player.id) : !owned.has(player.id))))
    .filter((player) => (filters.onlySpecial ? player.special : filters.heroMode === "every" || isMainCard(player))
      && (filters.team === "ALL" || player.teamId === filters.team) && (filters.hero === "ALL" || player.hero === filters.hero)
      && (filters.role === "ALL" || player.position === filters.role))
    .filter((player) => !query || `${player.name} ${player.hero} ${player.position} ${names.get(player.teamId) ?? ""}`.toLowerCase().includes(query))
    .sort((a, b) => filters.sort === "name" ? a.name.localeCompare(b.name) : filters.sort === "ovr" ? getPlayerOvr(b) - getPlayerOvr(a) : b.stats[filters.sort] - a.stats[filters.sort]);
}

export type AlbumKind = "team" | "hero" | "role";
export type CollectionAlbum = { key: string; name: string; cards: Player[]; owned: number; total: number; percent: number };
export function collectionAlbums(players: Player[], teams: Team[], owned: Set<string> | null, kind: AlbumKind): CollectionAlbum[] {
  const groups = new Map<string, Player[]>();
  for (const player of players) {
    if (player.inactive || isRetired(player)) continue;
    const key = kind === "team" ? player.teamId : kind === "hero" ? player.hero : player.position;
    if (!key) continue;
    const group = groups.get(key) ?? [];
    group.push(player); groups.set(key, group);
  }
  return [...groups].map(([key, cards]) => {
    const count = cards.filter((card) => owned?.has(card.id)).length;
    return { key, name: kind === "team" ? teams.find((team) => team.id === key)?.name ?? key : key, cards, owned: count, total: cards.length, percent: Math.round(count / cards.length * 100) };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

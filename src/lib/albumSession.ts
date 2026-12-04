import type { AlbumKind } from "./collection";

export type AlbumSession = { kind: AlbumKind; query: string; selected?: string; missing: boolean; limit: number; scrollY: number };
export const defaultAlbumSession = (): AlbumSession => ({ kind: "team", query: "", missing: false, limit: 24, scrollY: 0 });
export const albumSessionKey = (userId?: string) => `cardslock:albums:v1:${userId ?? "guest"}`;
export function parseAlbumSession(raw: string | null): AlbumSession {
  try {
    const value = JSON.parse(raw ?? "null");
    if (!value || value.version !== 1) return defaultAlbumSession();
    const prefs = value.prefs;
    if (!prefs || !["team", "hero", "role"].includes(prefs.kind) || typeof prefs.query !== "string" || prefs.query.length > 160
      || (prefs.selected !== undefined && (typeof prefs.selected !== "string" || prefs.selected.length > 160))
      || typeof prefs.missing !== "boolean" || !Number.isInteger(prefs.limit) || prefs.limit < 24 || prefs.limit > 10000
      || !Number.isFinite(prefs.scrollY) || prefs.scrollY < 0 || prefs.scrollY > 10000000) return defaultAlbumSession();
    return { kind: prefs.kind, query: prefs.query, selected: prefs.selected, missing: prefs.missing, limit: prefs.limit, scrollY: prefs.scrollY };
  } catch { return defaultAlbumSession(); }
}
export function readAlbumSession(userId?: string): AlbumSession {
  try { return parseAlbumSession(sessionStorage.getItem(albumSessionKey(userId))); } catch { return defaultAlbumSession(); }
}
export function saveAlbumSession(userId: string | undefined, prefs: AlbumSession) {
  try { sessionStorage.setItem(albumSessionKey(userId), JSON.stringify({ version: 1, prefs })); } catch { /* Armazenamento bloqueado não impede navegar. */ }
}

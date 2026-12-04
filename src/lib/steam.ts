/** Steam account_id (uint32), SteamID64, SteamID3 or SteamID2. Never guess from a nickname. */
export function steamAccountId(value: unknown): string | null {
  if (typeof value === "number" && (!Number.isSafeInteger(value) || value < 1)) return null;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = String(value).trim();
  let n: bigint;
  const steam3 = /^\[U:1:(\d+)\]$/.exec(text);
  const steam2 = /^STEAM_[01]:([01]):(\d+)$/.exec(text);
  const profile = /^https:\/\/steamcommunity\.com\/profiles\/(\d+)\/?$/.exec(text);
  try {
    if (steam3) n = BigInt(steam3[1]);
    else if (steam2) n = BigInt(steam2[2]) * 2n + BigInt(steam2[1]);
    else if (/^\d{1,20}$/.test(profile?.[1] ?? text)) {
      n = BigInt(profile?.[1] ?? text);
      if (profile && n < 76561197960265728n) return null;
      if (n >= 76561197960265728n) n -= 76561197960265728n;
    } else return null;
    return n > 0n && n <= 4294967295n ? String(n) : null;
  } catch { return null; }
}

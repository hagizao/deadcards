/** Arredonda para cima para não anunciar vencimento antes da hora. */
export function tradeTimeLeft(expiresAt: number, now: number): { value: number; unit: Intl.RelativeTimeFormatUnit } {
  const remaining = expiresAt - now;
  if (remaining <= 0) return { value: 0, unit: "second" };
  if (remaining >= 86400) return { value: Math.ceil(remaining / 86400), unit: "day" };
  if (remaining >= 3600) return { value: Math.ceil(remaining / 3600), unit: "hour" };
  return { value: Math.ceil(remaining / 60), unit: "minute" };
}

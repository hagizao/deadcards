import type { Perk, Perks } from "./cosmetics";
import { RELIC_N, rarityRank, relicOf, legendOf, type Item, type RelicKey } from "./items";
import { AIMS, JEWEL_WORTH, REST, TIMED, type Jewel } from "./jewels";
import { powerOf, type Power, type Trick } from "./powers";
import type { IDLE } from "./text";

/** O texto dos efeitos, montado do mesmo dado que a luta usa. O que fica entre asteriscos sai em destaque (`Rich`, em Effect.tsx). */
type T = (typeof IDLE)["pt"];
const share = (locale: string, n: number, digits = 1) => n.toLocaleString(locale, { style: "percent", maximumFractionDigits: digits });

export const perkText = (t: T, locale: string, perks: Perks) => (Object.entries(perks) as [Perk, number][]).map(([k, v]) => t.perks[k](`*${share(locale, k === "regen" ? v * 10 : v)}*`)).join(" ");

/** "Quando isto acontece, faz aquilo". `rank` é o da joia: as almas saem aos poucos e o que interessa é a soma. */
export function trickText(t: T, locale: string, { on, does }: Pick<Trick, "on" | "does">, rank = 0): string {
  const seconds = (ticks: number) => t.seconds((ticks / 10).toLocaleString(locale)), aim = does.find((d) => AIMS.includes(d.what));
  const parts = does.filter((d) => d !== aim).map(({ what, n }) => {
    if (what === "souls") return t.whats.souls(share(locale, (JEWEL_WORTH[rank] * 0.02) / does.length));
    return (what === "mark" && on === "start" ? t.markAll : t.whats[what])(TIMED.includes(what) ? seconds(n) : share(locale, n, n < 0.1 ? 1 : 0));
  }), rest = REST[on];
  // a mira vale o tempo todo: vem numa frase só dela
  return `${aim ? `*${t.whats[aim.what]("")}*. ` : ""}${t.whens[on]}, ${parts.map((p) => `*${p}*`).join(t.and)}.${rest ? ` ${t.every(seconds(rest))}` : ""}`;
}
export const jewelText = (t: T, locale: string, j: Jewel) => trickText(t, locale, j, j.rank);
export const powerText = (t: T, locale: string, p: Power) => (p.trick ? trickText(t, locale, p.trick) : p.gift ? t.gifts[p.gift] : perkText(t, locale, p.perks ?? {}));

const ruled = (r: RelicKey): r is keyof typeof RELIC_N => r in RELIC_N;
/** O efeito de um equipamento, ou nada: as peças mais fracas são só números. */
export function itemEffect(t: T, locale: string, item: Item): { title: string; text: string; legend: boolean } | null {
  const relic = relicOf(item), piece = legendOf(item), power = powerOf(item), legend = rarityRank(item.rarity) === 5;
  const text = piece ? t.legendText[piece] : relic && ruled(relic) ? t.relicText[relic] : power && powerText(t, locale, power);
  return text ? { title: legend ? t.effect.legend : relic ? t.effect.relic : t.effect.piece, text, legend } : null;
}

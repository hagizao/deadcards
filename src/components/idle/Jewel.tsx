import { useLocale, useT } from "../../lib/i18n";
import { JEWEL_WORTH, REST, TIMED, type Jewel } from "../../lib/idle/jewels";
import { IDLE } from "../../lib/idle/text";

/** O que uma joia faz, em uma frase montada do mesmo dado que a luta usa. */
export function JewelEffect({ jewel: j }: { jewel: Jewel }) {
  const t = useT(IDLE), locale = useLocale();
  const percent = (n: number) => n.toLocaleString(locale, { style: "percent", maximumFractionDigits: n < 0.1 ? 1 : 0 });
  const seconds = (ticks: number) => t.seconds((ticks / 10).toLocaleString(locale));
  const parts = j.does.map(({ what, n }) => {
    // as almas saem aos poucos, por abate ou por tempo: o que interessa é quanto isso soma no fim
    if (what === "souls") return t.whats.souls(percent((JEWEL_WORTH[j.rank] * 0.02) / j.does.length));
    return (what === "mark" && j.on === "start" ? t.markAll : t.whats[what])(TIMED.includes(what) ? seconds(n) : percent(n));
  });
  const rest = REST[j.on];
  return <>{t.whens[j.on]}, {parts.join(t.and)}.{rest && ` ${t.every(seconds(rest))}`}</>;
}

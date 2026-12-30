import { useT } from "../../lib/i18n";
import { homesOf, type Entry } from "../../lib/idle/catalog";
import { NEWS } from "../../lib/idle/newsText";
import { IDLE } from "../../lib/idle/text";

/** Onde achar um item. */
export function Source({ entry: e }: { entry: Entry }) {
  const t = useT(IDLE), { from } = useT(NEWS);
  if (e.kind === "piece") return <>{from.set(homesOf(e.set).map((s) => t.scenes[s]).join(", "))}</>;
  if (e.kind === "relic") return <>{e.relic === "rejuvenator" ? from.big : e.relic === "crowFeather" ? from.visitor : from.common}</>;
  // a peça lendária não vai para o balcão: sai da forja ou, no cosmético, da luta
  if (e.kind === "jewel") return <>{e.jewel.rank === 5 ? from.forge : from.shop}</>;
  return <>{e.look.rank === 5 ? `${from.look.split(",")[0]}. ${from.forge}` : from.look}</>;
}

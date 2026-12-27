import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { COSMETICS, LOOK_ODDS, cosmetic, type LookKey, type LookSlot } from "../../lib/idle/cosmetics";
import { onPaper } from "../../lib/idle/furnitureArt";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { wearLook } from "../../lib/idle/save";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { lookTier } from "../../lib/idle/view";
import { Collection } from "./Collection";
import { LookPerks, PixelButton } from "./pixel";

/** Coleção de cosméticos de um lugar do corpo: o que já é da pessoa, o que falta e a chance de cada um cair na luta. */
export function Closet({ game, view, heroes, hero, slot }: { game: Game; view: View; heroes: HeroInfo[]; hero: number; slot: LookSlot }) {
  const t = useT(IDLE), locale = useLocale();
  const { save } = view, camp = view.phase === "dead", owned = save.looks ?? [], list = COSMETICS.filter((c) => c.slot === slot);
  const worn = save.worn?.[hero]?.[slot];
  const [chosen, setChosen] = useState<LookKey | null>(null);
  const open = list.find((c) => c.key === chosen) ?? cosmetic(worn ?? "") ?? list.filter((c) => owned.includes(c.key)).at(-1) ?? list[0];
  const has = owned.includes(open.key), on = worn === open.key, other = (save.worn ?? []).findIndex((w, i) => i !== hero && w[slot] === open.key), tier = lookTier(open);
  return (
    <Collection title={`${t.look.title}: ${t.lookSlots[slot].toLocaleLowerCase(locale)}`} count={t.look.count(owned.length, COSMETICS.length)} label={t.lookSlots[slot]} hint={t.look.hint} missing={t.look.missing}
      list={list.map((c) => ({ key: c.key, name: t.looks[c.key], tier: lookTier(c), icon: lookIcon(c), mine: owned.includes(c.key) }))} open={open.key} onChoose={(key) => setChosen(key as LookKey)}>
      <p className="text-pretty" style={{ color: onPaper(tier.c) }}>{t.looks[open.key]}</p>
      <p className="text-px-paper-dim">{tier.name}, {t.look.odds(LOOK_ODDS[open.rank].toLocaleString(locale))}</p>
      <p className="text-pretty"><LookPerks look={open} /></p>
      {!has ? <p className="text-px-paper-dim">{t.look.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {has && (camp ? <div className="mt-2 flex">{on
        ? <PixelButton onClick={() => game.edit((s) => wearLook(s, hero, slot))}>{t.remove}</PixelButton>
        : <PixelButton gold onClick={() => game.edit((s) => wearLook(s, hero, slot, open.key))}>{t.look.wear}</PixelButton>}</div>
        : <p className="text-px-apple-dark">{t.locked}</p>)}
    </Collection>
  );
}

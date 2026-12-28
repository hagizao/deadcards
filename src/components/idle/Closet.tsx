import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { COSMETICS, LOOK_ODDS, cosmetic, type LookKey, type LookSlot } from "../../lib/idle/cosmetics";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { wearLook } from "../../lib/idle/save";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { lookTier, nameOnPaper } from "../../lib/idle/view";
import { playSound } from "../../lib/idle/sound";
import { Collection } from "./Collection";
import { carry } from "./drag";
import { LookPerks, PixelButton } from "./pixel";

/** Coleção de cosméticos de um lugar do corpo: o que já é da pessoa, o que falta e a chance de cada um cair na luta. */
export function Closet({ game, view, heroes, hero, slot, wide, onHero }: { wide?: boolean; /** A peça foi para outro herói: a escolha vai junto. */ onHero: (hero: number) => void; game: Game; view: View; heroes: HeroInfo[]; hero: number; slot: LookSlot }) {
  const t = useT(IDLE), locale = useLocale();
  const { save } = view, camp = view.phase === "dead", owned = save.looks ?? [], list = COSMETICS.filter((c) => c.slot === slot);
  const worn = save.worn?.[hero]?.[slot];
  const [chosen, setChosen] = useState<LookKey | null>(null);
  const open = list.find((c) => c.key === chosen) ?? cosmetic(worn ?? "") ?? list.filter((c) => owned.includes(c.key)).at(-1) ?? list[0];
  const has = owned.includes(open.key), on = worn === open.key, other = (save.worn ?? []).findIndex((w, i) => i !== hero && w[slot] === open.key), tier = lookTier(open);
  const give = (to: number, key: LookKey) => { if (!camp) return; game.edit((s) => wearLook(s, to, slot, key)); playSound("coin"); setChosen(key); onHero(to); };
  return (
    <Collection wide={wide} onTake={(key) => give(hero, key as LookKey)} onCarry={(e, key) => { if (camp) carry(e, { slot, can: (to) => to !== "bag", drop: (to) => { if (to !== "bag") give(to, key as LookKey); } }); }} title={`${t.look.title}: ${t.lookSlots[slot].toLocaleLowerCase(locale)}`} count={t.look.count(owned.length, COSMETICS.length)} label={t.lookSlots[slot]} hint={t.look.hint} missing={t.look.missing}
      list={list.map((c) => ({ key: c.key, name: t.looks[c.key], tier: lookTier(c), icon: lookIcon(c), mine: owned.includes(c.key) }))} open={open.key} onChoose={(key) => setChosen(key as LookKey)}
      actions={has && camp && (on
        ? <PixelButton onClick={() => game.edit((s) => wearLook(s, hero, slot))}>{t.remove}</PixelButton>
        : <PixelButton gold onClick={() => game.edit((s) => wearLook(s, hero, slot, open.key))}>{t.look.wear}</PixelButton>)}>
      <p className="text-pretty" style={nameOnPaper(tier.c)}>{t.looks[open.key]}</p>
      <p className="text-px-paper-dim">{tier.name}, {t.look.odds(LOOK_ODDS[open.rank].toLocaleString(locale))}</p>
      <p className="text-pretty"><LookPerks look={open} /></p>
      {!has ? <p className="text-px-paper-dim">{t.look.missing}</p> : on ? <p className="text-px-paper-dim">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-px-apple-dark">{t.look.wornBy(heroes[other].name)}</p>}
      {has && !camp && <p className="text-px-apple-dark">{t.locked}</p>}
    </Collection>
  );
}

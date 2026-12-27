import { useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { COSMETICS, LOOK_ODDS, cosmetic, type LookKey, type LookSlot } from "../../lib/idle/cosmetics";
import type { Game, HeroInfo, View } from "../../lib/idle/game";
import { wearLook } from "../../lib/idle/save";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { lookTier } from "../../lib/idle/view";
import { LookPerks, PixelButton } from "./pixel";

/** Coleção de cosméticos de um lugar do corpo: o que já caiu, o que falta e a chance de cada um. Peça que falta aparece só na silhueta. */
export function Closet({ game, view, heroes, hero, slot }: { game: Game; view: View; heroes: HeroInfo[]; hero: number; slot: LookSlot }) {
  const t = useT(IDLE), locale = useLocale();
  const { save } = view, camp = view.phase === "dead", owned = save.looks ?? [], list = COSMETICS.filter((c) => c.slot === slot);
  const worn = save.worn?.[hero]?.[slot];
  const [chosen, setChosen] = useState<LookKey | null>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const open = list.find((c) => c.key === chosen) ?? cosmetic(worn ?? "") ?? list.filter((c) => owned.includes(c.key)).at(-1) ?? list[0];
  const has = owned.includes(open.key), on = worn === open.key, other = (save.worn ?? []).findIndex((w, i) => i !== hero && w[slot] === open.key), tier = lookTier(open);
  const choose = (key: LookKey) => {
    setChosen(key);
    if (!matchMedia("(min-width: 64rem)").matches) sheet.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className="pixel-panel flex flex-col pixel-tan" aria-labelledby="idle-closet">
      <div className="flex min-h-17 flex-wrap items-center justify-between gap-3 px-4 py-3 pixel-leather">
        <h2 id="idle-closet" className="font-pixel text-pixel text-dl-text">{t.look.title}: {t.lookSlots[slot].toLocaleLowerCase(locale)}</h2>
        <p className="font-pixel text-pixel text-px-dim">{t.look.count(owned.length, COSMETICS.length)}</p>
      </div>
      <div className="flex flex-col gap-4 p-4 font-pixel text-pixel">
        <div ref={sheet} className="flex flex-col gap-3">
          <div className="flex items-start gap-4">
            <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot" style={{ "--px-edge": tier.c, "--px-tint": tier.c } as React.CSSProperties}><img src={lookIcon(open)} alt="" className={`size-22 max-w-none pixelated ${has ? "" : "opacity-25 brightness-0 invert"}`} /></span>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-pretty" style={{ color: tier.c }}>{t.looks[open.key]}</p>
              <p className="text-px-dim">{tier.name}, {t.look.odds(LOOK_ODDS[open.rank].toLocaleString(locale))}</p>
              <p className="text-pretty text-dl-text"><LookPerks look={open} /></p>
              {!has ? <p className="text-px-dim">{t.look.missing}</p> : on ? <p className="text-px-gold">{t.look.wearing}</p> : other >= 0 && <p className="text-pretty text-amber-200">{t.look.wornBy(heroes[other].name)}</p>}
            </div>
          </div>
          {has && (camp
            ? <div className="flex flex-wrap gap-3">{on
              ? <PixelButton onClick={() => game.edit((s) => wearLook(s, hero, slot))}>{t.remove}</PixelButton>
              : <PixelButton gold onClick={() => game.edit((s) => wearLook(s, hero, slot, open.key))}>{t.look.wear}</PixelButton>}</div>
            : <p className="text-amber-200">{t.locked}</p>)}
        </div>
        <ul className="grid grid-cols-6 content-start gap-2 sm:grid-cols-[repeat(auto-fill,2.75rem)]" aria-label={t.lookSlots[slot]}>
          {list.map((c) => {
            const mine = owned.includes(c.key), pressed = c === open;
            return (
              <li key={c.key} className="flex">
                <button type="button" aria-pressed={pressed} onClick={() => choose(c.key)}
                  className={`relative flex aspect-square w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] hover:brightness-150 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${pressed ? "bg-px-face" : ""}`}
                  style={{ "--px-edge": pressed ? "var(--color-dl-text)" : lookTier(c).c, "--px-tint": mine ? lookTier(c).c : undefined } as React.CSSProperties}>
                  <img src={lookIcon(c)} alt="" className={`size-11 max-w-none shrink-0 pixelated ${mine ? "" : "opacity-25 brightness-0 invert"}`} />
                  <span className="sr-only">{t.looks[c.key]}, {lookTier(c).name}{!mine && `, ${t.look.missing}`}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="border-t-2 border-px-rim pt-3 text-pretty text-px-dim">{t.look.hint}</p>
      </div>
    </section>
  );
}

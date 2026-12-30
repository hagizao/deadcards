import { useCallback, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { drawChest } from "../../lib/idle/furnitureArt";
import type { Game, View } from "../../lib/idle/game";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { rareShare } from "../../lib/idle/items";
import { CHEST_EACH, CHEST_FULL, CHEST_ITEMS, CRATE, CRATE_MAX, chestAt, chestItems, cratePrice } from "../../lib/idle/goals";
import { copies, growCrate, storedOf, twin } from "../../lib/idle/save";
import type { Haul } from "../../lib/idle/rewards";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { rarityOf, slotFrame } from "../../lib/idle/view";
import { Progress } from "./GoalsDialog";
import { BulkDialog, TidyUp } from "./BulkDialog";
import { ItemIcon, ItemName, PixelButton, Soul } from "./pixel";
import { Texture } from "./Texture";
import { countdown, useNow } from "./useNow";
import type { SceneBox } from "./usePixelScene";
import { WoodDialog } from "./WoodDialog";

/** O Baú de Aventura: quanto já juntou, quando vem o próximo item e, aberto, o que o time trouxe. */
export function ChestDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), c = t.chest, locale = useLocale(), now = useNow();
  const [haul, setHaul] = useState<Haul | null>(null), [bulk, setBulk] = useState(false);
  const count = copies(view.save), left = new Set(storedOf(view.save).map((i) => i.uid));
  const minutes = chestAt(view.save.chest, now, view.phase !== "dead"), n = chestItems(minutes), full = minutes >= CHEST_FULL, resting = view.phase === "dead";
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => { g.clearRect(0, 0, box.w, box.h); drawChest(g, Math.round(box.w / 2), box.h - 6, calm ? 0 : time, { items: haul ? CHEST_ITEMS : n, open: !!haul }); }, [n, haul]);
  const open = () => { const got = game.chest(); if (got) { setHaul(got); playSound("cosmetic"); } };
  return (
    <WoodDialog title={c.title} onClose={onClose} foot={haul && <div className="flex w-full flex-wrap justify-center gap-4"><TidyUp game={game} view={view} /><PixelButton disabled={!haul.items.some((i) => left.has(i.uid))} onClick={() => setBulk(true)}>{t.bulk.open}</PixelButton></div>}>
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative isolate h-36 w-60"><Texture draw={draw} /></div>
        {haul ? (
          <div role="status" className="flex w-full flex-col items-center gap-4">
            <h3 className="font-pixel-display text-pixel-title text-shadow-pixel">{c.got}</h3>
            <p className="flex items-center gap-2 text-px-soul"><Soul />{c.souls(haul.souls.toLocaleString(locale))}</p>
            <ul className="grid w-full gap-x-6 gap-y-3 text-left sm:grid-cols-2">
              {haul.items.map((item) => { const tier = rarityOf(item.rarity), here = left.has(item.uid); return (
                <li key={item.uid} className={`flex min-w-0 items-center gap-3 bg-px-well pr-3 ${here ? "" : "opacity-55"}`}>
                  <span className="flex size-11 shrink-0 items-center justify-center pixel-slot" {...slotFrame(tier.c)}><ItemIcon item={item} className="size-9" /></span>
                  <span className="flex min-w-0 flex-col"><span className="truncate" style={{ color: tier.c }}><ItemName item={item} /></span><span className="truncate text-px-dim">{tier.name}, {t.foundAt(item.wave).toLocaleLowerCase(locale)}</span><span className={here ? "" : "text-px-dim"}>{here ? t.store.have(count.get(twin(item)) ?? 0) : t.store.gone}</span></span>
                </li>
              ); })}
            </ul>
            <p className="text-pretty text-px-dim">{c.bag}</p>
            {bulk && <BulkDialog game={game} view={view} chest={haul.items.map((i) => i.uid)} onClose={() => setBulk(false)} />}
          </div>
        ) : <>
          <div className="flex w-full max-w-sm flex-col gap-2">
            <p className="flex justify-between gap-4"><span className={n ? "text-px-gold" : ""}>{c.count(n, CHEST_ITEMS)}</span><span className="text-px-dim">{full ? c.full : resting && view.save.chest ? c.next(countdown((CHEST_EACH - (minutes % CHEST_EACH)) * 60_000)) : ""}</span></p>
            <Progress dark value={minutes} of={CHEST_FULL} label={c.title} />
          </div>
          <PixelButton gold className="min-w-56" disabled={!n || view.paused} onClick={open}>{c.open}</PixelButton>
          <p className="max-w-lg text-pretty text-px-dim">{c.what}</p>
          <Crate game={game} view={view} />
        </>}
      </div>
    </WoodDialog>
  );
}

/** O nível do baú: o que ele traz agora, o que muda no próximo e quanto custa. */
function Crate({ game, view }: { game: Game; view: View }) {
  const t = useT(IDLE), c = t.chest, locale = useLocale(), level = view.save.crate ?? 0, cost = cratePrice(level), now = CRATE[level], next = cost === null ? undefined : CRATE[level + 1];
  const share = (x: (typeof CRATE)[number]) => rareShare(x.luck, x.min).toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }), tier = rarityOf(RARITY_KEYS[RARITY_KEYS.length - 1 - (next ?? now).min]);
  return (
    <section aria-label={c.level(level, CRATE_MAX)} className="flex w-full max-w-lg flex-col items-center gap-3 p-4 pixel-slot">
      <h3 className="text-px-gold">{c.level(level, CRATE_MAX)}</h3>
      <div aria-hidden className="flex gap-1.5">{CRATE.slice(1).map((x, i) => <span key={x.price} className={`h-3 w-6 max-sm:w-5 ${i < level ? "bg-px-gold" : "bg-px-rim"}`} />)}</div>
      <p>{c.rare(share(now), next && share(next))}</p>
      {(next ?? now).min > 0 && <p style={{ color: tier.c }}>{c.min(tier.name)}</p>}
      {cost === null ? <p className="text-px-dim">{c.top}</p> : <PixelButton disabled={view.save.souls < cost || view.paused} onClick={() => { game.edit(growCrate); playSound("cosmetic"); }}><Soul />{c.grow(cost.toLocaleString(locale))}</PixelButton>}
    </section>
  );
}

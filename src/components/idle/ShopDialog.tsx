import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import type { Game, View } from "../../lib/idle/game";
import { FRONT, STALL, drawShopfront } from "../../lib/idle/hideoutArt";
import { relicOf, setOf, slotOf } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel } from "../../lib/idle/jewels";
import { refusal, shelf } from "../../lib/idle/save";
import { dayOf, gearOf, nextStock, type Offer } from "../../lib/idle/shop";
import { playSound } from "../../lib/idle/sound";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { rankTier } from "../../lib/idle/view";
import { JewelEffect } from "./Jewel";
import { ItemBonus, ItemIcon, ItemName, LookPerks, PixelButton, Soul } from "./pixel";
import { countdown, useNow } from "./useNow";
import { usePixelScene, type SceneBox } from "./usePixelScene";

type Mood = "hello" | "buy" | "poor" | "rare" | "gone";

/** A loja do Mercador em tela cheia: o carrinho com ele falando, as oito ofertas do dia e a ficha da escolhida. Abre também com o time lutando. */
export function ShopDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), locale = useLocale(), now = useNow(), day = dayOf(now);
  const [el, setEl] = useState<HTMLDialogElement | null>(null);
  useEffect(() => { el?.showModal(); }, [el]);
  const { save } = view, offers = shelf(save, now), camp = view.phase === "dead";
  const [picked, setPicked] = useState<string | null>(null);
  const open = offers.find((o) => o.id === picked);
  // cada fala ganha um número: a mesma frase dita de novo mexe a boca de novo
  const [line, setLine] = useState<{ mood: Mood; n: number }>({ mood: "hello", n: day });
  const say = (mood: Mood) => setLine((l) => ({ mood, n: l.n + 1 }));
  // o balcão virou com a loja aberta: a oferta escolhida não existe mais
  const [opened] = useState(day);
  const pool = t.shop.lines[line.mood], speech = day !== opened && line.mood === "hello" ? t.shop.fresh : pool[line.n % pool.length];
  const pick = (o: Offer) => { setPicked(o.id); const why = refusal(save, o); say(why === "bought" || why === "owned" ? "gone" : o.rank >= 4 ? "rare" : why === "poor" ? "poor" : "hello"); };
  const take = () => { if (open && game.buy(open.id)) { playSound(open.rank >= 4 ? "cosmetic" : "loot"); say("buy"); } };
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={t.shop.title} className="m-0 hidden size-full max-h-none max-w-none flex-col bg-px-ink p-0 font-pixel text-pixel text-dl-text open:flex">
      <header className="z-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-b-2 border-px-rim bg-px-panel p-3 sm:px-4">
        <h2 className="font-pixel-display text-pixel-title text-shadow-pixel max-sm:sr-only">{t.shop.title}</h2>
        <p className="flex items-center gap-2 text-px-soul"><Soul /><span className="sr-only">{t.shop.souls}</span>{save.souls.toLocaleString(locale)}</p>
        <PixelButton className="ml-auto sm:order-last" onClick={() => el?.close()}>{t.close}</PixelButton>
        <p className="text-px-dim max-sm:w-full sm:ml-auto">{t.shop.resets(countdown(nextStock(now) - now))}</p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto lg:flex-row">
        <Front key={line.n} speech={speech} />

        <div className="flex flex-col gap-5 border-px-rim bg-px-panel px-4 pt-4 max-lg:border-t-2 lg:w-[56%] lg:max-w-4xl lg:overflow-y-auto lg:border-l-2 lg:px-5 lg:pt-5">
          {import.meta.env.DEV && <DevShop game={game} />}
          <ul aria-label={t.shop.stock} className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
            {offers.map((o) => <li key={o.id} className="flex"><OfferCard offer={o} best={save.best} why={refusal(save, o)} on={o === open} onClick={() => pick(o)} /></li>)}
          </ul>
          {/* a ficha fica presa embaixo: a escolha e o botão aparecem juntos em qualquer altura de tela */}
          <div aria-live="polite" className="sticky bottom-0 flex flex-col gap-3 bg-px-panel max-lg:-mx-4 max-lg:border-t-2 max-lg:border-px-gold max-lg:p-4 lg:-mx-5 lg:min-h-42 lg:border-t-2 lg:border-px-rim lg:p-5">
            {open ? <Sheet offer={open} view={view} camp={camp} onBuy={take} /> : <p className="text-pretty text-px-dim">{t.shop.odds}</p>}
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** O carrinho e o balão de fala. Montado de novo a cada fala, para a boca mexer só enquanto ele diz. */
function Front({ speech }: { speech: string }) {
  const t = useT(IDLE), ref = useRef<HTMLCanvasElement>(null), sign = t.shop.sign;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawShopfront(g, box.w, box.h, time, { sign, calm, talk: !calm && time < Math.min(3, speech.length * 0.045) }), [sign, speech]);
  const { box } = usePixelScene(ref, 200, 186, draw);
  return (
    <div className="relative h-80 shrink-0 overflow-hidden sm:h-96 lg:h-auto lg:min-w-0 lg:flex-1">
      <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className="absolute bottom-0 left-0 max-w-none pixelated" style={box ? { width: box.w * box.dot, height: box.h * box.dot } : undefined} />
      {/* o balão fica logo acima do letreiro e, se o carrinho encher a altura, encosta no teto */}
      <div className="absolute inset-x-3 top-3 flex flex-col justify-end" style={{ bottom: box ? `min(${(FRONT + STALL.h + 2) * box.dot}px, 100% - 5.5rem)` : undefined }}>
      <p role="status" className="relative mx-auto w-fit max-w-md bg-dl-text px-4 py-2.5 text-center text-balance text-px-ink">
        {speech}
        <span aria-hidden className="absolute top-full left-1/2 h-2 w-4 bg-dl-text max-lg:hidden" /><span aria-hidden className="absolute top-full left-1/2 mt-2 size-2 bg-dl-text max-lg:hidden" />
      </p>
      </div>
    </div>
  );
}

function OfferIcon({ offer: o, best, className }: { offer: Offer; best: number; className: string }) {
  if (o.kind === "gear") return <ItemIcon item={{ ...gearOf(o, best), uid: 0 }} className={className} />;
  return <img src={o.kind === "jewel" ? jewelIcon(jewel(o.key)!) : lookIcon(cosmetic(o.key)!)} alt="" className={`pixelated ${className}`} />;
}
function OfferName({ offer: o, best }: { offer: Offer; best: number }) {
  const t = useT(IDLE);
  return o.kind === "gear" ? <ItemName item={{ ...gearOf(o, best), uid: 0 }} /> : <>{o.kind === "jewel" ? t.jewels[o.key] : t.looks[o.key]}</>;
}

function OfferCard({ offer: o, best, why, on, onClick }: { offer: Offer; best: number; why: ReturnType<typeof refusal>; on: boolean; onClick: () => void }) {
  const t = useT(IDLE), locale = useLocale(), tier = rankTier(o.rank), gone = why === "bought" || why === "owned";
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`flex w-full min-w-0 cursor-pointer flex-col items-center gap-2 px-2 pt-3 pb-2 text-center pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : ""}`}
      style={{ "--px-edge": on ? "var(--color-dl-text)" : tier.c, "--px-tint": tier.c } as React.CSSProperties}>
      <span className="flex size-18 items-center justify-center overflow-hidden"><OfferIcon offer={o} best={best} className={`size-18 max-w-none ${gone ? "opacity-35 grayscale" : ""}`} /></span>
      <span className="flex min-h-11 items-center text-balance" style={{ color: tier.c }}><OfferName offer={o} best={best} /></span>
      <span className="text-px-dim">{tier.name}</span>
      <span className={`mt-auto flex items-center gap-1.5 ${gone ? "text-px-dim" : why === "poor" ? "text-px-apple-light" : "text-px-soul"}`}>{why === "bought" ? t.shop.bought : why === "owned" ? t.shop.owned : <><Soul />{o.price.toLocaleString(locale)}</>}</span>
    </button>
  );
}

function Sheet({ offer: o, view, camp, onBuy }: { offer: Offer; view: View; camp: boolean; onBuy: () => void }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view, tier = rankTier(o.rank), why = refusal(save, o), gem = o.kind === "jewel" ? jewel(o.key)! : null, item = o.kind === "gear" ? { ...gearOf(o, save.best), uid: 0 } : null;
  const relic = item ? relicOf(item) : null, set = item && setOf(item);
  const kind = gem ? t.shop.kinds.jewel[gem.slot] : item ? `${t.shop.kinds.gear}, ${t.slots[slotOf(item)].toLocaleLowerCase(locale)}` : t.shop.kinds.look;
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
      <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot max-lg:hidden" style={{ "--px-edge": tier.c, "--px-tint": tier.c } as React.CSSProperties}><OfferIcon offer={o} best={save.best} className="size-22 max-w-none" /></span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="font-pixel-display text-pixel-title text-balance" style={{ color: tier.c }}><OfferName offer={o} best={save.best} /></h3>
        <p className="text-px-dim">{kind}, {tier.name}</p>
        {item ? <>
          <p className="flex flex-wrap gap-x-4 empty:hidden"><ItemBonus item={item} /></p>
          <p className="text-pretty">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p>
          <p className="text-px-dim">{t.shop.gearAt(item.wave)}</p>
        </> : <p className="text-pretty">{gem ? <JewelEffect jewel={gem} /> : o.kind === "look" && <LookPerks look={cosmetic(o.key)!} />}</p>}
        {why === "bought" && !camp && <p className="text-pretty text-amber-200">{t.shop.wearLater}</p>}
      </div>
      <PixelButton gold className="shrink-0 sm:min-w-48" disabled={!!why || view.paused} onClick={onBuy}>
        {why === "bought" ? t.shop.bought : why === "owned" ? t.shop.owned : why === "full" ? t.shop.full : why === "poor" ? t.shop.short((o.price - save.souls).toLocaleString(locale)) : <>{t.shop.buy}<Soul />{o.price.toLocaleString(locale)}</>}
      </PixelButton>
    </div>
  );
}

/** Só no servidor local (o build de produção tira esta parte): troca o estoque para ver o que aparece, e dá almas para testar compra. */
function DevShop({ game }: { game: Game }) {
  const t = useT(IDLE).dev;
  return (
    <div role="group" aria-label={t.title} className="flex flex-wrap items-center gap-3 border-2 border-dashed border-px-apple-light p-3">
      <PixelButton onClick={() => game.devShop()}>{t.restock}</PixelButton>
      <PixelButton onClick={() => game.devShop(1_000_000)}>{t.souls}</PixelButton>
      <span className="text-px-dim">{t.note}</span>
    </div>
  );
}

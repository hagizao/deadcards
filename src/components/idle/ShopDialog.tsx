import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import { flair } from "../../lib/idle/flair";
import { flairIcon } from "../../lib/idle/flairArt";
import type { Game, View } from "../../lib/idle/game";
import { PLANK, drawBeam, drawCabinet, drawNiche } from "../../lib/idle/furnitureArt";
import { FRONT, STALL, drawShopfront } from "../../lib/idle/hideoutArt";
import { relicOf, setOf, slotOf } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel } from "../../lib/idle/jewels";
import { refusal, shelf } from "../../lib/idle/save";
import { dayOf, gearOf, nextStock, type Offer } from "../../lib/idle/shop";
import { playSound } from "../../lib/idle/sound";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { nameOnPaper, rankTier } from "../../lib/idle/view";
import { JewelEffect } from "./Jewel";
import { ItemBonus, ItemIcon, ItemName, LegendTag, LookPerks, PixelButton, Shard, Soul } from "./pixel";
import { Tabs, type ShopTab } from "./Tabs";
import { GRAIN, Paper, Texture } from "./Texture";
import { countdown, useNow } from "./useNow";
import { usePixelScene, type SceneBox } from "./usePixelScene";
import { useStageBox } from "./useStageBox";

const beam = (g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawBeam(g, box.w, box.h, time, calm);
const cabinet = (g: CanvasRenderingContext2D, box: SceneBox) => drawCabinet(g, box.w, box.h);

type Mood = "hello" | "buy" | "poor" | "rare" | "gone";

/** A loja do Mercador em tela cheia: o carrinho com ele falando, as ofertas do dia no armário e a ficha da escolhida. Abre também com o time lutando. */
export function ShopDialog({ game, view, forge, onGo, onClose }: { game: Game; view: View; /** Peças que já dá para forjar. */ forge: number; onGo: (to: ShopTab) => void; onClose: () => void }) {
  const t = useT(IDLE), locale = useLocale(), now = useNow(), day = dayOf(now);
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox();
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
    <dialog ref={setEl} onClose={onClose} aria-label={t.shop.title} data-loose={box && ""} style={box} className={`m-0 hidden size-full max-h-none max-w-none flex-col bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70 open:flex ${box ? "pixel-panel overflow-hidden" : ""}`}>
      <header className="relative isolate z-10 flex flex-wrap items-center gap-x-6 gap-y-2 px-3 pt-3 pb-7 sm:px-4">
        <Texture draw={beam} />
        <h2 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel max-sm:flex-1">{t.shop.title}</h2>
        <Tabs at="shop" badge={{ forge }} onGo={onGo} />
        <p className="flex items-center gap-2 text-px-soul"><Soul /><span className="sr-only">{t.shop.souls}</span>{save.souls.toLocaleString(locale)}</p>
        <PixelButton className="ml-auto max-sm:order-first sm:order-last" onClick={() => el?.close()}>{t.close}</PixelButton>
        <p className="text-dl-text max-sm:w-full sm:ml-auto">{t.shop.resets(countdown(nextStock(now) - now))}</p>
      </header>

      <div className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto lg:relative lg:flex-row">
        <Front key={line.n} speech={speech} />
        {import.meta.env.DEV && <DevShop game={game} />}

        <div className="relative isolate lg:w-[56%] lg:max-w-4xl">
          <Texture still draw={cabinet} />
          <div className="flex flex-col gap-5 p-6 lg:h-full lg:gap-3 lg:overflow-y-auto lg:p-4 lg:[@media(min-height:1000px)]:p-6">
          <ul aria-label={t.shop.stock} className="grid flex-1 auto-rows-fr grid-cols-2 gap-3 lg:grid-cols-3">
            {offers.map((o) => <li key={o.id} className="flex"><OfferCard offer={o} best={save.best} why={refusal(save, o)} on={o === open} onClick={() => pick(o)} /></li>)}
          </ul>
          {/* a ficha fica presa embaixo e tem sempre o mesmo tamanho, senão as ofertas mudariam de altura a cada escolha: texto maior rola dentro dela */}
          <Paper seal={open ? rankTier(open.rank).c : "#d9a040"} className="sticky bottom-0 z-10 h-72 shrink-0 sm:h-48 lg:h-36 lg:[@media(min-height:850px)]:h-50">
            {open ? <Sheet key={open.id} offer={open} view={view} camp={camp} onBuy={take} /> : <p className="text-pretty">{t.shop.odds}</p>}
          </Paper>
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
  if (o.kind === "shard") return <span className={`flex items-center justify-center ${className}`}><Shard big /></span>;
  return <img src={o.kind === "jewel" ? jewelIcon(jewel(o.key)!) : o.kind === "flair" ? flairIcon(o.key) : lookIcon(cosmetic(o.key)!)} alt="" className={`pixelated ${className}`} />;
}
function OfferName({ offer: o, best }: { offer: Offer; best: number }) {
  const t = useT(IDLE);
  return o.kind === "gear" ? <ItemName item={{ ...gearOf(o, best), uid: 0 }} /> : <>{o.kind === "shard" ? t.ore.shard : o.kind === "jewel" ? t.jewels[o.key] : o.kind === "flair" ? t.flair[o.key] : t.looks[o.key]}</>;
}

function OfferCard({ offer: o, best, why, on, onClick }: { offer: Offer; best: number; why: ReturnType<typeof refusal>; on: boolean; onClick: () => void }) {
  const t = useT(IDLE), locale = useLocale(), tier = rankTier(o.rank), gone = why === "bought" || why === "owned";
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawNiche(g, box.w, box.h, time, { tint: tier.c, rank: o.rank, on, gone, calm }), [tier.c, o.rank, on, gone]);
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="relative isolate flex min-h-52 w-full min-w-0 cursor-pointer flex-col text-center transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 lg:min-h-38">
      <Texture draw={draw} />
      <span className="absolute top-3 left-4 text-shadow-pixel max-sm:sr-only" style={{ color: `color-mix(in oklab, ${tier.c} 55%, var(--color-dl-text))` }}>{tier.name}</span>
      {/* a peça pousa no pedestal do desenho */}
      <span className="flex flex-1 items-end justify-center pb-3"><OfferIcon offer={o} best={best} className={`size-18 max-w-none lg:size-14 lg:[@media(min-height:1000px)]:size-18 ${gone ? "opacity-35 grayscale" : o.rank >= 4 ? "pixel-hover" : ""}`} /></span>
      <span className="flex shrink-0 flex-col items-center justify-center px-2 pt-1" style={{ height: PLANK * GRAIN }}>
        <span className="text-balance text-shadow-pixel"><OfferName offer={o} best={best} /></span>
        <span className={`flex items-center gap-1.5 text-shadow-pixel ${gone ? "text-px-dim" : why === "poor" ? "text-px-apple-light" : "text-px-soul"}`}>{why === "bought" ? t.shop.bought : why === "owned" ? t.shop.owned : <><Soul />{o.price.toLocaleString(locale)}</>}</span>
      </span>
    </button>
  );
}

function Sheet({ offer: o, view, camp, onBuy }: { offer: Offer; view: View; camp: boolean; onBuy: () => void }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view, tier = rankTier(o.rank), why = refusal(save, o), gem = o.kind === "jewel" ? jewel(o.key)! : null, item = o.kind === "gear" ? { ...gearOf(o, save.best), uid: 0 } : null;
  const relic = item ? relicOf(item) : null, set = item && setOf(item);
  const kind = gem ? t.shop.kinds.jewel[gem.slot] : item ? `${t.shop.kinds.gear}, ${t.slots[slotOf(item)].toLocaleLowerCase(locale)}` : o.kind === "shard" ? t.forge.tab : o.kind === "flair" ? t.shop.kinds.flair[flair(o.key)!.kind] : t.shop.kinds.look;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain sm:h-full">
        <h3 className="font-pixel-display text-pixel-title text-balance" style={nameOnPaper(tier.c)}><OfferName offer={o} best={save.best} /></h3>
        <p className="text-px-paper-dim">{kind}, {tier.name}</p>
        {o.rank === 5 && o.kind !== "shard" && <LegendTag />}
        {item ? <>
          <p className="flex flex-wrap gap-x-4 empty:hidden"><ItemBonus item={item} /></p>
          <p className="text-pretty">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p>
        </> : <p className="text-pretty">{gem ? <JewelEffect jewel={gem} /> : o.kind === "look" ? <LookPerks look={cosmetic(o.key)!} /> : o.kind === "flair" ? t.studio.hint[flair(o.key)!.kind] : t.forge.shopShard}</p>}
        {why === "bought" && o.kind === "flair" && <p className="text-pretty text-px-apple-dark">{t.studio.saved}</p>}
        {why === "bought" && !camp && o.kind !== "shard" && o.kind !== "flair" && <p className="text-pretty text-px-apple-dark">{t.shop.wearLater}</p>}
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
    <div role="group" aria-label={t.title} className="flex flex-wrap items-center gap-3 border-2 border-dashed border-px-apple-light bg-px-ink p-3 lg:absolute lg:top-3 lg:left-3 lg:z-10 lg:max-w-[40%]">
      <PixelButton onClick={() => game.devShop()}>{t.restock}</PixelButton>
      <PixelButton onClick={() => game.devShop(1_000_000)}>{t.souls}</PixelButton>
      <PixelButton onClick={() => game.devUnlock()}>{t.unlock}</PixelButton>
      <span className="text-px-dim">{t.note}</span>
    </div>
  );
}

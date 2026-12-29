import { useCallback, useEffect, useRef } from "react";
import { useT } from "../../lib/i18n";
import type { View } from "../../lib/idle/game";
import { drawOutcome, type Outcome } from "../../lib/idle/outcomeArt";
import { bigBoss, bigEvery } from "../../lib/idle/engine";
import { PARK, PLACES } from "../../lib/idle/places";
import { drawPostcard, POSTCARD } from "../../lib/idle/postcard";
import type { HeroSkin } from "../../lib/idle/render";
import { cosmetic } from "../../lib/idle/cosmetics";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE, bossName } from "../../lib/idle/text";
import { lookTier, rarityOf, slotFrame } from "../../lib/idle/view";
import { ItemIcon, ItemName, PixelButton } from "./pixel";
import { usePixelScene, type SceneBox } from "./usePixelScene";
import { WoodPanel } from "./WoodDialog";

/** O retrato do fim da luta: só enfeite, o texto ao lado diz tudo. */
export function OutcomeArt({ place, how, skins, foe, className = "" }: Outcome & { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), { key, tier, captain } = foe ?? {};
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => drawOutcome(g, box.w, box.h, t, calm, { place, how, skins, ...(key && tier && { foe: { key, tier, captain } }) }), [place, how, skins, key, tier, captain]);
  const { box } = usePixelScene(ref, 0, 2, draw);
  return <div aria-hidden className={`relative overflow-hidden bg-px-ink ${className}`}><canvas ref={ref} width={box?.w} height={box?.h} className="absolute inset-0 size-full pixelated" /></div>;
}

const Skull = ({ on }: { on: boolean }) => <svg viewBox="0 0 7 7" aria-hidden className={`size-5.25 shrink-0 ${on ? "fill-px-gold" : "fill-px-rim"}`} shapeRendering="crispEdges"><path d="M1 0h5v1h1v3H6v1H5v2H2V5H1V4H0V1h1zM1 2v1h2V2zm3 0v1h2V2z" fillRule="evenodd" /></svg>;

/** Até onde o time chegou no local, com um risco em cada chefão do caminho. No infinito, conta só até o próximo. */
export function Road({ place, to }: { place: number; to: number }) {
  const t = useT(IDLE), { waves, endless } = PLACES[place], every = bigEvery(place);
  const end = endless ? Math.ceil(Math.max(1, to) / every) * every : waves, from = endless ? end - every : 0, share = Math.min(1, (to - from) / (end - from)), mark = Math.min(end, Math.ceil(Math.max(1, to) / every) * every), left = mark - to;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-dl-text">{t.map.reached(to, endless ? 0 : waves)}</p>
      <div aria-hidden className="flex items-center gap-3">
        <span className="relative h-3 flex-1 bg-px-ink"><span className="block h-full origin-left bg-px-gold" style={{ transform: `scaleX(${share})` }} />
          {Array.from({ length: Math.ceil((end - from) / every) - 1 }, (_, i) => <span key={i} className="absolute inset-y-0 w-0.75 bg-px-rim" style={{ left: `${(((i + 1) * every) / (end - from)) * 100}%` }} />)}
        </span>
        <Skull on={to >= end} />
      </div>
      <p className="text-pretty text-px-dim">{left > 0 ? t.outcome.missing(t.waves(left), bossName(t, bigBoss(place, mark))) : t.outcome.facing}</p>
    </div>
  );
}

/** O próximo local, em miniatura. */
function Ahead({ place }: { place: number }) {
  const ref = useRef<HTMLCanvasElement>(null), { w, h } = POSTCARD.small;
  useEffect(() => { const g = ref.current?.getContext("2d"); if (g) drawPostcard(g, w, h, place, { open: true, seen: false }); }, [place, w, h]);
  return <canvas ref={ref} width={w} height={h} aria-hidden className="w-36 shrink-0 pixel-slot pixelated" />;
}

/** O chefão do local caiu com a pessoa olhando: a luta espera alguns segundos antes de seguir viagem. */
export function VictoryPanel({ victory, skins, onGo, onHome }: { victory: NonNullable<View["victory"]>; skins: HeroSkin[]; onGo: () => void; onHome: () => void }) {
  const t = useT(IDLE), o = t.outcome, { place, next, first, items, looks, left } = victory, { scene, boss } = PLACES[place], name = t.scenes[PLACES[next].scene];
  return (
    <WoodPanel className="xl:max-h-full" aria-label={o.won(t.scenes[scene])} title={o.won(t.scenes[scene])} aside={<p className="text-px-gold">{t.hunt.victory(bossName(t, boss))}</p>}
      foot={<div className="flex shrink-0 flex-wrap items-center gap-4"><PixelButton gold className="px-5" onClick={onGo}>{o.go}</PixelButton><PixelButton className="px-5" onClick={onHome}>{t.home.go}</PixelButton><p className="text-pretty text-px-dim"><span aria-hidden>{o.soon(left)}</span><span className="sr-only">{o.alone}</span></p></div>}>
      <OutcomeArt place={place} how="won" skins={skins} foe={{ key: boss, tier: 3 }} className="h-48 sm:h-56" />
      <p role="status" className="sr-only">{o.won(t.scenes[scene])}</p>
      <div className="grid gap-5 @2xl:grid-cols-2">
        <div className="flex min-w-0 items-start gap-4">
          <Ahead place={next} />
          <div className="flex min-w-0 flex-col gap-1"><p className="text-px-gold">{first && next === place && place === PARK ? o.finish : next === place ? o.again : first ? o.fresh : o.next}</p><p className="text-pretty text-dl-text">{name}</p><p className="text-px-dim">{t.map.waves(PLACES[next].waves)}</p></div>
        </div>
        {items.length + looks.length > 0 && (
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-px-dim">{o.drops}</h3>
            <ul className="flex flex-col gap-3">
              {looks.map((key) => { const look = cosmetic(key)!, tier = lookTier(look); return <li key={key} className="flex min-w-0 items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(tier.c)}><img src={lookIcon(look)} alt="" className="size-11 max-w-none pixelated" /></span><span className="truncate" style={{ color: tier.c }}>{t.looks[key]}</span></li>; })}
              {items.map((item) => { const tier = rarityOf(item.rarity); return <li key={item.uid} className="flex min-w-0 items-center gap-3"><span className="flex size-11 shrink-0 items-center justify-center pixel-slot" {...slotFrame(tier.c)}><ItemIcon item={item} className="size-9" /></span><span className="flex min-w-0 flex-col"><span className="truncate" style={{ color: tier.c }}><ItemName item={item} /></span><span className="truncate text-px-dim">{tier.name}</span></span></li>; })}
            </ul>
          </div>
        )}
      </div>
    </WoodPanel>
  );
}

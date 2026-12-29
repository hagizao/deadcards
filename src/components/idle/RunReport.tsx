import { useMemo } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Tally } from "../../lib/idle/engine";
import type { HeroInfo, View } from "../../lib/idle/game";
import { equipBest } from "../../lib/idle/save";
import { isBig, isRare, type FamilyKey } from "../../lib/idle/foes";
import { flair } from "../../lib/idle/flair";
import { flairIcon } from "../../lib/idle/flairArt";
import { heroFace, short, type HeroSkin } from "../../lib/idle/render";
import { PLACES, placeAt } from "../../lib/idle/places";
import { LOAN } from "../../lib/idle/loanText";
import { IDLE, bossName, runSpot } from "../../lib/idle/text";
import { cosmetic } from "../../lib/idle/cosmetics";
import { lookIcon } from "../../lib/idle/sprites";
import { lookTier, rankTier, rarityOf, slotFrame } from "../../lib/idle/view";
import { usePrefs } from "../../lib/idle/prefs";
import { askNotify, useNotifyPermission } from "./useFallAlert";
import { ItemIcon, ItemName, PixelButton, Shard, Soul } from "./pixel";
import { OutcomeArt, Road } from "./Outcome";
import { WoodPanel } from "./WoodDialog";

const COLUMNS = [["dealt", "bg-px-apple"], ["healed", "bg-emerald-500"], ["taken", "bg-px-rim"]] as const;
const clock = (s: number) => { const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h}h ${String(m % 60).padStart(2, "0")}min` : m ? `${m}min ${String(Math.floor(s % 60)).padStart(2, "0")}s` : `${Math.floor(s)}s`; };

const Crown = () => <svg viewBox="0 0 9 7" aria-hidden className="h-3.5 w-4.5 shrink-0 fill-px-gold" shapeRendering="crispEdges"><path d="M0 1h1v1h1v1h1V2h1V0h1v2h1v1h1V2h1V1h1v6H0z" /></svg>;

/** O que aconteceu na run, quando o time cai: quanto rendeu, o que cada herói fez e os melhores achados. */
export function RunReport({ view, skins, names, points, heroes, onPoints, onGear, onHome, onAgain, onBuild }: { /** O empréstimo acabou: em vez de lutar de novo, a pessoa monta o time dela. */ onBuild?: () => void; view: View; /** Pontos de habilidade livres. */ points: number; heroes: HeroInfo[]; onPoints: () => void; onGear: () => void; skins: HeroSkin[]; names: string[]; onHome: () => void; onAgain: () => void }) {
  const t = useT(IDLE), r = t.report, loan = useT(LOAN);
  const locale = useLocale();
  const { run, seconds } = view, finds = run.finds ?? [], at = runSpot(t, run);
  const tally = names.map((_, i): Tally => view.tally[i] ?? { dealt: 0, healed: 0, taken: 0, kills: 0 });
  const most = { dealt: Math.max(...tally.map((h) => h.dealt)), healed: Math.max(...tally.map((h) => h.healed)), taken: Math.max(...tally.map((h) => h.taken)) };
  const facts = [
    [r.souls, `+${(run.souls - (run.lost ?? 0)).toLocaleString(locale)}`, "text-px-soul"], [r.items, run.items.toLocaleString(locale), "text-dl-text"],
    [r.kills, tally.reduce((a, h) => a + h.kills, 0).toLocaleString(locale), "text-dl-text"], [r.time, clock(seconds), "text-dl-text"],
  ] as const;
  const ups = names.map((_, i) => { const from = run.from?.[i], to = run.now?.[i]; return from && to && to > from ? ([from, to] as const) : null; });
  // só anima quem ficou perto: dizer que faltaram 200 ondas não ajuda
  const close = !run.record && !run.quit && view.goal?.kind === "record" && view.goal.left <= Math.max(5, view.goal.at * 0.1);
  // quantas peças guardadas vencem as vestidas
  const { save } = view, better = useMemo(() => { const worn = new Set(save.gear.flatMap((g) => Object.values(g).map((i) => i.uid))); return equipBest(save, heroes).gear.flatMap((g) => Object.values(g)).filter((i) => !worn.has(i.uid)).length; }, [save, heroes]);
  // capitão e inimigo comum têm o nome da família
  const foeName = (key: string) => (isBig(key) ? t.bosses[key] : isRare(key) ? r.rare[key] : t.families[key as FamilyKey]);
  const allowed = useNotifyPermission(), { alert } = usePrefs();
  const foot = (
    <div className="flex shrink-0 flex-wrap items-center gap-4">
      {onBuild && <PixelButton gold className="px-5" onClick={onBuild}>{loan.build}</PixelButton>}
      <PixelButton gold={!onBuild} className="px-5" onClick={onHome}>{t.home.go}</PixelButton>
      {!onBuild && <PixelButton className="px-5" onClick={onAgain}>{t.home.again}</PixelButton>}
      {better > 0 && <PixelButton onClick={onGear}>{r.gear(better)}</PixelButton>}
      {points > 0 && <PixelButton onClick={onPoints}>{r.points(points)}</PixelButton>}
    </div>
  );
  return (
    <WoodPanel foot={foot} className="xl:max-h-full" aria-label={r.title} title={run.won ? t.hunt.victory(bossName(t, PLACES[run.place].boss)) : run.quit ? t.quit(at) : t.fell(at)} aside={run.shard ? <p className="flex items-center gap-3 text-px-gold"><Shard />{t.hunt.shard}</p> : run.opened !== undefined ? <p className="text-px-gold">{t.map.opened(t.scenes[PLACES[run.opened].scene])}</p> : (run.record || run.bossDown > 0) && <p className="text-px-gold">{run.record ? t.record : t.bossDown}</p>}>

      {onBuild && <p className="text-pretty text-px-gold">{loan.over}</p>}
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @3xl:gap-6">
        <OutcomeArt place={placeAt(run.place, run.to)} how={run.won ? "won" : run.quit ? "quit" : "fell"} skins={skins} foe={run.won ? { key: PLACES[run.place].boss, tier: 3 } : run.by && { key: run.by.key, tier: run.by.tier ?? 3, captain: run.by.captain }} className="h-44 xl:h-36" />
        <div className="flex flex-col justify-center gap-4">
          {run.by && <p className="flex flex-col text-pretty text-px-apple-light">{r.by(foeName(run.by.key), run.by.skill && t.skills[run.by.skill])}{isBig(run.by.key) && <span className="text-px-dim">{r.left(Math.max(1, Math.round(run.by.left * 100)))}</span>}</p>}
          {!run.won && <Road place={run.place} to={run.to} />}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
        {facts.map(([name, value, color], i) => (
          <div key={name} className="flex flex-col">
            <dt className="text-px-dim">{name}</dt>
            <dd className={`flex items-center gap-1.5 ${color}`}>{i === 0 && <Soul />}{value}</dd>
            {i === 1 && !!run.scrapped && <dd className="text-px-dim">{t.tidy.scrapped(run.scrapped)}</dd>}
            {i === 0 && !!run.lost && <dd className="text-px-apple-light">{r.lost(run.lost.toLocaleString(locale))}</dd>}
          </div>
        ))}
      </dl>

      {(close || !!run.swapped) && <p className="text-pretty text-px-gold">{close && t.goal.missed(t.waves(view.goal!.left))} {!!run.swapped && t.tidy.swapped(run.swapped)}</p>}

      <div className="grid gap-4 border-t-2 border-px-rim pt-3 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] @3xl:gap-6">
      {view.tally.length > 0 && (
        <table className="w-full table-fixed self-start text-left">
          <thead className="text-px-dim">
            <tr><th scope="col" className="w-14 pt-3 font-normal sm:w-40"><span className="max-sm:sr-only">{r.hero}</span></th>{COLUMNS.map(([key]) => <th key={key} scope="col" className="pt-3 pl-3 align-bottom font-normal">{r[key]}</th>)}</tr>
          </thead>
          <tbody>
            {tally.map((h, i) => (
              <tr key={i}>
                <th scope="row" className="pt-2 font-normal">
                  <span className="flex items-center gap-3"><span className="shrink-0 pixel-slot" style={{ backgroundColor: `color-mix(in oklab, ${skins[i].ring} 55%, var(--color-px-well))` }}><img src={heroFace(skins[i])} alt="" className="h-12 w-10.5 pixelated" /></span><span className="flex min-w-0 flex-col max-sm:sr-only"><span className="truncate text-dl-text">{names[i]}</span>{ups[i] && <span className="text-px-gold" title={t.level.ups(ups[i][0], ups[i][1])}>{t.level.up(ups[i][1])}</span>}</span></span>
                </th>
                {COLUMNS.map(([key, bar]) => {
                  const top = h[key] > 0 && h[key] === most[key];
                  return (
                    <td key={key} className="pt-2 pl-3">
                      <span className={`flex items-center gap-1.5 ${top ? "text-px-gold" : "text-dl-text"}`}>{h[key] < 1e5 ? Math.round(h[key]).toLocaleString(locale) : short(h[key])}{top && <><Crown /><span className="sr-only">({r.top})</span></>}</span>
                      <span aria-hidden className="block h-2 bg-px-well"><span className={`block h-full origin-left ${bar}`} style={{ transform: `scaleX(${most[key] ? h[key] / most[key] : 0})` }} /></span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex min-w-0 flex-col gap-3">
      {!!run.looks?.length && (
        <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3 @3xl:first:border-t-0 @3xl:first:pt-0">
          <h3 className="text-px-gold">{t.look.found}</h3>
          <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2 @3xl:grid-cols-1">
            {run.looks.map(({ key, souls }, i) => { const look = cosmetic(key)!, tier = lookTier(look); return (
              <li key={i} className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(tier.c)}><img src={lookIcon(look)} alt="" className="size-11 max-w-none pixelated" /></span>
                <span className="flex min-w-0 flex-col"><span className="truncate" style={{ color: tier.c }}>{t.looks[key]}</span><span className="truncate text-px-dim">{souls ? t.look.again(souls.toLocaleString(locale)) : tier.name}</span></span>
              </li>
            ); })}
          </ul>
        </div>
      )}

      {!!run.flair?.length && (
        <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3 @3xl:first:border-t-0 @3xl:first:pt-0">
          <h3 className="text-px-gold">{t.studio.again}</h3>
          <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2 @3xl:grid-cols-1">
            {run.flair.map((id) => { const f = flair(id)!, tier = rankTier(f.rank); return (
              <li key={id} className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(tier.c)}><img src={flairIcon(id)} alt="" className="size-11 max-w-none pixelated" /></span>
                <span className="flex min-w-0 flex-col"><span className="truncate" style={{ color: tier.c }}>{t.flair[id]}</span><span className="truncate text-px-dim">{t.shop.kinds.flair[f.kind]}</span></span>
              </li>
            ); })}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-3 @3xl:first:border-t-0 @3xl:first:pt-0">
        <h3 className="text-px-dim">{r.finds}</h3>
        {finds.length ? (
          <ul className="grid gap-x-4 gap-y-3 sm:grid-cols-2 @3xl:grid-cols-1">
            {finds.map((item) => { const tier = rarityOf(item.rarity); return (
              <li key={item.uid} className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center pixel-slot" {...slotFrame(tier.c)}><ItemIcon item={item} className="size-9" /></span>
                <span className="flex min-w-0 flex-col"><span className="truncate" style={{ color: tier.c }}><ItemName item={item} /></span><span className="truncate text-px-dim">{tier.name}, {t.foundAt(item.wave).toLocaleLowerCase(locale)}</span></span>
              </li>
            ); })}
          </ul>
        ) : <p className="text-dl-text">{r.noFinds}</p>}
      </div>

      </div>
      </div>
      {alert && allowed === "default" && <div className="flex flex-col items-start gap-2 border-t-2 border-px-rim pt-3"><PixelButton onClick={askNotify}>{t.alert.ask}</PixelButton><p className="text-pretty text-px-dim">{t.alert.hint}</p></div>}
      {alert && allowed === "granted" && <p className="text-px-dim">{t.alert.asked}</p>}
    </WoodPanel>
  );
}

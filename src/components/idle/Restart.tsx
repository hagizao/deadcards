import { useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game } from "../../lib/idle/game";
import { RESTART, levelOf } from "../../lib/idle/level";
import { canRestart, restartCost, seedsNow, startOver, trainedOf, SEEDS_MAX, type Save } from "../../lib/idle/save";
import { claimAll } from "../../lib/idle/rewards";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, Soul } from "./pixel";
import { PixelDialog } from "./PixelDialog";

/** Semente da Macieira. */
export const Seed = () => <svg viewBox="0 0 9 11" aria-hidden className="h-5.5 w-4.5 shrink-0" shapeRendering="crispEdges"><path className="fill-px-ink" d="M4 0h2v1h1v1h1v2h1v4H8v2H7v1H2v-1H1V8H0V4h1V2h1V1h2z" /><path className="fill-[#94562e]" d="M4 1h1v1h2v2h1v4H7v2H2V8H1V4h1V2h2z" /><path className="fill-[#e0a35a]" d="M3 3h1v1H3v3H2V4h1z" /><path className="fill-[#8fe8a8]" d="M4 0h1v2H4z" /></svg>;

/** Recomeço da carta, na ficha da árvore: quantas sementes a conta tem e o botão, que antes de tudo mostra o que se perde. */
export function Restart({ game, card, name, save, camp }: { game: Game; card: string; name: string; save: Save; camp: boolean }) {
  const t = useT(IDLE).restart, [asking, setAsking] = useState(false), own = trainedOf(save, card), level = levelOf(own.xp), seeds = save.seeds ?? 0, locale = useLocale(), cost = restartCost(save, card), ready = canRestart(save, card), gain = seedsNow(save, card), price = cost ? <span className="flex items-center gap-2 text-px-soul"><Soul />{cost.toLocaleString(locale)}</span> : null;
  return (
    <div className="flex flex-col gap-3 border-t-2 border-px-rim pt-4 max-lg:order-4">
      <h3 className="flex flex-wrap items-center gap-x-3 text-px-dim"><Seed />{t.seeds(seeds, SEEDS_MAX)}{seeds > 0 && <span className="text-px-gold">{t.seedsHint(seeds)}</span>}</h3>
      {!!own.again && <p className="text-px-dim">{t.times(own.again)}</p>}
      <PixelButton disabled={!ready || !camp} onClick={() => setAsking(true)}>{cost ? t.early : t.open}{price}</PixelButton>
      {(!ready || !camp) && <p className="text-pretty text-px-dim">{ready ? t.busy : `${t.from(RESTART.from)}. ${cost === null ? t.tooSoon(RESTART.early) : t.poor((cost - save.souls).toLocaleString(locale))}`}</p>}
      {asking && (
        <PixelDialog title={t.title(name)} onClose={() => setAsking(false)}>
          {(close) => (
            <div className="flex flex-col gap-5">
              <List title={t.lose} color="text-px-apple-light" rows={t.loses(level)} />
              <List title={t.keep} color="text-dl-text" rows={t.keeps} />
              <div className="flex flex-col gap-1">
                <h3 className="flex items-center gap-3 text-px-gold"><Seed />{t.gain}</h3>
                <p className="text-pretty">{gain ? t.gains(gain, seeds + gain) : t.full}</p>
                {gain > 0 && !!cost && <p className="text-pretty text-px-dim">{t.more(RESTART.from, RESTART.top)}</p>}
              </div>
              <div className="flex flex-wrap gap-4">
                <PixelButton gold onClick={close}>{t.no}</PixelButton>
                <PixelButton onClick={() => { /* antes de o nível voltar, recebe as conquistas já alcançadas */ game.edit((s) => startOver(claimAll(s, Date.now()), card)); playSound("cosmetic"); close(); }}>{cost ? t.pay(cost.toLocaleString(locale)) : t.yes}</PixelButton>
              </div>
            </div>
          )}
        </PixelDialog>
      )}
    </div>
  );
}
const List = ({ title, color, rows }: { title: string; color: string; rows: string[] }) => <div className="flex flex-col gap-1"><h3 className={color}>{title}</h3><ul className="flex list-inside list-[square] flex-col">{rows.map((r) => <li key={r}>{r}</li>)}</ul></div>;

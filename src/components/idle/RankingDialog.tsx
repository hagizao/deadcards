import { useLocale, useT } from "../../lib/i18n";
import { RANK_TOP, type RankRow } from "../../lib/idle/fair";
import { weekEnd } from "../../lib/idle/goals";
import { MEDALS } from "../../lib/idle/hideoutArt";
import { spotLabel, spotOf } from "../../lib/idle/places";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, pixelBtn } from "./pixel";
import { countdown, useNow } from "./useNow";
import type { useRanking } from "./useRanking";
import { WoodDialog } from "./WoodDialog";

const DAY = 86_400_000;

/** Os dez melhores da semana, e quem está olhando logo embaixo quando não está entre eles. */
export function RankingDialog({ rank: { data, failed, load }, guest, onClose }: { rank: ReturnType<typeof useRanking>; guest: boolean; onClose: () => void }) {
  const t = useT(IDLE), r = t.rank, now = useNow(), left = weekEnd(now) - now;
  const me = data?.me;
  return (
    <WoodDialog title={r.title} aside={r.ends(left > DAY ? `${Math.floor(left / DAY)}d ${Math.floor((left % DAY) / 3_600_000)}h` : countdown(left))} onClose={onClose}>
      {!data ? (failed ? <div className="flex flex-col items-start gap-4"><p>{r.failed}</p><PixelButton onClick={load}>{r.again}</PixelButton></div> : <p role="status">{r.loading}</p>) : <>
        {data.top.length ? <ol className="flex flex-col gap-2">{data.top.map((row, i) => <Row key={i} place={i + 1} row={row} />)}</ol> : <p className="text-pretty">{r.empty}</p>}
        {me && me.place > RANK_TOP && <ol className="border-t-2 border-px-rim pt-5"><Row place={me.place} row={{ ...me, me: true }} /></ol>}
        {!me && !guest && data.top.length > 0 && <p className="text-px-gold">{r.out}</p>}
        {guest && <p className="flex flex-wrap items-center gap-4"><span>{r.guest}</span><a href="/login" className={`${pixelBtn} text-dl-text`}>{t.account.login}</a></p>}
      </>}
      <p className="text-pretty text-px-dim">{r.rule}</p>
    </WoodDialog>
  );
}

function Row({ place, row }: { place: number; row: RankRow }) {
  const idle = useT(IDLE), t = idle.rank, locale = useLocale(), { place: at, wave } = spotOf(row.wave), color = MEDALS[place - 1];
  return (
    <li className="flex min-h-12 items-center gap-2.5 px-3 pixel-slot sm:gap-4 sm:px-4" aria-current={row.me || undefined} style={{ "--px-edge": row.me ? "var(--color-px-soul)" : color, "--px-tint": row.me ? "var(--color-px-soul)" : color } as React.CSSProperties}>
      <span className="min-w-8 text-right font-pixel-display text-pixel-title sm:min-w-12" style={{ color }}>{place.toLocaleString(locale)}</span>
      {row.image ? <img src={row.image} alt="" referrerPolicy="no-referrer" className="size-8 shrink-0 max-sm:hidden" /> : <span aria-hidden className="size-8 shrink-0 bg-px-rim max-sm:hidden" />}
      <span className="min-w-0 flex-1 truncate">{row.name}{row.me && <span className="text-px-soul"> ({t.you.toLocaleLowerCase(locale)})</span>}</span>
      <span className="shrink-0 text-px-gold"><span className="sm:hidden">{spotLabel(row.wave)}</span><span className="max-sm:hidden">{idle.spot(at + 1, wave)}</span></span>
    </li>
  );
}

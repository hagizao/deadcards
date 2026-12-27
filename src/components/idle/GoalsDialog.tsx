import { useLocale, useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { MARKS, MARK_STEPS, contractPay, contractsOf, markPay, markReached, markValue, waiting, type Mark } from "../../lib/idle/goals";
import { claimContract, claimMark, markDue } from "../../lib/idle/rewards";
import { dayOf, nextStock } from "../../lib/idle/shop";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { PixelButton, Soul } from "./pixel";
import { Paper } from "./Texture";
import { countdown, useNow } from "./useNow";
import { WoodDialog } from "./WoodDialog";

/** Contratos do dia, em papel, e as conquistas embaixo. Abre também com o time lutando. */
export function GoalsDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), g = t.goals, locale = useLocale(), now = useNow(), { save } = view, day = dayOf(now), daily = save.daily?.day === day ? save.daily : null, ready = waiting(save, now);
  const n = (v: number) => v.toLocaleString(locale);
  return (
    <WoodDialog title={g.title} aside={g.resets(countdown(nextStock(now) - now))} onClose={onClose}>
      <section className="flex flex-col gap-4" aria-label={g.today}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-shadow-pixel">{g.today}</h3>
          <PixelButton gold disabled={!ready} onClick={() => { game.claim(); playSound("loot"); }}>{g.claimAll}</PixelButton>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3">
          {contractsOf(day).map((c, i) => {
            const did = daily?.count[i] ?? 0, paid = !!daily?.paid.includes(i), done = did >= c.goal;
            return (
              <li key={c.key} className="flex">
                <Paper quiet seal={paid ? "#7a6a58" : done ? "#3fae6a" : "#d9a040"} className={`w-full justify-between px-5! ${paid ? "brightness-75" : ""}`}>
                  <p className="text-pretty">{g.tasks[c.key](n(c.goal))}</p>
                  <div className="flex flex-col gap-2">
                    <Progress value={did} of={c.goal} label={g.tasks[c.key](n(c.goal))} />
                    <p className="flex flex-wrap items-center justify-between gap-x-2"><span className="text-px-paper-dim">{n(did)}/{n(c.goal)}</span><Pay souls={contractPay(c, save.best)} /></p>
                    {(paid || done) && <PixelButton gold disabled={paid} onClick={() => { game.tidy((s) => claimContract(s, i, Date.now())); playSound("loot"); }}>{paid ? g.paid : g.claim}</PixelButton>}
                  </div>
                </Paper>
              </li>
            );
          })}
        </ul>
        <p className="text-pretty text-px-dim">{g.note}</p>
      </section>

      <section className="flex flex-col gap-3 border-t-2 border-px-rim pt-5" aria-label={g.marks}>
        <h3 className="text-shadow-pixel">{g.marks}</h3>
        <ul className="flex flex-col gap-3">{MARKS.map((k) => <MarkRow key={k} game={game} view={view} mark={k} />)}</ul>
      </section>
    </WoodDialog>
  );
}

function MarkRow({ game, view, mark }: { game: Game; view: View; mark: Mark }) {
  const t = useT(IDLE), g = t.goals, locale = useLocale(), { save } = view, steps = MARK_STEPS[mark], reached = markReached(save, mark), got = save.marks?.[mark] ?? 0, due = markDue(save, mark);
  // com prêmio esperando, a linha mostra o degrau alcançado; senão, o próximo
  const at = Math.min(due ? reached - 1 : reached, steps.length - 1), over = got >= steps.length, value = markValue(save, mark), text = g.mark[mark](steps[at].toLocaleString(locale));
  return (
    <li className="flex min-h-17 flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2.5 pixel-slot" style={{ "--px-edge": due ? "var(--color-px-gold)" : undefined } as React.CSSProperties}>
      <div className="flex min-w-52 flex-1 flex-col gap-1.5 max-sm:min-w-full">
        <p className={over ? "text-px-dim" : ""}>{text}</p>
        <Progress dark value={value} of={steps[at]} label={text} />
      </div>
      <span aria-hidden className="flex gap-1 sm:w-28 sm:justify-end">{steps.map((s, i) => <span key={s} className={`h-3 w-1.5 ${i < got ? "bg-px-gold" : i < reached ? "bg-emerald-400" : "bg-px-rim/50"}`} />)}</span>
      <div className="flex justify-end max-sm:flex-1 sm:w-36">
        {over ? <span className="text-px-gold">{g.done}</span>
          : due ? <PixelButton gold label={`${g.claim}, ${text}`} onClick={() => { game.tidy((s) => claimMark(s, mark)); playSound("loot"); }}>+{due.toLocaleString(locale)}</PixelButton>
          : <span className="flex items-center gap-1.5 text-px-soul"><Soul />{markPay(mark, at).toLocaleString(locale)}</span>}
      </div>
    </li>
  );
}

/** As almas num papel claro: o verde da alma some nele, então vai num selo escuro. */
const Pay = ({ souls }: { souls: number }) => { const locale = useLocale(); return <span className="flex items-center gap-1.5 bg-px-ink px-2 text-px-soul"><Soul />{souls.toLocaleString(locale)}</span>; };

export function Progress({ value, of, label, dark }: { value: number; of: number; label: string; dark?: boolean }) {
  const share = Math.max(0, Math.min(1, value / of));
  return (
    <span role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={of} aria-valuenow={Math.min(of, Math.floor(value))} className={`block h-2.5 w-full ${dark ? "bg-px-well" : "bg-px-paper-dim/40"}`}>
      <span className={`block h-full origin-left ${share >= 1 ? "bg-emerald-500" : dark ? "bg-px-gold" : "bg-px-apple"}`} style={{ transform: `scaleX(${share})` }} />
    </span>
  );
}

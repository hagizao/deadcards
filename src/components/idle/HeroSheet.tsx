import { useEffect, useState, type ReactNode } from "react";
import { useLabel } from "../../lib/cards";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import { AID, lineup, type Unit } from "../../lib/idle/engine";
import { drawCabinet } from "../../lib/idle/furnitureArt";
import type { Game, View } from "../../lib/idle/game";
import { levelColor } from "../../lib/idle/level";
import { short, type HeroSkin } from "../../lib/idle/render";
import { heroSheet } from "../../lib/idle/sheet";
import { SPECIAL_TEXT } from "../../lib/idle/specialText";
import { IDLE } from "../../lib/idle/text";
import { JewelEffect } from "./Jewel";
import { Perks, PixelButton } from "./pixel";
import { legendsOn } from "../../lib/idle/view";
import { Stand } from "./TeamPanel";
import { Paper, Texture } from "./Texture";
import { LevelBar, LevelLeft } from "./TreeDialog";
import { useStageBox } from "./useStageBox";

const cabinet = (g: CanvasRenderingContext2D, box: { w: number; h: number }) => drawCabinet(g, box.w, box.h);

/**
 * Ficha de um herói: quanto bate, o que a ult faz e quanto aguenta. Na luta os números seguem com ela e entra o que ele já fez na run.
 * Com `squad`, é a ficha de quem está montando o time: o que só existe numa run fica de fora.
 */
export function HeroSheet({ game, view, slot, name, skin, level, xp, squad, onClose }: { squad?: Unit[]; game: Game; view: View; slot: number; name: string; skin: HeroSkin; /** Recruta não tem. */ level?: number; xp: number; onClose: () => void }) {
  const t = useT(IDLE), s = t.sheet, tell = useT(SPECIAL_TEXT), locale = useLocale(), label = useLabel();
  const [el, setEl] = useState<HTMLDialogElement | null>(null), box = useStageBox(true);
  useEffect(() => { el?.showModal(); }, [el]);
  const team = squad ?? lineup(game.getSim()), u = team.find((h) => h.slot === slot);
  if (!u) return null;
  const { attack, special, body, perks } = heroSheet(u, team);
  const num = (n: number) => (n < 100 ? n.toLocaleString(locale, { maximumFractionDigits: 1 }) : short(n));
  const pct = (n: number) => n.toLocaleString(locale, { style: "percent", maximumFractionDigits: 1 }), sec = (n: number) => t.seconds(n.toLocaleString(locale, { maximumFractionDigits: 1 }));
  const facts: [string, string | number | undefined][] = [
    [s.cooldown, sec(special.cooldown)], [s.all, special.all && num(special.all)], [s.one, special.one && (special.times > 1 ? `${s.times(special.times)}, ${num(special.one)}` : num(special.one))],
    [s.finish, special.finish && `×${special.finish.toLocaleString(locale)}`], [s.heal, special.heal && num(special.heal)], [special.worst ? s.worst : s.ward, special.ward && num(special.ward)], [s.drink, special.drink && num(special.drink)],
    [s.stun, special.stun && sec(special.stun)], [s.weak, special.weak && sec(special.weak)], [s.fury, special.fury && sec(special.fury)],
  ];
  // o número grande é o que a habilidade tem de principal
  const main = special.one ? [special.one * special.times, s.one] as const : special.all ? [special.all, s.all] as const : special.heal ? [special.heal, s.heal] as const : [special.ward ?? 0, special.worst ? s.worst : s.ward] as const;
  const lines = Math.max(...team.map((h) => h.line)) + 1, tally = view.tally[slot], look = Object.values(view.save.worn?.[slot] ?? {}).map((k) => cosmetic(k ?? "")).filter((c) => !!c);
  const job = u.role in s.jobs ? (u.role as keyof typeof s.jobs) : "Flex", helps = job !== "Carry" && job !== "OffCarry";
  const effects: [string, ReactNode][] = [
    [s.job(label(job)), `${s.jobs[job]({ command: pct(AID.command), shelter: pct(AID.shelter), taunt: sec(AID.taunt / 10), cover: pct(AID.cover) })}${helps ? ` ${s.noStack}` : ""}`],
    ...(u.set ? [[t.sets[u.set], t.setBonus[u.set]] as [string, ReactNode]] : []), ...(u.relic ? [[t.relics[u.relic], t.relicText[u.relic]] as [string, ReactNode]] : []),
    ...(u.talents ?? []).map((k): [string, ReactNode] => [t.talents[k][0], t.talents[k][1]]), ...(u.jewels ?? []).map((j): [string, ReactNode] => [t.jewels[j.key], <JewelEffect jewel={j} />]),
  ];
  const more = Object.keys(perks).length > 0;
  return (
    <dialog ref={setEl} onClose={onClose} aria-label={name} data-loose={box && ""} style={box} className="m-auto max-h-[94dvh] w-[min(62rem,calc(100vw-1rem))] overflow-y-auto bg-px-ink p-0 font-pixel text-pixel text-dl-text pixel-tan backdrop:bg-black/70">
      <div className="relative isolate flex flex-col gap-4 px-5 py-6 sm:px-7">
        <Texture still draw={cabinet} />
        <header className="flex flex-wrap items-stretch gap-4 sm:flex-nowrap">
          <div className="relative isolate h-36 w-28 shrink-0 sm:w-36"><Stand skin={skin} down={u.dead} legends={legendsOn(view.save, slot)} /></div>
          <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 text-shadow-pixel">
            <h2 className="truncate font-pixel-display text-pixel-title text-px-gold" title={name}>{name}</h2>
            {level && <><p style={{ color: levelColor(level) }}>{t.level.name(level)}</p><div className="flex max-w-60 flex-col gap-1"><LevelBar xp={xp} thin /><LevelLeft xp={xp} /></div></>}
            <p className="text-px-dim">{s.place}: <span className="text-dl-text">{t.lines(u.line, lines)}</span></p>
            {u.dead && <p className="text-amber-200">{t.returnsIn(u.back)}</p>}
          </div>
          <PixelButton className="self-start max-sm:w-full" onClick={() => el?.close()}>{t.close}</PixelButton>
        </header>
        <div className="grid gap-4 lg:grid-cols-2">
          <Page title={s.attack} seal="#c04a34" big={num(attack.dps)} what={s.dps} notes={[s.mean, attack.area && s.area]}
            facts={[[s.hit, num(attack.hit)], [s.rate, num(attack.rate)], [s.crit, pct(attack.crit)], [s.critHit, num(attack.critHit)]]} />
          <Page title={s.special} seal="#7a5ac8" big={num(main[0])} what={main[1]} lead={tell.tell(special, { num, sec, pct })} notes={[tell.charge, u.melee && tell.rush, special.one && s.canCrit]} facts={facts.filter(([k]) => k !== main[1] || special.times > 1)} />
          <Page title={s.body} seal="#3f8f62" big={num(body.maxHp)} what={s.hp} facts={[[s.now, squad || u.dead ? undefined : num(Math.max(0, u.hp))], [s.holds, num(body.holds)], [s.cut, pct(body.cut)], [s.dodge, pct(body.dodge)], [s.shield, squad ? undefined : num(body.shield)]]} />
          {!squad && <Page title={s.run} seal="#d9a040" big={num(tally?.dealt ?? 0)} what={t.report.dealt} facts={[[t.report.healed, num(tally?.healed ?? 0)], [t.report.taken, num(tally?.taken ?? 0)], [s.kills, num(tally?.kills ?? 0)]]} />}
        </div>
        <Paper quiet seal="#4a78c8">
          <h3 className="font-pixel-display text-pixel-title">{s.effects}</h3>
          {!effects.length && !more ? <p className="text-px-paper-dim">{s.noEffects}</p> : (
            <dl className="grid gap-x-8 gap-y-3 lg:grid-cols-2">
              {effects.map(([k, v]) => <div key={k}><dt className="text-px-apple-dark">{k}</dt><dd className="text-pretty">{v}</dd></div>)}
              {more && <div><dt className="text-px-apple-dark">{[...look.map((c) => t.looks[c.key]), ...(u.talents?.length || !look.length ? [t.tree.title] : [])].join(", ")}</dt><dd className="text-pretty"><Perks perks={perks} /></dd></div>}
            </dl>
          )}
        </Paper>
      </div>
    </dialog>
  );
}

/** Uma folha da ficha: o número que mais importa em cima e os outros em linhas. */
function Page({ title, seal, big, what, facts, lead, notes = [] }: { /** O que ela faz, em frase. */ lead?: string; title: string; seal: string; big: string; what: string; facts: [string, string | number | undefined][]; notes?: (string | number | false | undefined)[] }) {
  return (
    <Paper quiet seal={seal} className="gap-2!">
      <h3 className="font-pixel-display text-pixel-title">{title}</h3>
      <p className="flex flex-wrap items-baseline gap-x-3"><span className="font-pixel-display text-pixel-hero text-px-apple-dark">{big}</span>{what}</p>
      {lead && <p className="text-pretty">{lead}</p>}
      <dl className="flex flex-col">
        {facts.map(([k, v]) => v !== undefined && v !== 0 && <div key={k} className="flex items-baseline justify-between gap-4"><dt className="text-px-paper-dim">{k}</dt><dd className="shrink-0 text-right">{v}</dd></div>)}
      </dl>
      {notes.map((n) => n && <p key={n} className="text-pretty text-px-paper-dim">{n}</p>)}
    </Paper>
  );
}

import type { ReactNode } from "react";
import { useLabel } from "../../lib/cards";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import { AID, lineup, type Unit } from "../../lib/idle/engine";
import type { Game, View } from "../../lib/idle/game";
import { levelColor } from "../../lib/idle/level";
import { short, type HeroSkin } from "../../lib/idle/render";
import { heroSheet } from "../../lib/idle/sheet";
import { SPECIAL_TEXT } from "../../lib/idle/specialText";
import { IDLE } from "../../lib/idle/text";
import { RELIC_RANK, type SetKey } from "../../lib/idle/items";
import { Rich } from "./Effect";
import { FullDialog } from "./FullDialog";
import { JewelEffect } from "./Jewel";
import { Perks } from "./pixel";
import { legendsOn } from "../../lib/idle/view";
import { Stand } from "./TeamPanel";
import { Paper } from "./Texture";
import { LevelBar, LevelLeft } from "./TreeDialog";

/**
 * Ficha de um herói: quanto bate, o que a ult faz e quanto aguenta. Na luta os números seguem com ela e entra o que ele já fez na run.
 * Com `squad`, é a ficha de quem está montando o time: o que só existe numa run fica de fora.
 */
export function HeroSheet({ game, view, slot, name, skin, level, xp, squad, onClose }: { squad?: Unit[]; game: Game; view: View; slot: number; name: string; skin: HeroSkin; /** Recruta não tem. */ level?: number; xp: number; onClose: () => void }) {
  const t = useT(IDLE), s = t.sheet, tell = useT(SPECIAL_TEXT), locale = useLocale(), label = useLabel();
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
  const duty = `${s.jobs[job]({ command: pct(AID.command), shelter: pct(AID.shelter), taunt: sec(AID.taunt / 10), cover: pct(AID.cover) })}${helps ? ` ${s.noStack}` : ""}`;
  const effects: { name: string; text: ReactNode; legend?: boolean }[] = [
    ...(u.set ? [{ name: t.effect.set(t.sets[u.set]), text: <Rich>{t.setBonus[u.set]}</Rich> }] : []), ...(u.legends ?? []).map((k) => { const [set, at] = k.split(":") as [SetKey, "head"]; return { name: t.pieces[set][at][5], text: <Rich>{t.legendText[k]}</Rich>, legend: true }; }),
    ...(u.relic ? [{ name: t.relics[u.relic], text: <Rich>{t.relicText[u.relic]}</Rich>, legend: RELIC_RANK[u.relic] === 5 }] : []),
    ...(u.talents ?? []).map((k) => ({ name: t.talents[k][0], text: t.talents[k][1] })), ...(u.jewels ?? []).map((j) => ({ name: t.jewels[j.key], text: <JewelEffect jewel={j} />, legend: j.rank === 5 })),
    ...(Object.keys(perks).length ? [{ name: [...look.map((c) => t.looks[c.key]), ...(u.talents?.length || !look.length ? [t.tree.title] : [])].join(", "), text: <Perks perks={perks} /> }] : []),
  ];
  // comparado com o time: a barra cheia é o maior dos três
  const sheets = team.map((h) => heroSheet(h, team)), share = (of: (x: ReturnType<typeof heroSheet>) => number, v: number) => v / Math.max(1, ...sheets.map(of));
  const who = <>
    <p className="flex flex-wrap justify-between gap-x-4"><span className="text-px-gold">{label(job)}</span><span className="text-px-dim">{t.lines(u.line, lines)}</span></p>
    {level && <div className="flex flex-col gap-1"><LevelBar xp={xp} /><p className="flex flex-wrap justify-between gap-x-3"><span style={{ color: levelColor(level) }}>{t.level.name(level)}</span><LevelLeft xp={xp} /></p></div>}
    {u.dead && <p className="text-amber-200">{t.returnsIn(u.back)}</p>}
  </>;
  return (
    <FullDialog title={name} rest onClose={onClose} side={<>
      <div className="relative isolate min-h-72 flex-1"><Stand skin={skin} down={u.dead} legends={legendsOn(view.save, slot)} /></div>
      <div className="flex flex-col gap-3 text-shadow-pixel">{who}</div>
      <p className="bg-px-ink/80 px-4 py-3 text-pretty">{duty}</p>
    </>}>
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
        <div className="flex flex-col gap-3 lg:hidden">
          <div className="relative isolate h-60"><Stand skin={skin} down={u.dead} legends={legendsOn(view.save, slot)} /></div>
          <div className="flex flex-col gap-2 text-shadow-pixel">{who}</div>
          <p className="bg-px-ink/80 px-4 py-3 text-pretty">{duty}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Page title={s.attack} seal="#c04a34" icon={ICONS.attack} big={num(attack.dps)} what={s.dps} share={share((x) => x.attack.dps, attack.dps)} note={attack.area && s.area}
            facts={[[s.hit, num(attack.hit)], [s.rate, num(attack.rate)], [s.crit, pct(attack.crit)], [s.critHit, num(attack.critHit)]]} />
          <Page title={s.body} seal="#3f8f62" icon={ICONS.body} big={num(body.maxHp)} what={s.hp} share={share((x) => x.body.maxHp, body.maxHp)}
            facts={[[s.now, squad || u.dead ? undefined : num(Math.max(0, u.hp))], [s.holds, num(body.holds)], [s.cut, pct(body.cut)], [s.dodge, pct(body.dodge)], [s.shield, squad ? undefined : num(body.shield)]]} />
          <Page wide title={s.special} seal="#7a5ac8" icon={ICONS.special} big={num(main[0])} what={main[1]} lead={tell.tell(special, { num, sec, pct })} note={[tell.charge, u.melee && tell.rush].filter(Boolean).join(" ")} facts={facts.filter(([k]) => k !== main[1] || special.times > 1)} />
          {!squad && <Page wide title={s.run} seal="#d9a040" icon={ICONS.run} big={num(tally?.dealt ?? 0)} what={t.report.dealt} facts={[[t.report.healed, num(tally?.healed ?? 0)], [t.report.taken, num(tally?.taken ?? 0)], [s.kills, num(tally?.kills ?? 0)]]} />}
        </div>
        <section className="flex flex-col gap-3">
          <h3 className="font-pixel-display text-pixel-title text-px-gold text-shadow-pixel">{s.effects}</h3>
          {!effects.length ? <p className="text-px-dim">{s.noEffects}</p> : (
            <dl className="grid gap-3 md:grid-cols-2">
              {effects.map((e) => <div key={e.name} className={`flex flex-col gap-1 border-l-4 bg-px-ink/85 px-4 py-3 ${e.legend ? "border-white" : "border-px-gold"}`}><dt className={e.legend ? "text-white" : "text-px-gold"}>{e.name}</dt><dd className="text-pretty">{e.text}</dd></div>)}
            </dl>
          )}
        </section>
      </div>
    </FullDialog>
  );
}

const ICONS = {
  attack: "M9 0h3v3h-1v1h-1v1H9v1H8v1H7v1h1v1H7v1H6V9H5V8H4v1h1v1H4V9H3v1H2v1H1v1H0v-1h1v-1h1V9h1V8H2V7h1v1h1V7h1V6h1V5h1V4h1V3h1z", body: "M1 1h4V0h2v1h4v6h-1v2H9v1H8v1H7v1H5v-1H4v-1H3V9H2V7H1z",
  special: "M7 0h1v4h3v1h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3V8H1V7h1V6h1V5h1V4h1V3h1V1h1z", run: "M1 0h2v1h8v6H3v5H1z",
};
/** Uma folha da ficha: o número que mais importa grande, comparado com o time, e os outros em linhas. */
function Page({ title, seal, icon, big, what, facts, lead, note, share, wide }: { icon: string; /** Parte do maior valor do time, de 0 a 1. */ share?: number; /** Toma as duas colunas. */ wide?: boolean; /** O que ela faz, em frase. */ lead?: string; title: string; seal: string; big: string; what: string; facts: [string, string | number | undefined][]; note?: string | false }) {
  const t = useT(IDLE);
  return (
    <Paper quiet seal={seal} className={`gap-3! ${wide ? "md:col-span-2" : ""}`}>
      <div className="flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center bg-px-ink"><svg viewBox="0 0 12 12" aria-hidden className="size-9" fill={`color-mix(in oklab, ${seal} 70%, white)`} shapeRendering="crispEdges"><path d={icon} /></svg></span>
        <div className="min-w-0 flex-1"><h3>{title}</h3><p className="flex flex-wrap items-baseline gap-x-3"><span className="font-pixel-display text-pixel-hero text-px-apple-dark">{big}</span>{what}</p></div>
      </div>
      {share !== undefined && <div className="flex flex-col gap-1"><span aria-hidden className="block h-2 bg-px-paper-ink/25"><span className="block h-full origin-left" style={{ backgroundColor: seal, transform: `scaleX(${share})` }} /></span><p className="text-px-paper-dim">{share >= 0.999 ? t.sheet.top : t.sheet.share(Math.round(share * 100))}</p></div>}
      {lead && <p className="text-pretty">{lead}</p>}
      <dl className={`grid gap-x-8 ${wide ? "sm:grid-cols-2" : ""}`}>
        {facts.map(([k, v]) => v !== undefined && v !== 0 && <div key={k} className="flex items-baseline justify-between gap-4 border-b-2 border-dotted border-px-paper-dim/40 py-1"><dt>{k}</dt><dd className="shrink-0 text-right text-px-apple-dark">{v}</dd></div>)}
      </dl>
      {note && <p className="text-pretty text-px-paper-dim">{note}</p>}
    </Paper>
  );
}

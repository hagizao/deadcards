import { memo, useLayoutEffect, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Card } from "../Card";
import { SnapshotDataProvider } from "../../lib/data";
import { FixedLangProvider, strings, useT } from "../../lib/i18n";
import { getPlayerOvr, STAT_KEYS } from "../../lib/cardKinds";
import type { Participant, StreamSnapshot } from "../../lib/streamer";
import type { Player } from "../../lib/types";

const S = strings({
  pt: { sides: ["Âmbar", "Safira"], none: "Sem carta vinculada", unknown: "Jogador não identificado", hero: "Herói não informado", comparison: "Comparação de atributos", attribute: "Atributo" },
  en: { sides: ["Amber", "Sapphire"], none: "No linked card", unknown: "Unidentified player", hero: "Hero unavailable", comparison: "Attribute comparison", attribute: "Attribute" },
  es: { sides: ["Ámbar", "Zafiro"], none: "Sin carta vinculada", unknown: "Jugador sin identificar", hero: "Héroe no disponible", comparison: "Comparación de atributos", attribute: "Atributo" },
});

function Tile({ player, participant, scale = 1 }: { player?: Player; participant?: Participant; scale?: number }) {
  const t = useT(S);
  return (
    <div className="relative shrink-0" style={{ width: 295 * scale, height: 430 * scale }} data-stream-card={player?.id ?? "neutral"}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `scale(${scale})`, width: 295 }}>
        {player ? <Card player={player} /> : (
          <div className="flex h-107.5 w-73.75 flex-col items-center justify-center gap-5 rounded-2xl bg-zinc-950/90 p-6 text-center">
            <strong className="text-2xl wrap-anywhere text-zinc-100">{participant?.name || t.unknown}</strong>
            <span className="text-xl wrap-anywhere text-zinc-300">{participant?.hero || (participant?.heroId != null ? `#${participant.heroId}` : t.hero)}</span>
            <span className="text-base text-zinc-400">{t.none}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function Comparison({ a, b }: { a: Player; b: Player }) {
  const t = useT(S);
  return (
    <table className="w-90 table-fixed rounded-xl bg-zinc-950/90 text-center text-xl">
      <caption className="sr-only">{t.comparison}</caption>
      <thead><tr><th className="p-3 wrap-break-word text-amber-hand">{a.name}</th><th className="p-2 text-sm text-zinc-400">{t.attribute}</th><th className="p-3 wrap-break-word text-sapphire">{b.name}</th></tr></thead>
      <tbody>{(["OVR", ...STAT_KEYS] as const).map((key) => {
        const av = key === "OVR" ? getPlayerOvr(a) : a.stats[key];
        const bv = key === "OVR" ? getPlayerOvr(b) : b.stats[key];
        return <tr key={key}><Difference value={av} other={bv} /><th className="p-2 text-base text-zinc-300">{key}</th><Difference value={bv} other={av} /></tr>;
      })}</tbody>
    </table>
  );
}
function Difference({ value, other }: { value: number; other: number }) {
  const diff = value - other;
  return <td className="p-2 font-bold text-white tabular-nums">{value} <span className={`text-sm ${diff > 0 ? "text-emerald-300" : diff < 0 ? "text-red-300" : "text-zinc-400"}`}>{diff === 0 ? "=" : `${diff > 0 ? "▲ +" : "▼ −"}${Math.abs(diff)}`}</span></td>;
}

function Scene({ snapshot }: { snapshot: StreamSnapshot }) {
  const { config: c, players } = snapshot;
  const t = useT(S);
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1920, height: 1080, contentWidth: 1, contentHeight: 1 });
  useLayoutEffect(() => {
    const measure = () => {
      if (!viewport.current || !content.current) return;
      const next = { width: viewport.current.clientWidth, height: viewport.current.clientHeight, contentWidth: content.current.offsetWidth, contentHeight: content.current.offsetHeight };
      setSize((old) => Object.keys(next).every((key) => next[key as keyof typeof next] === old[key as keyof typeof old]) ? old : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport.current!);
    observer.observe(content.current!);
    measure();
    return () => observer.disconnect();
  }, []);
  const scale = Math.min(c.scale / 100 * Math.min(size.width / 1920, size.height / 1080), size.width / size.contentWidth, size.height / size.contentHeight);
  const card = (id: string | null) => players.find((p) => p.id === id);
  const a = card(c.cards[0]), b = card(c.cards[1]);
  const sides = c.swap ? [1, 0] as const : [0, 1] as const;
  const focused = c.participants.find((p) => p.id === c.focusId);
  return (
    <div ref={viewport} className="stream-scene pointer-events-none relative size-full" data-animations={c.animations}>
      <div ref={content} className={`absolute flex w-max flex-col gap-6 ${c.mode === "match" && c.presentation === "focus" ? "p-48" : "p-32"}`} style={{
        transform: `scale(${scale})`, transformOrigin: "top left", left: Math.max(0, Math.min(size.width - size.contentWidth * scale, size.width * c.x / 100 - size.contentWidth * scale * (c.align === "start" ? 0 : c.align === "end" ? 1 : 0.5))),
        top: (size.height - size.contentHeight * scale) * c.y / 100, alignItems: c.align === "start" ? "flex-start" : c.align === "end" ? "flex-end" : "center",
      }}>
        {c.mode === "single" && a && <Tile player={a} />}
        {c.mode === "compare" && a && b && (
          <div className="flex items-center" style={{ gap: c.gap }}>
            <div className={c.orientation === "horizontal" ? "flex items-center" : "flex flex-col items-center"} style={{ gap: c.gap }}>
              <Tile player={a} />{c.orientation === "horizontal" && <Comparison a={a} b={b} />}<Tile player={b} />
            </div>
            {c.orientation === "vertical" && <Comparison a={a} b={b} />}
          </div>
        )}
        {c.mode === "match" && c.presentation === "focus" && focused && <Tile player={card(focused.cardId)} participant={focused} scale={1.5} />}
        {c.mode === "match" && c.presentation !== "focus" && (
          <div className={c.compact ? "flex" : "flex flex-col"} style={{ gap: c.gap * 2, alignItems: c.align === "start" ? "flex-start" : c.align === "end" ? "flex-end" : "center" }}>
            {sides.filter((side) => c.presentation === "both" || c.team === side).map((side) => (
              <div key={side} className="flex flex-col gap-4" data-stream-team={side}>
                <strong className={`font-display text-3xl tracking-widest uppercase ${side === 0 ? "text-amber-hand" : "text-sapphire"}`}>{t.sides[side]}</strong>
                <div className="flex" style={{ gap: c.gap }}>
                  {c.participants.filter((p) => p.team === side).map((p) => <Tile key={p.id} player={card(p.cardId)} participant={p} scale={c.compact && c.presentation === "both" ? 0.42 : 0.7} />)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Identical renderer for the confirmed preview and OBS. No interactive controls or sounds. */
export const Presentation = memo(function Presentation({ snapshot }: { snapshot: StreamSnapshot }) {
  return <FixedLangProvider lang={snapshot.config.lang}><SnapshotDataProvider data={snapshot}><MotionConfig reducedMotion="user"><Scene snapshot={snapshot} /></MotionConfig></SnapshotDataProvider></FixedLangProvider>;
});

import { useCallback, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import { FORGE, FORGEABLE, FORGE_GROUPS, UNVEILS, forge, forgeStop, forged, nextUnveil, openPieces, unveiled, type ForgeGroup, type Piece } from "../../lib/idle/forge";
import { drawForge } from "../../lib/idle/furnitureArt";
import type { Game, View } from "../../lib/idle/game";
import { SHARD_ODDS, relicOf, setOf, type Item } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel } from "../../lib/idle/jewels";
import { scoreAt, spotOf } from "../../lib/idle/places";
import { copiesOf, type Save } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { LEGEND, nameOnPaper, slotFrame } from "../../lib/idle/view";
import { Purse } from "./BulkDialog";
import { Copies, Lock } from "./ItemCell";
import { JewelEffect } from "./Jewel";
import { Iron, ItemBonus, ItemIcon, ItemName, LegendTag, LookPerks, PixelButton, Shard } from "./pixel";
import { Paper, Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";
import { WoodDialog } from "./WoodDialog";

const asItem = (def: string, best: number): Item => ({ uid: 0, def, rarity: "eternus", wave: Math.max(1, best), lvl: 0 });

/** A forja: o minério vira a peça lendária que a pessoa escolher. Funciona também com o time lutando, porque a peça só vai para o inventário. */
export function ForgeDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), f = t.forge, locale = useLocale(), { save } = view;
  // só no servidor local: ver a forja como quem ainda não tem peça nenhuma
  const [sealed, setSealed] = useState(false), seen: Save = sealed ? { ...save, jewels: [], looks: [], vault: [], bag: [], gear: [] } : save;
  const known = openPieces(seen), next = nextUnveil(seen);
  // abre na peça mais nova, que é o que a pessoa veio ver
  const [newest] = useState(() => unveiled(save).at(-1)), [done, setDone] = useState<string | null>(null);
  const [group, setGroup] = useState<ForgeGroup>(() => FORGE_GROUPS.find((g) => newest && FORGEABLE[g].includes(newest)) ?? "gear"), [chosen, setChosen] = useState<string | null>(newest?.id ?? null);
  const list = FORGEABLE[group].filter((p) => known.has(p.id)), shut = FORGEABLE[group].length - list.length;
  const open = list.find((p) => p.id === chosen), why = open && forgeStop(save, open);
  const shards = save.shards ?? 0, iron = save.iron ?? 0, hot = shards >= FORGE.shards && iron >= FORGE.iron;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawForge(g, box.w, box.h, calm ? 1 : time, Math.min(FORGE.shards, shards), hot), [shards, hot]);
  const make = () => { if (!open || why) return; game.tidy((s) => forge(s, open.id)); playSound("cosmetic"); setDone(open.id); };
  // as peças abrem por força alcançada; na tela, o lugar da jornada onde isso acontece
  const at = (curve: number) => { const spot = spotOf(scoreAt(curve)); return t.spot(spot.place + 1, spot.wave); };
  const odds = (rank: number) => SHARD_ODDS[rank].toLocaleString(locale);
  return (
    <WoodDialog wide title={f.title} aside={<Purse view={view} />} onClose={onClose}>
      {/* de um lado, o que falta; do outro, as peças, que são o que a pessoa veio ver */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="flex flex-col gap-4">
      <div className="relative isolate h-32 shrink-0"><Texture draw={draw} /></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Need icon={<Shard big />} name={t.ore.shards(FORGE.shards)} have={shards} need={FORGE.shards} />
        <Need icon={<Iron big />} name={t.ore.iron} have={iron} need={FORGE.iron} />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="flex items-center gap-3 text-px-gold">{next !== null && <Lock className="h-5 fill-px-gold" />}{f.open(known.size, UNVEILS.length)}</h3>
        <p className="text-pretty">{next === null ? f.all : f.next(at(next))}</p>
        {next !== null && <p className="text-pretty text-px-dim">{f.why}</p>}
        {import.meta.env.DEV && <div className="flex border-2 border-dashed border-px-apple-light p-3"><PixelButton pressed={sealed} onClick={() => setSealed(!sealed)}>{f.test}</PixelButton></div>}
      </div>
      <div className="flex flex-col gap-1"><h3 className="text-px-gold">{f.how}</h3><p className="text-pretty">{f.howText({ archon: odds(2), oracle: odds(3), ascendant: odds(4) })}</p></div>
      </div>
      <div className="flex flex-col gap-4 max-lg:order-first">
      <div role="group" aria-label={f.title} className="flex flex-wrap gap-3">{FORGE_GROUPS.map((g) => <PixelButton key={g} pressed={group === g} onClick={() => { setGroup(g); setChosen(null); setDone(null); }}>{f.groups[g]}</PixelButton>)}</div>
      <ul className="grid grid-cols-[repeat(auto-fill,4rem)] gap-3" aria-label={f.groups[group]}>
        {list.map((p) => { const on = p === open, mine = forged(save, p); return (
          <li key={p.id} className="flex">
            <button type="button" aria-pressed={on} onClick={() => { setChosen(p.id); setDone(null); }} {...slotFrame(LEGEND, on)}
              className={`flex size-16 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : ""}`}>
              <PieceIcon piece={p} className={mine ? "opacity-35 grayscale" : ""} /><span className="sr-only"><PieceName piece={p} />{mine && `, ${f.owned}`}</span>
            </button>
          </li>
        ); })}
        {Array.from({ length: shut }, (_, i) => <li key={`shut${i}`} className="flex size-16 items-center justify-center pixel-slot"><Lock className="h-7 fill-px-rim" /><span className="sr-only">{f.closed}</span></li>)}
      </ul>
      <Paper seal={LEGEND} className="shrink-0">
        {open ? <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="flex size-22 shrink-0 items-center justify-center overflow-hidden pixel-slot" {...slotFrame(LEGEND)}><PieceIcon piece={open} big /></span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="font-pixel-display text-pixel-title text-balance" style={nameOnPaper(LEGEND)}><PieceName piece={open} /></h3>
            <LegendTag />
            <PieceText piece={open} best={save.best} />
            {open.kind === "gear" && <p className="text-px-paper-dim">{copiesOf(save, open.def).all > 0 ? <Copies of={copiesOf(save, open.def)} /> : t.store.have(0)}</p>}
            {done === open.id && <p className="text-emerald-900">{f.made}</p>}
          </div>
          <PixelButton gold className="shrink-0 sm:min-w-44" disabled={!!why || view.paused} onClick={make}>{why === "owned" ? f.owned : why === "full" ? f.full : <>{f.make} <Shard />{FORGE.shards} <Iron />{FORGE.iron.toLocaleString(locale)}</>}</PixelButton>
        </div> : <p>{list.length ? f.pick : f.closed}</p>}
      </Paper>
      </div>
      </div>
    </WoodDialog>
  );
}

function Need({ icon, name, have, need }: { icon: React.ReactNode; name: string; have: number; need: number }) {
  const locale = useLocale(), ok = have >= need;
  return <p className="flex items-center gap-4 bg-px-well/70 px-4 py-3">{icon}<span className="flex min-w-0 flex-col"><span>{name}</span><span className={ok ? "text-px-gold" : "text-px-dim"}>{have.toLocaleString(locale)} / {need.toLocaleString(locale)}</span></span></p>;
}
export function PieceIcon({ piece: p, big, className = "" }: { piece: Piece; big?: boolean; className?: string }) {
  if (p.kind === "gear") return <ItemIcon item={asItem(p.def, 1)} className={`${big ? "size-18" : "size-13.5"} ${className}`} />;
  return <img src={p.kind === "jewel" ? jewelIcon(jewel(p.key)!) : lookIcon(cosmetic(p.key)!)} alt="" className={`${big ? "size-22" : "size-16"} max-w-none pixelated ${className}`} />;
}
export function PieceName({ piece: p }: { piece: Piece }) {
  const t = useT(IDLE);
  return p.kind === "gear" ? <ItemName item={asItem(p.def, 1)} /> : <>{p.kind === "jewel" ? t.jewels[p.key] : t.looks[p.key]}</>;
}
function PieceText({ piece: p, best }: { piece: Piece; best: number }) {
  const t = useT(IDLE);
  if (p.kind === "jewel") return <p className="text-pretty"><JewelEffect jewel={jewel(p.key)!} /></p>;
  if (p.kind === "look") return <p className="text-pretty"><LookPerks look={cosmetic(p.key)!} /></p>;
  const item = asItem(p.def, best), relic = relicOf(item), set = setOf(item);
  return <><p className="flex flex-wrap gap-x-4"><ItemBonus item={item} /></p><p className="text-pretty">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p></>;
}

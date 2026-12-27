import { useCallback, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import { cosmetic } from "../../lib/idle/cosmetics";
import { FORGE, FORGEABLE, FORGE_GROUPS, forge, forgeStop, forged, type ForgeGroup, type Piece } from "../../lib/idle/forge";
import { drawForge, onPaper } from "../../lib/idle/furnitureArt";
import type { Game, View } from "../../lib/idle/game";
import { SHARD_ODDS, relicOf, setOf, type Item } from "../../lib/idle/items";
import { jewelIcon } from "../../lib/idle/jewelArt";
import { jewel } from "../../lib/idle/jewels";
import { copiesOf } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { lookIcon } from "../../lib/idle/sprites";
import { IDLE } from "../../lib/idle/text";
import { rankTier } from "../../lib/idle/view";
import { Purse } from "./BulkDialog";
import { Copies } from "./ItemCell";
import { JewelEffect } from "./Jewel";
import { Iron, ItemBonus, ItemIcon, ItemName, LookPerks, PixelButton, Shard } from "./pixel";
import { Paper, Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";
import { WoodDialog } from "./WoodDialog";

const LEGEND = rankTier(5);
const asItem = (def: string, best: number): Item => ({ uid: 0, def, rarity: "eternus", wave: Math.max(1, best), lvl: 0 });

/** A forja: o minério vira a peça lendária que a pessoa escolher. Funciona também com o time lutando, porque a peça só vai para o inventário. */
export function ForgeDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), f = t.forge, locale = useLocale(), { save } = view;
  const [group, setGroup] = useState<ForgeGroup>("gear"), [chosen, setChosen] = useState<string | null>(null), [done, setDone] = useState<string | null>(null);
  const list = FORGEABLE[group], open = list.find((p) => p.id === chosen), why = open && forgeStop(save, open);
  const shards = save.shards ?? 0, iron = save.iron ?? 0, hot = shards >= FORGE.shards && iron >= FORGE.iron;
  const draw = useCallback((g: CanvasRenderingContext2D, box: SceneBox, time: number, calm: boolean) => drawForge(g, box.w, box.h, calm ? 1 : time, Math.min(FORGE.shards, shards), hot), [shards, hot]);
  const make = () => { if (!open || why) return; game.tidy((s) => forge(s, open.id)); playSound("cosmetic"); setDone(open.id); };
  const odds = (rank: number) => SHARD_ODDS[rank].toLocaleString(locale);
  return (
    <WoodDialog title={f.title} aside={<Purse view={view} />} onClose={onClose}>
      <div className="relative isolate h-40 shrink-0"><Texture draw={draw} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Need icon={<Shard big />} name={t.ore.shards(FORGE.shards)} have={shards} need={FORGE.shards} />
        <Need icon={<Iron big />} name={t.ore.iron} have={iron} need={FORGE.iron} />
      </div>
      <div role="group" aria-label={f.title} className="flex flex-wrap gap-3">{FORGE_GROUPS.map((g) => <PixelButton key={g} pressed={group === g} onClick={() => { setGroup(g); setChosen(null); setDone(null); }}>{f.groups[g]}</PixelButton>)}</div>
      <ul className="grid grid-cols-[repeat(auto-fill,4rem)] gap-3" aria-label={f.groups[group]}>
        {list.map((p) => { const on = p === open, mine = forged(save, p); return (
          <li key={p.id} className="flex">
            <button type="button" aria-pressed={on} onClick={() => { setChosen(p.id); setDone(null); }} style={{ "--px-edge": on ? "var(--color-dl-text)" : LEGEND.c, "--px-tint": LEGEND.c } as React.CSSProperties}
              className={`flex size-16 cursor-pointer items-center justify-center overflow-hidden pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 ${on ? "bg-px-face" : ""}`}>
              <PieceIcon piece={p} className={mine ? "opacity-35 grayscale" : ""} /><span className="sr-only"><PieceName piece={p} />{mine && `, ${f.owned}`}</span>
            </button>
          </li>
        ); })}
      </ul>
      <Paper seal={LEGEND.c} className="shrink-0">
        {open ? <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h3 className="font-pixel-display text-pixel-title text-balance" style={{ color: onPaper(LEGEND.c) }}><PieceName piece={open} /></h3>
            <PieceText piece={open} best={save.best} />
            {open.kind === "gear" && <p className="text-px-paper-dim">{copiesOf(save, open.def).all > 0 ? <Copies of={copiesOf(save, open.def)} /> : t.store.have(0)}</p>}
            {done === open.id && <p className="text-emerald-900">{f.made}</p>}
          </div>
          <PixelButton gold className="shrink-0 sm:min-w-44" disabled={!!why || view.paused} onClick={make}>{why === "owned" ? f.owned : why === "full" ? f.full : <>{f.make} <Shard />{FORGE.shards} <Iron />{FORGE.iron.toLocaleString(locale)}</>}</PixelButton>
        </div> : <p>{f.pick}</p>}
      </Paper>
      <div className="flex flex-col gap-1"><h3 className="text-px-gold">{f.how}</h3><p className="text-pretty">{f.howText({ archon: odds(2), oracle: odds(3), ascendant: odds(4) })}</p></div>
    </WoodDialog>
  );
}

function Need({ icon, name, have, need }: { icon: React.ReactNode; name: string; have: number; need: number }) {
  const locale = useLocale(), ok = have >= need;
  return <p className="flex items-center gap-4 bg-px-well/70 px-4 py-3">{icon}<span className="flex min-w-0 flex-col"><span>{name}</span><span className={ok ? "text-px-gold" : "text-px-dim"}>{have.toLocaleString(locale)} / {need.toLocaleString(locale)}</span></span></p>;
}
function PieceIcon({ piece: p, className }: { piece: Piece; className: string }) {
  if (p.kind === "gear") return <ItemIcon item={asItem(p.def, 1)} className={`size-13.5 ${className}`} />;
  return <img src={p.kind === "jewel" ? jewelIcon(jewel(p.key)!) : lookIcon(cosmetic(p.key)!)} alt="" className={`size-16 max-w-none pixelated ${className}`} />;
}
function PieceName({ piece: p }: { piece: Piece }) {
  const t = useT(IDLE);
  return p.kind === "gear" ? <ItemName item={asItem(p.def, 1)} /> : <>{p.kind === "jewel" ? t.jewels[p.key] : t.looks[p.key]}</>;
}
function PieceText({ piece: p, best }: { piece: Piece; best: number }) {
  const t = useT(IDLE);
  if (p.kind === "jewel") return <p className="text-pretty"><JewelEffect jewel={jewel(p.key)!} /></p>;
  if (p.kind === "look") return <p className="text-pretty"><LookPerks look={cosmetic(p.key)!} /></p>;
  const item = asItem(p.def, best), relic = relicOf(item), set = setOf(item);
  return <><p className="flex flex-wrap gap-x-4"><ItemBonus item={item} /></p><p className="text-pretty">{relic ? t.relicText[relic] : set && `${t.sets[set]}, ${t.setCount(3)}: ${t.setBonus[set]}`}</p><p className="text-px-paper-dim">{t.forge.strength(item.wave)}</p></>;
}

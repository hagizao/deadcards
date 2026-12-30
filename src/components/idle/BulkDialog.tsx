import { useId, useMemo, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { SLOTS, itemPower, rarityRank, sellValue, slotOf, type Item } from "../../lib/idle/items";
import { RULE_MAX, copies, outclassed, repeats, ruled, scrap, sell, smeltAll, stash, storedOf, twin, vaultOf } from "../../lib/idle/save";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { rankTier, rarityOf } from "../../lib/idle/view";
import { RARITY_KEYS } from "../../lib/rarityBands";
import { CELLS, ItemCell } from "./ItemCell";
import { Iron, PixelButton, Shard, Soul } from "./pixel";
import { WoodDialog } from "./WoodDialog";

/** No celular a fileira rola de lado, para a grade aparecer sem descer a tela. */
const ROW = "flex shrink-0 items-center gap-3 max-sm:overflow-x-auto max-sm:p-1 max-sm:*:shrink-0 sm:flex-wrap";
type Where = "all" | "bag" | "vault" | "chest";

/** Menu de seleção: marca quantos itens quiser, um a um ou por atalho, e vende ou desmancha todos de uma vez. */
export function BulkDialog({ game, view, chest, tidy, from = chest ? "chest" : "all", onClose }: { game: Game; view: View; /** Itens que acabaram de sair do baú. */ chest?: readonly number[]; from?: Where; /** Com as arrumações de um clique e a regra do que cai. */ tidy?: boolean; onClose: () => void }) {
  const t = useT(IDLE), b = t.bulk, locale = useLocale(), { save } = view;
  const [where, setWhere] = useState<Where>(from), [marked, setMarked] = useState<ReadonlySet<number>>(new Set());
  const list = useMemo(() => (where === "bag" ? save.bag : where === "vault" ? vaultOf(save) : where === "chest" ? storedOf(save).filter((i) => chest?.includes(i.uid)) : storedOf(save))
    .slice().sort((x, y) => rarityRank(x.rarity) - rarityRank(y.rarity) || SLOTS.indexOf(slotOf(x)) - SLOTS.indexOf(slotOf(y)) || x.def.localeCompare(y.def) || itemPower(x) - itemPower(y)), [save, where, chest]);
  const count = useMemo(() => copies(save), [save]), twice = useMemo(() => new Set(repeats(save).map((i) => i.uid)), [save]);
  // só vale o que está à vista: trocar o filtro não vende nada escondido
  const picked = list.filter((i) => marked.has(i.uid) && !i.lock), uids = picked.map((i) => i.uid), out = smeltAll(picked), legend = picked.filter((i) => i.rarity === "eternus").length;
  const mark = (test: (i: Item) => boolean) => setMarked(new Set(list.filter((i) => !i.lock && test(i)).map((i) => i.uid)));
  const act = (how: typeof sell) => { game.tidy((s) => how(s, uids)); playSound("loot"); setMarked(new Set()); };
  const n = (x: number) => x.toLocaleString(locale);
  return (
    <WoodDialog title={b.title} aside={<Purse view={view} />} onClose={onClose} foot={
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-sm:*:px-2!">
        <p role="status" className="flex basis-full flex-col text-pretty"><span className={picked.length ? "text-px-gold" : ""}>{picked.length ? b.picked(picked.length) : b.none}</span>{legend > 0 && <span className="text-amber-200">{b.rare}</span>}</p>
        <PixelButton className="sm:ml-auto" disabled={!uids.length} onClick={() => act(scrap)}>{b.scrap(uids.length)} <Soul />{n(out.souls)} <Iron />{n(out.iron)}{legend > 0 && <> <Shard />{legend}</>}</PixelButton>
        <PixelButton gold disabled={!uids.length} onClick={() => act(sell)}>{b.sell(uids.length)} <Soul />{n(picked.reduce((a, i) => a + sellValue(i), 0))}</PixelButton>
      </div>}>
      {tidy && <div className="flex flex-col gap-4 border-b-2 border-px-rim pb-5"><TidyUp game={game} view={view} /><AutoRule game={game} view={view} /></div>}
      <div role="group" aria-label={b.show} className={ROW}>
        <span className="text-px-dim">{b.show}</span>
        {(chest ? ["chest", "all", "bag", "vault"] as const : ["all", "bag", "vault"] as const).map((k) => <PixelButton key={k} pressed={where === k} onClick={() => setWhere(k)}>{b.where[k]}</PixelButton>)}
      </div>
      <div role="group" aria-label={b.quick} className={ROW}>
        <span className="text-px-dim">{b.quick}</span>
        <PixelButton onClick={() => mark((i) => twice.has(i.uid))}>{b.repeats}</PixelButton>
        {[0, 1, 2, 3].map((r) => <PixelButton key={r} onClick={() => mark((i) => rarityRank(i.rarity) <= r)}>{b.upTo(t.tier(rankTier(r)))}</PixelButton>)}
        <PixelButton onClick={() => setMarked(new Set())}>{b.clear}</PixelButton>
      </div>
      {list.length ? <ul className={CELLS} aria-label={b.where[where]}>
        {list.map((item) => { const on = marked.has(item.uid) && !item.lock; return (
          <ItemCell key={item.uid} item={item} on={on} count={count.get(twin(item))} disabled={item.lock} onClick={() => setMarked((m) => { const next = new Set(m); if (!next.delete(item.uid)) next.add(item.uid); return next; })}>
            {on && <svg viewBox="0 0 9 8" aria-hidden className="absolute -right-1 -bottom-1 h-6 bg-px-ink fill-px-gold p-0.5" shapeRendering="crispEdges"><path d="M7 0h2v2H8v1H7v1H6v1H5v1H4v1H2V6H1V5H0V3h2v1h1v1h1V4h1V3h1V2h1z" /></svg>}
          </ItemCell>
        ); })}
      </ul> : <p>{b.empty}</p>}
      <p className="text-pretty text-dl-text">{b.hint}</p>
    </WoodDialog>
  );
}

/** O que cai e já vira almas sozinho. Sem regra, o botão oferece o que perde para as três peças equipadas. */
function AutoRule({ game, view }: { game: Game; view: View }) {
  const t = useT(IDLE), id = useId(), { save } = view, rule = save.rule ?? 0, weak = storedOf(save).filter((i) => (rule ? ruled(save, i) : outclassed(save, i))).map((i) => i.uid);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1">{t.tidy.rule}
          <select value={rule} aria-describedby={id} onChange={(e) => { const n = Number(e.target.value); game.tidy((s) => ({ ...s, rule: n || undefined })); }} className="min-h-11 min-w-36 flex-1 cursor-pointer bg-px-well px-3 font-pixel text-pixel text-dl-text pixel-slot hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100">
            <option value={0}>{t.tidy.off}</option>
            {[...RARITY_KEYS].reverse().slice(0, RULE_MAX).map((k, i) => <option key={k} value={i + 1}>{t.tidy.upTo(t.tier(rarityOf(k)))}</option>)}
          </select>
        </label>
        {weak.length > 0 && <PixelButton onClick={() => game.tidy((s) => scrap(s, weak))}>{rule ? t.tidy.now(weak.length) : t.scrapWeak(weak.length)}</PixelButton>}
      </div>
      <p id={id} className="text-pretty text-px-dim">{t.tidy.ruleHint}</p>
    </div>
  );
}

/** As almas e os dois minérios da pessoa. */
export function Purse({ view }: { view: View }) {
  const t = useT(IDLE), locale = useLocale(), { save } = view;
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <span className="flex items-center gap-2 text-px-soul"><Soul /><span className="sr-only">{t.souls}</span>{save.souls.toLocaleString(locale)}</span>
      <span className="flex items-center gap-2" title={t.ore.iron}><Iron /><span className="sr-only">{t.ore.iron}</span>{(save.iron ?? 0).toLocaleString(locale)}</span>
      <span className="flex items-center gap-2" title={t.ore.shard}><Shard /><span className="sr-only">{t.ore.shard}</span>{save.shards ?? 0}</span>
    </span>
  );
}

/** Um clique manda a mochila para o inventário e desmancha os repetidos. Antes, mostra o que sai e o que vem. */
export function TidyUp({ game, view }: { game: Game; view: View }) {
  const s = useT(IDLE).store, locale = useLocale(), { save } = view, [asking, setAsking] = useState(false);
  const twice = asking ? repeats(save) : [], out = smeltAll(twice), idle = !save.bag.length && !repeats(save).length;
  const go = () => { game.tidy((x) => stash(scrap(x, repeats(x).map((i) => i.uid)))); playSound("loot"); setAsking(false); };
  if (!asking || idle) return <PixelButton disabled={idle} onClick={() => setAsking(true)}>{s.tidy}</PixelButton>;
  return (
    <div role="group" aria-label={s.tidy} className="flex w-full flex-col gap-3 bg-px-well p-4 font-pixel text-pixel text-dl-text">
      {twice.length ? <p className="flex flex-wrap items-center gap-x-3">{s.tidyAsk(twice.length)} <span className="flex items-center gap-2 text-px-soul"><Soul />{out.souls.toLocaleString(locale)}</span><span className="flex items-center gap-2"><Iron />{out.iron.toLocaleString(locale)}</span></p> : <p>{s.tidyNone}</p>}
      <p className="text-pretty text-px-dim">{s.tidyHint}</p>
      <div className="flex flex-wrap gap-4"><PixelButton gold onClick={go}>{s.yes}</PixelButton><PixelButton onClick={() => setAsking(false)}>{s.no}</PixelButton></div>
    </div>
  );
}

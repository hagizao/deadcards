import { useMemo, useState } from "react";
import { useT } from "../../lib/i18n";
import type { Game, View } from "../../lib/idle/game";
import { itemPower, type Item } from "../../lib/idle/items";
import { short } from "../../lib/idle/render";
import { bagRoom, copies, growPack, packCost, packLevel, packRoom, toggleLock, twin } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { BulkDialog, Purse, TidyUp } from "./BulkDialog";
import { CELLS, ItemCell } from "./ItemCell";
import { ItemSheet, Part } from "./ItemSheet";
import { PixelButton, Soul } from "./pixel";
import { WoodDialog } from "./WoodDialog";

/** Nível da mochila e o botão que a aumenta. */
export function PackLevel({ game, view }: { game: Game; view: View }) {
  const t = useT(IDLE), { save } = view, cost = packCost(save), level = packLevel(save);
  return cost === null ? <span className="text-px-gold">{t.pack.top}</span>
    : <PixelButton disabled={cost > save.souls} onClick={() => game.tidy(growPack)}>{t.pack.grow(packRoom(level + 1))} <Soul /><span className="text-px-soul">{short(cost)}</span></PixelButton>;
}

/** Lugares vazios da mochila. */
export const Spare = ({ n }: { n: number }) => <>{Array.from({ length: Math.max(0, n) }, (_, i) => <li key={`spare${i}`} aria-hidden className="aspect-square w-full opacity-45 pixel-slot" />)}</>;

/** A mochila aberta no meio da luta, que segue atrás: primeiro o que caiu nesta run, depois o que já estava lá. */
export function PackDialog({ game, view, onClose }: { game: Game; view: View; onClose: () => void }) {
  const t = useT(IDLE), p = t.pack, { save, run } = view, room = bagRoom(save);
  const [uid, setUid] = useState<number | null>(null), [bulk, setBulk] = useState(false);
  const best = (a: Item, b: Item) => itemPower(b) - itemPower(a), from = run.uid ?? Infinity;
  const fresh = save.bag.filter((i) => i.uid >= from).sort(best), older = save.bag.filter((i) => i.uid < from).sort(best), open = save.bag.find((i) => i.uid === uid);
  const count = useMemo(() => copies(save), [save]);
  const cell = (item: Item) => <ItemCell key={item.uid} item={item} on={item.uid === uid} count={count.get(twin(item))} onClick={() => setUid(item.uid === uid ? null : item.uid)} />;
  return (
    <WoodDialog title={p.title} aside={<Purse view={view} />} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="flex flex-col"><span className="text-px-gold">{p.level(packLevel(save))}</span><span className={save.bag.length >= room ? "text-amber-200" : ""}>{p.room(save.bag.length, room)}</span></p>
        <PackLevel game={game} view={view} />
      </div>
      <div className="flex flex-wrap gap-4"><TidyUp game={game} view={view} /><PixelButton disabled={!save.bag.length} onClick={() => setBulk(true)}>{t.bulk.open}</PixelButton></div>
      {open && (
        <ItemSheet item={open} save={save} camp={false} note={p.note} onLock={() => game.tidy((s) => toggleLock(s, open.uid))}>
          <Part game={game} item={open} />
        </ItemSheet>
      )}
      <section className="flex flex-col gap-3">
        <h3 className="text-px-gold">{p.fresh} ({fresh.length})</h3>
        {fresh.length ? <ul className={CELLS}>{fresh.map(cell)}</ul> : <p className="text-pretty">{p.empty}</p>}
      </section>
      {older.length > 0 && <section className="flex flex-col gap-3">
        <h3 className="text-px-dim">{p.older} ({older.length})</h3>
        <ul className={CELLS}>{older.map(cell)}</ul>
      </section>}
      {save.bag.length < room ? <section className="flex flex-col gap-3">
        <h3 className="text-px-dim">{p.free} ({room - save.bag.length})</h3>
        <ul className={CELLS} aria-hidden><Spare n={room - save.bag.length} /></ul>
      </section> : <p className="text-pretty text-amber-200">{p.full}</p>}
      {bulk && <BulkDialog game={game} view={view} from="bag" onClose={() => setBulk(false)} />}
    </WoodDialog>
  );
}

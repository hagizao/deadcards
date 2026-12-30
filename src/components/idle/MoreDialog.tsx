import type { ReactNode } from "react";
import { useT } from "../../lib/i18n";
import { CHEST_ITEMS } from "../../lib/idle/goals";
import { MENU } from "../../lib/idle/menuText";
import { NEWS } from "../../lib/idle/newsText";
import { IDLE } from "../../lib/idle/text";
import { ChestIcon, Gear, MiniIcon, News, Podium, Portrait } from "./DrawerTab";
import { PixelButton } from "./pixel";
import { WoodDialog } from "./WoodDialog";

export type MorePick = "news" | "rank" | "studio" | "chest" | "settings" | "mini";

/** Botão grande de menu: desenho em cima, nome embaixo e, quando há algo esperando, a linha dourada. */
export const Tile = ({ icon, label, note, on = !!note, disabled, onClick }: { icon: ReactNode; label: string; note?: string; on?: boolean; disabled?: boolean; onClick: () => void }) => (
  <PixelButton className="min-h-24 flex-col gap-1! py-2 disabled:brightness-60" disabled={disabled} onClick={onClick}><span className="flex h-10 items-center">{icon}</span><span className="text-balance">{label}{note && <span className={on ? "text-px-gold" : "text-px-dim"}> {note}</span>}</span></PixelButton>
);

/** O que não se usa a cada run fica junto aqui, para o menu do lado ter só o essencial. */
export function MoreDialog({ chest, mini, onPick, onClose }: { /** Itens esperando no baú. */ chest: number; /** Dá para abrir a janelinha agora. */ mini: boolean; onPick: (to: MorePick) => void; onClose: () => void }) {
  const t = useT(IDLE), m = useT(MENU), n = useT(NEWS);
  return (
    <WoodDialog slim title={m.moreTitle} onClose={onClose}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Tile icon={<News big />} label={n.tab} onClick={() => onPick("news")} />
        <Tile icon={<ChestIcon big />} label={t.chest.short} note={`${chest}/${CHEST_ITEMS}`} on={chest > 0} onClick={() => onPick("chest")} />
        <Tile icon={<Podium big />} label={t.rank.short} onClick={() => onPick("rank")} />
        <Tile icon={<Portrait big />} label={t.studio.open} onClick={() => onPick("studio")} />
        <Tile icon={<Gear big />} label={t.settings.title} onClick={() => onPick("settings")} />
        {mini && <Tile icon={<MiniIcon />} label={t.mini.open} onClick={() => onPick("mini")} />}
      </div>
    </WoodDialog>
  );
}

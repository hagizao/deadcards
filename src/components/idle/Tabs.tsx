import { useT } from "../../lib/i18n";
import { levelColor, levelOf, pointsAt } from "../../lib/idle/level";
import type { HeroInfo } from "../../lib/idle/game";
import { MENU } from "../../lib/idle/menuText";
import { heroFace, type HeroSkin } from "../../lib/idle/render";
import { trainedOf, type Save } from "../../lib/idle/save";
import { IDLE } from "../../lib/idle/text";
import { spent } from "../../lib/idle/tree";
import { Arrow } from "./DrawerTab";
import { PixelButton } from "./pixel";

export type TeamTab = "items" | "skills" | "formation" | "builds";
/** `items` na loja é a tela do time, para comparar com o que a pessoa já tem. */
export type ShopTab = "shop" | "forge" | "items";
const TEAM = ["items", "skills", "formation", "builds"] as const, SHOP = ["shop", "forge", "items"] as const;

/** As abas de cima das telas do time e da loja: cada uma abre a tela vizinha no lugar desta. */
export function Tabs<K extends TeamTab | ShopTab>({ at, shop, badge, onGo }: { at: NoInfer<K>; /** As abas da loja, e não as do time. */ shop?: boolean; /** Aba com algo esperando a pessoa. */ badge?: Partial<Record<NoInfer<K>, number>>; onGo: (to: K) => void }) {
  const m = useT(MENU), list = (shop ? SHOP : TEAM) as unknown as readonly K[];
  return (
    <div role="group" aria-label={m[shop ? "shop" : "team"]} className="flex min-h-13 max-w-full items-center gap-2 max-sm:-my-2 max-sm:w-full max-sm:gap-1 max-sm:overflow-x-auto max-sm:py-2 max-sm:*:flex-auto max-sm:*:shrink-0 max-sm:*:px-1.5!">
      {list.map((k) => (
        <PixelButton key={k} pressed={k === at} className="relative" onClick={() => { if (k !== at) onGo(k); }}>
          {shop && k === "items" ? m.team : m[k]}{!!badge?.[k] && <span className={`min-w-6 px-1 text-center leading-tight! text-shadow-none ${k === at ? "bg-px-ink text-px-gold" : "bg-px-gold text-px-ink"}`}>{badge[k]}</span>}
        </PixelButton>
      ))}
    </div>
  );
}

/** Troca de herói: as setas dos lados e os três rostos no meio. Uma peça pode ser solta em cima de um rosto. */
export function HeroSwitch({ heroes, skins, save, hero, onHero }: { heroes: HeroInfo[]; skins: HeroSkin[]; save: Save; hero: number; onHero: (i: number) => void }) {
  const t = useT(IDLE), m = useT(MENU), go = (by: number) => onHero((hero + by + heroes.length) % heroes.length);
  return (
    <div role="group" aria-label={t.team} className="flex items-center gap-2">
      <PixelButton className="w-11 px-0!" label={m.previous} onClick={() => go(-1)}><Arrow left /></PixelButton>
      {heroes.map((h, i) => {
        const own = trainedOf(save, h.id), level = levelOf(own.xp), free = pointsAt(level) - spent(own.tree), on = i === hero, recruit = h.id.startsWith("recruit-");
        return (
          <button key={i} type="button" data-drop={i} aria-pressed={on} title={h.name} aria-label={`${h.name}${recruit ? "" : `, ${t.level.name(level)}${free > 0 ? `, ${t.tree.free(free)}` : ""}`}`} onClick={() => onHero(i)} style={{ "--px-edge": on ? "var(--color-px-gold)" : undefined } as React.CSSProperties}
            className={`relative flex h-13 cursor-pointer items-center gap-2 pixel-slot transition-[filter] hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:brightness-90 data-over:outline-4 data-over:outline-px-gold data-over:outline-dashed ${on ? "bg-px-face" : "brightness-80"}`}>
            <img src={heroFace(skins[i])} alt="" className="h-12 w-10.5 shrink-0 pixelated" style={{ backgroundColor: `color-mix(in oklab, ${skins[i].ring} 55%, var(--color-px-well))` }} />
            {on && !recruit && <span className="pr-3 whitespace-nowrap max-sm:hidden" style={{ color: levelColor(level) }}>{t.level.name(level)}</span>}
            {free > 0 && !recruit && <span aria-hidden className="absolute -top-2 -right-1 min-w-6 bg-px-gold px-1 text-center leading-tight! text-px-ink text-shadow-none">{free}</span>}
          </button>
        );
      })}
      <PixelButton className="w-11 px-0!" label={m.next} onClick={() => go(1)}><Arrow /></PixelButton>
    </div>
  );
}

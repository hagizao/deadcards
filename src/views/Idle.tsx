import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Picker } from "../components/CardPicker";
import { HoldButton } from "../components/HoldButton";
import { Bag } from "../components/idle/Bag";
import { Backpack, DrawerTab } from "../components/idle/DrawerTab";
import { FormationPanel, Marks } from "../components/idle/FormationPanel";
import { PixelButton, pixelBtn } from "../components/idle/pixel";
import { RunReport } from "../components/idle/RunReport";
import { Stage } from "../components/idle/Stage";
import { TeamPanel } from "../components/idle/TeamPanel";
import { getPlayerOvr, isMainCard, isRetired } from "../lib/cards";
import { useData } from "../lib/data";
import { useT } from "../lib/i18n";
import { Game, type HeroInfo } from "../lib/idle/game";
import { SLOTS, setOf, type Slot } from "../lib/idle/items";
import { short, type HeroSkin } from "../lib/idle/render";
import { loadSave } from "../lib/idle/save";
import { shade } from "../lib/idle/sprites";
import { IDLE } from "../lib/idle/text";
import { rarityOf } from "../lib/idle/view";
import type { Player } from "../lib/types";

/**
 * Protótipo do jogo idle (/idle, "Cards Game" no menu): três cartas viram bonecos em pixel e lutam sozinhas contra ondas sem fim.
 * O progresso fica só neste navegador. Regras em lib/idle.
 */

const SEATS = ["Frontline", "Carry", "Suporte"];
const SKINS = ["#f0c39a", "#d99a6c", "#a86b45", "#7a4a32", "#f3d3b8", "#9fb8c9"];
const HAIRS = ["#2a1c1a", "#5a3420", "#a8662f", "#d9b25a", "#8c2f2a", "#e8e2da", "#3d4a78"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Time de saída: a melhor carta especial numa vaga (para ver o efeito dela) e o maior OVR nas outras. */
function firstTeam(players: Player[]): string[] {
  const pool = players.filter((p) => !p.inactive && !isRetired(p)).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a));
  const star = pool.find((p) => p.special && SEATS.includes(p.position));
  const used = new Set<string>(star ? [star.variantOf || star.id] : []);
  return SEATS.map((role) => {
    if (star?.position === role) return star.id;
    const p = pool.find((c) => c.position === role && isMainCard(c) && !used.has(c.id));
    if (p) used.add(p.id);
    return p?.id ?? "";
  });
}

export function Idle({ onOpenCard }: { onOpenCard: (id: string) => void }) {
  const t = useT(IDLE);
  const { players } = useData();
  const [game] = useState(() => new Game(loadSave()));
  const view = useSyncExternalStore(game.subscribe, game.getView);
  const { save } = view;
  const [picked, setPicked] = useState<{ hero: number; slot: Slot }>({ hero: 0, slot: "weapon" });
  const [swapping, setSwapping] = useState<number | null>(null);

  const [drawer, setDrawer] = useState<"team" | "formation" | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector("dialog[open], [role=dialog]")) setDrawer(null); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const starters = useMemo(() => firstTeam(players), [players]);
  const cards = useMemo(() => SEATS.map((_, i) => players.find((p) => p.id === save.team[i]) ?? players.find((p) => p.id === starters[i])), [players, save.team, starters]);
  // vaga sem carta (site sem dados) vira um recruta básico, para o jogo nunca ficar sem time
  const heroes = useMemo(() => cards.map((p, i): HeroInfo => (p
    ? { id: p.id, name: p.name, position: p.position, stats: p.stats, hero: p.hero }
    : { id: `recruit-${i}`, name: t.recruit, position: SEATS[i], stats: { MIR: 60, MAC: 60, SUP: 60, MOV: 60, POL: 60, CON: 60 } })), [cards, t.recruit]);
  useEffect(() => { game.setHeroes(heroes); }, [game, heroes]);

  const skins = useMemo(() => cards.map((p, i): HeroSkin => {
    const h = hash(p?.id ?? String(i)), gear = save.gear[i], c1 = p?.c1 ?? "#7a7f8a", c2 = p?.c2 ?? "#cfd3da";
    return {
      hero: p?.hero, ring: shade(c1, 0.25),
      look: {
        skin: SKINS[h % SKINS.length], hair: HAIRS[(h >> 4) % HAIRS.length], cloth: c1, trim: c2, role: heroes[i].position,
        gear: Object.fromEntries(SLOTS.slice(0, 4).map((k) => [k, gear[k] ? setOf(gear[k]) : null])), glow: gear.weapon && rarityOf(gear.weapon.rarity).c,
      },
      light: p?.special ? [p.frame?.c1 || c1, p.frame?.c2 || c2] : undefined,
    };
  }), [cards, heroes, save.gear]);

  const camp = view.phase === "dead";
  const names = useMemo(() => heroes.map((h) => h.name), [heroes]);
  const leader = swapping !== null ? cards[swapping] : undefined;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-x-8 gap-y-3 xl:flex-row xl:items-center">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <h1 className="font-pixel-display text-pixel-title text-dl-text text-shadow-pixel">{t.title}</h1>
          <span className="bg-px-gold px-2 font-pixel text-pixel text-px-ink">{t.prototype}</span>
        </div>
        <p className="max-w-xl font-pixel text-pixel text-pretty text-dl-text text-shadow-pixel">{t.intro}</p>
      </header>

      {view.away && (
        <div role="status" className="pixel-panel flex flex-wrap items-center justify-between gap-4 p-4">
          <p className="max-w-3xl font-pixel text-pixel text-pretty text-dl-text"><span className="text-px-gold">{t.away(Math.round(view.away.seconds / 60))}.</span> {t.awayText(view.away.items, short(view.away.souls), view.away.best)}</p>
          <PixelButton onClick={() => game.closeAway()}>{t.close}</PixelButton>
        </div>
      )}

      {/* no desktop o jogo toma a largura toda, e time e formação ficam numa gaveta que sai da borda dele; no celular vêm embaixo */}
      <div className="relative flex flex-col gap-6">
        <Stage game={game} view={view} skins={skins} names={names} aside={!!drawer} />
        {camp && (
          <div className={`flex xl:absolute xl:inset-y-0 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4 ${drawer ? "xl:right-156" : "xl:right-0"}`}>
            <div className="w-full xl:max-w-160"><RunReport view={view} skins={skins} names={names} onBack={() => game.start()} onTeam={drawer ? undefined : () => setDrawer("team")} /></div>
          </div>
        )}
        <div className={`absolute top-4 z-20 hidden flex-col gap-5 xl:flex ${drawer ? "right-126" : "right-4"}`}>
          <DrawerTab label={t.team} open={drawer === "team"} onClick={() => setDrawer(drawer === "team" ? null : "team")}><Backpack /></DrawerTab>
          <DrawerTab label={t.formation} open={drawer === "formation"} onClick={() => setDrawer(drawer === "formation" ? null : "formation")}><Marks shape={save.formation?.key ?? "1-1-1"} big /></DrawerTab>
        </div>
        <div className={`flex min-w-0 flex-col gap-6 motion-reduce:transition-none xl:absolute xl:inset-y-0 xl:right-0 xl:z-10 xl:w-124 xl:overflow-y-auto xl:overscroll-contain xl:bg-px-ink/80 xl:p-4 xl:transition-[translate,opacity] xl:duration-200 xl:starting:translate-x-8 xl:starting:opacity-0 ${drawer ? "" : "xl:hidden"}`}>
          <div className={drawer === "team" ? "xl:hidden" : ""}><FormationPanel game={game} view={view} cards={cards} heroes={heroes} onOpenCard={onOpenCard} onSwap={setSwapping} /></div>
          <div className={`flex min-w-0 flex-col gap-6 xl:gap-4 ${drawer === "formation" ? "xl:hidden" : ""}`}>
            <TeamPanel heroes={heroes} skins={skins} specials={cards.map((c) => !!c?.special)} view={view} picked={picked} onPick={setPicked} />
            <Bag game={game} view={view} heroes={heroes} picked={picked} onPick={setPicked} />
          </div>
        </div>
      </div>

      <section className="flex flex-wrap items-center gap-4" aria-label={t.tools}>
        <span className="font-pixel text-pixel text-dl-text text-shadow-pixel">{t.tools}</span>
        <HoldButton label={t.resetLabel} className={`${pixelBtn} text-dl-text`} onConfirm={() => game.restart()}>{t.reset}</HoldButton>
      </section>

      {swapping !== null && camp && (
        <SwapDialog title={t.pickCard(leader?.name ?? t.recruit)} value={leader?.id ?? ""} onClose={() => setSwapping(null)}
          onChange={(id) => game.edit((s) => {
            const team = SEATS.map((_, i) => s.team[i] || starters[i]);
            // a mesma carta não fica em duas vagas: as duas trocam de lugar
            const other = team.indexOf(id);
            if (other >= 0) team[other] = team[swapping];
            team[swapping] = id;
            return { ...s, team };
          })} />
      )}
    </div>
  );
}

function SwapDialog({ title, value, onChange, onClose }: { title: string; value: string; onChange: (id: string) => void; onClose: () => void }) {
  const t = useT(IDLE);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className="pixel-panel m-auto max-h-[90dvh] w-[min(56rem,calc(100vw-2rem))] p-4 text-zinc-100 backdrop:bg-black/70 sm:p-6">
      <div className="flex flex-col gap-4">
        <Picker label={title} value={value} onChange={onChange} />
        <PixelButton gold className="self-end" onClick={() => ref.current?.close()}>{t.close}</PixelButton>
      </div>
    </dialog>
  );
}

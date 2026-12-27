import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Picker } from "../components/CardPicker";
import { Bag } from "../components/idle/Bag";
import { Closet } from "../components/idle/Closet";
import { Arrow, Backpack, DrawerTab, Flag, Gear, IconTab } from "../components/idle/DrawerTab";
import { FormationPanel, Marks } from "../components/idle/FormationPanel";
import { PixelButton } from "../components/idle/pixel";
import { PixelDialog } from "../components/idle/PixelDialog";
import { RunReport } from "../components/idle/RunReport";
import { Settings } from "../components/idle/Settings";
import { Stage } from "../components/idle/Stage";
import { TeamPanel, type Pick } from "../components/idle/TeamPanel";
import { useMusic } from "../components/idle/useMusic";
import { getPlayerOvr, isMainCard, isRetired } from "../lib/cards";
import { useData } from "../lib/data";
import { useLocale, useT } from "../lib/i18n";
import { Game, quitCost, type HeroInfo } from "../lib/idle/game";
import { SLOTS, setOf } from "../lib/idle/items";
import { setPrefs, usePrefs } from "../lib/idle/prefs";
import { isLookSlot } from "../lib/idle/cosmetics";
import { heroPower } from "../lib/idle/engine";
import { short, type HeroSkin } from "../lib/idle/render";
import { auraOf } from "../lib/idle/aura";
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
  const locale = useLocale();
  const { players } = useData();
  useMusic();
  const [game] = useState(() => new Game(loadSave()));
  const view = useSyncExternalStore(game.subscribe, game.getView);
  const { save } = view;
  const [picked, setPicked] = useState<Pick>({ hero: 0, slot: "weapon" });
  const [swapping, setSwapping] = useState<number | null>(null);

  const [drawer, setDrawer] = useState<"team" | "formation" | null>(null);
  // recolhido, sobra só a seta; com a gaveta aberta as abas voltam, porque são elas que a fecham
  const folded = usePrefs().folded && !drawer;
  const [open, setOpen] = useState<"settings" | "giveUp" | null>(null);

  const board = useRef<HTMLDivElement>(null);
  // tela cheia do navegador ou, onde ele não deixa (iPhone, página embutida), o jogo por cima da janela toda
  const [full, setFull] = useState<"screen" | "window" | null>(null);
  useEffect(() => {
    const onChange = () => setFull(board.current && document.fullscreenElement === board.current ? "screen" : null);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const leaveFull = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); setFull(null); };
  const goFull = () => {
    if (!document.fullscreenEnabled || !board.current?.requestFullscreen) { setFull("window"); return; }
    board.current.requestFullscreen().catch(() => setFull("window"));
    // alguns navegadores embutidos não aceitam nem recusam: sem resposta, vale a janela toda
    setTimeout(() => setFull((f) => f ?? "window"), 700);
  };
  // a carta em destaque é da página, fora do jogo: em tela cheia ela abriria escondida atrás
  const openCard = (id: string) => { leaveFull(); onOpenCard(id); };
  // Esc fecha a gaveta e, sem gaveta, sai da janela toda; da tela cheia quem sai é o próprio navegador
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open], [role=dialog]")) return;
      if (drawer) setDrawer(null); else setFull((f) => (f === "window" ? null : f));
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [drawer]);

  const starters = useMemo(() => firstTeam(players), [players]);
  const cards = useMemo(() => SEATS.map((_, i) => players.find((p) => p.id === save.team[i]) ?? players.find((p) => p.id === starters[i])), [players, save.team, starters]);
  // vaga sem carta (site sem dados) vira um recruta básico, para o jogo nunca ficar sem time
  const heroes = useMemo(() => cards.map((p, i): HeroInfo => (p
    ? { id: p.id, name: p.name, position: p.position, stats: p.stats, hero: p.hero }
    : { id: `recruit-${i}`, name: t.recruit, position: SEATS[i], stats: { MIR: 60, MAC: 60, SUP: 60, MOV: 60, POL: 60, CON: 60 } })), [cards, t.recruit]);
  useEffect(() => { game.setHeroes(heroes); }, [game, heroes]);

  const skins = useMemo(() => cards.map((p, i): HeroSkin => {
    // o cosmético vestido no jogo cobre a peça escolhida no Editor, e a cor escolhida lá era para aquela peça
    const worn = save.worn?.[i], wear = worn ? { ...p?.skin, ...(worn.hat && { hat: worn.hat, hatColor: undefined }), ...(worn.face && { face: worn.face, faceColor: undefined }), ...(worn.back && { back: worn.back, backColor: undefined }) } : p?.skin;
    const h = hash(p?.id ?? String(i)), gear = save.gear[i], c1 = p?.c1 ?? "#7a7f8a", c2 = p?.c2 ?? "#cfd3da";
    return {
      hero: p?.hero, ring: shade(c1, 0.25),
      look: {
        skin: SKINS[h % SKINS.length], hair: HAIRS[(h >> 4) % HAIRS.length], cloth: p?.skin?.colors?.top ?? c1, trim: p?.skin?.colors?.detail ?? c2, role: heroes[i].position,
        gear: Object.fromEntries(SLOTS.slice(0, 4).map((k) => [k, gear[k] ? setOf(gear[k]) : null])), glow: gear.weapon && rarityOf(gear.weapon.rarity).c,
      },
      wear, aura: p && auraOf(p),
    };
  }), [cards, heroes, save.gear, save.worn]);

  const camp = view.phase === "dead";
  const names = useMemo(() => heroes.map((h) => h.name), [heroes]);
  const powers = useMemo(() => heroes.map((h, i) => short(heroPower({ ...h, gear: save.gear[i], look: save.worn?.[i] }))), [heroes, save.gear, save.worn]);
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
          <p className="max-w-3xl font-pixel text-pixel text-pretty text-dl-text"><span className="text-px-gold">{t.away(Math.round(view.away.seconds / 60))}.</span> {t.awayText(view.away.items, short(view.away.souls), view.away.best)}{!!view.away.looks?.length && <span className="text-px-gold"> {t.look.away(view.away.looks.map((k) => t.looks[k]).join(", "))}</span>}</p>
          <PixelButton onClick={() => game.closeAway()}>{t.close}</PixelButton>
        </div>
      )}

      {/* no desktop o jogo toma a largura toda, e time e formação ficam numa gaveta que sai da borda dele; no celular vêm embaixo */}
      <div ref={board} className={`flex flex-col gap-6 ${full ? "overflow-y-auto overscroll-contain bg-px-ink p-2" : "relative"} ${full === "window" ? "fixed inset-0 z-100" : ""}`}>
        <Stage game={game} view={view} skins={skins} names={names} powers={powers} aside={!!drawer} full={!!full} />
        <div className="flex flex-wrap gap-4 xl:hidden">
          <PixelButton className="flex-1" onClick={() => setOpen("settings")}><Gear />{t.settings.title}</PixelButton>
          <PixelButton className="flex-1" disabled={camp} onClick={() => setOpen("giveUp")}><Flag />{t.giveUp.yes}</PixelButton>
        </div>
        {camp && (
          <div className={`flex xl:absolute xl:inset-y-0 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4 ${drawer ? "xl:right-156" : "xl:right-0"}`}>
            <div className="w-full xl:max-w-160"><RunReport view={view} skins={skins} names={names} onBack={() => game.start()} onTeam={drawer ? undefined : () => setDrawer("team")} /></div>
          </div>
        )}
        <div className={`absolute top-4 z-20 hidden items-start gap-4 xl:flex ${drawer ? "right-126" : "right-4"}`}>
          <IconTab label={folded ? t.menu.unfold : t.menu.fold} expanded={!folded} onClick={() => { setPrefs({ folded: !folded }); setDrawer(null); }}><Arrow left={folded} /></IconTab>
          <div className={`flex flex-col gap-4 ${folded ? "hidden" : ""}`}>
          <DrawerTab label={t.team} open={drawer === "team"} onClick={() => setDrawer(drawer === "team" ? null : "team")}><Backpack /></DrawerTab>
          <DrawerTab label={t.formation} open={drawer === "formation"} onClick={() => setDrawer(drawer === "formation" ? null : "formation")}><Marks shape={save.formation?.key ?? "1-1-1"} /></DrawerTab>
          <div className="flex justify-between">
            <IconTab label={t.settings.title} onClick={() => setOpen("settings")}><Gear /></IconTab>
            <IconTab label={t.giveUp.button} disabled={camp} onClick={() => setOpen("giveUp")}><Flag /></IconTab>
          </div>
          </div>
        </div>
        <div className={`flex min-w-0 flex-col gap-6 motion-reduce:transition-none xl:absolute xl:inset-y-0 xl:right-0 xl:z-10 xl:w-124 xl:overflow-y-auto xl:overscroll-contain xl:bg-px-ink/80 xl:p-4 xl:transition-[translate,opacity] xl:duration-200 xl:starting:translate-x-8 xl:starting:opacity-0 ${drawer ? "" : "xl:hidden"}`}>
          <div className={drawer === "team" ? "xl:hidden" : ""}><FormationPanel game={game} view={view} cards={cards} heroes={heroes} onOpenCard={openCard} onSwap={setSwapping} /></div>
          <div className={`flex min-w-0 flex-col gap-6 xl:gap-4 ${drawer === "formation" ? "xl:hidden" : ""}`}>
            <TeamPanel heroes={heroes} skins={skins} specials={cards.map((c) => !!c?.special)} view={view} picked={picked} onPick={setPicked} />
            {isLookSlot(picked.slot) ? <Closet key={`${picked.hero}${picked.slot}`} game={game} view={view} heroes={heroes} hero={picked.hero} slot={picked.slot} />
              : <Bag game={game} view={view} heroes={heroes} picked={{ hero: picked.hero, slot: picked.slot }} onPick={setPicked} />}
          </div>
        </div>
      </div>

      {open === "settings" && <Settings full={!!full} onFull={full ? leaveFull : goFull} onReset={() => game.restart()} onClose={() => setOpen(null)} />}
      {open === "giveUp" && (
        <PixelDialog title={t.giveUp.title} onClose={() => setOpen(null)}>
          {(close) => (
            <div className="flex flex-col gap-5">
              <h2 className="font-pixel-display text-pixel-title">{t.giveUp.title}</h2>
              <p className="text-pretty">{t.giveUp.text(quitCost(view.run).toLocaleString(locale))}</p>
              <div className="flex flex-wrap gap-4">
                <PixelButton gold onClick={close}>{t.giveUp.no}</PixelButton>
                <PixelButton onClick={() => { game.giveUp(); close(); }}><Flag />{t.giveUp.yes}</PixelButton>
              </div>
            </div>
          )}
        </PixelDialog>
      )}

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
  return (
    <PixelDialog title={title} wide onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-4">
          <Picker label={title} value={value} onChange={onChange} />
          <PixelButton gold className="self-end" onClick={close}>{t.close}</PixelButton>
        </div>
      )}
    </PixelDialog>
  );
}

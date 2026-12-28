import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Bag } from "../components/idle/Bag";
import { Closet } from "../components/idle/Closet";
import { AccountGate, AccountNote } from "../components/idle/Account";
import { Anvil, Arrow, Backpack, Branch, Cart, ChestIcon, DrawerTab, Flag, Gear, IconTab, MiniIcon, Podium, Scroll, SignPost, Speaker } from "../components/idle/DrawerTab";
import { Purse } from "../components/idle/BulkDialog";
import { ChestDialog } from "../components/idle/ChestDialog";
import { ForgeDialog } from "../components/idle/ForgeDialog";
import { GoalsDialog } from "../components/idle/GoalsDialog";
import { RankingDialog } from "../components/idle/RankingDialog";
import { useNow } from "../components/idle/useNow";
import { useRanking } from "../components/idle/useRanking";
import { CHEST_ITEMS, chestAt, chestItems, waiting } from "../lib/idle/goals";
import { FormationPanel, Marks } from "../components/idle/FormationPanel";
import { HeroSheet } from "../components/idle/HeroSheet";
import { Hideout, StartButton } from "../components/idle/Hideout";
import { JewelBox } from "../components/idle/JewelBox";
import { Mini } from "../components/idle/MiniWindow";
import { canMini, useMini } from "../components/idle/useMini";
import { PixelButton } from "../components/idle/pixel";
import { PixelDialog } from "../components/idle/PixelDialog";
import { RunReport } from "../components/idle/RunReport";
import { PieceToast, ShardToast } from "../components/idle/ShardToast";
import { Settings } from "../components/idle/Settings";
import { ShopDialog } from "../components/idle/ShopDialog";
import { Stage } from "../components/idle/Stage";
import { TeamPanel, type Pick } from "../components/idle/TeamPanel";
import { SwapDialog } from "../components/idle/SwapDialog";
import { Training } from "../components/idle/Training";
import { TreeDialog } from "../components/idle/TreeDialog";
import { useMedia } from "../components/idle/useMedia";
import { WoodDialog } from "../components/idle/WoodDialog";
import { useFallAlert } from "../components/idle/useFallAlert";
import { useMusic } from "../components/idle/useMusic";
import { getPlayerOvr, isMainCard, isRetired } from "../lib/cards";
import { useData } from "../lib/data";
import { useLocale, useT } from "../lib/i18n";
import { Game, quitCost, type HeroInfo } from "../lib/idle/game";
import { SLOTS, setOf } from "../lib/idle/items";
import { setPrefs, usePrefs } from "../lib/idle/prefs";
import { isLookSlot } from "../lib/idle/cosmetics";
import { isJewelSlot } from "../lib/idle/jewels";
import { short, type HeroSkin } from "../lib/idle/render";
import { auraOf } from "../lib/idle/aura";
import { levelOf, levelShare, pointsAt } from "../lib/idle/level";
import { FORGE } from "../lib/idle/forge";
import { loadSave, trainedOf } from "../lib/idle/save";
import { seatIn } from "../lib/idle/swap";
import { Sync } from "../lib/idle/sync";
import { spent } from "../lib/idle/tree";
import { shade } from "../lib/idle/sprites";
import { IDLE } from "../lib/idle/text";
import { rarityOf } from "../lib/idle/view";
import { useMyCards } from "../lib/myCards";
import type { Player } from "../lib/types";

/**
 * Protótipo do jogo idle (/idle, "Cards Game" no menu): três cartas viram bonecos em pixel e lutam sozinhas contra ondas sem fim.
 * O progresso fica neste navegador e, com login, na conta (lib/idle/sync.ts). Regras em lib/idle.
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
  const { players } = useData(), { owned } = useMyCards();
  const [game] = useState(() => new Game(loadSave()));
  const [sync] = useState(() => new Sync(game));
  useEffect(() => { sync.start(); return () => sync.stop(); }, [sync]);
  const cloud = useSyncExternalStore(sync.subscribe, sync.getState);
  const mini = useMini(t.title);
  useFallAlert(game, t.alert);
  const prefs = usePrefs(), loud = (prefs.sound && prefs.volume > 0) || (prefs.music && prefs.musicVolume > 0) || (prefs.runMusic && prefs.runVolume > 0);
  const view = useSyncExternalStore(game.subscribe, game.getView);
  useMusic(view.phase === "dead" ? "menu" : "run", !!mini.win);
  const { save } = view;
  const [picked, setPicked] = useState<Pick>({ hero: 0, slot: "weapon" });
  // a grade mostra tudo até a pessoa tocar num espaço do herói; aí, só o que serve nele
  const [all, setAll] = useState(true);
  const [swapping, setSwapping] = useState<number | null>(null);

  const [drawer, setDrawer] = useState<"team" | "formation" | null>(null);
  // recolhido, sobra só a seta; com a gaveta aberta as abas voltam, porque são elas que a fecham
  const aside = drawer === "formation", big = useMedia("(min-width: 80rem)"), broad = useMedia("(min-width: 48rem)");
  const folded = prefs.folded && !drawer;
  const [open, setOpen] = useState<"settings" | "giveUp" | "tree" | "shop" | "forge" | "goals" | "chest" | "rank" | null>(null);
  const [training, setTraining] = useState(false);

  const [sheet, setSheet] = useState<number | null>(null);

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
    // o equipamento da mochila entra por baixo do cosmético, e o capacete dele também cobre o chapéu do Editor
    const kit = Object.fromEntries(SLOTS.slice(0, 4).flatMap((k) => { const it = save.gear[i][k], set = it && setOf(it); return set ? [[k, { set, rim: rarityOf(it.rarity).c }]] : []; }));
    const worn = save.worn?.[i], wear = worn || Object.keys(kit).length ? { ...p?.skin, kit, ...(kit.head && { hat: undefined }), ...(worn?.hat && { hat: worn.hat, hatColor: undefined }), ...(worn?.face && { face: worn.face, faceColor: undefined }), ...(worn?.back && { back: worn.back, backColor: undefined }) } : p?.skin;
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

  const camp = view.phase === "dead", guest = cloud === "guest";
  // o ranking só é buscado onde ele aparece, e de novo depois de cada gravação na conta
  const rank = useRanking(view.home || open === "rank", cloud === "saved" ? String(save.week?.best ?? 0) : "");
  // primeira visita: só depois que a conta respondeu, para não ensinar quem já joga em outro aparelho
  const fresh = !prefs.taught && typeof cloud === "string" && cloud !== "loading" && cloud !== "elsewhere" && !save.best && !save.souls && !Object.keys(save.cards ?? {}).length;
  const now = useNow(), prizes = waiting(save, now), chest = chestItems(chestAt(save.chest, now, !camp));
  const names = useMemo(() => heroes.map((h) => h.name), [heroes]);
  const levels = useMemo(() => heroes.map((h) => (h.id.startsWith("recruit-") ? undefined : levelOf(trainedOf(save, h.id).xp))), [heroes, save]);
  const shares = useMemo(() => heroes.map((h, i) => (levels[i] ? levelShare(trainedOf(save, h.id).xp) : undefined)), [heroes, levels, save]);
  const ranks = useMemo(() => levels.map((level, i) => (level ? { level, share: shares[i] ?? 0 } : undefined)), [levels, shares]);
  const free = heroes.reduce((n, h, i) => n + (levels[i] ? pointsAt(levels[i]) - spent(trainedOf(save, h.id).tree) : 0), 0);
  // quantas peças lendárias já dá para forjar
  const smelted = Math.min(Math.floor((save.shards ?? 0) / FORGE.shards), Math.floor((save.iron ?? 0) / FORGE.iron));
  const openTree = (hero = picked.hero) => { setPicked((p) => ({ ...p, hero })); setOpen("tree"); };
  const begin = () => { setDrawer(null); game.start(); };
  // no desktop o time abre numa tela grande; no celular ele já está embaixo do cenário
  const toTeam = () => { setAll(true); if (big) setDrawer(drawer === "team" ? null : "team"); else document.getElementById("idle-team")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const team = useMemo(() => SEATS.map((_, i) => cards[i]?.id ?? ""), [cards]);

  // o resumo de quem voltou: em tela cheia ele fica por cima do palco, senão ninguém veria
  const away = view.away && (
    <div role="status" className={`pixel-panel flex flex-wrap items-center justify-between gap-4 p-4 ${full ? "xl:absolute xl:inset-x-4 xl:bottom-4 xl:z-30" : ""}`}>
      <p className="max-w-3xl font-pixel text-pixel text-pretty text-dl-text"><span className="text-px-gold">{t.away(Math.round(view.away.seconds / 60))}.</span> {t.awayText(view.away.items, short(view.away.souls), view.away.best)}{!!view.away.looks?.length && <span className="text-px-gold"> {t.look.away(view.away.looks.map((k) => t.looks[k]).join(", "))}</span>}{!!view.away.levels && <span className="text-px-gold"> {t.level.away(view.away.levels)}</span>}</p>
      <PixelButton onClick={() => game.closeAway()}>{t.close}</PixelButton>
    </div>
  );

  // os três heróis com os itens embaixo de cada um e, depois deles, a mochila ou o guarda-roupa do lugar escolhido
  const kit = (wide: boolean) => <>
    <TeamPanel game={game} wide={wide} heroes={heroes} skins={skins} specials={cards.map((c) => !!c?.special)} view={view} picked={picked} onPick={(p) => { setPicked(p); setAll(false); }} onTree={openTree} />
    {isLookSlot(picked.slot) ? <Closet key={`${picked.hero}${picked.slot}`} game={game} view={view} heroes={heroes} hero={picked.hero} slot={picked.slot} />
      : isJewelSlot(picked.slot) ? <JewelBox key={`${picked.hero}${picked.slot}`} game={game} view={view} heroes={heroes} hero={picked.hero} slot={picked.slot} onShop={() => setOpen("shop")} />
      : <Bag key={String(wide)} wide={wide} game={game} view={view} heroes={heroes} picked={{ ...picked, slot: picked.slot }} all={all} onAll={setAll} onPick={setPicked} />}
  </>;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-x-8 gap-y-3 xl:flex-row xl:items-center">
        <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
          <h1 className="font-pixel-display text-pixel-title text-dl-text text-shadow-pixel">{t.title}</h1>
          <span className="bg-px-gold px-2 font-pixel text-pixel text-px-ink">{t.prototype}</span>
        </div>
        <p className="max-w-xl font-pixel text-pixel text-pretty text-dl-text text-shadow-pixel">{t.intro}</p>
        <AccountNote state={cloud} />
      </header>

      {!full && away}

      {/* no desktop o jogo toma a largura toda, a formação fica numa gaveta que sai da borda dele e o time, numa tela grande; no celular os dois vêm embaixo */}
      <div ref={board} className={`flex flex-col gap-6 ${full ? "overflow-y-auto overscroll-contain bg-px-ink p-2 *:shrink-0" : "relative"} ${full === "window" ? "fixed inset-0 z-100" : ""}`}>
        {full && away}
        {mini.win ? (
          <>
            <section data-stage className="pixel-panel flex min-h-80 flex-col items-center justify-center gap-4 p-6 text-center xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]" aria-label={t.field}>
              <h2 className="font-pixel-display text-pixel-title text-balance text-dl-text">{t.mini.playing}</h2>
              <p className="max-w-md font-pixel text-pixel text-pretty text-px-dim">{t.mini.playingText}</p>
              <PixelButton gold onClick={mini.close}>{t.mini.close}</PixelButton>
            </section>
            <Mini win={mini.win}>
              <main className="relative h-dvh w-full bg-px-ink">
                <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} aside={false} full={false} mini />
                <div className="absolute right-2 bottom-2 z-10 opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100 [main:hover>&]:opacity-100"><IconTab label={loud ? t.mini.mute : t.mini.sound} onClick={() => setPrefs({ sound: !loud, music: !loud, runMusic: !loud })}><Speaker on={loud} /></IconTab></div>
              </main>
            </Mini>
          </>
        ) : view.home ? <Hideout view={view} skins={skins} names={names} levels={ranks} heroes={heroes} free={free} aside={aside} folded={folded} full={!!full} onStart={begin} onTree={() => openTree()} onTeam={toTeam} onShop={() => setOpen("shop")} rank={rank.data} guest={guest} onChest={() => setOpen("chest")} onRank={() => setOpen("rank")} />
          : <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} aside={aside} full={!!full} onHero={setSheet} />}
        <AccountGate state={cloud} sync={sync} />
        <div className="flex flex-wrap gap-4 pixel-tan xl:hidden">
          {view.home && !mini.win && <StartButton className="w-full" label={t.home.start} onClick={begin} />}
          <div className="grid w-full grid-cols-2 gap-4 max-md:*:last:col-span-2 md:grid-cols-5">
            <Tile icon={<Branch big />} label={t.tree.title} note={free > 0 ? t.tree.points(free) : undefined} onClick={() => openTree()} />
            <Tile icon={<ChestIcon big />} label={t.chest.short} note={`${chest}/${CHEST_ITEMS}`} on={chest > 0} onClick={() => setOpen("chest")} />
            <Tile icon={<Scroll />} label={t.goals.tab} note={prizes > 0 ? t.goals.ready(prizes) : undefined} onClick={() => setOpen("goals")} />
            <Tile icon={<Anvil />} label={t.forge.tab} note={smelted ? t.goals.ready(1) : undefined} onClick={() => setOpen("forge")} />
            <Tile icon={<Cart />} label={t.shop.tab} onClick={() => setOpen("shop")} />
          </div>
          <PixelButton className="flex-1" onClick={() => setOpen("rank")}><Podium />{t.rank.short}</PixelButton>
          <PixelButton className="flex-1" onClick={() => setOpen("settings")}><Gear />{t.settings.title}</PixelButton>
          {!view.home && <PixelButton className="flex-1" disabled={camp} onClick={() => setOpen("giveUp")}><Flag />{t.giveUp.yes}</PixelButton>}
        </div>
        {camp && !view.home && !mini.win && (
          <div className={`flex xl:absolute xl:inset-y-0 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4 ${aside ? "xl:right-156" : "xl:right-0"}`}>
            <div className="w-full xl:max-w-160"><RunReport view={view} skins={skins} names={names} onHome={() => game.goHome()} onAgain={begin} /></div>
          </div>
        )}
        <div className={`absolute top-4 z-20 hidden items-start gap-4 xl:flex ${aside ? "right-126" : "right-4"}`}>
          <IconTab label={folded ? t.menu.unfold : t.menu.fold} expanded={!folded} onClick={() => { setPrefs({ folded: !folded }); setDrawer(null); }}><Arrow left={folded} /></IconTab>
          <SignPost pair={!view.home} className={folded ? "hidden" : "flex"}>
          <DrawerTab kind="team" label={t.team} open={drawer === "team"} onClick={toTeam}><Backpack /></DrawerTab>
          <DrawerTab kind="formation" label={t.formation} open={drawer === "formation"} onClick={() => setDrawer(drawer === "formation" ? null : "formation")}><Marks shape={save.formation?.key ?? "1-1-1"} /></DrawerTab>
          <DrawerTab kind="tree" label={t.tree.title} open={open === "tree"} badge={free} onClick={() => openTree()}><Branch big /></DrawerTab>
          <DrawerTab kind="forge" label={t.forge.tab} open={open === "forge"} badge={smelted} onClick={() => setOpen("forge")}><Anvil /></DrawerTab>
          <DrawerTab kind="shop" label={t.shop.tab} open={open === "shop"} onClick={() => setOpen("shop")}><Cart /></DrawerTab>
          <DrawerTab kind="goals" label={t.goals.tab} open={open === "goals"} badge={prizes} onClick={() => setOpen("goals")}><Scroll /></DrawerTab>
          {canMini() && (!view.home || mini.win) && <DrawerTab kind="mini" label={t.mini.open} open={!!mini.win} onClick={() => { if (mini.win) { mini.close(); return; } leaveFull(); setDrawer(null); void mini.open(); }}><MiniIcon /></DrawerTab>}
          <div className="flex justify-between">
            <IconTab label={t.settings.title} onClick={() => setOpen("settings")}><Gear /></IconTab>
            {!view.home && <IconTab label={t.giveUp.button} disabled={camp} onClick={() => setOpen("giveUp")}><Flag /></IconTab>}
          </div>
          </SignPost>
        </div>
        <div className={`flex min-w-0 flex-col gap-6 motion-reduce:transition-none xl:absolute xl:inset-y-0 xl:right-0 xl:z-10 xl:w-124 xl:scrollbar-gutter-stable xl:overflow-y-auto xl:overscroll-contain xl:bg-px-ink/80 xl:p-4 xl:transition-[translate,opacity] xl:duration-200 xl:starting:translate-x-8 xl:starting:opacity-0 ${aside ? "" : "xl:hidden"}`}>
          <div id="idle-team" className="scroll-mt-20"><FormationPanel game={game} view={view} cards={cards} heroes={heroes} onOpenCard={openCard} onSwap={setSwapping} /></div>
          {!big && <div className="flex min-w-0 flex-col gap-6">{kit(broad)}</div>}
        </div>
      </div>

      {drawer === "team" && <WoodDialog wide title={t.team} aside={<Purse view={view} />} onClose={() => setDrawer(null)}>{kit(true)}</WoodDialog>}
      {open === "settings" && <Settings full={!!full} onFull={full ? leaveFull : goFull} onReset={() => game.restart()} onTraining={() => setTraining(true)} onClose={() => setOpen(null)} />}
      {(fresh || training) && <Training heroes={heroes} skins={skins} names={names} home={view.home && !mini.win} onStart={begin} onClose={() => { setPrefs({ taught: true }); setTraining(false); }} />}
      {open === "tree" && <TreeDialog game={game} view={view} heroes={heroes} skins={skins} hero={picked.hero} onHero={(hero) => setPicked((p) => ({ ...p, hero }))} onClose={() => setOpen(null)} />}
      {open === "shop" && <ShopDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "forge" && <ForgeDialog game={game} view={view} onClose={() => setOpen(null)} />}
      <ShardToast lucky={view.lucky} shards={save.shards ?? 0} />
      <PieceToast fresh={view.fresh} />
      {open === "goals" && <GoalsDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "chest" && <ChestDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "rank" && <RankingDialog rank={rank} guest={guest} onClose={() => setOpen(null)} />}
      {sheet !== null && <HeroSheet game={game} view={view} slot={sheet} name={names[sheet]} skin={skins[sheet]} level={levels[sheet]} xp={trainedOf(save, heroes[sheet].id).xp} onClose={() => setSheet(null)} />}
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
        <SwapDialog seat={swapping} info={heroes[swapping]} leaver={cards[swapping]} players={players} owned={owned} guest={guest} team={team} starters={starters} save={save} onClose={() => setSwapping(null)}
          onPick={(id) => { game.edit((s) => ({ ...s, team: seatIn(team, swapping, id) })); setSwapping(null); }} />
      )}
    </div>
  );
}

/** Botão do menu do celular: desenho em cima, nome embaixo e, quando há algo esperando, a linha dourada. */
const Tile = ({ icon, label, note, on = !!note, onClick }: { icon: ReactNode; label: string; note?: string; on?: boolean; onClick: () => void }) => (
  <PixelButton className="min-h-24 flex-col gap-1! py-2" onClick={onClick}><span className="flex h-10 items-center">{icon}</span><span>{label}{note && <span className={on ? "text-px-gold" : "text-px-dim"}> {note}</span>}</span></PixelButton>
);

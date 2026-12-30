import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Bag } from "../components/idle/Bag";
import { AccountGate, AccountNote } from "../components/idle/Account";
import { Anvil, Arrow, Backpack, Board, Branch, Cart, ChestIcon, DrawerTab, Flag, Gear, IconTab, MapIcon, MiniIcon, News, Podium, Portrait, Scroll, SignPost, Speaker } from "../components/idle/DrawerTab";
import { Purse } from "../components/idle/BulkDialog";
import { ChestDialog } from "../components/idle/ChestDialog";
import { ForgeDialog } from "../components/idle/ForgeDialog";
import { GoalsDialog } from "../components/idle/GoalsDialog";
import { RankingDialog } from "../components/idle/RankingDialog";
import { useNow } from "../components/idle/useNow";
import { useCaster } from "../components/idle/useCaster";
import { useRanking } from "../components/idle/useRanking";
import { CHEST_ITEMS, chestAt, chestItems, waiting } from "../lib/idle/goals";
import { FormationPanel, Marks } from "../components/idle/FormationPanel";
import { JourneyDialog } from "../components/idle/JourneyDialog";
import { HeroSheet } from "../components/idle/HeroSheet";
import { Hideout, StartButton } from "../components/idle/Hideout";
import { Mini } from "../components/idle/MiniWindow";
import { canMini, useMini } from "../components/idle/useMini";
import { PixelButton } from "../components/idle/pixel";
import { PixelDialog } from "../components/idle/PixelDialog";
import { VictoryPanel } from "../components/idle/Outcome";
import { RunReport } from "../components/idle/RunReport";
import { FlairToast, PieceToast, PlaceToast, ShardToast } from "../components/idle/ShardToast";
import { Settings } from "../components/idle/Settings";
import { ShopDialog } from "../components/idle/ShopDialog";
import { Stage } from "../components/idle/Stage";
import { StudioDialog } from "../components/idle/StudioDialog";
import { TeamPanel, type Pick } from "../components/idle/TeamPanel";
import { SwapDialog } from "../components/idle/SwapDialog";
import { Training } from "../components/idle/Training";
import { GuidesDialog } from "../components/idle/GuidesDialog";
import { NewsDialog } from "../components/idle/NewsDialog";
import { TreeDialog } from "../components/idle/TreeDialog";
import { useMedia } from "../components/idle/useMedia";
import { Wood, WoodDialog } from "../components/idle/WoodDialog";
import { useFallAlert } from "../components/idle/useFallAlert";
import { useMusic } from "../components/idle/useMusic";
import { useData } from "../lib/data";
import { useLang, useLocale, useT } from "../lib/i18n";
import { ENDLESS, spotLabel } from "../lib/idle/places";
import { GUIDES } from "../lib/idle/guidesText";
import { NEWS } from "../lib/idle/newsText";
import { Game, quitCost, type HeroInfo, type Mode, type Run } from "../lib/idle/game";
import { crewOf, drawLoan, lineupOf, peopleIn } from "../lib/idle/loan";
import { LOAN } from "../lib/idle/loanText";
import { LoanDialog, LoanNote } from "../components/idle/LoanDialog";
import { SEATS, skinOf } from "../lib/idle/cast";
import { setPrefs, usePrefs } from "../lib/idle/prefs";
import { short } from "../lib/idle/render";
import { levelOf, levelShare, pointsAt } from "../lib/idle/level";
import { FORGE } from "../lib/idle/forge";
import { equipBest, loadSave, TEAM_SIZE, trainedOf } from "../lib/idle/save";
import { seatIn } from "../lib/idle/swap";
import { Sync } from "../lib/idle/sync";
import { spent } from "../lib/idle/tree";
import { playSound } from "../lib/idle/sound";
import { IDLE, runSpot } from "../lib/idle/text";
import { shelfOf, type Filter } from "../lib/idle/view";
import { useMyCards } from "../lib/myCards";

/**
 * Jogo idle (/game, "Cards Game" no menu): três cartas viram bonecos em pixel e lutam sozinhas contra ondas sem fim.
 * O progresso fica neste navegador e, com login, na conta (lib/idle/sync.ts). Regras em lib/idle.
 */

const NOBODY: ReadonlySet<string> = new Set();

export function Idle({ onOpenCard, onProfile }: { onOpenCard: (id: string) => void; /** Vai para a página de perfil de quem está logado. */ onProfile?: () => void }) {
  const t = useT(IDLE), news = useT(NEWS), guides = useT(GUIDES);
  const locale = useLocale(), loan = useT(LOAN);
  const { players, me } = useData(), { owned, failed } = useMyCards();
  const [game] = useState(() => new Game(loadSave()));
  const [sync] = useState(() => new Sync(game));
  useEffect(() => { sync.start(); return () => sync.stop(); }, [sync]);
  const cloud = useSyncExternalStore(sync.subscribe, sync.getState);
  const mini = useMini(t.title);
  const fellAt = useCallback((run: Run) => runSpot(t, run), [t]);
  useFallAlert(game, t.alert, fellAt);
  const prefs = usePrefs(), loud = (prefs.sound && prefs.volume > 0) || (prefs.music && prefs.musicVolume > 0) || (prefs.runMusic && prefs.runVolume > 0);
  const view = useSyncExternalStore(game.subscribe, game.getView);
  useMusic(view.phase === "dead" ? "menu" : "run", !!mini.win);
  const { save } = view;
  const [picked, setPicked] = useState<Pick>({ hero: 0, slot: "weapon" });
  // a grade mostra tudo até a pessoa tocar num espaço do herói; aí, só o que serve nele
  const [shelf, setShelf] = useState<Filter>("all");
  const [swapping, setSwapping] = useState<number | null>(null);

  const [drawer, setDrawer] = useState<"team" | "formation" | null>(null);
  // recolhido, sobra só a seta; com a gaveta aberta as abas voltam, porque são elas que a fecham
  const aside = drawer === "formation", big = useMedia("(min-width: 80rem)"), broad = useMedia("(min-width: 48rem)");
  const folded = prefs.folded && !drawer;
  const [open, setOpen] = useState<"settings" | "giveUp" | "tree" | "shop" | "forge" | "goals" | "chest" | "rank" | "map" | "studio" | "loan" | "news" | "builds" | null>(null);
  const [training, setTraining] = useState(false);

  const [sheet, setSheet] = useState<number | null>(null);
  /** Ficha aberta na montagem do time, sem os números que só existem na run. */
  const [profile, setProfile] = useState<number | null>(null);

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

  // sem resposta da conta ou da coleção não dá para dizer de quem é a carta
  const mine = me ? (failed ? null : owned) : cloud === "guest" ? NOBODY : null, pending = !!me && !failed && !owned;
  const { team: chosen, loan: lentIds } = save, picks = useMemo(() => ({ team: chosen, loan: lentIds }), [chosen, lentIds]);
  const next = useMemo(() => crewOf(players, picks, mine), [players, picks, mine]);
  // o time que saiu fica até a volta ao Esconderijo ou até a pessoa trocar uma carta no resumo da run
  const { lineup } = view, away = !!lineup && (view.phase !== "dead" || lineup.join() === save.team.join());
  const crew = useMemo(() => (away && lineup ? lineupOf(players, picks, mine, lineup) : next), [away, lineup, players, picks, mine, next]), { cards, lent } = crew;
  useEffect(() => { if (!pending && !(mine && peopleIn(players, mine) >= TEAM_SIZE)) game.tidy((s) => drawLoan(players, s, mine ?? NOBODY)); }, [game, players, save, mine, pending, cloud]);
  // se a coleção falhou, a pessoa joga com o time que tem em vez de ficar presa
  const stuck = next.owing || pending;
  useEffect(() => { game.hold(stuck); }, [game, stuck]);
  // vaga sem carta segue como um lugar vazio, para o equipamento dela continuar à mão
  const heroes = useMemo(() => cards.map((p, i): HeroInfo => (p
    ? { id: p.id, name: p.name, position: p.position, stats: p.stats, hero: p.hero }
    : { id: `recruit-${i}`, name: loan.vacant, position: SEATS[i], stats: { MIR: 60, MAC: 60, SUP: 60, MOV: 60, POL: 60, CON: 60 } })), [cards, loan.vacant]);
  useEffect(() => { game.setHeroes(heroes); }, [game, heroes]);

  const skins = useMemo(() => cards.map((p, i) => skinOf(p, i, save.gear[i], save.worn?.[i])), [cards, save.gear, save.worn]);

  const camp = view.phase === "dead", guest = cloud === "guest";
  // o ranking só é buscado onde ele aparece, e de novo depois de cada gravação na conta
  const rank = useRanking(view.home || open === "rank", cloud === "saved" ? String(save.week?.best ?? 0) : "");
  // primeira visita: só depois que a conta respondeu, para não ensinar quem já joga em outro aparelho
  const fresh = !prefs.taught && typeof cloud === "string" && cloud !== "loading" && cloud !== "elsewhere" && !save.best && !save.souls && !Object.keys(save.cards ?? {}).length;
  const now = useNow(), prizes = waiting(save, now), chest = chestItems(chestAt(save.chest, now, !camp));
  const names = useMemo(() => heroes.map((h) => h.name), [heroes]);
  const borrowed = names.filter((_, i) => lent[i]), loanNote = (className?: string) => borrowed.length > 0 && <LoanNote names={borrowed} className={className} onMore={() => setOpen("loan")} />;
  const levels = useMemo(() => heroes.map((h) => (h.id.startsWith("recruit-") ? undefined : levelOf(trainedOf(save, h.id).xp))), [heroes, save]);
  const shares = useMemo(() => heroes.map((h, i) => (levels[i] ? levelShare(trainedOf(save, h.id).xp) : undefined)), [heroes, levels, save]);
  // o widget do OBS de quem criou o link
  const { lang } = useLang(), signed = typeof cloud === "string" && cloud !== "loading" && cloud !== "guest";
  const look = useMemo(() => ({ lang, skins, names, levels: heroes.map((_, i) => levels[i] ?? null), shares: heroes.map((_, i) => shares[i] ?? null), best: view.place === ENDLESS ? String(save.endless ?? 0) : spotLabel(save.far ?? 0), souls: save.souls }), [lang, skins, names, levels, shares, heroes, view.place, save.endless, save.far, save.souls]);
  const cast = useCaster(game, look, signed);
  const free = heroes.reduce((n, h, i) => n + (levels[i] ? pointsAt(levels[i]) - spent(trainedOf(save, h.id).tree) : 0), 0);
  // quantas peças lendárias já dá para forjar
  const smelted = Math.min(Math.floor((save.shards ?? 0) / FORGE.shards), Math.floor((save.iron ?? 0) / FORGE.iron));
  const openTree = (hero = picked.hero) => { setPicked((p) => ({ ...p, hero })); setOpen("tree"); };
  /** Toda run sai pela Jornada: a pessoa escolhe para onde vai. Antes da primeira com carta emprestada vem o aviso. */
  const begin = () => { setDrawer(null); setOpen(stuck || (borrowed.length && !prefs.lent) ? "loan" : "map"); };
  /** A coleção já dá um time: de volta ao Esconderijo, para escolher as cartas. */
  const build = () => { game.goHome(); setDrawer(null); setOpen("loan"); };
  const travel = (to: number | Mode) => { if (stuck) { begin(); return; } setDrawer(null); setOpen(null); if (typeof to === "number") game.goTo(to); game.start(typeof to === "number" ? undefined : to); };
  const fightAgain = () => { setDrawer(null); game.again(); };
  // no desktop o time abre numa tela grande; no celular ele já está embaixo do cenário
  const toTeam = () => { setShelf("all"); if (big) setDrawer(drawer === "team" ? null : "team"); else document.getElementById("idle-team")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  // atalhos do teclado: as placas pelo número e Espaço para sair do Esconderijo
  const keys = useRef<(key: string) => boolean>(() => false);
  useEffect(() => {
    keys.current = (key) => {
      const at = "1234567".indexOf(key);
      if (key === " " && view.home && !mini.win) begin();
      else if (key === " " && view.victory) game.goOn();
      else if (at === 1) toTeam(); else if (at === 2) setDrawer(drawer === "formation" ? null : "formation"); else if (at === 3) openTree();
      else if (at >= 0) setOpen((["map", null, null, null, "forge", "shop", "goals"] as const)[at]);
      else return false;
      return true;
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target;
      if (!(el instanceof Element) || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open], [role=dialog]") || el.closest("input, textarea, select, [contenteditable]") || (e.key === " " && el !== document.body)) return;
      if (keys.current(e.key)) e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const team = useMemo(() => SEATS.map((_, i) => cards[i]?.id ?? ""), [cards]);

  // o resumo de quem voltou: em tela cheia ele fica por cima do palco, senão ninguém veria
  const report = view.away && (
    <div role="status" className={`pixel-panel isolate flex flex-wrap items-center justify-between gap-4 px-6 py-4 pixel-tan ${full ? "xl:absolute xl:inset-x-4 xl:bottom-4 xl:z-30" : ""}`}>
      <Wood />
      <p className="max-w-3xl font-pixel text-pixel text-pretty text-dl-text"><span className="text-px-gold">{t.away(Math.round(view.away.seconds / 60))}.</span> {t.awayText(view.away.items, short(view.away.souls), view.away.best)}{!!view.away.looks?.length && <span className="text-px-gold"> {t.look.away(view.away.looks.map((k) => t.looks[k]).join(", "))}</span>}{!!view.away.levels && <span className="text-px-gold"> {t.level.away(view.away.levels)}</span>}</p>
      <PixelButton onClick={() => game.closeAway()}>{t.close}</PixelButton>
    </div>
  );

  // os três heróis com os itens embaixo de cada um e, depois deles, tudo o que a pessoa tem
  const kit = (wide: boolean) => <>
    <TeamPanel game={game} wide={wide} heroes={heroes} skins={skins} specials={cards.map((c) => !!c?.special)} lent={lent} view={view} picked={picked} onPick={(p) => { setPicked(p); setShelf(shelfOf(p.slot)); }} onTree={openTree} onSheet={setProfile} />
    <Bag key={String(wide)} wide={wide} game={game} view={view} heroes={heroes} picked={picked} shelf={shelf} onShelf={setShelf} onPick={setPicked} onShop={() => setOpen("shop")} />
  </>;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-x-8 gap-y-3 xl:flex-row xl:items-center">
        <h1 className="shrink-0 font-pixel-display text-pixel-title text-dl-text text-shadow-pixel">{t.title}</h1>
        <p className="max-w-xl font-pixel text-pixel text-pretty text-dl-text text-shadow-pixel">{t.intro}</p>
        <AccountNote state={cloud} />
      </header>

      {!full && report}

      {/* no desktop o jogo toma a largura toda, a formação fica numa gaveta que sai da borda dele e o time, numa tela grande; no celular os dois vêm embaixo */}
      <div ref={board} className={`flex flex-col gap-6 ${full ? "overflow-y-auto overscroll-contain bg-px-ink p-2 *:shrink-0" : "relative"} ${full === "window" ? "fixed inset-0 z-100" : ""}`}>
        {full && report}
        {mini.win ? (
          <>
            <section data-stage className="pixel-panel isolate flex min-h-80 flex-col items-center justify-center gap-4 p-6 text-center pixel-tan xl:h-[clamp(36.75rem,calc(100dvh-12.5rem),46rem)]" aria-label={t.field}>
              <Wood />
              <h2 className="font-pixel-display text-pixel-title text-balance text-dl-text">{t.mini.playing}</h2>
              <p className="max-w-md font-pixel text-pixel text-pretty text-px-dim">{t.mini.playingText}</p>
              <PixelButton gold onClick={mini.close}>{t.mini.close}</PixelButton>
            </section>
            <Mini win={mini.win}>
              <main className="relative h-dvh w-full bg-px-ink">
                <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} aside={false} full={false} mini stuck={stuck ? loan.mini : undefined} />
                <div className="absolute right-2 bottom-2 z-10 opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100 [main:hover>&]:opacity-100"><IconTab label={loud ? t.mini.mute : t.mini.sound} onClick={() => setPrefs({ sound: !loud, music: !loud, runMusic: !loud })}><Speaker on={loud} /></IconTab></div>
              </main>
            </Mini>
          </>
        ) : view.home ? <Hideout view={view} skins={skins} heroes={heroes} free={free} aside={aside} folded={folded} full={!!full} onStart={begin} onTree={() => openTree()} onTeam={toTeam} onShop={() => setOpen("shop")} rank={rank.data} guest={guest} onChest={() => setOpen("chest")} onRank={() => setOpen("rank")} />
          : <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} aside={aside} menu={big && !folded && !aside && !camp && !view.victory} full={!!full} onHero={setSheet} />}
        <AccountGate state={cloud} sync={sync} />
        {/* no celular o fim da run vem logo abaixo do cenário, antes dos botões */}
        {camp && !view.home && !mini.win && (
          <div className={`flex xl:absolute xl:inset-y-0 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4 ${aside ? "xl:right-156" : "xl:right-52"}`}>
            <div className="w-full xl:flex xl:max-h-full xl:max-w-4xl"><RunReport view={view} skins={skins} names={names} points={free} heroes={heroes} onPoints={() => openTree()} onGear={() => { game.edit((s) => equipBest(s, heroes)); playSound("pop"); }} onHome={() => game.goHome()} onAgain={fightAgain} onBuild={next.owing ? build : undefined} /></div>
          </div>
        )}
        {view.victory && !mini.win && (
          <div className={`flex xl:absolute xl:inset-y-0 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4 ${aside ? "xl:right-156" : "xl:right-52"}`}>
            <div className="w-full xl:flex xl:max-h-full xl:max-w-4xl"><VictoryPanel victory={view.victory} skins={skins} onGo={() => game.goOn()} onHome={() => game.retire()} /></div>
          </div>
        )}
        <div className="flex flex-wrap gap-4 pixel-tan xl:hidden">
          {view.home && !mini.win && <StartButton className="w-full" label={t.home.start} onClick={begin} />}
          <div className="grid w-full grid-cols-2 gap-4 md:grid-cols-4">
            <Tile icon={<MapIcon />} label={t.map.tab} onClick={() => setOpen("map")} />
            <Tile icon={<Branch big />} label={t.tree.title} note={free > 0 ? t.tree.points(free) : undefined} onClick={() => openTree()} />
            <Tile icon={<ChestIcon big />} label={t.chest.short} note={`${chest}/${CHEST_ITEMS}`} on={chest > 0} onClick={() => setOpen("chest")} />
            <Tile icon={<Scroll />} label={t.goals.tab} note={prizes > 0 ? t.goals.ready(prizes) : undefined} onClick={() => setOpen("goals")} />
            <Tile icon={<Anvil />} label={t.forge.tab} note={smelted ? t.goals.ready(smelted) : undefined} onClick={() => setOpen("forge")} />
            <Tile icon={<Cart />} label={t.shop.tab} onClick={() => setOpen("shop")} />
            <Tile icon={<News big />} label={news.tab} onClick={() => setOpen("news")} />
            <Tile icon={<Board big />} label={guides.title} onClick={() => setOpen("builds")} />
          </div>
          <PixelButton className="flex-1" onClick={() => setOpen("rank")}><Podium />{t.rank.short}</PixelButton>
          <PixelButton className="flex-1" onClick={() => setOpen("settings")}><Gear />{t.settings.title}</PixelButton>
          <PixelButton className="flex-1 whitespace-nowrap" onClick={() => setOpen("studio")}><Portrait />{t.studio.open}</PixelButton>
          {!view.home && <PixelButton className="flex-1" disabled={camp} onClick={() => setOpen("giveUp")}><Flag />{t.giveUp.yes}</PixelButton>}
        </div>
        <div className={`absolute top-4 z-20 hidden items-start gap-4 xl:flex ${aside ? "right-126" : "right-4"}`}>
          <IconTab label={folded ? t.menu.unfold : t.menu.fold} expanded={!folded} onClick={() => { setPrefs({ folded: !folded }); setDrawer(null); }}><Arrow left={folded} /></IconTab>
          <SignPost pair className={folded ? "hidden" : "flex"}>
          <DrawerTab kind="map" label={t.map.tab} open={open === "map"} onClick={() => setOpen("map")}><MapIcon /></DrawerTab>
          <DrawerTab kind="team" label={t.team} open={drawer === "team"} onClick={toTeam}><Backpack /></DrawerTab>
          <DrawerTab kind="formation" label={t.formation} open={drawer === "formation"} onClick={() => setDrawer(drawer === "formation" ? null : "formation")}><Marks shape={save.formation?.key ?? "1-1-1"} /></DrawerTab>
          <DrawerTab kind="tree" label={t.tree.title} open={open === "tree"} badge={free} onClick={() => openTree()}><Branch big /></DrawerTab>
          <DrawerTab kind="forge" label={t.forge.tab} open={open === "forge"} badge={smelted} onClick={() => setOpen("forge")}><Anvil /></DrawerTab>
          <DrawerTab kind="shop" label={t.shop.tab} open={open === "shop"} onClick={() => setOpen("shop")}><Cart /></DrawerTab>
          <DrawerTab kind="goals" label={t.goals.tab} open={open === "goals"} badge={prizes} onClick={() => setOpen("goals")}><Scroll /></DrawerTab>
          {canMini() && (!view.home || mini.win) && <DrawerTab kind="mini" label={t.mini.open} open={!!mini.win} onClick={() => { if (mini.win) { mini.close(); return; } leaveFull(); setDrawer(null); void mini.open(); }}><MiniIcon /></DrawerTab>}
          <div className="grid grid-cols-3 justify-items-center gap-y-1">
            <IconTab tight label={news.title} onClick={() => setOpen("news")}><News /></IconTab>
            <IconTab tight label={guides.title} onClick={() => setOpen("builds")}><Board /></IconTab>
            <IconTab tight label={t.rank.short} onClick={() => setOpen("rank")}><Podium /></IconTab>
            <IconTab tight label={t.studio.open} onClick={() => setOpen("studio")}><Portrait /></IconTab>
            <IconTab tight label={t.settings.title} onClick={() => setOpen("settings")}><Gear /></IconTab>
            <IconTab tight label={t.giveUp.button} disabled={view.home || camp} onClick={() => setOpen("giveUp")}><Flag /></IconTab>
          </div>
          </SignPost>
        </div>
        <div className={`flex min-w-0 flex-col gap-6 motion-reduce:transition-none xl:absolute xl:inset-y-0 xl:right-0 xl:z-10 xl:w-124 xl:scrollbar-gutter-stable xl:overflow-y-auto xl:overscroll-contain xl:bg-px-ink/80 xl:p-4 xl:transition-[translate,opacity] xl:duration-200 xl:starting:translate-x-8 xl:starting:opacity-0 ${aside ? "" : "xl:hidden"}`}>
          <div id="idle-team" className="scroll-mt-20"><FormationPanel game={game} view={view} cards={cards} lent={lent} note={loanNote("text-px-apple-dark")} heroes={heroes} onOpenCard={openCard} onSwap={setSwapping} /></div>
          {!big && <div className="flex min-w-0 flex-col gap-6">{kit(broad)}</div>}
        </div>
      </div>

      {drawer === "team" && <WoodDialog wide title={t.team} aside={<Purse view={view} />} onClose={() => setDrawer(null)}>{kit(true)}</WoodDialog>}
      {open === "settings" && <Settings link={cast} guest={guest} game={game} full={!!full} onFull={full ? leaveFull : goFull} onReset={() => game.restart()} onTraining={() => setTraining(true)} onClose={() => setOpen(null)} />}
      {(fresh || training) && <Training lent={borrowed.length > 0} heroes={heroes} skins={skins} names={names} home={view.home && !mini.win} onStart={begin} onClose={() => { setPrefs({ taught: true }); setTraining(false); }} />}
      {open === "tree" && <TreeDialog game={game} view={view} heroes={heroes} skins={skins} hero={picked.hero} onHero={(hero) => setPicked((p) => ({ ...p, hero }))} onClose={() => setOpen(null)} />}
      {open === "news" && <NewsDialog save={save} onClose={() => setOpen(null)} />}
      {open === "builds" && <GuidesDialog game={game} save={save} heroes={heroes} signed={signed} onClose={() => setOpen(null)} />}
      {open === "shop" && <ShopDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "forge" && <ForgeDialog game={game} view={view} onClose={() => setOpen(null)} />}
      <ShardToast lucky={view.lucky} shards={save.shards ?? 0} />
      <PieceToast fresh={view.fresh} />
      <PlaceToast opened={view.opened} />
      <FlairToast gift={view.gift} />
      {open === "studio" && <StudioDialog game={game} view={view} guest={guest} onProfile={onProfile && (() => { leaveFull(); void sync.flush().then(onProfile); })} onClose={() => setOpen(null)} />}
      {open === "map" && <JourneyDialog game={game} view={view} note={loanNote("text-px-gold")} onStart={travel} onClose={() => setOpen(null)} />}
      {open === "goals" && <GoalsDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "chest" && <ChestDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "rank" && <RankingDialog rank={rank} guest={guest} onClose={() => setOpen(null)} />}
      {sheet !== null && <HeroSheet game={game} view={view} slot={sheet} name={names[sheet]} skin={skins[sheet]} level={levels[sheet]} xp={trainedOf(save, heroes[sheet].id).xp} onClose={() => setSheet(null)} />}
      {profile !== null && <HeroSheet game={game} view={view} squad={game.muster()} slot={profile} name={names[profile]} skin={skins[profile]} level={levels[profile]} xp={trainedOf(save, heroes[profile].id).xp} onClose={() => setProfile(null)} />}
      {open === "giveUp" && (
        <PixelDialog title={t.giveUp.title} onClose={() => setOpen(null)}>
          {(close) => (
            <div className="flex flex-col gap-5">
              <p className="text-pretty">{t.giveUp.text(quitCost(view.run).toLocaleString(locale))}</p>
              <div className="flex flex-wrap gap-4">
                <PixelButton gold onClick={close}>{t.giveUp.no}</PixelButton>
                <PixelButton onClick={() => { game.giveUp(); close(); }}><Flag />{t.giveUp.yes}</PixelButton>
              </div>
            </div>
          )}
        </PixelDialog>
      )}

      {open === "loan" && <LoanDialog crew={crew} skins={skins} players={players} owned={mine} guest={guest} onSwap={setSwapping} onReady={view.home ? () => setOpen("map") : undefined} onClose={() => { if (borrowed.length) setPrefs({ lent: true }); setOpen((o) => (o === "loan" ? null : o)); }} />}
      {swapping !== null && camp && (
        <SwapDialog seat={swapping} info={heroes[swapping]} leaver={cards[swapping]} players={players} owned={owned} guest={guest} team={team} save={save} onClose={() => setSwapping(null)}
          onPick={(id) => { game.edit((s) => ({ ...s, team: seatIn(team, swapping, id) })); setSwapping(null); }} />
      )}
    </div>
  );
}

/** Botão do menu do celular: desenho em cima, nome embaixo e, quando há algo esperando, a linha dourada. */
const Tile = ({ icon, label, note, on = !!note, onClick }: { icon: ReactNode; label: string; note?: string; on?: boolean; onClick: () => void }) => (
  <PixelButton className="min-h-24 flex-col gap-1! py-2" onClick={onClick}><span className="flex h-10 items-center">{icon}</span><span>{label}{note && <span className={on ? "text-px-gold" : "text-px-dim"}> {note}</span>}</span></PixelButton>
);

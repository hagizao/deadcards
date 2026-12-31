import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AccountGate, AccountNote } from "../components/idle/Account";
import { Arrow, Backpack, Cart, ChestIcon, DrawerTab, Flag, Gear, IconTab, MapIcon, Podium, Scroll, Shelf, SignPost, Speaker } from "../components/idle/DrawerTab";
import { ChestDialog } from "../components/idle/ChestDialog";
import { ForgeDialog } from "../components/idle/ForgeDialog";
import { GoalsDialog } from "../components/idle/GoalsDialog";
import { RankingDialog } from "../components/idle/RankingDialog";
import { useNow } from "../components/idle/useNow";
import { useCaster } from "../components/idle/useCaster";
import { MENU } from "../lib/idle/menuText";
import { MoreDialog, Tile } from "../components/idle/MoreDialog";
import { TeamDialog } from "../components/idle/TeamDialog";
import type { ShopTab, TeamTab } from "../components/idle/Tabs";
import { useTrove } from "../components/idle/useTrove";
import { useRanking } from "../components/idle/useRanking";
import { CHEST_ITEMS, chestAt, chestItems, waiting } from "../lib/idle/goals";
import { FormationDialog } from "../components/idle/FormationPanel";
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
import { offerSlot, type Offer } from "../lib/idle/shop";
import { Stage } from "../components/idle/Stage";
import { StudioDialog } from "../components/idle/StudioDialog";
import { SwapDialog } from "../components/idle/SwapDialog";
import { Training } from "../components/idle/Training";
import { GuidesDialog } from "../components/idle/GuidesDialog";
import { NewsDialog } from "../components/idle/NewsDialog";
import { TreeDialog } from "../components/idle/TreeDialog";
import { useMedia } from "../components/idle/useMedia";
import { Wood } from "../components/idle/WoodDialog";
import { useFallAlert } from "../components/idle/useFallAlert";
import { useMusic } from "../components/idle/useMusic";
import { useData } from "../lib/data";
import { useLang, useLocale, useT } from "../lib/i18n";
import { ENDLESS, spotLabel } from "../lib/idle/places";
import { Game, quitCost, type HeroInfo, type Mode, type Run } from "../lib/idle/game";
import { crewOf, drawLoan, lineupOf, peopleIn } from "../lib/idle/loan";
import { LOAN } from "../lib/idle/loanText";
import { LoanDialog, LoanNote } from "../components/idle/LoanDialog";
import { SEATS, skinOf } from "../lib/idle/cast";
import { setPrefs, usePrefs } from "../lib/idle/prefs";
import { short } from "../lib/idle/render";
import { levelOf, levelShare, pointsAt } from "../lib/idle/level";
import { FORGE } from "../lib/idle/forge";
import { heroPower } from "../lib/idle/engine";
import { buildOf, equipBest, loadSave, TEAM_SIZE, trainedOf } from "../lib/idle/save";
import { seatIn } from "../lib/idle/swap";
import { Sync } from "../lib/idle/sync";
import { spent } from "../lib/idle/tree";
import { playSound } from "../lib/idle/sound";
import { IDLE, runSpot } from "../lib/idle/text";
import { useMyCards } from "../lib/myCards";

/**
 * Jogo idle (/game, "Cards Game" no menu): três cartas viram bonecos em pixel e lutam sozinhas contra ondas sem fim.
 * O progresso fica neste navegador e, com login, na conta (lib/idle/sync.ts). Regras em lib/idle.
 */

const NOBODY: ReadonlySet<string> = new Set();

export function Idle({ onOpenCard, onProfile }: { onOpenCard: (id: string) => void; /** Vai para a página de perfil de quem está logado. */ onProfile?: () => void }) {
  const t = useT(IDLE), menu = useT(MENU), trove = useTrove();
  const locale = useLocale(), loan = useT(LOAN);
  const { players, me } = useData(), { owned, failed } = useMyCards();
  const [game] = useState(() => new Game(loadSave()));
  const [sync] = useState(() => new Sync(game));
  useEffect(() => {
    // antes do sync: é esta gravação que ele manda para a conta ao fechar
    const shut = () => game.shut();
    addEventListener("pagehide", shut);
    sync.start();
    return () => { removeEventListener("pagehide", shut); shut(); sync.stop(); };
  }, [game, sync]);
  const cloud = useSyncExternalStore(sync.subscribe, sync.getState), ranked = useSyncExternalStore(sync.subscribe, sync.getRanked);
  const mini = useMini(t.title);
  const fellAt = useCallback((run: Run) => runSpot(t, run), [t]);
  useFallAlert(game, t.alert, fellAt);
  const prefs = usePrefs(), loud = (prefs.sound && prefs.volume > 0) || (prefs.music && prefs.musicVolume > 0) || (prefs.runMusic && prefs.runVolume > 0);
  const view = useSyncExternalStore(game.subscribe, game.getView);
  useMusic(view.phase === "dead" ? "menu" : "run", !!mini.win);
  const { save } = view;
  /** Herói à mostra nas telas do time. */
  const [hero, setHero] = useState(0);
  const [swapping, setSwapping] = useState<number | null>(null);

  // recolhido, sobra só a seta
  const big = useMedia("(min-width: 80rem)"), { folded } = prefs;
  const [open, setOpen] = useState<"settings" | "giveUp" | "tree" | "shop" | "forge" | "goals" | "chest" | "rank" | "map" | "studio" | "loan" | "news" | "builds" | "team" | "trade" | "formation" | "more" | "beasts" | null>(null);
  /** A oferta escolhida na loja: continua escolhida quando a pessoa vai comparar com o time e volta. */
  const [wish, setWish] = useState<Offer | null>(null);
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
  // Esc sai da janela toda; da tela cheia quem sai é o próprio navegador
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open], [role=dialog]")) return;
      setFull((f) => (f === "window" ? null : f));
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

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
  const rank = useRanking(view.home || open === "rank", ranked);
  // primeira visita: só depois que a conta respondeu, para não ensinar quem já joga em outro aparelho
  const fresh = !prefs.taught && typeof cloud === "string" && cloud !== "loading" && cloud !== "elsewhere" && !save.best && !save.souls && !Object.keys(save.cards ?? {}).length;
  const now = useNow(), prizes = waiting(save, now), chest = chestItems(chestAt(save.chest, now));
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
  const openTree = () => setOpen("tree");
  const fighting = !view.home && !camp;
  /** Fecha só a tela que pediu: ao trocar de aba, a que sai não derruba a que entra. */
  const leave = (from: NonNullable<typeof open>) => setOpen((o) => (o === from ? null : o));
  const toTab = (to: TeamTab) => setOpen(({ items: "team", skills: "tree", formation: "formation", builds: "builds" } as const)[to]);
  const toStall = (to: ShopTab) => setOpen(to === "items" ? "trade" : to);
  /** Sair da loja de vez larga a oferta. */
  const leaveShop = (from: "shop" | "trade" | "forge") => { leave(from); setWish(null); };
  /** Toda run sai pela Jornada: a pessoa escolhe para onde vai. Antes da primeira com carta emprestada vem o aviso. */
  const begin = () => { setOpen(stuck || (borrowed.length && !prefs.lent) ? "loan" : "map"); };
  /** A coleção já dá um time: de volta ao Esconderijo, para escolher as cartas. */
  const build = () => { game.goHome(); setOpen("loan"); };
  const travel = (to: number | Mode) => { if (stuck) { begin(); return; } setOpen(null); if (typeof to === "number") game.goTo(to); game.start(typeof to === "number" ? undefined : to); };
  const fightAgain = () => { game.again(); };
  // atalhos do teclado: as placas pelo número e Espaço para sair do Esconderijo
  const keys = useRef<(key: string) => boolean>(() => false);
  useEffect(() => {
    keys.current = (key) => {
      const at = "12345".indexOf(key);
      if (key === " " && view.home && !mini.win) begin();
      else if (key === " " && view.victory) game.goOn();
      else if (at >= 0) setOpen((["map", "team", "shop", "goals", "more"] as const)[at]);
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
      <p className="max-w-3xl font-pixel text-pixel text-pretty text-dl-text"><span className="text-px-gold">{t.away(Math.round(view.away.seconds / 60))}.</span> {t.awayText(view.away.items, short(view.away.souls), view.away.best)}{!!view.away.looks?.length && <span className="text-px-gold"> {t.look.away(view.away.looks.map((k) => trove(k).name).join(", "))}</span>}{!!view.away.levels && <span className="text-px-gold"> {t.level.away(view.away.levels)}</span>}</p>
      <PixelButton onClick={() => game.closeAway()}>{t.close}</PixelButton>
    </div>
  );

  const openMini = () => { if (mini.win) { mini.close(); return; } leaveFull(); void mini.open(); };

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
                <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} full={false} mini stuck={stuck ? loan.mini : undefined} />
                <div className="absolute right-2 bottom-2 z-10 opacity-0 transition-opacity focus-within:opacity-100 hover:opacity-100 [main:hover>&]:opacity-100"><IconTab label={loud ? t.mini.mute : t.mini.sound} onClick={() => setPrefs({ sound: !loud, music: !loud, runMusic: !loud })}><Speaker on={loud} /></IconTab></div>
              </main>
            </Mini>
          </>
        ) : view.home ? <Hideout view={view} skins={skins} heroes={heroes} free={free} prizes={prizes} full={!!full} onStart={begin} onTree={() => openTree()} onTeam={() => setOpen("team")} onShop={() => setOpen("shop")} rank={rank.data} guest={guest} onChest={() => setOpen("chest")} onRank={() => setOpen("rank")} onGoals={() => setOpen("goals")} ready={smelted > 0} onPost={(to) => setOpen(({ forge: "forge", news: "news", beasts: "beasts", builds: "builds", table: "formation", mirror: "studio" } as const)[to])} />
          : <Stage game={game} view={view} skins={skins} names={names} levels={levels} shares={shares} menu={big && !folded && !camp && !view.victory} full={!!full} onHero={setSheet} />}
        <AccountGate state={cloud} sync={sync} />
        {/* no celular o fim da run vem logo abaixo do cenário, antes dos botões */}
        {camp && !view.home && !mini.win && (
          <div className="flex xl:absolute xl:inset-y-0 xl:right-52 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4">
            <div className="w-full xl:flex xl:max-h-full xl:max-w-4xl"><RunReport view={view} skins={skins} names={names} points={free} heroes={heroes} onPoints={() => openTree()} onGear={() => { game.edit((s) => equipBest(s, heroes)); playSound("pop"); }} onHome={() => game.goHome()} onAgain={fightAgain} onBuild={next.owing ? build : undefined} /></div>
          </div>
        )}
        {view.victory && !mini.win && (
          <div className="flex xl:absolute xl:inset-y-0 xl:right-52 xl:left-0 xl:z-10 xl:items-center xl:justify-center xl:p-4">
            <div className="w-full xl:flex xl:max-h-full xl:max-w-4xl"><VictoryPanel victory={view.victory} skins={skins} onGo={() => game.goOn()} onHome={() => game.retire()} /></div>
          </div>
        )}
        <div className="flex flex-wrap gap-4 pixel-tan xl:hidden">
          {view.home && !mini.win && <StartButton className="w-full" label={t.home.start} onClick={begin} />}
          <div className={`grid w-full grid-cols-2 gap-4 ${view.home && !mini.win ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
            {view.home && !mini.win ? <>
              {/* o resto já se abre tocando no cenário: o time, a loja e, na Oficina, a forja, o jornal, a formação e o perfil */}
              <Tile icon={<Scroll />} label={t.goals.tab} note={prizes > 0 ? t.goals.ready(prizes) : undefined} onClick={() => setOpen("goals")} />
              <Tile icon={<ChestIcon big />} label={t.chest.short} note={`${chest}/${CHEST_ITEMS}`} on={chest > 0} onClick={() => setOpen("chest")} />
              <Tile icon={<Podium big />} label={t.rank.short} onClick={() => setOpen("rank")} />
              <Tile icon={<Gear big />} label={t.settings.title} onClick={() => setOpen("settings")} />
            </> : <>
              <Tile icon={<MapIcon />} label={t.map.tab} onClick={() => setOpen("map")} />
              <Tile icon={<Backpack />} label={menu.team} note={free > 0 ? t.tree.points(free) : undefined} onClick={() => setOpen("team")} />
              <Tile icon={<Cart />} label={t.shop.tab} note={smelted ? t.goals.ready(smelted) : undefined} onClick={() => setOpen("shop")} />
              <Tile icon={<Scroll />} label={t.goals.tab} note={prizes > 0 ? t.goals.ready(prizes) : undefined} onClick={() => setOpen("goals")} />
              <Tile icon={<ChestIcon big />} label={t.chest.short} note={`${chest}/${CHEST_ITEMS}`} on={chest > 0} onClick={() => setOpen("chest")} />
              <Tile icon={<Shelf />} label={menu.more} onClick={() => setOpen("more")} />
            </>}
            {fighting && <div className="col-span-full flex flex-col"><PixelButton onClick={() => setOpen("giveUp")}><Flag />{t.giveUp.button}</PixelButton></div>}
          </div>
        </div>
        <div className="absolute top-4 right-4 z-20 hidden items-start gap-4 xl:flex">
          {view.home && !mini.win ? <IconTab label={t.settings.title} onClick={() => setOpen("settings")}><Gear big /></IconTab> : <><IconTab label={folded ? t.menu.unfold : t.menu.fold} expanded={!folded} onClick={() => { setPrefs({ folded: !folded }); }}><Arrow left={folded} /></IconTab>
          <SignPost pair className={folded ? "hidden" : "flex"}>
            <DrawerTab kind="map" label={t.map.tab} open={open === "map"} onClick={() => setOpen("map")}><MapIcon /></DrawerTab>
            <DrawerTab kind="team" label={menu.team} open={false} badge={free} onClick={() => setOpen("team")}><Backpack /></DrawerTab>
            <DrawerTab kind="shop" label={t.shop.tab} open={false} badge={smelted} onClick={() => setOpen("shop")}><Cart /></DrawerTab>
            <DrawerTab kind="goals" label={t.goals.tab} open={open === "goals"} badge={prizes} onClick={() => setOpen("goals")}><Scroll /></DrawerTab>
            <DrawerTab kind="mini" label={menu.more} open={open === "more"} onClick={() => setOpen("more")}><Shelf /></DrawerTab>
            {fighting && <DrawerTab kind="quit" label={t.giveUp.yes} open={open === "giveUp"} onClick={() => setOpen("giveUp")}><Flag big /></DrawerTab>}
          </SignPost></>}
        </div>
      </div>

      {(open === "team" || open === "trade") && <TeamDialog key={open} trade={open === "trade" ? { slot: wish ? offerSlot(wish) : undefined, badge: smelted, onGo: toStall } : undefined} game={game} view={view} heroes={heroes} skins={skins} specials={cards.map((c) => !!c?.special)} lent={lent} hero={hero} onHero={setHero} free={free} onGo={toTab} onSheet={() => setProfile(hero)} onShop={() => setOpen("shop")} onClose={() => (open === "trade" ? leaveShop("trade") : leave("team"))} />}
      {open === "formation" && <FormationDialog game={game} view={view} cards={cards} lent={lent} note={loanNote("text-px-apple-dark")} heroes={heroes} free={free} onGo={toTab} onOpenCard={(id) => { setOpen(null); openCard(id); }} onSwap={setSwapping} onClose={() => leave("formation")} />}
      {open === "more" && <MoreDialog chest={chest} mini={canMini() && (!view.home || !!mini.win)} onPick={(to) => { if (to === "mini") { setOpen(null); openMini(); } else setOpen(to); }} onClose={() => leave("more")} />}
      {open === "settings" && <Settings link={cast} guest={guest} game={game} full={!!full} onFull={full ? leaveFull : goFull} onReset={() => game.restart()} onTraining={() => setTraining(true)} onClose={() => setOpen(null)} />}
      {(fresh || training) && <Training lent={borrowed.length > 0} heroes={heroes} skins={skins} names={names} home={view.home && !mini.win} onStart={begin} onClose={() => { setPrefs({ taught: true }); setTraining(false); }} />}
      {open === "tree" && <TreeDialog game={game} view={view} heroes={heroes} skins={skins} hero={hero} onHero={setHero} onGo={toTab} onClose={() => leave("tree")} />}
      {(open === "news" || open === "beasts") && <NewsDialog key={open} start={open === "beasts" ? "beasts" : "items"} save={save} onClose={() => setOpen(null)} />}
      {open === "builds" && <GuidesDialog game={game} save={save} heroes={heroes} signed={signed} free={free} onGo={toTab} onClose={() => leave("builds")} />}
      {open === "shop" && <ShopDialog game={game} view={view} heroes={heroes} skins={skins} forge={smelted} wish={wish} onWish={setWish} onGo={toStall} onClose={() => leaveShop("shop")} />}
      {open === "forge" && <ForgeDialog game={game} view={view} onGo={toStall} onClose={() => leaveShop("forge")} />}
      <ShardToast lucky={view.lucky} shards={save.shards ?? 0} />
      <PieceToast fresh={view.fresh} />
      <PlaceToast opened={view.opened} />
      <FlairToast gift={view.gift} />
      {open === "studio" && <StudioDialog game={game} view={view} guest={guest} onProfile={onProfile && (() => { leaveFull(); void sync.flush().then(onProfile); })} onClose={() => setOpen(null)} />}
      {open === "map" && <JourneyDialog game={game} view={view} note={loanNote("text-px-gold")} onStart={travel} onClose={() => setOpen(null)} />}
      {open === "goals" && <GoalsDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "chest" && <ChestDialog game={game} view={view} onClose={() => setOpen(null)} />}
      {open === "rank" && <RankingDialog rank={rank} guest={guest} onClose={() => setOpen(null)} />}
      {sheet !== null && <HeroSheet game={game} view={view} slot={sheet} name={names[sheet]} skin={skins[sheet]} power={heroPower(buildOf(save, heroes[sheet], sheet))} level={levels[sheet]} xp={trainedOf(save, heroes[sheet].id).xp} onClose={() => setSheet(null)} />}
      {profile !== null && <HeroSheet game={game} view={view} squad={game.muster()} slot={profile} name={names[profile]} skin={skins[profile]} power={heroPower(buildOf(save, heroes[profile], profile))} level={levels[profile]} xp={trainedOf(save, heroes[profile].id).xp} onClose={() => setProfile(null)} />}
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

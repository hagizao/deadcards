import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ACHIEVEMENT_RARITIES, achievementsFor, isGame, type Achievement, type AchievementId, type AchievementRarity } from "../lib/achievements";
import { useData } from "../lib/data";
import { strings, useLocale, useT } from "../lib/i18n";
import { MAX_FAVORITES } from "../lib/profile";
import type { Feats } from "../lib/idle/front";
import { easeOut, pill } from "../lib/ui";
import { cascade, useSettled } from "../lib/motion";
import { FillBar } from "./Motion";
import { Icon } from "./Icon";
import { PixelApple } from "./PixelApple";

type Text = { title: string; desc: (goal: number) => string };
type Texts = {
  heading: string; done: (n: number, total: number) => string; collection: (pct: number) => string; cards: (n: number, total: number) => string; all: string; unlocked: string; fresh: string; locked: string; showAll: (n: number) => string; showLess: string;
  rarities: Record<AchievementRarity, string>; items: Record<AchievementId, Text>;
};

const S = strings<Texts>({
  pt: {
    heading: "Conquistas", done: (n, total) => `${n} de ${total}`, collection: (p) => `${p}% da coleção`, cards: (n, total) => `${n} de ${total} cartas`, all: "Todas", unlocked: "Desbloqueada", fresh: "Nova!", locked: "Bloqueada", showAll: (n) => `Ver todas (${n})`, showLess: "Mostrar menos",
    rarities: { bronze: "Bronze", silver: "Prata", gold: "Ouro", diamond: "Diamante" },
    items: {
      "first-card": { title: "Primeira carta", desc: () => "Tenha sua primeira carta." },
      "profile-card": { title: "Essa é a minha cara", desc: () => "Monte a sua carta de perfil." },
      "first-favorite": { title: "Queridinha", desc: () => "Marque uma carta como favorita." },
      "five-cards": { title: "Começando a coleção", desc: (g) => `Tenha ${g} cartas.` },
      "first-played": { title: "Outro herói", desc: () => "Tenha uma carta de herói jogado." },
      "ovr-85": { title: "Promessa", desc: () => "Tenha uma carta com OVR 85 ou mais." },
      "twenty-five": { title: "Colecionador", desc: (g) => `Tenha ${g} cartas.` },
      "all-roles": { title: "Time equilibrado", desc: () => "Tenha uma carta de cada função." },
      "five-teams": { title: "Sem bandeira", desc: (g) => `Tenha cartas de ${g} times diferentes.` },
      "ovr-90": { title: "Classe mundial", desc: () => "Tenha uma carta com OVR 90 ou mais." },
      "played-10": { title: "Fora da zona de conforto", desc: (g) => `Tenha ${g} cartas de herói jogado.` },
      "favorites-max": { title: "Pódio", desc: (g) => `Tenha ${g} cartas favoritas.` },
      "same-hero": { title: "Especialista", desc: (g) => `Tenha ${g} cartas do mesmo herói.` },
      "roster-1": { title: "Time fechado", desc: () => "Complete o elenco de 1 time." },
      "fifty": { title: "Álbum cheio", desc: (g) => `Tenha ${g} cartas.` },
      "world": { title: "Volta ao mundo", desc: () => "Tenha cartas de times de todas as regiões." },
      "special-1": { title: "Edição especial", desc: () => "Tenha uma carta especial." },
      "full-player": { title: "Fã número 1", desc: () => "Tenha todas as versões de um jogador." },
      "heroes-20": { title: "Pool infinito", desc: (g) => `Tenha cartas de ${g} heróis diferentes.` },
      "elite": { title: "Elite", desc: (g) => `Tenha ${g} cartas com OVR 93 ou mais.` },
      "roster-2": { title: "Dono da liga", desc: () => "Complete o elenco de 2 times." },
      "hundred": { title: "Centenário", desc: (g) => `Tenha ${g} cartas.` },
      "half": { title: "Meio caminho", desc: () => "Tenha metade de todas as cartas do jogo." },
      "specials-3": { title: "Caçador de especiais", desc: (g) => `Tenha ${g} cartas especiais.` },
      "ovr-95": { title: "Lenda", desc: () => "Tenha uma carta com OVR 95 ou mais." },
      "roster-3": { title: "Dinastia", desc: () => "Complete o elenco de 3 times." },
      "streak-7": { title: "Semana firme", desc: (g) => `Resgate o prêmio diário em ${g} dias.` },
      "streak-30": { title: "Mês inteiro", desc: (g) => `Resgate o prêmio diário em ${g} dias.` },
      "cycles-3": { title: "Ciclo de ferro", desc: (g) => `Complete ${g} ciclos do resgate diário.` },
      "game-waves": { title: "Uma volta no quarteirão", desc: (g) => `Vença ${g} ondas no Cards Game.` },
      "game-bosses": { title: "Tamanho não é documento", desc: (g) => `Derrote ${g} chefões no Cards Game.` },
      "game-level-10": { title: "Pegando o jeito", desc: (g) => `Leve uma carta ao nível ${g} no Cards Game.` },
      "game-place-1": { title: "Próxima parada", desc: () => "Vença o primeiro local da jornada." },
      "game-kills": { title: "Limpeza noturna", desc: (g) => `Derrote ${g.toLocaleString("pt-BR")} inimigos no Cards Game.` },
      "game-contracts": { title: "Trato é trato", desc: (g) => `Cumpra ${g} contratos do dia no Cards Game.` },
      "game-level-50": { title: "Calo na mão", desc: (g) => `Leve uma carta ao nível ${g} no Cards Game.` },
      "game-place-5": { title: "Meia cidade", desc: (g) => `Vença ${g} locais da jornada.` },
      "game-hunt": { title: "Troféu da semana", desc: () => "Derrote o chefão da semana no Cards Game." },
      "game-chests": { title: "Caçador de baús", desc: (g) => `Abra o Baú de Aventura ${g} vezes.` },
      "game-looks": { title: "Bem-vestido", desc: (g) => `Junte ${g} cosméticos no Cards Game.` },
      "game-journey": { title: "A cidade é sua", desc: (g) => `Vença os ${g} locais da jornada.` },
      "game-level-100": { title: "No topo", desc: (g) => `Leve uma carta ao nível ${g} no Cards Game.` },
      "game-endless": { title: "Noite sem fim", desc: (g) => `Chegue à onda ${g} do infinito.` },
    },
  },
  en: {
    heading: "Achievements", done: (n, total) => `${n} of ${total}`, collection: (p) => `${p}% of the collection`, cards: (n, total) => `${n} of ${total} cards`, all: "All", unlocked: "Unlocked", fresh: "New!", locked: "Locked", showAll: (n) => `Show all (${n})`, showLess: "Show less",
    rarities: { bronze: "Bronze", silver: "Silver", gold: "Gold", diamond: "Diamond" },
    items: {
      "first-card": { title: "First card", desc: () => "Get your first card." },
      "profile-card": { title: "That's me", desc: () => "Build your profile card." },
      "first-favorite": { title: "Teacher's pet", desc: () => "Mark a card as favorite." },
      "five-cards": { title: "Starting out", desc: (g) => `Own ${g} cards.` },
      "first-played": { title: "Another hero", desc: () => "Own a played-hero card." },
      "ovr-85": { title: "Prospect", desc: () => "Own a card with 85 OVR or more." },
      "twenty-five": { title: "Collector", desc: (g) => `Own ${g} cards.` },
      "all-roles": { title: "Balanced team", desc: () => "Own a card of every role." },
      "five-teams": { title: "No colors", desc: (g) => `Own cards from ${g} different teams.` },
      "ovr-90": { title: "World class", desc: () => "Own a card with 90 OVR or more." },
      "played-10": { title: "Off the comfort zone", desc: (g) => `Own ${g} played-hero cards.` },
      "favorites-max": { title: "Podium", desc: (g) => `Have ${g} favorite cards.` },
      "same-hero": { title: "Specialist", desc: (g) => `Own ${g} cards of the same hero.` },
      "roster-1": { title: "Full squad", desc: () => "Complete 1 team's roster." },
      "fifty": { title: "Full album", desc: (g) => `Own ${g} cards.` },
      "world": { title: "Around the world", desc: () => "Own cards from teams in every region." },
      "special-1": { title: "Special edition", desc: () => "Own a special card." },
      "full-player": { title: "Number one fan", desc: () => "Own every version of one player." },
      "heroes-20": { title: "Endless pool", desc: (g) => `Own cards of ${g} different heroes.` },
      "elite": { title: "Elite", desc: (g) => `Own ${g} cards with 93 OVR or more.` },
      "roster-2": { title: "League owner", desc: () => "Complete 2 teams' rosters." },
      "hundred": { title: "Centurion", desc: (g) => `Own ${g} cards.` },
      "half": { title: "Halfway there", desc: () => "Own half of every card in the game." },
      "specials-3": { title: "Special hunter", desc: (g) => `Own ${g} special cards.` },
      "ovr-95": { title: "Legend", desc: () => "Own a card with 95 OVR or more." },
      "roster-3": { title: "Dynasty", desc: () => "Complete 3 teams' rosters." },
      "streak-7": { title: "Steady week", desc: (g) => `Claim the daily reward on ${g} days.` },
      "streak-30": { title: "Whole month", desc: (g) => `Claim the daily reward on ${g} days.` },
      "cycles-3": { title: "Iron cycle", desc: (g) => `Complete ${g} daily reward cycles.` },
      "game-waves": { title: "Around the block", desc: (g) => `Clear ${g} waves in the Cards Game.` },
      "game-bosses": { title: "Size doesn't matter", desc: (g) => `Beat ${g} bosses in the Cards Game.` },
      "game-level-10": { title: "Getting the hang of it", desc: (g) => `Take a card to level ${g} in the Cards Game.` },
      "game-place-1": { title: "Next stop", desc: () => "Clear the first place of the journey." },
      "game-kills": { title: "Night cleaning", desc: (g) => `Take down ${g.toLocaleString("en-US")} enemies in the Cards Game.` },
      "game-contracts": { title: "A deal is a deal", desc: (g) => `Finish ${g} daily contracts in the Cards Game.` },
      "game-level-50": { title: "Seasoned hands", desc: (g) => `Take a card to level ${g} in the Cards Game.` },
      "game-place-5": { title: "Half the city", desc: (g) => `Clear ${g} places of the journey.` },
      "game-hunt": { title: "Trophy of the week", desc: () => "Beat the weekly boss in the Cards Game." },
      "game-chests": { title: "Chest hunter", desc: (g) => `Open the Adventure Chest ${g} times.` },
      "game-looks": { title: "Well dressed", desc: (g) => `Collect ${g} cosmetics in the Cards Game.` },
      "game-journey": { title: "The city is yours", desc: (g) => `Clear all ${g} places of the journey.` },
      "game-level-100": { title: "At the top", desc: (g) => `Take a card to level ${g} in the Cards Game.` },
      "game-endless": { title: "Endless night", desc: (g) => `Reach wave ${g} in endless mode.` },
    },
  },
  es: {
    heading: "Logros", done: (n, total) => `${n} de ${total}`, collection: (p) => `${p}% de la colección`, cards: (n, total) => `${n} de ${total} cartas`, all: "Todos", unlocked: "Desbloqueado", fresh: "¡Nuevo!", locked: "Bloqueado", showAll: (n) => `Ver todos (${n})`, showLess: "Mostrar menos",
    rarities: { bronze: "Bronce", silver: "Plata", gold: "Oro", diamond: "Diamante" },
    items: {
      "first-card": { title: "Primera carta", desc: () => "Consigue tu primera carta." },
      "profile-card": { title: "Ese soy yo", desc: () => "Arma tu carta de perfil." },
      "first-favorite": { title: "Consentida", desc: () => "Marca una carta como favorita." },
      "five-cards": { title: "Empezando la colección", desc: (g) => `Ten ${g} cartas.` },
      "first-played": { title: "Otro héroe", desc: () => "Ten una carta de héroe jugado." },
      "ovr-85": { title: "Promesa", desc: () => "Ten una carta con OVR 85 o más." },
      "twenty-five": { title: "Coleccionista", desc: (g) => `Ten ${g} cartas.` },
      "all-roles": { title: "Equipo equilibrado", desc: () => "Ten una carta de cada rol." },
      "five-teams": { title: "Sin bandera", desc: (g) => `Ten cartas de ${g} equipos distintos.` },
      "ovr-90": { title: "Clase mundial", desc: () => "Ten una carta con OVR 90 o más." },
      "played-10": { title: "Fuera de la zona de confort", desc: (g) => `Ten ${g} cartas de héroe jugado.` },
      "favorites-max": { title: "Podio", desc: (g) => `Ten ${g} cartas favoritas.` },
      "same-hero": { title: "Especialista", desc: (g) => `Ten ${g} cartas del mismo héroe.` },
      "roster-1": { title: "Equipo cerrado", desc: () => "Completa la plantilla de 1 equipo." },
      "fifty": { title: "Álbum lleno", desc: (g) => `Ten ${g} cartas.` },
      "world": { title: "Vuelta al mundo", desc: () => "Ten cartas de equipos de todas las regiones." },
      "special-1": { title: "Edición especial", desc: () => "Ten una carta especial." },
      "full-player": { title: "Fan número 1", desc: () => "Ten todas las versiones de un jugador." },
      "heroes-20": { title: "Pool infinito", desc: (g) => `Ten cartas de ${g} héroes distintos.` },
      "elite": { title: "Élite", desc: (g) => `Ten ${g} cartas con OVR 93 o más.` },
      "roster-2": { title: "Dueño de la liga", desc: () => "Completa la plantilla de 2 equipos." },
      "hundred": { title: "Centenario", desc: (g) => `Ten ${g} cartas.` },
      "half": { title: "A mitad de camino", desc: () => "Ten la mitad de todas las cartas del juego." },
      "specials-3": { title: "Cazador de especiales", desc: (g) => `Ten ${g} cartas especiales.` },
      "ovr-95": { title: "Leyenda", desc: () => "Ten una carta con OVR 95 o más." },
      "roster-3": { title: "Dinastía", desc: () => "Completa la plantilla de 3 equipos." },
      "streak-7": { title: "Semana firme", desc: (g) => `Reclama la recompensa diaria en ${g} días.` },
      "streak-30": { title: "Mes entero", desc: (g) => `Reclama la recompensa diaria en ${g} días.` },
      "cycles-3": { title: "Ciclo de hierro", desc: (g) => `Completa ${g} ciclos de la recompensa diaria.` },
      "game-waves": { title: "Una vuelta a la manzana", desc: (g) => `Vence ${g} oleadas en el Cards Game.` },
      "game-bosses": { title: "El tamaño no importa", desc: (g) => `Derrota a ${g} jefes en el Cards Game.` },
      "game-level-10": { title: "Tomándole la mano", desc: (g) => `Lleva una carta al nivel ${g} en el Cards Game.` },
      "game-place-1": { title: "Próxima parada", desc: () => "Vence el primer lugar del viaje." },
      "game-kills": { title: "Limpieza nocturna", desc: (g) => `Derrota a ${g.toLocaleString("es-419")} enemigos en el Cards Game.` },
      "game-contracts": { title: "Trato hecho", desc: (g) => `Cumple ${g} contratos del día en el Cards Game.` },
      "game-level-50": { title: "Manos con oficio", desc: (g) => `Lleva una carta al nivel ${g} en el Cards Game.` },
      "game-place-5": { title: "Media ciudad", desc: (g) => `Vence ${g} lugares del viaje.` },
      "game-hunt": { title: "Trofeo de la semana", desc: () => "Derrota al jefe de la semana en el Cards Game." },
      "game-chests": { title: "Cazador de cofres", desc: (g) => `Abre el Cofre de Aventura ${g} veces.` },
      "game-looks": { title: "Bien vestido", desc: (g) => `Reúne ${g} cosméticos en el Cards Game.` },
      "game-journey": { title: "La ciudad es tuya", desc: (g) => `Vence los ${g} lugares del viaje.` },
      "game-level-100": { title: "En la cima", desc: (g) => `Lleva una carta al nivel ${g} en el Cards Game.` },
      "game-endless": { title: "Noche sin fin", desc: (g) => `Llega a la oleada ${g} del infinito.` },
    },
  },
});

// classes inteiras por raridade (borda e cor em src/index.css) e o ícone de cada uma
const TILE: Record<AchievementRarity, string> = { bronze: "ach-tile ach-bronze", silver: "ach-tile ach-silver", gold: "ach-tile ach-gold", diamond: "ach-tile ach-diamond" };
const ICON = { bronze: "medal", silver: "star", gold: "trophy", diamond: "gem" } as const;
const COLOR: Record<AchievementRarity, string> = { bronze: "text-ach-bronze", silver: "text-ach-silver", gold: "text-ach-gold", diamond: "text-ach-diamond" };
// recolhida, a seção mostra só as primeiras (desbloqueadas e as mais perto de sair)
const COLLAPSED = 12;
// no celular a coluna é única: recolhida mostra menos para as favoritas não ficarem lá embaixo
const COLLAPSED_SMALL = 4;
const RANK: Record<AchievementRarity, number> = { bronze: 0, silver: 1, gold: 2, diamond: 3 };

/** `seenKey`: só no seu perfil. Guarda no navegador as conquistas já vistas para destacar as que acabaram de sair. */
export function Achievements({ ids, profileCard, favorites, streak, game, collapsible = false, seenKey }: { /** Números do Cards Game; sem eles, a pessoa ainda não jogou. */ game?: Feats; ids: string[]; profileCard: boolean; favorites: number; streak?: { best: number; cycles: number }; collapsible?: boolean; seenKey?: string }) {
  const t = useT(S);
  const { players, teams } = useData();
  const [rarity, setRarity] = useState<AchievementRarity | "game">();
  const [open, setOpen] = useState(!collapsible);
  const all = achievementsFor(players, teams, ids, { profileCard, favorites: Math.min(favorites, MAX_FAVORITES), streakBest: streak?.best, cycles: streak?.cycles, game });
  const done = all.filter((a) => a.done).length;
  // conta nova (nada desbloqueado): só as próximas 3, em vez de uma parede de zeros
  const cap = done === 0 ? 3 : COLLAPSED;
  const settled = useSettled();
  const doneIds = all.filter((a) => a.done).map((a) => a.id);
  // conquistas desbloqueadas desde a última visita (lidas uma vez, ao abrir o perfil)
  const [fresh] = useState(() => {
    if (!seenKey) return new Set<string>();
    const raw = localStorage.getItem(seenKey);
    // primeira visita: tudo conta como já visto, para não acender tudo de uma vez
    if (raw === null) return new Set<string>();
    const seen = new Set<string>(JSON.parse(raw) as string[]);
    return new Set(doneIds.filter((id) => !seen.has(id)));
  });
  const doneKey = doneIds.join(",");
  useEffect(() => {
    if (seenKey) localStorage.setItem(seenKey, JSON.stringify(doneKey ? doneKey.split(",") : []));
  }, [seenKey, doneKey]);
  // progresso na coleção toda, na mesma linha do título
  const owned = new Set(ids);
  const mine = players.filter((p) => owned.has(p.id)).length;
  const pct = players.length ? Math.round((mine / players.length) * 100) : 0;
  // desbloqueadas primeiro (as mais raras na frente); depois as mais perto de sair
  const shown = all.filter((a) => !rarity || (rarity === "game" ? isGame(a.id) : a.rarity === rarity))
    .map((a, i) => ({ a, i }))
    .sort((x, y) => Number(y.a.done) - Number(x.a.done)
      || (x.a.done ? RANK[y.a.rarity] - RANK[x.a.rarity] : y.a.value / y.a.goal - x.a.value / x.a.goal)
      || x.i - y.i)
    .map(({ a }) => a);

  return (
    <section aria-labelledby="achievements-title" className="flex min-w-0 flex-1 flex-col gap-5 border-t border-zinc-200/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
        <div className="flex items-baseline gap-3">
          <h2 id="achievements-title" className="font-display text-4xl font-black text-area title-depth">{t.heading}</h2>
          <span className="text-[1.3125rem] whitespace-nowrap text-zinc-300 tabular-nums">{t.done(done, all.length)}</span>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="text-[1.75rem] font-extrabold whitespace-nowrap text-dl-text tabular-nums">{t.collection(pct)}</span>
          <span className="text-[1.3125rem] whitespace-nowrap text-zinc-400 tabular-nums">{t.cards(mine, players.length)}</span>
          <div role="progressbar" aria-label={t.collection(pct)} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-2 max-w-60 min-w-24 flex-1 rounded-full bg-zinc-800">
            <FillBar pct={pct} delay={0.2} className="h-full rounded-full" barClassName="bg-dl-text" />
          </div>
        </div>
      </div>
      <div role="group" aria-label={t.heading} className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!rarity} onClick={() => setRarity(undefined)} className={pill(!rarity)}>{t.all}</button>
        {ACHIEVEMENT_RARITIES.map((r) => {
          const of = all.filter((a) => a.rarity === r);
          return (
            <button key={r} type="button" aria-pressed={rarity === r} onClick={() => setRarity(rarity === r ? undefined : r)} className={pill(rarity === r)}>
              <Icon name={ICON[r]} className={`size-4 ${COLOR[r]}`} />
              {t.rarities[r]}
              <span className="tabular-nums opacity-70">{of.filter((a) => a.done).length}/{of.length}</span>
            </button>
          );
        })}
        <button type="button" aria-pressed={rarity === "game"} onClick={() => setRarity(rarity === "game" ? undefined : "game")} className={pill(rarity === "game")}>
          <PixelApple className="size-4" />
          Cards Game
          <span className="tabular-nums opacity-70">{all.filter((a) => isGame(a.id) && a.done).length}/{all.filter((a) => isGame(a.id)).length}</span>
        </button>
      </div>
      <ul id="achievements-list" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false} mode="popLayout">
          {(open ? shown : shown.slice(0, cap)).map((a, i) => (
            <AchievementTile key={a.id} a={a} t={t} hide={!open && i >= Math.min(cap, COLLAPSED_SMALL)} fresh={fresh.has(a.id)} delay={settled ? 0 : cascade(i, 0.04)} />
          ))}
        </AnimatePresence>
      </ul>
      {collapsible && shown.length > COLLAPSED_SMALL && (
        <button type="button" aria-expanded={open} aria-controls="achievements-list" onClick={() => setOpen((o) => !o)} className={`${pill(false)} self-center ${!open && shown.length <= cap ? "lg:hidden" : ""}`}>
          {open ? t.showLess : t.showAll(shown.length)}
          <Icon name={open ? "chevron-up" : "chevron-down"} className="size-4" />
        </button>
      )}
    </section>
  );
}

function AchievementTile({ a, t, hide, fresh, delay }: { a: Achievement; t: Texts; hide: boolean; fresh: boolean; delay: number }) {
  const text = t.items[a.id], locale = useLocale();
  const pct = Math.round((a.value / a.goal) * 100);
  return (
    <motion.li
      layout
      data-locked={a.done ? undefined : ""}
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: easeOut, delay }}
      className={`${TILE[a.rarity]} ${hide ? "max-lg:hidden" : ""} flex items-center gap-3 rounded-xl p-3`}
    >
      {/* insígnia art déco: placa escalonada com a moldura no metal da raridade */}
      <span className={`ach-medal relative flex size-12 shrink-0 items-center justify-center ${fresh ? "ach-fresh" : ""}`}>
        <span aria-hidden="true" className="ach-badge absolute inset-0" />
        {isGame(a.id) ? <PixelApple className={`relative size-6.5 ${a.done ? "" : "opacity-50 grayscale"}`} /> : <Icon name={ICON[a.rarity]} className="relative size-6" />}
        {!a.done && (
          <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-zinc-800 text-zinc-400">
            <Icon name="lock" className="size-3" />
          </span>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={`text-sm/tight font-extrabold text-balance wrap-break-word ${a.done ? "text-dl-text" : "text-zinc-300"}`}>{text.title}</span>
        <span className="text-xs text-pretty wrap-break-word text-zinc-400">{text.desc(a.goal)}</span>
        {/* cada rótulo fica inteiro: sem espaço, o segundo desce para a linha de baixo em vez de quebrar no meio */}
        <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-bold tracking-wider uppercase">
          <span className={`whitespace-nowrap ${a.done ? COLOR[a.rarity] : "text-zinc-500"}`}>{t.rarities[a.rarity]}</span>
          {a.done && (
            <span className="flex items-center gap-1 whitespace-nowrap text-zinc-400">
              <Icon name="check" className="size-3" />
              {t.unlocked}
            </span>
          )}
          {fresh && <span className="rounded-sm bg-dl-text px-1.5 py-0.5 whitespace-nowrap text-dl-black">{t.fresh}</span>}
        </span>
        {!a.done && (
          <div className="flex min-w-0 items-center gap-2">
            <div role="progressbar" aria-label={text.title} aria-valuenow={a.value} aria-valuemin={0} aria-valuemax={a.goal} className="h-1.5 min-w-8 flex-1 rounded-full bg-zinc-800">
              <FillBar pct={pct} delay={delay + 0.15} className="h-full rounded-full" barClassName="bg-zinc-400" />
            </div>
            <span className="shrink-0 text-[11px] whitespace-nowrap text-zinc-400 tabular-nums">{a.value.toLocaleString(locale)}/{a.goal.toLocaleString(locale)}</span>
          </div>
        )}
      </div>
    </motion.li>
  );
}

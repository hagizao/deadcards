import { TICKS_PER_SECOND, actOf, bigEvery, createSim, lineup, omenNow, refit, sceneOf, step, type HeroBuild, type SceneKey, type Sim, type SimEvent, type Tally } from "./engine";
import { cosmetic, lookPrice, type LookKey } from "./cosmetics";
import { BLOWS, isBig, isBlow, isRare, type FoeSkill, type RareKey, type Tier } from "./foes";
import { UNVEILS, openPieces, unveiled, type Piece } from "./forge";
import { meet } from "./beasts";
import { itemPower, type Item } from "./items";
import { flair, flairPrice, rollFlair, type FlairId } from "./flair";
import { addFlair, bossMount, hasFlair, newTrophies } from "./front";
import { HOLD, ENDLESS, PARK, PLACES, curveAt, endlessScore, scoreOf } from "./places";
import { levelOf, xpAt } from "./level";
import { huntOf, huntPlace, nextGoal, weekOf, type Count, type Goal } from "./goals";
import { claimAll, openChest, settle, tally, today, type Haul } from "./rewards";
import { addJewel, addLook, addLoot, addXp, applyPlan, buildOf, playedOf, ruled, buy, learn, restock, trainedOf, loadRun, newSave, storeRun, storeSave, unlockAll, endlessOpen, farPlace, startPlace, type Save } from "./save";
import { foundPrice, jewel, type JewelKey } from "./jewels";

/** Liga o motor ao progresso guardado: relógio, runs, itens que caem e o que a tela precisa saber. */

/** Com a aba escondida o jogo continua até o time cair, por no máximo oito horas. Com o site fechado, quem rende é o Baú de Aventura. */
export const AWAY_MAX = 8 * 3600;

export type HeroInfo = Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree" | "seeds">;
export type HeroState = { hp: number; maxHp: number; dead: boolean; /** Segundos que faltam para voltar. */ back: number };
export type AwayReport = { seconds: number; items: number; souls: number; best: number; looks?: Trove[]; /** Níveis que as três cartas subiram, somados. */ levels?: number };
/** Cosmético ou joia que caiu na luta. */
export type Trove = LookKey | `gem:${JewelKey}`;
/** Peça que acabou de cair; `souls` é o que ele virou quando era repetido. */
export type Found = { id: number; key: Trove; souls: number };
/** O que a run rendeu. `finds` são os melhores itens que caíram, do mais forte para o mais fraco. */
export type Run = { /** Quem ficou de pé quando o time caiu, o último golpe dele e quanto da vida faltava. */ by?: { key: string; /** Sem ele, a luta é de uma versão antiga. */ tier?: Tier; captain?: boolean; skill?: FoeSkill; left: number }; /** Local e onda de agora. */ place: number; to: number; /** Peças de perfil que caíram. */ flair?: FlairId[]; /** Venceu o chefão da semana, e se veio estilhaço com ele. */ won?: boolean; shard?: boolean; /** Local que esta run abriu. */ opened?: number; /** Itens com `uid` daqui para cima caíram nesta run. */ uid?: number; /** Ponto mais longe da jornada quando ela começou. */ far?: number; items: number; souls: number; bossDown: number; record?: boolean; /** A pessoa desistiu, em vez de o time cair. */ quit?: boolean; /** Almas que ficaram para trás na desistência. */ lost?: number; finds?: Item[]; /** Experiência que cada carta ganhou, em minutos. */ xp?: number; /** Nível de cada vaga quando a run começou e o de agora. */ from?: number[]; now?: number[]; looks?: Omit<Found, "id">[]; /** Itens que a regra da mochila desmanchou. */ scrapped?: number; /** Trocas preparadas que foram feitas quando ela acabou. */ swapped?: number };
const FINDS = 4;
/** Chefão do local vencido com a pessoa olhando: `next` é para onde a run vai (o mesmo, para quem escolheu ficar) e `left`, os segundos até seguir. */
export type Victory = { place: number; next: number; /** Abriu um local pela primeira vez. */ first: boolean; items: Item[]; looks: Trove[]; left: number };
/** Desistir custa metade das almas da run. O que a pessoa já tinha antes, os itens e o recorde não mudam. */
export const quitCost = (run: Run) => Math.floor(run.souls / 2);
const newRun = (place = 0): Run => ({ place, to: 1, items: 0, souls: 0, bossDown: 0, record: false, finds: [] });
export type View = {
  save: Save; /** Sobe a cada estilhaço que sai de um desmanche. */ lucky: number; /** A última leva de peças que o recorde abriu na forja; `n` sobe a cada uma. */ fresh: { n: number; pieces: Piece[] }; /** As últimas peças de perfil que caíram; `n` sobe a cada vez. */ gift: { n: number; ids: FlairId[] }; phase: Sim["phase"]; place: number; wave: number; scene: SceneKey; act: number; /** Onde a run termina a curva: a força do que está caindo. */ curve: number; /** Local recém-aberto, enquanto o aviso está na tela. */ opened: number | null; victory: Victory | null; heroes: HeroState[]; omen: boolean; /** Visita rara viva no palco. */ rare: RareKey | null;
  boss: { /** Chefão ou, no capitão, a família dele. */ key: string; hp: number; maxHp: number; shield: number; maxShield: number } | null;
  loot: Item[]; found: Found[]; run: Run; /** Segundos de luta e o placar de cada vaga nesta run. */ seconds: number; tally: Tally[];
  away: AwayReport | null; paused: boolean; /** No Esconderijo, entre uma run e outra. */ home: boolean; /** As cartas da run que saiu, uma por vaga, até a volta ao Esconderijo. */ lineup: string[] | null; /** O próximo alvo de onda desta run. */ goal: Goal;
};

/** Fora da jornada: a caçada da semana e o infinito. */
export type Mode = "hunt" | "endless";
const seed = () => (Math.random() * 2 ** 31) | 0;

export class Game {
  private listeners = new Set<() => void>();
  private infos: HeroInfo[] = [];
  private sim: Sim;
  private debt = 0;
  private pushed = 0;
  private away: AwayReport | null = null;
  private loot: { item: Item; until: number }[] = [];
  private found: (Found & { until: number })[] = [];
  private drops = 0;
  /** Quantas vezes um desmanche deu Estilhaço do Maelstrom desde que a página abriu. */
  private lucky = 0;
  private fresh: View["fresh"] = { n: 0, pieces: [] };
  private gift: View["gift"] = { n: 0, ids: [] };
  /** Sorteio das peças de perfil: não mexe na luta, então fica fora do motor. */
  private dice = { s: seed() };
  private luck(before: Save) { if ((this.save.shards ?? 0) > (before.shards ?? 0)) this.lucky++; }
  private run = newRun();
  private clock = 0;
  private opened: { place: number; until: number } | null = null;
  /** O último golpe preparado de um inimigo, para o resumo dizer o que derrubou o time. */
  private victory: Victory | null = null;
  private blow: { id: number; skill: FoeSkill } | null = null;
  /** Segundos já jogados nesta ausência. */
  private gone = 0;
  private view: View;
  /** Outro lugar assumiu este progresso: aqui o jogo para. */
  paused = false;
  /** Falta escolher carta da coleção, ou ela ainda está chegando (loan.ts): até lá, nenhuma run começa, venha o pedido de onde vier. */
  private owing = false;
  /** O time da run em andamento, também o da que ficou no meio quando a página fechou. */
  private lineup: string[] | null = loadRun<{ team?: string }>()?.team?.split(",") ?? null;
  /** O jogo abre no Esconderijo, e cada run começa por escolha da pessoa. */
  private home = true;
  /** Avisa quem salva na conta. `now` pede para não esperar: a run acabou ou a pessoa mudou algo. */
  onStore?: (save: Save, now: boolean) => void;
  save: Save;

  constructor(save: Save) {
    this.save = save;
    this.sim = createSim(seed(), []);
    this.view = this.snapshot();
  }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getView = () => this.view;
  getSim = () => this.sim;

  /** Os heróis das três vagas. Na primeira vez, volta para a run que ficou no meio ou abre no Esconderijo. */
  setHeroes(infos: HeroInfo[]) {
    const first = !this.infos.length;
    this.infos = infos;
    // o tempo com o site fechado vai para o baú
    if (first && infos.length) this.save = today(settle(this.save, Date.now(), true), Date.now());
    if (first && infos.length) { if (this.resume()) this.home = false; else this.rest(); }
    this.push();
  }
  builds = (): HeroBuild[] => this.infos.map((h, i) => buildOf(this.save, h, i));
  /** O time como entraria na luta agora, com equipamento, nível e árvore: é o que a ficha mostra fora da run. */
  muster = (infos = this.infos) => lineup(createSim(1, infos.map((h, i) => buildOf(this.save, h, i)), undefined, this.save.formation));
  private levels = () => this.infos.map((h) => levelOf(trainedOf(this.save, h.id).xp));
  /** Tempo de jogo desta visita, e a parte dele que ainda não entrou no progresso. */
  private visit = 0;
  private unsaved = 0;
  private spend(seconds: number) { this.visit += seconds; this.unsaved += seconds; if (this.unsaved >= 60) this.store(); }
  playtime() { return { total: playedOf(this.save) + this.unsaved, visit: this.visit }; }

  private store(now = false) {
    const whole = Math.floor(this.unsaved);
    if (whole) { this.save = { ...this.save, played: playedOf(this.save) + whole }; this.unsaved -= whole; }
    // com o jogo aberto o baú não enche: cada gravação zera o relógio dele. Antes de o time chegar, o tempo fechado ainda não foi contado
    if (this.infos.length && !this.paused) this.save = settle(this.save, Date.now(), false);
    storeSave(this.save); this.onStore?.(this.save, now);
  }
  /** A página vai fechar: daqui em diante é o baú que trabalha. */
  shut() { if (this.infos.length && !this.paused) this.store(); }

  /** Recarregar a página volta para a última onda vencida, se o time ainda é o mesmo. */
  private resume(): boolean {
    const old = loadRun<{ sim: Sim; run: View["run"]; team: string }>();
    // time caído continua caído, mesmo que as cartas já tenham sido trocadas
    if (!old || old.sim.place === undefined || (old.sim.phase !== "dead" && old.team !== this.infos.map((i) => i.id).join())) return false;
    // run do infinito ou do desafio da semana de antes de eles ficarem mais íngremes: a onda dela não vale o mesmo na régua nova
    if ((old.sim.place === ENDLESS || PLACES[old.sim.place]?.hunt) && old.sim.curve !== curveAt(old.sim.place, old.sim.wave)) return false;
    this.sim = old.sim;
    // luta guardada por uma versão antiga: completa o que falta com a carta de hoje
    const fresh = createSim(1, this.builds(), undefined, this.save.formation).units;
    this.sim.units = this.sim.units.filter((u) => u.side === "hero").map((u) => ({ ...fresh.find((f) => f.slot === u.slot), ...u }));
    this.run = old.run;
    if (!this.over()) { this.enlist(); refit(this.sim, this.builds()); }
    this.push();
    return true;
  }

  /** Quem saiu para lutar fica no save: o perfil mostra este time, e as vagas não mudam sozinhas. */
  private enlist() {
    this.lineup = this.infos.map((h) => h.id);
    this.save = { ...this.save, team: this.lineup.map((id) => (id.startsWith("recruit-") ? "" : id)) };
  }

  /** Vai para o Esconderijo. Com o time lutando, não sai de lá. */
  goHome() { if (this.over() && !this.paused) { storeRun(null); this.rest(); this.push(); } }
  /** Time parado, pronto para a próxima run. */
  private rest() {
    this.home = true;
    this.lineup = null;
    this.victory = null;
    // a página pode ter fechado com trocas preparadas e a run no meio
    this.save = applyPlan(this.save).save;
    this.sim = createSim(seed(), this.builds(), { place: startPlace(this.save) }, this.save.formation);
    this.sim.phase = "dead";
    this.run = newRun(this.sim.place);
  }

  /** Começa no local escolhido, na caçada da semana ou no infinito, que é sempre da onda 1. */
  start(mode?: Mode) {
    if (this.paused || this.owing || (mode === "endless" && !endlessOpen(this.save))) return;
    this.enlist();
    this.home = false;
    this.sim = createSim(seed(), this.builds(), { place: mode === "hunt" ? huntPlace(Date.now()) : mode === "endless" ? ENDLESS : startPlace(this.save), ...(mode === "hunt" && { cap: Math.max(1, this.save.best) }) }, this.save.formation);
    this.sim.stay = this.save.stay;
    this.opened = this.victory = null;
    this.run = { ...newRun(this.sim.place), from: this.levels(), far: (mode === "endless" ? this.save.endless : this.save.far) ?? 0, uid: this.save.uid };
    this.debt = 0;
    this.push();
  }
  /** Luta de novo: quem caiu no infinito volta para ele. */
  again() { this.start(this.run.place === ENDLESS ? "endless" : undefined); }

  /** Escolhe onde a próxima run começa. Sem número, no mais longe. */
  goTo(place?: number) {
    if (this.paused || !this.over() || (place !== undefined && place > farPlace(this.save))) return;
    this.save = { ...this.save, at: place === farPlace(this.save) ? undefined : place };
    this.store(true);
    if (this.home) this.rest();
    this.push();
  }
  /** Repetir o local depois de vencer, em vez de seguir viagem. Vale também no meio da run. */
  settleHere(stay: boolean) {
    this.tidy((s) => ({ ...s, stay: stay || undefined }));
    this.sim.stay = this.save.stay;
  }

  /** Encerra a run com o time de pé, ao custo de parte das almas dela. */
  giveUp() {
    // logo depois de vencer o local não há o que perder
    if (this.victory) { this.retire(); return; }
    if (!this.infos.length || this.over() || this.paused) return;
    this.run.quit = true;
    this.sim.phase = "dead";
    this.sim.events.push({ t: "wipe" });
    this.loot = [];
    this.collect();
    // o custo sai depois do último abate contado, para bater com o resumo
    this.run.lost = Math.min(this.save.souls, quitCost(this.run));
    this.save = { ...this.save, souls: this.save.souls - this.run.lost };
    this.store(true);
    storeRun({ sim: this.sim, run: this.run, team: this.infos.map((i) => i.id).join() });
    this.push();
  }

  /** Fecha a tela de vitória e segue viagem. */
  goOn() { this.victory = null; this.push(); }
  /** Encerra a run na vitória, com tudo o que ela rendeu. */
  retire() {
    if (!this.victory || this.paused) return;
    this.rest();
    this.store(true);
    storeRun(null);
    this.push();
  }

  /** Aprende na hora, mesmo no meio da luta: só soma, então não muda o que já aconteceu. */
  teach(card: string, id: string) {
    if (this.paused) return;
    const next = learn(this.save, card, id);
    if (next === this.save) return;
    this.save = next;
    refit(this.sim, this.builds());
    this.store(true);
    this.push();
  }

  /** Troca o progresso inteiro pelo que veio da conta e volta para o Esconderijo. */
  adopt(save: Save) {
    this.save = save = today(settle(save, Date.now(), true), Date.now());
    this.paused = false;
    this.away = null;
    storeSave(save);
    storeRun(null);
    if (this.infos.length) this.rest();
    this.push();
  }
  hold(owing: boolean) { this.owing = owing; }
  pause(on: boolean) { this.paused = on; this.push(); }

  /** Equipamento, cartas e formação só mudam com o time no acampamento. */
  edit(change: (s: Save) => Save) {
    // parado aqui, o jogo está em outro lugar: mexer neste progresso apagaria o de lá
    if (this.sim.phase !== "dead" || this.paused) return;
    const before = this.save;
    this.save = change(before);
    this.luck(before);
    this.store(true);
    this.push();
  }
  /** O que não muda a luta pode ser mexido com o time na rua: trancar, desmanchar, preparar trocas, guardar builds e receber prêmios. */
  tidy(change: (s: Save) => Save) {
    if (this.paused) return;
    const next = change(this.save);
    if (next === this.save) return;
    const before = this.save;
    this.save = next;
    this.luck(before);
    this.store(true);
    this.push();
  }
  claim() { this.tidy((s) => claimAll(s, Date.now())); }
  /** Abre o baú e devolve o que veio, para mostrar. */
  chest(): Haul | null {
    if (this.paused) return null;
    const { save, haul } = openChest(settle(this.save, Date.now(), false), Date.now());
    if (haul) { this.save = save; this.store(true); this.push(); }
    return haul;
  }
  /** Compra na loja, também com o time lutando: o estoque vira e a run pode durar horas. */
  buy(id: string) {
    if (this.paused) return false;
    const next = buy(this.save, id, Date.now());
    if (next === this.save) return false;
    this.save = next;
    this.store(true);
    this.push();
    return true;
  }
  /** Botão de teste: troca o estoque da loja, e `souls` enche o bolso. */
  devShop(souls = 0) { this.save = restock({ ...this.save, souls: this.save.souls + souls }, Date.now()); this.store(true); this.push(); }
  /** Botão de teste: as três cartas no nível 80, com os 87 pontos para gastar. */
  devLevel() { this.save = { ...this.save, cards: { ...this.save.cards, ...Object.fromEntries(this.infos.filter((h) => !h.id.startsWith("recruit-")).map((h) => [h.id, { ...trainedOf(this.save, h.id), xp: xpAt(80), tree: [] }])) } }; refit(this.sim, this.builds()); this.store(true); this.push(); }
  /** Botão de teste: abre os dez locais, com o recorde no começo do último. */
  devPlaces() { const far = Math.max(this.save.far ?? 0, scoreOf(PARK, 1)); this.save = { ...this.save, far, best: Math.max(this.save.best, PLACES[PARK].from) }; this.store(true); this.push(); }
  /** Botão de teste: pula para pouco antes do próximo chefão do local; vencido, segue para o seguinte. */
  devSkip() { if (this.over()) return; this.victory = null; const every = bigEvery(this.sim.place), to = (Math.floor(this.sim.wave / every) + 1) * every; this.sim.units = this.sim.units.filter((u) => u.side === "hero"); this.sim.wave = to - 1; this.sim.bossAt = to; this.sim.phase = "walk"; this.sim.timer = 20; this.push(); }
  /** Botão de teste: libera todos os itens. */
  devUnlock() { this.save = unlockAll(this.save); this.store(true); this.push(); }
  closeAway() { this.away = null; this.push(); }
  restart() { this.save = { ...newSave(), played: playedOf(this.save), team: this.save.team, ...(this.save.loan && { loan: this.save.loan }) }; this.store(true); storeRun(null); this.rest(); this.push(); }

  /** Um quadro da tela: avança o motor o tanto certo e devolve o que aconteceu, para desenhar. */
  advance(dt: number): SimEvent[] {
    this.clock += dt;
    if (!this.infos.length || this.paused) return [];
    this.spend(dt);
    // caído, o time espera a pessoa mandar ele de volta
    if (this.victory) { this.debt = 0; if ((this.victory.left -= dt) <= 0) this.goOn(); }
    else if (!this.over()) {
      this.debt = Math.min(this.debt + dt * TICKS_PER_SECOND, 5 * TICKS_PER_SECOND);
      while (this.debt >= 1 && !this.over()) { this.debt--; step(this.sim); if (this.sim.events.some((e) => e.t === "cleared")) this.debt = 0; }
    }
    const events = this.collect();
    // a tela de vitória já diz qual local abriu
    if (this.victory) this.opened = null;
    this.loot = this.loot.filter((l) => l.until > this.clock);
    this.found = this.found.filter((l) => l.until > this.clock);
    if ((this.pushed += dt) > 0.15 || events.some((e) => e.t === "wipe" || e.t === "loot" || e.t === "cosmetic" || e.t === "jewel" || e.t === "level" || e.t === "boss" || e.t === "cleared")) this.push();
    return events;
  }

  /** Começa uma ausência: o limite de tempo longe conta daqui. Saída curta demais não vira resumo. */
  leave() { this.gone = 0; if (this.away && this.away.seconds < 60) this.away = null; }

  /** O tempo que passou com a aba escondida, jogado de uma vez, com o mesmo equipamento. Pode vir em pedaços. */
  catchUp(passed: number) {
    const seconds = Math.min(passed, AWAY_MAX - this.gone);
    this.gone += Math.max(0, seconds);
    if (seconds <= 0 || !this.infos.length || this.paused || this.over()) return;
    // com a aba escondida isto roda aos poucos: o resumo da volta soma tudo
    const before = this.save, levels = this.levels().reduce((a, b) => a + b, 0), total = seconds;
    const looks: Trove[] = [];
    let left = total * TICKS_PER_SECOND, items = 0;
    while (left > 0 && !this.over()) {
      step(this.sim);
      left--;
      for (const e of this.collect()) { if (e.t === "loot") items++; else if (e.t === "cosmetic") looks.push(e.key); else if (e.t === "jewel") looks.push(`gem:${e.key}`); }
    }
    this.spend(total - left / TICKS_PER_SECOND);
    this.loot = [];
    // longe da tela a viagem não espera
    this.victory = null;
    const old = this.away;
    this.away = {
      seconds: total - left / TICKS_PER_SECOND + (old?.seconds ?? 0), items: items + (old?.items ?? 0), souls: this.save.souls - before.souls + (old?.souls ?? 0), best: Math.max(0, (this.save.far ?? 0) - (before.far ?? 0)) + Math.max(0, (this.save.endless ?? 0) - (before.endless ?? 0)) + (old?.best ?? 0),
      looks: [...(old?.looks ?? []), ...looks], levels: this.levels().reduce((a, b) => a + b, 0) - levels + (old?.levels ?? 0),
    };
    this.push();
  }

  // o `step` muda a fase por dentro; perguntar por aqui evita que o TypeScript ache que ela não mudou
  private over = () => this.sim.phase === "dead";

  private collect(): SimEvent[] {
    const events = this.sim.events.splice(0), before = this.save;
    let s = this.save;
    const got: Item[] = [];
    for (const e of events) {
      if (e.t === "souls") { s = { ...s, souls: s.souls + e.n }; this.run.souls += e.n; }
      else if (e.t === "loot") {
        const held = s.souls, item = { ...e.item, uid: s.uid }, dust = ruled(s, item);
        if (!dust) this.loot = [...this.loot, { item, until: this.clock + 4 }].slice(-3);
        s = addLoot(s, e.item);
        // com a mochila cheia, o item que sobra vira almas: também é ganho da run
        this.run.souls += s.souls - held;
        this.run.items++;
        if (!dust) got.push(item);
        if (dust) this.run.scrapped = (this.run.scrapped ?? 0) + 1;
        else this.run.finds = [...(this.run.finds ?? []), item].sort((a, b) => itemPower(b) - itemPower(a)).slice(0, FINDS);
      }
    }
    for (const e of events) {
      if (e.t === "skill" && !(isBlow(e.skill) && !BLOWS[e.skill].n)) this.blow = { id: e.id, skill: e.skill };
      else if (e.t === "wipe" && !this.run.quit) {
        const foe = this.sim.units.filter((u) => u.side === "enemy" && !u.dead).sort((a, b) => Number(b.boss) - Number(a.boss) || b.maxHp - a.maxHp)[0];
        if (foe) this.run.by = { key: foe.kind, tier: foe.tier, captain: foe.boss && !isBig(foe.kind), left: foe.hp / foe.maxHp, ...(this.blow?.id === foe.id && { skill: this.blow.skill }) };
      }
    }
    const gifts: FlairId[] = [];
    for (const e of events) if (e.t === "loot") {
      const id = rollFlair(this.dice);
      if (!id) continue;
      if (hasFlair(s, id)) this.run.souls += flairPrice(flair(id)!); else gifts.push(id);
      s = addFlair(s, id);
    }
    for (const e of [...events]) if (e.t === "xp") {
      const team = this.infos.filter((h) => !h.id.startsWith("recruit-")).map((h) => h.id), was = this.levels();
      s = this.save = addXp(s, team, e.n, e.full);
      this.run.xp = (this.run.xp ?? 0) + e.n;
      const now = this.levels();
      this.run.now = now;
      now.forEach((level, slot) => { if (level > was[slot]) events.push({ t: "level", slot, level }); });
      if (now.some((l, i) => l > was[i])) refit(this.sim, this.builds());
    }
    for (const e of events) if (e.t === "cosmetic" || e.t === "jewel") {
      const gem = e.t === "jewel", key: Trove = gem ? `gem:${e.key}` : e.key, had = (gem ? s.jewels : s.looks) as readonly string[] | undefined;
      const souls = !had?.includes(e.key) ? 0 : gem ? foundPrice(jewel(e.key)!.rank) : lookPrice(cosmetic(e.key)!);
      s = gem ? addJewel(s, e.key) : addLook(s, e.key);
      this.run.souls += souls;
      this.run.looks = [...(this.run.looks ?? []), { key, souls }];
      this.found = [...this.found, { id: ++this.drops, key, souls, until: this.clock + 9 }].slice(-2);
    }
    const { place, wave, beaten, curve } = this.sim, { hunt, endless } = PLACES[place], score = hunt || endless || !wave ? 0 : scoreOf(place, wave);
    if (wave) { this.run.place = place; this.run.to = wave; }
    for (const e of events) {
      if (e.t !== "cleared") continue;
      this.run.place = e.place;
      this.run.to = PLACES[e.place].waves;
      if (!PLACES[e.place].hunt) this.victory = { place: e.place, next: this.sim.place, first: (s.far ?? 0) < scoreOf(e.place + 1, 1), items: got.sort((a, b) => itemPower(b) - itemPower(a)).slice(0, 3), looks: events.flatMap((l) => (l.t === "cosmetic" ? [l.key] : l.t === "jewel" ? [`gem:${l.key}` as const] : [])), left: HOLD };
      if (PLACES[e.place].hunt) {
        const now = huntOf(s, Date.now());
        this.run.won = true;
        this.run.shard = !now.won;
        // o estilhaço é só da primeira vitória da semana
        s = { ...s, hunt: { ...now, won: true, best: PLACES[e.place].waves }, life: { ...s.life, hunts: (s.life?.hunts ?? 0) + 1 }, ...(!now.won && { shards: (s.shards ?? 0) + 1 }) };
        if (!hasFlair(s, bossMount(e.place))) s = addFlair(s, bossMount(e.place));
      } else if ((s.far ?? 0) < scoreOf(e.place + 1, 1)) {
        s = { ...s, far: scoreOf(e.place + 1, 1), at: undefined };
        this.run.record = true;
        // depois do último não há outro para abrir
        if (e.place < PARK) { this.run.opened = e.place + 1; this.opened = { place: e.place + 1, until: this.clock + 6 }; }
      }
    }
    if (hunt && wave && (wave > huntOf(s, Date.now()).best)) s = { ...s, hunt: { ...huntOf(s, Date.now()), best: wave } };
    if (score > (s.far ?? 0)) { s = { ...s, far: score }; this.run.record = true; }
    if (endless && wave > (s.endless ?? 0)) { s = { ...s, endless: wave, steep: true }; this.run.record = true; }
    if (wave && !hunt && curve > s.best) {
      const open = openPieces(s), first = s.best < UNVEILS[0] && curve >= UNVEILS[0] && !s.deck;
      s = { ...s, best: curve, ...(first && { deck: seed() + 1 }) };
      const pieces = unveiled(s).filter((p) => !open.has(p.id));
      if (pieces.length) this.fresh = { n: this.fresh.n + 1, pieces };
    }
    // a moldura do chefão que acabou de cair entra no mesmo aviso das peças achadas
    gifts.push(...newTrophies(before, s));
    if (gifts.length) { this.gift = { n: this.gift.n + 1, ids: gifts }; this.run.flair = [...(this.run.flair ?? []), ...gifts]; }
    const did: Partial<Record<Count, number>> = { bosses: Math.max(0, beaten - this.run.bossDown) }, count = (k: Count) => { did[k] = (did[k] ?? 0) + 1; }, ours = new Set(this.sim.units.filter((u) => u.side === "hero").map((u) => u.id));
    for (const e of events) if (e.t === "clear") count("waves"); else if (e.t === "loot") count("items"); else if (e.t === "theft") { const n = Math.min(e.n, s.souls, this.run.souls); s = { ...s, souls: s.souls - n }; this.run.souls -= n; } else if (e.t === "ability" && ours.has(e.id)) count("specials"); else if (e.t === "die" && !ours.has(e.id)) count("kills");
    s = tally(s, did, Date.now());
    const week = weekOf(Date.now());
    const reached = endless && wave ? endlessScore(wave) : score;
    if (reached > 0 && !this.over() && (s.week?.id !== week || reached > s.week.best)) s = { ...s, week: { id: week, best: reached } };
    this.run.bossDown = beaten;
    if (events.some((e) => e.t === "clear" || e.t === "wipe" || e.t === "cleared")) s = settle(s, Date.now(), false);
    // o time voltou: as trocas que a pessoa deixou preparadas acontecem agora
    if ((s.plan || s.outfit) && (events.some((e) => e.t === "wipe") || this.run.won)) { const { save, done } = applyPlan(s); s = save; if (done) this.run.swapped = done; }
    this.save = meet(s, this.sim.units);
    this.luck(before);
    if (events.some((e) => e.t === "clear" || e.t === "wipe")) { this.store(this.over()); storeRun({ sim: this.sim, run: this.run, team: this.infos.map((i) => i.id).join() }); }
    return events;
  }

  private snapshot(): View {
    const { sim } = this, foe = sim.phase === "fight" ? sim.units.find((u) => u.boss && !u.dead) : undefined;
    const rare = sim.units.find((u) => !u.dead && isRare(u.kind));
    const team = sim.units.filter((u) => u.side === "hero").sort((a, b) => a.slot - b.slot);
    return {
      save: this.save, lucky: this.lucky, fresh: this.fresh, gift: this.gift, phase: sim.phase, place: sim.place, wave: this.wave(), scene: sceneOf(sim), act: actOf(sim), curve: sim.curve, opened: this.opened && this.opened.until > this.clock ? this.opened.place : null, victory: this.victory && { ...this.victory, left: Math.ceil(this.victory.left) }, omen: omenNow(sim), rare: rare && isRare(rare.kind) ? rare.kind : null,
      heroes: team.map((u) => ({ hp: Math.max(0, u.hp), maxHp: u.maxHp, dead: u.dead, back: Math.ceil(u.back / TICKS_PER_SECOND) })),
      boss: foe ? { key: foe.kind, hp: foe.hp, maxHp: foe.maxHp, shield: foe.shield, maxShield: foe.maxShield } : null,
      loot: this.loot.map((l) => l.item), found: this.found, run: { ...this.run }, seconds: sim.tick / TICKS_PER_SECOND, tally: sim.tally ?? [], paused: this.paused, home: this.home, lineup: this.lineup, goal: this.goal(), away: this.away && this.away.seconds >= 60 ? this.away : null,
    };
  }
  /** A onda da tela: na caminhada já vale a seguinte. */
  private wave() { return Math.max(1, this.sim.wave + (this.sim.phase === "walk" ? 1 : 0)); }
  private goal(): Goal {
    const far = this.save.far ?? 0, at = startPlace(this.save);
    return this.home ? nextGoal(0, at, at === farPlace(this.save) ? Math.max(1, far - scoreOf(at, 0)) : 1) : nextGoal(this.run.far ?? far, this.sim.place, this.wave());
  }
  private push() { this.pushed = 0; this.view = this.snapshot(); for (const fn of this.listeners) fn(); }
}

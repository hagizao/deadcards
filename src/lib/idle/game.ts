import { TICKS_PER_SECOND, bossOf, createSim, omenNow, refit, sceneOf, step, type HeroBuild, type SceneKey, type Sim, type SimEvent, type Tally } from "./engine";
import { cosmetic, lookPrice, type LookKey } from "./cosmetics";
import { isRare, type RareKey } from "./foes";
import { UNVEILS, openPieces, unveiled, type Piece } from "./forge";
import { itemPower, type BossKey, type Item } from "./items";
import { levelOf, xpAt } from "./level";
import { nextGoal, weekOf, type Count } from "./goals";
import { claimAll, openChest, settle, tally, today, type Haul } from "./rewards";
import { addLook, addLoot, addXp, applyPlan, buildOf, ruled, buy, learn, restock, trainedOf, loadRun, newSave, storeRun, storeSave, unlockAll, type Save } from "./save";

/** Liga o motor ao progresso guardado: relógio, runs, itens que caem e o que a tela precisa saber. */

/** Com a aba escondida o jogo continua até o time cair, por no máximo oito horas. Com o site fechado, quem rende é o Baú de Aventura. */
export const AWAY_MAX = 8 * 3600;

export type HeroInfo = Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree">;
export type HeroState = { hp: number; maxHp: number; dead: boolean; /** Ondas vencidas que faltam para voltar. */ back: number };
export type AwayReport = { seconds: number; items: number; souls: number; best: number; looks?: LookKey[]; /** Níveis que as três cartas subiram, somados. */ levels?: number };
/** Cosmético que acabou de cair; `souls` é o que ele virou quando era repetido. */
export type Found = { id: number; key: LookKey; souls: number };
/** O que a run rendeu. `finds` são os melhores itens que caíram, do mais forte para o mais fraco. */
export type Run = { to: number; /** Itens com `uid` daqui para cima caíram nesta run. */ uid?: number; /** Recorde de quando ela começou. */ best?: number; items: number; souls: number; bossDown: number; record?: boolean; /** A pessoa desistiu, em vez de o time cair. */ quit?: boolean; /** Almas que ficaram para trás na desistência. */ lost?: number; finds?: Item[]; /** Experiência que cada carta ganhou, em minutos. */ xp?: number; /** Nível de cada vaga quando a run começou e o de agora. */ from?: number[]; now?: number[]; looks?: Omit<Found, "id">[]; /** Itens que a regra da mochila desmanchou. */ scrapped?: number; /** Trocas preparadas que foram feitas quando ela acabou. */ swapped?: number };
const FINDS = 4;
/** Desistir custa metade das almas da run. O que a pessoa já tinha antes, os itens e o recorde não mudam. */
export const quitCost = (run: Run) => Math.floor(run.souls / 2);
const newRun = (): Run => ({ to: 1, items: 0, souls: 0, bossDown: 0, record: false, finds: [] });
export type View = {
  save: Save; /** Sobe a cada estilhaço que sai de um desmanche. */ lucky: number; /** A última leva de peças que o recorde abriu na forja; `n` sobe a cada uma. */ fresh: { n: number; pieces: Piece[] }; phase: Sim["phase"]; wave: number; scene: SceneKey; heroes: HeroState[]; omen: boolean; /** Visita rara viva no palco. */ rare: RareKey | null;
  boss: { key: BossKey; hp: number; maxHp: number; shield: number; maxShield: number } | null;
  loot: Item[]; found: Found[]; run: Run; /** Segundos de luta e o placar de cada vaga nesta run. */ seconds: number; tally: Tally[];
  away: AwayReport | null; paused: boolean; /** No Esconderijo, entre uma run e outra. */ home: boolean; /** O próximo alvo de onda desta run. */ goal: ReturnType<typeof nextGoal>;
};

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
  private luck(before: Save) { if ((this.save.shards ?? 0) > (before.shards ?? 0)) this.lucky++; }
  private run = newRun();
  private clock = 0;
  /** Segundos já jogados nesta ausência. */
  private gone = 0;
  private view: View;
  /** Outro lugar assumiu este progresso: aqui o jogo para. */
  paused = false;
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
    if (first && infos.length) this.save = today(settle(this.save, Date.now(), false), Date.now());
    if (first && infos.length) { if (this.resume()) this.home = false; else this.rest(); }
    this.push();
  }
  builds = (): HeroBuild[] => this.infos.map((h, i) => buildOf(this.save, h, i));
  private levels = () => this.infos.map((h) => levelOf(trainedOf(this.save, h.id).xp));
  private store(now = false) { storeSave(this.save); this.onStore?.(this.save, now); }

  /** Recarregar a página volta para a última onda vencida, se o time ainda é o mesmo. */
  private resume(): boolean {
    const old = loadRun<{ sim: Sim; run: View["run"]; team: string }>();
    // time caído continua caído, mesmo que as cartas já tenham sido trocadas
    if (!old || (old.sim.phase !== "dead" && old.team !== this.infos.map((i) => i.id).join())) return false;
    this.sim = old.sim;
    // luta guardada por uma versão antiga: completa o que falta com a carta de hoje
    const fresh = createSim(1, this.builds(), undefined, this.save.formation).units;
    this.sim.units = this.sim.units.filter((u) => u.side === "hero").map((u) => ({ ...fresh.find((f) => f.slot === u.slot), ...u }));
    this.run = old.run;
    if (!this.over()) refit(this.sim, this.builds());
    this.push();
    return true;
  }

  /** Vai para o Esconderijo. Com o time lutando, não sai de lá. */
  goHome() { if (this.over() && !this.paused) { storeRun(null); this.rest(); this.push(); } }
  /** Time parado, pronto para a próxima run. */
  private rest() {
    this.home = true;
    // a página pode ter fechado com trocas preparadas e a run no meio
    this.save = applyPlan(this.save).save;
    this.sim = createSim(seed(), this.builds(), undefined, this.save.formation);
    this.sim.phase = "dead";
    this.run = newRun();
  }

  start() {
    if (this.paused) return;
    this.save = settle(this.save, Date.now(), false);
    this.home = false;
    this.sim = createSim(seed(), this.builds(), undefined, this.save.formation);
    this.run = { ...newRun(), from: this.levels(), best: this.save.best, uid: this.save.uid };
    this.debt = 0;
    this.push();
  }

  /** Encerra a run com o time de pé, ao custo de parte das almas dela. */
  giveUp() {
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
    this.save = save = today(settle(save, Date.now(), false), Date.now());
    this.paused = false;
    this.away = null;
    storeSave(save);
    storeRun(null);
    if (this.infos.length) this.rest();
    this.push();
  }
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
    const { save, haul } = openChest(settle(this.save, Date.now(), !this.over()), Date.now());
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
  /** Botão de teste: libera todos os itens. */
  devUnlock() { this.save = unlockAll(this.save); this.store(true); this.push(); }
  closeAway() { this.away = null; this.push(); }
  restart() { this.save = { ...newSave(), team: this.save.team }; this.store(true); storeRun(null); this.rest(); this.push(); }

  /** Um quadro da tela: avança o motor o tanto certo e devolve o que aconteceu, para desenhar. */
  advance(dt: number): SimEvent[] {
    this.clock += dt;
    if (!this.infos.length || this.paused) return [];
    // caído, o time espera a pessoa mandar ele de volta
    if (!this.over()) {
      this.debt = Math.min(this.debt + dt * TICKS_PER_SECOND, 5 * TICKS_PER_SECOND);
      while (this.debt >= 1 && !this.over()) { this.debt--; step(this.sim); }
    }
    const events = this.collect();
    this.loot = this.loot.filter((l) => l.until > this.clock);
    this.found = this.found.filter((l) => l.until > this.clock);
    if ((this.pushed += dt) > 0.15 || events.some((e) => e.t === "wipe" || e.t === "loot" || e.t === "cosmetic" || e.t === "level" || e.t === "boss")) this.push();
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
    const looks: LookKey[] = [];
    let left = total * TICKS_PER_SECOND, items = 0;
    while (left > 0 && !this.over()) {
      step(this.sim);
      left--;
      for (const e of this.collect()) { if (e.t === "loot") items++; else if (e.t === "cosmetic") looks.push(e.key); }
    }
    this.loot = [];
    const old = this.away;
    this.away = {
      seconds: total - left / TICKS_PER_SECOND + (old?.seconds ?? 0), items: items + (old?.items ?? 0), souls: this.save.souls - before.souls + (old?.souls ?? 0), best: Math.max(0, this.save.best - before.best) + (old?.best ?? 0),
      looks: [...(old?.looks ?? []), ...looks], levels: this.levels().reduce((a, b) => a + b, 0) - levels + (old?.levels ?? 0),
    };
    this.push();
  }

  // o `step` muda a fase por dentro; perguntar por aqui evita que o TypeScript ache que ela não mudou
  private over = () => this.sim.phase === "dead";

  private collect(): SimEvent[] {
    const events = this.sim.events.splice(0), before = this.save;
    let s = this.save;
    for (const e of events) {
      if (e.t === "souls") { s = { ...s, souls: s.souls + e.n }; this.run.souls += e.n; }
      else if (e.t === "loot") {
        const held = s.souls, item = { ...e.item, uid: s.uid }, dust = ruled(s, item);
        if (!dust) this.loot = [...this.loot, { item, until: this.clock + 4 }].slice(-3);
        s = addLoot(s, e.item);
        // com a mochila cheia, o item que sobra vira almas: também é ganho da run
        this.run.souls += s.souls - held;
        this.run.items++;
        if (dust) this.run.scrapped = (this.run.scrapped ?? 0) + 1;
        else this.run.finds = [...(this.run.finds ?? []), item].sort((a, b) => itemPower(b) - itemPower(a)).slice(0, FINDS);
      }
    }
    for (const e of [...events]) if (e.t === "xp") {
      const team = this.infos.filter((h) => !h.id.startsWith("recruit-")).map((h) => h.id), was = this.levels();
      s = this.save = addXp(s, team, e.n);
      this.run.xp = (this.run.xp ?? 0) + e.n;
      const now = this.levels();
      this.run.now = now;
      now.forEach((level, slot) => { if (level > was[slot]) events.push({ t: "level", slot, level }); });
      if (now.some((l, i) => l > was[i])) refit(this.sim, this.builds());
    }
    for (const e of events) if (e.t === "cosmetic") {
      const souls = s.looks?.includes(e.key) ? lookPrice(cosmetic(e.key)!) : 0;
      s = addLook(s, e.key);
      this.run.souls += souls;
      this.run.looks = [...(this.run.looks ?? []), { key: e.key, souls }];
      this.found = [...this.found, { id: ++this.drops, key: e.key, souls, until: this.clock + 9 }].slice(-2);
    }
    const { wave, beaten } = this.sim;
    this.run.to = Math.max(this.run.to, wave);
    if (wave > s.best) {
      const open = openPieces(s), first = s.best < UNVEILS[0] && wave >= UNVEILS[0] && !s.deck;
      s = { ...s, best: wave, ...(first && { deck: seed() + 1 }) };
      this.run.record = true;
      const pieces = unveiled(s).filter((p) => !open.has(p.id));
      if (pieces.length) this.fresh = { n: this.fresh.n + 1, pieces };
    }
    const did: Partial<Record<Count, number>> = { bosses: Math.max(0, beaten - this.run.bossDown) }, count = (k: Count) => { did[k] = (did[k] ?? 0) + 1; }, ours = new Set(this.sim.units.filter((u) => u.side === "hero").map((u) => u.id));
    for (const e of events) if (e.t === "clear") count("waves"); else if (e.t === "loot") count("items"); else if (e.t === "ability" && ours.has(e.id)) count("specials"); else if (e.t === "die" && !ours.has(e.id)) count("kills");
    s = tally(s, did, Date.now());
    const week = weekOf(Date.now());
    if (wave > 0 && !this.over() && (s.week?.id !== week || wave > s.week.best)) s = { ...s, week: { id: week, best: wave } };
    this.run.bossDown = beaten;
    if (events.some((e) => e.t === "clear" || e.t === "wipe")) s = settle(s, Date.now(), true);
    // o time voltou: as trocas que a pessoa deixou preparadas acontecem agora
    if ((s.plan || s.outfit) && events.some((e) => e.t === "wipe")) { const { save, done } = applyPlan(s); s = save; if (done) this.run.swapped = done; }
    this.save = s;
    this.luck(before);
    if (events.some((e) => e.t === "clear" || e.t === "wipe")) { this.store(events.some((e) => e.t === "wipe")); storeRun({ sim: this.sim, run: this.run, team: this.infos.map((i) => i.id).join() }); }
    return events;
  }

  private snapshot(): View {
    const { sim } = this, foe = sim.phase === "fight" ? sim.units.find((u) => u.boss && !u.dead) : undefined;
    const rare = sim.units.find((u) => !u.dead && isRare(u.kind));
    const team = sim.units.filter((u) => u.side === "hero").sort((a, b) => a.slot - b.slot);
    return {
      save: this.save, lucky: this.lucky, fresh: this.fresh, phase: sim.phase, wave: Math.max(1, sim.wave + (sim.phase === "walk" ? 1 : 0)), scene: sceneOf(sim.beaten), omen: omenNow(sim), rare: rare && isRare(rare.kind) ? rare.kind : null,
      heroes: team.map((u) => ({ hp: Math.max(0, u.hp), maxHp: u.maxHp, dead: u.dead, back: u.back })),
      boss: foe ? { key: bossOf(sim.beaten), hp: foe.hp, maxHp: foe.maxHp, shield: foe.shield, maxShield: foe.maxShield } : null,
      loot: this.loot.map((l) => l.item), found: this.found, run: { ...this.run }, seconds: sim.tick / TICKS_PER_SECOND, tally: sim.tally ?? [], paused: this.paused, home: this.home, goal: this.home ? nextGoal(0, this.save.best) : nextGoal(this.run.best ?? this.save.best, Math.max(1, sim.wave)), away: this.away && this.away.seconds >= 60 ? this.away : null,
    };
  }
  private push() { this.pushed = 0; this.view = this.snapshot(); for (const fn of this.listeners) fn(); }
}

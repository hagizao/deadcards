import { TICKS_PER_SECOND, bossOf, createSim, omenNow, sceneOf, step, type HeroBuild, type SceneKey, type Sim, type SimEvent, type Tally } from "./engine";
import { cosmetic, lookPrice, type LookKey } from "./cosmetics";
import { isRare, type RareKey } from "./foes";
import { itemPower, type BossKey, type Item } from "./items";
import { addLook, addLoot, loadRun, newSave, storeRun, storeSave, type Save } from "./save";

/** Liga o motor ao progresso guardado: relógio, runs, itens que caem e o que a tela precisa saber. */

/** Com a aba escondida o jogo continua até o time cair, por no máximo oito horas. Com o site fechado, isso vai ser papel do Baú de Aventura. */
export const AWAY_MAX = 8 * 3600;

export type HeroInfo = Omit<HeroBuild, "gear" | "look">;
export type HeroState = { hp: number; maxHp: number; dead: boolean; /** Ondas vencidas que faltam para voltar. */ back: number };
export type AwayReport = { seconds: number; items: number; souls: number; best: number; looks?: LookKey[] };
/** Cosmético que acabou de cair; `souls` é o que ele virou quando era repetido. */
export type Found = { id: number; key: LookKey; souls: number };
/** O que a run rendeu. `finds` são os melhores itens que caíram, do mais forte para o mais fraco. */
export type Run = { to: number; items: number; souls: number; bossDown: number; record?: boolean; /** A pessoa desistiu, em vez de o time cair. */ quit?: boolean; /** Almas que ficaram para trás na desistência. */ lost?: number; finds?: Item[]; looks?: Omit<Found, "id">[] };
const FINDS = 4;
/** Desistir custa metade das almas da run. O que a pessoa já tinha antes, os itens e o recorde não mudam. */
export const quitCost = (run: Run) => Math.floor(run.souls / 2);
const newRun = (): Run => ({ to: 1, items: 0, souls: 0, bossDown: 0, record: false, finds: [] });
export type View = {
  save: Save; phase: Sim["phase"]; wave: number; scene: SceneKey; heroes: HeroState[]; omen: boolean; /** Visita rara viva no palco. */ rare: RareKey | null;
  boss: { key: BossKey; hp: number; maxHp: number; shield: number; maxShield: number } | null;
  loot: Item[]; found: Found[]; run: Run; /** Segundos de luta e o placar de cada vaga nesta run. */ seconds: number; tally: Tally[];
  away: AwayReport | null;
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
  private run = newRun();
  private clock = 0;
  private view: View;
  save: Save;

  constructor(save: Save) {
    this.save = save;
    this.sim = createSim(seed(), []);
    this.view = this.snapshot();
  }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getView = () => this.view;
  getSim = () => this.sim;

  /** Os heróis das três vagas; a primeira vez já começa a lutar. */
  setHeroes(infos: HeroInfo[]) {
    const first = !this.infos.length;
    this.infos = infos;
    if (first && infos.length && !this.resume()) this.start();
  }
  builds = (): HeroBuild[] => this.infos.map((h, i) => ({ ...h, gear: this.save.gear[i], look: this.save.worn?.[i] }));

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
    this.push();
    return true;
  }

  start() {
    this.sim = createSim(seed(), this.builds(), undefined, this.save.formation);
    this.run = newRun();
    this.debt = 0;
    this.push();
  }

  /** Encerra a run com o time de pé, ao custo de parte das almas dela. */
  giveUp() {
    if (!this.infos.length || this.over()) return;
    this.run.quit = true;
    this.sim.phase = "dead";
    this.sim.events.push({ t: "wipe" });
    this.loot = [];
    this.collect();
    // o custo sai depois do último abate contado, para bater com o resumo
    this.run.lost = Math.min(this.save.souls, quitCost(this.run));
    this.save = { ...this.save, souls: this.save.souls - this.run.lost };
    storeSave(this.save);
    storeRun({ sim: this.sim, run: this.run, team: this.infos.map((i) => i.id).join() });
    this.push();
  }

  /** Equipamento, cartas e formação só mudam com o time no acampamento. */
  edit(change: (s: Save) => Save) {
    if (this.sim.phase !== "dead") return;
    this.save = change(this.save);
    storeSave(this.save);
    this.push();
  }
  closeAway() { this.away = null; this.push(); }
  restart() { this.save = { ...newSave(), team: this.save.team }; storeSave(this.save); this.start(); }

  /** Um quadro da tela: avança o motor o tanto certo e devolve o que aconteceu, para desenhar. */
  advance(dt: number): SimEvent[] {
    this.clock += dt;
    if (!this.infos.length) return [];
    // caído, o time espera a pessoa mandar ele de volta
    if (!this.over()) {
      this.debt = Math.min(this.debt + dt * TICKS_PER_SECOND, 5 * TICKS_PER_SECOND);
      while (this.debt >= 1 && !this.over()) { this.debt--; step(this.sim); }
    }
    const events = this.collect();
    this.loot = this.loot.filter((l) => l.until > this.clock);
    this.found = this.found.filter((l) => l.until > this.clock);
    if ((this.pushed += dt) > 0.15 || events.some((e) => e.t === "wipe" || e.t === "loot" || e.t === "cosmetic" || e.t === "boss")) this.push();
    return events;
  }

  /** O tempo que passou com a aba escondida, jogado de uma vez, com o mesmo equipamento. */
  catchUp(seconds: number) {
    if (seconds < 5 || !this.infos.length || this.over()) return;
    const before = this.save, total = Math.min(seconds, AWAY_MAX);
    const looks: LookKey[] = [];
    let left = total * TICKS_PER_SECOND, items = 0;
    while (left > 0 && !this.over()) {
      step(this.sim);
      left--;
      for (const e of this.collect()) { if (e.t === "loot") items++; else if (e.t === "cosmetic") looks.push(e.key); }
    }
    this.loot = [];
    if (total >= 60) this.away = { seconds: total, items, souls: this.save.souls - before.souls, best: Math.max(0, this.save.best - before.best), looks };
    storeSave(this.save);
    this.push();
  }

  // o `step` muda a fase por dentro; perguntar por aqui evita que o TypeScript ache que ela não mudou
  private over = () => this.sim.phase === "dead";

  private collect(): SimEvent[] {
    const events = this.sim.events.splice(0);
    let s = this.save;
    for (const e of events) {
      if (e.t === "souls") { s = { ...s, souls: s.souls + e.n }; this.run.souls += e.n; }
      else if (e.t === "loot") { this.loot = [...this.loot, { item: { ...e.item, uid: s.uid }, until: this.clock + 4 }].slice(-3); 
        const held = s.souls, item = { ...e.item, uid: s.uid };
        s = addLoot(s, e.item);
        // com a mochila cheia, o item que sobra vira almas: também é ganho da run
        this.run.souls += s.souls - held;
        this.run.items++;
        this.run.finds = [...(this.run.finds ?? []), item].sort((a, b) => itemPower(b) - itemPower(a)).slice(0, FINDS);
      }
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
    if (wave > s.best) { s = { ...s, best: wave }; this.run.record = true; }
    this.run.bossDown = beaten;
    if (s !== this.save) {
      this.save = s;
      if (events.some((e) => e.t === "clear" || e.t === "wipe")) storeSave(s);
    }
    if (events.some((e) => e.t === "clear" || e.t === "wipe")) storeRun({ sim: this.sim, run: this.run, team: this.infos.map((i) => i.id).join() });
    return events;
  }

  private snapshot(): View {
    const { sim } = this, foe = sim.phase === "fight" ? sim.units.find((u) => u.boss && !u.dead) : undefined;
    const rare = sim.units.find((u) => !u.dead && isRare(u.kind));
    const team = sim.units.filter((u) => u.side === "hero").sort((a, b) => a.slot - b.slot);
    return {
      save: this.save, phase: sim.phase, wave: Math.max(1, sim.wave + (sim.phase === "walk" ? 1 : 0)), scene: sceneOf(sim.beaten), omen: omenNow(sim), rare: rare && isRare(rare.kind) ? rare.kind : null,
      heroes: team.map((u) => ({ hp: Math.max(0, u.hp), maxHp: u.maxHp, dead: u.dead, back: u.back })),
      boss: foe ? { key: bossOf(sim.beaten), hp: foe.hp, maxHp: foe.maxHp, shield: foe.shield, maxShield: foe.maxShield } : null,
      loot: this.loot.map((l) => l.item), found: this.found, run: { ...this.run }, seconds: sim.tick / TICKS_PER_SECOND, tally: sim.tally ?? [], away: this.away,
    };
  }
  private push() { this.pushed = 0; this.view = this.snapshot(); for (const fn of this.listeners) fn(); }
}

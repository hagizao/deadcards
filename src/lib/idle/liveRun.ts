import { TICKS_PER_SECOND, step, type Sim, type SimEvent } from "./engine";
import { AWAY_MAX, type Game } from "./game";
import type { Live, LiveLook, LivePhase } from "./live";
import { HOLD, PLACES } from "./places";

const EVERY = 60_000;
/** O lado do jogo: diz quando vale mandar uma foto nova. */
export class Caster {
  private game: Game;
  private sim: Sim | null = null;
  private run = "";
  private sign = "";
  private at = 0;
  private last: Live | null = null;
  constructor(game: Game) { this.game = game; }

  /** A foto a mandar agora, ou nada. */
  poll(now: number, look: LiveLook): Live | null {
    const { game } = this, view = game.getView(), sim = game.getSim();
    if (game.paused || !sim.units.length) return null;
    if (view.home) {
      // no Esconderijo o widget mostra o time descansando, e muda com a roupa e o recorde dele
      const sign = ["rest", look.lang, look.best, look.names.join(), JSON.stringify(look.skins)].join();
      return sign === this.sign ? null : this.send(now, { ...look, run: "rest", phase: "rest", wait: 0, sim: { ...sim, events: [] } }, sign);
    }
    if (sim !== this.sim) { this.sim = sim; this.run = crypto.randomUUID(); this.sign = ""; }
    const phase = sim.phase !== "dead" ? "run" : sim.won ? "won" : "lost", wait = view.victory ? Math.max(0, view.victory.left) : 0;
    // nível, habilidade ou descanso novos mudam a luta: o widget precisa saber na hora
    const sign = [phase, !!wait, look.lang, ...sim.units.filter((u) => u.side === "hero").flatMap((u) => [u.maxHp, u.atk])].join();
    if (sign === this.sign && (phase !== "run" || now - this.at < EVERY)) return null;
    return this.send(now, { ...look, run: this.run, phase, wait, sim: { ...sim, events: [] } }, sign);
  }
  /** A página está fechando com o time lutando. */
  leave(look: LiveLook): Live | null {
    const sim = this.game.getSim();
    if (this.game.paused || this.game.getView().home || sim.phase === "dead" || sim !== this.sim) return null;
    return { ...look, run: this.run, phase: "off", wait: 0, sim: { ...sim, events: [] } };
  }
  /** A gravação falhou: tenta de novo na próxima. */
  retry() { this.sign = ""; }
  private send(now: number, live: Live, sign: string) { this.at = now; this.sign = sign; return (this.last = live); }
}

/** Diferença de relógio que o widget aceita sem pular para a foto, em décimos. */
const DRIFT = 80;
/** O lado do widget: continua a luta da última foto. */
export class Viewer {
  live: Live | null = null;
  sim: Sim | null = null;
  private wait = 0;
  private debt = 0;

  /** Entra uma foto tirada há `age` segundos. Devolve se é outra run. */
  take(live: Live, age: number): boolean {
    const same = this.live?.run === live.run, now = this.sim, running = live.phase === "run", past = Math.min(age, AWAY_MAX), sim = live.sim;
    this.live = live;
    this.wait = running ? Math.max(0, live.wait - past) : 0;
    if (running) {
      const due = sim.tick + Math.max(0, past - live.wait) * TICKS_PER_SECOND;
      // a mesma luta, no mesmo passo: chega ao ponto exato em que o widget já estava, e ninguém vê a troca
      const to = same && now && now.tick >= sim.tick && Math.abs(now.tick - due) <= DRIFT ? now.tick : due;
      while (sim.tick < to && sim.phase !== "dead") { step(sim); sim.events.length = 0; }
    }
    this.sim = sim;
    this.debt = 0;
    return !same;
  }
  /** Como a run está: o widget não espera a foto do fim para mostrar que o time caiu. */
  get phase(): LivePhase | null {
    if (!this.live || !this.sim) return null;
    return this.live.phase === "run" && this.sim.phase === "dead" ? (this.sim.won ? "won" : "lost") : this.live.phase;
  }
  advance(dt: number): SimEvent[] {
    const { sim } = this;
    if (!sim || this.phase !== "run") return [];
    if (this.wait > 0) { this.wait -= dt; return []; }
    const events: SimEvent[] = [];
    this.debt = Math.min(this.debt + dt * TICKS_PER_SECOND, AWAY_MAX * TICKS_PER_SECOND);
    while (this.debt >= 1 && sim.phase !== "dead" && this.wait <= 0) {
      this.debt--;
      step(sim);
      for (const e of sim.events.splice(0)) { events.push(e); if (e.t === "cleared" && !PLACES[e.place].hunt) this.wait = HOLD; }
    }
    if (this.wait > 0) this.debt = 0;
    return events;
  }
}

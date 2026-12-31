import type { Game } from "./game";
import { IDLE_PATH, type IdleGet, type IdlePut } from "./fair";
import { newSave, type Save } from "./save";

/**
 * Liga o jogo à conta. O navegador guarda sempre; com login, a mesma coisa sobe de tempos em tempos.
 * A etiqueta diz de quem é o save deste navegador e em qual gravação da conta ele se apoia.
 */
export type SyncState = "loading" | "guest" | "saved" | "saving" | "failed" | "elsewhere" | { local: Save; cloud: Save };
type Tag = { user: string; rev: string | null; /** Gravação enviada cuja resposta ainda não chegou. */ sent?: string };
/** `CLIMB`: quem está subindo no ranking da semana grava mais vezes, para os outros verem logo. */
const TAG = "cardslock-idle-cloud", EVERY = 60_000, CLIMB = 20_000, SOON = 1500, RETRY = 45_000, REFUSALS = 4;

const readTag = (): Tag | null => { try { return JSON.parse(localStorage.getItem(TAG) ?? "null") as Tag | null; } catch { return null; } };
const writeTag = (t: Tag) => { try { localStorage.setItem(TAG, JSON.stringify(t)); } catch { /* sem storage: vale só até fechar */ } };
/** Save em que ninguém jogou de verdade: não vale perguntar por ele. */
const blank = (s: Save) => s.best < 10 && !Object.values(s.cards ?? {}).some((c) => c.xp >= 10) && !s.looks?.length;
/** A pontuação da semana num número que só cresce: uma semana nova passa de qualquer onda da anterior. */
const rankOf = ({ week }: Save) => (week ? week.id * 1_000_000 + week.best : 0);

export class Sync {
  private state: SyncState = "loading";
  private listeners = new Set<() => void>();
  private tag: Tag | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private due = Infinity;
  /** Última gravação mandada pela página anterior ao fechar: pode chegar depois da nossa leitura. */
  private prior: string | undefined;
  private busy = false;
  /** Recusas seguidas da conta. Uma ou outra passa sozinha; muitas, a pessoa precisa saber que não está guardando. */
  private refused = 0;
  private again = false;
  /** Pontuação da semana que a conta já tem (`rankOf`). */
  private ranked = 0;
  private stopped = false;
  /** Sobe a cada `start`: a leitura de uma partida que já parou não pode decidir nem gravar pela nova. */
  private turn = 0;
  private cloudRev: string | null = null;
  /** Conversa entre as abas deste navegador: a última aberta joga e as outras param, senão uma gravaria um progresso velho por cima do novo. */
  private tabs: BroadcastChannel | undefined;
  private taken = false;
  private game: Game;
  constructor(game: Game) { this.game = game; }

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn); }; };
  getState = () => this.state;
  getRanked = () => this.ranked;
  private set(s: SyncState) { this.state = s; for (const fn of this.listeners) fn(); }

  start() {
    this.stopped = false;
    this.turn++;
    this.game.onStore = (_, now) => this.plan(now ? SOON : rankOf(this.game.save) > this.ranked ? CLIMB : EVERY);
    addEventListener("pagehide", this.leave);
    if (typeof BroadcastChannel !== "undefined") {
      this.tabs = new BroadcastChannel(TAG);
      this.tabs.onmessage = () => { this.taken = true; clearTimeout(this.timer); this.due = Infinity; this.game.pause(true); this.set("elsewhere"); };
      this.tabs.postMessage("here");
    }
    // a luta espera a resposta da conta, para não começar com um progresso e trocar no meio
    this.game.pause(true);
    void this.open();
  }
  stop() {
    this.leave();
    this.stopped = true;
    this.tabs?.close();
    this.game.onStore = undefined;
    clearTimeout(this.timer);
    removeEventListener("pagehide", this.leave);
  }

  /** Busca o que a conta tem e decide quem fica. `take` é a pessoa pedindo para jogar aqui. */
  private async open(take = false) {
    const turn = this.turn, late = () => this.stopped || this.taken || turn !== this.turn;
    let got: IdleGet;
    try {
      const res = await fetch(IDLE_PATH, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error(String(res.status));
      got = (await res.json()) as IdleGet;
    } catch {
      if (late()) return;
      // sem servidor o jogo segue, guardado só aqui
      if (!take) this.game.pause(false);
      this.set(take ? "elsewhere" : "failed");
      if (!take) this.wait(RETRY, () => void this.open());
      return;
    }
    if (late()) return;
    const { user, save, rev } = got, tag = readTag(), local = this.game.save;
    if (!user) { this.game.pause(false); this.set("guest"); return; }
    this.cloudRev = rev;
    const mine = tag?.user === user;
    this.tag = { user, rev };
    this.prior = mine ? tag.sent : undefined;
    if (!take && mine && (tag.rev === rev || (!!rev && tag.sent === rev))) this.keep();
    else if (save && (take || tag || blank(local))) this.adopt(save);
    else if (save && !blank(save)) this.set({ local, cloud: save });
    // o save deste navegador é de outra conta: esta começa do zero
    else if (tag && !mine) this.adopt(newSave());
    else this.keep(!!save);
  }
  /** Fica com o que está neste navegador e já grava, para avisar as outras abas que o jogo está aqui. */
  private keep(fresh = false) { writeTag(this.tag!); this.game.pause(false); this.set("saving"); void this.push(fresh); }
  private adopt(save: Save) { writeTag(this.tag!); this.game.adopt(save); this.set("saving"); void this.push(); }

  choose(which: "local" | "cloud") {
    if (typeof this.state !== "object") return;
    const { cloud } = this.state;
    this.tag = { ...this.tag!, rev: this.cloudRev };
    if (which === "cloud") this.adopt(cloud); else this.keep(true);
  }
  /** Tomado por outra aba, recarrega: o progresso e a luta de lá estão neste navegador. */
  playHere() { if (this.taken) { location.reload(); return; } this.set("loading"); void this.open(true); }

  /** Grava já o que mudou, para outra página ler da conta. */
  flush = () => this.push();

  private wait(ms: number, run: () => void) { clearTimeout(this.timer); this.due = Date.now() + ms; this.timer = setTimeout(() => { this.due = Infinity; run(); }, ms); }
  private plan(ms: number) {
    if (!this.tag || this.stopped || this.game.paused || typeof this.state === "object") return;
    if (this.busy) { this.again = true; return; }
    if (Date.now() + ms < this.due) this.wait(ms, () => void this.push());
  }

  private body(fresh: boolean) {
    const tag = this.tag!, rev = crypto.randomUUID();
    this.tag = { ...tag, sent: rev };
    writeTag(this.tag);
    return JSON.stringify({ save: this.game.save, base: tag.rev, rev, ...(fresh && { fresh }) } satisfies IdlePut);
  }
  private async push(fresh = false) {
    if (!this.tag || this.busy || this.stopped) return;
    this.busy = true;
    this.again = false;
    if (this.state !== "saved" && this.refused < REFUSALS) this.set("saving");
    const body = this.body(fresh), sent = this.tag.sent!, score = rankOf(this.game.save);
    let status = 0;
    try { status = (await fetch(IDLE_PATH, { method: "PUT", body, headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(15_000) })).status; } catch { /* sem rede: tenta de novo */ }
    this.busy = false;
    if (this.stopped || this.taken) return;
    if (status === 200) {
      this.refused = 0;
      this.ranked = score;
      this.tag = { user: this.tag.user, rev: sent };
      writeTag(this.tag);
      this.set("saved");
      if (this.again) this.plan(SOON);
    } else if (status === 409) await this.lost();
    // sessão que acabou: volta a ser visitante, e o progresso fica aqui
    else if (status === 401) { this.tag = null; this.set("guest"); }
    // ganho grande demais para o tempo desde a última gravação: daqui a pouco cabe
    else { if (status !== 422 || ++this.refused >= REFUSALS) this.set("failed"); this.wait(RETRY, () => void this.push(fresh)); }
  }
  /** Alguém gravou por cima. Se fomos nós mesmos, antes de recarregar a página, segue daí; senão o jogo está em outro lugar. */
  private async lost() {
    const rev = this.prior && await fetch(IDLE_PATH).then(async (r) => ((await r.json()) as IdleGet).rev, () => null);
    if (this.stopped || this.taken) return;
    if (rev && rev === this.prior) { this.prior = undefined; this.tag = { ...this.tag!, rev }; void this.push(); return; }
    this.game.pause(true);
    this.set("elsewhere");
  }
  /** Fechando a página: manda o que falta sem esperar resposta. */
  private leave = () => {
    if (!this.tag || this.busy || this.game.paused || this.due === Infinity || this.state === "failed") return;
    void fetch(IDLE_PATH, { method: "PUT", body: this.body(false), headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
    clearTimeout(this.timer);
    this.due = Infinity;
  };
}

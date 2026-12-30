import { COSMETICS } from "./cosmetics";
import { depth, pick, rand, type Rng } from "./items";
import { JEWELS } from "./jewels";
import { levelOf } from "./level";
import { BOSS_EVERY, ENDLESS, HUNTS, LEG, PARK, PLACES, endlessScore, scoreOf, spotOf, topCurve } from "./places";
import type { Save } from "./save";
import { dayOf } from "./shop";

/** Motivos para voltar: Baú de Aventura, contratos do dia, conquistas e a semana do ranking. Só dados e contas; quem paga é rewards.ts, e o servidor confere com as mesmas regras. */

/** A base dos prêmios, em almas, para quem tem este recorde: perto de um terço do que uma hora de luta rende nas simulações. Todo prêmio sai daqui, para não ficar velho nem furar a economia. */
export const hourly = (best: number) => 4000 * Math.pow(1.07, depth(Math.max(1, best)));
/** O mesmo, para prêmio: não passa do fim da jornada. No infinito quem paga mais é a luta, senão um contrato chegaria a dezenas de milhões. */
const given = (best: number) => hourly(Math.min(best, PLACES[PARK].to));

// ---------- Baú de Aventura ----------

/** Cabe tanto item, um a cada tantos minutos: cheio em 8 horas. */
export const CHEST_ITEMS = 10;
export const CHEST_EACH = 48;
export const CHEST_FULL = CHEST_ITEMS * CHEST_EACH;
/** Almas que vêm com cada item, na medida de `hourly`: o baú cheio, de 8 horas, vale perto de uma hora de luta. */
const CHEST_PAY = 0.2;
/** `min`: minutos de aventura já guardados. `at`: até quando foram contados. `n`: quantas vezes já foi aberto. */
export type Chest = { min: number; at: number; n: number };
/** Minutos no baú. Ele só enche com o site fechado: `closed` soma o tempo desde a última conta, e com o jogo aberto vale só o que já estava lá. */
export const chestAt = (c: Chest | undefined, now: number, closed = false) => (c ? Math.min(CHEST_FULL, c.min + (closed ? Math.max(0, now - c.at) / 60_000 : 0)) : 0);
export const chestItems = (minutes: number) => Math.floor(minutes / CHEST_EACH + 1e-6);
export const chestSouls = (items: number, best: number) => Math.round(items * CHEST_PAY * given(best));

/**
 * Níveis do baú, pagos com almas. Caros de propósito: ele trabalha sozinho, com o site fechado. O último custa dezenas de horas de luta de um time do fim da jornada.
 * `luck` multiplica a chance de Oracle para cima, e `min` é a pior raridade que ainda sai.
 */
export const CRATE = [
  { price: 0, luck: 1, min: 0 }, { price: 150_000, luck: 1.25, min: 0 }, { price: 600_000, luck: 1.5, min: 0 }, { price: 2_000_000, luck: 1.75, min: 0 }, { price: 6_000_000, luck: 2, min: 1 },
  { price: 15_000_000, luck: 2.25, min: 1 }, { price: 40_000_000, luck: 2.5, min: 1 }, { price: 100_000_000, luck: 2.75, min: 1 }, { price: 250_000_000, luck: 3, min: 2 },
] as const;
export const CRATE_MAX = CRATE.length - 1;
/** Preço do próximo nível, ou `null` no último. */
export const cratePrice = (level: number) => (level < CRATE_MAX ? CRATE[level + 1].price : null);
/** Tudo o que já foi pago no baú. */
export const cratePaid = (level: number) => CRATE.slice(0, level + 1).reduce((n, c) => n + c.price, 0);

// ---------- contratos do dia ----------

export const COUNTS = ["waves", "bosses", "kills", "specials", "items", "upgrades", "chests"] as const;
export type Count = (typeof COUNTS)[number];
/**
 * Meta menor e maior de cada tarefa, e quantas horas de luta elas pagam. Saíram do ritmo medido na simulação, por hora: de 130 a 450 ondas, de 13 a 50 chefões,
 * de 1.000 a 3.000 abates, uns 1.000 especiais e de 40 a 145 itens. A meta menor leva mais ou menos uma hora de um time do meio da jornada, e a maior, duas; a paga continua a mesma de quando eram curtos, para não encher a loja de almas.
 */
const TASKS: Record<Count, readonly (readonly [goal: number, hours: number])[]> = {
  waves: [[300, 0.6], [600, 1]], bosses: [[35, 0.6], [70, 1]], kills: [[2500, 0.6], [5000, 1]], specials: [[1200, 0.6], [2400, 1]], items: [[100, 0.6], [200, 1]], upgrades: [[10, 0.3], [20, 0.5]], chests: [[1, 0.3]],
};
export const CONTRACTS = 3;
export type Contract = { key: Count; goal: number; hours: number };
/** Os três do dia, iguais para todo mundo: saem só da data, como a loja. */
export function contractsOf(day: number): Contract[] {
  const r: Rng = { s: Math.imul(day, 0x27d4eb2f) ^ 0x165667b1 }, left: Count[] = [...COUNTS];
  // aquece o sorteio: dias seguidos começam de números parecidos
  rand(r);
  return Array.from({ length: CONTRACTS }, () => { const key = pick(r, left); left.splice(left.indexOf(key), 1); const [goal, hours] = pick(r, TASKS[key]); return { key, goal, hours }; });
}
export const contractPay = (c: Contract, best: number) => Math.round(c.hours * given(best));
/** `count`: quanto já fez de cada um. `paid`: quais já receberam. */
export type Daily = { day: number; count: number[]; paid: number[] };

// ---------- conquistas ----------

/** O que a pessoa já fez no jogo todo, para as conquistas. */
export const LIFE = ["kills", "bosses", "items", "chests", "contracts", "hunts"] as const;
export type Life = Partial<Record<(typeof LIFE)[number], number>>;
export const MARKS = ["wave", "level", "bosses", "kills", "items", "looks", "jewels", "chests", "contracts"] as const;
export type Mark = (typeof MARKS)[number];
export const MARK_STEPS: Record<Mark, readonly number[]> = {
  wave: [10, 25, 50, 100, 200, 400, 600, 800, 1000, 1300, 1600, 1900, 2200, 2500], level: [5, 10, 25, 50, 75, 100], bosses: [5, 25, 100, 500, 2000], kills: [500, 5000, 25_000, 100_000, 500_000],
  items: [50, 500, 2500, 10_000], looks: [1, 5, 15, 30, COSMETICS.length], jewels: [1, 5, 15, 30, JEWELS.length], chests: [1, 10, 50, 200], contracts: [3, 30, 100, 365],
};
const STEP_PAY = [500, 3000, 15_000, 60_000, 200_000, 500_000];
/** Almas do degrau `i`. O da jornada paga uma hora de luta de quem chega nele. */
export const markPay = (key: Mark, i: number) => (key === "wave" ? Math.round(hourly(topCurve(MARK_STEPS.wave[i]))) : STEP_PAY[i]);
export function markValue(s: Save, key: Mark): number {
  if (key === "wave") return s.far ?? 0;
  if (key === "level") return Math.max(1, ...Object.values(s.cards ?? {}).map((c) => levelOf(c.xp)));
  if (key === "looks" || key === "jewels") return s[key]?.length ?? 0;
  return s.life?.[key] ?? 0;
}
/** Degraus já alcançados, recebidos ou não. */
export const markReached = (s: Save, key: Mark) => { const v = markValue(s, key); return MARK_STEPS[key].filter((n) => v >= n).length; };

/** Prêmios prontos para receber: contratos e conquistas. */
export function waiting(s: Save, now: number): number {
  const day = dayOf(now), d = s.daily?.day === day ? s.daily : null;
  return contractsOf(day).filter((c, i) => d && !d.paid.includes(i) && d.count[i] >= c.goal).length + MARKS.filter((k) => markReached(s, k) > (s.marks?.[k] ?? 0)).length;
}

/** O alvo da run: bater o recorde, se ele está neste local, ou chegar no próximo chefão marcado; com `left` 0, a run já está nele. `far` é o recorde de quando ela começou: o da jornada ou, no infinito, a maior onda dele. */
export type Goal = { kind: "record" | "boss"; left: number; at: number };
export function nextGoal(far: number, place: number, wave: number): Goal {
  const { waves, hunt } = PLACES[place], spot = spotOf(far), every = hunt ? waves : place === ENDLESS ? LEG : BOSS_EVERY, at = Math.ceil(Math.max(1, wave) / every) * every;
  if (place === ENDLESS && far > 1 && wave <= far) return { kind: "record", left: far + 1 - wave, at: far + 1 };
  if (!hunt && spot.place === place && spot.wave > 1 && spot.wave < waves && wave <= spot.wave) return { kind: "record", left: spot.wave + 1 - wave, at: scoreOf(place, spot.wave + 1) };
  return { kind: "boss", left: at - wave, at };
}

// ---------- chefão da semana ----------

/** `id`: a semana. `won`: já venceu nela. `best`: a maior onda da caçada. */
export type Hunt = { id: number; won?: boolean; best: number };
/** O local da caçada da semana: um chefão numa, o outro na seguinte. */
export const huntPlace = (now: number) => HUNTS[weekOf(now) % 2];
export const huntOf = (s: Save, now: number): Hunt => (s.hunt?.id === weekOf(now) ? s.hunt : { id: weekOf(now), best: 0 });

// ---------- semana do ranking ----------

/** A semana vira na segunda-feira, à meia-noite de Brasília. */
export const weekOf = (now: number) => Math.floor((dayOf(now) + 3) / 7);
/** Quando a semana acaba. */
export const weekEnd = (now: number) => ((weekOf(now) + 1) * 7 - 3) * 86_400_000 + 3 * 3_600_000;
/** O ponto mais longe da semana: o da jornada ou, depois dela, o do infinito. */
export type Week = { id: number; best: number };

const whole = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0;
/** Só o que serve de cada campo destes, vindo do navegador ou do banco. O que não serve some sozinho, sem levar o resto do progresso. */
export function cleanGoals(s: Save): Pick<Save, "chest" | "daily" | "life" | "marks" | "week" | "hunt"> {
  const { chest: c, daily: d, week: w, hunt: h } = s, top = s.far ?? 0;
  const life = Object.fromEntries(LIFE.map((k) => [k, s.life?.[k]] as const).filter(([, n]) => whole(n))) as Life;
  const marks = Object.fromEntries(MARKS.map((k) => [k, s.marks?.[k]] as const).filter(([k, n]) => whole(n) && n > 0 && n <= MARK_STEPS[k].length)) as Save["marks"];
  return {
    chest: c && Number.isFinite(c.min) && c.min >= 0 && Number.isFinite(c.at) && whole(c.n) ? { min: Math.min(CHEST_FULL, c.min), at: c.at, n: c.n } : undefined,
    daily: d && whole(d.day) && Array.isArray(d.count) && d.count.length === CONTRACTS && d.count.every(whole) && Array.isArray(d.paid) ? { day: d.day, count: [...d.count], paid: [...new Set(d.paid)].filter((i) => whole(i) && i < CONTRACTS) } : undefined,
    life: Object.keys(life).length ? life : undefined, marks: marks && Object.keys(marks).length ? marks : undefined,
    week: w && whole(w.id) && whole(w.best) && w.best <= Math.max(top, s.endless ? endlessScore(s.endless) : 0) ? { id: w.id, best: w.best } : undefined,
    hunt: h && whole(h.id) && whole(h.best) && h.best <= PLACES[HUNTS[0]].waves ? { id: h.id, best: h.best, ...(h.won === true && { won: true }) } : undefined,
  };
}

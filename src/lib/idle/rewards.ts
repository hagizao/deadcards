import { CHEST_EACH, CHEST_FULL, CONTRACTS, CRATE, MARKS, chestAt, chestItems, chestSouls, contractPay, contractsOf, markPay, markReached, type Count, type Life, type Mark } from "./goals";
import { rollItem, type Item, type Rng } from "./items";
import { keep, upgrade, type Save } from "./save";
import { dayOf } from "./shop";

/** Contagem e pagamento do que goals.ts define. Cada função devolve o save novo, ou o mesmo quando não há o que fazer. */

/** Fecha a conta do baú até agora. `closed`: o tempo desde a última conta foi com o site fechado. Quem nunca lutou ainda não tem baú. */
export function settle(s: Save, now: number, closed: boolean): Save {
  if (!s.best) return s;
  return { ...s, chest: { min: s.chest ? chestAt(s.chest, now, closed) : 0, at: now, n: s.chest?.n ?? 0 } };
}

/** Os contratos de hoje. Virou o dia, o que ficou pronto sem receber é pago sozinho. */
export function today(s: Save, now: number): Save {
  const day = dayOf(now), old = s.daily;
  if (old?.day === day) return s;
  const owed = old ? contractsOf(old.day).filter((c, i) => old.count[i] >= c.goal && !old.paid.includes(i)) : [];
  return { ...s, souls: s.souls + owed.reduce((n, c) => n + contractPay(c, s.best), 0), daily: { day, count: Array.from({ length: CONTRACTS }, () => 0), paid: [] }, ...(owed.length && { life: { ...s.life, contracts: (s.life?.contracts ?? 0) + owed.length } }) };
}

const LIVED: Partial<Record<Count, keyof Life>> = { kills: "kills", bosses: "bosses", items: "items", chests: "chests" };
/** Soma o que acabou de acontecer nos contratos do dia e na vida toda. */
export function tally(s: Save, did: Partial<Record<Count, number>>, now: number): Save {
  const keys = (Object.keys(did) as Count[]).filter((k) => did[k]);
  if (!keys.length) return s;
  const next = today(s, now), list = contractsOf(dayOf(now)), life = { ...next.life };
  for (const k of keys) { const own = LIVED[k]; if (own) life[own] = (life[own] ?? 0) + did[k]!; }
  return { ...next, life, daily: { ...next.daily!, count: next.daily!.count.map((n, i) => Math.min(list[i].goal, n + (did[list[i].key] ?? 0))) } };
}

export function claimContract(s: Save, i: number, now: number): Save {
  const c = contractsOf(dayOf(now))[i], d = s.daily;
  if (!c || d?.day !== dayOf(now) || d.paid.includes(i) || d.count[i] < c.goal) return s;
  return { ...s, souls: s.souls + contractPay(c, s.best), daily: { ...d, paid: [...d.paid, i] }, life: { ...s.life, contracts: (s.life?.contracts ?? 0) + 1 } };
}
/** Almas dos degraus alcançados e ainda não recebidos. */
export const markDue = (s: Save, key: Mark) => { const from = s.marks?.[key] ?? 0; return Array.from({ length: Math.max(0, markReached(s, key) - from) }, (_, i) => markPay(key, from + i)).reduce((a, n) => a + n, 0); };
export function claimMark(s: Save, key: Mark): Save {
  const due = markDue(s, key);
  return due ? { ...s, souls: s.souls + due, marks: { ...s.marks, [key]: markReached(s, key) } } : s;
}
/** Tudo o que está pronto, de uma vez. */
export const claimAll = (s: Save, now: number): Save => MARKS.reduce(claimMark, [0, 1, 2].reduce((x, i) => claimContract(x, i, now), s));

/** Melhora um item e conta para o contrato do dia. */
export function improve(s: Save, uid: number, now: number): Save { const next = upgrade(s, uid); return next === s ? s : tally(next, { upgrades: 1 }, now); }

export type Haul = { items: Item[]; souls: number };
/** Abre o baú. O sorteio sai de quantas vezes ele já foi aberto: recarregar a página não troca o que vem. */
export function openChest(s: Save, now: number): { save: Save; haul: Haul | null } {
  const at = settle(s, now, true), n = chestItems(at.chest?.min ?? 0);
  if (!n || !at.chest) return { save: s, haul: null };
  const { chest } = at, { luck, min } = CRATE[s.crate ?? 0], r: Rng = { s: Math.imul(chest.n + 1, 0x9e3779b1) ^ Math.imul(s.best, 0x85ebca6b) };
  // itens de quem foi longe, mas sem alcançar a melhor luta da pessoa
  const wave = Math.max(1, Math.round(s.best * 0.85)), souls = chestSouls(n, s.best), items: Item[] = [];
  let save: Save = { ...at, souls: at.souls + souls, chest: { min: chest.min >= CHEST_FULL ? 0 : chest.min - n * CHEST_EACH, at: now, n: chest.n + 1 } };
  for (let i = 0; i < n; i++) { const drop = rollItem(r, wave, undefined, luck, min); items.push({ ...drop, uid: save.uid }); save = keep(save, drop); }
  return { save: tally(save, { chests: 1 }, now), haul: { items, souls } };
}

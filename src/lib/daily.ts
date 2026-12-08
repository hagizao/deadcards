import type { InventoryPack } from "./packs";

/**
 * Resgate diário: um resgate por dia, o dia vira à meia-noite de Brasília (UTC−3, sem horário de verão).
 * Faltou um dia, a sequência volta ao dia 1. Os marcos (dia → pack) são do Editor; o último marco fecha o ciclo,
 * e depois dele o ciclo recomeça no dia 1 (a sequência continua contando para o recorde).
 */
export const DAILY_PATH = "/api/daily";
export const DAILY_CLAIM_PATH = "/api/daily/claim";
export const DAILY_REWARDS_PATH = "/api/daily/rewards";

export const DAILY_MAX_DAY = 60;
export const DAILY_MAX_REWARDS = 10;
/** Nas últimas horas do dia, quem ainda não resgatou vê um aviso calmo. */
export const LAST_CHANCE_HOURS = 4;
/** A medalha de sequência só aparece no perfil a partir daqui. */
export const STREAK_BADGE_MIN = 3;

const BRT_OFFSET = 3 * 3600_000;
const DAY_MS = 86400_000;

export type DailyReward = { day: number; packTypeId: string };

/** Dia (AAAA-MM-DD) no fuso de Brasília. */
export const dayKey = (ms: number) => new Date(ms - BRT_OFFSET).toISOString().slice(0, 10);
export const previousDay = (ms: number) => dayKey(ms - DAY_MS);
/** Horas até a próxima meia-noite de Brasília. */
export const hoursToMidnight = (ms: number) => (DAY_MS - ((ms - BRT_OFFSET) % DAY_MS)) / 3600_000;

/** Tamanho do ciclo: o dia do último marco (0 = sem marcos, resgate desligado). */
export const cycleLength = (rewards: DailyReward[]) => rewards.reduce((m, r) => Math.max(m, r.day), 0);
/** Em que dia do ciclo cai o resgate de número `streak` da sequência. */
export const cycleDay = (streak: number, length: number) => (length ? ((streak - 1) % length) + 1 : 0);

/** Valida os marcos do Editor: dias de 1 a 60 sem repetir, até 10 marcos, ids de pack. Devolve ordenado ou null. */
export function parseRewards(v: unknown): DailyReward[] | null {
  if (!Array.isArray(v) || v.length > DAILY_MAX_REWARDS) return null;
  const out: DailyReward[] = [];
  for (const x of v) {
    if (!x || typeof x !== "object") return null;
    const { day, packTypeId } = x as Record<string, unknown>;
    if (typeof day !== "number" || !Number.isInteger(day) || day < 1 || day > DAILY_MAX_DAY) return null;
    if (typeof packTypeId !== "string" || !/^[\w-]{1,64}$/.test(packTypeId)) return null;
    if (out.some((r) => r.day === day)) return null;
    out.push({ day, packTypeId });
  }
  return out.sort((a, b) => a.day - b.day);
}

/** Estado da pessoa no resgate (sem login, só os marcos). */
export type DailyMe = {
  /** Dias seguidos valendo agora (0 se quebrou ou nunca resgatou). */
  streak: number;
  best: number;
  cycles: number;
  claimedToday: boolean;
  /** Dia do ciclo do próximo resgate (amanhã, se já resgatou hoje). */
  nextDay: number;
  /** Sequência que acabou de quebrar (2 ou mais dias), até a pessoa resgatar de novo. */
  lost: number;
};

/** Chances do pack em % pela configuração (por carta): carta especial e, se o pack pesa raridade, Eternus. */
export type DailyOdds = { special: number; eternus?: number };
export type DailyMilestone = { day: number; packTypeId: string; pack: InventoryPack["type"] | null; odds?: DailyOdds };

/**
 * Chance em faixa, sem o número exato: abaixo de 10% vira "menos de 2/5/10%", de 10% em diante "mais de 5/10/20/50%".
 * Sempre verdade para o valor configurado. `n: 0` = não sai nunca.
 */
export function fuzzyChance(p: number): { more: boolean; n: number } {
  if (p <= 0) return { more: false, n: 0 };
  if (p < 10) return { more: false, n: [2, 5, 10].find((n) => p < n)! };
  return { more: true, n: [50, 20, 10, 5].find((n) => p > n)! };
}
export type DailyStatus = { length: number; rewards: DailyMilestone[]; me: DailyMe | null };
export type DailyClaim = { status: DailyStatus; day: number; pack: InventoryPack | null };

export type StreakRow = { last_day: string; streak: number; best: number; cycles: number };

/** Estado a partir do registro gravado e da hora atual. */
export function dailyMe(row: StreakRow | null, length: number, now: number): DailyMe {
  const today = dayKey(now), yesterday = previousDay(now);
  const alive = !!row && (row.last_day === today || row.last_day === yesterday);
  const streak = alive ? row.streak : 0;
  const claimedToday = row?.last_day === today;
  return {
    streak,
    best: row?.best ?? 0,
    cycles: row?.cycles ?? 0,
    claimedToday,
    nextDay: cycleDay(streak + 1, length),
    lost: !alive && row && row.streak >= 2 ? row.streak : 0,
  };
}

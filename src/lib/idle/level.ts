/**
 * Níveis das cartas. A experiência é contada em minutos de luta, então a tabela diz direto quanto tempo cada nível pede.
 * Até o 100 cada nível custa um pouco mais que o anterior; dali em diante custam todos o mesmo, para a conta nunca travar.
 */
export const TOP_CLIMB = 100;
const FREE = 120;
/** Experiência para sair do nível anterior e chegar neste. */
export const levelCost = (level: number) => (level <= 1 ? 0 : level <= 10 ? 33 + 5 * (level - 2) : level <= TOP_CLIMB ? 73 + 13.85 * (level - 10) : FREE);
const TOTAL = Array.from({ length: TOP_CLIMB + 1 }, () => 0);
for (let l = 2; l <= TOP_CLIMB; l++) TOTAL[l] = TOTAL[l - 1] + levelCost(l);

/** Experiência total de quem acabou de chegar neste nível. */
export const xpAt = (level: number) => (level <= TOP_CLIMB ? TOTAL[Math.max(1, level)] : TOTAL[TOP_CLIMB] + (level - TOP_CLIMB) * FREE);
export function levelOf(xp: number): number {
  if (xp >= TOTAL[TOP_CLIMB]) return TOP_CLIMB + Math.floor((xp - TOTAL[TOP_CLIMB]) / FREE + 1e-9);
  let l = 1;
  while (l < TOP_CLIMB && xp >= TOTAL[l + 1]) l++;
  return l;
}
/** Quanto falta para o próximo nível, de 0 a 1. */
export function levelShare(xp: number): number {
  const l = levelOf(xp);
  return Math.max(0, Math.min(1, (xp - xpAt(l)) / levelCost(l + 1)));
}
/** Força do nível: multiplica dano, vida, cura e especial. Depois do 100 cresce bem mais devagar. */
export const strength = (level: number) => 1 + 0.005 * (Math.min(level, TOP_CLIMB) - 1) + 0.001 * Math.max(0, level - TOP_CLIMB);
/** Pontos de habilidade já ganhos: um por nível e um a mais a cada dez. Depois do 100, só um a cada dez. */
export const pointsAt = (level: number) => Math.min(level, TOP_CLIMB) - 1 + Math.floor(level / 10);
/** Experiência de uma onda vencida. Conta o tempo de luta, e não a onda: time forte vai mais longe, mas não fura o relógio. A onda do chefão vale o dobro. */
export const waveXp = (ticks: number, wave: number, boss: boolean) => (Math.min(ticks, 900) / 600) * (0.9 + 0.3 * Math.min(1, wave / 150)) * (boss ? 2 : 1);
/** Marcos que mudam a cor da placa do nível. */
export const LEVEL_MARKS = [[1000, "#7df0ff"], [500, "#d08cff"], [100, "#ffd86b"], [50, "#8fe8a8"], [1, "#ffefd7"]] as const;
export const levelColor = (level: number) => LEVEL_MARKS.find(([from]) => level >= from)![1];

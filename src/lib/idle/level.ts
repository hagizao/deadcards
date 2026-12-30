/**
 * Níveis das cartas. A experiência é contada em minutos de luta, então a tabela diz direto quanto tempo cada nível pede:
 * o 2 sai em 8 minutos, para a primeira run já dar um ponto, o 10 em 3 horas, o 25 em 12, o 50 em 42, o 80 em 99 e o 100, que é o último, em 150.
 */
export const TOP_LEVEL = 100;
/** Minutos dos dois primeiros níveis, de cada um até o 10, do primeiro depois deles e quanto cada um custa a mais que o anterior. */
const START = [8, 12], EASY = 160 / 7, FIRST = 25, STEP = 1.6044;
/** Experiência para sair do nível anterior e chegar neste. */
export const levelCost = (level: number) => (level <= 1 ? 0 : level <= 3 ? START[level - 2] : level <= 10 ? EASY : FIRST + STEP * (level - 10));
const TOTAL = Array.from({ length: TOP_LEVEL + 1 }, () => 0);
for (let l = 2; l <= TOP_LEVEL; l++) TOTAL[l] = TOTAL[l - 1] + levelCost(l);

/** Experiência total de quem acabou de chegar neste nível. */
export const xpAt = (level: number) => TOTAL[Math.max(1, Math.min(TOP_LEVEL, level))];
export function levelOf(xp: number): number {
  let l = 1;
  while (l < TOP_LEVEL && xp >= TOTAL[l + 1]) l++;
  return l;
}
/** Quanto falta para o próximo nível, de 0 a 1. No último, a barra fica cheia. */
export function levelShare(xp: number): number {
  const l = levelOf(xp);
  return l >= TOP_LEVEL ? 1 : Math.max(0, Math.min(1, (xp - xpAt(l)) / levelCost(l + 1)));
}
/** Força do nível: multiplica dano, vida, cura e especial. Cada semente da conta soma 1%. */
export const strength = (level: number, seeds = 0) => (1 + 0.005 * (Math.min(level, TOP_LEVEL) - 1)) * (1 + seeds / 100);
/** Recomeço: de graça só no fim da estrada, com 5 sementes. Do nível 50 em diante dá para adiantar pagando almas, por 1 semente. */
export const RESTART = { from: 99, top: 5, early: 50, seeds: 1 } as const;
export const seedsFor = (level: number) => (level >= RESTART.from ? RESTART.top : level >= RESTART.early ? RESTART.seeds : 0);
/** Preço de adiantar um recomeço: dobra a cada um já adiantado na conta, para nunca virar atalho. */
export const earlyPrice = (done: number) => 5_000_000 * 2 ** Math.min(20, done);
/** Pontos de habilidade já ganhos: um por nível e um a mais a cada dez. */
export const pointsAt = (level: number) => level - 1 + Math.floor(level / 10);
/**
 * Experiência de uma onda vencida: o tempo de luta, vezes quanto o local rende (`xpAtPlace`) e quanto valem os inimigos dela. O relógio continua mandando:
 * time forte não ganha mais só por vencer depressa. A onda do chefão vale o dobro.
 */
export const waveXp = (ticks: number, boss: boolean, /** O local. */ worth = 1, /** A média de `FOE_XP` dos inimigos. */ foes = 1) => (Math.min(ticks, 900) / 600) * 0.9 * worth * foes * (boss ? 2 : 1);
/** Quanto cada inimigo pesa na experiência da onda: os três tiers, capitão ou chefão, e o raro. */
export const FOE_XP = { tier: { 1: 1, 2: 1.1, 3: 1.2 }, boss: 1.2, rare: 1.5 } as const;
/** Parte da experiência que o herói leva num local que rende por inteiro até o nível `full`: perde 5% por nível acima, até sobrar um décimo. */
export const xpKept = (level: number, full: number) => Math.max(0.1, 1 - 0.05 * Math.max(0, level - full));
/** Marcos que mudam a cor da placa do nível. */
export const LEVEL_MARKS = [[100, "#7df0ff"], [75, "#d08cff"], [50, "#ffd86b"], [25, "#8fe8a8"], [1, "#ffefd7"]] as const;
export const levelColor = (level: number) => LEVEL_MARKS.find(([from]) => level >= from)![1];

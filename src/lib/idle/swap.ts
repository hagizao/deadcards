import { getPlayerOvr } from "../cards";
import { personOf } from "../cardKinds";
import type { Player } from "../types";
import { heroPower, type HeroBuild } from "./engine";
import { levelOf } from "./level";
import { trainedOf, type Save } from "./save";

/** Uma carta que pode entrar no time. */
export type Choice = { card: Player; xp: number; level: number; /** Está na coleção da conta. */ own: boolean; /** Vaga em que já está; escolher ela troca as duas de lugar. */ seat?: number; /** Outra carta deste jogador já está em outra vaga: esta não pode entrar. */ taken?: boolean };

/**
 * Quem pode entrar na vaga `seat`: as cartas da coleção (`owned` null para visitante) e as outras do time, também as emprestadas.
 * Quem já está no time com outra carta aparece por último, sem poder entrar. A ordem é a do nível e, no empate, a do OVR.
 */
export function choices(players: Player[], owned: ReadonlySet<string> | null, team: string[], seat: number, save: Save): Choice[] {
  const others = new Set(players.filter((p) => team.includes(p.id) && p.id !== team[seat]).map(personOf));
  return players.filter((p) => p.id !== team[seat] && (owned?.has(p.id) || team.includes(p.id))).map((card): Choice => {
    const { xp } = trainedOf(save, card.id), at = team.indexOf(card.id);
    return { card, xp, level: levelOf(xp), own: !!owned?.has(card.id), ...(at >= 0 ? { seat: at } : others.has(personOf(card)) && { taken: true }) };
  }).sort((a, b) => Number(!!a.taken) - Number(!!b.taken) || b.level - a.level || getPlayerOvr(b.card) - getPlayerOvr(a.card) || a.card.name.localeCompare(b.card.name));
}

/** O time com a carta nova na vaga. A mesma carta não fica em duas: se ela já estava em outra, as duas trocam de lugar. */
export function seatIn(team: string[], seat: number, id: string): string[] {
  const next = [...team], other = next.indexOf(id);
  if (other >= 0) next[other] = next[seat];
  next[seat] = id;
  return next;
}

/** De onde pode vir a diferença de poder entre duas cartas na mesma vaga. O equipamento é da vaga e não muda. */
export const CAUSES = ["level", "tree", "stats", "role"] as const;
export type Cause = (typeof CAUSES)[number];
/**
 * Reparte a diferença de poder entre as causas. Uma multiplica a outra, então cada causa vale a média do que ela muda em todas as ordens de troca:
 * assim nenhuma leva o crédito das outras e a soma dá a diferença exata.
 */
export function powerGap(from: HeroBuild, to: HeroBuild): { from: number; to: number; by: Record<Cause, number> } {
  const n = CAUSES.length, worth = Array.from({ length: 1 << n }, (_, mask) => {
    const of = (c: Cause) => (mask & (1 << CAUSES.indexOf(c)) ? to : from), role = of("role");
    return heroPower({ ...from, id: role.id, position: role.position, hero: role.hero, stats: of("stats").stats, level: of("level").level, tree: of("tree").tree });
  });
  const fact = (k: number): number => (k < 2 ? 1 : k * fact(k - 1)), bits = (m: number) => m.toString(2).replaceAll("0", "").length;
  const raw = CAUSES.map((_, i) => worth.reduce((sum, w, mask) => (mask & (1 << i) ? sum + ((fact(bits(mask) - 1) * fact(n - bits(mask))) / fact(n)) * (w - worth[mask ^ (1 << i)]) : sum), 0));
  // arredonda sem perder a soma: a maior causa fica com a sobra
  const by = raw.map(Math.round), top = raw.reduce((m, v, i) => (Math.abs(v) > Math.abs(raw[m]) ? i : m), 0), gap = worth[worth.length - 1] - worth[0];
  by[top] += gap - by.reduce((a, b) => a + b, 0);
  return { from: worth[0], to: worth[worth.length - 1], by: Object.fromEntries(CAUSES.map((c, i) => [c, by[i]])) as Record<Cause, number> };
}

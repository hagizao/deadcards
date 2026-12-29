import { getPlayerOvr } from "../cards";
import { personOf } from "../cardKinds";
import type { Player } from "../types";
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

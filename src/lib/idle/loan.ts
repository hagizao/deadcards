import type { Player } from "../types";
import { castOf } from "./cast";
import type { Save } from "./save";

/**
 * O empréstimo: quem chega joga a primeira run com as cartas do time de saída. Depois dela, só luta carta da coleção, e o time
 * precisa estar completo para sair.
 */
export type Crew = {
  cards: (Player | undefined)[];
  /** Quais delas são emprestadas. */
  lent: boolean[];
  /** A primeira run já foi: falta escolher alguma carta (ou a coleção ainda não chegou), e ninguém sai do Esconderijo. */
  owing: boolean;
};

/**
 * Quem está em cada vaga. `owned` é a coleção da conta, vazia para visitante e `null` enquanto não dá para saber. O time emprestado fica
 * até a pessoa voltar da primeira run (`home`): ela não troca de cara no meio da luta nem no resumo.
 */
export function crewOf(players: Player[], save: Save, starters: string[], owned: ReadonlySet<string> | null, home: boolean): Crew {
  const own = castOf(players, save.team.map((id) => (owned?.has(id) ? id : "")), []), loan = !save.best || !home || !owned;
  const cards = loan ? castOf(players, save.team, starters) : own;
  return { cards, lent: cards.map((c) => !!c && !!owned && !owned.has(c.id)), owing: !!save.best && own.some((c) => !c) };
}

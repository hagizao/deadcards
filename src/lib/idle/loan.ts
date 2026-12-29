import { getPlayerOvr, isMainCard, personOf } from "../cardKinds";
import type { Player } from "../types";
import { castOf } from "./cast";
import { TEAM_SIZE, type Save } from "./save";

/**
 * O empréstimo: enquanto a coleção não tem três jogadores, cartas sorteadas completam o time. O sorteio sai uma vez e mora no save
 * (`loan`), então é o mesmo em toda run e em todo aparelho da conta. Com três jogadores, só luta carta da coleção.
 */
export type Crew = {
  cards: (Player | undefined)[];
  /** Quais delas são emprestadas. */
  lent: boolean[];
  /** A coleção já dá um time, mas falta escolher alguma carta: ninguém sai do Esconderijo. */
  owing: boolean;
};

/** Quantos jogadores diferentes a coleção tem. */
export const peopleIn = (players: Player[], owned: ReadonlySet<string>) => new Set(players.filter((p) => owned.has(p.id)).map(personOf)).size;

type Picks = Pick<Save, "team" | "loan">;
const crew = (save: Picks, owned: ReadonlySet<string> | null, cards: Crew["cards"], owing = false): Crew => ({ cards, lent: cards.map((c) => !!c && !!save.loan?.includes(c.id) && !owned?.has(c.id)), owing });
const idsOf = (cards: Crew["cards"]) => cards.map((c) => c?.id ?? "");

/** Quem está em cada vaga. `owned` é a coleção da conta, vazia para visitante e `null` enquanto não dá para saber: aí fica o time de sempre. */
export function crewOf(players: Player[], save: Picks, owned: ReadonlySet<string> | null): Crew {
  const loan = save.loan ?? [];
  if (!owned) return crew(save, owned, castOf(players, save.team, loan));
  const picked = castOf(players, save.team.map((id) => (owned.has(id) ? id : "")), []);
  if (peopleIn(players, owned) >= TEAM_SIZE) return crew(save, owned, picked, picked.some((c) => !c));
  // as cartas da pessoa entram todas, e as emprestadas ficam só com o que sobrar
  const mine = players.filter((p) => owned.has(p.id)).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a));
  const seated = idsOf(castOf(players, idsOf(picked), mine.map((p) => p.id)));
  return crew(save, owned, castOf(players, seated, [...Array.from({ length: TEAM_SIZE }, (_, i) => (loan.includes(save.team[i]) ? save.team[i] : loan[i] ?? "")), ...loan]));
}
/** O time de uma run que já saiu: não muda no meio da luta, mesmo que a coleção cresça. */
export const lineupOf = (players: Player[], save: Picks, owned: ReadonlySet<string> | null, ids: string[]): Crew => crew(save, owned, ids.map((id) => players.find((p) => p.id === id)));

/** De onde sai cada carta: uma de quem segura a frente, uma de dano e uma de suporte, para o time sorteado funcionar. */
const POSITIONS = [["Frontline", "Flex"], ["Carry", "OffCarry"], ["Suporte"]];
/**
 * Sorteia o empréstimo, ou só a carta dele que saiu do site; sem nada a trocar, devolve o mesmo save. Entram as cartas principais, sem
 * especiais nem exclusivas. Quem já jogava com o time de saída fica com as cartas que já têm nível.
 */
export function drawLoan(players: Player[], save: Save, owned: ReadonlySet<string>, dice = Math.random): Save {
  const alive = players.filter((p) => !p.inactive), trained = Object.keys(save.cards ?? {}).filter((id) => !owned.has(id)).sort((a, b) => save.cards![b].xp - save.cards![a].xp);
  const kept = save.loan ? castOf(alive, save.loan, []) : castOf(alive, [], trained), used = new Set([...players.filter((p) => owned.has(p.id)), ...kept].flatMap((p) => (p ? [personOf(p)] : [])));
  const pool = players.filter((p) => isMainCard(p) && !p.inactive && !p.special && !p.exclusive);
  const loan = kept.map((card, i) => {
    if (card) return card.id;
    const free = pool.filter((p) => !used.has(personOf(p))), fit = free.filter((p) => POSITIONS[i].includes(p.position)), from = fit.length ? fit : free, got = from[Math.floor(dice() * from.length)];
    if (got) used.add(personOf(got));
    return got?.id ?? "";
  });
  return loan.join() === save.loan?.join() ? save : { ...save, loan };
}

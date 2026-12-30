import { COSMETICS, cosmetic, type LookKey } from "./cosmetics";
import { FLAIR_POOL, type FlairId } from "./flair";
import { SET_KEYS, SLOTS, relicsAt, gearPrice, slotOf, pick, rand, type Item, type Rng } from "./items";
import { JEWELS, jewel, type JewelKey, type JewelSlot } from "./jewels";
import { RARITY_KEYS } from "../rarityBands";

/**
 * A loja do Mercador: quatro ofertas por dia para o time e duas para o perfil, iguais para todo mundo. O estoque sai só da data, sem sorteio guardado em lugar nenhum,
 * então o servidor refaz a mesma conta e confere a compra (fair.ts).
 */
const DAY = 86_400_000;
/** A loja vira à meia-noite de Brasília. */
const ZONE = 3 * 3_600_000;
export const dayOf = (now: number) => Math.floor((now - ZONE) / DAY);
export const nextStock = (now: number) => (dayOf(now) + 1) * DAY + ZONE;

/** Chance, em cada cem, de uma oferta sair em cada raridade, de Initiate a Eternus. */
export const SHOP_ODDS = [41.2, 27, 17, 9, 4.2, 1.6] as const;
/**
 * Preço de joia e cosmético, em almas. Medido em lutas de 200 horas de quem equipa o melhor e só junta: a primeira peça sai em
 * poucas horas, e a de Eternus pede de 165 a 195.
 */
export const PRICE = [12_000, 45_000, 150_000, 500_000, 1_400_000, 3_500_000] as const;
/** A peça lendária não vai mais para o balcão: no lugar dela vem um Estilhaço do Maelstrom, um pouco mais barato. Três viram a lendária que a pessoa escolher, na forja. */
export const SHARD_PRICE = 3_000_000;

export type Offer = { id: string; rank: number; price: number } & (
  | { kind: "jewel"; key: JewelKey } | { kind: "look"; key: LookKey } | { kind: "gear"; def: string } | { kind: "shard" } | { kind: "flair"; key: FlairId });
/** A vaga em que a oferta é usada. Estilhaço e enfeite de perfil não têm. */
export const offerSlot = (o: Offer) => (o.kind === "gear" ? slotOf(o) : o.kind === "jewel" ? jewel(o.key)?.slot : o.kind === "look" ? cosmetic(o.key)?.slot : undefined);

function rollRank(r: Rng) {
  let x = rand(r) * 100;
  const rank = SHOP_ODDS.findIndex((o) => (x -= o) < 0);
  return rank < 0 ? 0 : rank;
}

/** O que está à venda no dia. O preço do equipamento é o da onda 1; `shelf` acerta para a onda da pessoa. `salt` só muda no botão de teste: dá outro estoque para o mesmo dia. */
export function stockOf(day: number, salt = 0): Offer[] {
  const r: Rng = { s: Math.imul(day, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b) }, seen = new Set<string>();
  /** Sorteia a raridade e, dentro dela, uma peça que ainda não saiu hoje. */
  const fresh = <T extends { key: string; rank: number }>(list: readonly T[]): T => {
    for (;;) { const rank = rollRank(r), left = list.filter((c) => c.rank === rank && !seen.has(c.key)); if (left.length) { const got = pick(r, left); seen.add(got.key); return got; } }
  };
  const gem = (slot: JewelSlot) => { const { key, rank } = fresh(JEWELS.filter((j) => j.slot === slot)); return { kind: "jewel" as const, key, rank, price: PRICE[rank] }; };
  const look = () => { const { key, rank } = fresh(COSMETICS); return { kind: "look" as const, key, rank, price: PRICE[rank] }; };
  const gear = () => {
    const rank = Math.max(1, Math.min(4, rollRank(r)));
    return { kind: "gear" as const, def: rand(r) < 0.3 ? `relic:${pick(r, relicsAt(rank))}` : `${pick(r, SET_KEYS)}:${pick(r, SLOTS.slice(0, 4))}`, rank, price: gearPrice(rank, 1) };
  };
  // as de perfil vêm por último, para não mudar o sorteio das outras. Lendário de perfil só sai da forja
  const front = () => { let rank = rollRank(r); if (rank > 4) rank = 4; const got = pick(r, FLAIR_POOL.filter((f) => f.rank === rank && !seen.has(f.id))); seen.add(got.id); return { kind: "flair" as const, key: got.id, rank, price: PRICE[rank] }; };
  return [gem("neck"), gem("ring"), look(), gear(), front(), front()].map((o, i) => ({ id: `${day}.${salt}.${i}`, ...(o.rank === 5 ? { kind: "shard" as const, rank: 5, price: SHARD_PRICE } : o) }));
}

/** O equipamento da loja vem na força da melhor onda da pessoa. */
export const gearOf = (o: Offer & { kind: "gear" }, best: number): Omit<Item, "uid"> => ({ def: o.def, rarity: RARITY_KEYS[RARITY_KEYS.length - 1 - o.rank], wave: Math.max(1, best), lvl: 0 });
export const jewelPrice = (key: string) => { const j = jewel(key); return j ? PRICE[j.rank] : 0; };

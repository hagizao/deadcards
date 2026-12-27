import { COSMETICS, type LookKey } from "./cosmetics";
import { RELICS, SET_KEYS, SLOTS, BOSS_DROP, pick, rand, type Item, type Rng } from "./items";
import { JEWELS, jewel, type JewelKey, type JewelSlot } from "./jewels";
import { RARITY_KEYS } from "../rarityBands";

/**
 * A loja do Mercador: oito ofertas por dia, iguais para todo mundo. O estoque sai só da data, sem sorteio guardado em lugar nenhum,
 * então o servidor refaz a mesma conta e confere a compra (fair.ts).
 */
const DAY = 86_400_000;
/** A loja vira à meia-noite de Brasília. */
const ZONE = 3 * 3_600_000;
export const dayOf = (now: number) => Math.floor((now - ZONE) / DAY);
export const nextStock = (now: number) => (dayOf(now) + 1) * DAY + ZONE;

/** Chance, em cada cem, de uma oferta sair em cada raridade, de Initiate a Eternus. */
export const SHOP_ODDS = [42, 27, 17, 9, 4.2, 0.8] as const;
/**
 * Preço de joia e cosmético, em almas. Medido em lutas de 200 horas de quem equipa o melhor e só junta: a primeira peça sai em
 * poucas horas, e a de Eternus pede de 165 a 195.
 */
export const PRICE = [12_000, 45_000, 150_000, 500_000, 1_400_000, 3_500_000] as const;
/** Equipamento também cai na luta, então custa bem menos. Aqui vai só até Ascendant: cobrar por um Eternus que a pessoa pode achar seria um mau negócio. */
export const GEAR_PRICE = [0, 8_000, 25_000, 80_000, 250_000] as const;

export type Offer = { id: string; rank: number; price: number } & (
  | { kind: "jewel"; key: JewelKey } | { kind: "look"; key: LookKey } | { kind: "gear"; def: string });

function rollRank(r: Rng) {
  let x = rand(r) * 100;
  const rank = SHOP_ODDS.findIndex((o) => (x -= o) < 0);
  return rank < 0 ? 0 : rank;
}
const RELICS_SOLD = RELICS.filter((r) => !Object.values(BOSS_DROP).some((b) => b.relic === r));

/** O que está à venda no dia. `salt` só muda no botão de teste: dá outro estoque para o mesmo dia. */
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
    return { kind: "gear" as const, def: rand(r) < 0.3 ? `relic:${pick(r, RELICS_SOLD)}` : `${pick(r, SET_KEYS)}:${pick(r, SLOTS.slice(0, 4))}`, rank, price: GEAR_PRICE[rank] };
  };
  return [gem("neck"), gem("neck"), gem("ring"), gem("ring"), look(), look(), gear(), gear()].map((o, i) => ({ id: `${day}.${salt}.${i}`, ...o }));
}

/** O equipamento da loja vem na força da melhor onda da pessoa. */
export const gearOf = (o: Offer & { kind: "gear" }, best: number): Omit<Item, "uid"> => ({ def: o.def, rarity: RARITY_KEYS[RARITY_KEYS.length - 1 - o.rank], wave: Math.max(1, best), lvl: 0 });
export const jewelPrice = (key: string) => { const j = jewel(key); return j ? PRICE[j.rank] : 0; };

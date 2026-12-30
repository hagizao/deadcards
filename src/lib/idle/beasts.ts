import { hpAt, type Unit } from "./engine";
import { BOSS_PLAN, FAMILIES, FAMILY_KEYS, RARES, TIERS, isBig, isRare, livesIn, traitsOf, type Family, type FamilyKey, type FoeSkill, type Hunt, type RareKey, type Tier } from "./foes";
import { BOSSES, type BossKey } from "./items";
import { PLACES, curveAt, hitAt, spotOf, type SceneKey } from "./places";
import type { Save } from "./save";

/** O Bestiário: quem existe, quem a pessoa já enfrentou e os números de cada um. */
export type Beast = { id: string; kind: string; tier: Tier; group: "family" | "rare" | "boss" };

export const BEASTS: readonly Beast[] = [
  ...FAMILY_KEYS.flatMap((kind) => FAMILIES[kind].tiers.map((tier): Beast => ({ id: `${kind}:${tier}`, kind, tier, group: "family" }))),
  ...(Object.keys(RARES) as RareKey[]).map((kind): Beast => ({ id: kind, kind, tier: 2, group: "rare" })),
  ...BOSSES.map((kind): Beast => ({ id: kind, kind, tier: 3, group: "boss" })),
];
const IDS = new Set(BEASTS.map((b) => b.id));
const idOf = (kind: string, tier: Tier) => (isBig(kind) || isRare(kind) ? kind : `${kind}:${tier}`);

export const cleanMet = (raw: unknown): string[] | undefined => { const met = Array.isArray(raw) ? [...new Set(raw as unknown[])].filter((id): id is string => typeof id === "string" && IDS.has(id)) : []; return met.length ? met : undefined; };

/** Anota quem está em cena pela primeira vez. Sem novidade, devolve o mesmo progresso. */
export function meet(s: Save, units: readonly Unit[]): Save {
  let met = s.met;
  for (const u of units) if (u.side === "enemy") { const id = idOf(u.kind, u.tier); if (IDS.has(id) && !met?.includes(id)) met = [...(met ?? []), id]; }
  return met === s.met ? s : { ...s, met };
}
/** Quem já foi enfrentado. Os locais vencidos contam inteiros: há progresso de antes do Bestiário. */
export function metOf(s: Save): ReadonlySet<string> {
  const { place } = spotOf(s.far ?? 0), done = new Set<SceneKey>(PLACES.slice(0, place).map((p) => p.scene));
  return new Set([...(s.met ?? []), ...BEASTS.filter((b) => (b.group === "family" ? livesIn(b.kind as FamilyKey).some((k) => done.has(k)) : PLACES.slice(0, place).some((p) => p.boss === b.kind))).map((b) => b.id)]);
}

export type BeastFacts = { hp: number; hit: number; every: number; melee: boolean; hunt?: Hunt; heals: boolean; skills: FoeSkill[]; /** Onde aparece; vazio é em qualquer lugar. */ homes: SceneKey[] };
/** Os números de um inimigo no ponto da jornada pedido. Chefão é medido na última onda do local dele. */
export function beastFacts(b: Beast, score: number): BeastFacts {
  const spot = spotOf(Math.max(1, score)), size = TIERS[b.tier];
  if (isBig(b.kind)) {
    const kind = b.kind as BossKey, plan = BOSS_PLAN[kind], at = PLACES.findIndex((p) => p.boss === kind), place = at < 0 ? spot.place : at, wave = at < 0 ? spot.wave : PLACES[place].waves;
    // no local dele o chefão cresce além da curva (engine.ts): a vida muda de uma aparição para outra, então aqui fica só o golpe
    return { hp: 0, hit: plan.atk * hitAt(place, wave), every: plan.every, melee: !!plan.melee, heals: !!plan.leech, skills: [...new Set([...plan.moves, ...(plan.second ?? []), ...(plan.last ? [plan.last] : [])])], homes: at < 0 ? [] : [PLACES[place].scene] };
  }
  const hp = hpAt(curveAt(spot.place, Math.max(1, spot.wave))), hit = hitAt(spot.place, Math.max(1, spot.wave));
  if (isRare(b.kind)) { const r = RARES[b.kind]; return { hp: r.hp * size.hp * hp, hit: r.atk * size.atk * hit, every: r.every, melee: r.melee, heals: "leech" in r, skills: [], homes: [] }; }
  const kind = b.kind as FamilyKey, f = traitsOf(kind, b.tier), own = b.tier > 1 || small(kind);
  return { hp: f.hp * size.hp * hp, hit: f.atk * size.atk * hit, every: f.every, melee: !!f.melee, hunt: f.hunt, heals: !!f.leech, skills: own && f.skill ? [f.skill] : [], homes: livesIn(kind) };
}
/** O menor da família só tem golpe quando ela dá um só dele. */
const small = (kind: FamilyKey) => !!(FAMILIES[kind] as Family).each?.[1]?.skill;

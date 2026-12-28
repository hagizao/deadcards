import { IRON, LVL_MAX, itemPower, rarityRank, scrapValue, sellValue, upgradeCost, type Item } from "./items";
import { LEGEND_BG } from "./flair";
import { FORGE } from "./forge";
import { jewel } from "./jewels";
import { PRICE, SHARD_PRICE, dayOf, jewelPrice, stockOf } from "./shop";
import { ENDLESS, FINISHED, curveAt, scoreOf, spotOf, topCurve } from "./places";
import { LIFE, MARKS, MARK_STEPS, chestAt, chestItems, chestSouls, cratePaid, contractPay, contractsOf, hourly, markPay, markReached, weekOf } from "./goals";
import { earlyPrice, levelOf, xpAt, RESTART } from "./level";
import { SEEDS_MAX, VAULT_MAX, newSave, packPaid, packRoom, PACK_MAX, parseSave, storedOf, type Save } from "./save";
import { resetPrice } from "./tree";

/** Conferências do servidor: o save chega do navegador da pessoa, então só vale o que cabe no tempo que passou. */
export const IDLE_PATH = "/api/idle";
export const RANK_PATH = `${IDLE_PATH}/ranking`;
/** Quantos aparecem no letreiro; quem está depois deles aparece embaixo, com a posição. */
export const RANK_TOP = 10;
export type RankRow = { name: string; image: string | null; wave: number; me: boolean };
/** `me` é nulo para visitante e para quem ainda não lutou nesta semana. */
export type Ranking = { week: number; top: RankRow[]; me: { place: number; name: string; image: string | null; wave: number } | null };
export const SAVE_MAX = 400_000;
/** Dia em que o jogo nasceu: ninguém pode ter lutado mais que isto antes de criar o save na conta. */
export const BORN = Date.UTC(2026, 11, 1);

export type IdleGet = { user: string | null; save: Save | null; rev: string | null };
/** `base` é a gravação em que esta se apoia, e `rev`, o nome desta. `fresh` troca o save da conta por outro, escolhido pela pessoa. */
export type IdlePut = { save: Save; base: string | null; rev: string; fresh?: boolean };

const items = (s: Save): Item[] => [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))];
/** Só os campos que o jogo conhece: nada além deles entra no banco. */
export function cleanSave(raw: unknown): Save | null {
  const text = JSON.stringify(raw ?? null);
  if (text.length > SAVE_MAX) return null;
  const s = parseSave(text), sent = raw as Partial<Save> | null;
  // o que não é um save volta zerado: melhor recusar que apagar o progresso da conta
  if (!sent || typeof sent !== "object" || s.uid !== sent.uid || s.souls !== sent.souls || s.best !== sent.best || items(s).length !== items(sent as Save).length) return null;
  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (!whole(s.best) || s.best > Math.max(topCurve(s.far ?? 0), s.endless ? curveAt(ENDLESS, s.endless) : 0) || !whole(s.uid) || !(s.souls >= 0) || s.team.length > 3 || !s.team.every((id) => typeof id === "string" && id.length <= 80)) return null;
  const all = items(s);
  if (all.length > VAULT_MAX + packRoom(PACK_MAX) + 60 || new Set(all.map((i) => i.uid)).size !== all.length || !all.every((i) => whole(i.uid) && whole(i.lvl) && whole(i.wave) && i.uid < s.uid && i.wave <= Math.max(1, s.best) + 1)) return null;
  if (Object.keys(s.cards ?? {}).some((id) => id.length > 80)) return null;
  const slim = ({ uid, def, rarity, wave, lvl, lock }: Item): Item => ({ uid, def, rarity, wave, lvl, ...(lock && { lock: true }) });
  return {
    team: s.team, souls: s.souls, best: s.best, ...(s.far && { far: s.far }), ...(s.at !== undefined && { at: s.at }), ...(s.stay && { stay: true }), ...(s.endless && { endless: s.endless }), ...(s.hunt && { hunt: s.hunt }), ...(s.seeds && { seeds: s.seeds }), ...(s.early && { early: s.early }), ...(s.crate && { crate: s.crate }), uid: s.uid, bag: s.bag.map(slim), ...(s.vault && { vault: s.vault.map(slim) }), ...(s.iron && { iron: s.iron }), ...(s.shards && { shards: s.shards }), ...(s.deck && { deck: s.deck }), ...(s.cards && { cards: s.cards }),
    gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, slim(i)]))),
    ...(s.formation && { formation: { key: s.formation.key, ...(s.formation.order && { order: s.formation.order }) } }), ...(s.looks && { looks: [...new Set(s.looks)], worn: s.worn }),
    ...(s.flair && { flair: s.flair }), ...(s.front && { front: s.front }), ...(s.jewels && { jewels: s.jewels, adorn: s.adorn }), ...(s.shop && { shop: s.shop }), ...(s.plan && { plan: s.plan }), ...(s.outfit && { outfit: s.outfit }), ...(s.rule && { rule: s.rule }), ...(s.resets && { resets: s.resets }), pack: s.pack,
    ...(s.chest && { chest: s.chest }), ...(s.daily && { daily: s.daily }), ...(s.life && { life: s.life }), ...(s.marks && { marks: s.marks }), ...(s.week && { week: s.week }),
  };
}

/** Pontos que cabem no ranking de quem já abriu este local, ou o infinito, sem contar o tempo desde a última gravação. */
export const headStart = (s: Save) => ((s.far ?? 0) >= FINISHED ? FINISHED : scoreOf(spotOf(s.far ?? 0).place, 0));
/** Tetos por minuto de relógio, com boa folga sobre o time mais forte medido nas simulações. */
export const MAX = { xp: 3, souls: 4000, items: 6, looks: 1, waves: 30, iron: 40 };
/** As almas por minuto crescem com o recorde: um time forte rende até umas cinco vezes a média da onda dele, e aqui cabe o triplo disso. */
const soulsMax = (best: number) => Math.max(MAX.souls, (hourly(best) / 60) * 15);
const LIFE_MAX = { kills: 200, bosses: 8, items: 8, chests: 1, contracts: 1, hunts: 0.05 };
/** Tudo o que a pessoa juntou, em almas: as que tem, o que pôs nos itens, o que eles valem vendidos e o que pagou nas joias, nos resets, na mochila, no baú e em recomeços adiantados. */
const wealth = (s: Save) => s.souls + packPaid(s) + items(s).reduce((n, i) => {
  let put = sellValue({ ...i, lvl: 0 });
  for (let l = 0; l < Math.min(i.lvl, LVL_MAX); l++) put += upgradeCost({ ...i, lvl: l });
  return n + put;
}, 0) + (s.jewels ?? []).reduce((n, k) => n + jewelPrice(k), 0) + Array.from({ length: s.resets ?? 0 }, (_, i) => resetPrice(i)).reduce((n, p) => n + p, 0)
  + cratePaid(s.crate ?? 0) + Array.from({ length: s.early ?? 0 }, (_, i) => earlyPrice(i)).reduce((n, p) => n + p, 0);

/** Prêmios recebidos entre os dois saves: chegam de uma vez, então o teto por minuto não vale para eles. */
function prizes(old: Save, next: Save, now: number): { souls: number; items: number } {
  let souls = 0, items = 0;
  if (old.chest && next.chest && next.chest.n > old.chest.n) {
    // só o que cabe no tempo desde a última conta do baú
    items = chestItems(Math.max(0, chestAt(old.chest, now, false) - next.chest.min));
    // o item também vale o que renderia desmanchado, e a peça rara vale mais
    souls += chestSouls(items, next.best) + items * hourly(next.best) * 0.15;
  }
  const d = next.daily, was = old.daily;
  if (d && d.day <= dayOf(now) + 1 && d.day >= (was?.day ?? 0)) {
    const same = was?.day === d.day, fresh = d.paid.filter((i) => !same || !was.paid.includes(i));
    souls += fresh.reduce((n, i) => n + contractPay(contractsOf(d.day)[i], next.best), 0);
    if (was && !same) souls += contractsOf(was.day).reduce((n, c, i) => n + (was.paid.includes(i) ? 0 : contractPay(c, next.best)), 0);
  }
  for (const k of MARKS) for (let i = old.marks?.[k] ?? 0; i < (next.marks?.[k] ?? 0); i++) souls += markPay(k, i);
  return { souls, items };
}

/** O que não fecha entre o save guardado e o novo, ou `null`. Recusado não se perde: o tempo passa e o mesmo save cabe. */
export function unfair(before: Save, next: Save, minutes: number, now = Date.now(), /** Servidor local: os botões de teste da loja trocam o estoque, dão almas e liberam os itens, então isso passa. */ testing = false): string | null {
  // recomeçar do zero volta a contagem de itens: compara com o começo
  const old = next.uid < before.uid ? newSave() : before, had = new Map(items(old).map((i) => [i.uid, i]));
  let xp = 0;
  for (const [id, c] of Object.entries(next.cards ?? {})) { const more = c.xp - (old.cards?.[id]?.xp ?? 0); if (!testing && more > minutes * MAX.xp) return "xp"; xp += Math.max(0, more); }
  if (!testing && xp > minutes * MAX.xp * 3) return "xp";
  // recomeço: só de carta que chegou ao nível, e cada um rende as sementes dele
  let seeds = 0, paid = 0;
  const again = new Set<string>();
  for (const [id, c] of Object.entries({ ...old.cards, ...next.cards })) {
    const was = old.cards?.[id], times = (next.cards?.[id]?.again ?? 0) - (was?.again ?? 0), could = (was?.xp ?? 0) + minutes * MAX.xp;
    if (times < 0) return "again";
    if (!times) continue;
    // os que não cabem no nível do fim da estrada têm que ter sido pagos, e mesmo assim pedem o nível 50
    const free = Math.min(times, Math.floor(could / xpAt(RESTART.from)));
    if (!testing && times > Math.floor(could / xpAt(RESTART.early))) return "again";
    paid += times - free;
    again.add(id);
    seeds += free * RESTART.top + (times - free) * RESTART.seeds;
    if (!testing && c.xp > minutes * MAX.xp) return "xp";
  }
  if (!testing && (next.seeds ?? 0) > Math.min(SEEDS_MAX, (old.seeds ?? 0) + seeds) || (next.seeds ?? 0) < (old.seeds ?? 0)) return "seeds";
  if (!testing && paid > (next.early ?? 0) - (old.early ?? 0) || (next.early ?? 0) < (old.early ?? 0)) return "early";
  if ((next.crate ?? 0) < (old.crate ?? 0)) return "crate";
  const prize = prizes(old, next, now);
  if (!testing && next.uid - old.uid > minutes * MAX.items + prize.items) return "items";
  if (LIFE.some((k) => (next.life?.[k] ?? 0) - (old.life?.[k] ?? 0) > minutes * LIFE_MAX[k] + 10)) return "life";
  if (MARKS.some((k) => (next.marks?.[k] ?? 0) > Math.min(MARK_STEPS[k].length, markReached(next, k)))) return "marks";
  if (!testing && Math.max(next.best - old.best, (next.far ?? 0) - (old.far ?? 0), (next.endless ?? 0) - (old.endless ?? 0)) > minutes * MAX.waves) return "best";
  // a caçada da semana pede as cem ondas dela
  const won = !!next.hunt?.won && !(old.hunt?.won && old.hunt.id === next.hunt.id);
  if (won && !testing && (next.hunt!.id > weekOf(now) || next.hunt!.id < weekOf(now - minutes * 60_000) || (minutes * MAX.waves < 100 && !(old.hunt?.id === next.hunt!.id && old.hunt.best >= 50)))) return "hunt";
  // habilidade só sai da árvore com um reset pago, menos a de carta que ainda estava nos níveis de graça
  const undone = Object.entries(old.cards ?? {}).filter(([id, c]) => !again.has(id) && levelOf(c.xp) > 10 && c.tree.some((n) => !next.cards?.[id]?.tree.includes(n))).length;
  if (!testing && undone > (next.resets ?? 0) - (old.resets ?? 0) || (next.resets ?? 0) < (old.resets ?? 0)) return "resets";
  const looks = (next.looks ?? []).filter((k) => !old.looks?.includes(k)).length;
  if (!testing && looks > minutes * MAX.looks) return "looks";
  const flairs = (next.flair ?? []).filter((k) => !old.flair?.includes(k));
  if (!testing && flairs.length > minutes * MAX.looks) return "flair";
  // moldura guardada é só a da caçada, e uma por vitória
  if (!testing && flairs.some((k) => k.startsWith("mount:")) && !won) return "flair";
  // joia comum só vem da loja: tem que ter estado à venda em algum dia desde a última gravação (um dia de folga para relógio torto). A lendária só vem da forja
  const bought = (next.jewels ?? []).filter((k) => !before.jewels?.includes(k)), made = bought.filter((k) => jewel(k)?.rank === 5).length + (flairs.includes(LEGEND_BG) ? 1 : 0);
  let shardsPaid = 0, extra = 0;
  if (!testing) {
    const sold = new Set<string>();
    for (let day = dayOf(now - minutes * 60_000) - 1; day <= dayOf(now) + 1; day++) for (const o of stockOf(day)) {
      if (o.kind === "jewel") sold.add(o.key);
      if (o.kind === "shard" && next.shop?.bought.includes(o.id) && !old.shop?.bought.includes(o.id)) shardsPaid++;
    }
    if (bought.some((k) => jewel(k)?.rank !== 5 && !sold.has(k))) return "shop";
    const left = new Set(items(next).map((i) => i.uid)), gone = items(old).filter((i) => !left.has(i.uid)), lost = (old.jewels ?? []).filter((k) => !next.jewels?.includes(k)).map((k) => jewel(k)!.rank);
    // cada estilhaço vem de um lendário desmanchado, da loja ou da sorte, que é rara; e cada peça forjada gastou três
    const shards = (old.shards ?? 0) + gone.filter((i) => i.rarity === "eternus").length + lost.filter((r) => r === 5).length + shardsPaid + (won ? 1 : 0) + 1 + Math.floor(minutes * 0.002), spent = shards - (next.shards ?? 0);
    if (spent < made * FORGE.shards) return "shards";
    if ((next.iron ?? 0) - (old.iron ?? 0) > minutes * MAX.iron + 100 + prize.items * 20 + gone.reduce((n, i) => n + IRON[rarityRank(i.rarity)], 0) + lost.reduce((n, r) => n + IRON[r], 0)) return "iron";
    // o que saiu da forja vale muitas almas de uma vez, e pode já ter sido vendido
    extra = Math.floor(spent / FORGE.shards) * PRICE[5] - shardsPaid * SHARD_PRICE + items(next).filter((i) => !had.has(i.uid) && i.rarity === "eternus").reduce((n, i) => n + scrapValue(i) * 2, 0);
  }
  for (const i of items(next)) {
    const was = had.get(i.uid);
    if (was ? was.def !== i.def || was.rarity !== i.rarity || was.wave !== i.wave || i.lvl < was.lvl : i.uid < old.uid) return "item";
    if (!Number.isFinite(itemPower(i)) || i.lvl > LVL_MAX) return "item";
  }
  return !testing && wealth(next) - wealth(old) > minutes * soulsMax(next.best) + prize.souls + extra ? "souls" : null;
}

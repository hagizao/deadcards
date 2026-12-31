import { cosmetic } from "./cosmetics";
import { heroPower } from "./engine";
import { IRON, LVL_MAX, SLOTS, itemPower, rarityRank, scrapValue, sellValue, slotOf, upgradeCost, type Gear, type Item } from "./items";
import { LEGEND_BG } from "./flair";
import { FORGE } from "./forge";
import { jewel } from "./jewels";
import { jewelSale } from "./save";
import { PRICE, SHARD_PRICE, dayOf, jewelPrice, stockOf } from "./shop";
import { ENDLESS, FINISHED, PARK, PLACES, curveAt, endlessAt, endlessScore, scoreAt, scoreOf, spotOf, topCurve, xpAtPlace } from "./places";
import { CHEST_EACH, CHEST_FULL, LIFE, MARKS, MARK_STEPS, chestItems, chestSouls, cratePaid, contractPay, contractsOf, hourly, markPay, markReached, weekOf } from "./goals";
import { earlyPrice, levelOf, xpAt, RESTART } from "./level";
import { SEEDS_MAX, TEAM_SIZE, VAULT_MAX, buildOf, newSave, packPaid, packRoom, PACK_MAX, parseSave, storedOf, type Save } from "./save";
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
  if (all.length > VAULT_MAX + packRoom(PACK_MAX) + 60 || new Set(all.map((i) => i.uid)).size !== all.length || !all.every((i) => whole(i.uid) && whole(i.lvl) && whole(i.wave) && i.uid < s.uid && i.wave <= Math.max(1, s.best, s.claim ?? 0) + 1)) return null;
  if (Object.keys(s.cards ?? {}).some((id) => id.length > 80)) return null;
  const slim = ({ uid, def, rarity, wave, lvl, lock }: Item): Item => ({ uid, def, rarity, wave, lvl, ...(lock && { lock: true }) });
  return {
    team: s.team, ...(s.loan && { loan: s.loan }), souls: s.souls, best: s.best, ...(s.claim && s.claim > s.best && { claim: s.claim }), ...(s.far && { far: s.far }), ...(s.at !== undefined && { at: s.at }), ...(s.stay && { stay: true }), ...(s.endless && { endless: s.endless, steep: true as const }), ...(s.hunt && { hunt: s.hunt }), ...(s.seeds && { seeds: s.seeds }), ...(s.early && { early: s.early }), ...(s.crate && { crate: s.crate }), uid: s.uid, bag: s.bag.map(slim), ...(s.vault && { vault: s.vault.map(slim) }), ...(s.iron && { iron: s.iron }), ...(s.shards && { shards: s.shards }), ...(s.deck && { deck: s.deck }), ...(s.cards && { cards: s.cards }),
    gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, slim(i)]))),
    ...(s.formation && { formation: { key: s.formation.key, ...(s.formation.order && { order: s.formation.order }) } }), ...(s.looks && { looks: [...new Set(s.looks)], worn: s.worn }),
    ...(s.flair && { flair: s.flair }), ...(s.front && { front: s.front }), ...(s.jewels && { jewels: s.jewels, adorn: s.adorn, ...(s.gems?.length && { gems: s.gems }) }), ...(s.played && { played: s.played }), ...(s.shop && { shop: s.shop }), ...(s.plan && { plan: s.plan }), ...(s.outfit && { outfit: s.outfit }), ...(s.rule && { rule: s.rule }), ...(s.resets && { resets: s.resets }), pack: s.pack,
    ...(s.chest && { chest: s.chest }), ...(s.daily && { daily: s.daily }), ...(s.life && { life: s.life }), ...(s.marks && { marks: s.marks }), ...(s.week && { week: s.week }), ...(s.met && { met: s.met }), ...(s.guides && { guides: s.guides }), ...(s.follow && { follow: s.follow }),
  };
}

/** Pontos que cabem no ranking de quem já abriu este local, ou o infinito, sem contar o tempo desde a última gravação. */
export const headStart = (s: Save) => ((s.far ?? 0) >= FINISHED ? FINISHED : scoreOf(spotOf(s.far ?? 0).place, 0));
/**
 * O saldo de cada ganho: quanto entra por minuto de relógio e até quanto sobra guardado de uma gravação para a outra. O ritmo tem folga
 * sobre o time mais forte medido nas simulações (8,6 ondas, de 1,3 de experiência no primeiro local a 2,4 no infinito, 4,5 itens e, com três de dano entre os ratos da Estação, 110 abates por minuto).
 */
export const PURSE = {
  /** Vezes o que rende o local mais longe da pessoa (`xpRate`). */ xp: [1.7, 20], waves: [10, 40], rank: [10, 40], /** Em minutos de luta de quem tem o recorde da pessoa. */ souls: [1, 8],
  items: [5.5, 40], /** Itens Ascendant. */ fine: [0.8, 14], /** Itens e cosméticos lendários achados na luta ou no baú. */ legend: [0.0015, 2.3], /** Estilhaços da sorte no desmanche. */ shards: [0.0006, 2],
  iron: [40, 500], looks: [0.25, 14], /** Joias achadas na luta. */ gems: [0.12, 8], flair: [0.1, 8], /** Minutos do Baú de Aventura. */ chest: [1, CHEST_FULL],
  kills: [160, 1500], bosses: [1.3, 25], drops: [5.5, 60], chests: [0.03, 6], /** Cabe quem cumpre os três de um dia e, virada a meia-noite, os três do outro. */ contracts: [0.0025, 7], hunts: [0.05, 3],
} as const satisfies Record<string, readonly [perMinute: number, kept: number]>;
type Coin = keyof typeof PURSE;
export type Purse = Record<Coin, number>;
const COINS = Object.keys(PURSE) as Coin[];
/** O saldo guardado, ou cheio para quem ainda não tem um. */
export function readPurse(raw: string | null | undefined): Purse {
  let kept: Partial<Purse> | null = null;
  try { kept = JSON.parse(raw ?? "null") as Partial<Purse> | null; } catch { /* estragado vale cheio */ }
  return Object.fromEntries(COINS.map((k) => { const n = kept?.[k]; return [k, typeof n === "number" && n >= 0 ? Math.min(PURSE[k][1], n) : PURSE[k][1]]; })) as Purse;
}
/**
 * Minutos que contam de uma vez, umas 60 horas de luta: no progresso que entra na conta pela primeira vez, no que a pessoa escolhe no lugar
 * do da conta e entre duas gravações. Sumir um mês não dá um mês de ganhos.
 */
export const SPAN = 36 * 60;
/** Almas por minuto. Crescem com o recorde: um time forte rende até umas quinze vezes a média da onda dele. */
export const soulsMax = (best: number) => Math.max(1500, (hourly(best) / 60) * 10);

/** Os três builds mais fortes que a pessoa podia montar com o que tem nos dois saves: quem trocou, vendeu ou recomeçou depois do recorde não é acusado. */
function strongest(a: Save, b: Save): number {
  const stats = { MIR: 80, MAC: 80, SUP: 80, MOV: 80, POL: 80, CON: 80 }, who = (id: string) => ({ id, name: "", position: "Flex", stats });
  const power = (s: Save) => Array.from({ length: TEAM_SIZE }, (_, i) => heroPower(buildOf(s, who(s.team[i] ?? "-"), i))).reduce((n, p) => n + p, 0);
  const all = [...new Map([...items(a), ...items(b)].map((i) => [i.uid, i])).values()].sort((x, y) => itemPower(y) - itemPower(x));
  const gear = Array.from({ length: TEAM_SIZE }, (_, i): Gear => Object.fromEntries(SLOTS.map((k) => [k, all.filter((x) => slotOf(x) === k)[i]] as const).filter(([, x]) => x)));
  const cards = Object.fromEntries([...Object.entries(a.cards ?? {}), ...Object.entries(b.cards ?? {})].sort(([, x], [, y]) => x.xp - y.xp)), team = Object.keys(cards).sort((x, y) => cards[y].xp - cards[x].xp).slice(0, TEAM_SIZE);
  return Math.max(power(a), power(b), power({ ...b, cards, team, gear, seeds: Math.max(a.seeds ?? 0, b.seeds ?? 0) }));
}
/**
 * O time enviado aguentaria esta onda da curva? Nas simulações, com cartas de 70 a 95 e três times, o logaritmo do poder acompanha a onda quase
 * em linha reta: o menor de jogo limpo foi e^(1,87 + 0,013 × onda) na jornada. No infinito
 * mais íngreme da 1.29 ele desceu a e^(0,40 + 0,013 × onda) em poucas runs, e o recorde de uma pessoa é a melhor de centenas. Aqui se pede menos.
 * As horas param de subir no fim da jornada: dali em diante quem barra é o poder.
 */
export const needed = (curve: number) => ({ power: (curve > PLACES[PARK].to ? 0 : 1.3) + 0.013 * curve, hours: Math.exp(0.0058 * Math.min(curve, PLACES[PARK].to) - 0.7) / 5 - 0.15 });
const holds = (a: Save, b: Save, curve: number) => { const { power, hours } = needed(curve); return Math.log(strongest(a, b)) >= power && fought(a, b) >= hours; };
/**
 * Horas de luta que as cartas mostram: a experiência é contada em minutos. Quem foi mais rápido nas simulações levou 2 horas até a onda 200 da curva,
 * 10 até a 480, 100 até a 870 e 205 até a 1020; aqui basta um quinto, com dez minutos de folga no começo.
 */
function fought(a: Save, b: Save): number {
  const lived = [...new Set([...Object.keys(a.cards ?? {}), ...Object.keys(b.cards ?? {})])].map((id) => Math.max(...[a, b].map((s) => (s.cards?.[id]?.xp ?? 0) + (s.cards?.[id]?.again ?? 0) * xpAt(RESTART.early))));
  return Math.max(0, ...lived, lived.reduce((n, x) => n + x, 0) / TEAM_SIZE) / 60;
}
/** Tudo o que a pessoa juntou, em almas: as que tem, o que pôs nos itens, o que eles valem vendidos e o que pagou nas joias, nos resets, na mochila, no baú e em recomeços adiantados. */
const wealth = (s: Save) => s.souls + packPaid(s) + items(s).reduce((n, i) => {
  let put = sellValue({ ...i, lvl: 0 });
  for (let l = 0; l < Math.min(i.lvl, LVL_MAX); l++) put += upgradeCost({ ...i, lvl: l });
  return n + put;
}, 0) + (s.jewels ?? []).reduce((n, k) => n + (s.gems?.includes(k) ? jewelSale(k, s) : jewelPrice(k)), 0) + Array.from({ length: s.resets ?? 0 }, (_, i) => resetPrice(i)).reduce((n, p) => n + p, 0)
  + cratePaid(s.crate ?? 0) + Array.from({ length: s.early ?? 0 }, (_, i) => earlyPrice(i)).reduce((n, p) => n + p, 0);

/** Prêmios recebidos entre os dois saves: chegam de uma vez, então o teto por minuto não vale para eles. */
function prizes(old: Save, next: Save, now: number, /** Minutos que o baú pode ter, pelo relógio do servidor. */ held: number): { souls: number; items: number; contracts: number } {
  let souls = 0, items = 0, contracts = 0;
  if (next.chest && next.chest.n > (old.chest?.n ?? 0)) {
    items = chestItems(Math.max(0, held - next.chest.min));
    // o item também vale o que renderia desmanchado, e a peça rara vale mais
    souls += chestSouls(items, next.best) + items * hourly(next.best) * 0.075;
  }
  const d = next.daily, was = old.daily;
  if (d && d.day <= dayOf(now) + 1 && d.day >= (was?.day ?? 0)) {
    const same = was?.day === d.day, fresh = d.paid.filter((i) => !same || !was.paid.includes(i));
    contracts += fresh.length;
    souls += fresh.reduce((n, i) => n + contractPay(contractsOf(d.day)[i], next.best), 0);
    if (was && !same) for (const [i, c] of contractsOf(was.day).entries()) if (!was.paid.includes(i) && was.count[i] >= c.goal) { souls += contractPay(c, next.best); contracts++; }
  }
  for (const k of MARKS) for (let i = old.marks?.[k] ?? 0; i < (next.marks?.[k] ?? 0); i++) souls += markPay(k, i);
  return { souls, items, contracts };
}

/** Quanto rende de experiência o melhor lugar em que a pessoa já luta, ou diz lutar (`claim`). */
const xpRate = (s: Save) => ((s.far ?? 0) >= FINISHED || (s.claim ?? 0) > PLACES[PARK].to ? xpAtPlace(ENDLESS, Math.max(1, s.endless ?? 0, endlessAt(s.claim ?? 0)), 0) : xpAtPlace(Math.max(spotOf(s.far ?? 0).place, s.claim ? spotOf(scoreAt(s.claim)).place : 0), 1, 0)).worth;
/** A vitória nova no desafio da semana vale? Pede tempo para as cem ondas e a força do fim da jornada: pedir a da última onda recusaria quem rende mais do que o poder mostra. */
const beatHunt = (before: Save, old: Save, next: Save, minutes: number, now: number) => next.hunt!.id <= weekOf(now) && next.hunt!.id >= weekOf(now - minutes * 60_000)
  && (minutes * PURSE.waves[0] >= 100 || (old.hunt?.id === next.hunt!.id && old.hunt.best >= 50)) && holds(before, next, PLACES[PARK].to);
/** O degrau de conquista que só o recorde maior alcançava espera por ele. */
const steady = (old: Save, s: Save): Save => (s.marks ? { ...s, marks: Object.fromEntries(Object.entries(s.marks).map(([k, n]) => { const mark = k as (typeof MARKS)[number]; return [k, Math.min(n, Math.max(old.marks?.[mark] ?? 0, markReached(old, mark), markReached(s, mark)))]; })) } : s);
/**
 * Recorde que o time não explica não trava a conta: o progresso entra, e a jornada, o infinito e a semana ficam no máximo que o time aguentaria.
 * O que a pessoa disse ter alcançado fica em `claim`, só para os itens e a experiência de lá continuarem valendo. A vitória no desafio que não vale também sai.
 */
export function fitted(before: Save, sent: Save, minutes = 0, now = Date.now()): Save {
  const old = sent.uid < before.uid ? newSave() : before;
  let next = sent;
  if (sent.hunt?.won && !(old.hunt?.won && old.hunt.id === sent.hunt.id) && !beatHunt(before, old, sent, minutes, now)) {
    // sem a vitória, o estilhaço e a contagem dela também não entram
    const had = old.shards ?? 0, wins = old.life?.hunts ?? 0;
    next = { ...next, hunt: { id: sent.hunt.id, best: sent.hunt.best }, ...((sent.shards ?? 0) > had && { shards: sent.shards! - 1 || undefined }), ...((sent.life?.hunts ?? 0) > wins && { life: { ...sent.life, hunts: sent.life!.hunts! - 1 || undefined } }) };
  }
  // moldura guardada só vem de vitória que valeu
  if (!next.hunt?.won) { const flair = next.flair?.filter((k) => !k.startsWith("mount:") || old.flair?.includes(k)); if (flair && flair.length < next.flair!.length) next = { ...next, flair }; }
  const far = next.far ?? 0, deep = next.endless ?? 0, farther = far > (old.far ?? 0), deeper = deep > (old.endless ?? 0);
  const most = Math.max(next.best, farther ? topCurve(far) : 0, deeper ? curveAt(ENDLESS, deep) : 0);
  if (!(farther || deeper || next.best > old.best) || holds(before, next, most)) return next;
  // o cosmético rende pelo recorde, então o recorde menor também baixa um pouco o poder: ajusta até o resultado passar na própria conta
  for (let n = 0, top = most, save = next; n < 12; n++) {
    const power = Math.log(strongest(before, save)), hours = fought(before, save), fits = (curve: number) => { const need = needed(curve); return power >= need.power && hours >= need.hours; };
    // começa do que o poder alcança: o número vem do navegador, e descer de um em um desde ele travaria o servidor
    top = Math.min(top - 1, Math.ceil(power / 0.013));
    while (top > 0 && !fits(top)) top--;
    let score = old.far ?? 0;
    if (old.best <= top) { let high = far; while (score < high) { const mid = Math.ceil((score + high) / 2); if (topCurve(mid) <= top) score = mid; else high = mid - 1; } }
    const endless = score < FINISHED ? 0 : old.best <= top ? Math.max(old.endless ?? 0, Math.min(deep, endlessAt(top))) : old.endless ?? 0;
    const best = Math.min(next.best, Math.max(old.best, topCurve(score), endless ? curveAt(ENDLESS, endless) : 0)), limit = endless ? endlessScore(endless) : score;
    save = { ...next, best, claim: Math.max(next.best, next.claim ?? 0), far: score || undefined, at: next.at !== undefined && next.at <= spotOf(score).place ? next.at : undefined, endless: endless || undefined, steep: endless ? true : undefined, ...(next.week && { week: limit ? { ...next.week, best: Math.min(next.week.best, limit) } : undefined }) };
    save = steady(old, save);
    if ((best <= old.best && score <= (old.far ?? 0) && endless <= (old.endless ?? 0)) || holds(before, save, Math.max(best, topCurve(score), endless ? curveAt(ENDLESS, endless) : 0))) return save;
  }
  return next;
}
/** O que não fecha entre o save guardado e o novo, ou `null`. Recusado não se perde: o tempo passa e o mesmo save cabe. */
export const unfair = (...args: Parameters<typeof judge>): string | null => { const got = judge(...args); return typeof got === "string" ? got : null; };
/** Confere o save novo e devolve o saldo que sobra, ou o nome do que não fecha. */
export function judge(before: Save, next: Save, minutes: number, now = Date.now(), /** Servidor local: os botões de teste da loja trocam o estoque, dão almas e liberam os itens, então isso passa. */ testing = false, purse = readPurse(null)): string | Purse {
  const time = Math.max(0, Math.min(minutes, SPAN)), have = Object.fromEntries(COINS.map((k) => [k, purse[k] + time * PURSE[k][0] * (k === "xp" ? xpRate(next) : 1)])) as Purse, left = { ...have };
  /** Gasta do saldo. Diz se passou do que tinha. */
  const over = (k: Coin, n: number) => { left[k] -= Math.max(0, n); return !testing && left[k] < -1e-6; };
  // recomeçar do zero volta a contagem de itens: compara com o começo
  const old = next.uid < before.uid ? newSave() : before, had = new Map(items(old).map((i) => [i.uid, i]));
  let xp = 0, top = 0;
  for (const [id, c] of Object.entries(next.cards ?? {})) { const more = c.xp - (old.cards?.[id]?.xp ?? 0); xp += Math.max(0, more); top = Math.max(top, more); }
  // as três cartas do time ganham igual
  if (over("xp", Math.max(top, xp / TEAM_SIZE))) return "xp";
  // recomeço: só de carta que chegou ao nível, e cada um rende as sementes dele
  let seeds = 0, paid = 0;
  const again = new Set<string>();
  for (const [id, c] of Object.entries({ ...old.cards, ...next.cards })) {
    const was = old.cards?.[id], times = (next.cards?.[id]?.again ?? 0) - (was?.again ?? 0), could = (was?.xp ?? 0) + have.xp;
    if (times < 0) return "again";
    if (!times) continue;
    // os que não cabem no nível do fim da estrada têm que ter sido pagos, e mesmo assim pedem o nível 50
    const free = Math.min(times, Math.floor(could / xpAt(RESTART.from)));
    if (!testing && times > Math.floor(could / xpAt(RESTART.early))) return "again";
    paid += times - free;
    again.add(id);
    seeds += free * RESTART.top + (times - free) * RESTART.seeds;
    if (!testing && c.xp > have.xp) return "xp";
  }
  if (!testing && (next.seeds ?? 0) > Math.min(SEEDS_MAX, (old.seeds ?? 0) + seeds) || (next.seeds ?? 0) < (old.seeds ?? 0)) return "seeds";
  if (!testing && paid > (next.early ?? 0) - (old.early ?? 0) || (next.early ?? 0) < (old.early ?? 0)) return "early";
  if ((next.crate ?? 0) < (old.crate ?? 0)) return "crate";
  // o baú: o servidor conta os minutos dele, e nem o relógio nem o baú que o navegador manda valem mais que isso
  const held = Math.min(CHEST_FULL, have.chest);
  if (!testing && (next.chest?.min ?? 0) > held + 5) return "chest";
  const prize = prizes(old, next, now, held);
  left.chest = held - prize.items * CHEST_EACH;
  if (over("items", next.uid - old.uid - prize.items)) return "items";
  const lived = (k: (typeof LIFE)[number]) => (next.life?.[k] ?? 0) - (old.life?.[k] ?? 0);
  if (LIFE.some((k) => over(k === "items" ? "drops" : k, k === "contracts" ? Math.max(prize.contracts, lived(k)) : lived(k)))) return "life";
  if (MARKS.some((k) => (next.marks?.[k] ?? 0) < (old.marks?.[k] ?? 0))) return "marks";
  // recomeçar a carta ou desmanchar a joia não desfaz a conquista já recebida: só o degrau novo é conferido
  if (MARKS.some((k) => (next.marks?.[k] ?? 0) > Math.max(old.marks?.[k] ?? 0, Math.min(MARK_STEPS[k].length, Math.max(markReached(old, k), markReached(next, k)))))) return "marks";
  const farther = (next.far ?? 0) > (old.far ?? 0), deeper = (next.endless ?? 0) > (old.endless ?? 0);
  if (over("waves", Math.max(Math.max(next.best, next.claim ?? 0) - Math.max(old.best, old.claim ?? 0), (next.far ?? 0) - (old.far ?? 0), (next.endless ?? 0) - (old.endless ?? 0)))) return "best";
  if (!testing && (farther || deeper || next.best > old.best) && !holds(before, next, Math.max(next.best, farther ? topCurve(next.far!) : 0, deeper ? curveAt(ENDLESS, next.endless!) : 0))) return "power";
  // a caçada da semana pede as cem ondas dela
  const won = !!next.hunt?.won && !(old.hunt?.won && old.hunt.id === next.hunt.id);
  if (won && !testing && !beatHunt(before, old, next, minutes, now)) return "hunt";
  // vitória da semana não some: senão ela seria paga de novo
  if (!testing && old.hunt?.won && old.hunt.id === weekOf(now) && !(next.hunt?.id === old.hunt.id && next.hunt.won)) return "hunt";
  // habilidade só sai da árvore com um reset pago, menos a de carta que ainda estava nos níveis de graça
  const undone = Object.entries(old.cards ?? {}).filter(([id, c]) => !again.has(id) && levelOf(c.xp) > 10 && c.tree.some((n) => !next.cards?.[id]?.tree.includes(n))).length;
  if (!testing && undone > (next.resets ?? 0) - (old.resets ?? 0) || (next.resets ?? 0) < (old.resets ?? 0)) return "resets";
  const looks = (next.looks ?? []).filter((k) => !old.looks?.includes(k));
  if (over("looks", looks.length)) return "looks";
  const flairs = (next.flair ?? []).filter((k) => !old.flair?.includes(k));
  if (over("flair", flairs.length)) return "flair";
  // moldura guardada é só a da caçada, e uma por vitória
  if (!testing && flairs.some((k) => k.startsWith("mount:")) && !won) return "flair";
  const dug = (next.jewels ?? []).filter((k) => next.gems?.includes(k) && !old.jewels?.includes(k));
  if (over("gems", dug.length)) return "gems";
  // a que não foi achada na luta vem da loja: tem que ter estado à venda em algum dia desde a última gravação (um dia de folga para relógio torto). A lendária só vem da forja
  const bought = (next.jewels ?? []).filter((k) => !before.jewels?.includes(k) && (!next.gems?.includes(k) || jewel(k)?.rank === 5)), forgedOnly = bought.filter((k) => jewel(k)?.rank === 5).length + (flairs.includes(LEGEND_BG) ? 1 : 0);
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
    const known = (old.shards ?? 0) + gone.filter((i) => i.rarity === "eternus").length + lost.filter((r) => r === 5).length + shardsPaid + (won ? 1 : 0), luck = Math.max(0, (next.shards ?? 0) + forgedOnly * FORGE.shards - known), spent = known + luck - (next.shards ?? 0);
    if (over("shards", luck)) return "shards";
    // peça lendária nova que não coube nos estilhaços gastos tem que ter vindo da sorte, que é uma a cada cem horas
    const fresh = items(next).filter((i) => !had.has(i.uid)), legends = fresh.filter((i) => i.rarity === "eternus").length + looks.filter((k) => cosmetic(k)!.rank === 5).length, forged = Math.min(legends, Math.floor(spent / FORGE.shards) - forgedOnly), made = forgedOnly + forged;
    if (over("legend", legends - forged)) return "legend";
    if (over("fine", fresh.filter((i) => rarityRank(i.rarity) === 4).length - prize.items)) return "rarity";
    if (over("iron", (next.iron ?? 0) - (old.iron ?? 0) + made * FORGE.iron - prize.items * 20 - gone.reduce((n, i) => n + IRON[rarityRank(i.rarity)], 0) - lost.reduce((n, r) => n + IRON[r], 0))) return "iron";
    // o que saiu da forja vale muitas almas de uma vez, e pode já ter sido vendido, ou desmanchado, que devolve um estilhaço
    extra = Math.floor((spent + 1) / FORGE.shards) * PRICE[5] - shardsPaid * SHARD_PRICE + fresh.filter((i) => i.rarity === "eternus").reduce((n, i) => n + scrapValue(i) * 2, 0);
  }
  for (const i of items(next)) {
    const was = had.get(i.uid);
    if (was ? was.def !== i.def || was.rarity !== i.rarity || was.wave !== i.wave || i.lvl < was.lvl : i.uid < old.uid) return "item";
    if (!Number.isFinite(itemPower(i)) || i.lvl > LVL_MAX) return "item";
  }
  if (over("souls", (wealth(next) - wealth(old) - prize.souls - extra) / soulsMax(next.best))) return "souls";
  return Object.fromEntries(COINS.map((k) => [k, Math.round(Math.max(0, Math.min(PURSE[k][1], left[k])) * 1000) / 1000])) as Purse;
}

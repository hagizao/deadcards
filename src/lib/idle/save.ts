import { FORMATIONS, heroPower, type Formation, type HeroBuild } from "./engine";
import { COSMETICS, LOOK_SLOTS, cosmetic, rivalOf, seatOf, lookPrice, type Look, type LookKey, type LookSlot } from "./cosmetics";
import { JEWELS, JEWEL_SLOTS, foundPrice, jewel, type JewelKey, type JewelSlot, type Worn } from "./jewels";
import { RESTART, earlyPrice, levelOf, pointsAt, seedsFor, TOP_LEVEL, xpKept } from "./level";
import { CRATE_MAX, cratePrice, cleanGoals, type Hunt, type Chest, type Daily, type Life, type Mark, type Week } from "./goals";
import { addFlair, cleanFlair, cleanFront, hasFlair, type Front } from "./front";
import { FLAIRS, type FlairId } from "./flair";
import { cleanMet } from "./beasts";
import { cleanGuides, type Guide } from "./guides";
import { dayOf, gearOf, jewelPrice, stockOf, type Offer } from "./shop";
import { FINISHED, PARK, endlessScore, endlessAt, scoreAt, spotOf, steepened } from "./places";
import { barrier, resetCost, treeNode, validTree } from "./tree";
import { RARITY_KEYS } from "../rarityBands";
import { IRON, LVL_MAX, RELICS, SELL, SET_KEYS, SLOTS, SMELT, gearPrice, itemPower, rand, rarityRank, relicOf, sellValue, shardChance, slotOf, smelt, upgradeCost, type Gear, type Item, type Slot, type Smelt, RELIC_RANK, settledRelic } from "./items";

/** Progresso do jogo. Fica sempre neste navegador e, com login, também na conta (sync.ts e src/idle.ts). */
export const TEAM_SIZE = 3;
/** A mochila guarda dez itens por nível, até o nível dez. */
export const PACK_MAX = 10;
export const packRoom = (level: number) => level * 10;
/** Almas para ir de cada nível ao seguinte. */
const PACK_COST = [1000, 2500, 5000, 10_000, 20_000, 40_000, 75_000, 130_000, 200_000];
export const packLevel = (s: Save) => s.pack ?? 1;
/** Quantos itens cabem. */
export const bagRoom = (s: Save) => packRoom(packLevel(s));
/** Preço do próximo nível, ou `null` no último. */
export const packCost = (s: Save): number | null => PACK_COST[packLevel(s) - 1] ?? null;
/** Tudo o que já foi pago para chegar neste nível. */
export const packPaid = (s: Save) => PACK_COST.slice(0, packLevel(s) - 1).reduce((a, b) => a + b, 0);
export function growPack(s: Save): Save {
  const cost = packCost(s);
  return cost === null || cost > s.souls ? s : { ...s, souls: s.souls - cost, pack: packLevel(s) + 1 };
}
/** Melhora o Baú de Aventura, se der. */
export function growCrate(s: Save): Save {
  const cost = cratePrice(s.crate ?? 0);
  return cost === null || cost > s.souls ? s : { ...s, souls: s.souls - cost, crate: (s.crate ?? 0) + 1 };
}
/** O inventário guarda o que a pessoa quer manter. Não cresce nem precisa de almas. */
export const VAULT_MAX = 300;
export const vaultOf = (s: Save): Item[] => s.vault ?? [];
/** Tudo o que está guardado, fora o que o time veste. */
export const storedOf = (s: Save): Item[] => [...vaultOf(s), ...s.bag];
const KEY = "cardslock-idle-1";

/** Builds que cada carta guarda. */
export const BUILDS = 3;
/** O que uma carta já viveu: experiência, em minutos de luta, o que aprendeu na árvore e as árvores guardadas. */
export type Trained = { xp: number; tree: string[]; builds?: (string[] | null)[]; /** Quantas vezes já recomeçou do nível 1. */ again?: number };
/** Sementes da Macieira: teto da conta. Cada uma vale 1% de força para todas as cartas. */
export const SEEDS_MAX = 50;
/** Troca preparada para quando a run acabar: o item que cada vaga vai usar em cada lugar. */
export type Plan = Partial<Record<Slot, number>>;
/** Cosméticos e joias que cada vaga vai usar quando a run acabar. */
export type Outfit = { worn: Look[]; adorn: Worn[] };
export type Save = {
  /** Uma carta e um equipamento por vaga: trocar o herói não mexe no equipamento da vaga. */
  team: string[]; gear: Gear[]; bag: Item[]; souls: number; /** A maior onda da curva de dificuldade já alcançada: dá a força da loja, da forja e do baú. */ best: number; uid: number;
  /** As cartas sorteadas que a pessoa usa até juntar três jogadores (loan.ts). */
  loan?: string[];
  /** Onde a jornada chegou (places.ts, `scoreOf`), o local escolhido para começar (sem ele, o mais longe) e se repete o local em vez de seguir viagem. */
  far?: number; at?: number; stay?: boolean;
  /** A maior onda do infinito. */
  endless?: number;
  /** Onda da curva que a pessoa disse ter alcançado, quando a conta só confirmou `best` (fair.ts, `fitted`). */
  claim?: number;
  /** O recorde do infinito já está na régua nova (`steepened`). */
  steep?: true;
  /** O chefão desta semana. */
  hunt?: Hunt;
  /** Sementes ganhas em recomeços, e quantos deles foram adiantados com almas. */
  seeds?: number; early?: number;
  /** Nível do Baú de Aventura, comprado com almas. */
  crate?: number;
  /** O inventário: para onde vai o que sai da mochila. */
  vault?: Item[];
  /** Ferro Ixiano e Estilhaços do Maelstrom, os minérios da forja. */
  iron?: number; shards?: number;
  /** O sorteio da ordem em que as peças da forja abrem para esta pessoa. Sai na primeira peça; sem ele, vale a ordem zero. */
  deck?: number;
  /** Quem fica em cada linha. Sem isso, um atrás do outro, com quem segura a frente na frente. */
  formation?: Formation;
  /** Cosméticos que a pessoa já achou, um de cada, e o que cada vaga veste. Ficam fora da mochila: nunca são desmanchados. */
  looks?: LookKey[]; worn?: Look[];
  /** Nível e árvore de cada carta que já lutou, pelo id dela. */
  cards?: Record<string, Trained>;
  /** Colares e anéis, um de cada, e os que cada vaga usa. Também ficam fora da mochila. `gems` são os achados na luta, que valem menos na venda. */
  jewels?: JewelKey[]; adorn?: Worn[]; gems?: JewelKey[];
  /** Peças de perfil que a pessoa tem, e o que ela está usando nele (front.ts). */
  flair?: FlairId[]; front?: Front;
  /** O que já foi comprado na loja de hoje. `salt` é o botão de teste, que só existe no servidor local. */
  shop?: { day: number; salt?: number; bought: string[] };
  /** Segundos com o jogo aberto ou lutando em outra aba. */
  played?: number;
  /** Trocas esperando a run acabar, uma lista por vaga. */
  plan?: Plan[]; outfit?: Outfit;
  /** Desmanchar sozinho o que cair abaixo desta raridade (1 a 5); sem isso, nada. */
  rule?: number;
  /** Resets de árvore já pagos, somando todas as cartas: cada um encarece o próximo. */
  resets?: number;
  /** Inimigos que a pessoa já enfrentou, para o Bestiário (beasts.ts). */ met?: string[];
  /** As builds criadas ou copiadas de alguém, e qual delas cada herói segue (guides.ts). */ guides?: Guide[]; follow?: Record<string, string>;
  /** Nível da mochila. */
  pack?: number;
  chest?: Chest; daily?: Daily; life?: Life; /** Degraus já recebidos de cada conquista. */ marks?: Partial<Record<Mark, number>>; /** Melhor onda da semana, para o ranking. */ week?: Week;
};

export const newSave = (): Save => ({ team: [], gear: [{}, {}, {}], bag: [], souls: 0, best: 0, uid: 1, pack: 1 });

/** Cartas com nível guardado: folga sobre o total que o site tem. */
const CARDS_MAX = 2000;
/** Muito além do que alguém pode pagar: o milésimo custa 3 bilhões. */
const RESETS_MAX = 1000;
const DEFS = new Set([...SET_KEYS.flatMap((s) => SLOTS.slice(0, 4).map((k) => `${s}:${k}`)), ...RELICS.map((r) => `relic:${r}`)]);

/** Save de quando toda relíquia existia em todas as raridades: cada uma vira uma da raridade dela, e a repetida no time vai para o inventário. */
function settle(s: Save): Save {
  const own = new Set<string>(), spare: Item[] = [], fix = (list: Item[]) => list.map(settledRelic);
  const gear = s.gear.map((g): Gear => {
    if (!g.relic) return g;
    const relic = settledRelic(g.relic);
    if (!own.has(relic.def)) { own.add(relic.def); return { ...g, relic }; }
    spare.push(relic);
    return { ...g, relic: undefined };
  }).map((g) => Object.fromEntries(Object.entries(g).filter(([, i]) => i)) as Gear);
  const vault = [...fix(Array.isArray(s.vault) ? s.vault : []), ...spare];
  return { ...s, gear, bag: fix(s.bag), ...(vault.length && { vault }) };
}

/** Save quebrado ou de um formato antigo recomeça do zero, em vez de derrubar a tela. */
export function parseSave(raw: string | null): Save {
  try {
    const s = settle(JSON.parse(raw ?? "") as Save);
    const items = [...s.bag, ...(Array.isArray(s.vault) ? s.vault : []), ...s.gear.flatMap((g) => Object.values(g) as Item[])];
    const ok = s.gear.length === TEAM_SIZE && Array.isArray(s.team) && [s.souls, s.best, s.uid].every(Number.isFinite) && items.every((i) => DEFS.has(i.def) && Number.isFinite(itemPower(i)));
    if (!ok) return newSave();
    const f = s.formation, fine = f && FORMATIONS.includes(f.key) && (!f.order || (Array.isArray(f.order) && [...f.order].sort().join() === "0,1,2"));
    const looks = Array.isArray(s.looks) ? s.looks.filter((k) => cosmetic(k)) : [];
    // cosmético estranho some sozinho, sem levar o resto do progresso junto
    // na cabeça só cabe uma coisa: em save de antes disso, fica o equipamento, e o cosmético volta para a coleção
    const lookOn = (list: unknown, free: boolean) => { const used = new Set<string>(); return s.gear.map((g, i): Look => Object.fromEntries(LOOK_SLOTS.map((k) => [k, (list as Look[] | undefined)?.[i]?.[k]] as const).filter(([k, v]) => v && looks.includes(v) && cosmetic(v)!.slot === k && !used.has(v) && used.add(v) && (free || !g[seatOf(k)!])))); };
    const worn = lookOn(s.worn, false);
    // árvore que não fecha mais (o mapa mudou) devolve os pontos; a experiência fica
    const cards = Object.entries(s.cards ?? {}).slice(0, CARDS_MAX).filter(([, c]) => Number.isFinite(c?.xp) && c.xp >= 0)
      .map(([id, c]) => {
        const points = pointsAt(levelOf(c.xp)), kept = (tree: unknown) => (validTree(tree, points) ? tree : null), builds = Array.isArray(c.builds) ? Array.from({ length: BUILDS }, (_, i) => kept(c.builds![i])) : [];
        return [id, { xp: c.xp, tree: kept(c.tree) ?? [], ...(Number.isInteger(c.again) && c.again! > 0 && { again: c.again }), ...(builds.some((b) => b?.length) && { builds }) }] as const;
      });
    const jewels = Array.isArray(s.jewels) ? [...new Set(s.jewels.filter((k) => jewel(k)))] : [];
    const gems = Array.isArray(s.gems) ? jewels.filter((k) => s.gems!.includes(k)) : [];
    const jewelsOn = (list: unknown) => { const used = new Set<string>(); return s.gear.map((_, i): Worn => Object.fromEntries(JEWEL_SLOTS.map((k) => [k, (list as Worn[] | undefined)?.[i]?.[k]] as const).filter(([k, v]) => v && jewels.includes(v) && jewel(v)!.slot === k && !used.has(v) && used.add(v)))); };
    const adorn = jewelsOn(s.adorn), outfit = s.outfit && Array.isArray(s.outfit.worn) && Array.isArray(s.outfit.adorn) ? { worn: lookOn(s.outfit.worn, true), adorn: jewelsOn(s.outfit.adorn) } : undefined;
    const shop = s.shop && Number.isInteger(s.shop.day) && Array.isArray(s.shop.bought) ? { day: s.shop.day, ...(Number.isInteger(s.shop.salt) && { salt: s.shop.salt }), bought: s.shop.bought.filter((id) => typeof id === "string" && id.length < 32).slice(0, 8) } : undefined;
    const plan = s.gear.map((_, i): Plan => Object.fromEntries(SLOTS.map((k) => [k, s.plan?.[i]?.[k]] as const).filter(([k, uid]) => items.some((x) => x.uid === uid && slotOf(x) === k))));
    const rule = Number.isInteger(s.rule) && s.rule! > 0 && s.rule! < RULE_MAX + 1 ? s.rule : undefined;
    const resets = Number.isInteger(s.resets) && s.resets! > 0 && s.resets! <= RESETS_MAX ? s.resets : undefined;
    // save de antes dos níveis de mochila: começa no nível em que cabe tudo o que a pessoa já tinha
    const pack = Number.isInteger(s.pack) ? Math.min(PACK_MAX, Math.max(1, s.pack!)) : Math.min(PACK_MAX, Math.max(1, Math.ceil(s.bag.length / 10)));
    const count = (n: unknown) => (Number.isInteger(n) && (n as number) > 0 ? (n as number) : undefined);
    // save de antes do limite: o que passou de 99 fica em 99
    const cap = (i: Item) => (i.lvl > LVL_MAX ? { ...i, lvl: LVL_MAX } : i);
    // save de antes dos locais: a jornada continua de onde a força do recorde estava
    // na régua nova o recorde nunca passa da força dele (`best`): onda maior que isso é da régua antiga, contada numa aba que não recarregou
    const far = count(s.far) !== undefined ? Math.min(FINISHED, s.far!) : s.best > 0 ? scoreAt(s.best) : undefined, deep = (far ?? 0) >= FINISHED ? count(s.endless) : undefined, endless = deep && (s.steep ? Math.min(deep, endlessAt(s.best) + 1) : steepened(deep)), at = Number.isInteger(s.at) && s.at! >= 0 && s.at! <= spotOf(far ?? 0).place ? s.at : undefined;
    // o recorde pessoal é convertido, mas a semana em que a régua mudou recomeça da onda 1 do infinito, igual para todos (migration 0029)
    const loan = Array.isArray(s.loan) && s.loan.length === TEAM_SIZE && s.loan.every((id) => typeof id === "string" && id.length <= 80) ? s.loan : undefined;
    const whole: Save = { ...s, claim: count(s.claim), played: count(s.played), gems: gems.length ? gems : undefined, loan, far, at, endless, steep: endless ? true : undefined, stay: s.stay === true || undefined, met: cleanMet(s.met), ...cleanGuides(s.guides, s.follow), flair: cleanFlair(s.flair), seeds: count(s.seeds) && Math.min(SEEDS_MAX, s.seeds!), early: count(s.early) && Math.min(SEEDS_MAX, s.early!), crate: count(s.crate) && Math.min(CRATE_MAX, s.crate!), ...cleanGoals({ ...s, far, endless, ...(!s.steep && s.week && s.week.best > FINISHED && { week: { ...s.week, best: endlessScore(1) } }) }), bag: s.bag.map(cap), vault: Array.isArray(s.vault) && s.vault.length ? s.vault.map(cap) : undefined, gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, cap(i)])) as Gear), iron: count(s.iron), shards: count(s.shards), deck: count(s.deck), pack, plan: tidyPlan(plan), outfit, rule, resets, jewels: jewels.length ? jewels : undefined, adorn: jewels.length ? adorn : undefined, shop, ...(s.cards && { cards: Object.fromEntries(cards) }), formation: fine ? f : undefined, ...(looks.length > 0 && { looks, worn }) };
    return { ...whole, front: cleanFront(whole) };
  } catch { return newSave(); }
}
export const loadSave = () => { try { return parseSave(localStorage.getItem(KEY)); } catch { return newSave(); } };
export const storeSave = (s: Save) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage: vale só até fechar */ } };

// a luta em andamento fica separada do progresso: se não servir mais, só ela se perde
const RUN_KEY = "cardslock-idle-run-1";
export const loadRun = <T>(): T | null => { try { return JSON.parse(localStorage.getItem(RUN_KEY) ?? "null") as T | null; } catch { return null; } };
export const storeRun = (run: unknown) => { try { if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(RUN_KEY); } catch { /* sem storage: vale só até fechar */ } };

/** A regra vai até Ascendant: um Eternus nunca é desmanchado sozinho. */
export const RULE_MAX = 5;
const tidyPlan = (plan: Plan[]) => (plan.some((p) => Object.keys(p).length) ? plan : undefined);
const planned = (s: Save, uid: number) => !!s.plan?.some((p) => Object.values(p).includes(uid));
/** Peça mais fraca que as três equipadas no mesmo lugar. Relíquia nunca entra, porque o efeito dela pode interessar; trancada e preparada também não. */
export const outclassed = (s: Save, i: Item) => slotOf(i) !== "relic" && !i.lock && !planned(s, i.uid) && s.gear.every((g) => { const cur = g[slotOf(i)]; return cur && itemPower(cur) >= itemPower(i); });
/** A regra da pessoa manda desmanchar este item? */
export const ruled = (s: Save, i: Item, rule = s.rule ?? 0) => rarityRank(i.rarity) < rule && outclassed(s, i);

/** Soma ao progresso o que saiu de um desmanche. */
const gain = (s: Save, { souls, iron, shards }: Smelt): Save => ({ ...s, souls: s.souls + souls, iron: (s.iron ?? 0) + iron, ...(shards > 0 && { shards: (s.shards ?? 0) + shards }) });

/** Guarda o que caiu. O que a regra da pessoa manda desmanchar, ou o item mais fraco da mochila cheia, vira almas e minério. */
export function addLoot(s: Save, drop: Omit<Item, "uid">): Save {
  const item = { ...drop, uid: s.uid };
  if (ruled(s, item)) return gain({ ...s, uid: s.uid + 1 }, smelt(item));
  const bag = [...s.bag, { ...drop, uid: s.uid }];
  let next: Save = { ...s, bag, uid: s.uid + 1 };
  if (bag.length > bagRoom(s)) {
    // o que acabou de cair nunca está trancado: sempre sobra um para sair
    const worst = bag.filter((i) => !i.lock && !planned(s, i.uid)).reduce((a, b) => (itemPower(b) < itemPower(a) ? b : a));
    bag.splice(bag.indexOf(worst), 1);
    next = gain(next, smelt(worst));
  }
  return next;
}

/** Guarda algo que a pessoa ganhou ou comprou: na mochila ou, com ela cheia, no inventário. Só desmancha se não couber em nenhum dos dois. */
export function keep(s: Save, drop: Omit<Item, "uid">, vault = false): Save {
  const item = { ...drop, uid: s.uid };
  return (vault || s.bag.length >= bagRoom(s)) && !ruled(s, item) && vaultOf(s).length < VAULT_MAX ? { ...s, vault: [...vaultOf(s), item], uid: s.uid + 1 } : addLoot(s, drop);
}

/** Guarda um cosmético. Repetido vira almas e, se for lendário, um estilhaço. */
export function addLook(s: Save, key: LookKey): Save {
  return s.looks?.includes(key) ? gain(s, { souls: lookPrice(cosmetic(key)!), iron: IRON[cosmetic(key)!.rank], shards: cosmetic(key)!.rank === 5 ? 1 : 0 }) : { ...s, looks: [...(s.looks ?? []), key] };
}
/** Guarda uma joia achada na luta. A repetida vira almas e ferro. */
export function addJewel(s: Save, key: JewelKey): Save {
  const { rank } = jewel(key)!;
  return s.jewels?.includes(key) ? gain(s, { souls: foundPrice(rank), iron: IRON[rank], shards: 0 }) : { ...s, jewels: [...(s.jewels ?? []), key], gems: [...(s.gems ?? []), key] };
}
/** Veste a peça em um herói (se outro estava com ela, sai de lá) ou, sem peça, esvazia o lugar. O equipamento que ocupava o espaço volta para o inventário. */
export function wearLook(s: Save, hero: number, slot: LookSlot, key?: LookKey): Save {
  if (key && (!s.looks?.includes(key) || cosmetic(key)!.slot !== slot)) return s;
  const seat = seatOf(slot), from = key && seat ? unequip(s, hero, seat) : s;
  return { ...from, worn: s.gear.map((_, i): Look => {
    const now = { ...s.worn?.[i] };
    if (i === hero || (key && now[slot] === key)) delete now[slot];
    return i === hero && key ? { ...now, [slot]: key } : now;
  }) };
}

/** Põe o colar ou anel em um herói (se outro estava com ele, sai de lá) ou, sem peça, esvazia o lugar. */
export function wearJewel(s: Save, hero: number, slot: JewelSlot, key?: JewelKey): Save {
  if (key && (!s.jewels?.includes(key) || jewel(key)!.slot !== slot)) return s;
  return { ...s, adorn: s.gear.map((_, i): Worn => {
    const now = { ...s.adorn?.[i] };
    if (i === hero || (key && now[slot] === key)) delete now[slot];
    return i === hero && key ? { ...now, [slot]: key } : now;
  }) };
}

/** O balcão de hoje para esta pessoa. */
export const shelf = (s: Save, now: number): Offer[] => { const day = dayOf(now); return stockOf(day, s.shop?.day === day ? s.shop.salt : 0).map((o) => (o.kind === "gear" ? { ...o, price: gearPrice(o.rank, s.best) } : o)); };
/** Por que não dá para levar: já comprou hoje, já tem a peça, inventário cheio ou faltam almas. */
export function refusal(s: Save, o: Offer): "bought" | "owned" | "full" | "poor" | null {
  if (s.shop?.bought.includes(o.id)) return "bought";
  if (o.kind === "jewel" ? s.jewels?.includes(o.key) : o.kind === "flair" ? hasFlair(s, o.key) : o.kind === "look" && s.looks?.includes(o.key)) return "owned";
  if (o.kind === "gear" && vaultOf(s).length >= VAULT_MAX) return "full";
  return s.souls < o.price ? "poor" : null;
}
/** Compra uma oferta de hoje. Oferta de ontem, repetida ou sem almas não muda nada. */
export function buy(s: Save, id: string, now: number): Save {
  const o = shelf(s, now).find((x) => x.id === id), day = dayOf(now);
  if (!o || refusal(s, o)) return s;
  const today = s.shop?.day === day ? s.shop : { day, bought: [] }, paid: Save = { ...s, souls: s.souls - o.price, shop: { ...today, bought: [...today.bought, id] } };
  return o.kind === "jewel" ? { ...paid, jewels: [...(s.jewels ?? []), o.key] } : o.kind === "look" ? addLook(paid, o.key) : o.kind === "flair" ? addFlair(paid, o.key) : o.kind === "shard" ? { ...paid, shards: (s.shards ?? 0) + 1 } : keep(paid, gearOf(o, s.best), true);
}
/** Botão de teste: todos os cosméticos e joias, a mochila no último nível, minério para a forja e um Eternus de cada equipamento no inventário. Nada do que a pessoa tem sai. */
export function unlockAll(s: Save): Save {
  const have = new Set([...storedOf(s), ...s.gear.flatMap((g) => Object.values(g) as Item[])].filter((i) => i.rarity === "eternus").map((i) => i.def));
  const more = [...DEFS].filter((def) => !have.has(def) && (RELIC_RANK[def.slice(6) as keyof typeof RELIC_RANK] ?? 5) === 5).slice(0, Math.max(0, VAULT_MAX - vaultOf(s).length)).map((def, i): Item => ({ uid: s.uid + i, def, rarity: "eternus", wave: Math.max(1, s.best), lvl: 0 }));
  return { ...s, pack: PACK_MAX, looks: COSMETICS.map((c) => c.key), flair: [...FLAIRS.filter((f) => f.kind === "bg" || f.kind === "fx").map((f) => f.id), "mount:mother"], jewels: JEWELS.map((j) => j.key), vault: [...vaultOf(s), ...more], iron: Math.max(s.iron ?? 0, 50_000), shards: Math.max(s.shards ?? 0, 9), uid: s.uid + more.length };
}
/** Botão de teste: outro estoque para o mesmo dia. */
export const restock = (s: Save, now: number): Save => { const day = dayOf(now); return { ...s, shop: { day, salt: (s.shop?.day === day ? s.shop.salt ?? 0 : 0) + 1, bought: [] } }; };

export const trainedOf = (s: Save, card: string): Trained => s.cards?.[card] ?? { xp: 0, tree: [] };
/** Experiência igual para todas as cartas do time, de pé ou caídas. */
/** `full` é até que nível o local rende por inteiro: quem passou dele leva menos. */
export function addXp(s: Save, ids: string[], n: number, full = TOP_LEVEL): Save {
  const cards = { ...s.cards };
  for (const id of ids) { const now = trainedOf(s, id); cards[id] = { ...now, xp: now.xp + n * xpKept(levelOf(now.xp), full) }; }
  return { ...s, cards };
}
/** O cosmético no lugar do equipamento luta como um da raridade dele, na força do recorde: não envelhece, mas também não sobe de nível nem conta para conjunto. */
export const lookItem = (key: LookKey, best: number): Item | null => { const c = cosmetic(key), seat = c && seatOf(c.slot); return c && seat ? { uid: -1, def: `look:${seat}`, rarity: RARITY_KEYS[RARITY_KEYS.length - 1 - c.rank], wave: Math.max(1, best), lvl: 0 } : null; };
/** O equipamento com o chapéu no lugar dele. */
export function dressed(gear: Gear, look: Look | undefined, best: number): Gear {
  const hat = look?.hat && !gear.head && lookItem(look.hat, best);
  return hat ? { ...gear, head: hat } : gear;
}
/** Uma vaga pronta para lutar: a carta com o equipamento, os cosméticos, o nível e a árvore dela. */
export const buildOf = (s: Save, info: Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree" | "seeds">, i: number): HeroBuild => {
  const { xp, tree } = trainedOf(s, info.id);
  return { ...info, gear: dressed(s.gear[i], s.worn?.[i], s.best), look: s.worn?.[i], jewels: s.adorn?.[i], level: levelOf(xp), tree, seeds: s.seeds };
};
/** O local mais longe já aberto, e onde a próxima run começa. */
export const farPlace = (s: Save) => spotOf(s.far ?? 0).place;
export const startPlace = (s: Save) => Math.min(s.at ?? PARK, farPlace(s));
/** O infinito abre com a jornada inteira vencida. */
export const endlessOpen = (s: Save) => (s.far ?? 0) >= FINISHED;

/** Sementes que este recomeço dá agora; 0 quando ainda não dá para recomeçar. */
export const seedsNow = (s: Save, card: string) => Math.min(SEEDS_MAX - (s.seeds ?? 0), seedsFor(levelOf(trainedOf(s, card).xp)));
/** Quanto custa recomeçar agora: nada no fim da estrada, almas antes dele, `null` quando ainda é cedo demais ou já não há semente a ganhar pagando. */
export function restartCost(s: Save, card: string): number | null {
  const level = levelOf(trainedOf(s, card).xp);
  return level >= RESTART.from ? 0 : level >= RESTART.early && (s.seeds ?? 0) < SEEDS_MAX ? earlyPrice(s.early ?? 0) : null;
}
export const canRestart = (s: Save, card: string) => { const cost = restartCost(s, card); return cost !== null && cost <= s.souls; };
/** A carta volta ao nível 1, com a árvore devolvida e as builds guardadas. Todo o resto fica. */
export function startOver(s: Save, card: string): Save {
  if (!canRestart(s, card)) return s;
  const now = trainedOf(s, card), seeds = (s.seeds ?? 0) + seedsNow(s, card), cost = restartCost(s, card)!;
  return { ...s, souls: s.souls - cost, ...(cost && { early: (s.early ?? 0) + 1 }), ...(seeds && { seeds }), cards: { ...s.cards, [card]: { ...now, xp: 0, tree: [], again: (now.again ?? 0) + 1 } } };
}
/** Tempo de jogo, em segundos. Quem jogava antes do medidor começa pelo que a experiência das cartas mostra, que é contada em minutos de luta. */
export const playedOf = (s: Save) => s.played ?? Math.round(Math.max(0, ...Object.values(s.cards ?? {}).map((c) => c.xp)) * 60);
export function learn(s: Save, card: string, id: string): Save {
  const now = trainedOf(s, card), node = treeNode(id);
  if (!node || barrier(now.tree, node, pointsAt(levelOf(now.xp)))) return s;
  return { ...s, cards: { ...s.cards, [card]: { ...now, tree: [...now.tree, id] } } };
}
const payReset = (s: Save, cost: number): Save => (cost ? { ...s, souls: s.souls - cost, resets: (s.resets ?? 0) + 1 } : s);
export function forget(s: Save, card: string): Save {
  const now = trainedOf(s, card), cost = resetCost(levelOf(now.xp), s.resets ?? 0);
  return !now.tree.length || cost > s.souls ? s : { ...payReset(s, cost), cards: { ...s.cards, [card]: { ...now, tree: [] } } };
}

/** Guarda a árvore de agora num dos lugares da carta. */
export function saveBuild(s: Save, card: string, at: number): Save {
  const now = trainedOf(s, card);
  if (!now.tree.length || at < 0 || at >= BUILDS) return s;
  return { ...s, cards: { ...s.cards, [card]: { ...now, builds: Array.from({ length: BUILDS }, (_, i) => (i === at ? [...now.tree] : now.builds?.[i] ?? null)) } } };
}
/** Troca a árvore pela guardada. É um reset como os outros; só somar habilidades ao que já tem é de graça. */
export const buildCost = (now: Trained, build: readonly string[], paid: number) => (now.tree.every((id) => build.includes(id)) ? 0 : resetCost(levelOf(now.xp), paid));
export function useBuild(s: Save, card: string, at: number): Save {
  const now = trainedOf(s, card), build = now.builds?.[at];
  if (!build?.length || !validTree(build, pointsAt(levelOf(now.xp)))) return s;
  const cost = buildCost(now, build, s.resets ?? 0);
  return cost > s.souls ? s : { ...payReset(s, cost), cards: { ...s.cards, [card]: { ...now, tree: [...build] } } };
}

/** A relíquia já está com outro herói? Cada uma só pode aparecer uma vez no time. */
export const relicTaken = (s: Save, hero: number, item: Item) => {
  const r = relicOf(item);
  return !!r && s.gear.some((g, i) => i !== hero && relicOf(g.relic) === r);
};

export function equip(s: Save, hero: number, uid: number): Save {
  const item = storedOf(s).find((i) => i.uid === uid);
  if (!item || relicTaken(s, hero, item)) return s;
  const slot = slotOf(item), old = s.gear[hero][slot], rival = rivalOf(slot);
  if (rival && s.worn?.[hero]?.[rival]) s = wearLook(s, hero, rival);
  // o que sai fica no lugar de onde veio o que entra
  const swap = (list: Item[]) => (list.includes(item) ? [...list.filter((i) => i !== item), ...(old ? [old] : [])] : list);
  return { ...s, bag: swap(s.bag), ...(s.vault && { vault: swap(s.vault) }), gear: s.gear.map((g, i) => (i === hero ? { ...g, [slot]: item } : g)) };
}

export function unequip(s: Save, hero: number, slot: Slot): Save {
  const item = s.gear[hero][slot];
  if (!item) return s;
  const gear = { ...s.gear[hero] };
  delete gear[slot];
  return { ...s, vault: [...vaultOf(s), item], gear: s.gear.map((g, i) => (i === hero ? gear : g)) };
}

/** Tira itens da mochila e do inventário, junto com as trocas preparadas deles. Trancado não sai. */
function take(s: Save, uids: readonly number[]): { save: Save; gone: Item[] } {
  const want = new Set(uids), gone = storedOf(s).filter((i) => !i.lock && want.has(i.uid)), stay = (list: Item[]) => list.filter((i) => !gone.includes(i));
  return { gone, save: { ...s, ...(s.plan && { plan: tidyPlan(s.plan.map((p) => Object.fromEntries(Object.entries(p).filter(([, uid]) => !gone.some((i) => i.uid === uid))))) }), bag: stay(s.bag), ...(s.vault && { vault: stay(s.vault) }) } };
}
/** O que sai se todos estes forem desmanchados. */
export const smeltAll = (list: readonly Item[]): Smelt => list.map(smelt).reduce((a, b) => ({ souls: a.souls + b.souls, iron: a.iron + b.iron, shards: a.shards + b.shards }), { souls: 0, iron: 0, shards: 0 });
export function scrap(s: Save, uids: readonly number[]): Save {
  const { save, gone } = take(s, uids);
  return gone.length ? gain(save, smeltAll(gone)) : s;
}
export function sell(s: Save, uids: readonly number[]): Save {
  const { save, gone } = take(s, uids);
  return gone.length ? { ...save, souls: save.souls + gone.reduce((a, i) => a + sellValue(i), 0) } : s;
}
/** O que conta como igual: a mesma peça na mesma raridade. */
export const twin = (i: Pick<Item, "def" | "rarity">) => `${i.def}|${i.rarity}`;
/** Repetidos: de cada item guardado, em cada raridade, fica o mais forte. Trancado, preparado e lendário nunca entram, e o que o time veste não conta. */
export function repeats(s: Save): Item[] {
  const best = new Map<string, Item>();
  for (const i of storedOf(s)) { const b = best.get(twin(i)); if (!b || itemPower(i) > itemPower(b)) best.set(twin(i), i); }
  return storedOf(s).filter((i) => best.get(twin(i)) !== i && !i.lock && !planned(s, i.uid) && i.rarity !== "eternus");
}
/** Passa a mochila para o inventário, os mais fortes primeiro. O que não couber fica nela. */
export function stash(s: Save): Save {
  const room = Math.max(0, VAULT_MAX - vaultOf(s).length), order = [...s.bag].sort((a, b) => itemPower(b) - itemPower(a)), go = order.slice(0, room);
  return go.length ? { ...s, bag: s.bag.filter((i) => !go.includes(i)), vault: [...vaultOf(s), ...go] } : s;
}
/** Quantos deste item a pessoa tem, e onde estão. A mesma peça em outra raridade é outro item. */
export const copiesOf = (s: Save, item: Pick<Item, "def" | "rarity">) => { const n = (list: Item[]) => list.filter((i) => twin(i) === twin(item)).length, team = n(s.gear.flatMap((g) => Object.values(g))), bag = n(s.bag), vault = n(vaultOf(s)); return { team, bag, vault, all: team + bag + vault }; };
/** A mesma conta para todos de uma vez, para as grades. */
export function copies(s: Save): Map<string, number> {
  const all = new Map<string, number>();
  for (const i of [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))]) all.set(twin(i), (all.get(twin(i)) ?? 0) + 1);
  return all;
}

/** Joia vendida ou desmanchada: ela sai da coleção e de quem a usava. */
export const jewelSale = (key: JewelKey, s?: Pick<Save, "gems">) => (s?.gems?.includes(key) ? foundPrice(jewel(key)!.rank) : Math.round(jewelPrice(key) * SELL));
const jewelDust = (key: JewelKey, s?: Pick<Save, "gems">) => Math.round((jewelSale(key, s) / SELL) * SMELT);
/** O sorteio sai da joia e de quantos itens a pessoa já teve. */
const jewelSmelt = (s: Save, key: JewelKey): Smelt => { const { rank } = jewel(key)!, r = { s: Math.imul(s.uid + 1, 0x27d4eb2f) ^ JEWELS.findIndex((j) => j.key === key) }; rand(r); return { souls: jewelDust(key, s), iron: IRON[rank], shards: rand(r) < shardChance(rank) ? 1 : 0 }; };
export const jewelScrap = (key: JewelKey, s?: Pick<Save, "gems">) => ({ souls: jewelDust(key, s), iron: IRON[jewel(key)!.rank], shards: jewel(key)!.rank === 5 ? 1 : 0 });
export function dropJewel(s: Save, key: JewelKey, how: "sell" | "scrap"): Save {
  if (!s.jewels?.includes(key)) return s;
  const left: Save = { ...s, jewels: s.jewels.filter((k) => k !== key), ...(s.gems && { gems: s.gems.filter((k) => k !== key) }), adorn: s.adorn?.map((w) => Object.fromEntries(Object.entries(w).filter(([, k]) => k !== key))) };
  return how === "sell" ? { ...left, souls: s.souls + jewelSale(key, s) } : gain(left, jewelSmelt(s, key));
}

export const toggleLock = (s: Save, uid: number): Save => {
  const flip = (i: Item): Item => { if (i.uid !== uid) return i; const { lock, ...rest } = i; return lock ? rest : { ...rest, lock: true }; };
  return { ...s, bag: s.bag.map(flip), ...(s.vault && { vault: s.vault.map(flip) }), gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, flip(i)])) as Gear) };
};

/** Prepara a troca de um lugar para quando a run acabar, ou desfaz a que já estava lá. */
export function planSwap(s: Save, hero: number, slot: Slot, uid: number): Save {
  const plan = s.gear.map((_, i): Plan => {
    // o mesmo item não pode estar prometido para dois heróis
    const own = Object.fromEntries(Object.entries(s.plan?.[i] ?? {}).filter(([, u]) => u !== uid)) as Plan;
    return i === hero && s.plan?.[i]?.[slot] !== uid ? { ...own, [slot]: uid } : own;
  });
  // o equipamento preparado toma o lugar do cosmético que ia para o mesmo espaço
  const rival = rivalOf(slot), outfit = rival && s.outfit ? { ...s.outfit, worn: s.outfit.worn.map((w, i) => (i === hero ? { ...w, [rival]: undefined } : w)) } : s.outfit;
  return { ...s, plan: tidyPlan(plan), ...(outfit && { outfit }) };
}
/** Prepara, de uma vez, o que "equipar os melhores" faria. */
export function planBest(s: Save, heroes: Parameters<typeof equipBest>[1]): Save {
  const best = equipBest(s, heroes);
  return { ...s, plan: tidyPlan(best.gear.map((g, i): Plan => Object.fromEntries(SLOTS.filter((k) => g[k] && g[k].uid !== s.gear[i][k]?.uid).map((k) => [k, g[k]!.uid])))), outfit: { worn: best.worn ?? [], adorn: best.adorn ?? [] } };
}
/** A run acabou: faz as trocas preparadas. O item pode estar na mochila ou com outro herói, que fica com o que saiu. */
export function applyPlan(s: Save): { save: Save; done: number } {
  if (!s.plan && !s.outfit) return { save: s, done: 0 };
  let save: Save = { ...s, plan: undefined, outfit: undefined }, done = 0;
  s.plan?.forEach((p, hero) => (Object.entries(p) as [Slot, number][]).forEach(([slot, uid]) => {
    const from = save.gear.findIndex((g) => g[slot]?.uid === uid);
    if (from === hero) return;
    let next: Save;
    if (from < 0) next = equip(save, hero, uid);
    else {
      const rival = rivalOf(slot);
      if (rival) save = wearLook(save, hero, rival);
      const mine = save.gear[hero][slot], theirs = save.gear[from][slot];
      next = { ...save, gear: save.gear.map((g, i) => { if (i !== hero && i !== from) return g; const own = { ...g }, now = i === hero ? theirs : mine; if (now) own[slot] = now; else delete own[slot]; return own; }) };
    }
    if (next !== save) { save = next; done++; }
  }));
  s.outfit?.worn.forEach((w, hero) => { for (const k of LOOK_SLOTS) { const key = w[k]; if (key && save.worn?.[hero]?.[k] !== key) { save = wearLook(save, hero, k, key); done++; } } });
  s.outfit?.adorn.forEach((w, hero) => { for (const k of JEWEL_SLOTS) { const key = w[k]; if (key && save.adorn?.[hero]?.[k] !== key) { save = wearJewel(save, hero, k, key); done++; } } });
  return { save, done };
}

export function upgrade(s: Save, uid: number): Save {
  const item = [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g))].find((i) => i?.uid === uid);
  if (!item || item.lvl >= LVL_MAX || upgradeCost(item) > s.souls) return s;
  const up = (i: Item) => (i.uid === uid ? { ...i, lvl: i.lvl + 1 } : i);
  return {
    ...s, souls: s.souls - upgradeCost(item), bag: s.bag.map(up), ...(s.vault && { vault: s.vault.map(up) }),
    gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, up(i)])) as Gear),
  };
}

/**
 * Melhor equipamento que cabe: por herói, a peça que dá mais poder em cada vaga. Depois veste, também pelo poder, o chapéu
 * que ganhar do equipamento, o rosto, as costas, o colar e o anel.
 */
export function equipBest(s: Save, heroes: Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree">[]): Save {
  // a conta começa sem chapéu, costas, rosto e joias: eles são escolhidos no fim
  const builds = heroes.map((h, i): HeroBuild => ({ ...buildOf(s, h, i), look: undefined, jewels: undefined }));
  let pool = [...storedOf(s), ...s.gear.flatMap((g) => Object.values(g) as Item[])];
  const taken = new Set<string>();
  const gear = builds.map((b, hero): Gear => {
    // a relíquia que a pessoa escolheu fica: o efeito dela não aparece no número de poder
    const kept = s.gear[hero].relic;
    const reserved = new Set(s.gear.flatMap((g, i) => (i > hero && g.relic ? [g.relic.uid, g.relic.def] : [])));
    const fits = (slot: Slot) => pool.filter((i) => slotOf(i) === slot && !taken.has(i.def) && (slot !== "relic" || (!reserved.has(i.uid) && !reserved.has(i.def))));
    // vaga por vaga, a peça que deixa o herói mais forte: a habilidade dela entra na conta
    const won: Gear = {};
    for (const slot of SLOTS) {
      const own = slot === "relic" && kept ? [kept] : fits(slot);
      let top = -1;
      for (const i of own) { const p = heroPower({ ...b, gear: { ...won, [slot]: i } }); if (p > top || (p === top && itemPower(i) > itemPower(won[slot]!))) { top = p; won[slot] = i; } }
    }
    const used = Object.values(won);
    pool = pool.filter((i) => !used.includes(i));
    if (won.relic) taken.add(won.relic.def);
    return won;
  });
  const worn: Look[] = [], adorn: Worn[] = [], used = new Set<string>();
  builds.forEach((b, hero) => {
    const look: Look = {}, jewels: Worn = {};
    const power = (l: Look, j: Worn, g = gear[hero]) => heroPower({ ...b, gear: dressed(g, l, s.best), look: l, jewels: j });
    for (const slot of LOOK_SLOTS) {
      const seat = seatOf(slot), bare = { ...gear[hero] };
      if (seat) delete bare[seat];
      // o rosto e as costas não disputam com nada: qualquer peça é melhor que nenhuma, mesmo a que não muda o poder
      let top = seat ? power(look, jewels) + 1 : 0, won: LookKey | undefined;
      for (const c of COSMETICS) if (c.slot === slot && s.looks?.includes(c.key) && !used.has(c.key)) { const p = power({ ...look, [slot]: c.key }, jewels, bare); if (p >= top) { top = p; won = c.key; } }
      if (!won) continue;
      if (seat && gear[hero][seat]) pool.push(gear[hero][seat]);
      gear[hero] = bare; used.add(won); Object.assign(look, { [slot]: won });
    }
    for (const slot of JEWEL_SLOTS) {
      const won = JEWELS.filter((j) => j.slot === slot && s.jewels?.includes(j.key) && !used.has(j.key)).sort((x, y) => y.rank - x.rank || Number(s.adorn?.[hero]?.[slot] === y.key) - Number(s.adorn?.[hero]?.[slot] === x.key))[0];
      if (won) { used.add(won.key); Object.assign(jewels, { [slot]: won.key }); }
    }
    worn.push(look); adorn.push(jewels);
  });
  // o que sobrou volta para onde estava; o que saiu do time vai para o inventário
  const inBag = new Set(s.bag), vault = pool.filter((i) => !inBag.has(i));
  return { ...s, gear, bag: pool.filter((i) => inBag.has(i)), ...((s.vault || vault.length > 0) && { vault }), ...(s.looks && { worn }), ...(s.jewels && { adorn }) };
}

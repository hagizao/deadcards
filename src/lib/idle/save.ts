import { FORMATIONS, heroPower, type Formation, type HeroBuild } from "./engine";
import { COSMETICS, LOOK_SLOTS, cosmetic, lookPrice, type Look, type LookKey, type LookSlot } from "./cosmetics";
import { JEWELS, JEWEL_SLOTS, jewel, type JewelKey, type JewelSlot, type Worn } from "./jewels";
import { levelOf, pointsAt } from "./level";
import { cleanGoals, type Chest, type Daily, type Life, type Mark, type Week } from "./goals";
import { dayOf, gearOf, stockOf, type Offer } from "./shop";
import { barrier, resetCost, treeNode, validTree } from "./tree";
import { RELICS, SET_KEYS, SLOTS, itemPower, rarityRank, relicOf, scrapValue, setOf, slotOf, upgradeCost, type Gear, type Item, type SetKey, type Slot } from "./items";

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
const KEY = "cardslock-idle-1";

/** Builds que cada carta guarda. */
export const BUILDS = 3;
/** O que uma carta já viveu: experiência, em minutos de luta, o que aprendeu na árvore e as árvores guardadas. */
export type Trained = { xp: number; tree: string[]; builds?: (string[] | null)[] };
/** Troca preparada para quando a run acabar: o item que cada vaga vai usar em cada lugar. */
export type Plan = Partial<Record<Slot, number>>;
export type Save = {
  /** Uma carta e um equipamento por vaga: trocar o herói não mexe no equipamento da vaga. */
  team: string[]; gear: Gear[]; bag: Item[]; souls: number; best: number; uid: number;
  /** Quem fica em cada linha. Sem isso, um atrás do outro, com quem segura a frente na frente. */
  formation?: Formation;
  /** Cosméticos que a pessoa já achou, um de cada, e o que cada vaga veste. Ficam fora da mochila: nunca são desmanchados. */
  looks?: LookKey[]; worn?: Look[];
  /** Nível e árvore de cada carta que já lutou, pelo id dela. */
  cards?: Record<string, Trained>;
  /** Colares e anéis comprados, um de cada, e os que cada vaga usa. Também ficam fora da mochila. */
  jewels?: JewelKey[]; adorn?: Worn[];
  /** O que já foi comprado na loja de hoje. `salt` é o botão de teste, que só existe no servidor local. */
  shop?: { day: number; salt?: number; bought: string[] };
  /** Trocas esperando a run acabar, uma lista por vaga. */
  plan?: Plan[];
  /** Desmanchar sozinho o que cair abaixo desta raridade (1 a 5); sem isso, nada. */
  rule?: number;
  /** Resets de árvore já pagos, somando todas as cartas: cada um encarece o próximo. */
  resets?: number;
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

/** Save quebrado ou de um formato antigo recomeça do zero, em vez de derrubar a tela. */
export function parseSave(raw: string | null): Save {
  try {
    const s = JSON.parse(raw ?? "") as Save;
    const items = [...s.bag, ...s.gear.flatMap((g) => Object.values(g) as Item[])];
    const ok = s.gear.length === TEAM_SIZE && Array.isArray(s.team) && [s.souls, s.best, s.uid].every(Number.isFinite) && items.every((i) => DEFS.has(i.def) && Number.isFinite(itemPower(i)));
    if (!ok) return newSave();
    const f = s.formation, fine = f && FORMATIONS.includes(f.key) && (!f.order || (Array.isArray(f.order) && [...f.order].sort().join() === "0,1,2"));
    const looks = Array.isArray(s.looks) ? s.looks.filter((k) => cosmetic(k)) : [];
    // cosmético estranho some sozinho, sem levar o resto do progresso junto
    const worn = s.gear.map((_, i): Look => Object.fromEntries(LOOK_SLOTS.map((k) => [k, s.worn?.[i]?.[k]] as const).filter(([k, v]) => v && looks.includes(v) && cosmetic(v)!.slot === k)));
    // árvore que não fecha mais (o mapa mudou) devolve os pontos; a experiência fica
    const cards = Object.entries(s.cards ?? {}).slice(0, CARDS_MAX).filter(([, c]) => Number.isFinite(c?.xp) && c.xp >= 0)
      .map(([id, c]) => {
        const points = pointsAt(levelOf(c.xp)), kept = (tree: unknown) => (validTree(tree, points) ? tree : null), builds = Array.isArray(c.builds) ? Array.from({ length: BUILDS }, (_, i) => kept(c.builds![i])) : [];
        return [id, { xp: c.xp, tree: kept(c.tree) ?? [], ...(builds.some((b) => b?.length) && { builds }) }] as const;
      });
    const jewels = Array.isArray(s.jewels) ? [...new Set(s.jewels.filter((k) => jewel(k)))] : [], used = new Set<string>();
    const adorn = s.gear.map((_, i): Worn => Object.fromEntries(JEWEL_SLOTS.map((k) => [k, s.adorn?.[i]?.[k]] as const).filter(([k, v]) => v && jewels.includes(v) && jewel(v)!.slot === k && !used.has(v) && used.add(v))));
    const shop = s.shop && Number.isInteger(s.shop.day) && Array.isArray(s.shop.bought) ? { day: s.shop.day, ...(Number.isInteger(s.shop.salt) && { salt: s.shop.salt }), bought: s.shop.bought.filter((id) => typeof id === "string" && id.length < 32).slice(0, 8) } : undefined;
    const plan = s.gear.map((_, i): Plan => Object.fromEntries(SLOTS.map((k) => [k, s.plan?.[i]?.[k]] as const).filter(([k, uid]) => items.some((x) => x.uid === uid && slotOf(x) === k))));
    const rule = Number.isInteger(s.rule) && s.rule! > 0 && s.rule! < RULE_MAX + 1 ? s.rule : undefined;
    const resets = Number.isInteger(s.resets) && s.resets! > 0 && s.resets! <= RESETS_MAX ? s.resets : undefined;
    // save de antes dos níveis de mochila: começa no nível em que cabe tudo o que a pessoa já tinha
    const pack = Number.isInteger(s.pack) ? Math.min(PACK_MAX, Math.max(1, s.pack!)) : Math.min(PACK_MAX, Math.max(1, Math.ceil(s.bag.length / 10)));
    return { ...s, ...cleanGoals(s), pack, plan: tidyPlan(plan), rule, resets, jewels: jewels.length ? jewels : undefined, adorn: jewels.length ? adorn : undefined, shop, ...(s.cards && { cards: Object.fromEntries(cards) }), formation: fine ? f : undefined, ...(looks.length > 0 && { looks, worn }) };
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

/** Guarda o que caiu. O que a regra da pessoa manda desmanchar, ou o item mais fraco da mochila cheia, vira almas. */
export function addLoot(s: Save, drop: Omit<Item, "uid">): Save {
  const item = { ...drop, uid: s.uid };
  if (ruled(s, item)) return { ...s, souls: s.souls + scrapValue(item), uid: s.uid + 1 };
  const bag = [...s.bag, { ...drop, uid: s.uid }];
  let souls = s.souls;
  if (bag.length > bagRoom(s)) {
    // o que acabou de cair nunca está trancado: sempre sobra um para sair
    const worst = bag.filter((i) => !i.lock && !planned(s, i.uid)).reduce((a, b) => (itemPower(b) < itemPower(a) ? b : a));
    bag.splice(bag.indexOf(worst), 1);
    souls += scrapValue(worst);
  }
  return { ...s, bag, souls, uid: s.uid + 1 };
}

/** Guarda um cosmético. Repetido vira almas. */
export function addLook(s: Save, key: LookKey): Save {
  return s.looks?.includes(key) ? { ...s, souls: s.souls + lookPrice(cosmetic(key)!) } : { ...s, looks: [...(s.looks ?? []), key] };
}
/** Veste a peça em um herói (se outro estava com ela, sai de lá) ou, sem peça, esvazia o lugar. */
export function wearLook(s: Save, hero: number, slot: LookSlot, key?: LookKey): Save {
  if (key && (!s.looks?.includes(key) || cosmetic(key)!.slot !== slot)) return s;
  return { ...s, worn: s.gear.map((_, i): Look => {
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
export const shelf = (s: Save, now: number): Offer[] => { const day = dayOf(now); return stockOf(day, s.shop?.day === day ? s.shop.salt : 0); };
/** Por que não dá para levar: já comprou hoje, já tem a peça, mochila cheia ou faltam almas. */
export function refusal(s: Save, o: Offer): "bought" | "owned" | "full" | "poor" | null {
  if (s.shop?.bought.includes(o.id)) return "bought";
  if (o.kind === "jewel" ? s.jewels?.includes(o.key) : o.kind === "look" && s.looks?.includes(o.key)) return "owned";
  if (o.kind === "gear" && s.bag.length >= bagRoom(s)) return "full";
  return s.souls < o.price ? "poor" : null;
}
/** Compra uma oferta de hoje. Oferta de ontem, repetida ou sem almas não muda nada. */
export function buy(s: Save, id: string, now: number): Save {
  const o = shelf(s, now).find((x) => x.id === id), day = dayOf(now);
  if (!o || refusal(s, o)) return s;
  const today = s.shop?.day === day ? s.shop : { day, bought: [] }, paid: Save = { ...s, souls: s.souls - o.price, shop: { ...today, bought: [...today.bought, id] } };
  return o.kind === "jewel" ? { ...paid, jewels: [...(s.jewels ?? []), o.key] } : o.kind === "look" ? addLook(paid, o.key) : addLoot(paid, gearOf(o, s.best));
}
/** Botão de teste: outro estoque para o mesmo dia. */
/** Botão de teste: todos os cosméticos e joias, a mochila no último nível e um Eternus de cada equipamento até a mochila encher. Nada do que a pessoa tem sai. */
export function unlockAll(s: Save): Save {
  const have = new Set([...s.bag, ...s.gear.flatMap((g) => Object.values(g) as Item[])].filter((i) => i.rarity === "eternus").map((i) => i.def));
  const more = [...DEFS].filter((def) => !have.has(def)).slice(0, Math.max(0, packRoom(PACK_MAX) - s.bag.length)).map((def, i): Item => ({ uid: s.uid + i, def, rarity: "eternus", wave: Math.max(1, s.best), lvl: 0 }));
  return { ...s, pack: PACK_MAX, looks: COSMETICS.map((c) => c.key), jewels: JEWELS.map((j) => j.key), bag: [...s.bag, ...more], uid: s.uid + more.length };
}
export const restock = (s: Save, now: number): Save => { const day = dayOf(now); return { ...s, shop: { day, salt: (s.shop?.day === day ? s.shop.salt ?? 0 : 0) + 1, bought: [] } }; };

export const trainedOf = (s: Save, card: string): Trained => s.cards?.[card] ?? { xp: 0, tree: [] };
/** Experiência igual para todas as cartas do time, de pé ou caídas. */
export function addXp(s: Save, ids: string[], n: number): Save {
  const cards = { ...s.cards };
  for (const id of ids) { const now = trainedOf(s, id); cards[id] = { ...now, xp: now.xp + n }; }
  return { ...s, cards };
}
/** Uma vaga pronta para lutar: a carta com o equipamento, os cosméticos, o nível e a árvore dela. */
export const buildOf = (s: Save, info: Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree">, i: number): HeroBuild => {
  const { xp, tree } = trainedOf(s, info.id);
  return { ...info, gear: s.gear[i], look: s.worn?.[i], jewels: s.adorn?.[i], level: levelOf(xp), tree };
};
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
  const item = s.bag.find((i) => i.uid === uid);
  if (!item || relicTaken(s, hero, item)) return s;
  const slot = slotOf(item);
  const old = s.gear[hero][slot];
  const bag = s.bag.filter((i) => i !== item);
  if (old) bag.push(old);
  return { ...s, bag, gear: s.gear.map((g, i) => (i === hero ? { ...g, [slot]: item } : g)) };
}

export function unequip(s: Save, hero: number, slot: Slot): Save {
  const item = s.gear[hero][slot];
  if (!item) return s;
  const gear = { ...s.gear[hero] };
  delete gear[slot];
  return { ...s, bag: [...s.bag, item], gear: s.gear.map((g, i) => (i === hero ? gear : g)) };
}

export function scrap(s: Save, uids: number[]): Save {
  const gone = s.bag.filter((i) => !i.lock && uids.includes(i.uid));
  return { ...s, ...(s.plan && { plan: tidyPlan(s.plan.map((p) => Object.fromEntries(Object.entries(p).filter(([, uid]) => !gone.some((i) => i.uid === uid))))) }), bag: s.bag.filter((i) => !gone.includes(i)), souls: s.souls + gone.reduce((a, i) => a + scrapValue(i), 0) };
}

export const toggleLock = (s: Save, uid: number): Save => {
  const flip = (i: Item): Item => { if (i.uid !== uid) return i; const { lock, ...rest } = i; return lock ? rest : { ...rest, lock: true }; };
  return { ...s, bag: s.bag.map(flip), gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, flip(i)])) as Gear) };
};

/** Prepara a troca de um lugar para quando a run acabar, ou desfaz a que já estava lá. */
export function planSwap(s: Save, hero: number, slot: Slot, uid: number): Save {
  const plan = s.gear.map((_, i): Plan => {
    // o mesmo item não pode estar prometido para dois heróis
    const own = Object.fromEntries(Object.entries(s.plan?.[i] ?? {}).filter(([, u]) => u !== uid)) as Plan;
    return i === hero && s.plan?.[i]?.[slot] !== uid ? { ...own, [slot]: uid } : own;
  });
  return { ...s, plan: tidyPlan(plan) };
}
/** Prepara, de uma vez, o que "equipar os melhores" faria. */
export function planBest(s: Save, heroes: Parameters<typeof equipBest>[1]): Save {
  const best = equipBest(s, heroes);
  return { ...s, plan: tidyPlan(best.gear.map((g, i): Plan => Object.fromEntries(SLOTS.filter((k) => g[k] && g[k].uid !== s.gear[i][k]?.uid).map((k) => [k, g[k]!.uid])))) };
}
/** A run acabou: faz as trocas preparadas. O item pode estar na mochila ou com outro herói, que fica com o que saiu. */
export function applyPlan(s: Save): { save: Save; done: number } {
  if (!s.plan) return { save: s, done: 0 };
  let save: Save = { ...s, plan: undefined }, done = 0;
  s.plan?.forEach((p, hero) => (Object.entries(p) as [Slot, number][]).forEach(([slot, uid]) => {
    const from = save.gear.findIndex((g) => g[slot]?.uid === uid);
    if (from === hero) return;
    let next: Save;
    if (from < 0) next = equip(save, hero, uid);
    else {
      const mine = save.gear[hero][slot], theirs = save.gear[from][slot];
      next = { ...save, gear: save.gear.map((g, i) => { if (i !== hero && i !== from) return g; const own = { ...g }, now = i === hero ? theirs : mine; if (now) own[slot] = now; else delete own[slot]; return own; }) };
    }
    if (next !== save) { save = next; done++; }
  }));
  return { save, done };
}

export function upgrade(s: Save, uid: number): Save {
  const item = [...s.bag, ...s.gear.flatMap((g) => Object.values(g))].find((i) => i?.uid === uid);
  if (!item || upgradeCost(item) > s.souls) return s;
  const up = (i: Item) => (i.uid === uid ? { ...i, lvl: i.lvl + 1 } : i);
  return {
    ...s, souls: s.souls - upgradeCost(item), bag: s.bag.map(up),
    gear: s.gear.map((g) => Object.fromEntries(Object.entries(g).map(([k, i]) => [k, up(i)])) as Gear),
  };
}

/**
 * Melhor equipamento que cabe: por herói, compara "o mais forte em cada espaço" com cada conjunto de 3 peças fechado
 * (o bônus de conjunto entra na conta do poder) e fica com o que der mais poder.
 */
export function equipBest(s: Save, heroes: Omit<HeroBuild, "gear" | "look" | "jewels" | "level" | "tree">[]): Save {
  const builds = heroes.map((h, i) => buildOf(s, h, i));
  let pool = [...s.bag, ...s.gear.flatMap((g) => Object.values(g) as Item[])];
  const taken = new Set<string>();
  const gear = builds.map((b, hero): Gear => {
    // a relíquia que a pessoa escolheu fica: o efeito dela não aparece no número de poder
    const kept = s.gear[hero].relic;
    const reserved = new Set(s.gear.flatMap((g, i) => (i > hero && g.relic ? [g.relic.uid, g.relic.def] : [])));
    const best = (slot: Slot, set?: SetKey) =>
      pool.filter((i) => slotOf(i) === slot && (!set || setOf(i) === set) && !taken.has(i.def) && (slot !== "relic" || (!reserved.has(i.uid) && !reserved.has(i.def)))).sort((x, y) => itemPower(y) - itemPower(x))[0];
    const relic = kept ?? best("relic");
    const options = [undefined, ...SET_KEYS].flatMap((set) => {
      const full = SLOTS.slice(0, 4).map((k) => [k, best(k, set)] as const);
      if (!set) return [full];
      if (full.filter(([, i]) => i).length < 3) return [];
      // uma das quatro peças pode ser de fora do conjunto
      return [full.map(([k, i]) => [k, i ?? best(k)] as const), ...full.filter(([, i]) => i).map(([free]) => full.map(([k, i]) => [k, k === free ? best(k) : i ?? best(k)] as const))];
    });
    const made = options.map((o): Gear => Object.fromEntries([...o, ["relic", relic] as const].filter(([, i]) => i)));
    const won = made.reduce((a, g) => (heroPower({ ...b, gear: g }) > heroPower({ ...b, gear: a }) ? g : a));
    const used = Object.values(won);
    pool = pool.filter((i) => !used.includes(i));
    if (won.relic) taken.add(won.relic.def);
    return won;
  });
  return { ...s, gear, bag: pool };
}

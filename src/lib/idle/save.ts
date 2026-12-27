import { FORMATIONS, heroPower, type Formation, type HeroBuild } from "./engine";
import { LOOK_SLOTS, cosmetic, lookPrice, type Look, type LookKey, type LookSlot } from "./cosmetics";
import { levelOf, pointsAt } from "./level";
import { barrier, resetCost, treeNode, validTree } from "./tree";
import { RELICS, SET_KEYS, SLOTS, itemPower, relicOf, scrapValue, setOf, slotOf, upgradeCost, type Gear, type Item, type SetKey, type Slot } from "./items";

/** Progresso do jogo. Fica sempre neste navegador e, com login, também na conta (sync.ts e src/idle.ts). */
export const TEAM_SIZE = 3;
export const BAG_MAX = 40;
const KEY = "cardslock-idle-1";

/** O que uma carta já viveu: experiência, em minutos de luta, e o que aprendeu na árvore. */
export type Trained = { xp: number; tree: string[] };
export type Save = {
  /** Uma carta e um equipamento por vaga: trocar o herói não mexe no equipamento da vaga. */
  team: string[]; gear: Gear[]; bag: Item[]; souls: number; best: number; uid: number;
  /** Quem fica em cada linha. Sem isso, um atrás do outro, com quem segura a frente na frente. */
  formation?: Formation;
  /** Cosméticos que a pessoa já achou, um de cada, e o que cada vaga veste. Ficam fora da mochila: nunca são desmanchados. */
  looks?: LookKey[]; worn?: Look[];
  /** Nível e árvore de cada carta que já lutou, pelo id dela. */
  cards?: Record<string, Trained>;
};

export const newSave = (): Save => ({ team: [], gear: [{}, {}, {}], bag: [], souls: 0, best: 0, uid: 1 });

/** Cartas com nível guardado: folga sobre o total que o site tem. */
const CARDS_MAX = 2000;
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
      .map(([id, c]) => [id, { xp: c.xp, tree: validTree(c.tree, pointsAt(levelOf(c.xp))) ? c.tree : [] }] as const);
    return { ...s, ...(s.cards && { cards: Object.fromEntries(cards) }), formation: fine ? f : undefined, ...(looks.length > 0 && { looks, worn }) };
  } catch { return newSave(); }
}
export const loadSave = () => { try { return parseSave(localStorage.getItem(KEY)); } catch { return newSave(); } };
export const storeSave = (s: Save) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem storage: vale só até fechar */ } };

// a luta em andamento fica separada do progresso: se não servir mais, só ela se perde
const RUN_KEY = "cardslock-idle-run-1";
export const loadRun = <T>(): T | null => { try { return JSON.parse(localStorage.getItem(RUN_KEY) ?? "null") as T | null; } catch { return null; } };
export const storeRun = (run: unknown) => { try { if (run) localStorage.setItem(RUN_KEY, JSON.stringify(run)); else localStorage.removeItem(RUN_KEY); } catch { /* sem storage: vale só até fechar */ } };

/** Guarda o que caiu. Com a mochila cheia, o item mais fraco vira almas. */
export function addLoot(s: Save, drop: Omit<Item, "uid">): Save {
  const bag = [...s.bag, { ...drop, uid: s.uid }];
  let souls = s.souls;
  if (bag.length > BAG_MAX) {
    const worst = bag.reduce((a, b) => (itemPower(b) < itemPower(a) ? b : a));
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

export const trainedOf = (s: Save, card: string): Trained => s.cards?.[card] ?? { xp: 0, tree: [] };
/** Experiência igual para todas as cartas do time, de pé ou caídas. */
export function addXp(s: Save, ids: string[], n: number): Save {
  const cards = { ...s.cards };
  for (const id of ids) { const now = trainedOf(s, id); cards[id] = { ...now, xp: now.xp + n }; }
  return { ...s, cards };
}
/** Uma vaga pronta para lutar: a carta com o equipamento, os cosméticos, o nível e a árvore dela. */
export const buildOf = (s: Save, info: Omit<HeroBuild, "gear" | "look" | "level" | "tree">, i: number): HeroBuild => {
  const { xp, tree } = trainedOf(s, info.id);
  return { ...info, gear: s.gear[i], look: s.worn?.[i], level: levelOf(xp), tree };
};
export function learn(s: Save, card: string, id: string): Save {
  const now = trainedOf(s, card), node = treeNode(id);
  if (!node || barrier(now.tree, node, pointsAt(levelOf(now.xp)))) return s;
  return { ...s, cards: { ...s.cards, [card]: { ...now, tree: [...now.tree, id] } } };
}
export function forget(s: Save, card: string): Save {
  const now = trainedOf(s, card), cost = resetCost(now.tree, levelOf(now.xp));
  return !now.tree.length || cost > s.souls ? s : { ...s, souls: s.souls - cost, cards: { ...s.cards, [card]: { ...now, tree: [] } } };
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
  const gone = s.bag.filter((i) => uids.includes(i.uid));
  return { ...s, bag: s.bag.filter((i) => !gone.includes(i)), souls: s.souls + gone.reduce((a, i) => a + scrapValue(i), 0) };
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
export function equipBest(s: Save, heroes: Omit<HeroBuild, "gear" | "look" | "level" | "tree">[]): Save {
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

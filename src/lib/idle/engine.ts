import type { Stats } from "../types";
import { DRILL_MAX, LAST_LEGS, LEGEND_N, MEND_HITS, PIANO_HIT, RELIC_N, STACK_MAX, VOLLEY, legendsOf, type PieceKey, gearBonus, pick, rand, randInt, relicOf, rollBossLoot, rollItem, type BossRank, type Gear, type Item, type RelicKey, type Rng, depth, type BossKey } from "./items";
import { type Hunt, BLOWS, BOSS_PLAN, CAPTAIN, FAMILIES, RARES, RARE_KEYS, RARE_VISIT, RETURNS, TIERS, camp, hostOf, isBig, isBlow, isRare, planOf, topTier, traitsOf, type Blow, type FamilyKey, type FoeSkill, type OldSkill, type Tier, type RareKey } from "./foes";
import { ACTS_AT, BOSS_EVERY, ENDLESS, LAP, LEG, PARK, PLACES, curveAt, hitAt, luckAt, stageOf, xpAtPlace, type Place, type SceneKey } from "./places";
import { addPerks, perksOf, rollCosmetic, skillWorth, type Look, type LookKey, type Perks } from "./cosmetics";
import { CLOCK, COMBO, JEWEL_WORTH, LOW, REST, jewelsOf, rollJewel, type Jewel, type JewelKey, type What, type When, type Worn } from "./jewels";
import { FOE_XP, strength, waveXp } from "./level";
import { GIFT_N, powersOf, type Gift, type Trick } from "./powers";
import { TALENT_WORTH, mastery, talentsOf, treePerks, type Arm, type Talent } from "./tree";
import { SPECIALS, SPECIAL_TICKS, type Form, type Special } from "./specials";

/**
 * Motor da luta do jogo idle. Não sabe de tela nem de relógio: `step` avança um décimo de segundo.
 * Com a mesma semente, o mesmo time e a mesma onda inicial, a luta sai sempre igual.
 */

export const TICKS_PER_SECOND = 10;
/** Largura do campo; a tela converte para os pixels dela. */
export const FIELD = 320;

export type HeroBuild = { id: string; name: string; position: string; stats: Stats; gear: Gear; /** Cosméticos vestidos: mudam o boneco e dão um poder pequeno. */ look?: Look; /** Colar e anel. */ jewels?: Worn; /** Nível da carta e o que ela aprendeu na árvore. */ level?: number; tree?: string[]; /** Sementes de recomeço da conta. */ seeds?: number; /** Herói do Deadlock da carta: decide o que o especial faz. */ hero?: string };
export { SCENES, type SceneKey } from "./places";

export type Unit = {
  id: number; side: "hero" | "enemy"; kind: string; boss: boolean;
  x: number; home: number; row: number;
  /** Linha da formação, contada da frente, e lado dentro dela: -1 e 1 quando são dois, 0 quando está sozinho. */
  line: number; lane: number; /** Entre dois na mesma linha, qual ele mira agora. */ flip: number;
  hp: number; maxHp: number; shield: number; maxShield: number;
  atk: number; crit: number; dodge: number; every: number; cd: number;
  range: number; melee: boolean; splash: boolean; speed: number; taken: number;
  ability: number; /** No meio do pulo até o inimigo. */ dashing?: boolean; /** Décimos em que o corpo aguenta mais, do pulo até a ult sair. */ brace?: number; /** Décimos com a ult pronta, esperando a vez. */ held?: number; stun: number; immortal: number; hidden: number; moving: boolean;
  dead: boolean;
  /** Só heróis: quantas vezes caiu e quantas ondas vencidas faltam para voltar. */
  falls: number; /** Décimos de segundo que faltam para voltar. */ back: number;
  slot: number; role: string; pool: number; relic: RelicKey | null; /** Habilidades próprias das peças que veste. */ gifts?: Gift[]; /** Poderes das peças lendárias que veste, quantos golpes seguidos deu no mesmo alvo e em qual. */ legends?: PieceKey[]; drill?: number; drillAt?: number;
  hits: number; relicCd: number; used: boolean; stack: number;
  hero: string; /** Décimos atacando mais rápido. */ fury: number;
  /** Décimos batendo mais fraco. */
  weak: number;
  /** Pedra, sono, coelho ou proteção, e por quantos décimos. */
  form: Form | ""; formFor: number;
  /** Só heróis: força do especial, da cura e pressa do especial, que vêm dos atributos da carta. */
  magic: number; care: number; tempo: number;
  /** Quem está na mira: o herói fica no mesmo alvo até ele cair ou surgir algo mais urgente. */
  aim: number;
  /** Décimos com a cura pela metade. */
  sore: number;
  /** Só heróis: décimos provocando, com todo inimigo mirando nele, e quem ele procura quando uma joia muda a mira. */
  bait: number; seek?: Seek;
  /** Só inimigos: quem ele caça em vez da linha da frente. */
  hunt?: Hunt; /** Curandeiro do bando. */ medic?: boolean; /** Parte da vida que recupera a cada golpe que acerta. */ leech?: number;
  /** Só os Patronos: em que décimo da luta começou a segunda vida. */ reborn?: number;
  /** Só heróis: o que os cosméticos dão. */
  perks?: Perks;
  /** Só heróis: habilidades da árvore que mudam a luta, e o estado delas. */
  talents?: Talent[];
  /** Joias que usa, até quando cada uma descansa e quantos ataques já deu. */
  jewels?: Jewel[]; /** O que age quando algo acontece: as joias e as habilidades das peças. */ tricks?: Trick[]; rests?: Record<string, number>; swings?: number;
  /** Abates que contam para o Canhão de Vidro e o bônus de força ganho durante a run. */
  fed?: number; boon?: number; /** Ataques, para as Sapatilhas Elétricas, e especiais, para a Carga Extra. */ zaps?: number; casts?: number; /** Onda em que o Kevlar já deu escudo. */ vestAt?: number;
  /** Último décimo em que levou dano e a onda em que o Último Rito e a Alma Penada voltam a valer. */
  hitAt?: number; riteAt?: number; ghostAt?: number;
  /** Décimo em que a Alma Penada levanta. */
  wakes?: number;
  /** Força da repetição do especial. */
  soft?: number;
  /** Só inimigos: marcas da Exposição, cada uma aumenta o dano que ele leva. */
  marks?: number;
  /** Só inimigos. */
  /** Só chefões: quantos golpes da lista ele já usa. */
  knows?: number;
  /** Só o chefão do local: quanto ele ainda pode perder de vida agora. */
  room?: number;
  tier: Tier; /** Golpe da família ou do chefão. */ skill: FoeSkill | "";
  /** Golpe sendo preparado: quanto falta e quanto dura o preparo. */
  cast: FoeSkill | ""; charge: number; chargeMax: number;
  /** Chefão: em que parte da luta está e por quantos décimos ficou exposto, sem escudo. */
  stage: number; open: number;
};

export type SimEvent =
  | { t: "taunt"; id: number }
  | { t: "attack"; from: number; to: number; melee: boolean; splash: boolean }
  | { t: "damage"; to: number; n: number; crit: boolean; side: "hero" | "enemy" }
  | { t: "heal" | "ward"; to: number; n: number }
  | { t: "dash"; id: number }
  | { t: "ability"; id: number; /** Quem leva o golpe forte. */ to: number }
  | { t: "die" | "dodge" | "revive" | "immortal" | "eat" | "echo" | "vanish" | "return"; id: number }
  /** Inimigo: começa a preparar, solta, é interrompido, explode ao morrer, levanta de novo, perde o escudo e muda de fase. */
  | { t: "windup" | "skill"; id: number; skill: FoeSkill; to: number[] }
  | { t: "interrupt" | "burst" | "rise" | "exposed" | "stage" | "rebirth"; id: number }
  | { t: "rare"; id: number; kind: RareKey }
  | { t: "crows"; from: number; to: number }
  | { t: "piano" | "urn" | "omen" | "clear" | "wipe" | "enrage" }
  /** Chefão, capitão ou visitante: o tipo de quem entrou. */
  | { t: "boss"; boss: string }
  /** O chefão final caiu: o próximo local abriu, ou a caçada da semana foi vencida. */
  | { t: "cleared"; place: number }
  /** O rato de cartola levou almas da run. */
  | { t: "theft"; id: number; n: number }
  | { t: "loot"; item: Omit<Item, "uid"> }
  | { t: "cosmetic"; key: LookKey }
  | { t: "jewel"; key: JewelKey }
  /** Golpe de uma habilidade que salta de um para outro. */
  | { t: "arc"; from: number; to: number; /** O que causou: um poder da árvore ou uma joia. */ talent: Talent | "jewel" }
  /** Experiência da onda, para os três; e uma carta que subiu de nível. */
  | { t: "xp"; n: number; /** Até que nível o herói leva tudo. */ full: number }
  | { t: "level"; slot: number; level: number }
  | { t: "souls"; n: number; id: number };

/** O que cada vaga fez na luta. Dano só conta o que tirou vida ou escudo; cura inclui o escudo que ela dá. */
export type Tally = { dealt: number; healed: number; taken: number; kills: number };

export type Phase = "walk" | "fight" | "dead";
export type Sim = {
  rng: Rng; tick: number;
  /** Local da jornada, onda dentro dele, a onda da curva de dificuldade e quantas ondas a run já começou. */
  place: number; wave: number; curve: number; entered: number; /** Até que onda da curva os prêmios valem, no chefão da semana. */ cap?: number;
  /** Onda do próximo chefão ou capitão, e quantos já caíram nesta run. */
  bossAt: number; beaten: number;
  /** Vencido o local, repete em vez de seguir viagem. */
  stay?: boolean; /** Venceu o chefão da semana. */ won?: boolean;
  phase: Phase; timer: number; fightTicks: number; units: Unit[]; events: SimEvent[]; nextId: number; urn: number; macro: number;
  /** Sorte dos cosméticos, separada da luta: ter ou não ter cosmético no jogo não muda nenhum golpe. */
  luck?: Rng; /** Sorteio das joias, também à parte. */ gem?: Rng;
  /** Placar por vaga. Falta em lutas guardadas antes dele existir. */
  tally?: Tally[];
  /** Último acampamento da onda que já entrou na tela. */
  camp?: number;
  /** Golpes de um especial que ainda vão chegar. */
  due?: { at: number; from: number; to: number; mult: number }[];
  /** Golpes de inimigo que ainda vão cair: poça, raio e foguetes. */
  burn?: { at: number; to: number; n: number }[];
  /** Fogo do Queima-Espírito que ainda vai arder. */
  embers?: { at: number; from: number; to: number; n: number }[];
};

export const BOSS_GAP = [6, 12] as const;
const WALK_TICKS = 20;
/** Passo de quem corre para o lugar: o herói entre um alvo e outro, e o acampamento que ainda não chegou na briga. */
/** Onde a luta acontece: todo inimigo vem até `foe`, mesmo o que atira de longe, e quem luta de perto não passa de `hero`. Sem isso o time atravessava o mapa atrás de quem parava na borda. */
const MIDDLE = { foe: 212, hero: 200, /** Até onde dá para soltar a ult em quem ainda vem. */ reach: 310 };
const HERO_PACE = 7, RUSH = { away: 16, near: 1.8, stop: 70, /** Quem caça a retaguarda. */ hunt: 2.4 };
const ROLE_ORDER = ["Frontline", "Flex", "OffCarry", "Carry", "Suporte"];
/** Como o time entra: quantos em cada linha, da frente para trás. */
export const FORMATIONS = ["1-1-1", "2-1", "1-2"] as const;
export type FormationKey = (typeof FORMATIONS)[number];
/** `order` são as vagas da frente para trás; sem ela, quem segura a frente vai na frente. */
export type Formation = { key: FormationKey; order?: number[] };
type Seat = { x: number; row: number; line: number; lane: number };
export const SEATS: Record<FormationKey, Seat[]> = {
  "1-1-1": [{ x: 104, row: 1, line: 0, lane: 0 }, { x: 86, row: 2, line: 1, lane: 0 }, { x: 34, row: 0, line: 2, lane: 0 }],
  "2-1": [{ x: 90, row: 0, line: 0, lane: -1 }, { x: 110, row: 2, line: 0, lane: 1 }, { x: 50, row: 1, line: 1, lane: 0 }],
  "1-2": [{ x: 104, row: 1, line: 0, lane: 0 }, { x: 44, row: 0, line: 1, lane: -1 }, { x: 72, row: 2, line: 1, lane: 1 }],
};
export const orderOf = (team: { position: string }[], f?: Formation): number[] => (f?.order?.length === team.length ? f.order : team.map((_, i) => i).sort((a, z) => ROLE_ORDER.indexOf(team[a].position) - ROLE_ORDER.indexOf(team[z].position)));
/** Ondas vencidas sem ele até o herói voltar; cada nova queda custa uma a mais. */
/** Décimos até o herói caído voltar: 20 segundos na primeira queda da run e mais 2 a cada outra, até 30. */
export const RETURN = { first: 200, more: 20, max: 300 };
/** Quanto do dano ainda passa em quem ficou de pé, para cada companheiro caído: dá para segurar até ele voltar. */
const LAST_STAND = 0.6;
const URN_SIZE = 8;
/** Distância entre as levas de uma onda, em vagas de 20 px. */
const PACK_GAP = 13;
const ENRAGE_TICKS = 200 * TICKS_PER_SECOND;

/** Atributo que a vaga mais cobra: nela, ele pesa mais. A formação vai mexer aqui. */
export const FAVOR: Record<string, keyof Stats> = { Frontline: "CON", Flex: "MOV", OffCarry: "POL", Carry: "MIR", Suporte: "SUP" };
/** Nota da carta mediana: nela, o atributo vale 1. */
const MEDIAN = 84;

/**
 * O que só a função dá ao time enquanto está de pé. Não soma: dois Suportes valem um comando, dois Frontlines um abrigo.
 * É isto que faz o time variado render mais que três iguais.
 */
export const AID = {
  /** Suporte: quanto a mais os companheiros ferem. */ command: 0.5,
  /** Frontline: quanto a menos os companheiros levam, e por quantos décimos o especial dele provoca. */ shelter: 0.45, taunt: 25,
  /** Flex: a proteção menor dele, que só vale sem um Frontline em pé. */ cover: 0.25,
  /** Quem segura a primeira linha da formação: quanto a menos o golpe tira dele. Sem isto, o tanque rendia mais escondido atrás do Carry. */ hold: { Frontline: 0.55, Flex: 0.4 } as Record<string, number>,
  /** A cada segundo de luta, em parte da vida: o Frontline recupera a dele, e o Suporte a do time inteiro. */ recover: 0.012, tend: 0.008,
};
/** Quem uma joia faz o herói procurar: o mais distante, o de mais vida ou o quase caído. */
export type Seek = "far" | "strong" | "weak";

type RoleMod = { hp: number; atk: number; every: number; range: number; melee?: boolean; splash?: boolean; taken?: number; /** Quanto da vida um golpe tira, no máximo: é o que faz do Frontline um tanque quando os inimigos já batem mais do que qualquer vida aguenta. */ brunt: number };
const ROLES: Record<string, RoleMod> = {
  Frontline: { hp: 2, atk: 0.8, every: 11, range: 26, melee: true, taken: 0.8, brunt: 0.3 },
  Flex: { hp: 1.7, atk: 1, every: 8, range: 26, melee: true, taken: 0.8, brunt: 0.38 },
  OffCarry: { hp: 1.2, atk: 0.97, every: 12, range: 230, splash: true, brunt: 0.6 },
  Carry: { hp: 0.75, atk: 1.05, every: 9, range: 240, brunt: 0.9 },
  Suporte: { hp: 1.1, atk: 0.75, every: 11, range: 210, brunt: 0.5 },
};
/** De quanto em quanto tempo sai o especial, em décimos. */
export const cooldown = (h: { hero: string; tempo?: number }) => Math.round((SPECIALS[h.hero]?.every ?? SPECIAL_TICKS) / (h.tempo || 1));
/** Quanto do especial já carregou, de 0 a 1. */
export const charged = (h: Unit) => Math.max(0, Math.min(1, 1 - Math.max(0, h.ability - CAST_TICKS) / Math.max(1, cooldown(h) - CAST_TICKS)));
/** Preparo do especial: nesse tempo o herói não dá ataque comum e ninguém mais começa o seu. */
const CAST_TICKS = 13;
/** Depois do especial, o corpo termina o movimento antes de voltar a atacar. */
const REST_TICKS = 8;
/** Quanto do descanso de um segura o especial do próximo: menos que o descanso inteiro, para a fila andar. */
const QUEUE_TICKS = 4;
/**
 * Com o especial pronto, quem luta de perto dá um pulo até o inimigo: passos por décimo e a distância em que ele já pode começar.
 * `guard` é a parte do dano que passa do pulo até o golpe sair: chegando na frente do time, ele apanhava sozinho. */
const DASH = { pace: 26, near: 90, guard: 0.5, for: 30 };
/** Cura de especial que sobra vira escudo, até esta parte da vida. */
const SPARE_SHIELD = 0.25;
/** Até onde quem luta de perto atira antes de chegar no inimigo. */
const SHOT_RANGE = 150;
/** Ult que só cura ou apressa o time: não espera a vez de ninguém nem segura a dos outros, e sai mesmo sem inimigo à vista. */
export const soothes = (h: Pick<Unit, "hero" | "role">) => { const s = SPECIALS[h.hero] ?? PLAIN[h.role]; return !!s?.heal && !s.all && !s.one && !s.stun; };
const casting = (h: Unit) => !soothes(h) && (!!h.dashing || h.ability < CAST_TICKS || h.ability > cooldown(h) - QUEUE_TICKS);

// a dificuldade sobe devagar: um time sem nenhum item aguenta mais de uma hora
// lá pela onda 450 a vida dos inimigos passa a subir mais que a força dos itens: sem isso, quem chegasse lá não caía nunca mais e as almas disparavam
/** Vida a mais dos inimigos, que cresce até a onda 300 da curva: acompanha a habilidade própria dos itens, para a jornada não encurtar. Chefão de local não ganha: ele bate mais forte (`DUEL.atk`), senão a luta passa de um minuto. */
const ARMED = (wave: number) => 1 + Math.min(1, wave / 300);
export const hpAt = (wave: number) => ARMED(wave) * 1.25 * Math.pow(1.05, depth(wave)) * Math.pow(1.1, Math.max(0, depth(wave) - DEEP));
const DEEP = 40;
const soulsAt = (wave: number) => Math.pow(1.07, depth(wave));

/** A onda que conta para o cenário. No infinito, andando depois do chefão o time já está no lugar seguinte. */
const nowAt = (sim: Sim) => (sim.place === ENDLESS && sim.phase === "walk" ? sim.wave + 1 : sim.wave);
/** A onda da curva que vale para os prêmios: o chefão da semana abre para todos, mas não dá item nem alma além do que a pessoa já alcançou. */
const earned = (sim: Sim) => Math.min(sim.curve, sim.cap ?? Infinity);
const stage = (sim: Sim): Place => stageOf(sim.place, nowAt(sim));
export const sceneOf = (sim: Sim): SceneKey => stage(sim).scene;
/** Ondas marcadas do local, em que vem o chefão dele. */
export const bigEvery = (place: number) => (PLACES[place].hunt ? PLACES[place].waves : place === ENDLESS ? LEG : BOSS_EVERY);
export const isBigWave = (place: number, wave: number) => wave > 0 && wave % bigEvery(place) === 0;
/** O ato do cenário, de 0 a 2: avança a cada trecho e volta ao começo depois do chefão do local. */
export const actOf = (sim: Sim) => { const every = bigEvery(sim.place), k = (Math.max(0, nowAt(sim) - 1) % every) / every; return ACTS_AT.filter((at) => k >= at).length; };
/** O chefão do local que aparece nesta onda marcada. */
export function bigBoss(place: number, wave: number): BossKey {
  // no último local os chefões vencidos voltam, um por vez, até o Rei
  if (place === PARK && wave < PLACES[PARK].waves) return RETURNS[(wave / BOSS_EVERY - 1) % RETURNS.length];
  const { boss } = stageOf(place, wave);
  // os dois Patronos se revezam no fim de cada volta do infinito
  return place === ENDLESS && boss === "king" && Math.ceil(wave / LAP) % 2 === 0 ? "mother" : boss;
}
/** De quem é a arena em cena: só na luta com o chefão do local e na caminhada até ela. */
export const lairOf = (sim: Sim) => (omenNow(sim) && isBigWave(sim.place, sim.bossAt) ? bigBoss(sim.place, sim.bossAt) : undefined);
/** Marca quem vem a seguir: um capitão entre 6 e 12 ondas à frente ou, se o chefão do local já está perto, ele. */
export function nextBoss(sim: Sim) {
  const every = bigEvery(sim.place), mark = (Math.floor(sim.wave / every) + 1) * every, at = sim.wave + randInt(sim.rng, ...BOSS_GAP);
  sim.bossAt = at > mark - 4 ? mark : at;
}

const blank = { line: 0, lane: 0, flip: 0, falls: 0, back: 0, shield: 0, maxShield: 0, crit: 0, dodge: 0, taken: 1, ability: 0, stun: 0, immortal: 0, hidden: 0, moving: false, dead: false, splash: false, boss: false, slot: -1, role: "", pool: 0, relic: null, hits: 0, relicCd: 0, used: false, stack: 0, hero: "", fury: 0, weak: 0, bait: 0, form: "" as const, formFor: 0, magic: 0, care: 0, tempo: 1, aim: 0, sore: 0, tier: 1 as Tier, skill: "" as const, cast: "" as const, charge: 0, chargeMax: 0, stage: 0, open: 0 };

/**
 * O que cada atributo da carta faz na luta (não é o OVR que conta):
 * Consistência é a vida, Mira o dano e o crítico do ataque comum, Movimentação o ritmo e a esquiva,
 * Pool de heróis a força do especial, Macro a volta mais cedo do especial e as almas, Suporte a cura e o escudo.
 */
export function heroUnit(b: HeroBuild): Omit<Unit, "id" | "home" | "x" | "row"> {
  const role = ROLES[b.position] ?? ROLES.Flex;
  // o expoente separa as cartas: 95 e 75 no mesmo atributo jogam bem diferente, ainda mais na vaga que o cobra
  const s = (k: keyof Stats, e: number) => Math.pow(Math.max(20, Number(b.stats[k]) || 0) / MEDIAN, e + (FAVOR[b.position] === k ? 1 : 0));
  const gear = gearBonus(b.gear), powers = powersOf(b.gear), perks = addPerks(addPerks(perksOf(b.look), treePerks(b.tree)), powers.perks), talents = talentsOf(b.tree), jewels = jewelsOf(b.jewels), legends = legendsOf(b.gear), level = strength(b.level ?? 1, b.seeds), up = (k: keyof Perks) => 1 + (perks[k] ?? 0), apt = (arm: Arm) => 1 + mastery(b.tree, arm);
  // o preço dos poderes finais
  const pay = (k: Talent, cut: number) => (talents.includes(k) ? 1 - cut : 1), late = pay("interest", 0.1) * level;
  const relic = relicOf(b.gear.relic);
  const maxHp = Math.round((400 * s("CON", 2) + gear.hp) * role.hp * up("hp") * apt("CON") * level * pay("glass", 0.25) * pay("shadow", 0.05) * pay("rite", 0.05) * pay("ghost", 0.05));
  return {
    ...blank, side: "hero", kind: "hero", role: b.position, hero: b.hero ?? "",
    hp: maxHp, maxHp, atk: (7.3 * s("MIR", 1.6) + gear.atk) * role.atk * up("atk") * apt("MIR") * late * pay("ricochet", 0.1) * pay("restless", 0.05) * pay("barrier", 0.05),
    magic: (7.3 * s("POL", 1.8) + gear.atk) * up("magic") * apt("POL") * late * pay("overflow", 0.15) * (relic === "mysticBurst" ? 1 + RELIC_N.mysticBurst : 1), care: (7.3 * s("SUP", 1.8) + gear.atk) * up("care") * apt("SUP") * late, tempo: s("MAC", 0.8) * up("tempo") * apt("MAC") * pay("echo", 0.2), perks, talents, jewels, legends, tricks: [...jewels, ...powers.tricks], gifts: powers.gifts,
    crit: 0.06 * s("MIR", 2) + gear.crit + (perks.crit ?? 0),
    dodge: Math.min(0.45, 0.05 * s("MOV", 3) + gear.dodge + (perks.dodge ?? 0) + (relic === "crowFeather" ? 0.08 : 0)),
    every: role.every / ((0.4 + 0.6 * s("MOV", 1.4) + gear.haste) * up("haste") * apt("MOV") * pay("colossus", 0.15)), cd: 4, range: role.range, melee: !!role.melee, splash: !!role.splash,
    taken: (role.taken ?? 1) * (1 - (perks.armor ?? 0)) * pay("colossus", 0.25) * (relic === "unstoppable" ? 1 - RELIC_N.unstoppable : 1), speed: HERO_PACE, ability: SPECIAL_TICKS / 2,
    pool: s("POL", 1), relic,
  };
}

/** Quanto do poder do herói vale uma peça lendária. */
const LEGEND_WORTH = 0.14;
/** Número único de força do herói, para comparar equipamento e carta na tela. */
export function heroPower(b: HeroBuild): number {
  const u = heroUnit(b), care = u.role === "Suporte" ? 0.5 : 0.1;
  const dps = (u.atk / u.every) * 10 * (1 + u.crit) * 0.7 + (u.magic * (1 - care) + u.care * care) * u.tempo * 0.35;
  return Math.round(Math.sqrt(dps * (u.maxHp / u.taken)) * (1 + powersOf(b.gear).worth / 100 + LEGEND_WORTH * (u.legends?.length ?? 0)) * skillWorth(u.perks ?? {}) * (1 + ((u.talents ?? []).reduce((n, k) => n + TALENT_WORTH[k], 0) + (u.jewels ?? []).reduce((n, j) => n + JEWEL_WORTH[j.rank], 0)) / 100));
}

export function createSim(seed: number, team: HeroBuild[], start: { place?: number; wave?: number; /** Até que onda da curva os prêmios valem. */ cap?: number } = {}, formation: Formation = { key: "1-1-1" }): Sim {
  const sim: Sim = {
    rng: { s: seed | 0 }, tick: 0, place: start.place ?? 0, wave: start.wave ?? 0, curve: curveAt(start.place ?? 0, start.wave ?? 0), ...(start.cap && { cap: start.cap }), entered: 0, bossAt: 0, beaten: 0, phase: "walk", timer: WALK_TICKS, fightTicks: 0,
    units: [], events: [], nextId: 1, urn: 0, macro: 0,
  };
  nextBoss(sim);
  // o lugar vem da formação; a vaga da pessoa (slot) não muda
  orderOf(team, formation).forEach((slot, i) => {
    const { x, ...seat } = SEATS[formation.key][i] ?? SEATS["1-1-1"][2];
    // os especiais saem em sequência, não todos no mesmo instante: cada um tem a sua vez de aparecer
    sim.units.push({ ...heroUnit(team[slot]), ...seat, ability: SPECIAL_TICKS / 2 + i * 20, id: sim.nextId++, slot, x, home: x });
  });
  sim.macro = team.reduce((a, b) => a + (Number(b.stats.MAC) || 0), 0) / Math.max(1, team.length) / MEDIAN;
  return sim;
}

/** Nível novo ou habilidade aprendida no meio da run: a ficha muda na hora, e a vida mantém a proporção. */
export function refit(sim: Sim, team: HeroBuild[]) {
  for (const u of sim.units) {
    if (u.side !== "hero" || !team[u.slot]) continue;
    const { maxHp, atk, magic, care, tempo, crit, dodge, every, taken, perks, talents, jewels, tricks, gifts, legends } = heroUnit(team[u.slot]);
    const hp = u.dead ? u.hp : Math.max(1, Math.round((u.hp / u.maxHp) * maxHp));
    Object.assign(u, { hp, maxHp, atk, magic, care, tempo, crit, dodge, every, taken, perks, talents, jewels, tricks, gifts, legends });
  }
}

const has = (u: Unit | undefined, k: Talent) => !!u?.talents?.includes(k);
/** Veste esta peça lendária. */
const wears = (u: Unit | undefined, k: PieceKey) => !!u?.legends?.includes(k);
/** Tem esta habilidade, vinda de uma peça. */
const gifted = (u: Unit, k: Gift) => !!u.gifts?.includes(k);
/** Devolve parte do especial. */
const recoup = (u: Unit, part: number) => { if (u.ability > CAST_TICKS) u.ability = Math.max(CAST_TICKS, Math.round(u.ability - cooldown(u) * part)); };
/** Quem está de pé com uma habilidade que serve ao time. */
const keeper = (sim: Sim, k: Talent) => heroes(sim).find((h) => has(h, k));
/** Refaz o bônus de força que cresce na run: abates, chefões e juros. */
function grow(sim: Sim, u: Unit) {
  const rent = has(u, "interest") ? Math.min(0.6, Math.floor((sim.entered - 1) / 10) * 0.03) : 0;
  u.boon = (has(u, "glass") ? (u.fed ?? 0) * 0.01 : 0) + (has(u, "trophies") ? Math.min(20, sim.beaten) * 0.01 : 0) + rent;
}

const heroes = (sim: Sim) => sim.units.filter((u) => u.side === "hero" && !u.dead);
const enemies = (sim: Sim) => sim.units.filter((u) => u.side === "enemy" && !u.dead);

type FoeBase = { hp: number; atk: number; every: number; range: number; melee?: boolean; speed: number; skill?: FoeSkill };
function addFoe(sim: Sim, kind: string, base: FoeBase, tier: Tier, i: number, boss = false): Unit {
  const maxHp = Math.round(base.hp * hpAt(sim.curve));
  const u: Unit = {
    ...blank, side: "enemy", kind, boss, tier, id: sim.nextId++, x: FIELD + 14 + i * 20, home: 0, row: boss ? 1 : (Math.round(i) * 2 + sim.wave) % 3,
    hp: maxHp, maxHp, atk: base.atk * hitAt(sim.place, sim.wave), every: base.every, cd: randInt(sim.rng, 2, 8), range: base.range, melee: !!base.melee, speed: base.speed,
    // o tier I não tem golpe próprio
    skill: base.skill ?? "", ability: boss ? 40 : randInt(sim.rng, 25, 70),
  };
  sim.units.push(u);
  return u;
}
function addHaunt(sim: Sim, kind: FamilyKey, tier: Tier, i: number) {
  const size = Math.max(FAMILIES[kind].tiers[0], tier) as Tier, f = traitsOf(kind, size), t = TIERS[size];
  // o menor só tem golpe quando a família dá um só dele
  const u = addFoe(sim, kind, { ...f, skill: size > 1 || f.each?.[1]?.skill ? f.skill : undefined, hp: f.hp * t.hp, atk: f.atk * t.atk, speed: f.speed * t.speed }, size, i);
  // a gárgula média chega dentro da casca de pedra
  u.hunt = f.hunt;
  u.leech = f.leech;
  if (kind === "gargoyle" && size === 2) u.shield = u.maxShield = Math.round(u.maxHp * 0.4);
  return u;
}

/** Como cada acampamento vem, da frente para trás: em fila, dupla na frente, dupla atrás... */
const LAYOUTS: Record<number, number[][]> = { 2: [[1, 1], [2]], 3: [[1, 1, 1], [2, 1], [1, 2]], 4: [[1, 1, 1, 1], [2, 2], [1, 2, 1], [2, 1, 1], [1, 1, 2]] };
/** O raro não espera a vez de ninguém. */
const RARE_LINE = 90;
/** Linhas reservadas para cada acampamento. */
const PACK_LINES = 5;
const place = (u: Unit, line: number, lane: number) => { u.line = line; u.lane = lane; if (lane) { u.row = lane < 0 ? 0 : 2; u.x += lane * 4; } else u.row = 1; };

/** O curandeiro: a partir de que onda da curva, em quantos bandos, de que distância e com que força bate. */
const MEDIC = { from: 20, chance: 0.16, range: 104, atk: 0.6 };
/** Chance de o Troubadour aparecer no lugar do capitão. */
const VISIT = 0.12;
/** Quanto a vida do chefão do local cresce além da curva: nas ondas altas o dano dos heróis dispara, e ele cairia antes de usar um golpe. */
const longer = (curve: number) => Math.min(8, Math.exp(Math.max(0, curve - 200) / 100));
/** Com o chefão do local em cena ninguém cai de uma vez: a parte da vida que ele pode perder por décimo de segundo, quanto disso acumula, e quanto do limite de um golpe vale contra os heróis, porque quase todo golpe dele pega vários. */
const DUEL = { atk: 1.25, drain: 0.005, burst: 0.05, hit: 0.8, /** Em décimos de segundo: passado isto ele se enfurece, para a luta sempre acabar. */ rage: 60 * TICKS_PER_SECOND };
const rageOf = (sim: Sim, from: number) => 1 + Math.max(0, sim.fightTicks - from) / 60;
const isChief = (u: Unit) => u.boss && bossRank(u) === "big";
const dueling = (sim: Sim) => enemies(sim).some(isChief);
/** Quando todos se enfurecem, para a luta sempre acabar. */
const wrathAt = (sim: Sim) => { const chief = enemies(sim).find(isChief); return chief ? DUEL.rage + (chief.reborn ?? 0) : ENRAGE_TICKS; };
function spawnBoss(sim: Sim) {
  const { waves, hunt } = PLACES[sim.place], { scene } = stage(sim), big = isBigWave(sim.place, sim.wave), whole = sim.place === ENDLESS;
  let u: Unit;
  if (big || rand(sim.rng) < VISIT) {
    const n = sim.wave / BOSS_EVERY, last = sim.wave >= waves, kind = !big ? "troubadour" : bigBoss(sim.place, sim.wave), plan = BOSS_PLAN[kind];
    // a cada volta ele vem mais forte e sabe mais um golpe; no fim do local, vem inteiro
    const might = !big ? 1 : last || whole || sim.place === PARK ? 1.6 : 0.9 + (0.5 * n * BOSS_EVERY) / waves;
    u = addFoe(sim, kind, { ...plan, hp: plan.hp * might * (big ? longer(sim.curve) / ARMED(sim.curve) : 1), atk: plan.atk * (big ? DUEL.atk * Math.sqrt(might / 1.6) : 1) }, 3, 0, true);
    u.knows = !big || last || hunt || whole || sim.place === PARK ? plan.moves.length : Math.min(plan.moves.length, n);
    if (plan.shield) u.maxShield = u.shield = Math.round(u.maxHp * plan.shield);
  } else {
    const kind = hostOf(scene), tier = topTier(kind), f = traitsOf(kind, tier);
    u = addFoe(sim, kind, { ...f, hp: CAPTAIN.hp * f.hp, atk: CAPTAIN.atk * f.atk }, tier, 0, true);
    u.knows = 1;
  }
  // a mordida de um chefão vale menos: a vida dele é muito maior
  if (isBig(u.kind)) u.leech = BOSS_PLAN[u.kind].leech; else if (u.leech) u.leech *= 0.1;
  sim.events.push({ t: "boss", boss: u.kind });
}
/** O que o chefão é: decide o que ele solta e quanto vale. */
export const bossRank = (u: Unit): BossRank => (!isBig(u.kind) ? "captain" : u.kind === "troubadour" ? "visitor" : "big");

function spawnWave(sim: Sim) {
  sim.units = sim.units.filter((u) => u.side === "hero");
  sim.burn = [];
  sim.camp = undefined;
  if (sim.wave === sim.bossAt) { spawnBoss(sim); return; }
  // cada onda são três acampamentos, um atrás do outro, cada um com a sua formação
  const scene = sceneOf(sim);
  for (let pack = 0; pack < 3; pack++) {
    const mob = camp(sim.rng, scene, sim.curve), rows = pick(sim.rng, LAYOUTS[mob.length]);
    // quando a frente é uma dupla, o maior fica atrás
    if (rows[0] > 1) mob.reverse();
    // o grupo anda no passo do mais lento, para chegar arrumado
    const pace = Math.min(...mob.map((c) => traitsOf(c.kind, c.tier).speed * TIERS[c.tier].speed));
    let n = 0;
    rows.forEach((many, r) => { for (let j = 0; j < many; j++) {
      const c = mob[n++], u = addHaunt(sim, c.kind, c.tier, pack * PACK_GAP + r * 1.3);
      u.speed = pace;
      place(u, pack * PACK_LINES + r, many > 1 ? j * 2 - 1 : 0);
      // só o último do bando pode ser o curandeiro, e a maioria dos bandos não tem um
      if (n === mob.length && sim.curve >= MEDIC.from && rand(sim.rng) < MEDIC.chance && u.skill !== "banner") Object.assign(u, { medic: true, skill: "patch", hunt: undefined, melee: false, range: Math.max(u.range, MEDIC.range), atk: u.atk * MEDIC.atk });
    } });
  }
  const guests = RARE_KEYS.filter((k) => sim.curve >= RARES[k].from);
  if (guests.length && rand(sim.rng) < RARE_VISIT.chance) {
    const kind = pick(sim.rng, guests), r = RARES[kind];
    const u = addFoe(sim, kind, { ...r, hp: r.hp * TIERS[2].hp, atk: r.atk * TIERS[2].atk }, 2, PACK_GAP);
    u.leech = r.leech;
    u.hunt = r.hunt;
    u.ability = randInt(sim.rng, ...RARE_VISIT.first);
    if (r.shield) u.shield = u.maxShield = Math.round(u.maxHp * r.shield);
    place(u, RARE_LINE, 0);
    sim.events.push({ t: "rare", id: u.id, kind });
  }
}

/** Soma no placar da vaga de quem fez. Inimigo e efeito sem dono não contam. */
function credit(sim: Sim, by: Unit | undefined, key: keyof Tally, n: number) {
  if (by?.side !== "hero" || by.slot < 0) return;
  const all = (sim.tally ??= []);
  while (all.length <= by.slot) all.push({ dealt: 0, healed: 0, taken: 0, kills: 0 });
  all[by.slot][key] += n;
}

/** Quanto o time inteiro soma de uma habilidade. */
const teamPerk = (sim: Sim, k: keyof Perks) => sim.units.reduce((n, u) => n + (u.perks?.[k] ?? 0), 0);

/** Chance de item numa onda vencida e na queda de um inimigo raro. */
const LOOT = { wave: 0.12, rare: 0.6 };

/** Um item cai, e com ele a chance bem pequena de um cosmético. */
function dropItem(sim: Sim, item: Omit<Item, "uid">, lucky = true) {
  sim.events.push({ t: "loot", item });
  const key = lucky ? rollCosmetic(sim.luck ??= { s: sim.rng.s ^ 0x5bd1e995 }) : null;
  if (key) sim.events.push({ t: "cosmetic", key });
  const gem = lucky ? rollJewel(sim.gem ??= { s: sim.rng.s ^ 0x2c1b3c6d }) : null;
  if (gem) sim.events.push({ t: "jewel", key: gem });
}

function heal(sim: Sim, u: Unit, n: number, by?: Unit, quiet = false, /** Até que parte da vida a sobra vira escudo. */ spare = 0) {
  const before = u.hp;
  const full = n * (u.sore > 0 ? 0.5 : 1) * (has(u, "frenzy") ? 0.7 : 1) * (has(by, "barrier") ? 1.25 : 1);
  u.hp = Math.min(u.maxHp, u.hp + full);
  // a cura que sobra vira escudo: um pouco no especial e bem mais com a Barreira Divina
  const extra = full - (u.hp - before), cap = u.maxHp * (has(by, "barrier") ? 0.6 : spare);
  if (extra > 0 && u.shield < cap) { const got = Math.min(cap - u.shield, extra); u.shield += got; u.maxShield = Math.max(u.maxShield, u.shield); credit(sim, by, "healed", got); }
  credit(sim, by, "healed", u.hp - before);
  if (!quiet && u.hp - before >= 1) sim.events.push({ t: "heal", to: u.id, n: Math.round(u.hp - before) });
}

/** Décimos em que o Patrono se refaz, sem agir e sem levar dano. */
const REBIRTH = 26;
/** `swept`: some com o chefão, sem levantar nem se dividir. */
function kill(sim: Sim, u: Unit, swept = false) {
  // o zumbi e o esqueleto caem e levantam uma vez
  if (!swept && !u.used && (u.kind === "zombie" || (u.kind === "risen" && u.tier === 2))) {
    u.used = true;
    u.hp = Math.round(u.maxHp * 0.45);
    u.stun = 14;
    sim.events.push({ t: "rise", id: u.id });
    return;
  }
  // os Patronos têm duas vidas: a forma cai, a esfera se refaz do que sobrou dela, e só então dá para feri-la de novo
  if (!swept && u.boss && u.reborn === undefined && planOf(u.kind).second) {
    Object.assign(u, { reborn: sim.fightTicks, hp: u.maxHp, room: 0, stage: 0, used: false, hits: 0, cast: "", charge: 0, open: 0, shield: 0, maxShield: 0, sore: 0, weak: 0, marks: 0, form: "", formFor: 0, immortal: REBIRTH, stun: REBIRTH, ability: 12, every: BOSS_PLAN[u.kind as BossKey].every });
    sim.burn = [];
    sim.events.push({ t: "rebirth", id: u.id });
    return;
  }
  u.dead = true;
  u.hp = 0;
  if (u.side === "hero") u.back = Math.round(Math.min(RETURN.max, RETURN.first + RETURN.more * u.falls++) * (wears(u, "rats:boots") ? LEGEND_N["rats:boots"] : 1));
  if (has(u, "ghost") && sim.entered >= (u.ghostAt ?? 0)) { u.ghostAt = sim.entered + 3; u.wakes = sim.tick + 40; }
  sim.events.push({ t: "die", id: u.id });
  if (u.side === "hero") {
    // Rejuvenator: a relíquia volta com o primeiro que cair, inclusive quem a carrega
    const owner = sim.units.find((h) => h.relic === "rejuvenator" && !h.used);
    if (owner) {
      owner.used = true;
      u.dead = false;
      u.back = 0;
      u.falls--;
      u.wakes = undefined;
      u.hp = Math.round(u.maxHp * RELIC_N.rejuvenator);
      u.immortal = 30;
      sim.events.push({ t: "revive", id: u.id });
    }
    return;
  }
  const base = u.boss ? (bossRank(u) === "big" ? (sim.wave >= PLACES[sim.place].waves || sim.place === ENDLESS ? 60 : 24) : 14) : isRare(u.kind) ? RARES[u.kind].souls : TIERS[u.tier].souls;
  // Specimen II estoura ao morrer, e o raro sempre deixa um item
  if (u.kind === "specimen" && u.tier === 2) {
    sim.events.push({ t: "burst", id: u.id });
    for (const h of heroes(sim)) if (Math.abs(h.x - u.x) < 44) (sim.burn ??= []).push({ at: sim.tick + 2, to: h.id, n: u.atk * 0.9 });
  }
  // sem o flautista, os dois ratos dele avançam
  if (u.kind === "rat" && u.tier === 3 && !u.boss && !swept) for (const lane of [-1, 1]) { const r = addHaunt(sim, "rat", 1, 0); place(r, u.line, lane); r.x = u.x + lane * 7; }
  if (isRare(u.kind) && rand(sim.rng) < LOOT.rare) dropItem(sim, rollItem(sim.rng, earned(sim), stage(sim).set, luckAt(sim.place, sim.wave)));
  // sem o chefão, os ajudantes somem
  if (u.boss) for (const e of enemies(sim)) kill(sim, e, true);
  sim.events.push({ t: "souls", n: Math.max(1, Math.round(base * 1.69 * soulsAt(earned(sim)) * (0.7 + 0.3 * sim.macro) * (1 + teamPerk(sim, "souls")) + (u.side === "enemy" ? (u.fed ?? 0) * 1.5 : 0))), id: u.id });
  const witch = heroes(sim).find((h) => gifted(h, "urn"));
  if (witch && ++sim.urn >= URN_SIZE) {
    sim.urn = 0;
    sim.events.push({ t: "urn" });
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * GIFT_N.urn, witch);
  }
}

/** Há alguém desta função de pé para ajudar os outros. */
const aided = (sim: Sim, role: string) => sim.units.some((h) => h.side === "hero" && !h.dead && h.role === role);

function hurt(sim: Sim, u: Unit, raw: number, crit = false, by?: Unit) {
  if (u.dead || u.hidden > 0) return;
  let n = raw * u.taken * (u.open > 0 ? 1.35 : 1) * (1 + 0.04 * (u.marks ?? 0)) * (by?.perks ? edgeOn(by, u) : 1);
  if (by?.side === "hero" && by.role !== "Suporte" && aided(sim, "Suporte")) n *= 1 + AID.command;
  if (u.side === "hero") {
    u.hitAt = sim.tick;
    n = Math.min(n, u.maxHp * (ROLES[u.role]?.brunt ?? 0.4) * (dueling(sim) ? DUEL.hit : 1) * rageOf(sim, wrathAt(sim)));
    if (u.line === 0) n *= 1 - (AID.hold[u.role] ?? 0);
    if (u.role !== "Frontline" && aided(sim, "Frontline")) n *= 1 - AID.shelter;
    // quem luta de perto cobre um pouco os de trás; com um Frontline em pé vale só a proteção dele
    else if (u.role !== "Flex" && aided(sim, "Flex")) n *= 1 - AID.cover;
    if (u.brace) n *= DASH.guard;
    if (has(u, "frenzy") && u.hp < u.maxHp / 2) n *= 0.75;
    if (u.perks?.grit && u.hp < u.maxHp / 2) n *= 1 - u.perks.grit;
    if (wears(u, "coven:chest") && u.hp < u.maxHp * LAST_LEGS) n *= 1 - LEGEND_N["coven:chest"];
    n *= Math.pow(LAST_STAND, sim.units.filter((h) => h.side === "hero" && h.dead).length);
    // Colete Blindado: quem o veste segura parte do golpe dos outros
    const guard = heroes(sim).find((h) => h !== u && gifted(h, "cover"));
    // Colosso: toma para si parte do golpe dos outros, sem somar com o Colete
    const giant = has(u, "colossus") ? undefined : keeper(sim, "colossus");
    if (giant && giant !== u) {
      const share = n * 0.35;
      n -= share;
      lose(sim, giant, share * 0.75, false);
    } else if (guard) {
      const share = n * GIFT_N.cover;
      n -= share;
      lose(sim, guard, share * 0.75, false);
    }
  }
  lose(sim, u, n, crit, by);
  if (has(u, "returnFire") && !u.dead && by?.side === "enemy" && !by.dead && rand(sim.rng) < 0.4) { sim.events.push({ t: "arc", from: u.id, to: by.id, talent: "returnFire" }); hurt(sim, by, power(u) * 0.3, false, u); }
  if (u.side === "hero") { spark(sim, u, "hurt", by); if (u.hp < u.maxHp * LOW) spark(sim, u, "low", by); }
  if (u.perks?.thorns && !u.dead && by?.side === "enemy") hurt(sim, by, power(u) * u.perks.thorns, false, u);
  if (wears(u, "rats:chest") && !u.dead && by?.side === "enemy" && !by.dead) hurt(sim, by, power(u) * LEGEND_N["rats:chest"], false, u);
}
/** Quanto do dano em chefões vale também nos inimigos grandes: chefão é uma onda em nove, e sozinho ele não pagava o ponto. */
const BIG_SHARE = 0.2;
/** Dano a mais das habilidades e dos cosméticos, conforme quem leva. */
function edgeOn({ perks: p = {}, hp, maxHp, relic }: Unit, to: Unit) {
  return (relic === "monsterRounds" && !to.boss ? 1 + RELIC_N.monsterRounds : 1) * (1 + (p.boss ?? 0) * (to.boss ? 1 : to.tier === 3 ? BIG_SHARE : 0)) * (1 + (to.hp >= to.maxHp ? p.opening ?? 0 : to.hp < to.maxHp * 0.35 ? p.finish ?? 0 : 0)) * (1 + (hp < maxHp / 2 ? p.rage ?? 0 : 0));
}

function lose(sim: Sim, u: Unit, n: number, crit: boolean, by?: Unit) {
  if (u.dead) return;
  const shown = Math.max(1, Math.round(n));
  if (isChief(u)) { n = Math.min(n, u.room ?? u.maxHp * DUEL.burst); u.room = (u.room ?? u.maxHp * DUEL.burst) - n; }
  const shielded = Math.min(u.shield, n);
  u.shield -= shielded;
  // quebrar o escudo do chefão deixa ele exposto: leva mais dano até o escudo voltar inteiro
  if (u.boss && shielded > 0 && u.shield <= 0) { u.open = OPEN_TICKS; stagger(sim, u); sim.events.push({ t: "exposed", id: u.id }); }
  sim.events.push({ t: "damage", to: u.id, n: shown, crit, side: u.side });
  const real = shielded + (u.immortal > 0 ? 0 : Math.min(u.hp, n - shielded));
  credit(sim, by, "dealt", real);
  credit(sim, u, "taken", real);
  const sip = (by?.perks?.leech ?? 0) + (by?.relic === "leech" ? RELIC_N.leech : 0);
  if (by && sip && !by.dead) heal(sim, by, real * sip, by, true);
  if (u.immortal > 0) return;
  u.hp -= n - shielded;
  if (u.hp > 0) return;
  // Último Rito: quem está de pé segura o companheiro que ia cair
  const priest = u.side === "hero" ? heroes(sim).find((h) => h !== u && has(h, "rite") && sim.entered >= (h.riteAt ?? 0)) : undefined;
  if (priest) {
    priest.riteAt = sim.entered + 3;
    u.hp = Math.round(u.maxHp * 0.6);
    u.immortal = 15;
    sim.events.push({ t: "arc", from: priest.id, to: u.id, talent: "rite" }, { t: "revive", id: u.id });
    return;
  }
  if (u.relic === "cheatDeath" && !u.used) {
    u.used = true;
    u.hp = 1;
    u.immortal = RELIC_N.cheatDeath;
    sim.events.push({ t: "immortal", id: u.id });
    return;
  }
  kill(sim, u);
  if (!u.dead) return;
  credit(sim, by, "kills", 1);
  if (by && wears(by, "coven:head")) recoup(by, LEGEND_N["coven:head"]);
  if (by) spark(sim, by, "kill", u);
  if (by && has(by, "glass")) { by.fed = Math.min(40, (by.fed ?? 0) + 1); grow(sim, by); }
  if (by && has(by, "restless")) { heal(sim, by, by.maxHp * 0.05, by, true); if (by.ability > CAST_TICKS) by.ability = Math.max(CAST_TICKS, by.ability - 80); }
  if (by?.perks?.blast) {
    sim.events.push({ t: "burst", id: u.id });
    for (const e of enemies(sim)) if (Math.abs(e.x - u.x) < 44) hurt(sim, e, power(by) * by.perks.blast, false, by);
  }
}

/** Força do golpe com os bônus que mudam durante a run. */
export const power = (u: Unit) => u.atk * (u.side === "hero" && u.weak > 0 ? 0.65 : 1) * (1 + (u.boon ?? 0)) * (1 + (u.relic === "sacrifice" || u.relic === "goose" ? Math.min(u.stack, STACK_MAX[u.relic]!) * RELIC_N[u.relic] : 0));

function strike(sim: Sim, u: Unit, target: Unit, mult = 1, close = u.melee, sure = false) {
  let dmg = power(u) * mult * (0.9 + rand(sim.rng) * 0.2);
  let crit = rand(sim.rng) < u.crit || sure;
  // Arco de Caça: todo 6º ataque acerta o olho
  if (gifted(u, "eye") && ++u.hits % GIFT_N.eye === 0) crit = true;
  if (crit) dmg *= 1.8 + (u.perks?.sharp ?? 0) + (u.relic === "headhunter" ? RELIC_N.headhunter : 0) + (wears(u, "baxter:head") ? LEGEND_N["baxter:head"] : 0);
  if (u.relic === "luckyShot" && rand(sim.rng) < RELIC_N.luckyShot) { dmg *= 2; crit = true; }
  sim.events.push({ t: "attack", from: u.id, to: target.id, melee: close, splash: u.splash });
  if (target.side === "hero" && rand(sim.rng) < target.dodge) {
    dodged(sim, target);
    if (target.relic === "crowFeather") {
      for (const e of enemies(sim).slice(0, 3)) {
        sim.events.push({ t: "crows", from: target.id, to: e.id });
        hurt(sim, e, power(target) * RELIC_N.crowFeather, false, target);
      }
    }
    return;
  }
  hurt(sim, target, dmg, crit, u);
  if (u.leech && u.hp < u.maxHp) heal(sim, u, u.maxHp * u.leech);
  if (crit) spark(sim, u, "crit", target);
  if (crit && has(u, "headhunt")) heal(sim, u, u.maxHp * 0.04, u);
  if (crit && u.relic === "headhunter") heal(sim, u, u.maxHp * 0.02, u, true);
  if (crit && has(u, "pierce")) {
    const behind = enemies(sim).filter((e) => e !== target && !e.hidden && e.x >= target.x && e.x < FIELD - 4).sort((a, b) => a.x - b.x).slice(0, 2);
    for (const next of behind) { sim.events.push({ t: "arc", from: target.id, to: next.id, talent: "pierce" }); hurt(sim, next, dmg, false, u); }
  }
  if (u.perks?.stun && !target.dead && rand(sim.rng) < u.perks.stun) target.stun = Math.max(target.stun, target.boss ? 4 : 10);
  if (u.splash) for (const e of enemies(sim)) if (e !== target && Math.abs(e.x - target.x) < 34) hurt(sim, e, dmg * 0.45, false, u);
}

/** Esquivou. Com o Passo de Sombra, revida na hora com um crítico. */
function dodged(sim: Sim, u: Unit) {
  sim.events.push({ t: "dodge", id: u.id });
  spark(sim, u, "dodge");
  if (wears(u, "baxter:boots")) recoup(u, LEGEND_N["baxter:boots"]);
  if (wears(u, "coven:boots")) heal(sim, u, u.maxHp * LEGEND_N["coven:boots"], u);
  if (!has(u, "shadow") || u.stun > 0) return;
  const to = focus(u, enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4));
  if (to) { sim.events.push({ t: "arc", from: u.id, to: to.id, talent: "shadow" }); strike(sim, u, to, 1.5, u.melee && to.x - u.x < 60, true); }
}

/** Bônus de relíquia que cresce na run. */
const grown = (u: Unit) => power(u) / u.atk;
/** Cura de um especial: vem do Suporte da carta, e quem está na vaga de suporte cura mais. */
export const mend = (u: Unit, h: Unit) => (u.soft ?? 1) * u.care * grown(u) * 2.7 * (u.role === "Suporte" ? 1.3 : 0.7) + (u.soft ?? 1) * h.maxHp * (u.role === "Suporte" ? 0.12 : 0.05);
/** Força do especial: vem do Pool de heróis da carta, não da Mira. */
export const spell = (u: Unit) => (u.soft ?? 1) * u.magic * grown(u) * (EDGE[u.role] ?? 1);
/** Quanto a função da carta muda a força do especial. É menos que no ataque comum: o golpe é do herói, não da vaga. */
const EDGE: Record<string, number> = { Carry: 1.15, OffCarry: 1, Flex: 1, Frontline: 0.9, Suporte: 0.85 };
const edge = (u: Unit) => spell(u) / power(u);
/** Chefão sente o controle em um alvo só por no máximo 1 segundo, e o controle em grupo por menos ainda. */
const BOSS_STUN = { one: 10, all: 4 };
/** Quanto tempo a proteção dura sem ser quebrada. */
const WARD_TICKS = 50;
const shape = (u: Unit, form: Form | undefined, ticks: number) => { if (form && !u.dead) { u.form = form; u.formFor = ticks; } };

/** Entre os que dividem a linha: dupla contra dupla, cada um pega o do seu lado; sozinho, metade das vezes um, metade o outro. */
const duel = (u: Unit, line: Unit[]): Unit => line.find((e) => u.lane !== 0 && e.lane === u.lane) ?? line[u.flip % line.length];

/** Quem está provocando: todo golpe em um alvo só vai nele, até o dos chefões. */
const taunting = (team: Unit[]) => team.filter((h) => h.bait > 0).sort((a, b) => a.line - b.line)[0];
/**
 * Em quem um inimigo bate: quem o provoca; para os caçadores, a presa deles; para os outros, a primeira linha de pé do time.
 * Conta o lugar na formação: quem avança para bater não puxa o inimigo de outra linha.
 */
export function vanguard(u: Unit, team: Unit[]): Unit {
  const loud = taunting(team);
  if (loud) return loud;
  if (u.hunt === "weak") return team.reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a));
  const healer = u.hunt === "support" ? team.find((h) => h.role === "Suporte") : undefined;
  if (healer) return healer;
  if (u.hunt) { const last = Math.max(...team.map((h) => h.line)); return duel(u, team.filter((h) => h.line === last)); }
  const first = Math.min(...team.map((h) => h.line));
  return duel(u, team.filter((h) => h.line === first));
}

/** Em quem os heróis batem, no ataque comum e no especial: a linha de inimigos mais à frente. Só muda de linha quando outra passa de verdade na frente. Uma joia pode trocar isso pelo mais distante, o mais forte ou o mais fraco. */
export function focus(u: Unit, foes: Unit[]): Unit | undefined {
  if (!foes.length) return undefined;
  if (u.seek) {
    // o mais fraco muda a cada golpe; nos outros ele fica no alvo até derrubar
    const same = u.seek !== "weak" && foes.find((e) => e.id === u.aim), worth = (e: Unit) => (u.seek === "far" ? e.x : u.seek === "strong" ? e.maxHp : -e.hp - e.shield);
    return same || foes.reduce((a, e) => (worth(e) > worth(a) ? e : a));
  }
  const near = foes.reduce((a, e) => (e.x < a.x ? e : a)), kept = foes.find((e) => e.id === u.aim), head = kept && kept.x - near.x < 10 ? kept : near;
  return duel(u, foes.filter((e) => e.line === head.line));
}

/** Especial de quem não tem herói do Deadlock: vem da função da carta. */
export const PLAIN: Record<string, Special> = { Suporte: { heal: 1 }, Frontline: { all: 1.1, stun: 12 }, OffCarry: { all: 1.45 }, Flex: { one: 3.3 }, Carry: { one: 4.3 } };

function ability(sim: Sim, u: Unit, foes: Unit[]) {
  const own = SPECIALS[u.hero] ?? PLAIN[u.role] ?? PLAIN.Flex, reach = u.melee && !own.wide ? foes.filter((e) => Math.abs(e.x - u.x) < 60) : foes;
  // de perto, o alvo do especial é alguém que ele alcança
  const main = foes.length ? focus(u, reach.length ? reach : foes)! : u;
  sim.events.push({ t: "ability", id: u.id, to: main.id });
  heroSpecial(sim, u, own, reach, main);
}

/** Provoca: chama para si os golpes de todos por um tempo. */
function taunt(sim: Sim, u: Unit, ticks: number) {
  u.bait = Math.max(u.bait, ticks);
  sim.events.push({ t: "taunt", id: u.id });
}

function heroSpecial(sim: Sim, u: Unit, s: Special, reach: Unit[], main: Unit) {
  const pals = heroes(sim);
  if (s.heal) for (const h of pals) heal(sim, h, mend(u, h) * s.heal, u, false, SPARE_SHIELD);
  if (s.fury) for (const h of pals) h.fury = Math.max(h.fury, s.fury);
  if (s.ward) {
    const kept = s.form === "cube" ? [pals.reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a))] : pals;
    for (const h of kept) {
      h.maxShield = Math.round(mend(u, h) * s.ward);
      credit(sim, u, "healed", Math.max(0, h.maxShield - h.shield));
      h.shield = Math.max(h.shield, h.maxShield);
      shape(h, s.form, WARD_TICKS);
      sim.events.push({ t: "ward", to: h.id, n: h.maxShield });
    }
  }
  if (s.drink) heal(sim, u, mend(u, u) * s.drink, u);
  if (u.role === "Frontline") taunt(sim, u, AID.taunt);
  const force = edge(u), end = (e: Unit) => (s.finish && e.hp < e.maxHp * 0.35 ? s.finish : 1);
  if (s.all) for (const e of reach) hurt(sim, e, power(u) * force * s.all * end(e), false, u);
  if (s.one) {
    if (!main.dead) strike(sim, u, main, s.one * force * end(main));
    for (let i = 1; i < (s.times ?? 1); i++) (sim.due ??= []).push({ at: sim.tick + i * (s.gap ?? 3), from: u.id, to: main.id, mult: s.one * force });
  }
  if (!s.stun && !s.weak) return;
  for (const e of s.one ? [main] : reach) {
    if (e.dead) continue;
    const ticks = s.stun ? (e.boss ? Math.min(s.stun, s.one ? BOSS_STUN.one : BOSS_STUN.all) : s.stun) : 0;
    if (ticks) e.stun = Math.max(e.stun, ticks);
    if (s.weak) e.weak = s.weak;
    shape(e, s.form, ticks || (s.weak ? s.weak : 0));
  }
}

/** Aconteceu algo com quem usa a joia: cada uma que espera por isso age, se já descansou. */
function spark(sim: Sim, u: Unit, on: When, at?: Unit) {
  // uma run guardada antes das habilidades de peça só tem as joias
  const tricks = u.tricks ?? u.jewels;
  if (!tricks?.length || u.dead) return;
  for (const j of tricks) {
    if (j.on !== on || sim.tick < (u.rests?.[j.key] ?? 0)) continue;
    // o descanso começa antes do efeito: um abate causado pela joia não a dispara de novo. A de emergência espera a próxima onda
    (u.rests ??= {})[j.key] = on === "low" ? 1e9 : sim.tick + (REST[on] ?? 0);
    for (const { what, n } of j.does) DO[what](sim, u, n, at);
  }
}
const guard = (sim: Sim, by: Unit, h: Unit, n: number) => {
  const got = Math.max(0, Math.min(n * h.maxHp, h.maxHp * 0.6 - h.shield));
  if (got <= 0) return;
  h.shield += got; h.maxShield = Math.max(h.maxShield, h.shield);
  credit(sim, by, "healed", got);
};
const seen = (sim: Sim) => enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4);
/** Quem leva o golpe da joia: o inimigo do momento ou, se ele já caiu, o que o herói enfrenta. */
const mark = (sim: Sim, u: Unit, at?: Unit) => (at?.side === "enemy" && !at.dead ? at : focus(u, seen(sim)));
const faster = (h: Unit, n: number) => { h.fury = Math.max(h.fury, n); };
const DO: Record<What, (sim: Sim, u: Unit, n: number, at?: Unit) => void> = {
  heal: (sim, u, n) => heal(sim, u, u.maxHp * n, u, true),
  healAll: (sim, u, n) => { for (const h of heroes(sim)) heal(sim, h, h.maxHp * n, u, true); },
  shield: (sim, u, n) => guard(sim, u, u, n),
  shieldAll: (sim, u, n) => { for (const h of heroes(sim)) guard(sim, u, h, n); },
  bolt: (sim, u, n, at) => { const to = mark(sim, u, at); if (to) { sim.events.push({ t: "arc", from: u.id, to: to.id, talent: "jewel" }); hurt(sim, to, power(u) * n, false, u); } },
  nova: (sim, u, n) => { for (const e of seen(sim)) { sim.events.push({ t: "arc", from: u.id, to: e.id, talent: "jewel" }); hurt(sim, e, power(u) * n, false, u); } },
  burn: (sim, u, n, at) => { const to = mark(sim, u, at); if (to) for (let i = 1; i <= 3; i++) (sim.embers ??= []).push({ at: sim.tick + i * 10, from: u.id, to: to.id, n: (power(u) * n) / 3 }); },
  stun: (sim, u, n, at) => { const to = mark(sim, u, at); if (to) to.stun = Math.max(to.stun, to.boss ? Math.min(4, n) : n); },
  weak: (sim, u, n, at) => { const to = mark(sim, u, at); if (to) to.weak = Math.max(to.weak, n); },
  rush: (_, u, n) => faster(u, n),
  rushAll: (sim, _, n) => { for (const h of heroes(sim)) faster(h, n); },
  charge: (_, u, n) => { if (u.ability > CAST_TICKS) u.ability = Math.max(CAST_TICKS, u.ability - n); },
  // no começo da onda ninguém entrou na tela ainda: marca todos
  mark: (sim, u, n, at) => { const to = at && mark(sim, u, at); for (const e of to ? [to] : enemies(sim)) e.marks = Math.max(e.marks ?? 0, Math.min(6, (e.marks ?? 0) + n / 0.04)); },
  taunt: (sim, u, n) => taunt(sim, u, n),
  aimFar: (_, u) => { u.seek = "far"; },
  aimStrong: (_, u) => { u.seek = "strong"; },
  aimWeak: (_, u) => { u.seek = "weak"; },
  weakAll: (sim, _, n) => { for (const e of seen(sim)) e.weak = Math.max(e.weak, n); },
  fade: (_, u, n) => { u.immortal = Math.max(u.immortal, n); },
  // o mais forte vira coelho: fica parado. Chefão não vira, só bate mais fraco
  hex: (sim, _, n) => {
    const to = seen(sim).sort((a, b) => Number(b.boss) - Number(a.boss) || b.hp - a.hp)[0];
    if (!to) return;
    if (to.boss) { to.weak = Math.max(to.weak, n); return; }
    to.stun = Math.max(to.stun, n); shape(to, "bunny", n);
  },
  pull: (sim, _, n) => {
    const all = seen(sim), loose = all.filter((e) => !e.boss), mid = all.reduce((sum, e) => sum + e.x, 0) / Math.max(1, all.length);
    for (const e of loose) { e.x += (mid - e.x) * 0.6; e.stun = Math.max(e.stun, n); }
  },
  // menos de uma alma vira a chance de achar uma
  souls: (sim, u, n) => { const got = Math.floor(2 * soulsAt(earned(sim)) * n + rand(sim.rng)); if (got) sim.events.push({ t: "souls", n: got, id: u.id }); },
};

/** O que a árvore acrescenta quando o especial sai. */
function afterSpecial(sim: Sim, u: Unit) {
  const foes = enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4 && (!u.melee || SPECIALS[u.hero]?.wide || e.x - u.x < 90));
  spark(sim, u, "special");
  if (wears(u, "coven:weapon")) faster(u, LEGEND_N["coven:weapon"]);
  if (has(u, "exposure")) for (const e of foes) e.marks = Math.min(6, (e.marks ?? 0) + 1);
  if (has(u, "spiritBurn")) for (const e of foes) for (let i = 1; i <= 3; i++) (sim.embers ??= []).push({ at: sim.tick + i * 10, from: u.id, to: e.id, n: spell(u) * 0.15 });
  if (has(u, "nova")) for (const h of heroes(sim)) heal(sim, h, mend(u, h) * 0.08, u);
  if (has(u, "kevlar") && u.vestAt !== sim.entered) { u.vestAt = sim.entered;
    const got = Math.max(0, Math.round(u.maxHp * 0.12) - u.shield);
    u.shield += got; u.maxShield = Math.max(u.maxShield, u.shield);
    credit(sim, u, "healed", got);
    if (got) sim.events.push({ t: "ward", to: u.id, n: got });
  }
}
function landEmbers(sim: Sim) {
  if (!sim.embers?.length) return;
  const now = sim.embers.filter((d) => d.at <= sim.tick);
  sim.embers = sim.embers.filter((d) => d.at > sim.tick);
  for (const d of now) { const to = sim.units.find((e) => e.id === d.to && !e.dead); if (to) hurt(sim, to, d.n, false, sim.units.find((h) => h.id === d.from)); }
}

/** Golpes do especial que chegam um depois do outro; se o alvo já caiu, vão para o próximo. */
function landDue(sim: Sim) {
  if (!sim.due?.length) return;
  const now = sim.due.filter((d) => d.at <= sim.tick);
  sim.due = sim.due.filter((d) => d.at > sim.tick);
  for (const d of now) {
    const u = heroes(sim).find((h) => h.id === d.from), left = enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4);
    const to = left.find((e) => e.id === d.to) ?? left.sort((a, b) => a.x - b.x)[0];
    if (u && to) strike(sim, u, to, d.mult);
  }
}

/** Sem inimigo à vista o especial continua carregando, só não sai: senão ondas curtas passavam sem ele. */
const recharge = (sim: Sim, h: Unit) => {
  if (h.ability > CAST_TICKS) h.ability--;
  else if (soothes(h)) { h.ability--; if (h.ability <= 0) cast(sim, h, []); }
};
/** Quem está com a ult pronta há mais tempo vai primeiro. */
const longest = (sim: Sim, u: Unit) => !heroes(sim).some((h) => h !== u && h.ability === CAST_TICKS && h.stun <= 0 && !soothes(h) && (h.held ?? 0) > (u.held ?? 0));

function cast(sim: Sim, u: Unit, alive: Unit[]) {
  u.held = 0;
  u.ability = has(u, "omnicharge") && (u.casts = (u.casts ?? 0) + 1) % 4 === 0 ? Math.round(cooldown(u) / 2) : cooldown(u);
  u.cd = Math.max(u.cd, REST_TICKS);
  ability(sim, u, alive);
  afterSpecial(sim, u);
  // Eco do Além: o especial sai de novo, com metade da força
  const again = () => { const left = alive.filter((e) => !e.dead); if (!left.length && !soothes(u)) return; sim.events.push({ t: "echo", id: u.id }); ability(sim, u, left); };
  if (has(u, "echo")) { u.soft = 0.5; again(); u.soft = undefined; }
  if (u.relic === "echoShard" && ++u.stack % 2 === 0) again();
}

/** Distância que quem atira guarda de quem está à frente, ao acompanhar a luta. */
const BEHIND = 16;
function heroTurn(sim: Sim, u: Unit) {
  const foes = enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4);
  // corpo a corpo vai até o inimigo e volta para o lugar
  const near = foes.reduce<Unit | null>((a, e) => (!a || e.x < a.x ? e : a), null);
  // antes de chegar, quem luta de perto para e dá um tiro de longe
  const gap = near ? near.x - u.x : 0, held = u.melee && !!near && near.x - u.range > MIDDLE.hero, aiming = u.melee && gap > u.range + (held ? 4 : 26) && gap <= SHOT_RANGE;
  // com o especial começado ele não para para mirar: vai até o inimigo, senão nunca solta e segura a vez dos outros
  // com o especial pronto e a vez livre, ele não atravessa a tela andando: chega de uma vez
  const calm = soothes(u);
  if (u.ability === CAST_TICKS && near) u.held = (u.held ?? 0) + 1;
  const ready = u.ability <= CAST_TICKS && (calm || u.ability < CAST_TICKS || !u.melee || (!!near && near.x <= MIDDLE.reach)) && (calm || (!heroes(sim).some((h) => h !== u && casting(h)) && (u.ability < CAST_TICKS || longest(sim, u)))), dash = u.melee && ready && gap >= DASH.near && u.x < MIDDLE.hero - 1;
  if (dash && !u.dashing) sim.events.push({ t: "dash", id: u.id });
  if (dash) u.brace = DASH.for;
  u.dashing = dash || undefined;
  const goal = !dash && aiming && u.cd <= 4 && u.ability >= CAST_TICKS ? u.x : u.melee && near ? Math.max(u.home, Math.min(MIDDLE.hero, near.x - u.range + 4))
    // quem atira acompanha a luta até o inimigo caber no alcance, sem passar de quem luta de perto na frente dele
    : near ? Math.max(u.home, Math.min(near.x - u.range + 8, ...heroes(sim).filter((h) => h.melee && h.line < u.line).map((h) => h.x - BEHIND))) : u.home;
  const pace = dash ? DASH.pace : u.speed, dx = Math.max(-pace, Math.min(pace, goal - u.x));
  u.x += dx;
  u.moving = Math.abs(dx) > 0.5;
  if (!near) { recharge(sim, u); return; }

  if (u.relic === "piano" && --u.relicCd <= 0) {
    u.relicCd = RELIC_N.piano;
    sim.events.push({ t: "piano" });
    for (const e of foes) { hurt(sim, e, power(u) * PIANO_HIT, false, u); e.stun = Math.max(e.stun, e.boss ? 8 : 18); }
  }
  const alive = foes.filter((e) => !e.dead);
  if (!alive.length) return;
  // um especial de cada vez: espera o dos outros acabar e, no corpo a corpo, chegar perto do inimigo
  if (u.ability !== CAST_TICKS || (ready && !dash)) u.ability--;
  if (u.ability <= 0 && (calm || !u.melee || gap < 88)) cast(sim, u, alive);
  const haste = 1 + (u.fury > 0 ? 0.4 : 0) + (has(u, "firstGear") && sim.fightTicks < 80 ? 1 : 0) + (has(u, "frenzy") && u.hp < u.maxHp / 2 ? 1 : 0);
  u.cd -= haste;
  if (u.cd > 0 || u.ability < CAST_TICKS) return;
  const target = focus(u, alive.filter((e) => !e.dead && e.x - u.x <= (aiming ? SHOT_RANGE : u.range)));
  if (!target) return;
  u.aim = target.id;
  // a fração que sobrou conta para o próximo golpe, senão um bônus pequeno de velocidade se perderia; quem ficou esperando alvo não acumula nada
  u.cd = (u.cd > -haste ? u.cd : 0) + u.every;
  if (wears(u, "rats:weapon")) { u.drill = u.drillAt === target.id ? Math.min(DRILL_MAX, (u.drill ?? 0) + 1) : 0; u.drillAt = target.id; }
  strike(sim, u, target, ((aiming ? 0.6 : 1) + (has(u, "overflow") ? 0.4 * edge(u) : 0)) * (1 + (u.drill ?? 0) * LEGEND_N["rats:weapon"]), u.melee && !aiming);
  const swing = (u.swings = (u.swings ?? 0) + 1);
  if (swing % COMBO === 0) spark(sim, u, "combo", target);
  if (u.relic === "restorativeShot" && swing % MEND_HITS === 0) heal(sim, u, u.maxHp * RELIC_N.restorativeShot, u);
  if (u.relic === "siphonBullets" && !target.dead) { hurt(sim, target, target.maxHp * RELIC_N.siphonBullets * (target.boss ? 0.1 : 1), false, u); heal(sim, u, u.maxHp * 0.01, u, true); }
  if (wears(u, "baxter:weapon") && swing % VOLLEY === 0) for (const e of enemies(sim).filter((e) => e !== target && !e.hidden && e.x < FIELD - 4)) { sim.events.push({ t: "arc", from: u.id, to: e.id, talent: "jewel" }); hurt(sim, e, power(u) * LEGEND_N["baxter:weapon"], false, u); }
  if (has(u, "ricochet")) for (const e of enemies(sim).filter((e) => e !== target && !e.hidden && e.x < FIELD - 4).sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x)).slice(0, 2)) { sim.events.push({ t: "arc", from: target.id, to: e.id, talent: "ricochet" }); hurt(sim, e, power(u) * 0.6, false, u); }
  if (has(u, "slippers") && (u.zaps = (u.zaps ?? 0) + 1) % 10 === 0) for (const e of enemies(sim).filter((e) => !e.hidden && e.x < FIELD - 4)) { sim.events.push({ t: "arc", from: u.id, to: e.id, talent: "slippers" }); hurt(sim, e, power(u) * 0.6, false, u); }
  u.flip = randInt(sim.rng, 0, 1);
}

/** Quanto tempo o chefão fica exposto depois que o escudo quebra. */
const OPEN_TICKS = 40;
/** Preparo de cada golpe, em décimos: é o aviso para quem assiste e a chance de interromper. */
const WINDUP: Record<OldSkill, number> = { sludge: 10, laser: 13, boom: 40, books: 14, rockets: 12, mines: 12, thorns: 12, beam: 16, slam: 15, serenade: 16, crows: 10 };

/** Corta o golpe que estava sendo preparado. */
function stagger(sim: Sim, u: Unit) {
  if (!u.cast) return;
  u.cast = "";
  u.charge = 0;
  u.ability = Math.max(u.ability, 35);
  sim.events.push({ t: "interrupt", id: u.id });
}

/** Quantos ajudantes chamados cabem ao mesmo tempo. */
const CALLED = { boss: 4, camp: 10 };
/** Golpe da tabela BLOWS. Devolve quem levou. */
function blow(sim: Sim, u: Unit, b: Blow, alive: Unit[], later: (h: Unit, wait: number, n: number) => void) {
  const front = vanguard(u, alive), byLine = [...alive].sort((a, z) => a.line - z.line), hurtMost = alive.reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a));
  const loud = taunting(alive);
  const at = { front: [front], back: [loud ?? byLine.at(-1)!], weak: [loud ?? hurtMost], two: byLine.slice(0, 2), all: byLine, lines: byLine }[b.hit];
  for (const h of at) {
    if (b.n) for (let i = 0; i < (b.times ?? 1); i++) later(h, (b.wait ?? 0) + i * (b.gap ?? 0) + (b.hit === "lines" ? h.line * (b.gap ?? 0) : 0), b.n);
    if (b.stun) h.stun = Math.max(h.stun, b.stun);
    if (b.sore) h.sore = Math.max(h.sore, b.sore);
    if (b.weak) h.weak = Math.max(h.weak, b.weak);
    if (b.pull) h.x = Math.max(h.x, Math.min(u.x - 24, h.x + b.pull));
  }
  if (b.drink) heal(sim, u, u.maxHp * b.drink);
  if (b.mend) for (const e of enemies(sim)) heal(sim, e, e.maxHp * b.mend * (e.boss ? 0.3 : 1));
  if (b.steal && !u.fed) { u.fed = Math.max(1, Math.round(6 * soulsAt(earned(sim)))); sim.events.push({ t: "theft", id: u.id, n: u.fed }); }
  if (b.call) for (let i = 0; i < b.call.many && enemies(sim).filter((e) => !e.boss).length < (u.boss ? CALLED.boss : CALLED.camp); i++) {
    const c = addHaunt(sim, b.call.kind, b.call.tier, 0);
    place(c, u.boss ? 1 : u.line, i % 2 ? 1 : -1);
    c.x = u.x - 18 - i * 12;
    c.stun = 8;
  }
  return at;
}

/** Solta o golpe preparado. `n` é a força, em golpes comuns do inimigo. */
function unleash(sim: Sim, u: Unit, alive: Unit[], rage: number) {
  const skill = u.cast as FoeSkill, big = u.tier === 3, front = vanguard(u, alive), burn = (sim.burn ??= []);
  u.cast = "";
  const base = u.atk * rage, hit: Unit[] = [], later = (h: Unit, wait: number, n: number) => { if (!hit.includes(h)) hit.push(h); burn.push({ at: sim.tick + wait, to: h.id, n: base * n }); };
  if (isBlow(skill)) {
    const at = blow(sim, u, BLOWS[skill], alive, later);
    sim.events.push({ t: "skill", id: u.id, skill, to: at.map((h) => h.id) });
    return;
  }
  switch (skill) {
    // poça: fere aos poucos; a do tier III pega o time todo
    case "sludge": for (const h of big ? alive : [front]) for (let i = 0; i < 4; i++) later(h, 5 + i * 4, big ? 0.3 : 0.45); break;
    // raio que varre os dois da frente
    case "laser": for (const h of [...alive].sort((a, b) => a.line - b.line).slice(0, big ? 3 : 2)) for (let i = 0; i < 3; i++) later(h, 1 + i * 2, big ? 0.45 : 0.38); break;
    case "boom": for (const h of alive) if (u.x - h.x < (big ? 150 : 90)) later(h, 0, big ? 2.2 : 1.8); break;
    // livros em cima de quem está na frente, que cochila
    case "books": for (let i = 0; i < 6; i++) later(front, 2 + i, 0.25); front.stun = Math.max(front.stun, 9); break;
    case "rockets": for (let i = 0; i < (big ? 5 : 3); i++) later(front, 4 + i * 2, 0.6); break;
    case "mines": for (const h of big ? alive : [front]) { later(h, 6, big ? 0.7 : 1.1); h.sore = 50; } break;
    case "thorns": for (const h of alive) if (h === front || u.x - h.x < 70) later(h, 0, big ? 1.6 : 1.3); break;
    // chefões
    case "beam": for (let i = 0; i < 6; i++) later(front, i * 3, 0.55); break;
    case "slam": for (const h of alive) later(h, 0, h === front ? 1.5 : 0.9); break;
    case "serenade": for (const h of alive) for (let i = 0; i < 3; i++) later(h, 2 + i * 4, 0.36); front.stun = Math.max(front.stun, 8); break;
    case "crows": u.hidden = 16; sim.events.push({ t: "vanish", id: u.id }); return;
  }
  sim.events.push({ t: "skill", id: u.id, skill, to: hit.map((h) => h.id) });
}

/** Golpes de inimigo que caem depois do lançamento. */
function landBurn(sim: Sim) {
  if (!sim.burn?.length) return;
  const now = sim.burn.filter((d) => d.at <= sim.tick);
  sim.burn = sim.burn.filter((d) => d.at > sim.tick);
  for (const d of now) { const h = heroes(sim).find((x) => x.id === d.to); if (!h) continue; if (has(h, "shadow") && rand(sim.rng) < h.dodge) dodged(sim, h); else hurt(sim, h, d.n); }
}

/** Os golpes do chefão na vida em que ele está; quem tem duas guarda o golpe final para a segunda. */
const formOf = (u: Unit) => { const plan = planOf(u.kind); return !plan.second ? plan : u.reborn === undefined ? { ...plan, last: undefined } : { ...plan, moves: plan.second }; };
/** Chefão: muda em dois pontos da vida. No primeiro chama ajuda; no segundo ruge e acelera. */
function bossStage(sim: Sim, u: Unit) {
  const plan = formOf(u), k = u.hp / u.maxHp;
  if (u.stage === 0 && k <= plan.marks[0]) {
    u.stage = 1;
    sim.events.push({ t: "stage", id: u.id });
    for (const lane of [-1, 1]) place(addHaunt(sim, plan.call, sim.curve > 40 ? 2 : 1, 0), 1, lane);
  } else if (u.stage === 1 && k <= plan.marks[1]) {
    u.stage = 2;
    u.every *= 0.75;
    // o golpe final vem logo depois do rugido
    if (plan.last) u.ability = Math.min(u.ability, 6);
    sim.events.push({ t: "stage", id: u.id });
  }
}

/** Espaço entre duas linhas paradas. */
const LINE_GAP = 22;
/** Quantas linhas do mesmo alcance ainda estão de pé na frente dele, até duas. */
function queue(sim: Sim, u: Unit) {
  // quem caça passa pelos outros, sem esperar a vez
  if (u.boss || u.hunt || u.line === RARE_LINE) return 0;
  return Math.min(2, new Set(enemies(sim).filter((e) => !e.boss && e.melee === u.melee && e.line < u.line).map((e) => e.line)).size);
}

/** Ninguém na tela: o resto da onda vem correndo, todos juntos, para manter a formação. */
function hurryUp(sim: Sim) {
  const left = enemies(sim);
  if (!left.length) return;
  const gap = Math.min(...left.map((e) => e.x)) - (FIELD - 6);
  if (gap > 0) for (const e of left) e.x -= Math.min(RUSH.away, gap);
}

function enemyTurn(sim: Sim, u: Unit, rage: number) {
  if (u.weak > 0) rage *= 0.4;
  const alive = heroes(sim);
  if (!alive.length) return;
  const front = vanguard(u, alive);
  if (u.hidden > 0) {
    // o Troubadour volta do bando de corvos atacando todo mundo
    if (--u.hidden === 0) for (const h of alive) { sim.events.push({ t: "crows", from: u.id, to: h.id }); hurt(sim, h, u.atk * 0.9 * rage); }
    return;
  }
  if (u.boss) {
    if (isChief(u)) u.room = Math.min(u.maxHp * DUEL.burst, (u.room ?? 0) + u.maxHp * DUEL.drain);
    bossStage(sim, u);
    if (u.open > 0) { if (--u.open === 0) u.shield = u.maxShield; }
    else u.shield = Math.min(u.maxShield, u.shield + u.maxShield * 0.006);
  }
  // cada linha espera atrás da que está na frente dela; quem atira de longe já ataca de lá, quem luta de perto espera a vez
  const wait = queue(sim, u) * LINE_GAP, dist = u.x - front.x - wait, turn = !u.melee || !wait;
  const late = u.x - MIDDLE.foe - wait;
  u.moving = !u.cast && (dist > u.range || late > 0);
  // longe da briga ele aperta o passo; perto, volta ao andar dele
  const pace = u.speed * (u.hunt ? RUSH.hunt : 1) * (late > 0 || dist - u.range > RUSH.stop ? RUSH.near : 1);
  if (u.moving) u.x -= Math.min(pace, Math.max(u.speed * 0.3, dist - u.range + 1, late));
  // passou do alvo, porque alguém o provocou: volta
  else if (u.melee && !u.cast && dist < -u.range) { u.x += Math.min(pace, -dist - u.range + 1); u.moving = true; }
  if (u.cast) {
    if (--u.charge <= 0) { unleash(sim, u, alive, rage); u.cd = Math.max(u.cd, 8); }
    return;
  }
  if ((u.boss || u.skill) && u.x < FIELD - 12 && turn && dist <= Math.max(u.range + 10, 60) && --u.ability <= 0) {
    const plan = u.boss ? formOf(u) : undefined, moves = plan?.moves.slice(0, u.knows) ?? [];
    if (plan?.last && u.stage === 2) { if (!u.used) u.hits = moves.length; u.used = true; moves.push(plan.last); }
    u.cast = plan ? moves[u.hits++ % moves.length] : (u.skill as FoeSkill);
    u.charge = u.chargeMax = isBlow(u.cast) ? BLOWS[u.cast].windup : WINDUP[u.cast];
    u.ability = u.boss ? (u.stage === 2 ? 28 : 45) : isRare(u.kind) ? randInt(sim.rng, ...RARE_VISIT.again) : randInt(sim.rng, 80, 120);
    sim.events.push({ t: "windup", id: u.id, skill: u.cast, to: [] });
    return;
  }
  if (--u.cd > 0 || !turn || dist > u.range + 4) return;
  u.cd += u.every;
  strike(sim, u, front, rage);
  u.flip = randInt(sim.rng, 0, 1);
}

/** Alma Penada: levanta sozinha pouco depois de cair, se alguém ainda estiver de pé. */
function wake(sim: Sim) {
  for (const h of sim.units) if (h.dead && h.wakes && sim.tick >= h.wakes) {
    Object.assign(h, { dead: false, back: 0, wakes: undefined, falls: Math.max(0, h.falls - 1), hp: Math.round(h.maxHp * 0.5), immortal: 10, stun: 0, sore: 0, form: "", formFor: 0, shield: 0 });
    sim.events.push({ t: "revive", id: h.id });
  }
}

/** O herói volta com metade da vida, correndo do canto da tela até o lugar dele. */
function comeBack(sim: Sim, h: Unit) {
  Object.assign(h, { dead: false, back: 0, wakes: undefined, hp: Math.round(h.maxHp * 0.5), x: -24, stun: 0, sore: 0, weak: 0, fury: 0, bait: 0, shield: 0, form: "", formFor: 0, aim: 0, ability: Math.max(h.ability, SPECIAL_TICKS / 2) });
  sim.events.push({ t: "return", id: h.id });
}

/** Acampamento novo na tela: quem tem Carta na Manga já começa com parte do especial. */
function greet(sim: Sim) {
  const camp = sim.units.reduce((n, e) => (e.side === "enemy" && e.x < FIELD - 4 && e.line < RARE_LINE ? Math.max(n, Math.floor(e.line / PACK_LINES)) : n), -1);
  if (camp <= (sim.camp ?? -1)) return;
  sim.camp = camp;
  // o farol cega o bando que acabou de chegar
  if (heroes(sim).some((h) => wears(h, "rats:head"))) for (const e of enemies(sim)) if (e.x < FIELD - 4) e.stun = Math.max(e.stun, e.boss ? 4 : LEGEND_N["rats:head"]);
  for (const h of heroes(sim)) if (h.perks?.ready) h.ability = Math.max(Math.min(h.ability, CAST_TICKS), Math.round(h.ability - cooldown(h) * h.perks.ready));
}

/** De quanto em quanto tempo saem as curas pequenas das funções, em décimos. */
const TEND_TICKS = 10;

/** Avança um décimo de segundo. */
export function step(sim: Sim): void {
  if (sim.phase === "dead") return;
  sim.tick++;
  wake(sim);
  for (const h of sim.units) if (h.side === "hero" && h.dead && h.back > 0 && --h.back === 0) comeBack(sim, h);
  if (sim.phase === "walk") {
    for (const h of heroes(sim)) { h.x += Math.max(-HERO_PACE - 3, Math.min(HERO_PACE + 3, h.home - h.x)); h.moving = true; recharge(sim, h); }
    if (--sim.timer > 0) return;
    sim.wave++;
    sim.entered++;
    sim.curve = curveAt(sim.place, sim.wave);
    sim.phase = "fight";
    sim.fightTicks = 0;
    spawnWave(sim);
    for (const h of heroes(sim)) {
      grow(sim, h);
      h.rests = undefined;
      const ward = (h.perks?.ward ?? 0) + (wears(h, "baxter:chest") ? LEGEND_N["baxter:chest"] : 0);
      if (ward) h.shield = h.maxShield = Math.max(h.shield, Math.round(h.maxHp * ward));
      if (h.relic === "healingRite") heal(sim, h, h.maxHp * RELIC_N.healingRite, h);
      spark(sim, h, "start");
      if (h.relic === "goose") h.stack = Math.min(STACK_MAX.goose!, h.stack + 1);
      const prey = h.relic === "sacrifice" ? enemies(sim).filter((e) => !e.boss).sort((a, b) => a.maxHp - b.maxHp)[0] : undefined;
      if (prey) { h.stack = Math.min(STACK_MAX.sacrifice!, h.stack + 1); sim.events.push({ t: "eat", id: prey.id }); kill(sim, prey); }
    }
    return;
  }

  sim.fightTicks++;
  greet(sim);
  const limit = wrathAt(sim), rage = rageOf(sim, limit);
  if (sim.fightTicks === limit) sim.events.push({ t: "enrage" });
  landDue(sim);
  landBurn(sim);
  landEmbers(sim);
  hurryUp(sim);
  for (const u of [...sim.units]) {
    if (u.dead) continue;
    if (u.weak > 0) u.weak--;
    if (u.fury > 0) u.fury--;
    if (u.sore > 0) u.sore--;
    if (u.brace) u.brace--;
    if (u.bait > 0) u.bait--;
    if (u.formFor > 0 && (--u.formFor === 0 || (u.side === "hero" && u.shield <= 0))) { if (u.side === "hero") u.shield = 0; u.form = ""; u.formFor = 0; }
    if (u.immortal > 0) u.immortal--;
    if (u.perks?.regen) heal(sim, u, (u.maxHp * u.perks.regen) / TICKS_PER_SECOND, u, true);
    if (has(u, "secondWind") && sim.tick - (u.hitAt ?? 0) > 20) heal(sim, u, (u.maxHp * 0.04) / TICKS_PER_SECOND, u, true);
    if (sim.fightTicks % CLOCK === 0) spark(sim, u, "clock");
    // só o que falta: o que sobra não vira escudo
    const patch = (h: Unit, per: number) => { const n = Math.min(h.maxHp - h.hp, h.maxHp * per * (TEND_TICKS / TICKS_PER_SECOND)); if (n > 0) heal(sim, h, n, u, true); };
    if (sim.fightTicks % TEND_TICKS === 0) {
      if (u.role === "Frontline") patch(u, AID.recover);
      if (u === heroes(sim).find((h) => h.role === "Suporte")) for (const h of heroes(sim)) patch(h, AID.tend);
    }
    if (u.perks?.aid && sim.fightTicks % 30 === 0) {
      const hurtOne = heroes(sim).reduce((a, h) => (h.hp / h.maxHp < a.hp / a.maxHp ? h : a));
      if (hurtOne.hp < hurtOne.maxHp) heal(sim, hurtOne, u.care * u.perks.aid, u);
    }
    if (u.relic === "unstoppable") u.stun = 0;
    if (u.stun > 0) { u.stun--; u.moving = false; if (u.cast) stagger(sim, u); continue; }
    if (u.side === "hero") heroTurn(sim, u);
    else enemyTurn(sim, u, rage);
  }

  if (!heroes(sim).length) {
    sim.phase = "dead";
    sim.events.push({ t: "wipe" });
    return;
  }
  if (enemies(sim).length) return;
  // quem estava preparando o especial recomeça o preparo na próxima onda
  for (const h of heroes(sim)) { h.dashing = undefined; if (h.ability < CAST_TICKS && !soothes(h)) h.ability = CAST_TICKS; }
  sim.due = [];
  sim.embers = [];
  sim.burn = [];
  sim.events.push({ t: "clear" });
  const bossDown = sim.wave === sim.bossAt;
  const { worth, full } = xpAtPlace(sim.place, sim.wave, earned(sim)), foes = sim.units.filter((u) => u.side === "enemy");
  const mean = foes.reduce((n, u) => n + (u.boss ? FOE_XP.boss : isRare(u.kind) ? FOE_XP.rare : FOE_XP.tier[u.tier]), 0) / Math.max(1, foes.length);
  sim.events.push({ t: "xp", n: waveXp(sim.fightTicks + WALK_TICKS, bossDown, worth, foes.length ? mean : 1) * (1 + teamPerk(sim, "xp")), full });
  const { waves, hunt } = PLACES[sim.place], { set } = stage(sim), luck = luckAt(sim.place, sim.wave);
  if (bossDown) {
    const fell = sim.units.find((u) => u.side === "enemy" && u.boss);
    for (const item of rollBossLoot(sim.rng, fell ? bossRank(fell) : "captain", set, earned(sim), luck)) dropItem(sim, item);
    sim.beaten++;
    if (sim.wave >= waves) {
      sim.events.push({ t: "cleared", place: sim.place });
      if (hunt) { sim.won = true; sim.phase = "dead"; return; }
      // o fim do local é o começo do próximo, sem parar a run; depois do último não há outro
      if (!sim.stay && sim.place < PARK) sim.place++;
      sim.wave = 0;
    }
    nextBoss(sim);
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * 0.5);
  } else {
    // a primeira onda vencida sempre solta algo: nenhuma run termina de mãos vazias
    // esse item garantido não sorteia cosmético, senão bastaria desistir e recomeçar sem parar
    const lucky = rand(sim.rng) < LOOT.wave;
    if (lucky || sim.entered === 1) dropItem(sim, rollItem(sim.rng, earned(sim), set, luck), lucky);
    for (const h of heroes(sim)) heal(sim, h, h.maxHp * 0.4);
  }
  // o sinal vem na onda anterior ao chefão, sem dizer o número
  if (sim.wave + 1 === sim.bossAt) sim.events.push({ t: "omen" });
  // chefão vencido traz todo mundo de volta na hora
  if (bossDown) for (const h of sim.units) if (h.side === "hero" && h.dead) comeBack(sim, h);
  sim.phase = "walk";
  sim.timer = WALK_TICKS;
}

/** Os três heróis na ordem do palco: quem está atrás à esquerda, a frente à direita. */
export const lineup = (sim: Sim) => sim.units.filter((u) => u.side === "hero").sort((a, b) => b.line - a.line || a.lane - b.lane);
export const omenNow = (sim: Sim) => sim.phase !== "dead" && ((sim.phase === "walk" && sim.wave + 1 === sim.bossAt) || (sim.phase === "fight" && sim.wave === sim.bossAt));

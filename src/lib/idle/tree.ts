import type { Stats } from "../types";
import { PER_POINT, type Perk, type Perks } from "./cosmetics";

/**
 * Árvore de habilidades: uma só para todas as cartas, com seis braços, um por atributo. Cada carta gasta os próprios pontos.
 * Só dados e contas: o servidor também usa, para conferir o que chega.
 */
export const ARM_KEYS = ["MIR", "MOV", "CON", "SUP", "MAC", "POL"] as const satisfies readonly (keyof Stats)[];
export type Arm = (typeof ARM_KEYS)[number];
export const ARM_COLOR: Record<Arm, string> = { MIR: "#ff9a3c", MOV: "#ffe14a", CON: "#ff6a5c", SUP: "#5fe0a0", MAC: "#5fb8ff", POL: "#c08cff" };

/** Habilidades que mudam a luta, em vez de só somar número. As 12 primeiras são os poderes finais: um por braço, sempre com um preço. */
export const FINALS = ["glass", "ricochet", "shadow", "frenzy", "colossus", "ghost", "barrier", "rite", "restless", "interest", "echo", "overflow"] as const;
export const BIGS = ["headhunt", "pierce", "slippers", "firstGear", "returnFire", "secondWind", "nova", "kevlar", "omnicharge", "trophies", "spiritBurn", "exposure"] as const;
export type Talent = (typeof FINALS)[number] | (typeof BIGS)[number];
/** Quanto cada uma soma no poder mostrado, em pontos de cem. Medido em lutas simuladas. */
export const TALENT_WORTH: Record<Talent, number> = {
  glass: 6, ricochet: 6, shadow: 6, frenzy: 6, colossus: 6, ghost: 6, barrier: 6, rite: 6, restless: 6, interest: 6, echo: 6, overflow: 6,
  headhunt: 3, pierce: 3, slippers: 3, firstGear: 3, returnFire: 3, secondWind: 3, nova: 3, kevlar: 3, omnicharge: 3, trophies: 3, spiritBurn: 3, exposure: 3,
};

/** Habilidades com nome próprio que só somam números. */
type Named = readonly [key: string, ...perks: Perk[]];
/** Um lado do tronco: a pequena de entrada e as duas escolhas que saem dela. No alto do braço, a segunda escolha é um poder. */
type Side = readonly [near: Perk, one: Named, other: Named | Talent];
type Tier = { hub: Perk; left: Side; right: Side };
type ArmPlan = { root: Perk; tiers: readonly [Tier, Tier, Tier]; finals: readonly [Talent, Talent] };
/**
 * Regras do mapa, conferidas em test/idle.test.ts: numa bifurcação os dois lados custam e valem o mesmo e não repetem efeito;
 * e nenhuma habilidade repete o efeito de outra ligada a ela.
 */
const PLAN = {
  MIR: { root: "atk", finals: ["glass", "ricochet"], tiers: [
    { hub: "crit", left: ["opening", ["quickDraw", "atk", "haste"], ["heldBreath", "crit", "boss"]], right: ["atk", ["ironButt", "stun", "finish"], ["fastBullet", "opening", "haste"]] },
    { hub: "atk", left: ["sharp", ["markedBullet", "haste", "boss"], ["mercy", "finish", "crit"]], right: ["crit", ["cleanScope", "opening", "sharp"], ["bossHunt", "boss", "atk"]] },
    { hub: "crit", left: ["atk", ["eliteShot", "crit", "finish"], "headhunt"], right: ["finish", ["heavyCaliber", "atk", "sharp"], "pierce"] },
  ] },
  MOV: { root: "haste", finals: ["shadow", "frenzy"], tiers: [
    { hub: "dodge", left: ["rage", ["danceStep", "grit", "opening"], ["newShoes", "haste", "dodge"]], right: ["haste", ["sideGlance", "dodge", "regen"], ["zipline", "opening", "atk"]] },
    { hub: "haste", left: ["rage", ["tightrope", "opening", "regen"], ["slide", "dodge", "grit"]], right: ["grit", ["roofJump", "stun", "atk"], ["hotBlood", "rage", "haste"]] },
    { hub: "dodge", left: ["haste", ["windFeet", "dodge", "opening"], "slippers"], right: ["rage", ["adrenaline", "haste", "leech"], "firstGear"] },
  ] },
  CON: { root: "hp", finals: ["colossus", "ghost"], tiers: [
    { hub: "armor", left: ["regen", ["hedge", "thorns", "grit"], ["thickHide", "armor", "hp"]], right: ["hp", ["closedFist", "grit", "leech"], ["soup", "regen", "ward"]] },
    { hub: "hp", left: ["grit", ["coldBlood", "regen", "leech"], ["ironThorns", "thorns", "armor"]], right: ["regen", ["lockedGate", "armor", "ward"], ["lastStand", "grit", "hp"]] },
    { hub: "armor", left: ["thorns", ["rampart", "hp", "grit"], "returnFire"], right: ["hp", ["stoneSkin", "armor", "regen"], "secondWind"] },
  ] },
  SUP: { root: "care", finals: ["barrier", "rite"], tiers: [
    { hub: "aid", left: ["ready", ["hotCoffee", "tempo", "regen"], ["healingHands", "care", "aid"]], right: ["care", ["umbrella", "ward", "ready"], ["firstAid", "aid", "hp"]] },
    { hub: "care", left: ["aid", ["nightShift", "tempo", "armor"], ["shieldHug", "ward", "hp"]], right: ["ward", ["warmBlanket", "regen", "aid"], ["strongPrayer", "care", "ready"]] },
    { hub: "ward", left: ["care", ["doctorBag", "aid", "ready"], "nova"], right: ["aid", ["saltWall", "ward", "care"], "kevlar"] },
  ] },
  MAC: { root: "tempo", finals: ["restless", "interest"], tiers: [
    { hub: "souls", left: ["ready", ["exactChange", "souls", "opening"], ["minimap", "tempo", "xp"]], right: ["tempo", ["privateLesson", "xp", "ready"], ["fullUrn", "souls", "care"]] },
    { hub: "tempo", left: ["xp", ["piggyBank", "souls", "magic"], ["rotation", "tempo", "haste"]], right: ["ready", ["objective", "boss", "haste"], ["farm", "souls", "xp"]] },
    { hub: "xp", left: ["tempo", ["fullSchedule", "ready", "souls"], "omnicharge"], right: ["souls", ["gameSense", "tempo", "xp"], "trophies"] },
  ] },
  POL: { root: "magic", finals: ["echo", "overflow"], tiers: [
    { hub: "tempo", left: ["blast", ["cauldron", "ready", "leech"], ["dogEar", "magic"]], right: ["magic", ["blackCandle", "blast", "opening"], ["secondPick", "tempo", "stun"]] },
    { hub: "magic", left: ["ready", ["spiritHunger", "leech", "boss"], ["stickyHex", "magic", "stun"]], right: ["tempo", ["bloodPact", "leech", "ready"], ["mysticBurst", "blast", "magic"]] },
    { hub: "ready", left: ["magic", ["chalkCircle", "tempo", "blast"], "spiritBurn"], right: ["blast", ["forbiddenWord", "magic", "stun"], "exposure"] },
  ] },
} as const satisfies Record<Arm, ArmPlan>;
/** Uma ponte entre cada braço e o vizinho da direita. */
const BRIDGES = { MIR: ["lightTrigger", "crit", "haste"], MOV: ["catSkin", "dodge", "hp"], CON: ["bigHeart", "hp", "care"], SUP: ["warTable", "care", "tempo"], MAC: ["pocketGrimoire", "tempo", "magic"], POL: ["hexedBullet", "magic", "atk"] } as const satisfies Record<Arm, Named>;
type Tiers = (typeof PLAN)[Arm]["tiers"][number];
type Choice = (Tiers["left"] | Tiers["right"])[1 | 2];
export type NamedKey = Exclude<Choice, string>[0] | (typeof BRIDGES)[Arm][0];

export type NodeKind = "root" | "small" | "mid" | "bridge" | "strong" | "big" | "final";
export const COST: Record<NodeKind, number> = { root: 1, small: 1, mid: 2, bridge: 2, strong: 3, big: 3, final: 5 };
/** Quanto de cada efeito vale um ponto na árvore. Parte da conta dos cosméticos, com os ajustes medidos aqui. */
export const PER: Record<Perk, number> = { ...PER_POINT, atk: 0.041, haste: 0.035, crit: 0.043, dodge: 0.016, leech: 0.0023, blast: 0.8, rage: 0.13, hp: 0.029, magic: 0.085, tempo: 0.029, boss: 0.26, opening: 0.42, ready: 0.4, stun: 0.056, aid: 0.0105, armor: 0.018, regen: 0.0004, care: 0.09, thorns: 0.019, sharp: 0.65, grit: 0.028 };
/** Quanto do poder do herói cada tipo vale, em pontos de cem. O caro rende um pouco mais por ponto, para valer o caminho. */
const NODE_WORTH = { root: 0.5, small: 0.5, mid: 1.2, bridge: 1.2, strong: 3 } as const;
/** Dano, crítico e execução se multiplicam entre si, e cura e tempo rendem menos juntos: sem estes pesos, o braço de Mira ia o dobro mais longe que o de Suporte. Medido em lutas simuladas com 45 pontos num braço só. */
export const ARM_WORTH: Partial<Record<Arm, number>> = { MIR: 0.5, MOV: 0.95, CON: 1.2, SUP: 1.5, MAC: 1.75, POL: 0.85 };
/** Pontos que o braço pede antes de abrir o poder final dele. */
export const FINAL_GATE = 15;

export type TreeNode = { id: string; arm: Arm; kind: NodeKind; cost: number; /** Lugar no mapa, com a maçã em (0, 0). */ x: number; y: number; perks: Perks; name?: NamedKey; talent?: Talent; links: string[]; /** Poder final do mesmo braço: aprendido um, o outro fecha. */ rival?: string };

/** Folga do mapa: afasta tudo do centro na mesma medida, para os ícones grandes não se encostarem. */
export const SPREAD = 1.2;
const NODES = new Map<string, TreeNode>();
{
  const give = (arm: Arm, kind: keyof typeof NODE_WORTH, ...keys: Perk[]): Perks => Object.fromEntries(keys.map((k) => [k, (PER[k] * NODE_WORTH[kind] * (ARM_WORTH[arm] ?? 1)) / keys.length]));
  ARM_KEYS.forEach((arm, a) => {
    const plan: ArmPlan = PLAN[arm], turn = ((-90 + a * 60) * Math.PI) / 180, id = (s: string) => `${arm}-${s}`;
    // `out` é a distância do centro e `side`, o quanto sai para os lados do tronco
    const put = (s: string, kind: NodeKind, out: number, side: number, rest: Partial<TreeNode>, ...links: string[]) =>
      NODES.set(id(s), { id: id(s), arm, kind, cost: COST[kind], x: Math.round(SPREAD * (out * Math.cos(turn) - side * Math.sin(turn))), y: Math.round(SPREAD * (out * Math.sin(turn) + side * Math.cos(turn))), perks: {}, links: links.map(id), ...rest });
    put("root", "root", 160, 0, { perks: give(arm, "root", plan.root) });
    plan.tiers.forEach((tier, t) => {
      const out = 285 + t * 165, hub = `hub${t}`;
      put(hub, "small", out, 0, { perks: give(arm, "small", tier.hub) }, t ? `hub${t - 1}` : "root");
      ([["left", -1], ["right", 1]] as const).forEach(([key, way]) => {
        const [near, one, other] = tier[key], s = `${t}${key}`, top = t === 2;
        const add = (at: string, out: number, side: number, [name, ...perks]: Named) => put(`${s}${at}`, top ? "strong" : "mid", out, side, { name: name as NamedKey, perks: give(arm, top ? "strong" : "mid", ...perks) }, `${s}A`);
        put(`${s}A`, "small", out + 26, way * 72, { perks: give(arm, "small", near) }, hub);
        add("B", out + 10, way * (t ? 140 : 124), one);
        if (typeof other === "string") put(`${s}C`, "big", out + 88, way * 138, { talent: other }, `${s}A`); else add("C", out + 92, way * 108, other);
      });
    });
    plan.finals.forEach((talent, i) => put(`final${i}`, "final", 782, i ? 56 : -56, { talent, rival: id(`final${1 - i}`) }, "hub2"));
    const [name, ...perks] = BRIDGES[arm], next = ARM_KEYS[(a + 1) % 6], way = turn + Math.PI / 6;
    NODES.set(id("bridge"), { id: id("bridge"), arm, kind: "bridge", cost: COST.bridge, x: Math.round(SPREAD * 520 * Math.cos(way)), y: Math.round(SPREAD * 520 * Math.sin(way)), perks: give(arm, "bridge", ...perks), name, links: [id("1rightB"), `${next}-1leftB`] });
  });
  // o caminho vale nos dois sentidos
  for (const n of NODES.values()) for (const l of n.links) { const other = NODES.get(l)!; if (!other.links.includes(n.id)) other.links.push(n.id); }
}
export const TREE: readonly TreeNode[] = [...NODES.values()];
export const treeNode = (id: string) => NODES.get(id);
export const TREE_COST = TREE.reduce((n, t) => n + t.cost, 0);

export const spent = (ids: readonly string[], arm?: Arm) => ids.reduce((n, id) => { const t = NODES.get(id); return n + (t && (!arm || t.arm === arm) ? t.cost : 0); }, 0);

/** Por que ainda não dá para aprender, na ordem em que a pessoa resolveria; `null` quando dá. */
export type Barrier = "owned" | "rival" | "far" | "gate" | "points" | null;
export function barrier(ids: readonly string[], node: TreeNode, points: number): Barrier {
  if (ids.includes(node.id)) return "owned";
  if (node.rival && ids.includes(node.rival)) return "rival";
  if (node.kind !== "root" && !node.links.some((l) => ids.includes(l))) return "far";
  if (node.kind === "final" && spent(ids, node.arm) < FINAL_GATE) return "gate";
  return points - spent(ids) < node.cost ? "points" : null;
}
/** A lista só vale se der para aprender tudo nessa ordem com esses pontos. */
export function validTree(ids: unknown, points: number): ids is string[] {
  if (!Array.isArray(ids) || ids.length > TREE.length) return false;
  const got: string[] = [];
  for (const id of ids) { const n = typeof id === "string" ? NODES.get(id) : undefined; if (!n || barrier(got, n, points)) return false; got.push(n.id); }
  return true;
}
export function treePerks(ids: readonly string[] = []): Perks {
  const sum: Perks = {};
  for (const id of ids) for (const [k, v] of Object.entries(NODES.get(id)?.perks ?? {}) as [Perk, number][]) sum[k] = (sum[k] ?? 0) + v;
  return sum;
}
/** Domínio: cada habilidade aprendida dá 1% a mais na especialidade do braço, por cima do que ela diz. A tela só mostra a soma, no nome do braço. */
export const MASTERY = 0.01;
export const mastery = (ids: readonly string[] = [], arm: Arm) => ids.reduce((n, id) => n + (NODES.get(id)?.arm === arm ? MASTERY : 0), 0);
export const talentsOf = (ids: readonly string[] = []): Talent[] => ids.flatMap((id) => NODES.get(id)?.talent ?? []);
/**
 * Almas do reset seguinte a tantos já pagos: 10, 20, 40, 60, 90, 125 mil... O degrau cresce, mas a conta é quadrática e não dobra para sempre:
 * medido nas simulações, quem gasta uns 30% do que ganha paga 3 resets em 25 h de luta, 5 em 60 h e 10 em 200 h.
 */
export const resetPrice = (paid: number) => Math.round((10_000 + 8000 * paid + 3000 * paid * paid) / 5000) * 5000;
/** Esquecer a árvore de uma carta. O preço é um só para todas; até o nível 10 é de graça, para experimentar, e não encarece os outros. */
export const resetCost = (level: number, paid: number) => (level <= 10 ? 0 : resetPrice(paid));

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

/** Habilidades com nome próprio que só somam números: as médias de cada braço e as pontes entre dois. */
type Named = readonly [key: string, ...perks: Perk[]];
type Tier = { hub: Perk; left: readonly [Perk, Perk]; right: readonly [Perk, Perk] };
type ArmPlan = { root: Perk; tiers: readonly [Tier, Tier, Tier]; mids: readonly [Named, Named, Named, Named]; bigs: readonly [Talent, Talent]; finals: readonly [Talent, Talent] };
const PLAN = {
  MIR: {
    root: "atk", tiers: [{ hub: "atk", left: ["crit", "crit"], right: ["atk", "opening"] }, { hub: "atk", left: ["finish", "finish"], right: ["boss", "atk"] }, { hub: "crit", left: ["sharp", "crit"], right: ["sharp", "atk"] }],
    mids: [["heldBreath", "crit", "atk"], ["fastBullet", "atk", "opening"], ["mercy", "finish", "crit"], ["bossHunt", "boss", "atk"]], bigs: ["headhunt", "pierce"], finals: ["glass", "ricochet"],
  },
  MOV: {
    root: "haste", tiers: [{ hub: "haste", left: ["dodge", "dodge"], right: ["haste", "opening"] }, { hub: "haste", left: ["dodge", "grit"], right: ["rage", "haste"] }, { hub: "dodge", left: ["haste", "rage"], right: ["haste", "haste"] }],
    mids: [["newShoes", "haste", "dodge"], ["zipline", "opening", "haste"], ["slide", "dodge", "grit"], ["hotBlood", "rage", "haste"]], bigs: ["slippers", "firstGear"], finals: ["shadow", "frenzy"],
  },
  CON: {
    root: "hp", tiers: [{ hub: "hp", left: ["armor", "hp"], right: ["regen", "hp"] }, { hub: "hp", left: ["thorns", "armor"], right: ["grit", "hp"] }, { hub: "armor", left: ["thorns", "hp"], right: ["regen", "grit"] }],
    mids: [["thickHide", "armor", "hp"], ["soup", "regen", "hp"], ["ironThorns", "thorns", "armor"], ["lastStand", "grit", "hp"]], bigs: ["returnFire", "secondWind"], finals: ["colossus", "ghost"],
  },
  SUP: {
    root: "care", tiers: [{ hub: "care", left: ["care", "care"], right: ["aid", "care"] }, { hub: "care", left: ["ward", "ward"], right: ["long", "care"] }, { hub: "aid", left: ["care", "aid"], right: ["ward", "regen"] }],
    mids: [["healingHands", "care"], ["firstAid", "aid", "care"], ["shieldHug", "ward", "hp"], ["strongPrayer", "care", "long"]], bigs: ["nova", "kevlar"], finals: ["barrier", "rite"],
  },
  MAC: {
    root: "tempo", tiers: [{ hub: "tempo", left: ["tempo", "xp"], right: ["souls", "souls"] }, { hub: "tempo", left: ["tempo", "long"], right: ["souls", "xp"] }, { hub: "tempo", left: ["tempo", "tempo"], right: ["xp", "souls"] }],
    mids: [["minimap", "tempo", "xp"], ["fullUrn", "souls", "tempo"], ["rotation", "tempo", "long"], ["farm", "souls", "xp"]], bigs: ["omnicharge", "trophies"], finals: ["restless", "interest"],
  },
  POL: {
    root: "magic", tiers: [{ hub: "magic", left: ["magic", "magic"], right: ["magic", "tempo"] }, { hub: "magic", left: ["long", "long"], right: ["blast", "magic"] }, { hub: "magic", left: ["magic", "stun"], right: ["magic", "blast"] }],
    mids: [["dogEar", "magic"], ["secondPick", "magic", "tempo"], ["stickyHex", "long", "magic"], ["mysticBurst", "blast", "magic"]], bigs: ["spiritBurn", "exposure"], finals: ["echo", "overflow"],
  },
} as const satisfies Record<Arm, ArmPlan>;
/** Uma ponte entre cada braço e o vizinho da direita. */
const BRIDGES = { MIR: ["lightTrigger", "crit", "haste"], MOV: ["catSkin", "dodge", "hp"], CON: ["bigHeart", "hp", "care"], SUP: ["warTable", "care", "tempo"], MAC: ["pocketGrimoire", "tempo", "magic"], POL: ["hexedBullet", "magic", "atk"] } as const satisfies Record<Arm, Named>;
export type NamedKey = (typeof PLAN)[Arm]["mids"][number][0] | (typeof BRIDGES)[Arm][0];

export type NodeKind = "root" | "small" | "mid" | "bridge" | "big" | "final";
export const COST: Record<NodeKind, number> = { root: 1, small: 1, mid: 2, bridge: 2, big: 3, final: 5 };
/** Quanto do poder do herói cada tipo vale, em pontos de cem. O caro rende um pouco mais por ponto, para valer o caminho. */
const NODE_WORTH = { root: 0.5, small: 0.5, mid: 1.2, bridge: 1.2 } as const;
/** Dano, crítico e execução se multiplicam entre si: sem este desconto, o braço de Mira passava 10 ondas dos outros. */
const ARM_WORTH: Partial<Record<Arm, number>> = { MIR: 0.55 };
/** Pontos que o braço pede antes de abrir o poder final dele. */
export const FINAL_GATE = 15;

export type TreeNode = { id: string; arm: Arm; kind: NodeKind; cost: number; /** Lugar no mapa, com a maçã em (0, 0). */ x: number; y: number; perks: Perks; name?: NamedKey; talent?: Talent; links: string[]; /** Poder final do mesmo braço: aprendido um, o outro fecha. */ rival?: string };

const NODES = new Map<string, TreeNode>();
{
  const give = (arm: Arm, kind: keyof typeof NODE_WORTH, ...keys: Perk[]): Perks => Object.fromEntries(keys.map((k) => [k, (PER_POINT[k] * NODE_WORTH[kind] * (ARM_WORTH[arm] ?? 1)) / keys.length]));
  ARM_KEYS.forEach((arm, a) => {
    const plan: ArmPlan = PLAN[arm], turn = ((-90 + a * 60) * Math.PI) / 180, id = (s: string) => `${arm}-${s}`;
    // `out` é a distância do centro e `side`, o quanto sai para os lados do tronco
    const put = (s: string, kind: NodeKind, out: number, side: number, rest: Partial<TreeNode>, ...links: string[]) =>
      NODES.set(id(s), { id: id(s), arm, kind, cost: COST[kind], x: Math.round(out * Math.cos(turn) - side * Math.sin(turn)), y: Math.round(out * Math.sin(turn) + side * Math.cos(turn)), perks: {}, links: links.map(id), ...rest });
    put("root", "root", 160, 0, { perks: give(arm, "root", plan.root) });
    plan.tiers.forEach((tier, t) => {
      const out = 285 + t * 165, hub = `hub${t}`;
      put(hub, "small", out, 0, { perks: give(arm, "small", tier.hub) }, t ? `hub${t - 1}` : "root");
      ([["left", -1], ["right", 1]] as const).forEach(([key, way], i) => {
        const [near, far] = tier[key], s = `${t}${key}`;
        put(`${s}A`, "small", out + 26, way * 72, { perks: give(arm, "small", near) }, hub);
        put(`${s}B`, "small", out + 12, way * 134, { perks: give(arm, "small", far) }, `${s}A`);
        if (t === 2) put(`${s}C`, "big", out + 96, way * 122, { talent: plan.bigs[i] }, `${s}A`);
        else { const [name, ...perks] = plan.mids[t * 2 + i]; put(`${s}C`, "mid", out + 92, way * 108, { name: name as NamedKey, perks: give(arm, "mid", ...perks) }, `${s}A`); }
      });
    });
    plan.finals.forEach((talent, i) => put(`final${i}`, "final", 775, i ? 52 : -52, { talent, rival: id(`final${1 - i}`) }, "hub2"));
    const [name, ...perks] = BRIDGES[arm], next = ARM_KEYS[(a + 1) % 6], way = turn + Math.PI / 6;
    NODES.set(id("bridge"), { id: id("bridge"), arm, kind: "bridge", cost: COST.bridge, x: Math.round(520 * Math.cos(way)), y: Math.round(520 * Math.sin(way)), perks: give(arm, "bridge", ...perks), name, links: [id("1rightB"), `${next}-1leftB`] });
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
export const talentsOf = (ids: readonly string[] = []): Talent[] => ids.flatMap((id) => NODES.get(id)?.talent ?? []);
/** Almas para esquecer tudo e receber os pontos de volta. Até o nível 10 é de graça, para experimentar. */
export const resetCost = (ids: readonly string[], level: number) => (level <= 10 ? 0 : spent(ids) * 25);

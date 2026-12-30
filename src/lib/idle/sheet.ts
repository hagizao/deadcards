import { PLAIN, cooldown, mend, power, spell, type Unit } from "./engine";
import { LEGEND_N, RELIC_N } from "./items";
import { GIFT_N } from "./powers";
import type { Perk, Perks } from "./cosmetics";
import { SPECIALS, type Form } from "./specials";

/** Ficha de um herói em números de jogo, tirada das mesmas contas que a luta usa e com os bônus que ele já ganhou na run. */
export type Sheet = {
  /** Ataque comum: `dps` é a média atacando sem parar, já com os críticos. */
  attack: { hit: number; rate: number; crit: number; critHit: number; dps: number; area: boolean };
  /** Tempos em segundos. `one` é cada golpe no alvo e `times` quantos são; `heal` e `ward` são a média do time. */
  special: { cooldown: number; all?: number; one?: number; times: number; heal?: number; ward?: number; /** O escudo vai só em quem está pior. */ worst: boolean; drink?: number; stun?: number; weak?: number; fury?: number; finish?: number; form?: Form; /** Alcança a tela toda; senão, só quem está perto. */ wide: boolean };
  body: { hp: number; maxHp: number; shield: number; /** Parte do dano que não passa. */ cut: number; dodge: number; /** Dano que precisa vir contra ele, na média, até cair de vida cheia. */ holds: number };
  /** Poderes pequenos que não entram nas contas de cima. */
  perks: Perks;
};

/** Estes já estão somados no dano, na vida e nos tempos. */
export const COUNTED: Perk[] = ["atk", "hp", "crit", "dodge", "haste", "magic", "care", "tempo", "armor", "sharp"];


export function heroSheet(u: Unit, team: Unit[]): Sheet {
  const has = (k: NonNullable<Unit["talents"]>[number]) => !!u.talents?.includes(k);
  const hit = power(u) + (has("overflow") ? 0.4 * spell(u) : 0), crit = Math.min(1, u.crit), sharp = 1.8 + (u.perks?.sharp ?? 0) + (u.relic === "headhunter" ? RELIC_N.headhunter : 0) + (u.legends?.includes("baxter:head") ? LEGEND_N["baxter:head"] : 0);
  const rate = 10 / u.every;
  let mean = 1 + crit * (sharp - 1);
  if (u.gifts?.includes("eye")) mean = (mean * (GIFT_N.eye - 1) + sharp) / GIFT_N.eye;
  if (u.relic === "luckyShot") mean *= 1 + RELIC_N.luckyShot;
  const s = SPECIALS[u.hero] ?? PLAIN[u.role] ?? PLAIN.Flex;
  const care = (k?: number, to = team) => (k ? (to.reduce((n, h) => n + mend(u, h) * (h.talents?.includes("frenzy") ? 0.7 : 1), 0) / Math.max(1, to.length)) * k : undefined);
  return {
    attack: { hit, rate, crit, critHit: hit * sharp, dps: hit * rate * mean, area: u.splash },
    special: {
      cooldown: cooldown(u) / 10, all: s.all && spell(u) * s.all, one: s.one && spell(u) * s.one, times: s.times ?? 1,
      heal: care(s.heal), ward: s.ward && (team.reduce((n, h) => n + mend(u, h), 0) / Math.max(1, team.length)) * s.ward, worst: s.form === "cube", drink: care(s.drink, [u]),
      stun: s.stun && s.stun / 10, weak: s.weak && s.weak / 10, fury: s.fury && s.fury / 10, finish: s.finish, form: s.form, wide: !!s.wide || !u.melee,
    },
    body: { hp: u.dead ? 0 : u.hp, maxHp: u.maxHp, shield: u.shield, cut: 1 - u.taken, dodge: u.dodge, holds: u.maxHp / (u.taken * (1 - u.dodge)) },
    perks: Object.fromEntries(Object.entries(u.perks ?? {}).filter(([k, v]) => v && !COUNTED.includes(k as Perk))),
  };
}

import type { Sheet } from "./sheet";

/** O que a ult faz, em frases montadas dos mesmos números que a luta usa. Entra na ficha do herói. */
type Say = { num: (n: number) => string; sec: (n: number) => string; pct: (n: number) => string };
export type SpecialText = { tell: (s: Sheet["special"], say: Say) => string; charge: string; rush: string };

const join = (...parts: (string | false | undefined | 0)[]) => parts.filter(Boolean).join(" ");

export const SPECIAL_TEXT: Record<"pt" | "en" | "es", SpecialText> = {
  pt: {
    tell: (s, { num, sec, pct }) => join(
      s.all && `Acerta ${s.wide ? "todos os inimigos na tela" : "todos os inimigos por perto"} e causa ${num(s.all)} de dano em cada um.`,
      s.one && (s.times > 1 ? `${s.all ? "E golpeia" : "Golpeia"} um inimigo ${s.times} vezes, com ${num(s.one)} de dano por golpe.` : `${s.all ? "Mais" : "Escolhe um inimigo e causa"} ${num(s.one)} de dano${s.all ? " no alvo principal" : " nele"}.`),
      s.finish && `Bate ${num(s.finish)} vezes mais forte em quem está com menos de 35% da vida.`,
      s.stun && `${s.form === "sleep" ? "Faz dormir" : s.form === "stone" ? "Transforma em pedra" : "Atordoa"} ${s.one ? "o alvo" : "todos eles"} por ${sec(s.stun)}: parado, o inimigo não ataca. Em chefões dura menos.`,
      s.weak && `${s.form === "bunny" ? "Transforma os inimigos em coelhos" : "Enfraquece os inimigos"} por ${sec(s.weak)}: nesse tempo eles causam ${pct(0.6)} menos dano.`,
      s.heal && `Cura cada pessoa do time em ${num(s.heal)}. O que sobra da cura vira um escudo pequeno.`,
      s.ward && (s.worst ? `Protege quem está pior com um escudo de ${num(s.ward)}.` : `Dá a cada pessoa do time um escudo de ${num(s.ward)}.`),
      s.fury && `O time ataca ${pct(0.4)} mais rápido por ${sec(s.fury)}.`,
      s.drink && `Recupera ${num(s.drink)} da própria vida.`,
    ),
    charge: "Dispara sozinha assim que carrega e há inimigo na tela.", rush: "Com ela pronta, avança de uma vez até o inimigo.",
  },
  en: {
    tell: (s, { num, sec, pct }) => join(
      s.all && `Hits ${s.wide ? "every enemy on screen" : "every enemy nearby"} for ${num(s.all)} damage each.`,
      s.one && (s.times > 1 ? `${s.all ? "Also strikes" : "Strikes"} one enemy ${s.times} times, ${num(s.one)} damage per hit.` : s.all ? `Plus ${num(s.one)} damage to the main target.` : `Picks one enemy and deals ${num(s.one)} damage to it.`),
      s.finish && `Hits ${num(s.finish)} times harder on anyone below 35% health.`,
      s.stun && `${s.form === "sleep" ? "Puts" : s.form === "stone" ? "Turns" : "Stuns"} ${s.one ? "the target" : "all of them"}${s.form === "sleep" ? " to sleep" : s.form === "stone" ? " to stone" : ""} for ${sec(s.stun)}: held enemies don't attack. Shorter on bosses.`,
      s.weak && `${s.form === "bunny" ? "Turns enemies into rabbits" : "Weakens enemies"} for ${sec(s.weak)}: meanwhile they deal ${pct(0.6)} less damage.`,
      s.heal && `Heals everyone in the team for ${num(s.heal)}. Leftover healing becomes a small shield.`,
      s.ward && (s.worst ? `Protects whoever is worst off with a ${num(s.ward)} shield.` : `Gives everyone in the team a ${num(s.ward)} shield.`),
      s.fury && `The team attacks ${pct(0.4)} faster for ${sec(s.fury)}.`,
      s.drink && `Recovers ${num(s.drink)} of its own health.`,
    ),
    charge: "Fires by itself as soon as it is charged and an enemy is on screen.", rush: "With it ready, dashes straight to the enemy.",
  },
  es: {
    tell: (s, { num, sec, pct }) => join(
      s.all && `Golpea a ${s.wide ? "todos los enemigos en pantalla" : "todos los enemigos cercanos"} y causa ${num(s.all)} de daño a cada uno.`,
      s.one && (s.times > 1 ? `${s.all ? "Y golpea" : "Golpea"} a un enemigo ${s.times} veces, con ${num(s.one)} de daño por golpe.` : s.all ? `Más ${num(s.one)} de daño al objetivo principal.` : `Elige a un enemigo y le causa ${num(s.one)} de daño.`),
      s.finish && `Pega ${num(s.finish)} veces más fuerte a quien tiene menos del 35% de vida.`,
      s.stun && `${s.form === "sleep" ? "Duerme" : s.form === "stone" ? "Convierte en piedra" : "Aturde"} ${s.one ? "al objetivo" : "a todos"} durante ${sec(s.stun)}: quieto, el enemigo no ataca. En jefes dura menos.`,
      s.weak && `${s.form === "bunny" ? "Convierte a los enemigos en conejos" : "Debilita a los enemigos"} durante ${sec(s.weak)}: en ese tiempo causan ${pct(0.6)} menos de daño.`,
      s.heal && `Cura a cada integrante del equipo ${num(s.heal)}. Lo que sobra de la curación se vuelve un escudo pequeño.`,
      s.ward && (s.worst ? `Protege a quien está peor con un escudo de ${num(s.ward)}.` : `Da a cada integrante del equipo un escudo de ${num(s.ward)}.`),
      s.fury && `El equipo ataca ${pct(0.4)} más rápido durante ${sec(s.fury)}.`,
      s.drink && `Recupera ${num(s.drink)} de su propia vida.`,
    ),
    charge: "Se dispara sola apenas carga y hay un enemigo en pantalla.", rush: "Con ella lista, avanza de una vez hasta el enemigo.",
  },
};

/**
 * O que o especial de cada herói faz na luta. Quem não está aqui usa o especial da função da carta (frente, dano ou suporte).
 * Os desenhos ficam em `heroes/`; aqui é só a regra.
 */

/** Como alguém fica enquanto o efeito dura: o inimigo vira pedra, dorme ou vira coelho; o aliado ganha uma proteção em volta. */
export type Form = "stone" | "sleep" | "bunny" | "cube";

export type Special = {
  /** Atravessa o palco: mesmo quem luta de perto acerta todos, e não só os que estão colados nele. */
  wide?: boolean;
  /** Cura no time inteiro; 1 é a cura de um suporte comum. */
  heal?: number;
  /** Escudo, na mesma medida da cura. `cube` protege só quem está pior. */
  ward?: number;
  /** Dano em todos ao alcance e no alvo principal, em golpes comuns. */
  all?: number; one?: number;
  /** Repete o golpe do alvo principal, com `gap` décimos entre um e outro. */
  times?: number; gap?: number;
  /** Décimos sem agir. Com `one`, só o alvo principal; senão, todos ao alcance. */
  stun?: number;
  /** Décimos batendo bem mais fraco. */
  weak?: number;
  /** Décimos em que o time ataca mais rápido. */
  fury?: number;
  form?: Form;
};

export const SPECIALS: Record<string, Special> = {
  // suportes: curam, protegem ou aceleram o time
  Kelvin: { heal: 1.4 },
  Dynamo: { heal: 1.1 },
  McGinnis: { heal: 1.1 },
  "Nurse Harrow": { heal: 1 },
  Paige: { wide: true, heal: 0.6, all: 1.4 },
  Ivy: { heal: 0.6, fury: 40 },
  Viscous: { ward: 2.4, form: "cube" },
  Celeste: { wide: true, heal: 0.4, all: 1.5 },
  Baba: { wide: true, heal: 0.4, all: 1.5 },
  Rem: { wide: true, all: 0.6, stun: 12, weak: 40, form: "sleep" },
  // controle
  Vyper: { one: 3, stun: 14, form: "stone" },
  Haze: { one: 2.6, stun: 15, form: "sleep" },
  Sinclair: { all: 1.4, weak: 28, form: "bunny" },
  // dano: mais forte e bem mais raro que o ataque comum
  Yamato: { wide: true, all: 2.8 },
  Bebop: { wide: true, all: 2.2 },
  Warden: { all: 2.2 },
  "Lady Geist": { wide: true, all: 2.2 },
  Mina: { wide: true, all: 2 },
  Pocket: { all: 2 },
  "The Doorman": { wide: true, all: 2 },
  Violet: { one: 1.9, times: 3, gap: 3 },
  Graves: { one: 4.4 },
};

/**
 * O que o especial de cada herói faz na luta e com que força. Os desenhos ficam em `heroes/`; aqui é só a regra.
 *
 * Medidas: dano em golpes comuns, cura e escudo em curas de suporte, tempos em décimos de segundo.
 * Como os números foram pensados: quem acerta todos bate menos em cada um; quem segura o inimigo bate menos que quem só fere;
 * quem fere e cura faz as duas coisas pela metade; os grandes ultimates demoram mais a voltar.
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
  /** Cura só em quem usou, na mesma medida de `heal`. */
  drink?: number;
  /** Quantas vezes mais forte em quem está com menos de 35% da vida. */
  finish?: number;
  /** Décimos até poder usar de novo; sem valor, `SPECIAL_TICKS`. */
  every?: number;
};

export const SPECIAL_TICKS = 80;

export const SPECIALS: Record<string, Special> = {
  // cura: quanto mais só cura, mais cura
  Kelvin: { heal: 1.15, every: 85 },
  Dynamo: { heal: 0.95, every: 80 },
  McGinnis: { heal: 0.95, every: 80 },
  "Nurse Harrow": { heal: 0.75, every: 65 },
  Paige: { wide: true, heal: 0.45, all: 1.5, every: 90 },
  Ivy: { heal: 0.5, fury: 40, every: 80 },
  Celeste: { wide: true, heal: 0.35, all: 1.6, every: 85 },
  Baba: { wide: true, heal: 0.35, all: 1.5, stun: 4, every: 85 },
  // proteção e enfraquecimento
  Viscous: { ward: 1.25, form: "cube", every: 80 },
  Rem: { wide: true, all: 0.9, stun: 12, weak: 50, form: "sleep", every: 95 },
  Sinclair: { wide: true, all: 1.6, weak: 32, form: "bunny", every: 80 },
  // controle em um alvo: segura mais tempo
  Haze: { one: 3.3, stun: 15, form: "sleep", every: 70 },
  Vyper: { one: 3.8, stun: 14, form: "stone", every: 75 },
  "Mo & Krill": { one: 3.6, stun: 14, drink: 0.5, every: 90 },
  Paradox: { one: 4.2, stun: 12, every: 80 },
  Wraith: { one: 3.2, all: 1, stun: 12, every: 85 },
  "Deadman Danny": { one: 4, all: 1.1, stun: 10, every: 90 },
  Holliday: { one: 2.4, all: 1.7, stun: 8, every: 80 },
  // controle em grupo: segura menos e fere menos
  Abrams: { wide: true, all: 1.7, stun: 10, drink: 0.5, every: 95 },
  Lash: { wide: true, all: 2.1, stun: 10, every: 95 },
  Billy: { wide: true, all: 1.9, stun: 8, every: 85 },
  Mirage: { wide: true, all: 2.2, stun: 6, every: 80 },
  Solomon: { wide: true, all: 2.6, stun: 5, every: 85 },
  "The Doorman": { wide: true, all: 2.5, stun: 4, every: 85 },
  // dano em todos
  Yamato: { wide: true, all: 3.6, every: 90 },
  Bebop: { wide: true, all: 3.8, every: 100 },
  Seven: { wide: true, all: 3.7, every: 100 },
  Mina: { wide: true, all: 3.5, every: 95 },
  Infernus: { wide: true, all: 3.2, every: 90 },
  "Grey Talon": { wide: true, all: 3.1, every: 85 },
  Apollo: { wide: true, all: 3.1, every: 85 },
  Warden: { wide: true, all: 2.6, every: 70 },
  "Lady Geist": { wide: true, all: 2.6, every: 70 },
  Pocket: { wide: true, all: 2.9, every: 80 },
  "Rat King": { wide: true, all: 2.4, weak: 15, every: 85 },
  // dano em todos e vida de volta
  Calico: { wide: true, all: 2.4, drink: 0.7, every: 80 },
  Drifter: { wide: true, all: 2.5, drink: 0.7, every: 85 },
  Victor: { wide: true, all: 2, drink: 1, every: 80 },
  // dano em um alvo
  Vindicta: { one: 7, finish: 1.6, every: 90 },
  Graves: { one: 6.8, every: 80 },
  Violet: { one: 2.8, times: 3, gap: 3, every: 85 },
  Venator: { one: 2.8, times: 3, gap: 3, every: 85 },
  Shiv: { one: 3.6, all: 1.6, finish: 1.8, every: 85 },
  Silver: { one: 1.7, times: 4, gap: 3, drink: 0.8, every: 85 },
};

import { strings } from "./i18n";

/** Nome por extenso de cada atributo da carta (MIR, MAC...), no destaque e na Home. */
export const STAT_NAMES = strings({
  pt: { MIR: "Mira", MAC: "Macro", SUP: "Suporte", MOV: "Movimentação", POL: "Pool de heróis", CON: "Consistência" },
  en: { MIR: "Aim", MAC: "Macro", SUP: "Support", MOV: "Movement", POL: "Hero pool", CON: "Consistency" },
  es: { MIR: "Puntería", MAC: "Macro", SUP: "Soporte", MOV: "Movimiento", POL: "Pool de héroes", CON: "Consistencia" },
});

/** Sigla que aparece na carta. As chaves (MIR, MAC...) são as do banco e não mudam; aqui muda só o que a pessoa lê. */
export const STAT_ABBR = strings({
  pt: { MIR: "MIR", MAC: "MAC", SUP: "SUP", MOV: "MOV", POL: "HER", CON: "CON" },
  en: { MIR: "AIM", MAC: "MAC", SUP: "SUP", MOV: "MOV", POL: "HRO", CON: "CON" },
  es: { MIR: "PUN", MAC: "MAC", SUP: "SOP", MOV: "MOV", POL: "HER", CON: "CON" },
});

import type { Shelf } from "./view";

/** Textos da jornada pelos dez locais, do recomeço, do chefão da semana, dos filtros do inventário e dos botões de teste. Entram em `IDLE` por text.ts. */
export type JourneyText = {
  shelf: Record<Shelf, string> & { label: string };
  /** Chapéu ou peça das costas no lugar do equipamento. */
  asGear: { rule: string; swap: (name: string) => string };
  test: { title: string; level: string; note: string };
};

const PT: JourneyText = {
  shelf: { label: "Mostrar", all: "Tudo", weapon: "Costas", head: "Cabeça", chest: "Peito", boots: "Botas", relic: "Relíquias", jewel: "Joias", face: "Rosto" },
  asGear: { rule: "Conta como peça da raridade dela, com a força do seu recorde. Não sobe de nível nem fecha conjunto.", swap: (n) => `Usar esta peça guarda ${n} no inventário.` },
  test: { title: "Botões de teste", level: "Time no nível 80", note: "Só aparecem no servidor local." },
};
const EN: JourneyText = {
  shelf: { label: "Show", all: "Everything", weapon: "Back", head: "Head", chest: "Chest", boots: "Boots", relic: "Relics", jewel: "Jewels", face: "Face" },
  asGear: { rule: "Counts as a piece of its rarity, at the strength of your record. It can't be upgraded and doesn't complete sets.", swap: (n) => `Using this puts ${n} in the inventory.` },
  test: { title: "Test buttons", level: "Team at level 80", note: "They only show on the local server." },
};
const ES: JourneyText = {
  shelf: { label: "Mostrar", all: "Todo", weapon: "Espalda", head: "Cabeza", chest: "Pecho", boots: "Botas", relic: "Reliquias", jewel: "Joyas", face: "Cara" },
  asGear: { rule: "Cuenta como pieza de su rareza, con la fuerza de tu récord. No sube de nivel ni completa conjuntos.", swap: (n) => `Usar esta pieza guarda ${n} en el inventario.` },
  test: { title: "Botones de prueba", level: "Equipo en el nivel 80", note: "Solo aparecen en el servidor local." },
};
export const JOURNEY_TEXT = { pt: PT, en: EN, es: ES };

import type { Shelf } from "./view";

/** Textos da jornada pelos dez locais, do recomeço, do chefão da semana, dos filtros do inventário e dos botões de teste. Entram em `IDLE` por text.ts. */
export type JourneyText = {
  shelf: Record<Shelf, string> & { label: string };
  test: { title: string; level: string; note: string };
};

const PT: JourneyText = {
  shelf: { label: "Mostrar", all: "Tudo", weapon: "Armas", head: "Cabeça", chest: "Peito", boots: "Botas", relic: "Relíquias", jewel: "Joias", look: "Cosméticos" },
  test: { title: "Botões de teste", level: "Time no nível 80", note: "Só aparecem no servidor local." },
};
const EN: JourneyText = {
  shelf: { label: "Show", all: "Everything", weapon: "Weapons", head: "Head", chest: "Chest", boots: "Boots", relic: "Relics", jewel: "Jewels", look: "Cosmetics" },
  test: { title: "Test buttons", level: "Team at level 80", note: "They only show on the local server." },
};
const ES: JourneyText = {
  shelf: { label: "Mostrar", all: "Todo", weapon: "Armas", head: "Cabeza", chest: "Pecho", boots: "Botas", relic: "Reliquias", jewel: "Joyas", look: "Cosméticos" },
  test: { title: "Botones de prueba", level: "Equipo en el nivel 80", note: "Solo aparecen en el servidor local." },
};
export const JOURNEY_TEXT = { pt: PT, en: EN, es: ES };

/** O menu do jogo e as abas que juntam telas parecidas. */
type MenuText = {
  team: string; items: string; skills: string; formation: string; builds: string; shop: string; forge: string;
  more: string; moreTitle: string; previous: string; next: string; all: string; tidy: string; full: string; stats: string; choose: (hero: string) => string; empty: string;
  workshop: string; roof: string; toWorkshop: string; toHideout: string; along: string; backwards: string;
};
export const MENU: Record<"pt" | "en" | "es", MenuText> = {
  pt: {
    team: "Time", items: "Itens", skills: "Habilidades", formation: "Formação", builds: "Builds", shop: "Loja", forge: "Forja",
    more: "Mais", moreTitle: "Mais do jogo", previous: "Herói anterior", next: "Próximo herói", all: "Ver tudo", tidy: "Arrumar", full: "Ficha completa", stats: "Atributos",
    choose: (h) => `Toque numa vaga de ${h} para ver só o que serve nela, ou numa peça do inventário para comparar.`, empty: "Nada aqui ainda. As ondas soltam itens, e a loja muda todo dia.",
    workshop: "Oficina", roof: "Terraço", toWorkshop: "Ir para a Oficina", toHideout: "Voltar ao terraço", along: "Seguir pela Oficina", backwards: "Voltar pela Oficina",
  },
  en: {
    team: "Team", items: "Items", skills: "Skills", formation: "Formation", builds: "Builds", shop: "Shop", forge: "Forge",
    more: "More", moreTitle: "More of the game", previous: "Previous hero", next: "Next hero", all: "Show everything", tidy: "Tidy up", full: "Full sheet", stats: "Stats",
    choose: (h) => `Tap one of ${h}'s slots to see only what fits it, or a piece in the inventory to compare.`, empty: "Nothing here yet. Waves drop items, and the shop changes every day.",
    workshop: "Workshop", roof: "Rooftop", toWorkshop: "Go to the Workshop", toHideout: "Back to the rooftop", along: "Further into the Workshop", backwards: "Back through the Workshop",
  },
  es: {
    team: "Equipo", items: "Objetos", skills: "Habilidades", formation: "Formación", builds: "Builds", shop: "Tienda", forge: "Forja",
    more: "Más", moreTitle: "Más del juego", previous: "Héroe anterior", next: "Siguiente héroe", all: "Ver todo", tidy: "Ordenar", full: "Ficha completa", stats: "Atributos",
    choose: (h) => `Toca un espacio de ${h} para ver solo lo que le sirve, o una pieza del inventario para comparar.`, empty: "Nada por aquí todavía. Las oleadas sueltan objetos, y la tienda cambia cada día.",
    workshop: "Taller", roof: "Azotea", toWorkshop: "Ir al Taller", toHideout: "Volver a la azotea", along: "Seguir por el Taller", backwards: "Volver por el Taller",
  },
};

/** Textos da ficha do herói, nas três línguas. Entram em `IDLE` por text.ts. */
export type SheetText = { sheet: {
  open: (name: string) => string; short: (n: number) => string; attack: string; special: string; body: string; effects: string; noEffects: string; run: string;
  dps: string; hit: string; rate: string; crit: string; critHit: string; area: string; mean: string;
  cooldown: string; all: string; one: string; times: (n: number) => string; canCrit: string; heal: string; ward: string; worst: string; drink: string; stun: string; stunBoss: string; weak: string; fury: string; finish: string;
  hp: string; now: string; shield: string; cut: string; dodge: string; holds: string; place: string; kills: string;
} };

export const SHEET_TEXT: Record<"pt" | "en" | "es", SheetText> = {
  pt: { sheet: {
    open: (n) => `Ver a ficha de ${n}`, short: (n) => `Nv. ${n}`, attack: "Ataque principal", special: "Habilidade secundária", body: "Defesa", effects: "Efeitos", noEffects: "Nada ainda. Relíquias, conjuntos, joias, cosméticos e a árvore aparecem aqui.", run: "Nesta run",
    dps: "dano por segundo", hit: "Dano por golpe", rate: "Golpes por segundo", crit: "Chance de crítico", critHit: "Dano do crítico", area: "O golpe também fere quem está perto do alvo, com 45% do dano.", mean: "Média atacando sem parar, já com os críticos.",
    cooldown: "Recarga", all: "Dano em cada inimigo", one: "Dano no alvo", times: (n) => `${n} golpes`, canCrit: "O golpe no alvo também pode ser crítico.", heal: "Cura em cada aliado", ward: "Escudo em cada aliado", worst: "Escudo em quem está pior", drink: "Cura nele mesmo", stun: "Atordoa por", stunBoss: "Chefões ficam atordoados por menos tempo.", weak: "Enfraquece por", fury: "Time ataca mais rápido por", finish: "Contra quem está com pouca vida",
    now: "Vida agora", hp: "Vida", shield: "Escudo agora", cut: "Dano que não passa", dodge: "Chance de esquiva", holds: "Dano que aguenta até cair", place: "Posição", kills: "Abates",
  } },
  en: { sheet: {
    open: (n) => `See ${n}'s sheet`, short: (n) => `Lv. ${n}`, attack: "Main attack", special: "Secondary ability", body: "Defense", effects: "Effects", noEffects: "Nothing yet. Relics, sets, jewels, cosmetics and the tree show up here.", run: "This run",
    dps: "damage per second", hit: "Damage per hit", rate: "Hits per second", crit: "Crit chance", critHit: "Crit damage", area: "The hit also hurts whoever is near the target, for 45% of the damage.", mean: "Average while attacking nonstop, crits included.",
    cooldown: "Cooldown", all: "Damage to each enemy", one: "Damage to the target", times: (n) => `${n} hits`, canCrit: "The hit on the target can also crit.", heal: "Healing for each ally", ward: "Shield for each ally", worst: "Shield for the worst off", drink: "Healing for itself", stun: "Stuns for", stunBoss: "Bosses are stunned for less time.", weak: "Weakens for", fury: "Team attacks faster for", finish: "Against low health targets",
    now: "Health now", hp: "Health", shield: "Shield now", cut: "Damage blocked", dodge: "Dodge chance", holds: "Damage it takes to fall", place: "Position", kills: "Kills",
  } },
  es: { sheet: {
    open: (n) => `Ver la ficha de ${n}`, short: (n) => `Nv. ${n}`, attack: "Ataque principal", special: "Habilidad secundaria", body: "Defensa", effects: "Efectos", noEffects: "Nada todavía. Reliquias, conjuntos, joyas, cosméticos y el árbol aparecen aquí.", run: "En esta run",
    dps: "daño por segundo", hit: "Daño por golpe", rate: "Golpes por segundo", crit: "Probabilidad de crítico", critHit: "Daño del crítico", area: "El golpe también hiere a quien está cerca del objetivo, con el 45% del daño.", mean: "Promedio atacando sin parar, con los críticos incluidos.",
    cooldown: "Recarga", all: "Daño a cada enemigo", one: "Daño al objetivo", times: (n) => `${n} golpes`, canCrit: "El golpe al objetivo también puede ser crítico.", heal: "Curación a cada aliado", ward: "Escudo a cada aliado", worst: "Escudo al que está peor", drink: "Curación a sí mismo", stun: "Aturde por", stunBoss: "Los jefes quedan aturdidos menos tiempo.", weak: "Debilita por", fury: "El equipo ataca más rápido por", finish: "Contra quien tiene poca vida",
    now: "Vida ahora", hp: "Vida", shield: "Escudo ahora", cut: "Daño que no pasa", dodge: "Probabilidad de esquiva", holds: "Daño que aguanta hasta caer", place: "Posición", kills: "Bajas",
  } },
};

/** Textos da ficha do herói, nas três línguas. Entram em `IDLE` por text.ts. */
export type SheetText = { sheet: {
  open: (name: string) => string; short: (n: number) => string; attack: string; special: string; body: string; effects: string; noEffects: string; run: string;
  dps: string; hit: string; rate: string; crit: string; critHit: string; area: string; mean: string;
  cooldown: string; all: string; one: string; times: (n: number) => string; canCrit: string; heal: string; ward: string; worst: string; drink: string; stun: string; stunBoss: string; weak: string; fury: string; finish: string;
  hp: string; now: string; shield: string; cut: string; dodge: string; holds: string; place: string; kills: string;
  /** O que a função da carta dá na luta. */ job: (position: string) => string; jobs: Record<"Frontline" | "Flex" | "OffCarry" | "Carry" | "Suporte", (aid: { command: string; shelter: string; taunt: string; cover: string }) => string>; noStack: string;
} };

export const SHEET_TEXT: Record<"pt" | "en" | "es", SheetText> = {
  pt: { sheet: {
    open: (n) => `Ver a ficha de ${n}`, short: (n) => `Nv. ${n}`, attack: "Ataque principal", special: "Habilidade secundária", body: "Defesa", effects: "Efeitos", noEffects: "Nada ainda. Relíquias, conjuntos, joias, cosméticos e a árvore aparecem aqui.", run: "Nesta run",
    dps: "dano por segundo", hit: "Dano por golpe", rate: "Golpes por segundo", crit: "Chance de crítico", critHit: "Dano do crítico", area: "O golpe também fere quem está perto do alvo, com 45% do dano.", mean: "Média atacando sem parar, já com os críticos.",
    cooldown: "Recarga", all: "Dano em cada inimigo", one: "Dano no alvo", times: (n) => `${n} golpes`, canCrit: "O golpe no alvo também pode ser crítico.", heal: "Cura em cada aliado", ward: "Escudo em cada aliado", worst: "Escudo em quem está pior", drink: "Cura nele mesmo", stun: "Atordoa por", stunBoss: "Chefões ficam atordoados por menos tempo.", weak: "Enfraquece por", fury: "Time ataca mais rápido por", finish: "Contra quem está com pouca vida",
    now: "Vida agora", hp: "Vida", shield: "Escudo agora", cut: "Dano que não passa", dodge: "Chance de esquiva", holds: "Dano que aguenta até cair", place: "Posição", kills: "Abates",
    job: (p) => `Função: ${p}`, noStack: "Dois da mesma função não somam esta ajuda.",
    jobs: {
      Frontline: (a) => `Dano modesto e muita resistência: um golpe só tira pouco da vida, e ele se recupera aos poucos. Enquanto está de pé, os companheiros levam ${a.shelter} menos dano. O especial provoca todos os inimigos por ${a.taunt}.`,
      Flex: (a) => `Luta de perto, bate rápido e aguenta mais do que quem fica atrás. Sem um Frontline em pé, os companheiros levam ${a.cover} menos dano enquanto ele luta.`,
      OffCarry: () => "O ataque também fere quem está perto do alvo. Frágil: precisa de alguém na frente.",
      Carry: () => "O maior dano de longe e a menor vida: sem alguém na frente, cai em poucos golpes.",
      Suporte: (a) => `Cura o time inteiro aos poucos, além do especial. Enquanto está de pé, os companheiros causam ${a.command} mais dano.`,
    },
  } },
  en: { sheet: {
    open: (n) => `See ${n}'s sheet`, short: (n) => `Lv. ${n}`, attack: "Main attack", special: "Secondary ability", body: "Defense", effects: "Effects", noEffects: "Nothing yet. Relics, sets, jewels, cosmetics and the tree show up here.", run: "This run",
    dps: "damage per second", hit: "Damage per hit", rate: "Hits per second", crit: "Crit chance", critHit: "Crit damage", area: "The hit also hurts whoever is near the target, for 45% of the damage.", mean: "Average while attacking nonstop, crits included.",
    cooldown: "Cooldown", all: "Damage to each enemy", one: "Damage to the target", times: (n) => `${n} hits`, canCrit: "The hit on the target can also crit.", heal: "Healing for each ally", ward: "Shield for each ally", worst: "Shield for the worst off", drink: "Healing for itself", stun: "Stuns for", stunBoss: "Bosses are stunned for less time.", weak: "Weakens for", fury: "Team attacks faster for", finish: "Against low health targets",
    now: "Health now", hp: "Health", shield: "Shield now", cut: "Damage blocked", dodge: "Dodge chance", holds: "Damage it takes to fall", place: "Position", kills: "Kills",
    job: (p) => `Role: ${p}`, noStack: "Two of the same role don't stack this help.",
    jobs: {
      Frontline: (a) => `Modest damage and very tough: a single hit only takes a little health, and it slowly recovers. While standing, teammates take ${a.shelter} less damage. The special taunts every enemy for ${a.taunt}.`,
      Flex: (a) => `Fights up close, hits fast and holds longer than those in the back. With no Frontline standing, teammates take ${a.cover} less damage while it fights.`,
      OffCarry: () => "The attack also hurts whoever is near the target. Fragile: needs someone in front.",
      Carry: () => "The highest ranged damage and the lowest health: with no one in front, falls in a few hits.",
      Suporte: (a) => `Slowly heals the whole team, on top of the special. While standing, teammates deal ${a.command} more damage.`,
    },
  } },
  es: { sheet: {
    open: (n) => `Ver la ficha de ${n}`, short: (n) => `Nv. ${n}`, attack: "Ataque principal", special: "Habilidad secundaria", body: "Defensa", effects: "Efectos", noEffects: "Nada todavía. Reliquias, conjuntos, joyas, cosméticos y el árbol aparecen aquí.", run: "En esta run",
    dps: "daño por segundo", hit: "Daño por golpe", rate: "Golpes por segundo", crit: "Probabilidad de crítico", critHit: "Daño del crítico", area: "El golpe también hiere a quien está cerca del objetivo, con el 45% del daño.", mean: "Promedio atacando sin parar, con los críticos incluidos.",
    cooldown: "Recarga", all: "Daño a cada enemigo", one: "Daño al objetivo", times: (n) => `${n} golpes`, canCrit: "El golpe al objetivo también puede ser crítico.", heal: "Curación a cada aliado", ward: "Escudo a cada aliado", worst: "Escudo al que está peor", drink: "Curación a sí mismo", stun: "Aturde por", stunBoss: "Los jefes quedan aturdidos menos tiempo.", weak: "Debilita por", fury: "El equipo ataca más rápido por", finish: "Contra quien tiene poca vida",
    now: "Vida ahora", hp: "Vida", shield: "Escudo ahora", cut: "Daño que no pasa", dodge: "Probabilidad de esquiva", holds: "Daño que aguanta hasta caer", place: "Posición", kills: "Bajas",
    job: (p) => `Función: ${p}`, noStack: "Dos de la misma función no suman esta ayuda.",
    jobs: {
      Frontline: (a) => `Daño modesto y mucha resistencia: un golpe solo quita poca vida, y se recupera de a poco. Mientras está en pie, los compañeros reciben ${a.shelter} menos de daño. El especial provoca a todos los enemigos durante ${a.taunt}.`,
      Flex: (a) => `Pelea de cerca, golpea rápido y aguanta más que quienes están atrás. Sin un Frontline en pie, los compañeros reciben ${a.cover} menos de daño mientras pelea.`,
      OffCarry: () => "El ataque también hiere a quien está cerca del objetivo. Frágil: necesita a alguien adelante.",
      Carry: () => "El mayor daño a distancia y la menor vida: sin nadie adelante, cae en pocos golpes.",
      Suporte: (a) => `Cura a todo el equipo de a poco, además del especial. Mientras está en pie, los compañeros causan ${a.command} más de daño.`,
    },
  } },
};

import type { RareKey, FamilyKey, Hunt, Tier } from "./foes";
import type { BossKey, RelicKey } from "./items";
import type { JewelSlot } from "./jewels";
import type { LookSlot } from "./cosmetics";

/** Textos do Jornal: o catálogo de itens e o Bestiário, nas três línguas. */
export type NewsCat = "set" | "relic" | JewelSlot | LookSlot;
type Num = { n: string };
export type NewsText = {
  title: string; tab: string; items: string; beasts: string; cats: Record<NewsCat, string>; search: string; none: string; pickItem: string; pickBeast: string; found: (n: number) => string;
  rarity: string; numbers: (at: string) => string; have: string; lack: string; where: string; pieces: string;
  from: { set: (places: string) => string; common: string; big: string; visitor: string; shop: string; look: string; forge: string };
  relic: Record<RelicKey, (v: Num) => string>;
  groups: { family: string; rare: string; boss: string }; seen: (n: number, of: number) => string; unknown: string; unmet: string; tiers: Record<Tier, string>;
  life: string; hit: string; pace: string; reach: string; near: string; far: string; blows: string; lives: string; anywhere: string; hunts: Record<Hunt, string>; heals: string; bossHit: string;
  lore: Record<FamilyKey | RareKey | BossKey, string>;
};

export const NEWS: Record<"pt" | "en" | "es", NewsText> = {
  pt: {
    title: "Jornal", tab: "Jornal", items: "Itens", beasts: "Bestiário", cats: { set: "Equipamento", relic: "Relíquias", neck: "Colares", ring: "Anéis", hat: "Cabeça", face: "Rosto", back: "Costas" },
    search: "Buscar item", none: "Nenhum item com esse nome.", pickItem: "Escolha um item para ver o que ele faz e onde achar.", pickBeast: "Escolha um inimigo para ver a ficha dele. Quem você ainda não enfrentou aparece só na sombra.", found: (n) => `${n} ${n === 1 ? "resultado" : "resultados"}`,
    rarity: "Raridade", numbers: (at) => `Números para a força do seu recorde: ${at}.`, have: "Você tem", lack: "Você ainda não tem", where: "Onde achar", pieces: "Com 3 peças",
    from: { set: (p) => `Cai nas ondas de qualquer local, e mais em ${p}.`, common: "Cai nas ondas e dos capitães.", big: "Só cai do chefão de cada local.", visitor: "Só cai do Troubadour, que aparece de surpresa.", shop: "Aparece na loja e cai nas ondas, raramente.", look: "Cai nas lutas, raramente, e aparece na loja.", forge: "Dá para escolher na forja, com Estilhaços do Maelstrom." },
    relic: { cheatDeath: (v) => `Fica imortal por ${v.n}.`, luckyShot: (v) => `${v.n} de chance a cada ataque.`, echoShard: () => "Igual em todas as raridades.", piano: (v) => `Cai a cada ${v.n}, causa 120% do dano do herói em todos e atordoa por 1,8 s.`, sacrifice: (v) => `Cada inimigo devorado dá ${v.n} de dano a mais.`, goose: (v) => `Cada onda dá ${v.n} de dano a mais, até 40 ondas.`, rejuvenator: (v) => `O herói volta com ${v.n} da vida.`, crowFeather: (v) => `Os corvos acertam até 3 inimigos, com ${v.n} do dano do herói em cada um.` },
    groups: { family: "Assombrações", rare: "Raros", boss: "Chefões" }, seen: (n, of) => `Já vistos: ${n} de ${of}`, unknown: "???", unmet: "Ainda não enfrentado", tiers: { 1: "Pequeno", 2: "Médio", 3: "Grande" },
    life: "Vida", hit: "Dano por golpe", pace: "Bate a cada", reach: "Luta", near: "De perto", far: "De longe", blows: "Golpes", lives: "Onde aparece", anywhere: "Em qualquer local",
    hunts: { back: "Procura quem está atrás.", support: "Procura o Suporte.", weak: "Procura quem está mais ferido." }, heals: "Recupera vida a cada golpe que acerta.", bossHit: "A vida cresce a cada vez que ele volta no local. O dano é o da última onda.",
    lore: {
      ghoul: "Era lixo até alguém mexer nele. Agora é o lixo que mexe nos outros.", underhand: "Bate carteira, relógio e o Suporte, nessa ordem.", specimen: "Fugiu do laboratório nas pontas dos dedos. Ninguém sabe onde está o resto.", stagehand: "O espetáculo fechou há anos, mas a mão que segura os fios não foi avisada.",
      pastdue: "Livros que passaram do prazo de devolução. A multa é cobrada na hora.", lantern: "Sobrou do último festival e ainda está comemorando.", shroom: "Nasceu num porão úmido e acha que a rua também é dele.", barrel: "Não encoste no barril. O barril encosta em você.", crabbage: "A vizinha regava com água da rua do Maelstrom. Deu nisso.",
      trooper: "Marcha pelo Patrono, de vela, lampião ou estandarte.", rat: "Onde há um há cem, e um deles toca flauta.", gargoyle: "Passou cem anos olhando a avenida. Cansou de só olhar.", spawn: "Vem do fundo das docas, onde o Adversário sonha.", risen: "A Lich chamou, e eles vieram do jeito que estavam.", rift: "Troopers que a noite do Maelstrom devolveu maiores e mais escuros.",
      zombie: "Cai uma vez e levanta. Na segunda, fica.", werewolf: "Rápido, faminto, e cada mordida o deixa mais inteiro.",
      midboss: "Mora embaixo da Broadway há mais tempo que os trilhos.", walker: "Os Patronos o puseram na praça para vigiar. Ele vigia pisando.", gator: "Era do tamanho de um chinelo quando jogaram na privada.", cooke: "O ator foi enterrado sem a cabeça. Ela continua em cartaz.", dragon: "O bairro inteiro segura as varas, mas ninguém mais guia o dragão.", jersey: "Veio dos pinheirais de Nova Jersey e não pagou o pedágio.",
      pardoner: "Perdoa qualquer pecado. A taxa é em sangue.", adversary: "O que os marinheiros viram foi só um dos braços.", lich: "Guarda os mortos em jarros e sabe o nome de cada um.", king: "O Patrono de um lado da cidade. A coroa é osso dele mesmo.", mother: "A Patrona do outro lado. Fria como a chama que ela acende.", troubadour: "Aparece sem convite, canta uma música só e deixa os corvos.",
    },
  },
  en: {
    title: "Newspaper", tab: "News", items: "Items", beasts: "Bestiary", cats: { set: "Gear", relic: "Relics", neck: "Necklaces", ring: "Rings", hat: "Head", face: "Face", back: "Back" },
    search: "Search items", none: "No item with that name.", pickItem: "Pick an item to see what it does and where to find it.", pickBeast: "Pick an enemy to see its file. The ones you haven't fought yet show only as a shadow.", found: (n) => `${n} ${n === 1 ? "result" : "results"}`,
    rarity: "Rarity", numbers: (at) => `Numbers for the strength of your best: ${at}.`, have: "You have it", lack: "You don't have it yet", where: "Where to find it", pieces: "With 3 pieces",
    from: { set: (p) => `Drops from waves in any place, and more often in ${p}.`, common: "Drops from waves and captains.", big: "Only drops from the boss of each place.", visitor: "Only drops from the Troubadour, who shows up by surprise.", shop: "Shows up in the shop and drops from waves, rarely.", look: "Drops from fights, rarely, and shows up in the shop.", forge: "You can pick it at the forge, with Maelstrom Shards." },
    relic: { cheatDeath: (v) => `Immortal for ${v.n}.`, luckyShot: (v) => `${v.n} chance on every attack.`, echoShard: () => "The same at every rarity.", piano: (v) => `Drops every ${v.n}, deals 120% of the hero's damage to everyone and stuns for 1.8 s.`, sacrifice: (v) => `Each enemy devoured gives ${v.n} more damage.`, goose: (v) => `Each wave gives ${v.n} more damage, up to 40 waves.`, rejuvenator: (v) => `The hero returns with ${v.n} of its health.`, crowFeather: (v) => `The crows hit up to 3 enemies, for ${v.n} of the hero's damage each.` },
    groups: { family: "Haunts", rare: "Rare", boss: "Bosses" }, seen: (n, of) => `Seen: ${n} of ${of}`, unknown: "???", unmet: "Not fought yet", tiers: { 1: "Small", 2: "Medium", 3: "Large" },
    life: "Health", hit: "Damage per hit", pace: "Hits every", reach: "Fights", near: "Up close", far: "From afar", blows: "Blows", lives: "Where it shows up", anywhere: "Any place",
    hunts: { back: "Goes for whoever is at the back.", support: "Goes for the Support.", weak: "Goes for the most wounded." }, heals: "Regains health with every hit it lands.", bossHit: "Its health grows each time it returns in the place. The damage is from the last wave.",
    lore: {
      ghoul: "It was trash until someone messed with it. Now the trash messes with others.", underhand: "Picks pockets, watches and the Support, in that order.", specimen: "It escaped the lab on its fingertips. Nobody knows where the rest is.", stagehand: "The show closed years ago, but nobody told the hand holding the strings.",
      pastdue: "Books long past their return date. The fine is collected on the spot.", lantern: "Left over from the last festival, and still celebrating.", shroom: "Born in a damp basement, and sure the street is his too.", barrel: "Don't touch the barrel. The barrel touches you.", crabbage: "The neighbor watered it with Maelstrom street water. This is what grew.",
      trooper: "Marches for the Patron with a candle, a lamp or a banner.", rat: "Where there is one there are a hundred, and one of them plays the flute.", gargoyle: "Spent a hundred years watching the avenue. Got tired of watching.", spawn: "Comes from the bottom of the docks, where the Adversary dreams.", risen: "The Lich called, and they came as they were.", rift: "Troopers that the Maelstrom night gave back bigger and darker.",
      zombie: "Falls once and gets up. The second time, it stays.", werewolf: "Fast, hungry, and every bite makes it whole again.",
      midboss: "Has lived under Broadway longer than the rails.", walker: "The Patrons put it in the square to keep watch. It watches by stomping.", gator: "It was the size of a slipper when they flushed it.", cooke: "The actor was buried without his head. It's still on stage.", dragon: "The whole block holds the poles, but nobody leads the dragon anymore.", jersey: "Came from the New Jersey pines and skipped the toll.",
      pardoner: "Forgives any sin. The fee is in blood.", adversary: "What the sailors saw was only one of the arms.", lich: "Keeps the dead in jars and knows each one by name.", king: "The Patron of one side of the city. The crown is his own bone.", mother: "The Patron of the other side. Cold as the flame she lights.", troubadour: "Shows up uninvited, sings a single song and leaves the crows.",
    },
  },
  es: {
    title: "Periódico", tab: "Periódico", items: "Objetos", beasts: "Bestiario", cats: { set: "Equipamiento", relic: "Reliquias", neck: "Collares", ring: "Anillos", hat: "Cabeza", face: "Rostro", back: "Espalda" },
    search: "Buscar objeto", none: "Ningún objeto con ese nombre.", pickItem: "Elige un objeto para ver qué hace y dónde encontrarlo.", pickBeast: "Elige un enemigo para ver su ficha. Los que todavía no enfrentaste aparecen solo como una sombra.", found: (n) => `${n} ${n === 1 ? "resultado" : "resultados"}`,
    rarity: "Rareza", numbers: (at) => `Números para la fuerza de tu récord: ${at}.`, have: "Lo tienes", lack: "Todavía no lo tienes", where: "Dónde encontrarlo", pieces: "Con 3 piezas",
    from: { set: (p) => `Cae en las oleadas de cualquier lugar, y más en ${p}.`, common: "Cae en las oleadas y de los capitanes.", big: "Solo cae del jefe de cada lugar.", visitor: "Solo cae del Troubadour, que aparece por sorpresa.", shop: "Aparece en la tienda y cae en las oleadas, rara vez.", look: "Cae en las peleas, rara vez, y aparece en la tienda.", forge: "Se puede elegir en la forja, con Fragmentos del Maelstrom." },
    relic: { cheatDeath: (v) => `Queda inmortal durante ${v.n}.`, luckyShot: (v) => `${v.n} de probabilidad en cada ataque.`, echoShard: () => "Igual en todas las rarezas.", piano: (v) => `Cae cada ${v.n}, hace el 120% del daño del héroe a todos y aturde 1,8 s.`, sacrifice: (v) => `Cada enemigo devorado da ${v.n} más de daño.`, goose: (v) => `Cada oleada da ${v.n} más de daño, hasta 40 oleadas.`, rejuvenator: (v) => `El héroe vuelve con el ${v.n} de la vida.`, crowFeather: (v) => `Los cuervos golpean hasta a 3 enemigos, con el ${v.n} del daño del héroe a cada uno.` },
    groups: { family: "Apariciones", rare: "Raros", boss: "Jefes" }, seen: (n, of) => `Vistos: ${n} de ${of}`, unknown: "???", unmet: "Todavía no enfrentado", tiers: { 1: "Pequeño", 2: "Mediano", 3: "Grande" },
    life: "Vida", hit: "Daño por golpe", pace: "Golpea cada", reach: "Pelea", near: "De cerca", far: "De lejos", blows: "Golpes", lives: "Dónde aparece", anywhere: "En cualquier lugar",
    hunts: { back: "Busca a quien está atrás.", support: "Busca al Support.", weak: "Busca al más herido." }, heals: "Recupera vida con cada golpe que acierta.", bossHit: "Su vida crece cada vez que vuelve en el lugar. El daño es el de la última oleada.",
    lore: {
      ghoul: "Era basura hasta que alguien se metió con ella. Ahora la basura se mete con los demás.", underhand: "Roba carteras, relojes y al Support, en ese orden.", specimen: "Escapó del laboratorio de puntillas. Nadie sabe dónde está el resto.", stagehand: "El espectáculo cerró hace años, pero nadie avisó a la mano que sostiene los hilos.",
      pastdue: "Libros con la devolución vencida. La multa se cobra en el acto.", lantern: "Sobró del último festival y sigue celebrando.", shroom: "Nació en un sótano húmedo y cree que la calle también es suya.", barrel: "No toques el barril. El barril te toca a ti.", crabbage: "La vecina la regaba con agua de la calle del Maelstrom. Salió esto.",
      trooper: "Marcha por el Patrono, con vela, farol o estandarte.", rat: "Donde hay una hay cien, y una de ellas toca la flauta.", gargoyle: "Pasó cien años mirando la avenida. Se cansó de solo mirar.", spawn: "Viene del fondo de los muelles, donde el Adversario sueña.", risen: "La Lich llamó, y vinieron tal como estaban.", rift: "Troopers que la noche del Maelstrom devolvió más grandes y más oscuros.",
      zombie: "Cae una vez y se levanta. A la segunda, se queda.", werewolf: "Rápido, hambriento, y cada mordida lo deja más entero.",
      midboss: "Vive bajo Broadway desde antes que los rieles.", walker: "Los Patronos lo pusieron en la plaza para vigilar. Vigila a pisotones.", gator: "Era del tamaño de una pantufla cuando lo tiraron por el inodoro.", cooke: "Al actor lo enterraron sin la cabeza. Ella sigue en cartelera.", dragon: "Todo el barrio sostiene las varas, pero ya nadie guía al dragón.", jersey: "Vino de los pinares de Nueva Jersey y no pagó el peaje.",
      pardoner: "Perdona cualquier pecado. La tarifa es en sangre.", adversary: "Lo que vieron los marineros era solo uno de los brazos.", lich: "Guarda a los muertos en frascos y sabe el nombre de cada uno.", king: "El Patrono de un lado de la ciudad. La corona es su propio hueso.", mother: "La Patrona del otro lado. Fría como la llama que enciende.", troubadour: "Aparece sin invitación, canta una sola canción y deja los cuervos.",
    },
  },
};

import type { LookKey, LookSlot, Perk } from "./cosmetics";

/** Nomes dos cosméticos e o que cada habilidade faz, nas três línguas. `v` já vem escrito como porcentagem. */
export type CosmeticText = {
  looks: Record<LookKey, string>; lookSlots: Record<LookSlot, string>; perks: Record<Perk, (v: string) => string>;
  look: {
    title: string; count: (n: number, of: number) => string; hint: string; odds: (n: string) => string; missing: string; wear: string; wearing: string; wornBy: (name: string) => string;
    fresh: string; again: (souls: string) => string; found: string; away: (names: string) => string; off: string; power: string;
  };
};

export const COSMETIC_TEXT: Record<"pt" | "en" | "es", CosmeticText> = {
  pt: {
    lookSlots: { hat: "Cabeça", face: "Rosto", back: "Costas" },
    looks: {
      cap: "Boné", beanie: "Gorro", bowler: "Chapéu-coco", party: "Chapéu de Festa", chef: "Chapéu de Chef", hardhat: "Capacete de Obra", fedora: "Fedora", cowboy: "Chapéu de Cowboy", phones: "Fone de Ouvido", cat: "Orelhas de Gato", propeller: "Boné de Hélice", flowers: "Coroa de Flores",
      bunny: "Orelhas de Coelho", tophat: "Cartola", pirate: "Chapéu de Pirata", viking: "Elmo Viking", mohawk: "Moicano", horns: "Chifres", antlers: "Galhada", witch: "Chapéu de Bruxa", candles: "Coroa de Velas", pigeon: "Pombo de Estimação", crown: "Coroa Real", halo: "Auréola", apple: "A Maçã Amaldiçoada", pumpkin: "Cabeça de Abóbora", gramophone: "Gramofone", medusa: "Cabelo de Serpentes", cloud: "Nuvem de Tempestade", flames: "Chama do Patrono", midnight: "Relógio da Meia-Noite",
      specs: "Óculos de Grau", nose: "Nariz de Palhaço", tache: "Bigode", bandage: "Curativo", shades: "Óculos Escuros", mask: "Máscara de Pano", patch: "Tapa-olho", beard: "Barba", goggles: "Óculos de Aviador", cigar: "Charuto", hearts: "Óculos de Coração", stereo: "Óculos 3D",
      monocle: "Monóculo", domino: "Máscara de Ladrão", paint: "Pintura de Guerra", visor: "Visor", gas: "Máscara de Gás", hockey: "Máscara de Hóquei", fox: "Máscara de Raposa", plague: "Máscara da Peste", skull: "Máscara de Caveira", oni: "Máscara de Oni", laser: "Olhos de Laser", muzzle: "Focinho de Lobo", opera: "Máscara da Ópera", dial: "Olho de Relógio", mothEyes: "Olhos de Mariposa", abyss: "Rosto do Abismo", thirdEye: "Terceiro Olho",
      pack: "Mochila", scarf: "Cachecol", quiver: "Aljava", flag: "Bandeira", shell: "Casco de Tartaruga", balloons: "Balões", cape: "Capa", guitar: "Violão", parasol: "Sombrinha", katana: "Katana", tail: "Cauda de Raposa", shield: "Escudo",
      sword: "Espadão", jetpack: "Mochila a Jato", rocket: "Foguete", bat: "Asas de Morcego", butterfly: "Asas de Borboleta", wings: "Asas de Anjo", coffin: "Caixão", arms: "Braços Mecânicos", crystals: "Cristais", ghost: "Fantasma Amigo", moon: "Lua Crescente", anchor: "Âncora", streetlamp: "Poste de Rua", phoenix: "Asas de Fênix", tentacles: "Tentáculos", blades: "Leque de Lâminas", portal: "Portal do Maelstrom",
    },
    perks: {
      atk: (v) => `+${v} de dano no ataque comum.`, hp: (v) => `+${v} de vida.`, crit: (v) => `+${v} de chance de crítico.`, haste: (v) => `+${v} de velocidade de ataque.`, dodge: (v) => `+${v} de esquiva.`, magic: (v) => `+${v} de força no especial.`, care: (v) => `+${v} de cura e escudo no especial.`,
      tempo: (v) => `O especial carrega ${v} mais rápido.`, armor: (v) => `Leva ${v} menos dano.`, souls: (v) => `O time ganha +${v} de almas.`, xp: (v) => `O time ganha +${v} de experiência.`, sharp: (v) => `+${v} de dano nos críticos.`, ready: (v) => `A cada grupo de inimigos que chega, o especial fica ${v} mais perto de sair.`,
      leech: (v) => `Recupera em vida ${v} do dano que causa.`, thorns: (v) => `Quem bate nele leva de volta ${v} do dano dele.`, regen: (v) => `Recupera ${v} da vida a cada 10 segundos.`, ward: (v) => `Começa cada onda com um escudo de ${v} da vida.`,
      boss: (v) => `+${v} de dano em chefões, e um quinto disso nos inimigos grandes.`, finish: (v) => `+${v} de dano em inimigos com pouca vida.`, opening: (v) => `+${v} de dano em inimigos com a vida cheia.`, stun: (v) => `${v} de chance de atordoar a cada ataque.`,
      rage: (v) => `+${v} de dano quando está com menos de metade da vida.`, grit: (v) => `Leva ${v} menos dano quando está com menos de metade da vida.`, blast: (v) => `Quem ele abate explode e fere os vizinhos com ${v} do dano dele.`, aid: (v) => `A cada 3 segundos, cura o aliado mais ferido com ${v} da força de cura.`,
    },
    look: {
      title: "Cosméticos", count: (n, of) => `Coleção ${n}/${of}`, hint: "Caem muito raramente junto com os itens. Cada peça muda o visual e dá um poder. Repetida vira almas.", odds: (n) => `1 em ${n} itens`, missing: "Ainda não caiu para você", wear: "Vestir", wearing: "Vestindo agora", wornBy: (n) => `Com ${n}. Vestir aqui tira de lá`,
      fresh: "Peça nova!", again: (s) => `Repetido: +${s} almas`, found: "Joias e cosméticos", away: (n) => `Peças novas: ${n}.`, off: "Nada vestido", power: "Poder da peça",
    },
  },
  en: {
    lookSlots: { hat: "Headwear", face: "Face", back: "Back" },
    looks: {
      cap: "Cap", beanie: "Beanie", bowler: "Bowler Hat", party: "Party Hat", chef: "Chef's Hat", hardhat: "Hard Hat", fedora: "Fedora", cowboy: "Cowboy Hat", phones: "Headphones", cat: "Cat Ears", propeller: "Propeller Cap", flowers: "Flower Crown",
      bunny: "Bunny Ears", tophat: "Top Hat", pirate: "Pirate Hat", viking: "Viking Helmet", mohawk: "Mohawk", horns: "Horns", antlers: "Antlers", witch: "Witch Hat", candles: "Candle Crown", pigeon: "Pet Pigeon", crown: "Royal Crown", halo: "Halo", apple: "The Cursed Apple", pumpkin: "Pumpkin Head", gramophone: "Gramophone", medusa: "Serpent Hair", cloud: "Storm Cloud", flames: "Patron's Flame", midnight: "Midnight Clock",
      specs: "Glasses", nose: "Clown Nose", tache: "Moustache", bandage: "Bandage", shades: "Sunglasses", mask: "Bandana", patch: "Eyepatch", beard: "Beard", goggles: "Aviator Goggles", cigar: "Cigar", hearts: "Heart Glasses", stereo: "3D Glasses",
      monocle: "Monocle", domino: "Burglar Mask", paint: "War Paint", visor: "Visor", gas: "Gas Mask", hockey: "Hockey Mask", fox: "Fox Mask", plague: "Plague Mask", skull: "Skull Mask", oni: "Oni Mask", laser: "Laser Eyes", muzzle: "Wolf Muzzle", opera: "Opera Mask", dial: "Clockwork Eye", mothEyes: "Moth Eyes", abyss: "Face of the Abyss", thirdEye: "Third Eye",
      pack: "Backpack", scarf: "Scarf", quiver: "Quiver", flag: "Flag", shell: "Turtle Shell", balloons: "Balloons", cape: "Cape", guitar: "Guitar", parasol: "Parasol", katana: "Katana", tail: "Fox Tail", shield: "Shield",
      sword: "Greatsword", jetpack: "Jetpack", rocket: "Rocket", bat: "Bat Wings", butterfly: "Butterfly Wings", wings: "Angel Wings", coffin: "Coffin", arms: "Mechanical Arms", crystals: "Crystals", ghost: "Friendly Ghost", moon: "Crescent Moon", anchor: "Anchor", streetlamp: "Streetlamp", phoenix: "Phoenix Wings", tentacles: "Tentacles", blades: "Fan of Blades", portal: "Maelstrom Portal",
    },
    perks: {
      atk: (v) => `+${v} basic attack damage.`, hp: (v) => `+${v} health.`, crit: (v) => `+${v} crit chance.`, haste: (v) => `+${v} attack speed.`, dodge: (v) => `+${v} dodge.`, magic: (v) => `+${v} special power.`, care: (v) => `+${v} healing and shields from the special.`,
      tempo: (v) => `The special charges ${v} faster.`, armor: (v) => `Takes ${v} less damage.`, souls: (v) => `The team earns +${v} souls.`, xp: (v) => `The team earns +${v} experience.`, sharp: (v) => `+${v} crit damage.`, ready: (v) => `Each group of enemies that arrives brings the special ${v} closer to firing.`,
      leech: (v) => `Heals for ${v} of the damage dealt.`, thorns: (v) => `Attackers take ${v} of this hero's damage back.`, regen: (v) => `Recovers ${v} of health every 10 seconds.`, ward: (v) => `Starts every wave with a shield worth ${v} of health.`,
      boss: (v) => `+${v} damage to bosses, and a fifth of that to big enemies.`, finish: (v) => `+${v} damage to enemies low on health.`, opening: (v) => `+${v} damage to enemies at full health.`, stun: (v) => `${v} chance to stun on each attack.`,
      rage: (v) => `+${v} damage while below half health.`, grit: (v) => `Takes ${v} less damage while below half health.`, blast: (v) => `Kills explode, hurting nearby enemies for ${v} of this hero's damage.`, aid: (v) => `Every 3 seconds, heals the most wounded ally for ${v} of healing power.`,
    },
    look: {
      title: "Cosmetics", count: (n, of) => `Collection ${n}/${of}`, hint: "They drop very rarely along with items. Each piece changes the look and gives a power. Duplicates turn into souls.", odds: (n) => `1 in ${n} items`, missing: "You haven't found it yet", wear: "Wear", wearing: "Wearing now", wornBy: (n) => `Worn by ${n}. Wearing it here takes it off them`,
      fresh: "New piece!", again: (s) => `Duplicate: +${s} souls`, found: "Jewelry and cosmetics", away: (n) => `New pieces: ${n}.`, off: "Nothing on", power: "Piece power",
    },
  },
  es: {
    lookSlots: { hat: "Cabeza", face: "Cara", back: "Espalda" },
    looks: {
      cap: "Gorra", beanie: "Gorro", bowler: "Bombín", party: "Gorro de Fiesta", chef: "Gorro de Chef", hardhat: "Casco de Obra", fedora: "Fedora", cowboy: "Sombrero Vaquero", phones: "Auriculares", cat: "Orejas de Gato", propeller: "Gorra con Hélice", flowers: "Corona de Flores",
      bunny: "Orejas de Conejo", tophat: "Sombrero de Copa", pirate: "Sombrero Pirata", viking: "Casco Vikingo", mohawk: "Cresta", horns: "Cuernos", antlers: "Astas", witch: "Sombrero de Bruja", candles: "Corona de Velas", pigeon: "Paloma Mascota", crown: "Corona Real", halo: "Aureola", apple: "La Manzana Maldita", pumpkin: "Cabeza de Calabaza", gramophone: "Gramófono", medusa: "Pelo de Serpientes", cloud: "Nube de Tormenta", flames: "Llama del Patrón", midnight: "Reloj de Medianoche",
      specs: "Gafas", nose: "Nariz de Payaso", tache: "Bigote", bandage: "Vendaje", shades: "Gafas de Sol", mask: "Pañuelo", patch: "Parche", beard: "Barba", goggles: "Gafas de Aviador", cigar: "Puro", hearts: "Gafas de Corazón", stereo: "Gafas 3D",
      monocle: "Monóculo", domino: "Antifaz", paint: "Pintura de Guerra", visor: "Visor", gas: "Máscara de Gas", hockey: "Máscara de Hockey", fox: "Máscara de Zorro", plague: "Máscara de la Peste", skull: "Máscara de Calavera", oni: "Máscara de Oni", laser: "Ojos Láser", muzzle: "Hocico de Lobo", opera: "Máscara de la Ópera", dial: "Ojo de Reloj", mothEyes: "Ojos de Polilla", abyss: "Rostro del Abismo", thirdEye: "Tercer Ojo",
      pack: "Mochila", scarf: "Bufanda", quiver: "Carcaj", flag: "Bandera", shell: "Caparazón", balloons: "Globos", cape: "Capa", guitar: "Guitarra", parasol: "Sombrilla", katana: "Katana", tail: "Cola de Zorro", shield: "Escudo",
      sword: "Espadón", jetpack: "Mochila Cohete", rocket: "Cohete", bat: "Alas de Murciélago", butterfly: "Alas de Mariposa", wings: "Alas de Ángel", coffin: "Ataúd", arms: "Brazos Mecánicos", crystals: "Cristales", ghost: "Fantasma Amigo", moon: "Luna Creciente", anchor: "Ancla", streetlamp: "Farola", phoenix: "Alas de Fénix", tentacles: "Tentáculos", blades: "Abanico de Hojas", portal: "Portal del Maelstrom",
    },
    perks: {
      atk: (v) => `+${v} de daño en el ataque común.`, hp: (v) => `+${v} de vida.`, crit: (v) => `+${v} de probabilidad de crítico.`, haste: (v) => `+${v} de velocidad de ataque.`, dodge: (v) => `+${v} de esquiva.`, magic: (v) => `+${v} de fuerza en el especial.`, care: (v) => `+${v} de curación y escudo en el especial.`,
      tempo: (v) => `El especial carga ${v} más rápido.`, armor: (v) => `Recibe ${v} menos daño.`, souls: (v) => `El equipo gana +${v} de almas.`, xp: (v) => `El equipo gana +${v} de experiencia.`, sharp: (v) => `+${v} de daño en los críticos.`, ready: (v) => `Con cada grupo de enemigos que llega, el especial queda ${v} más cerca de salir.`,
      leech: (v) => `Recupera en vida ${v} del daño que hace.`, thorns: (v) => `Quien lo golpea recibe ${v} de su daño.`, regen: (v) => `Recupera ${v} de la vida cada 10 segundos.`, ward: (v) => `Empieza cada oleada con un escudo de ${v} de la vida.`,
      boss: (v) => `+${v} de daño a jefes, y un quinto de eso a los enemigos grandes.`, finish: (v) => `+${v} de daño a enemigos con poca vida.`, opening: (v) => `+${v} de daño a enemigos con la vida llena.`, stun: (v) => `${v} de probabilidad de aturdir en cada ataque.`,
      rage: (v) => `+${v} de daño con menos de la mitad de la vida.`, grit: (v) => `Recibe ${v} menos daño con menos de la mitad de la vida.`, blast: (v) => `Los que derrota explotan y hieren a los cercanos con ${v} de su daño.`, aid: (v) => `Cada 3 segundos cura al aliado más herido con ${v} de la fuerza de curación.`,
    },
    look: {
      title: "Cosméticos", count: (n, of) => `Colección ${n}/${of}`, hint: "Caen muy rara vez junto con los objetos. Cada pieza cambia el aspecto y da un poder. La repetida se vuelve almas.", odds: (n) => `1 de cada ${n} objetos`, missing: "Todavía no te cayó", wear: "Poner", wearing: "Puesto ahora", wornBy: (n) => `Lo lleva ${n}. Ponerlo aquí se lo quita`,
      fresh: "¡Pieza nueva!", again: (s) => `Repetido: +${s} almas`, found: "Joyas y cosméticos", away: (n) => `Piezas nuevas: ${n}.`, off: "Nada puesto", power: "Poder de la pieza",
    },
  },
};

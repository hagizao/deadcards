import type { Perk } from "./cosmetics";
import type { Arm, Barrier, NamedKey, NodeKind, Talent } from "./tree";

/** Textos dos níveis, da árvore de habilidades, da conta, dos avisos e do widget, nas três línguas. Entram em `IDLE` por text.ts. */
export type GrowthText = {
  small: Record<Perk, string>; named: Record<NamedKey, string>; arms: Record<Arm, string>; kinds: Record<NodeKind, string>;
  talents: Record<Talent, readonly [name: string, what: string, price?: string]>;
  level: { name: (n: number) => string; up: (n: number) => string; next: (min: string) => string; ups: (from: number, to: number) => string; away: (n: number) => string };
  tree: {
    title: string; open: string; points: (n: number) => string; free: (n: number) => string; none: string; learn: (cost: string) => string; cost: (n: number) => string; learned: string; price: string; pick: string;
    blocked: Record<Exclude<Barrier, null | "owned">, string>; missing: (n: number) => string; reset: string; resetFree: string; resetFor: (souls: string) => string; poor: (missing: string) => string; resetLocked: string; resetAsk: (points: number) => string; /** O que vem depois: o preço sobe para todas as cartas. */ resetNext: (souls: string) => string; resetSafe: string; swapAsk: string; cancel: string;
    zoomIn: string; zoomOut: string; fit: string; map: string; recruit: string; sum: string; hint: string; spent: (n: number, of: number) => string; state: { on: string; ready: string; off: string };
  };
  account: { saved: string; saving: string; guest: string; login: string; failed: string; elsewhere: string; elsewhereText: string; playHere: string; which: string; whichText: string; here: string; there: string; facts: (best: number, level: number, souls: string) => string };
  alert: { hint: string; fell: string; body: (wave: number, souls: string) => string; ask: string; asked: string; off: string; blocked: string; setting: string };
  mini: { open: string; close: string; playing: string; playingText: string; unsupported: string; sound: string; mute: string };
};

export const GROWTH_TEXT: Record<"pt" | "en" | "es", GrowthText> = {
  pt: {
    small: { atk: "Mão Pesada", hp: "Corpo Fechado", crit: "Olho Vivo", haste: "Dedo Leve", dodge: "Ginga", magic: "Faísca", care: "Curativo", tempo: "Relógio Adiantado", armor: "Colete", souls: "Bolso Fundo", xp: "Caderno de Notas", leech: "Sede", thorns: "Cerca de Arame", regen: "Fôlego", ward: "Escudo de Bolso", boss: "Rancor", finish: "Sem Piedade", opening: "Primeiro Tiro", stun: "Coronhada", rage: "Sangue nos Olhos", grit: "Casca Dura", blast: "Pavio Curto", aid: "Atadura", sharp: "Ponta Fina", ready: "Carta na Manga" },
    named: {
      quickDraw: "Mão no Coldre", ironButt: "Coronha de Ferro", markedBullet: "Bala com Nome", cleanScope: "Luneta Limpa", eliteShot: "Atirador de Elite", heavyCaliber: "Calibre Pesado", danceStep: "Passo de Dança", sideGlance: "Rabo de Olho", tightrope: "Corda Bamba", roofJump: "Salto do Telhado", windFeet: "Pés de Vento", adrenaline: "Adrenalina", hedge: "Cerca Viva", closedFist: "Punho Fechado", coldBlood: "Sangue Frio", lockedGate: "Portão Trancado", rampart: "Muralha", stoneSkin: "Pele de Pedra", hotCoffee: "Café Quente", umbrella: "Guarda-Chuva", nightShift: "Plantão da Noite", warmBlanket: "Cobertor Quente", doctorBag: "Maleta de Médico", saltWall: "Muro de Sal", exactChange: "Troco Certo", privateLesson: "Aula Particular", piggyBank: "Cofrinho", objective: "Objetivo Primeiro", fullSchedule: "Agenda Cheia", gameSense: "Visão de Jogo", cauldron: "Caldeirão", blackCandle: "Vela Negra", spiritHunger: "Fome de Espírito", bloodPact: "Pacto de Sangue", chalkCircle: "Círculo de Giz", forbiddenWord: "Palavra Proibida",
      heldBreath: "Respiração Presa", fastBullet: "Bala Veloz", mercy: "Tiro de Misericórdia", bossHunt: "Caça ao Patrono", newShoes: "Tênis Novo", zipline: "Direto da Tirolesa", slide: "Carrinho", hotBlood: "Sangue Quente",
      thickHide: "Couro Grosso", soup: "Sopa da Vovó", ironThorns: "Espinhos de Ferro", lastStand: "Daqui Não Passo", healingHands: "Mãos que Curam", firstAid: "Primeiros Socorros", shieldHug: "Abraço de Escudo", strongPrayer: "Reza Forte",
      minimap: "Olho no Minimapa", fullUrn: "Urna Cheia", rotation: "Rotação Perfeita", farm: "Fazenda de Almas", dogEar: "Página Marcada", secondPick: "Segunda Opção", stickyHex: "Feitiço Grudento", mysticBurst: "Estouro Místico",
      lightTrigger: "Gatilho Leve", catSkin: "Pele de Gato", bigHeart: "Coração Grande", warTable: "Mesa de Guerra", pocketGrimoire: "Grimório de Bolso", hexedBullet: "Bala Enfeitiçada",
    },
    arms: { MIR: "Mira", MOV: "Movimentação", CON: "Consistência", SUP: "Suporte", MAC: "Macro", POL: "Pool de heróis" },
    kinds: { root: "Raiz", small: "Habilidade pequena", mid: "Habilidade média", bridge: "Ponte entre braços", strong: "Habilidade forte", big: "Habilidade grande", final: "Poder final" },
    talents: {
      glass: ["Canhão de Vidro", "Cada abate dá +1% de dano e de cura até o fim da run, até 50%.", "Perde 25% da vida."],
      ricochet: ["Ricochete", "Todo ataque comum salta para mais dois inimigos, com metade do dano.", "O ataque comum bate 10% mais fraco."],
      shadow: ["Passo de Sombra", "Ao esquivar, revida na hora com um crítico forte. Também esquiva de poças, raios e foguetes.", "Perde 5% da vida."],
      frenzy: ["Frenesi", "Com menos de metade da vida, ataca duas vezes mais rápido e leva 25% menos dano.", "Toda cura nele rende 30% menos."],
      colossus: ["Colosso", "Leva 20% menos dano e toma para si 35% dos golpes que iriam para os outros.", "Ataca 20% mais devagar."],
      ghost: ["Alma Penada", "Quando cai, levanta sozinho 4 segundos depois com 40% da vida, se alguém ainda estiver de pé. Volta a valer 5 ondas depois.", "Perde 5% da vida."],
      barrier: ["Barreira Divina", "A cura que passaria da vida cheia vira escudo, até 35% da vida.", "O ataque comum bate 5% mais fraco."],
      rite: ["Último Rito", "Um companheiro que ia cair fica de pé com 40% da vida. Volta a valer 4 ondas depois.", "Perde 5% da vida."],
      restless: ["Sem Descanso", "Cada abate adianta o especial em 8 segundos.", "O ataque comum bate 5% mais fraco."],
      interest: ["Juros do Patrono", "A cada 10 ondas na run, fica 3% mais forte, até 60%.", "Começa a run 10% mais fraco."],
      echo: ["Eco do Além", "Todo especial sai duas vezes. A segunda vem com metade da força.", "O especial carrega 20% mais devagar."],
      overflow: ["Transbordar", "O ataque comum também usa 40% da força do especial.", "O especial fica 15% mais fraco."],
      headhunt: ["Caçador de Cabeças", "Todo crítico recupera 2% da vida."], pierce: ["Perfurante", "Todo crítico atravessa e acerta quem está atrás com a mesma força."],
      slippers: ["Sapatilhas Elétricas", "A cada 8 ataques, um choque acerta todos os inimigos."], firstGear: ["Arrancada", "Nos primeiros 10 segundos de cada onda, ataca duas vezes mais rápido."],
      returnFire: ["Fogo de Volta", "Quando leva um golpe, tem 25% de chance de atirar de volta."], secondWind: ["Segundo Fôlego", "Depois de 3 segundos sem levar dano, recupera 2% da vida por segundo."],
      nova: ["Nova de Cura", "Qualquer especial dele também cura um pouco o time todo."], kevlar: ["Kevlar do Adivinho", "O primeiro especial de cada onda dá a ele um escudo de 12% da vida."],
      omnicharge: ["Carga Extra", "A cada 4 especiais, o próximo carrega em metade do tempo."], trophies: ["Coleção de Troféus", "Cada chefão vencido na run dá +1% de dano e de cura, até 20%."],
      spiritBurn: ["Queima-Espírito", "O especial deixa os inimigos queimando por 3 segundos."], exposure: ["Exposição", "Cada especial marca os inimigos: eles levam 4% mais dano por marca, até 6 marcas."],
    },
    level: { name: (n) => `Nível ${n}`, up: (n) => `Nível ${n}!`, next: (m) => `Faltam ${m} de luta`, ups: (a, b) => `Subiu do ${a} para o ${b}`, away: (n) => `${n} ${n === 1 ? "nível novo" : "níveis novos"}.` },
    tree: {
      title: "Habilidades", open: "Ver habilidades", points: (n) => `${n} ${n === 1 ? "ponto" : "pontos"}`, free: (n) => `${n} ${n === 1 ? "ponto para gastar" : "pontos para gastar"}`, none: "Suba de nível para ganhar pontos", learn: (c) => `Aprender por ${c}`, cost: (n) => `Custa ${n} ${n === 1 ? "ponto" : "pontos"}`, learned: "Aprendida", price: "Preço", pick: "Escolha uma habilidade no mapa.",
      blocked: { rival: "Só cabe um poder final por braço. O outro já foi escolhido.", far: "Aprenda antes uma habilidade ligada a esta.", gate: "Gaste 15 pontos neste braço para abrir.", points: "Faltam pontos." }, missing: (n) => `${n === 1 ? "Falta" : "Faltam"} ${n} ${n === 1 ? "ponto" : "pontos"}.`,
      reset: "Resetar árvore", resetFree: "Resetar de graça", resetFor: (s) => `Resetar por ${s}`, poor: (s) => `Faltam ${s} almas para resetar.`, resetLocked: "Dá para resetar quando o time cair ou você desistir da run.", resetAsk: (n) => `Esquecer tudo e receber ${n} ${n === 1 ? "ponto" : "pontos"} de volta?`, resetNext: (s) => `O próximo reset, com qualquer carta, vai custar ${s} almas.`, resetSafe: "Até o nível 10 é de graça e não encarece os próximos.", swapAsk: "Trocar a árvore desta carta pela build guardada?", cancel: "Manter",
      zoomIn: "Aproximar", zoomOut: "Afastar", fit: "Ver a árvore inteira", map: "Mapa de habilidades", recruit: "Recruta não ganha experiência. Escolha uma carta para esta vaga.", sum: "O que a árvore soma", hint: "Cada carta gasta os próprios pontos. O que você aprende vale na hora.", spent: (n, of) => `${n}/${of}`, state: { on: "aprendida", ready: "dá para aprender", off: "fechada" },
    },
    account: { saved: "Salvo na conta", saving: "Salvando na conta", guest: "Salvo só neste navegador", login: "Entrar para salvar na conta", failed: "Sem salvar na conta. O jogo tenta de novo sozinho.", elsewhere: "O jogo abriu em outro lugar", elsewhereText: "Seu time está lutando em outra aba ou aparelho. Aqui ele parou, para o progresso não se misturar.", playHere: "Jogar aqui", which: "Qual progresso fica?", whichText: "Sua conta já tem um jogo salvo, e este navegador tem outro. O que você não escolher será apagado.", here: "Deste navegador", there: "Da conta", facts: (b, l, s) => `Recorde ${b}, carta mais alta no nível ${l}, ${s} almas` },
    alert: { hint: "Se você estiver em outra aba ou programa quando a run acabar, aparece um aviso no canto da tela do computador. Só funciona com o site aberto.", fell: "Seu time caiu!", body: (w, s) => `Parou na onda ${w}, com +${s} almas. Mande ele de volta.`, ask: "Me avise quando o time cair", asked: "Aviso ligado", off: "Desligado", blocked: "O navegador está bloqueando as notificações deste site. Libere no cadeado ao lado do endereço.", setting: "Avisar quando o time cair" },
    mini: { open: "Miniatura", close: "Trazer de volta", playing: "O jogo está na janelinha", playingText: "Ela fica por cima dos outros programas. Arraste para o canto que preferir.", unsupported: "A janelinha funciona no Chrome e no Edge do computador.", sound: "Ligar o som", mute: "Tirar o som" },
  },
  en: {
    small: { atk: "Heavy Hand", hp: "Tough Body", crit: "Sharp Eye", haste: "Quick Finger", dodge: "Sidestep", magic: "Spark", care: "Bandage", tempo: "Fast Watch", armor: "Vest", souls: "Deep Pockets", xp: "Notebook", leech: "Thirst", thorns: "Barbed Wire", regen: "Breather", ward: "Pocket Shield", boss: "Grudge", finish: "No Mercy", opening: "First Shot", stun: "Rifle Butt", rage: "Seeing Red", grit: "Hard Shell", blast: "Short Fuse", aid: "Gauze", sharp: "Fine Point", ready: "Ace up the Sleeve" },
    named: {
      quickDraw: "Hand on the Holster", ironButt: "Iron Stock", markedBullet: "Named Bullet", cleanScope: "Clean Scope", eliteShot: "Elite Shooter", heavyCaliber: "Heavy Caliber", danceStep: "Dance Step", sideGlance: "Side Glance", tightrope: "Tightrope", roofJump: "Rooftop Leap", windFeet: "Feet of Wind", adrenaline: "Adrenaline", hedge: "Hedge", closedFist: "Closed Fist", coldBlood: "Cold Blood", lockedGate: "Locked Gate", rampart: "Rampart", stoneSkin: "Stone Skin", hotCoffee: "Hot Coffee", umbrella: "Umbrella", nightShift: "Night Shift", warmBlanket: "Warm Blanket", doctorBag: "Doctor's Bag", saltWall: "Wall of Salt", exactChange: "Exact Change", privateLesson: "Private Lesson", piggyBank: "Piggy Bank", objective: "Objective First", fullSchedule: "Full Schedule", gameSense: "Game Sense", cauldron: "Cauldron", blackCandle: "Black Candle", spiritHunger: "Spirit Hunger", bloodPact: "Blood Pact", chalkCircle: "Chalk Circle", forbiddenWord: "Forbidden Word",
      heldBreath: "Held Breath", fastBullet: "Fast Bullet", mercy: "Mercy Shot", bossHunt: "Patron Hunt", newShoes: "New Sneakers", zipline: "Off the Zipline", slide: "Slide Tackle", hotBlood: "Hot Blood",
      thickHide: "Thick Hide", soup: "Grandma's Soup", ironThorns: "Iron Thorns", lastStand: "Hold the Line", healingHands: "Healing Hands", firstAid: "First Aid", shieldHug: "Shield Hug", strongPrayer: "Strong Prayer",
      minimap: "Eye on the Minimap", fullUrn: "Full Urn", rotation: "Perfect Rotation", farm: "Soul Farm", dogEar: "Dog-Eared Page", secondPick: "Second Pick", stickyHex: "Sticky Hex", mysticBurst: "Mystic Burst",
      lightTrigger: "Light Trigger", catSkin: "Cat Skin", bigHeart: "Big Heart", warTable: "War Table", pocketGrimoire: "Pocket Grimoire", hexedBullet: "Hexed Bullet",
    },
    arms: { MIR: "Aim", MOV: "Movement", CON: "Consistency", SUP: "Support", MAC: "Macro", POL: "Hero pool" },
    kinds: { root: "Root", small: "Small skill", mid: "Medium skill", bridge: "Bridge between arms", strong: "Strong skill", big: "Big skill", final: "Final power" },
    talents: {
      glass: ["Glass Cannon", "Each kill gives +1% damage and healing until the run ends, up to 50%.", "Loses 25% health."],
      ricochet: ["Ricochet", "Every basic attack bounces to two more enemies for half the damage.", "Basic attacks hit 10% weaker."],
      shadow: ["Shadow Step", "Dodging strikes back at once with a strong crit. Also dodges puddles, beams and rockets.", "Loses 5% health."],
      frenzy: ["Frenzy", "Below half health, attacks twice as fast and takes 25% less damage.", "All healing on this hero is 30% weaker."],
      colossus: ["Colossus", "Takes 20% less damage and absorbs 35% of the blows meant for the others.", "Attacks 20% slower."],
      ghost: ["Restless Soul", "After falling, gets up alone 4 seconds later with 40% health if anyone is still standing. Ready again 5 waves later.", "Loses 5% health."],
      barrier: ["Divine Barrier", "Healing past full health becomes a shield, up to 35% of health.", "Basic attacks hit 5% weaker."],
      rite: ["Last Rite", "A teammate about to fall stays up with 40% health. Ready again 4 waves later.", "Loses 5% health."],
      restless: ["No Rest", "Each kill brings the special 8 seconds closer.", "Basic attacks hit 5% weaker."],
      interest: ["Patron's Interest", "Every 10 waves in the run, gets 3% stronger, up to 60%.", "Starts the run 10% weaker."],
      echo: ["Echo from Beyond", "Every special fires twice. The second comes at half strength.", "The special charges 20% slower."],
      overflow: ["Overflow", "Basic attacks also use 40% of special power.", "The special is 15% weaker."],
      headhunt: ["Headhunter", "Every crit restores 2% health."], pierce: ["Piercing", "Every crit goes through and hits whoever is behind just as hard."],
      slippers: ["Electric Slippers", "Every 8 attacks, a shock hits all enemies."], firstGear: ["Head Start", "Attacks twice as fast in the first 10 seconds of each wave."],
      returnFire: ["Return Fire", "When hit, has a 25% chance to shoot back."], secondWind: ["Second Wind", "After 3 seconds without taking damage, recovers 2% health per second."],
      nova: ["Healing Nova", "Any special from this hero also heals the whole team a little."], kevlar: ["Diviner's Kevlar", "The first special of each wave gives this hero a shield worth 12% of health."],
      omnicharge: ["Extra Charge", "After every 4 specials, the next one charges in half the time."], trophies: ["Trophy Collection", "Each boss beaten in the run gives +1% damage and healing, up to 20%."],
      spiritBurn: ["Spirit Burn", "The special leaves enemies burning for 3 seconds."], exposure: ["Exposure", "Each special marks enemies: they take 4% more damage per mark, up to 6 marks."],
    },
    level: { name: (n) => `Level ${n}`, up: (n) => `Level ${n}!`, next: (m) => `${m} of fighting to go`, ups: (a, b) => `Went from ${a} to ${b}`, away: (n) => `${n} new ${n === 1 ? "level" : "levels"}.` },
    tree: {
      title: "Skills", open: "See skills", points: (n) => `${n} ${n === 1 ? "point" : "points"}`, free: (n) => `${n} ${n === 1 ? "point to spend" : "points to spend"}`, none: "Level up to earn points", learn: (c) => `Learn for ${c}`, cost: (n) => `Costs ${n} ${n === 1 ? "point" : "points"}`, learned: "Learned", price: "Price", pick: "Pick a skill on the map.",
      blocked: { rival: "Only one final power per arm. The other one is taken.", far: "Learn a skill connected to this one first.", gate: "Spend 15 points on this arm to unlock.", points: "Not enough points." }, missing: (n) => `${n} more ${n === 1 ? "point" : "points"} needed.`,
      reset: "Reset the tree", resetFree: "Reset for free", resetFor: (s) => `Reset for ${s}`, poor: (s) => `You need ${s} more souls to reset.`, resetLocked: "You can reset when the team falls or you give up the run.", resetAsk: (n) => `Forget everything and get ${n} ${n === 1 ? "point" : "points"} back?`, resetNext: (s) => `The next reset, with any card, will cost ${s} souls.`, resetSafe: "It is free up to level 10 and does not raise the next price.", swapAsk: "Swap this card's tree for the saved build?", cancel: "Keep it",
      zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "See the whole tree", map: "Skill map", recruit: "Recruits earn no experience. Pick a card for this slot.", sum: "What the tree adds", hint: "Each card spends its own points. What you learn works right away.", spent: (n, of) => `${n}/${of}`, state: { on: "learned", ready: "available", off: "locked" },
    },
    account: { saved: "Saved to your account", saving: "Saving to your account", guest: "Saved only in this browser", login: "Sign in to save to your account", failed: "Not saved to your account. The game will keep trying.", elsewhere: "The game opened somewhere else", elsewhereText: "Your team is fighting in another tab or device. It stopped here so your progress doesn't get mixed up.", playHere: "Play here", which: "Which progress stays?", whichText: "Your account already has a saved game, and this browser has another. The one you don't pick will be deleted.", here: "From this browser", there: "From the account", facts: (b, l, s) => `Best wave ${b}, highest card at level ${l}, ${s} souls` },
    alert: { hint: "If you are on another tab or program when the run ends, a notice pops up in the corner of your computer screen. The site must stay open.", fell: "Your team fell!", body: (w, s) => `Stopped at wave ${w}, with +${s} souls. Send it back in.`, ask: "Tell me when the team falls", asked: "Alert on", off: "Off", blocked: "The browser is blocking notifications from this site. Allow them from the padlock next to the address.", setting: "Tell me when the team falls" },
    mini: { open: "Mini window", close: "Bring it back", playing: "The game is in the mini window", playingText: "It stays on top of other programs. Drag it to any corner.", unsupported: "The mini window works in Chrome and Edge on a computer.", sound: "Turn sound on", mute: "Mute" },
  },
  es: {
    small: { atk: "Mano Pesada", hp: "Cuerpo Duro", crit: "Ojo Fino", haste: "Dedo Ligero", dodge: "Quiebro", magic: "Chispa", care: "Vendaje", tempo: "Reloj Adelantado", armor: "Chaleco", souls: "Bolsillo Hondo", xp: "Cuaderno", leech: "Sed", thorns: "Alambre de Púas", regen: "Respiro", ward: "Escudo de Bolsillo", boss: "Rencor", finish: "Sin Piedad", opening: "Primer Tiro", stun: "Culatazo", rage: "Rojo de Ira", grit: "Cáscara Dura", blast: "Mecha Corta", aid: "Gasa", sharp: "Punta Fina", ready: "As en la Manga" },
    named: {
      quickDraw: "Mano en la Funda", ironButt: "Culata de Hierro", markedBullet: "Bala con Nombre", cleanScope: "Mira Limpia", eliteShot: "Tirador de Élite", heavyCaliber: "Calibre Pesado", danceStep: "Paso de Baile", sideGlance: "De Reojo", tightrope: "Cuerda Floja", roofJump: "Salto del Tejado", windFeet: "Pies de Viento", adrenaline: "Adrenalina", hedge: "Seto Vivo", closedFist: "Puño Cerrado", coldBlood: "Sangre Fría", lockedGate: "Portón Cerrado", rampart: "Muralla", stoneSkin: "Piel de Piedra", hotCoffee: "Café Caliente", umbrella: "Paraguas", nightShift: "Turno de Noche", warmBlanket: "Manta Caliente", doctorBag: "Maletín de Médico", saltWall: "Muro de Sal", exactChange: "Cambio Justo", privateLesson: "Clase Particular", piggyBank: "Alcancía", objective: "Primero el Objetivo", fullSchedule: "Agenda Llena", gameSense: "Visión de Juego", cauldron: "Caldero", blackCandle: "Vela Negra", spiritHunger: "Hambre de Espíritu", bloodPact: "Pacto de Sangre", chalkCircle: "Círculo de Tiza", forbiddenWord: "Palabra Prohibida",
      heldBreath: "Aliento Contenido", fastBullet: "Bala Veloz", mercy: "Tiro de Gracia", bossHunt: "Caza del Patrón", newShoes: "Zapatillas Nuevas", zipline: "Directo de la Tirolesa", slide: "Barrida", hotBlood: "Sangre Caliente",
      thickHide: "Cuero Grueso", soup: "Sopa de la Abuela", ironThorns: "Espinas de Hierro", lastStand: "De Aquí No Pasan", healingHands: "Manos que Curan", firstAid: "Primeros Auxilios", shieldHug: "Abrazo de Escudo", strongPrayer: "Rezo Fuerte",
      minimap: "Ojo en el Minimapa", fullUrn: "Urna Llena", rotation: "Rotación Perfecta", farm: "Granja de Almas", dogEar: "Página Marcada", secondPick: "Segunda Opción", stickyHex: "Hechizo Pegajoso", mysticBurst: "Estallido Místico",
      lightTrigger: "Gatillo Ligero", catSkin: "Piel de Gato", bigHeart: "Corazón Grande", warTable: "Mesa de Guerra", pocketGrimoire: "Grimorio de Bolsillo", hexedBullet: "Bala Hechizada",
    },
    arms: { MIR: "Puntería", MOV: "Movimiento", CON: "Consistencia", SUP: "Soporte", MAC: "Macro", POL: "Pool de héroes" },
    kinds: { root: "Raíz", small: "Habilidad pequeña", mid: "Habilidad mediana", bridge: "Puente entre brazos", strong: "Habilidad fuerte", big: "Habilidad grande", final: "Poder final" },
    talents: {
      glass: ["Cañón de Cristal", "Cada baja da +1% de daño y curación hasta el fin de la run, hasta 50%.", "Pierde 25% de la vida."],
      ricochet: ["Rebote", "Todo ataque común salta a otros dos enemigos, con la mitad del daño.", "El ataque común pega 10% más flojo."],
      shadow: ["Paso de Sombra", "Al esquivar, responde al instante con un crítico fuerte. También esquiva charcos, rayos y cohetes.", "Pierde 5% de la vida."],
      frenzy: ["Frenesí", "Con menos de la mitad de la vida, ataca el doble de rápido y recibe 25% menos daño.", "Toda curación en él rinde 30% menos."],
      colossus: ["Coloso", "Recibe 20% menos daño y absorbe 35% de los golpes que irían a los demás.", "Ataca 20% más lento."],
      ghost: ["Alma en Pena", "Al caer, se levanta solo 4 segundos después con 40% de la vida, si alguien sigue en pie. Vuelve a estar listo 5 oleadas después.", "Pierde 5% de la vida."],
      barrier: ["Barrera Divina", "La curación que pasaría de la vida llena se vuelve escudo, hasta 35% de la vida.", "El ataque común pega 5% más flojo."],
      rite: ["Último Rito", "Un compañero a punto de caer sigue en pie con 40% de la vida. Vuelve a estar listo 4 oleadas después.", "Pierde 5% de la vida."],
      restless: ["Sin Descanso", "Cada baja adelanta el especial 8 segundos.", "El ataque común pega 5% más flojo."],
      interest: ["Intereses del Patrón", "Cada 10 oleadas en la run, se vuelve 3% más fuerte, hasta 60%.", "Empieza la run 10% más débil."],
      echo: ["Eco del Más Allá", "Todo especial sale dos veces. La segunda, con la mitad de la fuerza.", "El especial carga 20% más lento."],
      overflow: ["Desborde", "El ataque común también usa 40% de la fuerza del especial.", "El especial es 15% más débil."],
      headhunt: ["Cazador de Cabezas", "Todo crítico recupera 2% de la vida."], pierce: ["Perforante", "Todo crítico atraviesa y golpea al de atrás con la misma fuerza."],
      slippers: ["Zapatillas Eléctricas", "Cada 8 ataques, una descarga golpea a todos los enemigos."], firstGear: ["Arranque", "En los primeros 10 segundos de cada oleada, ataca el doble de rápido."],
      returnFire: ["Fuego de Vuelta", "Al recibir un golpe, tiene 25% de probabilidad de responder."], secondWind: ["Segundo Aire", "Tras 3 segundos sin recibir daño, recupera 2% de la vida por segundo."],
      nova: ["Nova de Curación", "Cualquier especial suyo también cura un poco a todo el equipo."], kevlar: ["Kevlar del Adivino", "El primer especial de cada oleada le da un escudo de 12% de la vida."],
      omnicharge: ["Carga Extra", "Cada 4 especiales, el siguiente carga en la mitad del tiempo."], trophies: ["Colección de Trofeos", "Cada jefe vencido en la run da +1% de daño y curación, hasta 20%."],
      spiritBurn: ["Quemaespíritu", "El especial deja a los enemigos ardiendo 3 segundos."], exposure: ["Exposición", "Cada especial marca a los enemigos: reciben 4% más daño por marca, hasta 6 marcas."],
    },
    level: { name: (n) => `Nivel ${n}`, up: (n) => `¡Nivel ${n}!`, next: (m) => `Faltan ${m} de lucha`, ups: (a, b) => `Subió del ${a} al ${b}`, away: (n) => `${n} ${n === 1 ? "nivel nuevo" : "niveles nuevos"}.` },
    tree: {
      title: "Habilidades", open: "Ver habilidades", points: (n) => `${n} ${n === 1 ? "punto" : "puntos"}`, free: (n) => `${n} ${n === 1 ? "punto para gastar" : "puntos para gastar"}`, none: "Sube de nivel para ganar puntos", learn: (c) => `Aprender por ${c}`, cost: (n) => `Cuesta ${n} ${n === 1 ? "punto" : "puntos"}`, learned: "Aprendida", price: "Precio", pick: "Elige una habilidad en el mapa.",
      blocked: { rival: "Solo cabe un poder final por brazo. El otro ya fue elegido.", far: "Aprende antes una habilidad conectada a esta.", gate: "Gasta 15 puntos en este brazo para abrirlo.", points: "Faltan puntos." }, missing: (n) => `${n === 1 ? "Falta" : "Faltan"} ${n} ${n === 1 ? "punto" : "puntos"}.`,
      reset: "Reiniciar el árbol", resetFree: "Reiniciar gratis", resetFor: (s) => `Reiniciar por ${s}`, poor: (s) => `Te faltan ${s} almas para reiniciar.`, resetLocked: "Podrás reiniciar cuando el equipo caiga o abandones la run.", resetAsk: (n) => `¿Olvidar todo y recuperar ${n} ${n === 1 ? "punto" : "puntos"}?`, resetNext: (s) => `El próximo reinicio, con cualquier carta, costará ${s} almas.`, resetSafe: "Hasta el nivel 10 es gratis y no encarece los próximos.", swapAsk: "¿Cambiar el árbol de esta carta por la build guardada?", cancel: "Mantener",
      zoomIn: "Acercar", zoomOut: "Alejar", fit: "Ver el árbol entero", map: "Mapa de habilidades", recruit: "El recluta no gana experiencia. Elige una carta para este puesto.", sum: "Lo que suma el árbol", hint: "Cada carta gasta sus propios puntos. Lo que aprendes vale al instante.", spent: (n, of) => `${n}/${of}`, state: { on: "aprendida", ready: "disponible", off: "cerrada" },
    },
    account: { saved: "Guardado en la cuenta", saving: "Guardando en la cuenta", guest: "Guardado solo en este navegador", login: "Entrar para guardar en la cuenta", failed: "Sin guardar en la cuenta. El juego lo intentará de nuevo.", elsewhere: "El juego se abrió en otro lugar", elsewhereText: "Tu equipo lucha en otra pestaña o dispositivo. Aquí se detuvo para no mezclar el progreso.", playHere: "Jugar aquí", which: "¿Qué progreso se queda?", whichText: "Tu cuenta ya tiene un juego guardado y este navegador tiene otro. El que no elijas se borrará.", here: "De este navegador", there: "De la cuenta", facts: (b, l, s) => `Récord ${b}, carta más alta en nivel ${l}, ${s} almas` },
    alert: { hint: "Si estás en otra pestaña o programa cuando la run termina, aparece un aviso en la esquina de la pantalla de la computadora. El sitio debe seguir abierto.", fell: "¡Tu equipo cayó!", body: (w, s) => `Paró en la oleada ${w}, con +${s} almas. Mándalo de vuelta.`, ask: "Avísame cuando caiga el equipo", asked: "Aviso activado", off: "Desactivado", blocked: "El navegador bloquea las notificaciones de este sitio. Permítelas en el candado junto a la dirección.", setting: "Avisar cuando caiga el equipo" },
    mini: { open: "Miniatura", close: "Traer de vuelta", playing: "El juego está en la ventanita", playingText: "Se queda encima de los demás programas. Arrástrala a la esquina que prefieras.", unsupported: "La ventanita funciona en Chrome y Edge en computadora.", sound: "Activar sonido", mute: "Silenciar" },
  },
};

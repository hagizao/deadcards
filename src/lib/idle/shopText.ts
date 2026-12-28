import type { FlairKind } from "./flair";
import type { JewelKey, JewelSlot, What, When } from "./jewels";

/** Textos das joias, da loja e do Esconderijo, nas três línguas. Entram em `IDLE` por text.ts. A frase da joia é montada do mesmo dado que a luta usa. */
export type ShopText = {
  jewelSlots: Record<JewelSlot, string>; jewels: Record<JewelKey, string>;
  whens: Record<When, string>; whats: Record<What, (v: string) => string>; /** Marca todos de uma vez, no começo da onda. */ markAll: (v: string) => string; and: string; every: (s: string) => string; seconds: (s: string) => string;
  jewel: { title: string; count: (n: number, of: number) => string; hint: string; missing: string; wear: string };
  shop: {
    tab: string; title: string; sign: [string, string]; /** Cavalete na frente do carrinho, com a contagem embaixo. */ board: string; resets: (left: string) => string; fresh: string; buy: string; short: (souls: string) => string; bought: string; owned: string; full: string; stock: string; souls: string;
    kinds: { jewel: Record<JewelSlot, string>; look: string; gear: string; flair: Record<FlairKind, string> }; wearLater: string; odds: string;
    lines: { hello: string[]; buy: string[]; poor: string[]; rare: string[]; gone: string[] };
  };
  home: { title: string; start: string; record: (at: string) => string; noRecord: string; team: string; go: string; again: string };
  dev: { title: string; restock: string; souls: string; unlock: string; note: string };
};

export const SHOP_TEXT: Record<"pt" | "en" | "es", ShopText> = {
  pt: {
    jewelSlots: { neck: "Colar", ring: "Anel" },
    jewels: { twine: "Cordão de Barbante", whistle: "Apito de Guarda", button: "Botões Perdidos", dogtag: "Placa de Soldado", key: "Chave sem Porta", cork: "Rolha da Sorte", shell: "Concha do Cais", beetle: "Escaravelho Verde", bell: "Guizo de Gato", tooth: "Dente de Rato", locket: "Medalhão com Foto", compass: "Bússola Teimosa", candle: "Toco de Vela", eye: "Olho de Vidro", feather: "Pluma Noturna", claw: "Garra de Gárgula", rosary: "Terço de Prata", clover: "Trevo de Quatro Folhas", hourglass: "Ampulheta Rachada", horn: "Chifre de Caça", ember: "Brasa Viva", tear: "Lágrima de Gelo", ruby: "Coração de Rubi", moon: "Lua de Bolso", storm: "Trovão Engarrafado", urn: "Urna em Miniatura", patron: "Olho do Patrono", seed: "Semente da Maçã", copper: "Anel de Cobre", washer: "Arruela de Bonde", bone: "Anel de Osso", rubber: "Elástico de Dinheiro", cigar: "Cinta de Charuto", nut: "Porca Sextavada", signet: "Sinete de Família", rope: "Anel de Corda", dice: "Dado Viciado", thimble: "Dedal de Costura", ticket: "Bilhete Premiado", wire: "Aliança de Arame", mood: "Anel do Humor", gear: "Engrenagem Solta", snake: "Cobra Enrolada", ash: "Anel de Cinzas", knuckle: "Soco-Inglês", mirror: "Espelho Partido", wedding: "Alianças Trocadas", comet: "Anel Cometa", thirst: "Rubi Sedento", hand: "Ponteiro Parado", skull: "Anel de Caveira", crow: "Olho de Corvo", twins: "Pedras Gêmeas", fang: "Presa de Lobisomem", eclipse: "Eclipse", serpent: "Serpente sem Fim" },
    whens: { start: "No começo de cada onda", crit: "Ao acertar um crítico", kill: "A cada abate", hurt: "Ao levar um golpe", dodge: "Ao esquivar", special: "Ao soltar o especial", low: "Com pouca vida, uma vez por onda", clock: "A cada 8 segundos", combo: "A cada 5 ataques" },
    whats: { heal: (v) => `recupera ${v} da vida`, healAll: (v) => `cura o time em ${v} da vida`, shield: (v) => `ganha um escudo de ${v} da vida`, shieldAll: (v) => `dá ao time um escudo de ${v} da vida`, bolt: (v) => `dispara um raio de ${v} do próprio dano`, nova: (v) => `fere todos os inimigos com ${v} do próprio dano`, burn: (v) => `queima o inimigo com ${v} do próprio dano`, stun: (v) => `atordoa o inimigo por ${v}`, weak: (v) => `enfraquece o inimigo por ${v}`, rush: (v) => `ataca 40% mais rápido por ${v}`, rushAll: (v) => `o time ataca 40% mais rápido por ${v}`, charge: (v) => `adianta o especial em ${v}`, mark: (v) => `o inimigo passa a levar ${v} mais dano`, souls: (v) => `acha almas a mais, perto de ${v} no total` },
    markAll: (v) => `os inimigos passam a levar ${v} mais dano`, and: " e ", every: (s) => `Descansa ${s} entre uma vez e outra.`, seconds: (s) => `${s} s`,
    jewel: { title: "Joias", count: (n, of) => `Coleção ${n}/${of}`, hint: "Colares e anéis só existem na loja. Cada um tem uma habilidade própria, e só um herói usa cada peça.", missing: "Ainda não apareceu para você na loja", wear: "Usar" },
    shop: {
      tab: "Loja", title: "Loja de Curiosidades", sign: ["Loja de", "Curiosidades"], board: "Novos itens em", resets: (l) => `Novos itens em ${l}`, fresh: "O balcão virou: chegaram itens novos.", buy: "Comprar", short: (s) => `Faltam ${s}`, bought: "Comprado", owned: "Já é seu", full: "Inventário cheio", stock: "No balcão hoje", souls: "Suas almas",
      kinds: { jewel: { neck: "Colar", ring: "Anel" }, look: "Cosmético", gear: "Equipamento", flair: { bg: "Fundo do perfil", fx: "Efeito da carta no perfil", frame: "Moldura da foto no perfil" } }, wearLater: "Guardado. Dá para usar quando o time voltar ao Esconderijo.", odds: "O balcão troca todo dia à meia-noite de Brasília, igual para todo mundo. Quanto mais rara a peça, menos ela aparece.",
      lines: {
        hello: ["Chegue mais! Tudo aqui tem história. Algumas são até verdade.", "Não sei o que metade disto faz. A outra metade morde.", "Meu irmão diz que eu vendo barato demais. Meu irmão não vende nada.", "Aceito almas. Só almas. Nada de fiado, ordens da patroa.", "Este balcão já saiu do trilho duas vezes. A mercadoria só melhorou."],
        buy: ["Ótimo gosto! E sem devolução, claro.", "Vendido! Minha filha vai fazer a faculdade de artes.", "Leve antes que eu descubra o que isso faz."],
        poor: ["Olhar é de graça. Levar, nem tanto.", "Volte com mais almas. Eu espero, não tenho para onde ir.", "Quase! Mais umas ondas e a gente conversa."],
        rare: ["Fale baixo. Essa peça não devia estar aqui.", "Essa aí só vi uma vez na vida. Foi hoje de manhã."],
        gone: ["Já saiu. Amanhã tem coisa nova.", "Essa você já tem, e eu não faço par."],
      },
    },
    home: { title: "Esconderijo", start: "Começar a run", record: (at) => `Recorde: ${at}`, noRecord: "Primeira run", team: "Time e mochila", go: "Ir para o Esconderijo", again: "Lutar de novo" },
    dev: { title: "Teste da loja", restock: "Trocar os itens", souls: "+1M almas", unlock: "Liberar todos os itens", note: "Só aparece no servidor local." },
  },
  en: {
    jewelSlots: { neck: "Necklace", ring: "Ring" },
    jewels: { twine: "Twine Cord", whistle: "Beat Cop's Whistle", button: "Lost Buttons", dogtag: "Dog Tags", key: "Key to Nowhere", cork: "Lucky Cork", shell: "Dockside Shell", beetle: "Green Scarab", bell: "Cat Bell", tooth: "Rat Tooth", locket: "Photo Locket", compass: "Stubborn Compass", candle: "Candle Stub", eye: "Glass Eye", feather: "Night Plume", claw: "Gargoyle Claw", rosary: "Silver Rosary", clover: "Four-Leaf Clover", hourglass: "Cracked Hourglass", horn: "Hunting Horn", ember: "Living Ember", tear: "Frozen Tear", ruby: "Ruby Heart", moon: "Pocket Moon", storm: "Bottled Thunder", urn: "Miniature Urn", patron: "Patron's Eye", seed: "Seed of the Apple", copper: "Copper Band", washer: "Trolley Washer", bone: "Bone Ring", rubber: "Bankroll Rubber Band", cigar: "Cigar Band", nut: "Hex Nut", signet: "Family Signet", rope: "Rope Ring", dice: "Loaded Die", thimble: "Sewing Thimble", ticket: "Winning Ticket", wire: "Wire Band", mood: "Mood Ring", gear: "Loose Cog", snake: "Coiled Snake", ash: "Ring of Ashes", knuckle: "Brass Knuckles", mirror: "Broken Mirror", wedding: "Swapped Vows", comet: "Comet Ring", thirst: "Thirsty Ruby", hand: "Stopped Clock Hand", skull: "Skull Ring", crow: "Crow's Eye", twins: "Twin Stones", fang: "Werewolf Fang", eclipse: "Eclipse", serpent: "Endless Serpent" },
    whens: { start: "At the start of each wave", crit: "On a critical hit", kill: "On each kill", hurt: "When hit", dodge: "On a dodge", special: "When the special fires", low: "On low health, once per wave", clock: "Every 8 seconds", combo: "Every 5 attacks" },
    whats: { heal: (v) => `recovers ${v} of health`, healAll: (v) => `heals the team for ${v} of health`, shield: (v) => `gains a shield worth ${v} of health`, shieldAll: (v) => `gives the team a shield worth ${v} of health`, bolt: (v) => `fires a bolt for ${v} of own damage`, nova: (v) => `hits every enemy for ${v} of own damage`, burn: (v) => `burns the enemy for ${v} of own damage`, stun: (v) => `stuns the enemy for ${v}`, weak: (v) => `weakens the enemy for ${v}`, rush: (v) => `attacks 40% faster for ${v}`, rushAll: (v) => `the team attacks 40% faster for ${v}`, charge: (v) => `brings the special ${v} closer`, mark: (v) => `the enemy takes ${v} more damage from then on`, souls: (v) => `finds extra souls, about ${v} overall` },
    markAll: (v) => `enemies take ${v} more damage from then on`, and: " and ", every: (s) => `Rests ${s} between uses.`, seconds: (s) => `${s} s`,
    jewel: { title: "Jewelry", count: (n, of) => `Collection ${n}/${of}`, hint: "Necklaces and rings only exist in the shop. Each has its own ability, and only one hero can use each piece.", missing: "Hasn't shown up in the shop for you yet", wear: "Use" },
    shop: {
      tab: "Shop", title: "Curiosity Shop", sign: ["The Curiosity", "Shop"], board: "New items in", resets: (l) => `New items in ${l}`, fresh: "The counter changed: new items are in.", buy: "Buy", short: (s) => `${s} short`, bought: "Bought", owned: "Already yours", full: "Inventory full", stock: "On the counter today", souls: "Your souls",
      kinds: { jewel: { neck: "Necklace", ring: "Ring" }, look: "Cosmetic", gear: "Gear", flair: { bg: "Profile background", fx: "Profile card effect", frame: "Profile photo frame" } }, wearLater: "Stored. You can use it when the team is back at the Hideout.", odds: "The counter changes every day at midnight, Brasília time, the same for everyone. The rarer the piece, the less it shows up.",
      lines: {
        hello: ["Step right up! Everything here has a story. Some are even true.", "I don't know what half of this does. The other half bites.", "My brother says I sell too cheap. My brother sells nothing.", "I take souls. Only souls. No credit, wife's orders.", "This cart has jumped the rails twice. The stock only got better."],
        buy: ["Excellent taste! No refunds, naturally.", "Sold! My kid is going to art school.", "Take it before I find out what it does."],
        poor: ["Looking is free. Taking, not so much.", "Come back with more souls. I'll wait, I've nowhere to be.", "Close! A few more waves and we'll talk."],
        rare: ["Keep it down. That piece shouldn't be here.", "I've seen one of those once in my life. It was this morning."],
        gone: ["That one's gone. New things tomorrow.", "You already own that, and I don't do pairs."],
      },
    },
    home: { title: "Hideout", start: "Start the run", record: (at) => `Best: ${at}`, noRecord: "First run", team: "Team and backpack", go: "Go to the Hideout", again: "Fight again" },
    dev: { title: "Shop testing", restock: "Swap the items", souls: "+1M souls", unlock: "Unlock every item", note: "Only shows on the local server." },
  },
  es: {
    jewelSlots: { neck: "Collar", ring: "Anillo" },
    jewels: { twine: "Cordón de Hilo", whistle: "Silbato de Guardia", button: "Botones Perdidos", dogtag: "Placa de Soldado", key: "Llave sin Puerta", cork: "Corcho de la Suerte", shell: "Concha del Muelle", beetle: "Escarabajo Verde", bell: "Cascabel de Gato", tooth: "Diente de Rata", locket: "Relicario con Foto", compass: "Brújula Terca", candle: "Cabo de Vela", eye: "Ojo de Vidrio", feather: "Pluma Nocturna", claw: "Garra de Gárgola", rosary: "Rosario de Plata", clover: "Trébol de Cuatro Hojas", hourglass: "Reloj de Arena Roto", horn: "Cuerno de Caza", ember: "Brasa Viva", tear: "Lágrima de Hielo", ruby: "Corazón de Rubí", moon: "Luna de Bolsillo", storm: "Trueno Embotellado", urn: "Urna en Miniatura", patron: "Ojo del Patrón", seed: "Semilla de la Manzana", copper: "Anillo de Cobre", washer: "Arandela de Tranvía", bone: "Anillo de Hueso", rubber: "Goma de Billetes", cigar: "Anilla de Puro", nut: "Tuerca Hexagonal", signet: "Sello de Familia", rope: "Anillo de Cuerda", dice: "Dado Cargado", thimble: "Dedal de Costura", ticket: "Boleto Premiado", wire: "Alianza de Alambre", mood: "Anillo del Humor", gear: "Engranaje Suelto", snake: "Serpiente Enroscada", ash: "Anillo de Cenizas", knuckle: "Puño Americano", mirror: "Espejo Roto", wedding: "Alianzas Cambiadas", comet: "Anillo Cometa", thirst: "Rubí Sediento", hand: "Aguja Detenida", skull: "Anillo de Calavera", crow: "Ojo de Cuervo", twins: "Piedras Gemelas", fang: "Colmillo de Hombre Lobo", eclipse: "Eclipse", serpent: "Serpiente sin Fin" },
    whens: { start: "Al empezar cada oleada", crit: "Al acertar un crítico", kill: "Con cada baja", hurt: "Al recibir un golpe", dodge: "Al esquivar", special: "Al lanzar el especial", low: "Con poca vida, una vez por oleada", clock: "Cada 8 segundos", combo: "Cada 5 ataques" },
    whats: { heal: (v) => `recupera ${v} de la vida`, healAll: (v) => `cura al equipo ${v} de la vida`, shield: (v) => `gana un escudo de ${v} de la vida`, shieldAll: (v) => `da al equipo un escudo de ${v} de la vida`, bolt: (v) => `dispara un rayo de ${v} del propio daño`, nova: (v) => `hiere a todos los enemigos con ${v} del propio daño`, burn: (v) => `quema al enemigo con ${v} del propio daño`, stun: (v) => `aturde al enemigo ${v}`, weak: (v) => `debilita al enemigo ${v}`, rush: (v) => `ataca un 40% más rápido durante ${v}`, rushAll: (v) => `el equipo ataca un 40% más rápido durante ${v}`, charge: (v) => `adelanta el especial ${v}`, mark: (v) => `el enemigo pasa a recibir ${v} más de daño`, souls: (v) => `encuentra almas extra, cerca de ${v} en total` },
    markAll: (v) => `los enemigos pasan a recibir ${v} más de daño`, and: " y ", every: (s) => `Descansa ${s} entre un uso y otro.`, seconds: (s) => `${s} s`,
    jewel: { title: "Joyas", count: (n, of) => `Colección ${n}/${of}`, hint: "Los collares y anillos solo existen en la tienda. Cada uno tiene su habilidad, y solo un héroe usa cada pieza.", missing: "Todavía no te apareció en la tienda", wear: "Usar" },
    shop: {
      tab: "Tienda", title: "Tienda de Curiosidades", sign: ["Tienda de", "Curiosidades"], board: "Novedades en", resets: (l) => `Nuevos objetos en ${l}`, fresh: "El mostrador cambió: llegaron objetos nuevos.", buy: "Comprar", short: (s) => `Faltan ${s}`, bought: "Comprado", owned: "Ya es tuyo", full: "Inventario lleno", stock: "Hoy en el mostrador", souls: "Tus almas",
      kinds: { jewel: { neck: "Collar", ring: "Anillo" }, look: "Cosmético", gear: "Equipo", flair: { bg: "Fondo del perfil", fx: "Efecto de la carta en el perfil", frame: "Marco de la foto en el perfil" } }, wearLater: "Guardado. Podrás usarlo cuando el equipo vuelva al Escondite.", odds: "El mostrador cambia cada día a medianoche de Brasilia, igual para todos. Cuanto más rara la pieza, menos aparece.",
      lines: {
        hello: ["¡Acérquese! Todo aquí tiene historia. Algunas hasta son ciertas.", "No sé qué hace la mitad de esto. La otra mitad muerde.", "Mi hermano dice que vendo muy barato. Mi hermano no vende nada.", "Acepto almas. Solo almas. No fío, órdenes de mi mujer.", "Este carro se salió de la vía dos veces. La mercancía solo mejoró."],
        buy: ["¡Excelente gusto! Sin devoluciones, claro.", "¡Vendido! Mi hija irá a la escuela de arte.", "Lléveselo antes de que descubra qué hace."],
        poor: ["Mirar es gratis. Llevar, no tanto.", "Vuelva con más almas. Yo espero, no tengo adónde ir.", "¡Casi! Unas oleadas más y hablamos."],
        rare: ["Baje la voz. Esa pieza no debería estar aquí.", "De esas vi una sola en mi vida. Fue esta mañana."],
        gone: ["Esa ya salió. Mañana hay cosas nuevas.", "Esa ya la tiene, y yo no hago pares."],
      },
    },
    home: { title: "Escondite", start: "Empezar la run", record: (at) => `Récord: ${at}`, noRecord: "Primera run", team: "Equipo y mochila", go: "Ir al Escondite", again: "Luchar otra vez" },
    dev: { title: "Prueba de la tienda", restock: "Cambiar los objetos", souls: "+1M almas", unlock: "Desbloquear todo", note: "Solo aparece en el servidor local." },
  },
};

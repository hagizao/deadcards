import { strings } from "../i18n";
import { COSMETIC_TEXT, type CosmeticText } from "./cosmeticText";
import { FLAIR_TEXT, type FlairText } from "./flairText";
import { GOAL_TEXT, type GoalText } from "./goalText";
import { GROWTH_TEXT, type GrowthText } from "./treeText";
import { JOURNEY_TEXT, type JourneyText } from "./journeyText";
import { FORGE_TEXT, type ForgeText } from "./forgeText";
import { PACK_TEXT, type PackText } from "./packText";
import { SHEET_TEXT, type SheetText } from "./sheetText";
import { SHOP_TEXT, type ShopText } from "./shopText";
import type { FormationKey, SceneKey } from "./engine";
import { FINISHED, PLACES, SCENES, spotLabel, spotOf } from "./places";
import type { Stats } from "../types";
import { isBig, type FamilyKey, type FoeSkill, type RareKey } from "./foes";
import type { BossKey, RelicKey, SetKey, Slot } from "./items";
import type { Perk } from "./cosmetics";
import type { TreeNode } from "./tree";

type Settings = { title: string; played: string; visit: (time: string) => string; full: string; leaveFull: string; sound: string; volume: string; music: string; musicVolume: string; runMusic: string; runVolume: string; calm: string; calmHint: string; on: string; off: string; keys: string; keysHint: string };
type GiveUp = { button: string; title: string; text: (souls: string) => string; yes: string; no: string };
type Report = { title: string; souls: string; items: string; kills: string; time: string; hero: string; dealt: string; healed: string; taken: string; top: string; finds: string; noFinds: string; lost: (n: string) => string; /** Quem derrubou o time. */ by: (foe: string, blow?: string) => string; left: (percent: number) => string; rare: Record<RareKey, string>; points: (n: number) => string; gear: (n: number) => string };

/** Textos do jogo idle. As relíquias comuns ficam com o nome do Deadlock em inglês nas três línguas. */
type Text = CosmeticText & GoalText & GrowthText & ShopText & SheetText & PackText & ForgeText & JourneyText & FlairText & {
  title: string; intro: string; wave: (n: number) => string; best: string; souls: string; field: string; team: string;
  scenes: Record<SceneKey, string>; bosses: Record<BossKey, string>; omen: string; shield: string; skills: Record<FoeSkill, string>; exposed: string; cut: string; taunt: string; rebirth: string; rares: Record<RareKey, string>; traits: Record<keyof Stats, string>; cardStats: string;
  /** Onde a run parou, já escrito. */ fell: (at: string) => string; quit: (at: string) => string; settings: Settings; giveUp: GiveUp; menu: { fold: string; unfold: string }; bossDown: string; record: string; report: Report;
  slots: Record<Slot, string>; sets: Record<SetKey, string>; setBonus: Record<SetKey, string>; pieces: Record<SetKey, Record<Exclude<Slot, "relic">, string>>;
  relics: Record<RelicKey, string>; relicText: Record<RelicKey, string>;
  power: string; swap: string; pickCard: (name: string) => string; close: string; special: string; fallen: string;
  bag: (n: number, max: number) => string; equipBest: string; scrapWeak: (n: number) => string; locked: string; equipped: string; empty: string; options: (slot: string) => string; none: string;
  equip: string; remove: string; upgrade: string; scrap: string; taken: string; foundAt: (n: number) => string; setCount: (n: number) => string; setOn: string;
  stats: { atk: string; hp: string; crit: string; haste: string; dodge: string };
  away: (min: number) => string; awayText: (items: number, souls: string, best: number) => string; reset: string; resetLabel: string; recruit: string;
  returned: string; returnsIn: (n: number) => string; formation: string; formationHint: string; formations: Record<FormationKey, string>; lines: (at: number, of: number) => string; seat: (name: string, line: string) => string;
  /** Rótulos curtos dos botões em pixel. */
  waves: (n: number) => string; /** Contagem curta. */ secs: (n: number) => string; showCards: string; hideCards: string; move: string; here: string; swapShort: string; wearing: (name: string, slot: string) => string;
};

const RELIC_NAMES = { cheatDeath: "Cheat Death", luckyShot: "Lucky Shot", echoShard: "Echo Shard", piano: "Mystical Piano", sacrifice: "Cultist Sacrifice", goose: "Golden Goose Egg", rejuvenator: "Rejuvenator" };

/** Exportado à parte porque o Editor, só em português, usa os mesmos nomes. */
export const LOOK_NAMES = COSMETIC_TEXT.pt.looks;

export const IDLE = strings<Text>({
  pt: {
    ...COSMETIC_TEXT.pt, ...GROWTH_TEXT.pt, ...SHOP_TEXT.pt, ...SHEET_TEXT.pt, ...PACK_TEXT.pt, ...JOURNEY_TEXT.pt, ...FORGE_TEXT.pt, ...GOAL_TEXT.pt, ...FLAIR_TEXT.pt,
    waves: (n) => `${n} ${n === 1 ? "onda" : "ondas"}`, secs: (n) => `${n} s`, showCards: "Mudar o time", hideCards: "Fechar", move: "Mover", here: "Aqui", swapShort: "Trocar", wearing: (n, s) => `${n} usa: ${s}`,
    returned: "Voltou!", returnsIn: (n) => `Caiu. Volta em ${n} s`, formation: "Formação", formationHint: "Quase todo inimigo bate na linha da frente; com dois nela, eles dividem os golpes. Os de barra laranja caçam quem está atrás, a não ser que alguém os provoque, e os de barra verde curam o bando. Clique numa carta para ver de perto.",
    formations: { "1-1-1": "Em fila", "2-1": "Dois na frente", "1-2": "Dois atrás" }, lines: (i, of) => (i === 0 ? "Frente" : i === of - 1 ? "Trás" : "Meio"), seat: (n, l) => `${n}, ${l}. Trocar de lugar`,
    title: "Maçã Amaldiçoada", intro: "Seu time luta sozinho, onda atrás de onda. Quando ele cair, arrume o equipamento e mande de volta.",
    wave: (n) => `Onda ${n}`, best: "Recorde", souls: "Almas", field: "Campo de batalha", team: "Time",
    scenes: { ...JOURNEY_TEXT.pt.places, sewer: "Esgoto da Broadway", theater: "Teatro", lot: "Haunted Lot", station: "Estação de trem", chinatown: "Chinatown", avenue: "Avenida do Oracle", cemetery: "Cemitério", docks: "Docas" }, bosses: { ...JOURNEY_TEXT.pt.chiefs, midboss: "Midboss", troubadour: "O Troubadour" }, omen: "Algo grande se aproxima", shield: "Escudo",
    skills: { ...JOURNEY_TEXT.pt.blows, sludge: "Lixo tóxico", laser: "Raio", boom: "Explosão", books: "Chuva de livros", rockets: "Fogos", mines: "Minas de esporos", thorns: "Espinhos", beam: "Raio do olho", slam: "Raízes", serenade: "Última canção", crows: "Bando de corvos" },
    exposed: "Exposto!", cut: "Cortou!", taunt: "Provocou!", rebirth: "Segunda vida!", rares: { zombie: "Um zumbi entrou na luta", werewolf: "Um lobisomem está caçando" },
    traits: { MIR: "Dano e crítico do ataque comum", MAC: "O especial volta antes e rende mais almas", SUP: "Cura e escudo", MOV: "Ritmo dos ataques e esquiva", POL: "Força do especial", CON: "Vida" }, cardStats: "Atributos da carta. O que a vaga mais cobra está em destaque.",
    quit: (at) => `Você desistiu: ${at}`, settings: { title: "Ajustes", played: "Tempo de jogo", visit: (x) => `Nesta visita: ${x}`, keys: "Atalhos do teclado", keysHint: "De 1 a 5 abrem as placas da direita, de cima para baixo. No Esconderijo, Espaço começa a run.", full: "Colocar em tela cheia", leaveFull: "Sair da tela cheia", sound: "Sons", volume: "Volume dos sons", music: "Música do menu", musicVolume: "Volume do menu", runMusic: "Música da run", runVolume: "Volume da run", calm: "Menos efeitos", calmHint: "Tira o tremor da tela e as partículas.", on: "Ligado", off: "Desligado" }, giveUp: { button: "Desistir da run", title: "Desistir da run?", text: (n) => `A luta acaba agora e metade das almas desta run fica para trás: você perde ${n}. Os itens ficam com você, e a próxima run começa na onda 1.`, yes: "Desistir", no: "Continuar lutando" }, menu: { fold: "Recolher menu", unfold: "Abrir menu" },
    fell: (at) => `O time caiu: ${at}`, bossDown: "Chefão derrotado", record: "Novo recorde", report: { title: "Resumo da luta", souls: "Almas ganhas", items: "Itens", kills: "Abates", time: "Tempo de luta", hero: "Herói", dealt: "Dano", healed: "Cura e escudo", taken: "Dano recebido", top: "o maior do time", finds: "Melhores itens encontrados", noFinds: "Nenhum item caiu desta vez.", by: (f, b) => (b ? `Quem derrubou: ${f}. Último golpe: ${b}` : `Quem derrubou: ${f}`), left: (p) => `Restava ${p}% da vida`, rare: { zombie: "Zumbi", werewolf: "Lobisomem" }, points: (n) => `Gastar ${n} ${n === 1 ? "ponto" : "pontos"}`, gear: (n) => `Equipar ${n} ${n === 1 ? "item melhor" : "itens melhores"}`, lost: (n) => `${n} perdidas ao desistir` },
    slots: { weapon: "Costas", head: "Cabeça", chest: "Peito", boots: "Botas", relic: "Relíquia" },
    sets: { baxter: "Sociedade Baxter", rats: "Ratos de Túnel", coven: "Coven Municipal" },
    setBonus: { baxter: "Todo 6º ataque acerta o olho: crítico garantido.", rats: "Segura 25% do dano que os outros heróis levam.", coven: "Abates enchem uma urna; cheia, ela cura o time." },
    pieces: { baxter: { weapon: "Arco de Caça", head: "Chapéu de Caçador", chest: "Casaco da Ordem", boots: "Botas de Trilha" }, rats: { weapon: "Picareta", head: "Capacete com Lanterna", chest: "Casaco de Contrabando", boots: "Botas de Esgoto" }, coven: { weapon: "Vassoura Encantada", head: "Chapéu do Coven", chest: "Uniforme Municipal", boots: "Galochas" } },
    relics: { ...RELIC_NAMES, crowFeather: "Pena de Corvo" },
    relicText: { cheatDeath: "Segura o golpe fatal e fica imortal por alguns segundos, uma vez por luta.", luckyShot: "Chance de causar o dobro do dano.", echoShard: "A cada duas habilidades, repete a segunda.", piano: "De tempos em tempos, um piano cai e atordoa os inimigos.", sacrifice: "Devora o inimigo mais fraco da onda e ganha dano.", goose: "O ovo dá mais dano a cada onda que o herói sobrevive.", rejuvenator: "Revive o primeiro herói que cair, uma vez por luta.", crowFeather: "Esquiva mais, e cada esquiva solta corvos nos inimigos." },
    power: "Poder", swap: "Trocar carta", pickCard: (n) => `Quem entra no lugar de ${n}`, close: "Pronto", special: "Carta especial", fallen: "Caiu",
    bag: (n, m) => `Mochila ${n}/${m}`, equipBest: "Equipar os melhores", scrapWeak: (n) => `Desmanchar ${n} mais fracos`, locked: "O time está lutando. Dá para trocar quando ele cair ou você desistir da run.", equipped: "Equipado", empty: "Vazio", options: (s) => `Na mochila: ${s}`, none: "Nada para este espaço ainda. Os itens caem no fim das ondas.",
    equip: "Equipar", remove: "Tirar", upgrade: "Melhorar", scrap: "Desmanchar", taken: "Outro herói já usa esta relíquia", foundAt: (n) => `Força ${n}`, setCount: (n) => `${n}/3 peças`, setOn: "Conjunto ativo",
    stats: { atk: "dano", hp: "vida", crit: "crítico", haste: "velocidade", dodge: "esquiva" },
    away: (m) => `Você ficou ${m} min em outra aba`, awayText: (i, s, b) => `${i} ${i === 1 ? "item" : "itens"} e ${s} almas${b ? `. Recorde: +${b} ${b === 1 ? "onda" : "ondas"}` : ""}.`,
    reset: "Recomeçar do zero", resetLabel: "Apagar o progresso do jogo e recomeçar do zero", recruit: "Recruta",
  },
  en: {
    ...COSMETIC_TEXT.en, ...GROWTH_TEXT.en, ...SHOP_TEXT.en, ...SHEET_TEXT.en, ...PACK_TEXT.en, ...JOURNEY_TEXT.en, ...FORGE_TEXT.en, ...GOAL_TEXT.en, ...FLAIR_TEXT.en,
    waves: (n) => `${n} ${n === 1 ? "wave" : "waves"}`, secs: (n) => `${n} s`, showCards: "Edit team", hideCards: "Close", move: "Move", here: "Here", swapShort: "Change", wearing: (n, s) => `${n} is wearing: ${s}`,
    returned: "Back!", returnsIn: (n) => `Down. Back in ${n} s`, formation: "Formation", formationHint: "Most enemies hit the front line; with two on it, they split the blows. The ones with an orange bar hunt whoever is behind, unless someone taunts them, and the ones with a green bar heal their pack. Click a card to see it up close.",
    formations: { "1-1-1": "Single file", "2-1": "Two in front", "1-2": "Two behind" }, lines: (i, of) => (i === 0 ? "Front" : i === of - 1 ? "Back" : "Middle"), seat: (n, l) => `${n}, ${l}. Swap places`,
    title: "The Cursed Apple", intro: "Your team fights on its own, wave after wave. When it falls, sort out the gear and send it back in.",
    wave: (n) => `Wave ${n}`, best: "Best", souls: "Souls", field: "Battlefield", team: "Team",
    scenes: { ...JOURNEY_TEXT.en.places, sewer: "Broadway Sewer", theater: "Theater", lot: "Haunted Lot", station: "Train Station", chinatown: "Chinatown", avenue: "Oracle Avenue", cemetery: "Cemetery", docks: "Docks" }, bosses: { ...JOURNEY_TEXT.en.chiefs, midboss: "Midboss", troubadour: "The Troubadour" }, omen: "Something big is coming", shield: "Shield",
    skills: { ...JOURNEY_TEXT.en.blows, sludge: "Toxic waste", laser: "Laser", boom: "Explosion", books: "Book barrage", rockets: "Fireworks", mines: "Spore mines", thorns: "Thorns", beam: "Eye beam", slam: "Roots", serenade: "Last song", crows: "Murder of crows" },
    exposed: "Exposed!", cut: "Interrupted!", taunt: "Taunt!", rebirth: "Second life!", rares: { zombie: "A zombie joined the fight", werewolf: "A werewolf is hunting" },
    traits: { MIR: "Basic attack damage and crit", MAC: "Special returns sooner and more souls", SUP: "Healing and shields", MOV: "Attack speed and dodge", POL: "Special power", CON: "Health" }, cardStats: "Card stats. The one this slot needs most is highlighted.",
    quit: (at) => `You gave up: ${at}`, settings: { title: "Settings", played: "Play time", visit: (x) => `This visit: ${x}`, keys: "Keyboard shortcuts", keysHint: "1 to 5 open the signs on the right, top to bottom. In the Hideout, Space starts the run.", full: "Go full screen", leaveFull: "Leave full screen", sound: "Sounds", volume: "Sound volume", music: "Menu music", musicVolume: "Menu volume", runMusic: "Run music", runVolume: "Run volume", calm: "Fewer effects", calmHint: "Turns off screen shake and particles.", on: "On", off: "Off" }, giveUp: { button: "Give up the run", title: "Give up the run?", text: (n) => `The fight ends now and half of this run's souls are left behind: you lose ${n}. You keep the items, and the next run starts on wave 1.`, yes: "Give up", no: "Keep fighting" }, menu: { fold: "Hide menu", unfold: "Show menu" },
    fell: (at) => `The team fell: ${at}`, bossDown: "Boss defeated", record: "New best", report: { title: "Fight summary", souls: "Souls earned", items: "Items", kills: "Kills", time: "Time fighting", hero: "Hero", dealt: "Damage", healed: "Healing and shields", taken: "Damage taken", top: "highest on the team", finds: "Best items found", noFinds: "No items dropped this time.", by: (f, b) => (b ? `Taken down by: ${f}. Last blow: ${b}` : `Taken down by: ${f}`), left: (p) => `It had ${p}% health left`, rare: { zombie: "Zombie", werewolf: "Werewolf" }, points: (n) => `Spend ${n} ${n === 1 ? "point" : "points"}`, gear: (n) => `Equip ${n} better ${n === 1 ? "item" : "items"}`, lost: (n) => `${n} lost by giving up` },
    slots: { weapon: "Back", head: "Head", chest: "Chest", boots: "Boots", relic: "Relic" },
    sets: { baxter: "Baxter Society", rats: "Tunnel Rats", coven: "Municipal Coven" },
    setBonus: { baxter: "Every 6th attack hits the eye: guaranteed crit.", rats: "Takes 25% of the damage dealt to the other heroes.", coven: "Kills fill an urn; once full, it heals the team." },
    pieces: { baxter: { weapon: "Hunting Bow", head: "Hunter's Hat", chest: "Order Coat", boots: "Trail Boots" }, rats: { weapon: "Pickaxe", head: "Lamp Helmet", chest: "Smuggler's Coat", boots: "Sewer Boots" }, coven: { weapon: "Enchanted Broom", head: "Coven Hat", chest: "City Uniform", boots: "Galoshes" } },
    relics: { ...RELIC_NAMES, crowFeather: "Crow Feather" },
    relicText: { cheatDeath: "Stops a lethal blow and makes the hero immortal for a few seconds, once per fight.", luckyShot: "Chance to deal double damage.", echoShard: "Every second ability is cast twice.", piano: "Every so often a piano drops and stuns the enemies.", sacrifice: "Devours the weakest enemy of the wave and gains damage.", goose: "The egg gives more damage for every wave survived.", rejuvenator: "Revives the first hero to fall, once per fight.", crowFeather: "Dodges more, and each dodge sends crows at the enemies." },
    power: "Power", swap: "Change card", pickCard: (n) => `Who replaces ${n}`, close: "Done", special: "Special card", fallen: "Down",
    bag: (n, m) => `Backpack ${n}/${m}`, equipBest: "Equip best", scrapWeak: (n) => `Scrap ${n} weakest`, locked: "The team is fighting. You can change gear when it falls or you give up the run.", equipped: "Equipped", empty: "Empty", options: (s) => `In the backpack: ${s}`, none: "Nothing for this slot yet. Items drop at the end of waves.",
    equip: "Equip", remove: "Remove", upgrade: "Upgrade", scrap: "Scrap", taken: "Another hero already has this relic", foundAt: (n) => `Strength ${n}`, setCount: (n) => `${n}/3 pieces`, setOn: "Set active",
    stats: { atk: "damage", hp: "health", crit: "crit", haste: "speed", dodge: "dodge" },
    away: (m) => `You spent ${m} min in another tab`, awayText: (i, s, b) => `${i} ${i === 1 ? "item" : "items"} and ${s} souls${b ? `. Best: +${b} ${b === 1 ? "wave" : "waves"}` : ""}.`,
    reset: "Start over", resetLabel: "Erase the game progress and start over", recruit: "Recruit",
  },
  es: {
    ...COSMETIC_TEXT.es, ...GROWTH_TEXT.es, ...SHOP_TEXT.es, ...SHEET_TEXT.es, ...PACK_TEXT.es, ...JOURNEY_TEXT.es, ...FORGE_TEXT.es, ...GOAL_TEXT.es, ...FLAIR_TEXT.es,
    waves: (n) => `${n} ${n === 1 ? "oleada" : "oleadas"}`, secs: (n) => `${n} s`, showCards: "Cambiar el equipo", hideCards: "Cerrar", move: "Mover", here: "Aquí", swapShort: "Cambiar", wearing: (n, s) => `${n} usa: ${s}`,
    returned: "¡Volvió!", returnsIn: (n) => `Cayó. Vuelve en ${n} s`, formation: "Formación", formationHint: "Casi todos los enemigos golpean la línea de adelante; con dos en ella, se reparten los golpes. Los de barra naranja cazan a quien está atrás, salvo que alguien los provoque, y los de barra verde curan al grupo. Haz clic en una carta para verla de cerca.",
    formations: { "1-1-1": "En fila", "2-1": "Dos adelante", "1-2": "Dos atrás" }, lines: (i, of) => (i === 0 ? "Frente" : i === of - 1 ? "Atrás" : "Medio"), seat: (n, l) => `${n}, ${l}. Cambiar de lugar`,
    title: "La Manzana Maldita", intro: "Tu equipo pelea solo, oleada tras oleada. Cuando caiga, arregla el equipamiento y mándalo de vuelta.",
    wave: (n) => `Oleada ${n}`, best: "Récord", souls: "Almas", field: "Campo de batalla", team: "Equipo",
    scenes: { ...JOURNEY_TEXT.es.places, sewer: "Alcantarilla de Broadway", theater: "Teatro", lot: "Haunted Lot", station: "Estación de tren", chinatown: "Chinatown", avenue: "Avenida del Oracle", cemetery: "Cementerio", docks: "Muelles" }, bosses: { ...JOURNEY_TEXT.es.chiefs, midboss: "Midboss", troubadour: "El Troubadour" }, omen: "Algo grande se acerca", shield: "Escudo",
    skills: { ...JOURNEY_TEXT.es.blows, sludge: "Basura tóxica", laser: "Rayo", boom: "Explosión", books: "Lluvia de libros", rockets: "Fuegos", mines: "Minas de esporas", thorns: "Espinas", beam: "Rayo del ojo", slam: "Raíces", serenade: "Última canción", crows: "Bandada de cuervos" },
    exposed: "¡Expuesto!", cut: "¡Cortado!", taunt: "¡Provocó!", rebirth: "¡Segunda vida!", rares: { zombie: "Un zombi entró en la pelea", werewolf: "Un hombre lobo está cazando" },
    traits: { MIR: "Daño y crítico del ataque común", MAC: "El especial vuelve antes y da más almas", SUP: "Curación y escudo", MOV: "Ritmo de ataque y esquiva", POL: "Fuerza del especial", CON: "Vida" }, cardStats: "Atributos de la carta. El que más pide el puesto está destacado.",
    quit: (at) => `Te rendiste: ${at}`, settings: { title: "Ajustes", played: "Tiempo de juego", visit: (x) => `En esta visita: ${x}`, keys: "Atajos del teclado", keysHint: "Del 1 al 5 abren los carteles de la derecha, de arriba abajo. En el Escondite, Espacio empieza la run.", full: "Pantalla completa", leaveFull: "Salir de pantalla completa", sound: "Sonidos", volume: "Volumen de los sonidos", music: "Música del menú", musicVolume: "Volumen del menú", runMusic: "Música de la run", runVolume: "Volumen de la run", calm: "Menos efectos", calmHint: "Quita el temblor de la pantalla y las partículas.", on: "Activado", off: "Desactivado" }, giveUp: { button: "Abandonar la run", title: "¿Abandonar la run?", text: (n) => `La pelea termina ahora y la mitad de las almas de esta run se queda atrás: pierdes ${n}. Te quedas con los objetos, y la próxima run empieza en la oleada 1.`, yes: "Abandonar", no: "Seguir peleando" }, menu: { fold: "Ocultar menú", unfold: "Mostrar menú" },
    fell: (at) => `El equipo cayó: ${at}`, bossDown: "Jefe derrotado", record: "Nuevo récord", report: { title: "Resumen de la pelea", souls: "Almas ganadas", items: "Objetos", kills: "Bajas", time: "Tiempo de pelea", hero: "Héroe", dealt: "Daño", healed: "Curación y escudo", taken: "Daño recibido", top: "el mayor del equipo", finds: "Mejores objetos encontrados", noFinds: "Esta vez no cayó ningún objeto.", by: (f, b) => (b ? `Los derribó: ${f}. Último golpe: ${b}` : `Los derribó: ${f}`), left: (p) => `Le quedaba el ${p}% de la vida`, rare: { zombie: "Zombi", werewolf: "Hombre lobo" }, points: (n) => `Gastar ${n} ${n === 1 ? "punto" : "puntos"}`, gear: (n) => `Equipar ${n} ${n === 1 ? "objeto mejor" : "objetos mejores"}`, lost: (n) => `${n} perdidas al abandonar` },
    slots: { weapon: "Espalda", head: "Cabeza", chest: "Pecho", boots: "Botas", relic: "Reliquia" },
    sets: { baxter: "Sociedad Baxter", rats: "Ratas de Túnel", coven: "Coven Municipal" },
    setBonus: { baxter: "Cada 6.º ataque da en el ojo: crítico garantizado.", rats: "Aguanta el 25% del daño que reciben los otros héroes.", coven: "Las bajas llenan una urna; al llenarse, cura al equipo." },
    pieces: { baxter: { weapon: "Arco de Caza", head: "Sombrero de Cazador", chest: "Abrigo de la Orden", boots: "Botas de Sendero" }, rats: { weapon: "Pico", head: "Casco con Linterna", chest: "Abrigo de Contrabando", boots: "Botas de Alcantarilla" }, coven: { weapon: "Escoba Encantada", head: "Sombrero del Coven", chest: "Uniforme Municipal", boots: "Chanclos" } },
    relics: { ...RELIC_NAMES, crowFeather: "Pluma de Cuervo" },
    relicText: { cheatDeath: "Detiene el golpe mortal y vuelve inmortal al héroe unos segundos, una vez por pelea.", luckyShot: "Probabilidad de hacer el doble de daño.", echoShard: "Cada segunda habilidad se repite.", piano: "Cada cierto tiempo cae un piano y aturde a los enemigos.", sacrifice: "Devora al enemigo más débil de la oleada y gana daño.", goose: "El huevo da más daño por cada oleada sobrevivida.", rejuvenator: "Revive al primer héroe que caiga, una vez por pelea.", crowFeather: "Esquiva más, y cada esquiva lanza cuervos a los enemigos." },
    power: "Poder", swap: "Cambiar carta", pickCard: (n) => `Quién entra en lugar de ${n}`, close: "Listo", special: "Carta especial", fallen: "Cayó",
    bag: (n, m) => `Mochila ${n}/${m}`, equipBest: "Equipar lo mejor", scrapWeak: (n) => `Desarmar ${n} más débiles`, locked: "El equipo está peleando. Puedes cambiar cuando caiga o abandones la run.", equipped: "Equipado", empty: "Vacío", options: (s) => `En la mochila: ${s}`, none: "Nada para este espacio todavía. Los objetos caen al final de las oleadas.",
    equip: "Equipar", remove: "Quitar", upgrade: "Mejorar", scrap: "Desarmar", taken: "Otro héroe ya usa esta reliquia", foundAt: (n) => `Fuerza ${n}`, setCount: (n) => `${n}/3 piezas`, setOn: "Conjunto activo",
    stats: { atk: "daño", hp: "vida", crit: "crítico", haste: "velocidad", dodge: "esquiva" },
    away: (m) => `Estuviste ${m} min en otra pestaña`, awayText: (i, s, b) => `${i} ${i === 1 ? "objeto" : "objetos"} y ${s} almas${b ? `. Récord: +${b} ${b === 1 ? "oleada" : "oleadas"}` : ""}.`,
    reset: "Empezar de cero", resetLabel: "Borrar el progreso del juego y empezar de cero", recruit: "Recluta",
  },
});
/** Nome de quem está na barra de chefão: os chefões têm o deles; o capitão usa o da família. */
export const bossName = (t: Text, kind: string) => (isBig(kind) ? t.bosses[kind] : t.captain(t.families[kind as FamilyKey]));
/** Nome de uma habilidade da árvore: o próprio ou, nas pequenas, o do que ela soma. */
export const nodeName = (t: Text, n: TreeNode) => (n.talent ? t.talents[n.talent][0] : n.name ? t.named[n.name] : t.small[Object.keys(n.perks)[0] as Perk]);
/** Os locais com o número da jornada na frente. */
export const placeNames = (t: Text) => Object.fromEntries(SCENES.map((k, i) => [k, `${i + 1}. ${t.scenes[k]}`])) as Record<SceneKey, string>;
/** Um ponto do ranking: local e onda ou, passada a jornada, a onda do infinito. `brief` é para a linha estreita do placar. */
export const rankSpot = (t: Text, score: number, brief = false) => {
  if (score > FINISHED) return brief ? `Inf. ${score - FINISHED}` : `${t.endless.title}, ${t.wave(score - FINISHED).toLocaleLowerCase()}`;
  const { place, wave } = spotOf(score);
  return brief ? spotLabel(score) : t.spot(place + 1, wave);
};
/** Onde a run parou: local e onda ou, na caçada e no infinito, só a onda. */
export const runSpot = (t: Text, run: { place: number; to: number }) => (PLACES[run.place].hunt || PLACES[run.place].endless ? t.wave(run.to) : t.spot(run.place + 1, run.to));

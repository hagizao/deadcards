import type { FamilyKey, FoeSkill, OldSkill } from "./foes";
import type { BossKey } from "./items";
import type { Shelf } from "./view";

/** Textos da jornada pelos dez locais, do recomeço, do chefão da semana, dos filtros do inventário e dos botões de teste. Entram em `IDLE` por text.ts. */
export type JourneyText = {
  shelf: Record<Shelf, string> & { label: string };
  /** Chapéu ou peça das costas no lugar do equipamento. */
  asGear: { rule: string; swap: (name: string) => string };
  test: { title: string; level: string; places: string; skip: string; note: string };
  spot: (place: number, wave: number | string) => string; captain: (family: string) => string;
  places: { square: string; park: string };
  chiefs: Record<Exclude<BossKey, "midboss" | "troubadour">, string>; families: Record<FamilyKey, string>; blows: Record<Exclude<FoeSkill, OldSkill>, string>;
  map: { title: string; tab: string; intro: string; start: string; here: string; locked: string; waves: (n: number) => string; reached: (wave: number, of: number) => string; done: string; boss: string; blows: string; unseen: string; set: (name: string) => string; /** Parte dos itens de Oracle para cima. */ rare: (share: string) => string; stay: string; stayHint: string; opened: (name: string) => string; busy: string };
  outcome: { won: (place: string) => string; fresh: string; /** Venceu o último local pela primeira vez. */ finish: string; next: string; again: string; drops: string; go: string; soon: (s: number) => string; alone: string; missing: (waves: string, boss: string) => string; facing: string };
  hunt: { title: string; closed: string; text: string; prize: string; again: string; best: (n: number) => string; won: string; go: string; ends: (left: string) => string; victory: (name: string) => string; shard: string };
  endless: { title: string; text: string; closed: string; best: (n: number) => string; none: string; rank: string; go: string };
  restart: { open: string; title: (name: string) => string; from: (level: number) => string; lose: string; keep: string; gain: string; loses: (level: number) => string[]; keeps: string[]; gains: (n: number, total: number) => string; more: (level: number, n: number) => string; full: string; yes: string; no: string; seeds: (n: number, max: number) => string; seedsHint: (n: number) => string; times: (n: number) => string; busy: string };
};

const PT: JourneyText = {
  spot: (p, w) => `Local ${p}, onda ${w}`, captain: (f) => `Capitão: ${f}`,
  places: { square: "Times Square", park: "Central Park, noite do Maelstrom" },
  map: {
    title: "Jornada", tab: "Jornada", intro: "Vença o chefão da última onda para abrir o próximo local. A run segue viagem sozinha.", start: "Começar aqui", here: "Começa aqui", locked: "Vença o chefão do local anterior", waves: (n) => `${n} ondas`,
    reached: (w, of) => (of ? `Onda ${w} de ${of}` : `Onda ${w}`), done: "Vencido", boss: "Chefão", blows: "Golpes", unseen: "Ainda não visto", set: (n) => `Cai mais: ${n}`, rare: (s) => `Oracle ou melhor: ${s}`, stay: "Ficar neste local depois de vencer", stayHint: "Ligado, a run repete o local em vez de seguir para o próximo.", opened: (n) => `Local novo: ${n}`, busy: "O time está lutando. Dá para escolher o local quando a run acabar.",
  },
  outcome: { won: (p) => `${p}: local vencido!`, fresh: "Local novo", finish: "Você venceu a jornada inteira", next: "Próxima parada", again: "Repetindo o local", drops: "O chefão deixou", go: "Seguir agora", soon: (s) => `A run segue em ${s} s`, alone: "A run segue sozinha em alguns segundos.", missing: (w, b) => `Faltavam ${w} até o chefão: ${b}`, facing: "Caiu na onda do chefão" },
  endless: {
    title: "Modo infinito", text: "Os dez cenários em sequência, já na força do fim da noite do Maelstrom. A cada 100 ondas vem o chefão do lugar e, com ele vencido, o próximo cenário. Depois do décimo, a volta recomeça mais difícil.", closed: "Abre quando você vencer o último local da jornada.", best: (n) => `Seu recorde: onda ${n}`, none: "Você ainda não tentou", rank: "No ranking da semana, fica acima de toda a jornada.", go: "Jogar o infinito",
  },
  hunt: {
    title: "Chefão da semana", closed: "Abre com o último local da jornada.", text: "Cem ondas, com ele na última. Dá para tentar quantas vezes quiser.", prize: "Primeira vitória da semana", again: "Vitórias seguintes rendem só almas e itens.", best: (n) => `Sua melhor: onda ${n}`, won: "Vencido nesta semana", go: "Desafiar", ends: (l) => `Troca em ${l}`, victory: (n) => `${n} caiu!`, shard: "Você ganhou um Estilhaço do Maelstrom.",
  },
  restart: {
    open: "Recomeçar carta", title: (n) => `Recomeçar ${n}`, from: (l) => `Libera no nível ${l}`, lose: "O que volta ao zero", keep: "O que fica", gain: "O que você ganha", loses: (l) => [`O nível ${l} volta para o 1`, "A árvore desta carta fica vazia"], keeps: ["Itens, joias e cosméticos", "Almas, ferro e estilhaços", "Os locais abertos e o recorde", "As builds guardadas da carta"],
    gains: (n, total) => `${n === 1 ? "1 semente" : `${n} sementes`} da Macieira. Com ${total}, todas as suas cartas ficam ${total}% mais fortes, para sempre.`, more: (l, n) => `No nível ${l}, seriam ${n} sementes.`, full: "Você já tem todas as sementes: este recomeço não dá mais força.", yes: "Recomeçar do nível 1", no: "Agora não", seeds: (n, max) => `Sementes ${n}/${max}`, seedsHint: (n) => `Todas as cartas ${n}% mais fortes`, times: (n) => (n === 1 ? "Recomeçou 1 vez" : `Recomeçou ${n} vezes`), busy: "Espere a run acabar para recomeçar.",
  },
  chiefs: { walker: "O Walker", gator: "Jacaré Branco", cooke: "George Frederick Cooke", dragon: "Dragão do Festival", jersey: "Diabo de Jersey", pardoner: "Simon Pardoner", adversary: "O Adversário", lich: "A Lich", king: "O Rei Oculto", mother: "A Arquimãe" },
  families: { ghoul: "Gutter Ghoul", underhand: "Underhand", specimen: "Specimen", stagehand: "Stage Hand", pastdue: "Past Dues", lantern: "Festival Spirit", shroom: "Slum Shroom", barrel: "Barrel Mimic", crabbage: "Crabbage Pot", trooper: "Trooper", rat: "Rato", gargoyle: "Gárgula", spawn: "Cria do Adversário", risen: "Morto da Lich", rift: "Rift Trooper" },
  blows: { volley: "Rajada", banner: "Estandarte", steal: "Mão leve", pipe: "Chamado dos ratos", rubble: "Queda de fachada", lure: "Isca", grip: "Abraço", grave: "Cova aberta", heatray: "Raio de fogo", stomp: "Pisão", meteor: "Chuva de fogo", tail: "Rabada", bite: "Mordida", headthrow: "Cabeça voadora", lights: "Refletores", swoop: "Rasante de fogos", bell: "Sino", dive: "Mergulho", scream: "Grito", drain: "Dreno de vida", bats: "Revoada", tentacles: "Tentáculos", darkness: "Onda de escuridão", curse: "Maldição", raise: "Erguer os mortos", gore: "Chifrada", pyre: "Fogueira", court: "Corte do Rei", shards: "Estilhaços", blueflame: "Chama azul", petrify: "Olhar de pedra", roar: "Rugido", sweep: "Varredura", flood: "Enxurrada", curtain: "Cai o pano", crackers: "Bombinhas", joke: "Piada ruim", mesmer: "Hipnose", whirl: "Redemoinho", jars: "Jarros de mortos", splinters: "Estilhaços do Rei", shatter: "Coroa partida", flare: "Cera quente", gnaw: "Roer", quake: "Queda de pedra", spit: "Cuspe negro", clutch: "Agarrão", bonethrow: "Osso voador", riftbolt: "Raio da fenda" },
  shelf: { label: "Mostrar", all: "Tudo", weapon: "Costas", head: "Cabeça", chest: "Peito", boots: "Botas", relic: "Relíquias", jewel: "Joias", face: "Rosto" },
  asGear: { rule: "Conta como peça da raridade dela, com a força do seu recorde. Não sobe de nível nem fecha conjunto.", swap: (n) => `Usar esta peça guarda ${n} no inventário.` },
  test: { title: "Botões de teste", level: "Time no nível 80", places: "Abrir os dez locais", skip: "Pular para o chefão", note: "Só aparecem no servidor local." },
};
const EN: JourneyText = {
  spot: (p, w) => `Place ${p}, wave ${w}`, captain: (f) => `Captain: ${f}`,
  places: { square: "Times Square", park: "Central Park, Maelstrom Night" },
  map: {
    title: "Journey", tab: "Journey", intro: "Beat the boss on the last wave to open the next place. The run keeps travelling on its own.", start: "Start here", here: "Starts here", locked: "Beat the boss of the previous place", waves: (n) => `${n} waves`,
    reached: (w, of) => (of ? `Wave ${w} of ${of}` : `Wave ${w}`), done: "Cleared", boss: "Boss", blows: "Blows", unseen: "Not seen yet", set: (n) => `Drops more: ${n}`, rare: (s) => `Oracle or better: ${s}`, stay: "Stay in this place after clearing it", stayHint: "When on, the run repeats the place instead of moving to the next.", opened: (n) => `New place: ${n}`, busy: "The team is fighting. You can pick a place when the run ends.",
  },
  outcome: { won: (p) => `${p}: place cleared!`, fresh: "New place", finish: "You beat the whole journey", next: "Next stop", again: "Repeating this place", drops: "The boss dropped", go: "Move on now", soon: (s) => `The run moves on in ${s} s`, alone: "The run moves on by itself in a few seconds.", missing: (w, b) => `${w} short of the boss: ${b}`, facing: "Fell on the boss wave" },
  endless: {
    title: "Endless mode", text: "The ten places in a row, already as strong as the end of the Maelstrom night. Every 100 waves the boss of the place shows up and, once it falls, the next place begins. After the tenth, the lap starts again, harder.", closed: "Opens when you clear the last place of the journey.", best: (n) => `Your best: wave ${n}`, none: "You haven't tried it yet", rank: "In the weekly ranking it sits above the whole journey.", go: "Play endless",
  },
  hunt: {
    title: "Weekly boss", closed: "Opens with the last place of the journey.", text: "A hundred waves, with the boss on the last one. Try as many times as you like.", prize: "First win of the week", again: "Later wins give only souls and items.", best: (n) => `Your best: wave ${n}`, won: "Beaten this week", go: "Challenge", ends: (l) => `Changes in ${l}`, victory: (n) => `${n} has fallen!`, shard: "You earned a Maelstrom Shard.",
  },
  restart: {
    open: "Restart card", title: (n) => `Restart ${n}`, from: (l) => `Unlocks at level ${l}`, lose: "What goes back to zero", keep: "What stays", gain: "What you gain", loses: (l) => [`Level ${l} goes back to 1`, "This card's tree is emptied"], keeps: ["Items, jewels and cosmetics", "Souls, iron and shards", "Open places and your best", "The card's saved builds"],
    gains: (n, total) => `${n === 1 ? "1 seed" : `${n} seeds`} from the Apple Tree. With ${total}, all your cards are ${total}% stronger, forever.`, more: (l, n) => `At level ${l} it would be ${n} seeds.`, full: "You already have every seed: this restart adds no more power.", yes: "Restart from level 1", no: "Not now", seeds: (n, max) => `Seeds ${n}/${max}`, seedsHint: (n) => `All cards ${n}% stronger`, times: (n) => (n === 1 ? "Restarted once" : `Restarted ${n} times`), busy: "Wait for the run to end before restarting.",
  },
  chiefs: { walker: "The Walker", gator: "White Gator", cooke: "George Frederick Cooke", dragon: "Festival Dragon", jersey: "Jersey Devil", pardoner: "Simon Pardoner", adversary: "The Adversary", lich: "The Lich", king: "The Hidden King", mother: "The Archmother" },
  families: { ghoul: "Gutter Ghoul", underhand: "Underhand", specimen: "Specimen", stagehand: "Stage Hand", pastdue: "Past Dues", lantern: "Festival Spirit", shroom: "Slum Shroom", barrel: "Barrel Mimic", crabbage: "Crabbage Pot", trooper: "Trooper", rat: "Rat", gargoyle: "Gargoyle", spawn: "Adversary Spawn", risen: "Lich's Dead", rift: "Rift Trooper" },
  blows: { volley: "Volley", banner: "Banner", steal: "Light fingers", pipe: "Rat call", rubble: "Falling facade", lure: "Lure", grip: "Embrace", grave: "Open grave", heatray: "Fire beam", stomp: "Stomp", meteor: "Fire rain", tail: "Tail sweep", bite: "Bite", headthrow: "Flying head", lights: "Stage lights", swoop: "Firework swoop", bell: "Bell", dive: "Dive", scream: "Scream", drain: "Life drain", bats: "Bat swarm", tentacles: "Tentacles", darkness: "Wave of darkness", curse: "Curse", raise: "Raise the dead", gore: "Gore", pyre: "Pyre", court: "King's court", shards: "Shards", blueflame: "Blue flame", petrify: "Stone gaze", roar: "Roar", sweep: "Eye sweep", flood: "Flash flood", curtain: "Curtain call", crackers: "Firecrackers", joke: "Bad joke", mesmer: "Hypnosis", whirl: "Whirlpool", jars: "Jars of Dead", splinters: "King's splinters", shatter: "Broken crown", flare: "Hot wax", gnaw: "Gnaw", quake: "Stone drop", spit: "Black spit", clutch: "Clutch", bonethrow: "Flying bone", riftbolt: "Rift bolt" },
  shelf: { label: "Show", all: "Everything", weapon: "Back", head: "Head", chest: "Chest", boots: "Boots", relic: "Relics", jewel: "Jewels", face: "Face" },
  asGear: { rule: "Counts as a piece of its rarity, at the strength of your record. It can't be upgraded and doesn't complete sets.", swap: (n) => `Using this puts ${n} in the inventory.` },
  test: { title: "Test buttons", level: "Team at level 80", places: "Open all ten places", skip: "Skip to the boss", note: "They only show on the local server." },
};
const ES: JourneyText = {
  spot: (p, w) => `Lugar ${p}, oleada ${w}`, captain: (f) => `Capitán: ${f}`,
  places: { square: "Times Square", park: "Central Park, noche del Maelstrom" },
  map: {
    title: "Viaje", tab: "Viaje", intro: "Vence al jefe de la última oleada para abrir el próximo lugar. La run sigue el viaje sola.", start: "Empezar aquí", here: "Empieza aquí", locked: "Vence al jefe del lugar anterior", waves: (n) => `${n} oleadas`,
    reached: (w, of) => (of ? `Oleada ${w} de ${of}` : `Oleada ${w}`), done: "Vencido", boss: "Jefe", blows: "Golpes", unseen: "Aún no visto", set: (n) => `Cae más: ${n}`, rare: (s) => `Oracle o mejor: ${s}`, stay: "Quedarse en este lugar después de vencer", stayHint: "Activado, la run repite el lugar en vez de seguir al próximo.", opened: (n) => `Lugar nuevo: ${n}`, busy: "El equipo está peleando. Puedes elegir el lugar cuando la run termine.",
  },
  outcome: { won: (p) => `${p}: ¡lugar vencido!`, fresh: "Lugar nuevo", finish: "Venciste el viaje entero", next: "Próxima parada", again: "Repitiendo el lugar", drops: "El jefe dejó", go: "Seguir ahora", soon: (s) => `La run sigue en ${s} s`, alone: "La run sigue sola en unos segundos.", missing: (w, b) => `Faltaban ${w} hasta el jefe: ${b}`, facing: "Cayó en la oleada del jefe" },
  endless: {
    title: "Modo infinito", text: "Los diez lugares seguidos, ya con la fuerza del final de la noche del Maelstrom. Cada 100 oleadas viene el jefe del lugar y, vencido, empieza el siguiente. Después del décimo, la vuelta recomienza más difícil.", closed: "Se abre cuando venzas el último lugar del viaje.", best: (n) => `Tu récord: oleada ${n}`, none: "Todavía no lo intentaste", rank: "En el ranking de la semana queda por encima de todo el viaje.", go: "Jugar el infinito",
  },
  hunt: {
    title: "Jefe de la semana", closed: "Se abre con el último lugar del viaje.", text: "Cien oleadas, con él en la última. Puedes intentarlo cuantas veces quieras.", prize: "Primera victoria de la semana", again: "Las siguientes dan solo almas y objetos.", best: (n) => `Tu mejor: oleada ${n}`, won: "Vencido esta semana", go: "Desafiar", ends: (l) => `Cambia en ${l}`, victory: (n) => `¡${n} cayó!`, shard: "Ganaste una Esquirla del Maelstrom.",
  },
  restart: {
    open: "Reiniciar carta", title: (n) => `Reiniciar ${n}`, from: (l) => `Se libera en el nivel ${l}`, lose: "Lo que vuelve a cero", keep: "Lo que se queda", gain: "Lo que ganas", loses: (l) => [`El nivel ${l} vuelve al 1`, "El árbol de esta carta queda vacío"], keeps: ["Objetos, joyas y cosméticos", "Almas, hierro y esquirlas", "Los lugares abiertos y el récord", "Las builds guardadas de la carta"],
    gains: (n, total) => `${n === 1 ? "1 semilla" : `${n} semillas`} del Manzano. Con ${total}, todas tus cartas son ${total}% más fuertes, para siempre.`, more: (l, n) => `En el nivel ${l} serían ${n} semillas.`, full: "Ya tienes todas las semillas: este reinicio no da más fuerza.", yes: "Reiniciar desde el nivel 1", no: "Ahora no", seeds: (n, max) => `Semillas ${n}/${max}`, seedsHint: (n) => `Todas las cartas ${n}% más fuertes`, times: (n) => (n === 1 ? "Reinició 1 vez" : `Reinició ${n} veces`), busy: "Espera a que termine la run para reiniciar.",
  },
  chiefs: { walker: "El Walker", gator: "Caimán Blanco", cooke: "George Frederick Cooke", dragon: "Dragón del Festival", jersey: "Diablo de Jersey", pardoner: "Simon Pardoner", adversary: "El Adversario", lich: "La Lich", king: "El Rey Oculto", mother: "La Archimadre" },
  families: { ghoul: "Gutter Ghoul", underhand: "Underhand", specimen: "Specimen", stagehand: "Stage Hand", pastdue: "Past Dues", lantern: "Festival Spirit", shroom: "Slum Shroom", barrel: "Barrel Mimic", crabbage: "Crabbage Pot", trooper: "Trooper", rat: "Rata", gargoyle: "Gárgola", spawn: "Cría del Adversario", risen: "Muerto de la Lich", rift: "Rift Trooper" },
  blows: { volley: "Ráfaga", banner: "Estandarte", steal: "Mano ligera", pipe: "Llamada de ratas", rubble: "Caída de fachada", lure: "Señuelo", grip: "Abrazo", grave: "Tumba abierta", heatray: "Rayo de fuego", stomp: "Pisotón", meteor: "Lluvia de fuego", tail: "Coletazo", bite: "Mordida", headthrow: "Cabeza voladora", lights: "Reflectores", swoop: "Vuelo de fuegos", bell: "Campana", dive: "Picada", scream: "Grito", drain: "Drenaje de vida", bats: "Bandada", tentacles: "Tentáculos", darkness: "Ola de oscuridad", curse: "Maldición", raise: "Alzar a los muertos", gore: "Cornada", pyre: "Hoguera", court: "Corte del Rey", shards: "Esquirlas", blueflame: "Llama azul", petrify: "Mirada de piedra", roar: "Rugido", sweep: "Barrido", flood: "Riada", curtain: "Cae el telón", crackers: "Petardos", joke: "Chiste malo", mesmer: "Hipnosis", whirl: "Remolino", jars: "Jarras de muertos", splinters: "Astillas del Rey", shatter: "Corona rota", flare: "Cera caliente", gnaw: "Roer", quake: "Caída de piedra", spit: "Escupitajo negro", clutch: "Agarre", bonethrow: "Hueso volador", riftbolt: "Rayo de la grieta" },
  shelf: { label: "Mostrar", all: "Todo", weapon: "Espalda", head: "Cabeza", chest: "Pecho", boots: "Botas", relic: "Reliquias", jewel: "Joyas", face: "Cara" },
  asGear: { rule: "Cuenta como pieza de su rareza, con la fuerza de tu récord. No sube de nivel ni completa conjuntos.", swap: (n) => `Usar esta pieza guarda ${n} en el inventario.` },
  test: { title: "Botones de prueba", level: "Equipo en el nivel 80", places: "Abrir los diez lugares", skip: "Saltar al jefe", note: "Solo aparecen en el servidor local." },
};
export const JOURNEY_TEXT = { pt: PT, en: EN, es: ES };

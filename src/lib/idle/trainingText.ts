/** Textos do treino da primeira visita, nas três línguas. Uma fala curta por vez: o resto quem conta é a cena. */
type TrainingText = {
  title: string; skip: string; next: string; close: string; again: string; step: (n: number, of: number) => string;
  /** Palavra entre *asteriscos* sai em destaque. */ team: string; /** A mesma fala, para quem joga com as cartas emprestadas. */ lent: string; start: string; road: string; prize: string; here: string; play: string;
  /** O painel do herói, uma parte por vez. */
  panel: Record<"damage" | "life" | "special" | "level", string>;
  fight: string; drop: string; pick: string; doom: string;
  fell: string; equip: string; stronger: string;
  level: string; branch: string; learned: string;
  leave: string; both: string; tab: string; mini: string; tabSays: string; miniSays: string; miniOnly: string;
  off: string; shut: string; hours: (n: number) => string; filling: string; full: string; open: string; opened: string;
  facts: { fight: string; paused: string; levels: string; noLevels: string; items: string; site: string };
  rest: string; more: { shop: string; goals: string; rank: string; profile: string }; profile: string; replay: string;
};

export const TRAINING: Record<"pt" | "en" | "es", TrainingText> = {
  pt: {
    title: "Treino", skip: "Pular", next: "Continuar", close: "Fechar", again: "Rever o treino", step: (n, of) => `Passo ${n} de ${of}`,
    team: "Ei, chega mais! Aqui é o *Esconderijo*, e este é o *seu time*. Vamos levar eles para a rua?", lent: "Ei, chega mais! Aqui é o *Esconderijo*. Tem carta *emprestada* no seu time: foi *sorteada* e vale até a *sua coleção* ter *3 jogadores*!", start: "Vamos!",
    road: "Toda run começa na *Jornada*: dez lugares, um mais perigoso que o outro.", prize: "No fim de cada um mora um *chefão*. Derrube-o e você abre o próximo lugar, e fica com a *moldura* dele para a sua carta!", here: "Lutar aqui", play: "Jogar",
    panel: {
      damage: "Os números que saltam são o *dano*. Quer ver quanto o herói bate por segundo? Na luta, clique no painel dele.",
      life: "A barra *verde* é a vida. Ficou *vermelha*? Ele está quase caindo.",
      special: "A *amarela* é a ult, o golpe mais forte, carregando. Encheu, ele solta sozinho!",
      level: "E a *branca*, fininha, é a experiência. Encheu, *subiu de nível*.",
    },
    fight: "Pode relaxar: eles *lutam sozinhos*, onda atrás de onda.", drop: "Opa, *caiu um item*! Na luta, ele pula sozinho para a sua mochila.", pick: "Guardar o item", doom: "Cuidado... cada onda vem *mais forte* que a outra.",
    fell: "O time caiu. Acontece com todo mundo! Agora é a hora de *trocar o equipamento*.", equip: "Equipar", stronger: "Olha essa *força* subindo! Na próxima run, vocês vão mais longe.",
    level: "Lutar dá nível, e cada nível dá *um ponto* para gastar nesta árvore.", branch: "São *seis galhos*, um para cada atributo da carta. Escolha por onde começar!", learned: "Boa escolha! *Cada carta* tem a sua árvore, então nenhum time fica igual ao outro.",
    leave: "Precisa fazer outra coisa? O time *continua lutando*. Teste os dois jeitos!", both: "Teste os dois jeitos", tab: "Outra aba", mini: "Miniatura",
    tabSays: "Em *outra aba*, eles lutam até cair, por até 8 horas. Só não feche o site.", miniSays: "A *miniatura* fica por cima de tudo. Abra durante a luta e deixe o site aberto.", miniOnly: "Só no computador, no Chrome ou no Edge",
    off: "E se fechar o site? A luta pausa, e o *Baú de Aventura* começa a encher.", shut: "Fechar o site", hours: (n) => `${n} h depois`, filling: "Boa noite! Zzz...", full: "*Encheu!* São 10 itens em 8 horas. Depois ele para, então volte para abrir.", open: "Abrir o baú", opened: "Vêm *itens e almas*, mas nível só lutando. Mais tarde, dá para melhorar o baú com almas.",
    facts: { fight: "A luta continua", paused: "A luta pausa", levels: "Ganha nível", noLevels: "Não ganha nível", items: "Itens e almas", site: "Site aberto" },
    rest: "Pronto, *você já sabe jogar*! Toque nas placas para ver o que mais tem aqui.", more: { shop: "*Seis ofertas* novas por dia, pagas com as almas que você ganha lutando.", goals: "*Três tarefas* por dia que pagam almas, e conquistas para a vida toda.", rank: "Quem chega mais longe na semana fica no topo. Toda semana recomeça.", profile: "Fundos, efeitos e molduras para a sua página. As *molduras* só saem dos chefões." }, profile: "Meu perfil", replay: "Dá para rever em Ajustes.",
  },
  en: {
    title: "Training", skip: "Skip", next: "Continue", close: "Close", again: "Replay the training", step: (n, of) => `Step ${n} of ${of}`,
    team: "Hey, come on in! This is the *Hideout*, and this is *your team*. Shall we take them out?", lent: "Hey, come on in! This is the *Hideout*. Your team has cards *on loan*: they were *drawn at random* and last until *your collection* has *3 players*!", start: "Let's go!",
    road: "Every run starts at the *Journey*: ten places, each more dangerous than the last.", prize: "A *boss* lives at the end of each one. Beat it to open the next place, and keep its *frame* for your card!", here: "Fight here", play: "Play",
    panel: {
      damage: "The numbers that pop up are *damage*. Want to see a hero's damage per second? Click their panel during a fight.",
      life: "The *green* bar is health. Turned *red*? They are about to fall.",
      special: "The *yellow* one is the ult, their strongest move, charging. Once full, they unleash it on their own!",
      level: "And the thin *white* one is experience. When it fills, they *level up*.",
    },
    fight: "Sit back: they *fight on their own*, wave after wave.", drop: "Oh, *an item dropped*! In a fight, it hops into your backpack on its own.", pick: "Store the item", doom: "Careful... each wave hits *harder* than the last.",
    fell: "The team fell. Happens to everyone! Now is the time to *change gear*.", equip: "Equip", stronger: "Look at that *power* go up! Next run you will all go further.",
    level: "Fighting gives levels, and each level gives *one point* to spend on this tree.", branch: "It has *six branches*, one per card stat. Pick where to start!", learned: "Good pick! *Each card* has its own tree, so no two teams are alike.",
    leave: "Got something else to do? The team *keeps fighting*. Try both ways!", both: "Try both ways", tab: "Another tab", mini: "Mini window",
    tabSays: "In *another tab*, they fight until they fall, for up to 8 hours. Just don't close the site.", miniSays: "The *mini window* stays on top of everything. Open it during a fight, and keep the site open.", miniOnly: "Computer only, on Chrome or Edge",
    off: "What if you close the site? The fight pauses, and the *Adventure Chest* starts to fill.", shut: "Close the site", hours: (n) => `${n} h later`, filling: "Good night! Zzz...", full: "*It's full!* 10 items in 8 hours. After that it stops, so come back to open it.", open: "Open the chest", opened: "You get *items and souls*, but no levels. Later on, you can upgrade the chest with souls.",
    facts: { fight: "Fight goes on", paused: "Fight pauses", levels: "Gains levels", noLevels: "No levels", items: "Items and souls", site: "Site open" },
    rest: "That's it, *you know how to play*! Tap the signs to see what else is here.", more: { shop: "*Six new offers* a day, paid with the souls you earn fighting.", goals: "*Three tasks* a day that pay souls, plus lifetime achievements.", rank: "Whoever gets furthest in the week takes the top. It restarts every week.", profile: "Backgrounds, effects and frames for your page. *Frames* only come from bosses." }, profile: "My profile", replay: "You can replay this in Settings.",
  },
  es: {
    title: "Entrenamiento", skip: "Saltar", next: "Continuar", close: "Cerrar", again: "Repetir el entrenamiento", step: (n, of) => `Paso ${n} de ${of}`,
    team: "¡Ey, pasa! Este es el *Escondite*, y este es *tu equipo*. ¿Lo sacamos a la calle?", lent: "¡Ey, pasa! Este es el *Escondite*. Tu equipo tiene cartas *prestadas*: salieron por *sorteo* y valen hasta que *tu colección* tenga *3 jugadores*!", start: "¡Vamos!",
    road: "Toda run empieza en el *Viaje*: diez lugares, cada uno más peligroso que el anterior.", prize: "Al final de cada uno vive un *jefe*. Derrótalo y abres el siguiente lugar, ¡y te quedas con su *marco* para tu carta!", here: "Pelear aquí", play: "Jugar",
    panel: {
      damage: "Los números que saltan son el *daño*. ¿Quieres ver cuánto pega por segundo? En la pelea, haz clic en su panel.",
      life: "La barra *verde* es la vida. ¿Se puso *roja*? Está por caer.",
      special: "La *amarilla* es la ulti, el golpe más fuerte, cargando. Cuando se llena, ¡lo suelta solo!",
      level: "Y la *blanca*, finita, es la experiencia. Cuando se llena, *sube de nivel*.",
    },
    fight: "Relájate: *pelean solos*, oleada tras oleada.", drop: "¡Uy, *cayó un objeto*! En la pelea salta solo a tu mochila.", pick: "Guardar el objeto", doom: "Cuidado... cada oleada viene *más fuerte* que la anterior.",
    fell: "El equipo cayó. ¡Le pasa a cualquiera! Ahora es el momento de *cambiar el equipamiento*.", equip: "Equipar", stronger: "¡Mira cómo sube la *fuerza*! En la próxima run llegarán más lejos.",
    level: "Pelear da niveles, y cada nivel da *un punto* para gastar en este árbol.", branch: "Son *seis ramas*, una por atributo de la carta. ¡Elige por dónde empezar!", learned: "¡Buena elección! *Cada carta* tiene su árbol, así que ningún equipo es igual a otro.",
    leave: "¿Tienes otra cosa que hacer? El equipo *sigue peleando*. ¡Prueba las dos formas!", both: "Prueba las dos formas", tab: "Otra pestaña", mini: "Miniatura",
    tabSays: "En *otra pestaña*, pelean hasta caer, por hasta 8 horas. Solo no cierres el sitio.", miniSays: "La *miniatura* queda encima de todo. Ábrela durante la pelea y deja el sitio abierto.", miniOnly: "Solo en la computadora, en Chrome o Edge",
    off: "¿Y si cierras el sitio? La pelea se pausa, y el *Cofre de Aventura* empieza a llenarse.", shut: "Cerrar el sitio", hours: (n) => `${n} h después`, filling: "¡Buenas noches! Zzz...", full: "*¡Se llenó!* Son 10 objetos en 8 horas. Después se detiene, así que vuelve para abrirlo.", open: "Abrir el cofre", opened: "Trae *objetos y almas*, pero no niveles. Más adelante puedes mejorar el cofre con almas.",
    facts: { fight: "La pelea sigue", paused: "La pelea se pausa", levels: "Gana niveles", noLevels: "Sin niveles", items: "Objetos y almas", site: "Sitio abierto" },
    rest: "¡Listo, *ya sabes jugar*! Toca los carteles para ver qué más hay aquí.", more: { shop: "*Seis ofertas* nuevas por día, que se pagan con las almas que ganas peleando.", goals: "*Tres tareas* por día que pagan almas, y logros para siempre.", rank: "Quien llega más lejos en la semana queda arriba. Cada semana se reinicia.", profile: "Fondos, efectos y marcos para tu página. Los *marcos* solo salen de los jefes." }, profile: "Mi perfil", replay: "Puedes repetirlo en Ajustes.",
  },
};

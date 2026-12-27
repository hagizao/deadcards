/** Textos do treino da primeira visita, nas três línguas. Uma fala curta por vez: o resto quem conta é a cena. */
type TrainingText = {
  title: string; skip: string; next: string; close: string; again: string; step: (n: number, of: number) => string;
  team: string; start: string;
  /** O painel do herói, uma parte por vez. */
  panel: Record<"damage" | "life" | "special" | "level", string>;
  fight: string; drop: string; pick: string; doom: string;
  fell: string; equip: string; stronger: string;
  level: string; branch: string; learned: string;
  leave: string; both: string; tab: string; mini: string; tabSays: string; miniSays: string; miniOnly: string;
  off: string; shut: string; hours: (n: number) => string; filling: string; full: string; open: string; opened: string;
  facts: { fight: string; paused: string; levels: string; noLevels: string; items: string; site: string };
  rest: string; more: { shop: string; goals: string; rank: string }; replay: string;
};

export const TRAINING: Record<"pt" | "en" | "es", TrainingText> = {
  pt: {
    title: "Treino", skip: "Pular", next: "Continuar", close: "Fechar", again: "Rever o treino", step: (n, of) => `Passo ${n} de ${of}`,
    team: "Bem-vindo ao Esconderijo. Este é o seu time. Mande ele para a rua!", start: "Começar a run",
    panel: {
      damage: "Os números que saltam são o dano. Na luta, clique no painel do herói para ver quanto ele bate por segundo.",
      life: "A barra verde é a vida. Vermelha, ele está quase caindo. O número exato também está na ficha, clicando no painel.",
      special: "A amarela é a recarga da habilidade especial. Quando enche, ele usa sozinho e ela recomeça.",
      level: "A branca, fininha, é a experiência. Encheu, o herói sobe de nível.",
    },
    fight: "Eles lutam sozinhos, onda atrás de onda. Só assista.", drop: "Olha só, caiu um item! Na luta, ele vai sozinho para a sua mochila.", pick: "Guardar o item", doom: "Cada onda vem mais forte que a outra...",
    fell: "O time caiu. É normal! É agora, com ele parado, que você troca o equipamento.", equip: "Equipar", stronger: "Mais forte! Na próxima run, ele vai mais longe.",
    level: "Lutar dá nível, e nível dá ponto para gastar nesta árvore.", branch: "São seis galhos, um por atributo da carta. Escolha por onde começar.", learned: "Boa escolha. A árvore é grande, e cada carta tem a sua.",
    leave: "Vai fazer outra coisa? O time continua lutando. Teste os dois jeitos.", both: "Teste os dois jeitos", tab: "Outra aba", mini: "Miniatura",
    tabSays: "Em outra aba, eles lutam até cair, por até 8 horas. Só não feche o site.", miniSays: "Ela fica por cima de tudo. Abra durante a luta e deixe o site aberto.", miniOnly: "Só no computador, no Chrome ou no Edge",
    off: "E se fechar o site? A luta pausa e o Baú de Aventura começa a encher.", shut: "Fechar o site", hours: (n) => `${n} h depois`, filling: "Boa noite. Eles cuidam do resto.", full: "Encheu! São 10 itens em 8 horas. Depois disso ele para, então volte para abrir.", open: "Abrir o baú", opened: "Vêm itens e almas, mas nível só lutando. Com o time parado no Esconderijo, ele também enche.",
    facts: { fight: "A luta continua", paused: "A luta pausa", levels: "Ganha nível", noLevels: "Não ganha nível", items: "Itens e almas", site: "Site aberto" },
    rest: "Pronto, você já sabe jogar! Toque para ver o que mais tem aqui.", more: { shop: "Quatro ofertas novas por dia, pagas com as almas que você ganha lutando.", goals: "Três tarefas por dia que pagam almas, e conquistas para a vida toda.", rank: "Quem chega à maior onda da semana fica no topo. Toda semana recomeça." }, replay: "Dá para rever nas Configurações.",
  },
  en: {
    title: "Training", skip: "Skip", next: "Continue", close: "Close", again: "Replay the training", step: (n, of) => `Step ${n} of ${of}`,
    team: "Welcome to the Hideout. This is your team. Send them out!", start: "Start the run",
    panel: {
      damage: "The numbers that pop up are damage. During a fight, click a hero's panel to see their damage per second.",
      life: "The green bar is health. When it turns red, they are about to fall. Click the panel to see the exact number.",
      special: "The yellow one is the special ability's cooldown. When it fills, they use it on their own and it starts over.",
      level: "The thin white one is experience. Once it fills, the hero levels up.",
    },
    fight: "They fight on their own, wave after wave. Just watch.", drop: "Look, an item dropped! In a fight, it goes into your backpack on its own.", pick: "Store the item", doom: "Each wave hits harder than the last...",
    fell: "The team fell. That's normal! Now, while they rest, is when you change gear.", equip: "Equip", stronger: "Stronger! Next run they will go further.",
    level: "Fighting gives levels, and levels give points to spend on this tree.", branch: "It has six branches, one per card stat. Pick where to start.", learned: "Good pick. The tree is big, and each card has its own.",
    leave: "Got something else to do? The team keeps fighting. Try both ways.", both: "Try both ways", tab: "Another tab", mini: "Mini window",
    tabSays: "In another tab, they fight until they fall, for up to 8 hours. Just don't close the site.", miniSays: "It stays on top of everything. Open it during a fight, and keep the site open.", miniOnly: "Computer only, on Chrome or Edge",
    off: "What if you close the site? The fight pauses and the Adventure Chest starts to fill.", shut: "Close the site", hours: (n) => `${n} h later`, filling: "Good night. They'll handle the rest.", full: "It's full! 10 items in 8 hours. After that it stops, so come back to open it.", open: "Open the chest", opened: "You get items and souls, but no levels. It also fills while the team rests in the Hideout.",
    facts: { fight: "Fight goes on", paused: "Fight pauses", levels: "Gains levels", noLevels: "No levels", items: "Items and souls", site: "Site open" },
    rest: "That's it, you know how to play! Tap to see what else is here.", more: { shop: "Four new offers a day, paid with the souls you earn fighting.", goals: "Three tasks a day that pay souls, plus lifetime achievements.", rank: "The highest wave of the week takes the top. It restarts every week." }, replay: "You can replay this in Settings.",
  },
  es: {
    title: "Entrenamiento", skip: "Saltar", next: "Continuar", close: "Cerrar", again: "Repetir el entrenamiento", step: (n, of) => `Paso ${n} de ${of}`,
    team: "Te damos la bienvenida al Escondite. Este es tu equipo. ¡Mándalo a la calle!", start: "Empezar la run",
    panel: {
      damage: "Los números que saltan son el daño. En la pelea, haz clic en el panel del héroe para ver su daño por segundo.",
      life: "La barra verde es la vida. Si está roja, está por caer. Haz clic en el panel para ver el número exacto.",
      special: "La amarilla es la recarga de la habilidad especial. Cuando se llena, la usa solo y vuelve a empezar.",
      level: "La blanca, finita, es la experiencia. Cuando se llena, el héroe sube de nivel.",
    },
    fight: "Pelean solos, oleada tras oleada. Solo mira.", drop: "¡Mira, cayó un objeto! En la pelea entra solo en tu mochila.", pick: "Guardar el objeto", doom: "Cada oleada pega más fuerte que la anterior...",
    fell: "El equipo cayó. ¡Es normal! Ahora, con él parado, es cuando cambias el equipamiento.", equip: "Equipar", stronger: "¡Más fuerte! En la próxima run llegará más lejos.",
    level: "Pelear da niveles, y los niveles dan puntos para gastar en este árbol.", branch: "Son seis ramas, una por atributo de la carta. Elige por dónde empezar.", learned: "Buena elección. El árbol es grande, y cada carta tiene el suyo.",
    leave: "¿Tienes otra cosa que hacer? El equipo sigue peleando. Prueba las dos formas.", both: "Prueba las dos formas", tab: "Otra pestaña", mini: "Miniatura",
    tabSays: "En otra pestaña, pelean hasta caer, por hasta 8 horas. Solo no cierres el sitio.", miniSays: "Queda encima de todo. Ábrela durante la pelea y deja el sitio abierto.", miniOnly: "Solo en la computadora, en Chrome o Edge",
    off: "¿Y si cierras el sitio? La pelea se pausa y el Cofre de Aventura empieza a llenarse.", shut: "Cerrar el sitio", hours: (n) => `${n} h después`, filling: "Buenas noches. Ellos se encargan.", full: "¡Se llenó! Son 10 objetos en 8 horas. Después se detiene, así que vuelve para abrirlo.", open: "Abrir el cofre", opened: "Trae objetos y almas, pero no niveles. También se llena con el equipo en el Escondite.",
    facts: { fight: "La pelea sigue", paused: "La pelea se pausa", levels: "Gana niveles", noLevels: "Sin niveles", items: "Objetos y almas", site: "Sitio abierto" },
    rest: "¡Listo, ya sabes jugar! Toca para ver qué más hay aquí.", more: { shop: "Cuatro ofertas nuevas por día, que se pagan con las almas que ganas peleando.", goals: "Tres tareas por día que pagan almas, y logros para siempre.", rank: "Quien llega a la oleada más alta de la semana queda arriba. Cada semana se reinicia." }, replay: "Puedes repetirlo en Configuración.",
  },
};

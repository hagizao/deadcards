import { strings } from "../i18n";

const list = (names: string[], and: string) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} ${and} ${names.at(-1)}` : names.join(""));

/** Textos das cartas emprestadas: o aviso, a marca em cada carta e a hora de montar o time com a coleção. */
export const LOAN = strings({
  pt: {
    vacant: "Vaga vazia", badge: "Emprestada",
    note: (n: string[]) => (n.length > 1 ? `Cartas emprestadas: ${list(n, "e")}. Valem até a sua coleção ter 3 jogadores.` : `Carta emprestada: ${n[0]}. Vale até a sua coleção ter 3 jogadores.`), more: "Entender o empréstimo",
    lentTitle: "Cartas emprestadas",
    about: (n: string[]) => (n.length > 1 ? `${list(n, "e")} são cartas emprestadas. Elas foram sorteadas para completar o seu time e valem até a sua coleção ter 3 jogadores diferentes.` : `${n[0]} é uma carta emprestada. Ela foi sorteada para completar o seu time e vale até a sua coleção ter 3 jogadores diferentes.`),
    after: "Quando você juntar os 3, o time passa a ser só da sua coleção. Os itens ficam no time, e o nível fica guardado em cada carta.",
    title: "Monte o seu time", over: "Sua coleção já tem 3 jogadores: agora só lutam cartas suas. Escolha três, cada uma de um jogador. Os itens ficam no time, e o nível das cartas que saírem continua guardado.",
    choose: "Escolher", change: "Trocar", build: "Montar meu time", go: "Escolher destino",
    short: (n: number) => `Sua coleção tem ${n} de 3 jogadores. ${n === 2 ? "Falta 1" : `Faltam ${3 - n}`}: resgate um código das lives ou o prêmio do dia.`, redeem: "Resgatar cartas", ready: "Sua coleção já tem 3 jogadores. No fim desta run, você monta o time com ela.",
    guest: "Faltam 3 jogadores. Entre na sua conta e resgate um código das lives ou o prêmio do dia. As cartas ficam na conta, e o progresso do jogo vem junto.", login: "Entrar", loading: "Abrindo sua coleção...", mini: "Volte ao site para montar o time com as suas cartas.",
  },
  en: {
    vacant: "Empty slot", badge: "On loan",
    note: (n: string[]) => (n.length > 1 ? `Cards on loan: ${list(n, "and")}. They last until your collection has 3 players.` : `Card on loan: ${n[0]}. It lasts until your collection has 3 players.`), more: "How the loan works",
    lentTitle: "Cards on loan",
    about: (n: string[]) => (n.length > 1 ? `${list(n, "and")} are cards on loan. They were drawn at random to complete your team and last until your collection has 3 different players.` : `${n[0]} is a card on loan. It was drawn at random to complete your team and lasts until your collection has 3 different players.`),
    after: "Once you have all 3, the team uses only your collection. The gear stays with the team, and each card keeps its own level.",
    title: "Build your team", over: "Your collection already has 3 players: from now on, only your own cards fight. Pick three, each from a different player. The gear stays with the team, and cards that leave keep their level.",
    choose: "Choose", change: "Change", build: "Build my team", go: "Pick a destination",
    short: (n: number) => `Your collection has ${n} of 3 players. ${3 - n} to go: redeem a code from the streams or the daily reward.`, redeem: "Redeem cards", ready: "Your collection already has 3 players. When this run ends, you build the team with it.",
    guest: "3 players to go. Sign in and redeem a code from the streams or the daily reward. Cards stay in your account, and your game progress comes along.", login: "Sign in", loading: "Opening your collection...", mini: "Go back to the site to build the team with your cards.",
  },
  es: {
    vacant: "Puesto vacío", badge: "Prestada",
    note: (n: string[]) => (n.length > 1 ? `Cartas prestadas: ${list(n, "y")}. Valen hasta que tu colección tenga 3 jugadores.` : `Carta prestada: ${n[0]}. Vale hasta que tu colección tenga 3 jugadores.`), more: "Entender el préstamo",
    lentTitle: "Cartas prestadas",
    about: (n: string[]) => (n.length > 1 ? `${list(n, "y")} son cartas prestadas. Salieron por sorteo para completar tu equipo y valen hasta que tu colección tenga 3 jugadores distintos.` : `${n[0]} es una carta prestada. Salió por sorteo para completar tu equipo y vale hasta que tu colección tenga 3 jugadores distintos.`),
    after: "Cuando juntes los 3, el equipo pasa a ser solo de tu colección. Los objetos se quedan en el equipo, y cada carta guarda su nivel.",
    title: "Arma tu equipo", over: "Tu colección ya tiene 3 jugadores: ahora solo pelean cartas tuyas. Elige tres, cada una de un jugador distinto. Los objetos se quedan en el equipo, y las cartas que salgan guardan su nivel.",
    choose: "Elegir", change: "Cambiar", build: "Armar mi equipo", go: "Elegir destino",
    short: (n: number) => `Tu colección tiene ${n} de 3 jugadores. ${n === 2 ? "Falta 1" : `Faltan ${3 - n}`}: canjea un código de los directos o el premio del día.`, redeem: "Canjear cartas", ready: "Tu colección ya tiene 3 jugadores. Al final de esta run, armas el equipo con ella.",
    guest: "Faltan 3 jugadores. Inicia sesión y canjea un código de los directos o el premio del día. Las cartas quedan en la cuenta, y el progreso del juego va contigo.", login: "Iniciar sesión", loading: "Abriendo tu colección...", mini: "Vuelve al sitio para armar el equipo con tus cartas.",
  },
});

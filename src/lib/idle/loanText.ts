import { strings } from "../i18n";

const list = (names: string[], and: string) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} ${and} ${names.at(-1)}` : names.join(""));

/** Textos do empréstimo da primeira run e do aviso de que o jogo recomeçou para todo mundo. */
export const LOAN = strings({
  pt: {
    vacant: "Vaga vazia",
    before: (n: string[]) => (n.length > 1 ? `Cartas emprestadas: ${list(n, "e")}. Elas valem só na primeira run. Depois, você joga com as cartas da sua coleção.` : `Carta emprestada: ${n[0]}. Ela vale só na primeira run. Depois, você joga com as cartas da sua coleção.`),
    title: "Monte o seu time", over: "O empréstimo acabou: as cartas da primeira run eram só para começar. Agora o time é seu. Escolha três cartas da sua coleção, cada uma de um jogador.",
    choose: "Escolher", change: "Trocar", build: "Montar meu time", go: "Escolher destino",
    short: (n: number) => `Sua coleção tem ${n} de 3 jogadores. ${n === 2 ? "Falta 1" : `Faltam ${3 - n}`}: resgate um código das lives ou o prêmio do dia.`, redeem: "Resgatar cartas",
    guest: "As cartas ficam na conta. Entre para usar as suas; o progresso do jogo vem junto.", login: "Entrar", loading: "Abrindo sua coleção...", mini: "Volte ao site para montar o time com as suas cartas.",
    wiped: "O jogo recomeçou", wipedText: "O começo estava desequilibrado, então o progresso do Cards Game voltou do zero para todo mundo.", kept: "As cartas da sua coleção continuam todas com você.", ok: "Entendi",
  },
  en: {
    vacant: "Empty slot",
    before: (n: string[]) => (n.length > 1 ? `Cards on loan: ${list(n, "and")}. They only count for the first run. After that, you play with the cards in your collection.` : `Card on loan: ${n[0]}. It only counts for the first run. After that, you play with the cards in your collection.`),
    title: "Build your team", over: "The loan is over: the cards from the first run were just to get you started. Now the team is yours. Pick three cards from your collection, each from a different player.",
    choose: "Choose", change: "Change", build: "Build my team", go: "Pick a destination",
    short: (n: number) => `Your collection has ${n} of 3 players. ${3 - n} to go: redeem a code from the streams or the daily reward.`, redeem: "Redeem cards",
    guest: "Cards live in your account. Sign in to use yours; your game progress comes along.", login: "Sign in", loading: "Opening your collection...", mini: "Go back to the site to build the team with your cards.",
    wiped: "The game started over", wipedText: "The early game was out of balance, so everyone's Cards Game progress went back to zero.", kept: "Every card in your collection is still yours.", ok: "Got it",
  },
  es: {
    vacant: "Puesto vacío",
    before: (n: string[]) => (n.length > 1 ? `Cartas prestadas: ${list(n, "y")}. Solo valen en la primera run. Después, juegas con las cartas de tu colección.` : `Carta prestada: ${n[0]}. Solo vale en la primera run. Después, juegas con las cartas de tu colección.`),
    title: "Arma tu equipo", over: "Se acabó el préstamo: las cartas de la primera run eran solo para empezar. Ahora el equipo es tuyo. Elige tres cartas de tu colección, cada una de un jugador distinto.",
    choose: "Elegir", change: "Cambiar", build: "Armar mi equipo", go: "Elegir destino",
    short: (n: number) => `Tu colección tiene ${n} de 3 jugadores. ${n === 2 ? "Falta 1" : `Faltan ${3 - n}`}: canjea un código de los directos o el premio del día.`, redeem: "Canjear cartas",
    guest: "Las cartas están en la cuenta. Inicia sesión para usar las tuyas; el progreso del juego va contigo.", login: "Iniciar sesión", loading: "Abriendo tu colección...", mini: "Vuelve al sitio para armar el equipo con tus cartas.",
    wiped: "El juego empezó de nuevo", wipedText: "El comienzo estaba desequilibrado, así que el progreso de Cards Game volvió a cero para todos.", kept: "Todas las cartas de tu colección siguen contigo.", ok: "Entendido",
  },
});

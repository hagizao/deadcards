import type { Lang } from "../i18n";

type Text = {
  /** Na tela do OBS. */ won: string; fell: string; rest: string; off: string; idle: string; gone: string;
  /** Nos Ajustes do jogo. */ title: string; text: string; how: string; guest: string; make: string; wave: string; open: string; copy: string; copied: string; swap: string; swapHint: string; label: string; failed: string;
};
export const WIDGET: Record<Lang, Text> = {
  pt: {
    won: "Vitória!", fell: "Time caiu", rest: "Time no Esconderijo", off: "Run em pausa", idle: "A run aparece aqui quando começar", gone: "Este link não vale mais. Copie o novo nos Ajustes do jogo.",
    title: "Widget para o OBS", text: "Mostra a run na sua live com o fundo transparente: só a rua e os bonecos. Entre uma run e outra, o time descansa no Esconderijo.", how: "No OBS, adicione uma fonte Navegador e cole o link. Tamanho sugerido: 640 por 360.", guest: "Entre na sua conta para criar o link.",
    make: "Criar link", wave: "Mostrar a onda", open: "Ver em outra aba", copy: "Copiar link", copied: "Copiado", swap: "Trocar link", swapHint: "Quem tem o link só consegue assistir. Trocar desliga o link antigo.", label: "Link do widget", failed: "Não deu certo. Tente de novo.",
  },
  en: {
    won: "Victory!", fell: "Team down", rest: "Team at the Hideout", off: "Run paused", idle: "The run shows up here when it starts", gone: "This link no longer works. Copy the new one from the game settings.",
    title: "OBS widget", text: "Shows the run on your stream with a see-through background: just the street and the fighters. Between runs, the team rests at the Hideout.", how: "In OBS, add a Browser source and paste the link. Suggested size: 640 by 360.", guest: "Sign in to create the link.",
    make: "Create link", wave: "Show the wave", open: "See it in a new tab", copy: "Copy link", copied: "Copied", swap: "Replace link", swapHint: "Anyone with the link can only watch. Replacing it turns the old one off.", label: "Widget link", failed: "That did not work. Try again.",
  },
  es: {
    won: "¡Victoria!", fell: "Equipo caído", rest: "Equipo en el Escondite", off: "Run en pausa", idle: "La run aparece aquí cuando empiece", gone: "Este enlace ya no vale. Copia el nuevo en los Ajustes del juego.",
    title: "Widget para OBS", text: "Muestra la run en tu directo con el fondo transparente: solo la calle y los personajes. Entre una run y otra, el equipo descansa en el Escondite.", how: "En OBS, agrega una fuente Navegador y pega el enlace. Tamaño sugerido: 640 por 360.", guest: "Inicia sesión para crear el enlace.",
    make: "Crear enlace", wave: "Mostrar la oleada", open: "Ver en otra pestaña", copy: "Copiar enlace", copied: "Copiado", swap: "Cambiar enlace", swapHint: "Quien tiene el enlace solo puede mirar. Cambiarlo apaga el anterior.", label: "Enlace del widget", failed: "No funcionó. Inténtalo de nuevo.",
  },
};

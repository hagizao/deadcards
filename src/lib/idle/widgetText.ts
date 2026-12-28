import type { Lang } from "../i18n";

type Text = {
  /** Na tela do OBS. */ won: string; next: string; off: string; idle: string; gone: string;
  /** Nos Ajustes do jogo. */ title: string; text: string; how: string; guest: string; make: string; copy: string; copied: string; swap: string; swapHint: string; label: string; failed: string;
};
export const WIDGET: Record<Lang, Text> = {
  pt: {
    won: "Vitória!", next: "Esperando a próxima run", off: "Run em pausa", idle: "A run aparece aqui quando começar", gone: "Este link não vale mais. Copie o novo nos Ajustes do jogo.",
    title: "Widget para o OBS", text: "Mostra só a run na sua live. Entre uma run e outra, fica parado na tela de vitória ou de derrota.", how: "No OBS, adicione uma fonte Navegador e cole o link. Tamanho sugerido: 640 por 360.", guest: "Entre na sua conta para criar o link.",
    make: "Criar link", copy: "Copiar link", copied: "Copiado", swap: "Trocar link", swapHint: "Quem tem o link só consegue assistir. Trocar desliga o link antigo.", label: "Link do widget", failed: "Não deu certo. Tente de novo.",
  },
  en: {
    won: "Victory!", next: "Waiting for the next run", off: "Run paused", idle: "The run shows up here when it starts", gone: "This link no longer works. Copy the new one from the game settings.",
    title: "OBS widget", text: "Shows only the run on your stream. Between runs, it stays on the victory or defeat screen.", how: "In OBS, add a Browser source and paste the link. Suggested size: 640 by 360.", guest: "Sign in to create the link.",
    make: "Create link", copy: "Copy link", copied: "Copied", swap: "Replace link", swapHint: "Anyone with the link can only watch. Replacing it turns the old one off.", label: "Widget link", failed: "That did not work. Try again.",
  },
  es: {
    won: "¡Victoria!", next: "Esperando la próxima run", off: "Run en pausa", idle: "La run aparece aquí cuando empiece", gone: "Este enlace ya no vale. Copia el nuevo en los Ajustes del juego.",
    title: "Widget para OBS", text: "Muestra solo la run en tu directo. Entre una run y otra, se queda en la pantalla de victoria o de derrota.", how: "En OBS, agrega una fuente Navegador y pega el enlace. Tamaño sugerido: 640 por 360.", guest: "Inicia sesión para crear el enlace.",
    make: "Crear enlace", copy: "Copiar enlace", copied: "Copiado", swap: "Cambiar enlace", swapHint: "Quien tiene el enlace solo puede mirar. Cambiarlo apaga el anterior.", label: "Enlace del widget", failed: "No funcionó. Inténtalo de nuevo.",
  },
};

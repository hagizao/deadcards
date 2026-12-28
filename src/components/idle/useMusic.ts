import { useEffect } from "react";
import { usePrefs } from "../../lib/idle/prefs";
import { levelOf, setMusicVolume, startMusic, stopMusic, type Track } from "../../lib/idle/music";

/** Toca a música do momento enquanto a página do jogo está aberta e à vista. O navegador só libera som depois do primeiro clique ou tecla. */
export function useMusic(track: Track, /** Com a janelinha aberta a música segue, mesmo com a página escondida. */ mini: boolean) {
  const level = levelOf(usePrefs(), track), on = level > 0;
  useEffect(() => {
    if (!on) { stopMusic(true); return; }
    const sync = () => { if (document.hidden && !mini) stopMusic(); else startMusic(track); };
    sync();
    document.addEventListener("visibilitychange", sync);
    addEventListener("pointerup", sync);
    addEventListener("keydown", sync);
    return () => { document.removeEventListener("visibilitychange", sync); removeEventListener("pointerup", sync); removeEventListener("keydown", sync); };
  }, [on, track, mini]);
  // depois do efeito de cima: na troca de música, o volume já é o da que entrou
  useEffect(() => { setMusicVolume(level); }, [level, track]);
  useEffect(() => () => stopMusic(), []);
}

import { useEffect } from "react";
import { usePrefs } from "../../lib/idle/prefs";
import { setMusicVolume, startMusic, stopMusic } from "../../lib/idle/music";

/** Toca a música enquanto a página do jogo está aberta e à vista. O navegador só libera som depois do primeiro clique ou tecla. */
export function useMusic(/** Com a janelinha aberta a música segue, mesmo com a página escondida. */ mini: boolean) {
  const { music, musicVolume } = usePrefs(), on = music && musicVolume > 0;
  useEffect(() => { setMusicVolume(musicVolume); }, [musicVolume]);
  useEffect(() => {
    if (!on) return;
    const sync = () => { if (document.hidden && !mini) stopMusic(); else startMusic(); };
    sync();
    document.addEventListener("visibilitychange", sync);
    addEventListener("pointerup", sync);
    addEventListener("keydown", sync);
    return () => { stopMusic(); document.removeEventListener("visibilitychange", sync); removeEventListener("pointerup", sync); removeEventListener("keydown", sync); };
  }, [on, mini]);
}

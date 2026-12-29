import { useCallback, useSyncExternalStore } from "react";

/** Se a tela cabe na consulta, e avisa quando muda. */
export function useMedia(query: string): boolean {
  const subscribe = useCallback((fn: () => void) => { const m = matchMedia(query); m.addEventListener("change", fn); return () => m.removeEventListener("change", fn); }, [query]);
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches);
}

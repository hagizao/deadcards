import { useCallback, useEffect, useState } from "react";
import { RANK_PATH, type Ranking } from "../../lib/idle/fair";

const EVERY = 20_000;
/** O ranking da semana. Busca quando `on` liga, a cada 20 s enquanto a tela está à vista e quando `ranked` muda (a conta acabou de guardar uma pontuação nova). */
export function useRanking(on: boolean, ranked: number): { data: Ranking | null; failed: boolean; load: () => void } {
  const [data, setData] = useState<Ranking | null>(null), [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    void fetch(RANK_PATH, { signal: AbortSignal.timeout(8000) }).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); setData((await r.json()) as Ranking); setFailed(false); }).catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    if (!on) return;
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, EVERY);
    return () => clearInterval(id);
  }, [on, ranked, load]);
  return { data, failed, load };
}

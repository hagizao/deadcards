import { useCallback, useEffect, useState } from "react";
import { RANK_PATH, type Ranking } from "../../lib/idle/fair";

const EVERY = 60_000;
/** O ranking da semana. Busca quando `on` liga, a cada minuto enquanto a tela está à vista e quando `stamp` muda (o jogo acabou de salvar). */
export function useRanking(on: boolean, stamp: string): { data: Ranking | null; failed: boolean; load: () => void } {
  const [data, setData] = useState<Ranking | null>(null), [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    void fetch(RANK_PATH, { signal: AbortSignal.timeout(8000) }).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); setData((await r.json()) as Ranking); setFailed(false); }).catch(() => setFailed(true));
  }, []);
  useEffect(() => {
    if (!on) return;
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, EVERY);
    return () => clearInterval(id);
  }, [on, stamp, load]);
  return { data, failed, load };
}

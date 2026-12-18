import { useEffect, useState } from "react";
import { api } from "./data";
import type { TradeFolder, TradePage } from "./trades";

/** Atualiza as páginas já abertas sem remontar nem apagar o formulário de proposta. */
export function useTradeOffers(userId: string | undefined, folder: TradeFolder, revision: number) {
  const [pages, setPages] = useState({ folder, count: 1 });
  const count = pages.folder === folder ? pages.count : 1;
  const [result, setResult] = useState<{ key: string; page: TradePage; count: number }>();
  const [error, setError] = useState(false);
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000));
  const key = `${userId}:${folder}`;
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    let loading = false;
    const load = async () => {
      if (loading || document.visibilityState === "hidden") return;
      loading = true;
      try {
        let combined: TradePage = { offers: [], next: null };
        for (let i = 0; i < count; i++) {
          const page = await api.trades(folder, combined.next ?? undefined, controller.signal);
          combined = { offers: [...combined.offers, ...page.offers], next: page.next };
          if (!page.next) break;
        }
        if (!controller.signal.aborted) { setResult({ key, page: combined, count }); setError(false); }
      } catch { if (!controller.signal.aborted) setError(true); }
      finally { loading = false; if (!controller.signal.aborted) setNow(Math.floor(Date.now() / 1000)); }
    };
    void load();
    const timer = window.setInterval(load, 30_000);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => { controller.abort(); clearInterval(timer); window.removeEventListener("focus", load); document.removeEventListener("visibilitychange", load); };
  }, [userId, folder, revision, count, key]);
  return { page: result?.key === key ? result.page : undefined, error, now, moreBusy: result?.key === key && result.count < count && !error, more: () => setPages({ folder, count: count + 1 }) };
}

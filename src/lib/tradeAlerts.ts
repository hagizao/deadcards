import { useEffect, useState } from "react";
import { api, useData } from "./data";
import type { TradeSummary } from "./trades";

export const tradesChanged = () => window.dispatchEvent(new Event("trades-changed"));

/** Uma assinatura no menu: consulta ao voltar à janela e a cada 30 s enquanto o site está visível. */
export function useTradeSummary() {
  const { me } = useData();
  const userId = me?.id;
  const [state, setState] = useState<{ userId: string; summary: TradeSummary }>();
  useEffect(() => {
    if (!userId) return;
    let active = true;
    let loading = false;
    let queued = false;
    const refresh = async () => {
      if (!active || document.visibilityState === "hidden") return;
      if (loading) { queued = true; return; }
      loading = true;
      try {
        const summary = await api.tradeSummary();
        if (active) setState({ userId, summary });
      } catch { /* Conserva a última contagem; a tela de avisos permite tentar novamente. */ }
      finally {
        loading = false;
        if (queued) { queued = false; void refresh(); }
      }
    };
    void refresh();
    const timer = window.setInterval(() => { void refresh(); }, 30_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("trades-changed", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("trades-changed", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [userId]);
  return state?.userId === userId ? state?.summary : undefined;
}

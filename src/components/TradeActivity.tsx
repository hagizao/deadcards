import { useEffect, useState } from "react";
import { api, useData } from "../lib/data";
import { strings, useLocale, useT } from "../lib/i18n";
import { tradesChanged } from "../lib/tradeAlerts";
import type { TradeFolder, TradeMatch, TradeMatches, TradeNotifications } from "../lib/trades";
import { pill, primaryBtn } from "../lib/ui";

const S = strings({
  pt: { notices: "Avisos", unread: (n: number) => `${n} não lidos`, empty: "Nenhum aviso ainda.", loading: "Carregando…", failed: "Não foi possível carregar agora.", retry: "Tentar novamente", read: "Marcar todos como lidos", saving: "Aguarde…", more: "Mostrar mais", view: "Ver propostas", matches: "Encontrar trocas", matchHint: "Marque o que procura e o que oferece na Coleção. Aqui aparecem pessoas com interesses recíprocos.", noMatches: "Nenhuma combinação por enquanto. Atualize suas listas ou tente novamente depois.", refresh: "Atualizar sugestões", propose: "Propor troca", give: "Você entrega", receive: "Você recebe", events: { offer: "enviou uma proposta", counter: "enviou uma contraproposta", accepted: "aceitou a troca", declined: "recusou a proposta", cancelled: "cancelou a proposta", expired: "Proposta expirada" } },
  en: { notices: "Notifications", unread: (n: number) => `${n} unread`, empty: "No notifications yet.", loading: "Loading…", failed: "Couldn't load this right now.", retry: "Try again", read: "Mark all as read", saving: "Please wait…", more: "Show more", view: "View offers", matches: "Find trades", matchHint: "Mark what you want and offer in Collection. People with matching interests appear here.", noMatches: "No matches yet. Update your lists or try again later.", refresh: "Refresh suggestions", propose: "Offer a trade", give: "You give", receive: "You receive", events: { offer: "sent an offer", counter: "sent a counteroffer", accepted: "accepted the trade", declined: "declined the offer", cancelled: "cancelled the offer", expired: "Offer expired" } },
  es: { notices: "Avisos", unread: (n: number) => `${n} sin leer`, empty: "No hay avisos todavía.", loading: "Cargando…", failed: "No se pudo cargar ahora.", retry: "Reintentar", read: "Marcar todos como leídos", saving: "Espera…", more: "Mostrar más", view: "Ver propuestas", matches: "Encontrar intercambios", matchHint: "Marca lo que buscas y ofreces en Colección. Aquí aparecen personas con intereses recíprocos.", noMatches: "Sin coincidencias por ahora. Actualiza tus listas o inténtalo más tarde.", refresh: "Actualizar sugerencias", propose: "Proponer intercambio", give: "Entregas", receive: "Recibes", events: { offer: "envió una propuesta", counter: "envió una contrapropuesta", accepted: "aceptó el intercambio", declined: "rechazó la propuesta", cancelled: "canceló la propuesta", expired: "Propuesta vencida" } },
});

export function TradeActivity({ revision, onView }: { revision: number; onView: (folder: TradeFolder, id: string) => void }) {
  const t = useT(S);
  const locale = useLocale();
  const [page, setPage] = useState<TradeNotifications>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    let loading = false;
    const load = async () => {
      if (loading || document.visibilityState === "hidden") return;
      loading = true;
      try { const result = await api.tradeNotifications(); if (active) { setPage(result); setError(false); } }
      catch { if (active) setError(true); } finally { loading = false; }
    };
    void load();
    const timer = window.setInterval(() => { void load(); }, 30_000);
    window.addEventListener("focus", load);
    return () => { active = false; clearInterval(timer); window.removeEventListener("focus", load); };
  }, [revision, retry]);
  const readAll = async () => {
    setBusy(true);
    try {
      await api.readTradeNotifications();
      setPage((current) => current && ({ ...current, notifications: current.notifications.map((notice) => ({ ...notice, read: true })) }));
      tradesChanged();
    } catch { setError(true); } finally { setBusy(false); }
  };
  const more = async () => {
    if (!page?.next) return;
    setBusy(true);
    try { const result = await api.tradeNotifications(page.next); setPage({ notifications: [...page.notifications, ...result.notifications], next: result.next }); }
    catch { setError(true); } finally { setBusy(false); }
  };
  const unread = page?.notifications.filter((notice) => !notice.read).length ?? 0;
  return (
    <details className="noir-glass rounded-2xl p-4 sm:p-6">
      <summary className="min-h-11 cursor-pointer rounded-md py-2 font-bold text-dl-text hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.notices} {unread > 0 && `· ${t.unread(unread)}${page?.next ? "+" : ""}`}</summary>
      <div className="flex flex-col gap-4 py-3">
        {error && <div role="alert" className="flex flex-wrap items-center gap-2"><p className="text-sm text-red-300">{t.failed}</p><button type="button" className={pill(false)} onClick={() => setRetry((v) => v + 1)}>{t.retry}</button></div>}
        {!page ? <p role="status" className="text-sm text-zinc-400">{t.loading}</p> : !page.notifications.length ? <p className="text-sm text-zinc-400">{t.empty}</p> : <>
          <button type="button" disabled={busy || unread === 0} className={`${pill(false)} self-start disabled:cursor-not-allowed disabled:opacity-50`} onClick={readAll}>{busy ? t.saving : t.read}</button>
          <ul className="flex flex-col gap-3">
            {page.notifications.map((notice) => <li key={notice.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-lg p-3 ${notice.read ? "bg-zinc-900/30" : "bg-zinc-800/60"}`}>
              <div className="flex min-w-0 flex-col gap-1 text-sm wrap-anywhere">
                <p className={notice.read ? "text-zinc-300" : "font-bold text-dl-text"}>{notice.other.name} · {t.events[notice.kind]}</p>
                <time dateTime={new Date(notice.createdAt * 1000).toISOString()} className="text-xs text-zinc-400">{new Date(notice.createdAt * 1000).toLocaleString(locale)}</time>
              </div>
              <button type="button" className={pill(false)} onClick={() => onView(notice.status === "pending" ? notice.kind === "offer" || notice.kind === "counter" ? "incoming" : "outgoing" : "history", notice.tradeId)}>{t.view}</button>
            </li>)}
          </ul>
          {page.next && <button type="button" disabled={busy} className={`${primaryBtn} self-start`} onClick={more}>{busy ? t.saving : t.more}</button>}
        </>}
      </div>
    </details>
  );
}

export function TradeMatchesPanel({ onChoose, disabled }: { onChoose: (match: TradeMatch) => void; disabled: boolean }) {
  const t = useT(S);
  const { players } = useData();
  const [page, setPage] = useState<TradeMatches>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const load = async (more = false) => {
    setBusy(true); setError(false);
    try { const result = await api.tradeMatches(more ? page?.next ?? undefined : undefined); setPage((current) => more && current ? { matches: [...current.matches, ...result.matches], next: result.next } : result); }
    catch { setError(true); } finally { setBusy(false); }
  };
  const nameOf = (id: string) => {
    const player = players.find((card) => card.id === id);
    return player ? `${player.name} · ${player.hero}` : id;
  };
  return (
    <details className="noir-glass rounded-2xl p-4 sm:p-6" onToggle={(event) => { if (event.currentTarget.open && !page && !busy) void load(); }}>
      <summary className="min-h-11 cursor-pointer rounded-md py-2 font-bold text-dl-text hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.matches}</summary>
      <div className="flex flex-col gap-4 py-3">
        <p className="text-sm text-zinc-400">{t.matchHint}</p>
        <button type="button" disabled={busy} className={`${pill(false)} self-start disabled:cursor-wait disabled:opacity-50`} onClick={() => { void load(); }}>{busy ? t.loading : t.refresh}</button>
        {error && <p role="alert" className="text-sm text-red-300">{t.failed}</p>}
        {page && !page.matches.length && <p className="text-sm text-zinc-400">{t.noMatches}</p>}
        <ul className="flex flex-col gap-4">
          {page?.matches.map((match) => <li key={match.key} className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-zinc-900/60 p-4">
            <div className="flex min-w-0 flex-col gap-2 text-sm wrap-anywhere"><p className="font-bold text-dl-text">{match.name} · @{match.handle}</p><p className="text-zinc-300">{t.give}: {nameOf(match.give)}</p><p className="text-zinc-300">{t.receive}: {nameOf(match.receive)}</p></div>
            <button type="button" disabled={disabled || busy} className={primaryBtn} onClick={() => onChoose(match)}>{t.propose}</button>
          </li>)}
        </ul>
        {page?.next && <button type="button" disabled={busy} className={`${primaryBtn} self-start`} onClick={() => { void load(true); }}>{busy ? t.loading : t.more}</button>}
      </div>
    </details>
  );
}

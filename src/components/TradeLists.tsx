import { useEffect, useState } from "react";
import { api, useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { useMyCards } from "../lib/myCards";
import { refreshTradeLists, setTradeList, useMyTradeLists } from "../lib/tradeLists";
import type { TradeLists } from "../lib/trades";
import type { Player } from "../lib/types";
import { wishlistUrl } from "../lib/profile";
import { pill, primaryBtn, sectionTitle } from "../lib/ui";
import { Card } from "./Card";

const S = strings({
  pt: { title: "Trocas e desejos", offered: "Disponíveis para troca", wanted: "Lista de desejos", want: "Quero esta carta", offering: "Oferecer para troca", markedWanted: "Na lista de desejos", markedOffered: "Disponível para troca", loading: "Carregando listas…", saving: "Salvando…", failed: "Não foi possível salvar ou carregar as listas.", retry: "Tentar novamente", empty: "Nenhuma carta marcada aqui.", hint: "Abra uma carta na Coleção para marcar o que procura ou oferece. As listas são públicas.", propose: "Propor troca", give: "Oferecer esta carta", more: "Mostrar mais" },
  en: { title: "Trades and wishes", offered: "Available to trade", wanted: "Wishlist", want: "I want this card", offering: "Offer for trade", markedWanted: "On wishlist", markedOffered: "Available to trade", loading: "Loading lists…", saving: "Saving…", failed: "Couldn't save or load the lists.", retry: "Try again", empty: "No cards marked here.", hint: "Open a card in Collection to mark what you want or offer. These lists are public.", propose: "Offer a trade", give: "Offer this card", more: "Show more" },
  es: { title: "Intercambios y deseos", offered: "Disponibles para intercambiar", wanted: "Lista de deseos", want: "Quiero esta carta", offering: "Ofrecer para intercambiar", markedWanted: "En la lista de deseos", markedOffered: "Disponible para intercambiar", loading: "Cargando listas…", saving: "Guardando…", failed: "No se pudieron guardar o cargar las listas.", retry: "Reintentar", empty: "No hay cartas marcadas aquí.", hint: "Abre una carta en Colección para marcar lo que buscas u ofreces. Las listas son públicas.", propose: "Proponer intercambio", give: "Ofrecer esta carta", more: "Mostrar más" },
});
const SHARE = strings({
  pt: { share: "Compartilhar lista de desejos", copied: "Link da lista copiado.", copy: "Copie o link da lista" },
  en: { share: "Share wishlist", copied: "Wishlist link copied.", copy: "Copy the wishlist link" },
  es: { share: "Compartir lista de deseos", copied: "Enlace de la lista copiado.", copy: "Copia el enlace de la lista" },
});

export function ProposeTradeButton({ onClick, disabled = false }: { onClick: () => void; disabled?: boolean }) {
  const t = useT(S);
  return <button type="button" disabled={disabled} onClick={onClick} className={primaryBtn}>{t.propose}</button>;
}

export function TradeListControls({ player }: { player: Player }) {
  const t = useT(S);
  const { me } = useData();
  const { owned } = useMyCards();
  const { lists, busy, failed: loadFailed } = useMyTradeLists();
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  if (!me || player.inactive) return null;
  const kind = owned?.has(player.id) ? "offered" : "wanted";
  const marked = lists?.[kind].includes(player.id) ?? false;
  const toggle = async () => {
    setFailed(false); setSaving(true);
    try { await setTradeList(player.id, kind, !marked); } catch { setFailed(true); } finally { setSaving(false); }
  };
  return (
    <div className="flex flex-col items-start gap-2">
      <button type="button" disabled={busy || !lists || !owned} aria-pressed={marked} onClick={toggle}
        className={`${pill(marked)} disabled:cursor-wait disabled:opacity-50`}>
        {saving ? t.saving : !lists ? t.loading : kind === "offered" ? marked ? t.markedOffered : t.offering : marked ? t.markedWanted : t.want}
      </button>
      {(loadFailed || failed) && <button type="button" onClick={() => { setFailed(false); void refreshTradeLists(); }} className={pill(false)}>{t.retry}</button>}
      {(loadFailed || failed) && <p role="alert" className="text-sm text-red-300">{t.failed}</p>}
    </div>
  );
}

export function ProfileTradeLists({ userId, handle, owner, initialWanted = false, onOpenCard, onTrade }: { userId: string; handle: string | null; owner: boolean; initialWanted?: boolean; onOpenCard: (id: string) => void; onTrade: (handle: string, requested?: string, offered?: string) => void }) {
  const t = useT(S);
  const sharing = useT(SHARE);
  const { players, me } = useData();
  const { owned } = useMyCards();
  const mine = useMyTradeLists();
  const [remote, setRemote] = useState<TradeLists>();
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [kind, setKind] = useState<keyof TradeLists>(initialWanted ? "wanted" : "offered");
  const [copied, setCopied] = useState(false);
  const [copyLink, setCopyLink] = useState<string>();
  const [limit, setLimit] = useState(12);
  useEffect(() => {
    if (owner) return;
    const controller = new AbortController();
    api.tradeLists(userId, controller.signal).then((lists) => { if (!controller.signal.aborted) setRemote(lists); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [userId, owner, revision]);
  const lists = owner ? mine.lists : remote;
  const ready = !!lists;
  useEffect(() => {
    if (initialWanted && ready) requestAnimationFrame(() => document.getElementById("trade-lists")?.scrollIntoView({ block: "start" }));
  }, [initialWanted, ready]);
  const share = async () => {
    const url = `${location.origin}${wishlistUrl(handle ?? userId)}`;
    setCopied(false); setCopyLink(undefined);
    try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopyLink(url); }
  };
  const cards = players.filter((player) => !player.inactive && lists?.[kind].includes(player.id));
  return (
    <section id="trade-lists" aria-labelledby="profile-trade-lists" className="flex scroll-mt-24 flex-col gap-5 border-t border-zinc-200/15 pt-6">
      <h2 id="profile-trade-lists" className={sectionTitle}>{t.title}</h2>
      <button type="button" className={`${pill(false)} self-start`} onClick={share}>{sharing.share}</button>
      {copied && <p role="status" className="text-sm text-emerald-300">{sharing.copied}</p>}
      {copyLink && <label className="flex flex-col gap-2 text-sm text-zinc-300">{sharing.copy}<input readOnly value={copyLink} onFocus={(event) => event.currentTarget.select()} className="min-h-11 w-full rounded-lg bg-zinc-900 p-3 text-sm text-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-100" /></label>}
      {owner && <p className="text-sm text-zinc-400">{t.hint}</p>}
      <div role="group" aria-label={t.title} className="flex flex-wrap gap-2">
        {(["offered", "wanted"] as const).map((key) => <button key={key} type="button" aria-pressed={kind === key} className={pill(kind === key)} onClick={() => { setKind(key); setLimit(12); }}>{t[key]} {lists ? `(${lists[key].length})` : ""}</button>)}
      </div>
      {(owner ? mine.failed : failed) ? <div role="alert" className="flex flex-wrap items-center gap-3"><p className="text-sm text-red-300">{t.failed}</p><button type="button" className={pill(false)} onClick={() => { if (owner) void refreshTradeLists(); else { setFailed(false); setRevision((v) => v + 1); } }}>{t.retry}</button></div>
        : !lists ? <p role="status" className="text-sm text-zinc-400">{t.loading}</p>
          : !cards.length && <p className="text-sm text-zinc-400">{t.empty}</p>}
      <ul className="flex flex-wrap justify-center gap-6 sm:justify-start">
        {cards.slice(0, limit).map((player) => <li key={player.id} className="flex flex-col items-center gap-3">
          <Card player={player} variant="medium" onOpen={() => onOpenCard(player.id)} />
          {owner ? <TradeListControls player={player} /> : me && handle && (kind === "offered" ? !owned?.has(player.id) && <ProposeTradeButton onClick={() => onTrade(handle, player.id)} />
            : owned?.has(player.id) && <button type="button" className={primaryBtn} onClick={() => onTrade(handle, undefined, player.id)}>{t.give}</button>)}
        </li>)}
      </ul>
      {cards.length > limit && <button type="button" className={`${primaryBtn} self-center`} onClick={() => setLimit((v) => v + 12)}>{t.more}</button>}
    </section>
  );
}

import { useState, type FormEvent } from "react";
import { call, useData } from "../lib/data";
import { strings, useT } from "../lib/i18n";
import { pageTitle, pill, primaryBtn } from "../lib/ui";

const field = "min-h-11 w-full px-3 py-2 rounded-xl bg-zinc-900/80 border border-zinc-200/15 text-sm text-zinc-100 placeholder:text-zinc-400 transition-colors hover:border-zinc-200/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100";

const S = strings({
  pt: {
    title: "Feedback", subtitle: "Achou um bug ou tem uma ideia? Vira uma issue pública no GitHub do projeto.", kind: "Tipo", bug: "Reportar bug", idea: "Sugerir ideia",
    titleField: "Título", message: "Mensagem", bugHint: "O que aconteceu e como reproduzir?", ideaHint: "Qual é a ideia?", anon: "Enviar anônimo",
    nick: "Seu nick (opcional)", nickLabel: "Nick", send: "Enviar", sending: "Enviando…", sent: "Enviado! Obrigado.", github: "Ver no GitHub",
  },
  en: {
    title: "Feedback", subtitle: "Found a bug or have an idea? It becomes a public issue on the project's GitHub.", kind: "Type", bug: "Report a bug", idea: "Suggest an idea",
    titleField: "Title", message: "Message", bugHint: "What happened and how can we reproduce it?", ideaHint: "What's the idea?", anon: "Send anonymously",
    nick: "Your nick (optional)", nickLabel: "Nick", send: "Send", sending: "Sending…", sent: "Sent! Thank you.", github: "View on GitHub",
  },
  es: {
    title: "Feedback", subtitle: "¿Encontraste un bug o tienes una idea? Se convierte en una issue pública en el GitHub del proyecto.", kind: "Tipo", bug: "Reportar bug", idea: "Sugerir idea",
    titleField: "Título", message: "Mensaje", bugHint: "¿Qué pasó y cómo reproducirlo?", ideaHint: "¿Cuál es la idea?", anon: "Enviar anónimo",
    nick: "Tu nick (opcional)", nickLabel: "Nick", send: "Enviar", sending: "Enviando…", sent: "¡Enviado! Gracias.", github: "Ver en GitHub",
  },
});

export function Feedback() {
  const t = useT(S);
  const { me } = useData();
  const [kind, setKind] = useState<"bug" | "idea">("bug");
  const [anon, setAnon] = useState(false);
  const [nick, setNick] = useState(me?.name ?? "");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string; url?: string } | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const website = new FormData(e.currentTarget).get("website");
    try {
      const body = await call("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, title, message, nick: anon ? "" : nick, website }),
      });
      setTitle("");
      setMessage("");
      setMsg({ ok: true, text: t.sent, url: body.url });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className={pageTitle}>{t.title}</h1>
        <p className="mt-1.5 text-xs text-zinc-400">{t.subtitle}</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="flex gap-2" role="radiogroup" aria-label={t.kind}>
          {(["bug", "idea"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={pill(kind === k)}
            >
              {k === "bug" ? t.bug : t.idea}
            </button>
          ))}
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t.titleField} aria-label={t.titleField} required minLength={5} maxLength={100} className={field} />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={kind === "bug" ? t.bugHint : t.ideaHint}
          aria-label={t.message}
          required
          minLength={10}
          maxLength={3000}
          rows={6}
          className={field}
        />
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 rounded-lg pr-2 text-sm text-zinc-300 hover:text-white">
          <input type="checkbox" className="size-5 cursor-pointer accent-zinc-100" checked={anon} onChange={(e) => setAnon(e.target.checked)} />
          {t.anon}
        </label>
        {!anon && <input value={nick} onChange={(e) => setNick(e.target.value)} placeholder={t.nick} aria-label={t.nickLabel} maxLength={40} className={field} />}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className={primaryBtn}>
            {busy ? t.sending : t.send}
          </button>
          {msg && (
            <p role="status" className={`text-xs ${msg.ok ? "text-emerald-300" : "text-red-300"}`}>
              {msg.text} {msg.url && <a href={msg.url} target="_blank" rel="noreferrer" className="underline">{t.github}</a>}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

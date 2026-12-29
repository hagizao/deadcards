import { Component, type ReactNode } from "react";
import { strings, useT } from "../lib/i18n";
import { primaryBtn } from "../lib/ui";

const S = strings({
  pt: { title: "Não deu para carregar esta parte", text: "A conexão falhou ou o site acabou de ser atualizado. Recarregue a página para tentar de novo.", reload: "Recarregar" },
  en: { title: "This part could not load", text: "The connection failed or the site was just updated. Reload the page to try again.", reload: "Reload" },
  es: { title: "No se pudo cargar esta parte", text: "Falló la conexión o el sitio se acaba de actualizar. Recarga la página para intentarlo de nuevo.", reload: "Recargar" },
});

/** Segura a falha de um pedaço baixado à parte (`lazy`): sem isto, o React desmonta o site inteiro. */
export class ErrorBoundary extends Component<{ fallback?: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export function LoadFailed() {
  const t = useT(S);
  return (
    <div role="alert" className="noir-glass mx-auto flex max-w-xl flex-col items-start gap-4 rounded-2xl p-6">
      <h2 className="font-display text-xl font-extrabold text-balance text-dl-text">{t.title}</h2>
      <p className="text-sm text-pretty text-zinc-300">{t.text}</p>
      <button type="button" onClick={() => location.reload()} className={primaryBtn}>{t.reload}</button>
    </div>
  );
}

import { PixelApple } from "./PixelApple";

/** Entrada do jogo no menu: um letreiro solto, sem caixa. "Cards" grande sobre a maçã, "Game" pequeno pendurado embaixo. */
export function GameButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  const [big, small] = label.split(" ");
  return (
    <button type="button" data-nav="idle" onClick={onClick} aria-label={label} aria-current={active ? "page" : undefined}
      className="group relative mr-3 flex h-14 shrink-0 cursor-pointer items-center pl-9 font-pixel-display whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:translate-y-0.5">
      <PixelApple className="absolute top-0 left-0 size-13 transition-transform duration-150 group-hover:-translate-y-1 group-hover:-rotate-6 motion-reduce:transition-none" />
      <span className={`relative -translate-y-1 text-pixel-title pixel-logo ${active ? "text-px-gold [--logo-shade:var(--color-px-gold-dark)]" : "text-dl-text [--logo-shade:var(--color-px-gold)]"}`}>{big}</span>
      <span className="absolute right-0 bottom-0.5 text-sm/4 text-px-soul [--logo-shade:#1f8f7a] pixel-logo">{small}</span>
    </button>
  );
}

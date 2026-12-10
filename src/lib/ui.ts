export const easeOut = [0.23, 1, 0.32, 1] as const;

const focus ="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100";

/**
 * Botão de filtro e ação secundária, sem caixa: só o texto. Ativo fica branco com uma barra embaixo;
 * o fundo aparece só no hover, para mostrar que é clicável.
 */
export const pill = (active: boolean) =>
  `min-h-11 sm:min-h-9 inline-flex items-center gap-1.5 px-3 rounded-md text-xs font-bold uppercase tracking-widest cursor-pointer transition-colors ${focus} ${
    active
      ? "text-white shadow-[inset_0_-2px_0_var(--color-dl-text)]"
      : "text-zinc-400 hover:bg-zinc-100/5 hover:text-white active:bg-zinc-100/10"
  }`;

/** Campo e select sem caixa: só uma linha embaixo, que acende no foco; o texto começa na mesma linha do rótulo (px-0). O menu do select é estilizado no index.css. */
export const field = `min-h-11 sm:min-h-9 px-0 bg-transparent border-0 border-b border-zinc-200/20 rounded-none text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors hover:border-zinc-200/45 focus:border-dl-text ${focus}`;

/** Botão redondo de seta (anterior/próximo): faixas com setas e o mês do calendário. */
export const arrowBtn = "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-zinc-900/80 text-zinc-200 transition-[background-color,opacity] hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 active:scale-95 disabled:cursor-default disabled:opacity-30";

export const primaryBtn = `min-h-11 sm:min-h-9 inline-flex items-center justify-center px-5 rounded-lg bg-dl-text text-xs font-extrabold uppercase tracking-widest text-dl-black cursor-pointer transition hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed ${focus}`;

/** Títulos levam a cor da área (lib/areas.ts) e volume (title-depth no index.css); o resto do site fica no branco. */
export const pageTitle = "font-display text-4xl font-extrabold tracking-[0.11em] text-area uppercase title-depth sm:text-5xl";
/** O título de seção leva o ornamento art déco (deco-title no index.css); o símbolo antes do texto é escolhido por seção (deco-clock, deco-eye...). */
export const sectionTitle = "deco-title font-display text-xl font-extrabold tracking-[0.11em] text-area uppercase title-depth sm:text-2xl";
/** Na Home, com várias áreas na mesma tela, o texto do título fica claro e a cor da área vai só no símbolo e na linha (--deco-c). */
export const homeTitle = "deco-title font-display text-xl font-extrabold tracking-[0.11em] text-dl-text uppercase title-depth [--deco-c:var(--color-area)] sm:text-2xl";

// Estilos de formulário do Editor (admin).
export const input = "w-full rounded-xl bg-zinc-950/80 border border-zinc-200/20 focus:border-zinc-200/70 px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none";
export const btn = "px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
export const primary = `${btn} bg-zinc-100 hover:bg-white text-zinc-950`;
export const ghost = `${btn} border border-zinc-200/20 text-zinc-300 hover:text-white bg-zinc-900/60`;
export const danger = `${btn} bg-red-600/90 hover:bg-red-500 text-white`;

/** "grand-finals-2026" -> "Grand Finals 2026" (slugs do EDL). */
export const slugName = (s: string) => s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

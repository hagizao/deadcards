/** Textos da mochila, nas três línguas. Entram em `IDLE` por text.ts. */
export type PackText = { pack: {
  title: string; open: (n: number, max: number) => string; level: (n: number) => string; room: (n: number, max: number) => string; grow: (max: number) => string; top: string;
  fresh: string; older: string; empty: string; full: string; note: string; free: string;
} };

export const PACK_TEXT: Record<"pt" | "en" | "es", PackText> = {
  pt: { pack: {
    title: "Mochila", open: (n, m) => `Abrir a mochila: ${n} de ${m} itens`, level: (n) => `Mochila nível ${n}`, room: (n, m) => `${n} de ${m} itens`, grow: (m) => `Ampliar para ${m}`, top: "Tamanho máximo",
    fresh: "Coletados nesta run", older: "Já estavam na mochila", empty: "Nada ainda. O que cair na luta entra aqui sozinho.", full: "Cheia: quando cai algo melhor, o item mais fraco vira almas sozinho.", note: "Para equipar ou deixar a troca pronta, abra o Time.", free: "Espaço livre",
  } },
  en: { pack: {
    title: "Backpack", open: (n, m) => `Open the backpack: ${n} of ${m} items`, level: (n) => `Backpack level ${n}`, room: (n, m) => `${n} of ${m} items`, grow: (m) => `Expand to ${m}`, top: "Maximum size",
    fresh: "Collected this run", older: "Already in the backpack", empty: "Nothing yet. Whatever drops in the fight goes in here on its own.", full: "Full: when something better drops, the weakest item turns into souls on its own.", note: "To equip it or set up a swap, open Team.", free: "Free space",
  } },
  es: { pack: {
    title: "Mochila", open: (n, m) => `Abrir la mochila: ${n} de ${m} objetos`, level: (n) => `Mochila nivel ${n}`, room: (n, m) => `${n} de ${m} objetos`, grow: (m) => `Ampliar a ${m}`, top: "Tamaño máximo",
    fresh: "Recogidos en esta run", older: "Ya estaban en la mochila", empty: "Nada todavía. Lo que caiga en la pelea entra aquí solo.", full: "Llena: cuando cae algo mejor, el objeto más débil se convierte en almas solo.", note: "Para equiparlo o dejar listo el cambio, abre Equipo.", free: "Espacio libre",
  } },
};

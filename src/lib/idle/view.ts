import type { CSSProperties } from "react";
import { RARITY_TIERS } from "../rarity";
import { RARITY_KEYS, type RarityKey } from "../rarityBands";
import { cosmetic, isLookSlot, seatOf, type Cosmetic, type LookSlot } from "./cosmetics";
import { onPaper } from "./furnitureArt";
import { jewel, type JewelSlot } from "./jewels";
import type { Slot } from "./items";
import type { Save } from "./save";

/** Dentro do jogo o lendário é branco pérola, e não o azul das cartas do site: é a única peça sem cor, então se acha de longe. */
export const LEGEND = "#f7f5ff";
const TIERS = RARITY_TIERS.map((r) => (r.key === "eternus" ? { ...r, c: LEGEND, hi: "#ffffff", lo: "#8d92b4" } : r));
export const rarityOf = (k: RarityKey) => TIERS.find((r) => r.key === k)!;
/** A mesma raridade pelo número, de 0 (Initiate) a 5 (Eternus). */
export const rankTier = (rank: number) => rarityOf(RARITY_KEYS[RARITY_KEYS.length - 1 - rank]);
/** Nome e cor da raridade de um cosmético. A lista de raridades vem da mais alta para a mais baixa. */
export const lookTier = (c: Cosmetic) => rankTier(c.rank);

/** O que vai no elemento de um espaço (`pixel-slot`) para ele ter a cor da raridade; o lendário ganha também o brilho, no CSS. `glow` apagado deixa só a borda. */
export const slotFrame = (c: string | undefined, on = false, glow = true) => ({
  style: { "--px-edge": on ? (c === LEGEND ? "var(--color-px-gold)" : "var(--color-dl-text)") : c, "--px-tint": glow ? c : undefined } as CSSProperties,
  "data-legend": (glow && c === LEGEND) || undefined,
});
/** Cor do nome de uma peça escrito no papel. O branco do lendário some ali, então ele leva contorno de tinta. */
export const nameOnPaper = (c: string): CSSProperties => (c === LEGEND ? { color: "#ffffff", textShadow: INKED } : { color: onPaper(c) });
const INKED = [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2], [0, 4]].map(([x, y]) => `${x}px ${y}px 0 var(--color-px-paper-ink)`).join();
/** Quantas peças lendárias a vaga veste, somando equipamento, joias e cosméticos. */
export const legendsOn = (s: Save, hero: number) => [...Object.values(s.gear[hero] ?? {}).map((i) => i?.rarity === "eternus"), ...Object.values(s.adorn?.[hero] ?? {}).map((k) => jewel(k)?.rank === 5), ...Object.values(s.worn?.[hero] ?? {}).map((k) => cosmetic(k ?? "")?.rank === 5)].filter(Boolean).length;

/** Os filtros do inventário, na ordem da tela. */
export const SHELVES = ["all", "weapon", "head", "chest", "boots", "relic", "jewel", "face"] as const;
export type Shelf = (typeof SHELVES)[number];
/** O que a grade do inventário mostra: um tipo de peça ou só um espaço de joia. */
export type Filter = Shelf | JewelSlot;
/** O filtro que mostra o que serve num espaço do herói. O chapéu fica com a cabeça, e a peça das costas, com as costas. */
export const shelfOf = (slot: Slot | LookSlot | JewelSlot): Filter => (isLookSlot(slot) ? seatOf(slot) ?? "face" : slot);

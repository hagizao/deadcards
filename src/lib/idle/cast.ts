import { getPlayerOvr, isMainCard, isRetired } from "../cards";
import { personOf } from "../cardKinds";
import type { Player } from "../types";
import { auraOf } from "./aura";
import { editionOf, wearOf } from "./edition";
import { SLOTS, setOf } from "./items";
import type { HeroSkin } from "./render";
import type { Save } from "./save";
import { shade } from "./sprites";
import { rarityOf } from "./view";

/** O elenco: quais cartas estão no time e como cada uma aparece em pixel. O jogo e a vitrine do perfil usam daqui. */
export const SEATS = ["Frontline", "Carry", "Suporte"];
/** Para que lado cada herói puxa. É só um guia para achar a carta na troca: na luta vale a posição da carta. */
const DUTY: Record<string, readonly string[]> = {
  Frontline: ["Abrams", "Apollo", "Bebop", "Billy", "Calico", "Graves", "Mo & Krill", "Rat King", "Shiv", "Silver", "Victor", "Warden", "Yamato"],
  Carry: ["Deadman Danny", "Drifter", "Grey Talon", "Haze", "Holliday", "Infernus", "Lady Geist", "Lash", "Mina", "Mirage", "Paradox", "Pocket", "Seven", "Venator", "Violet", "Vyper", "Wraith"],
  Suporte: ["Baba", "Celeste", "Dynamo", "Ivy", "Kelvin", "McGinnis", "Nurse Harrow", "Paige", "Rem", "Sinclair", "Solomon", "The Doorman", "Vindicta", "Viscous"],
};
/** A função do herói da carta. Herói novo, ainda fora da lista, segue a posição dela. */
export const dutyOf = (p: Pick<Player, "hero" | "position">): string =>
  SEATS.find((s) => DUTY[s].includes(p.hero)) ?? (SEATS.includes(p.position) ? p.position : p.position === "OffCarry" ? "Carry" : "Frontline");
const SKINS = ["#f0c39a", "#d99a6c", "#a86b45", "#7a4a32", "#f3d3b8", "#9fb8c9"];
const HAIRS = ["#2a1c1a", "#5a3420", "#a8662f", "#d9b25a", "#8c2f2a", "#e8e2da", "#3d4a78"];
const SHADOW = "#1d1d23";
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Time de saída: a melhor carta especial numa vaga (para ver o efeito dela) e o maior OVR nas outras. */
export function firstTeam(players: Player[]): string[] {
  const pool = players.filter((p) => !p.inactive && !isRetired(p)).sort((a, b) => getPlayerOvr(b) - getPlayerOvr(a));
  const star = pool.find((p) => p.special && SEATS.includes(p.position));
  const used = new Set<string>(star ? [personOf(star)] : []);
  return SEATS.map((role) => {
    if (star?.position === role) return star.id;
    const p = pool.find((c) => c.position === role && isMainCard(c) && !used.has(c.id));
    if (p) used.add(p.id);
    return p?.id ?? "";
  });
}
/**
 * A carta de cada vaga. Vaga vazia, com carta que saiu do site ou com outra carta de um jogador que já está no time fica com uma do
 * time de saída: cada jogador entra uma vez só.
 */
export function castOf(players: Player[], team: string[], starters: string[]): (Player | undefined)[] {
  const used = new Set<string>(), find = (id: string) => players.find((p) => p.id === id);
  const take = (p?: Player) => { if (!p || used.has(personOf(p))) return undefined; used.add(personOf(p)); return p; };
  const seats = SEATS.map((_, i) => take(find(team[i])));
  return seats.map((p, i) => p ?? [starters[i], ...starters].reduce<Player | undefined>((got, id) => got ?? take(find(id)), undefined));
}

/** O boneco de uma vaga: a carta, com o equipamento e os cosméticos que ela veste no jogo. */
export function skinOf(p: Player | undefined, i: number, gear: Save["gear"][number], worn: NonNullable<Save["worn"]>[number] | undefined): HeroSkin {
  // o cosmético vestido no jogo cobre a peça escolhida no Editor, e a cor escolhida lá era para aquela peça
  // o equipamento da mochila entra por baixo do cosmético, e o capacete dele também cobre o chapéu do Editor
  const kit = Object.fromEntries(SLOTS.slice(0, 4).flatMap((k) => { const it = gear[k], set = it && setOf(it); return set ? [[k, { set, rim: rarityOf(it.rarity).c }]] : []; }));
  const own = p && wearOf(p), edition = !!p?.special && !!editionOf(p.hero);
  const wear = worn || Object.keys(kit).length ? { ...own, kit, ...(kit.head && { hat: undefined }), ...(worn?.hat && { hat: worn.hat, hatColor: undefined }), ...(worn?.face && { face: worn.face, faceColor: undefined }), ...(worn?.back && { back: worn.back, backColor: undefined }) } : own;
  // vaga vazia é só uma sombra: um boneco qualquer pareceria uma carta
  if (!p) return { ring: "#3a3a42", look: { skin: SHADOW, hair: SHADOW, cloth: SHADOW, trim: "#2b2b33", role: SEATS[i], gear: { weapon: null, head: null, chest: null, boots: null } } };
  const h = hash(p.id), c1 = p?.c1 ?? "#7a7f8a", c2 = p?.c2 ?? "#cfd3da";
  return {
    hero: p?.hero, ring: shade(c1, 0.25),
    look: {
      skin: SKINS[h % SKINS.length], hair: HAIRS[(h >> 4) % HAIRS.length], cloth: p?.skin?.colors?.top ?? c1, trim: p?.skin?.colors?.detail ?? c2, role: p?.position ?? SEATS[i],
      gear: Object.fromEntries(SLOTS.slice(0, 4).map((k) => [k, gear[k] ? setOf(gear[k]) : null])), glow: gear.weapon && rarityOf(gear.weapon.rarity).c,
    },
    wear, ...(edition ? { edition } : { aura: p && auraOf(p) }),
  };
}

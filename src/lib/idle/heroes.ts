import { abrams, greyTalon, moKrill, vindicta } from "./heroes/first";
import { billy, holliday, ladyGeist, mirage, paradox, pocket, shiv, venator } from "./heroes/group1";
import { apollo, bebop, celeste, ivy, mina, rem, silver, yamato } from "./heroes/group2";
import type { HeroArt } from "./heroes/kit";

/** Os heróis do Deadlock em pixel, pelo nome da carta. O guia de cada um está em docs/idle-herois.md. */
const ART: Record<string, HeroArt> = {
  Abrams: abrams, "Grey Talon": greyTalon, "Mo & Krill": moKrill, Vindicta: vindicta,
  Mirage: mirage, Paradox: paradox, Shiv: shiv, Venator: venator, Pocket: pocket, Billy: billy, "Lady Geist": ladyGeist, Holliday: holliday,
  Ivy: ivy, Bebop: bebop, Silver: silver, Mina: mina, Celeste: celeste, Yamato: yamato, Rem: rem, Apollo: apollo,
};
/** A arte do herói da carta, ou nada se for um herói novo ainda sem desenho (aí entra o boneco genérico). */
export const artOf = (hero?: string): HeroArt | undefined => ART[hero ?? ""];
export const ART_HEROES = Object.keys(ART);

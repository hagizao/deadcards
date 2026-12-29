import { abrams, greyTalon, moKrill, vindicta } from "./heroes/first";
import { billy, holliday, ladyGeist, mirage, paradox, pocket, shiv, venator } from "./heroes/group1";
import { apollo, bebop, celeste, ivy, mina, rem, silver, yamato } from "./heroes/group2";
import { calico, drifter, infernus, lash, paige, viscous, warden, wraith } from "./heroes/group3";
import { baba, doorman, harrow, haze, kelvin, seven, violet, vyper } from "./heroes/group4";
import { danny, dynamo, graves, mcginnis, ratKing, sinclair, solomon, victor } from "./heroes/group5";
import type { HeroArt } from "./heroes/kit";

/** Os heróis do Deadlock em pixel, pelo nome da carta. O guia de cada um está em docs/idle-herois.md. */
const ART: Record<string, HeroArt> = {
  Abrams: abrams, "Grey Talon": greyTalon, "Mo & Krill": moKrill, Vindicta: vindicta,
  Mirage: mirage, Paradox: paradox, Shiv: shiv, Venator: venator, Pocket: pocket, Billy: billy, "Lady Geist": ladyGeist, Holliday: holliday,
  Ivy: ivy, Bebop: bebop, Silver: silver, Mina: mina, Celeste: celeste, Yamato: yamato, Rem: rem, Apollo: apollo,
  Calico: calico, Wraith: wraith, Lash: lash, Warden: warden, Infernus: infernus, Paige: paige, Viscous: viscous, Drifter: drifter,
  Baba: baba, Kelvin: kelvin, Vyper: vyper, "The Doorman": doorman, "Nurse Harrow": harrow, Seven: seven, Violet: violet, Haze: haze,
  Victor: victor, Sinclair: sinclair, Solomon: solomon, McGinnis: mcginnis, "Deadman Danny": danny, Dynamo: dynamo, "Rat King": ratKing, Graves: graves,
};
/** A arte do herói da carta, ou nada se for um herói novo ainda sem desenho (aí entra o boneco genérico). */
export const artOf = (hero?: string): HeroArt | undefined => ART[hero ?? ""];
export const ART_HEROES = Object.keys(ART);

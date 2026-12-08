/**
 * Heróis jogáveis do Deadlock, como estão no deadlock.wiki (página Heroes, dezembro de 2026).
 * Herói novo no jogo entra aqui; os nomes são a chave salva no banco.
 */
export const DEADLOCK_HEROES = [
  "Abrams", "Apollo", "Baba", "Bebop", "Billy", "Calico", "Celeste", "Deadman Danny", "The Doorman", "Drifter",
  "Dynamo", "Graves", "Grey Talon", "Haze", "Holliday", "Infernus", "Ivy", "Kelvin", "Lady Geist", "Lash",
  "McGinnis", "Mina", "Mirage", "Mo & Krill", "Nurse Harrow", "Paige", "Paradox", "Pocket", "Rat King", "Rem",
  "Seven", "Shiv", "Silver", "Sinclair", "Solomon", "Venator", "Victor", "Vindicta", "Violet", "Viscous",
  "Vyper", "Warden", "Wraith", "Yamato",
] as const;

/** 1 normal, 2 precisando, 3 urgente. Sem prioridade = sem pedido. */
export type NeedPriority = 1 | 2 | 3;
export const NEED_PRIORITIES: NeedPriority[] = [3, 2, 1];
export type NeededHeroes = Record<string, NeedPriority>;

export const NEEDED_HEROES_PATH = "/api/needed-heroes";
export const neededHeroPath = (hero: string) => `${NEEDED_HEROES_PATH}/${encodeURIComponent(hero)}`;

export const isDeadlockHero = (name: string): boolean => (DEADLOCK_HEROES as readonly string[]).includes(name);

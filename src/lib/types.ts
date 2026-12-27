import type { Wardrobe } from "./idle/wardrobe";
export type Stats = { MIR: number; MAC: number; SUP: number; MOV: number; POL: number; CON: number };

export type HistoryPoint = { date: string; ovr: number; base?: boolean; note?: string };

export type Frame = { style: string; c1?: string; c2?: string; pad?: number };

export type BgSettings = {
  enabled?: boolean;
  color: string;
  imageUrl?: string;
  imageOpacity: number;
  overlayOpacity: number;
  blur: number;
  size: string;
};

export type Team = {
  id: string;
  name: string;
  tag: string;
  region: string;
  logo?: string;
  bg?: BgSettings;
};

export type Player = {
  id: string;
  teamId: string;
  name: string;
  position: string;
  hero: string;
  stats: Stats;
  ovr?: number;
  c1: string;
  c2: string;
  history: HistoryPoint[];
  footer?: string;
  footerSize?: number;
  footerColor?: string;
  special?: boolean;
  specialText?: string;
  frame?: Frame;
  /** Como a carta se veste no Cards Game. */
  skin?: Wardrobe;
  variantOf?: string;
  /** Versão do mesmo jogador com outro herói que ele joga (a principal é o herói de assinatura). */
  altHero?: boolean;
  inactive?: boolean;
  /** Carta exclusiva: nunca sai em pack (só por código ou outro meio). */
  exclusive?: boolean;
  art?: ArtLayer & { credit?: ArtCredit; fg?: ArtLayer };
};

/**
 * `url`: imagem parada (o quadro que aparece nas grades). `anim`: versão animada opcional, vídeo `.mp4`/`.webm` ou `.gif`, que toca só com a carta viva.
 * `fallback`: o GIF original de um `.webm` com transparência, para Safari e iPhone, que não mostram a transparência do WebM.
 */
export type ArtLayer = { url: string; anim?: string; fallback?: string; zoom?: number; x?: number; y?: number };

export type ArtCredit = { name: string; url?: string };

export type HeroArt = { name: string; url: string; zoom: number; x: number; y: number };

export type TierBand = { key: string; min: number; max: number; bg: string; text: string };

export const HOME_FEATURED_MAX = 5;

/** Campeonato do calendário da Home: nome, descrição curta (o balão do hover) e logo. */
/** stream e watch: links padrão (transmissão oficial e watchparty do Hagizao) para cada dia novo do campeonato. */
export type Tournament = { id: string; name: string; description: string; logo?: string; stream?: string; watch?: string };
/** Um dia de campeonato: startsAt em segundos UTC; label diferencia edições ("67 EU"). */
/** brazil: um time brasileiro joga nesse dia (borda verde e amarela no calendário). stream e watch: links de assistir desse dia. */
export type ScheduleEntry = { id: string; tournamentId: string; startsAt: number; label: string; brazil: boolean; stream?: string; watch?: string };
export const TOURNAMENT_NAME_MAX = 60;
export const TOURNAMENT_DESC_MAX = 280;
export const SCHEDULE_LABEL_MAX = 24;

export type Settings = {
  tierConfig?: TierBand[];
  homeHero?: string;
  homeFeatured?: string[];
  /** Carta usada em "Como ler uma carta" na Home; sem escolha, a primeira em destaque. */
  homeGuide?: string;
};

export type AppData = {
  teams: Team[];
  players: Player[];
  heroes: Record<string, HeroArt>;
  settings: Settings;
  tournaments: Tournament[];
  schedule: ScheduleEntry[];
  /** Carta → perfil do artista que fez a arte (o @ ou o id da conta). */
  artists?: Record<string, string>;
};

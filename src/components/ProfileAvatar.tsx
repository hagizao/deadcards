import { Card } from "./Card";
import { profilePlayer, type ProfileCard } from "../lib/profile";

/** Recorte da arte na própria carta, sem aceitar outra imagem; a carta completa continua no perfil. */
export function ProfileAvatar({ name, image, card, size = 32 }: { name: string; image: string | null; card?: ProfileCard | null; size?: number }) {
  if (card) {
    const scale = size / 160;
    return <span aria-hidden="true" className="relative inline-block shrink-0 overflow-hidden rounded-lg align-middle" style={{ width: size, height: size }}>
      <span className="pointer-events-none absolute block w-[295px] origin-top-left" style={{ left: (size - 295 * scale) / 2, top: -40 * scale, transform: `scale(${scale})` }}><Card player={profilePlayer(card)} /></span>
    </span>;
  }
  return image ? <img src={image} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
    : <span aria-hidden="true" className="flex shrink-0 items-center justify-center rounded-full bg-zinc-700 text-sm font-bold text-white" style={{ width: size, height: size }}>{name.charAt(0).toUpperCase()}</span>;
}

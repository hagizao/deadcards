import type { RankTeam } from "../lib/rank";

/** Logo de um time do ranking; sem imagem, a sigla (ou o começo do nome) num quadrado. */
export function RankLogo({ team, className = "size-10" }: { team: Pick<RankTeam, "name" | "tag" | "logo">; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-900 text-[10px] font-black tracking-wider text-zinc-300 ${className}`}>
      {team.logo ? <img src={team.logo} alt="" className="size-full object-cover" /> : (team.tag || team.name.slice(0, 3) || "?").toUpperCase()}
    </span>
  );
}

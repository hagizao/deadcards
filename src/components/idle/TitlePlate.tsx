import { useT } from "../../lib/i18n";
import { titleRank, type Title } from "../../lib/idle/front";
import { IDLE } from "../../lib/idle/text";

const PLATES = [
  "bg-px-ink text-dl-text",
  "bg-px-ink text-px-gold shadow-[inset_0_-2px_0_var(--color-px-gold)]",
  "bg-px-gold text-px-ink shadow-[inset_0_-3px_0_rgb(0_0_0/0.25),inset_0_2px_0_rgb(255_255_255/0.45)]",
];

/** O título da pessoa numa placa: de papel, de latão ou de ouro, conforme o tamanho do feito. */
export function TitlePlate({ title, dim = false }: { title: Title; dim?: boolean }) {
  const rank = titleRank(title), mark = rank === 2 && <svg viewBox="0 0 5 5" aria-hidden className="size-2.5 shrink-0 fill-current" shapeRendering="crispEdges"><path d="M2 0h1v1h1v1h1v1H4v1H3v1H2V4H1V3H0V2h1V1h1z" /></svg>;
  return <span className={`flex w-fit items-center gap-2 px-2 py-0.5 font-pixel text-pixel ${PLATES[rank]} ${dim ? "opacity-60 grayscale" : ""}`}>{mark}{useT(IDLE).titles[title]}{mark}</span>;
}

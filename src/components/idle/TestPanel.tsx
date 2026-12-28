import { useT } from "../../lib/i18n";
import type { Game } from "../../lib/idle/game";
import { IDLE } from "../../lib/idle/text";
import { PixelButton } from "./pixel";

/** Atalhos para testar o jogo. Só no servidor local: o build de produção tira esta parte. */
export function TestPanel({ game }: { game: Game }) {
  const t = useT(IDLE);
  return (
    <div role="group" aria-label={t.test.title} className="flex flex-col gap-3 border-2 border-dashed border-px-apple-light bg-px-ink p-3">
      <p>{t.test.title}. <span className="text-px-dim">{t.test.note}</span></p>
      <div className="flex flex-wrap gap-3">
        <PixelButton onClick={() => game.devLevel()}>{t.test.level}</PixelButton>
        <PixelButton onClick={() => game.devPlaces()}>{t.test.places}</PixelButton>
        <PixelButton onClick={() => game.devSkip()}>{t.test.skip}</PixelButton>
        <PixelButton onClick={() => game.devUnlock()}>{t.dev.unlock}</PixelButton>
        <PixelButton onClick={() => game.devShop(1_000_000)}>{t.dev.souls}</PixelButton>
      </div>
    </div>
  );
}

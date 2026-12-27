import { useEffect, useRef, useState } from "react";
import { DOT, DRIFT, clouds, night, roofs, stars } from "../../lib/idle/backdrop";

/** Fundo da página do jogo no lugar do ritual: noite em pixel art, com nuvens que passam e estrelas que piscam. Parado com "menos movimento" e no efeito mínimo. */
export default function PixelBackdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>();
  useEffect(() => {
    // o quadro usa a altura cheia (lvh): a barra do navegador que some no celular não refaz o desenho
    const seen = new ResizeObserver(([e]) => setSize([Math.ceil(e.contentRect.width / DOT), Math.ceil(e.contentRect.height / DOT)]));
    seen.observe(ref.current!);
    return () => seen.disconnect();
  }, []);
  const [w, h] = size ?? [0, 0];
  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden bg-[#07131a]">
      {size && w > 0 && h > 0 && <>
        <Layer key={`n${w}x${h}`} draw={() => night(w, h)} />
        <Layer key={`a${w}x${h}`} draw={() => stars(w, h, 10)} />
        <Layer key={`b${w}x${h}`} draw={() => stars(w, h, 900)} className="pixel-twinkle" />
        <Layer key={`c${h}`} draw={() => clouds(h)} className="pixel-drift opacity-60" style={{ "--drift": `${-DRIFT * DOT}px` } as React.CSSProperties} />
        <Layer key={`r${w}x${h}`} draw={() => roofs(w, h)} />
        {/* véu: a cidade fica de fundo e não disputa com o palco */}
        <div className="absolute inset-0 bg-px-ink/45" />
      </>}
    </div>
  );
}

function Layer({ draw, className = "", style }: { draw: () => HTMLCanvasElement; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const paint = useRef(draw);
  useEffect(() => {
    const art = paint.current(), out = ref.current!;
    out.width = art.width; out.height = art.height;
    out.style.width = `${art.width * DOT}px`; out.style.height = `${art.height * DOT}px`;
    out.getContext("2d")!.drawImage(art, 0, 0);
  }, []);
  return <canvas ref={ref} className={`absolute top-0 left-0 max-w-none pixelated ${className}`} style={style} />;
}

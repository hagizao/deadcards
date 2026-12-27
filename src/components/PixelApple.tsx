const APPLE = [
  ".......kk....",
  "......kbkkk..",
  "..kkkkbkglk..",
  ".krrrkbkkkkk.",
  "krhhrrrrrrrdk",
  "krhrrkkkrrrdk",
  "krrrkssskrrdk",
  "krrkskkkskrdk",
  "krrrkssskrddk",
  ".krrrkkkrrdk.",
  ".kdrrrrrrddk.",
  "..kddkkkddk..",
  "...kk...kk...",
];
const PAINT: Record<string, string> = { k: "fill-px-ink", r: "fill-px-apple", d: "fill-px-apple-dark", h: "fill-px-apple-light", b: "fill-px-gold-dark", g: "fill-emerald-600", l: "fill-emerald-400", s: "fill-px-soul" };

/** A maçã amaldiçoada, símbolo do jogo: 13 por 13 pontos. */
export const PixelApple = ({ className, ...at }: { className?: string; x?: number; y?: number; width?: number; height?: number }) => (
  <svg viewBox="0 0 13 13" aria-hidden shapeRendering="crispEdges" className={className} {...at}>
    {APPLE.map((row, y) => [...row].map((c, x) => PAINT[c] && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" className={PAINT[c]} />))}
  </svg>
);

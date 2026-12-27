/** Moldura de latão do palco: vigas nos lados, uma cantoneira com pedra em cada canto e a maçã amaldiçoada no alto. Cada ponto do desenho vale 2 px. */
export const StageFrame = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    <span className="absolute inset-x-0 -top-3 h-3 [--beam:to_bottom] pixel-beam" />
    <span className="absolute inset-x-0 -bottom-3 h-3 [--beam:to_top] pixel-beam" />
    <span className="absolute inset-y-0 -left-3 w-3 [--beam:to_right] pixel-beam" />
    <span className="absolute inset-y-0 -right-3 w-3 [--beam:to_left] pixel-beam" />
    <Corner steps className="-top-4 -left-4" />
    <Corner steps className="-top-4 -right-4 -scale-x-100" />
    <Corner className="-bottom-4 -left-4 -scale-y-100" />
    <Corner className="-right-4 -bottom-4 -scale-100" />
    <Crest />
  </div>
);

const Corner = ({ className, steps }: { className: string; steps?: boolean }) => (
  <svg viewBox="0 0 22 22" shapeRendering="crispEdges" className={`absolute size-11 ${className}`}>
    {/* degraus que correm por dentro da janela; embaixo ficam as placas */}
    {steps && <>
      <path className="fill-px-ink" d="M8 8h14v2h-4v2h-4v2h-2v4h-2v4H8z" />
      <path className="fill-px-gold-dark" d="M12 8h9v1h-4v2h-4v1h-1zM8 12h4v1h-1v4H9v4H8z" />
      <path className="fill-px-gold" d="M12 8h5v1h-5zM8 12h1v5H8z" />
    </>}
    {/* cantoneira */}
    <path className="fill-px-ink" d="M2 0h9v1h1v1h1v9h-1v1h-1v1H2v-1H1v-1H0V2h1V1h1z" />
    <path className="fill-px-gold-dark" d="M2 1h9v1h1v9h-1v1H2v-1H1V2h1z" />
    <path className="fill-px-gold" d="M2 2h9v8h-1v1H2z" />
    <path className="fill-px-gold-light" d="M2 1h9v1H2zM1 2h1v9H1z" />
    <path className="fill-px-ink" d="M6 2h1v1h1v1h1v1h1v1h1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6h1V5h1V4h1V3h1z" />
    <path className="fill-teal-600" d="M6 3h1v1h1v1h1v1h1v1H9v1H8v1H7v1H6V9H5V8H4V7H3V6h1V5h1V4h1z" />
    <path className="fill-px-soul" d="M6 4h1v1h1v1H7v1H6v1H5V7H4V6h1V5h1z" />
    <path className="fill-white" d="M5 5h1v1H5z" />
  </svg>
);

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

/** A maçã com o olho aberto, presa em duas asas de latão. */
const Crest = () => (
  <svg viewBox="0 0 41 17" shapeRendering="crispEdges" className="absolute -top-7 left-1/2 h-8.5 w-20.5 -translate-x-1/2 sm:-top-9.5 sm:h-12.75 sm:w-30.75">
    <path className="fill-px-ink" d="M10 6h21v1h5v1h5v5h-5v1h-5v2H10v-2H5v-1H0V8h5V7h5z" />
    <path className="fill-px-gold-dark" d="M10 7h21v1h5v1h4v3h-4v1h-5v2H10v-2H5v-1H1V9h4V8h5z" />
    <path className="fill-px-gold" d="M10 8h21v1h5v2h-5v2H10v-2H5V9h5z" />
    <path className="fill-px-gold-light" d="M10 7h21v1H10zM5 8h5v1H5zM31 8h5v1h-5zM1 9h4v1H1zM36 9h4v1h-4z" />
    {APPLE.map((row, y) => [...row].map((c, x) => PAINT[c] && <rect key={`${x}-${y}`} x={x + 14} y={y} width="1" height="1" className={PAINT[c]} />))}
  </svg>
);

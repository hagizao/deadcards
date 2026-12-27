/** Moldura do palco: um filete de latão com um quadradinho em cada canto. Discreta de propósito: quem chama atenção é a luta. */
export const StageFrame = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0">
    <span className="absolute inset-x-0 -top-1.5 h-1.5 pixel-beam" />
    <span className="absolute inset-x-0 -bottom-1.5 h-1.5 pixel-beam" />
    <span className="absolute inset-y-0 -left-1.5 w-1.5 [--beam:to_right] pixel-beam" />
    <span className="absolute inset-y-0 -right-1.5 w-1.5 [--beam:to_right] pixel-beam" />
    {["-top-2 -left-2", "-top-2 -right-2", "-bottom-2 -left-2", "-right-2 -bottom-2"].map((at) => <span key={at} className={`absolute size-2.5 border-2 border-px-ink bg-px-gold ${at}`} />)}
  </div>
);

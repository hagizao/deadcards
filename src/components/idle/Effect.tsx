import { useId, useRef, useState } from "react";
import { useLocale, useT } from "../../lib/i18n";
import type { Cosmetic, Perks } from "../../lib/idle/cosmetics";
import { itemEffect, jewelText, perkText } from "../../lib/idle/effects";
import type { Item } from "../../lib/idle/items";
import type { Jewel } from "../../lib/idle/jewels";
import { KEYWORDS, bits, type Keyword } from "../../lib/idle/keywords";
import { IDLE } from "../../lib/idle/text";

/** Texto com o que importa em destaque, na cor de ouro, e as palavras do dicionário do jogo abrindo uma explicação. Não pode ficar dentro de um botão: cada palavra é um. */
export function Rich({ paper, children }: { /** Em cima do papel, onde o ouro não se lê. */ paper?: boolean; children: string }) {
  const words = useT(KEYWORDS);
  return <>{bits(children, words).map((b, i) => {
    const body = b.word ? <Term word={b.word} paper={paper}>{b.text}</Term> : b.text;
    return b.strong ? <strong key={i} className={`font-normal ${paper ? "text-px-apple-dark" : "text-px-gold"}`}>{body}</strong> : <span key={i}>{body}</span>;
  })}</>;
}

const GAP = 10, EDGE = 12;
/** Uma palavra do dicionário: o mouse, o foco ou o toque abrem a caixa que explica, por cima de tudo e sem sair da tela. */
export function Term({ word, paper, children }: { word: Keyword; /** Em cima do papel, onde o branco não se lê. */ paper?: boolean; children: string }) {
  const id = useId(), at = useRef<HTMLButtonElement>(null), [open, setOpen] = useState(false);
  const place = (box: HTMLSpanElement | null) => {
    if (!box || !at.current) return;
    box.showPopover();
    // a palavra pode quebrar em duas linhas: a caixa nasce da primeira
    const r = at.current.getClientRects()[0] ?? at.current.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = box, above = r.top - GAP - h;
    box.style.left = `${Math.max(EDGE, Math.min(innerWidth - w - EDGE, r.left + r.width / 2 - w / 2))}px`;
    box.style.top = `${above >= EDGE ? above : Math.max(EDGE, Math.min(innerHeight - h - EDGE, r.bottom + GAP))}px`;
  };
  return <>
    <button ref={at} type="button" aria-describedby={open ? id : undefined} onPointerEnter={(e) => { if (e.pointerType === "mouse") setOpen(true); }} onPointerLeave={(e) => { if (e.pointerType === "mouse") setOpen(false); }} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
      onClick={(e) => { e.stopPropagation(); setOpen(true); }} onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } }}
      className={`relative inline cursor-help text-left underline decoration-dotted decoration-2 underline-offset-4 before:absolute before:-inset-2 before:content-[''] ${paper ? "hover:text-px-ink" : "hover:text-white"} focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-current active:brightness-90`}>{children}</button>
    {open && <span ref={place} id={id} role="tooltip" popover="manual" className="pixel-panel pointer-events-none inset-auto m-0 w-max max-w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-1 overflow-visible px-4 py-3 text-left font-pixel text-pixel text-pretty whitespace-normal text-dl-text normal-case pixel-tan text-shadow-none open:flex"><span className="text-px-gold">{word.name}</span><span>{word.text}</span></span>}
  </>;
}

/** O que um item faz de especial, numa placa escura no meio do papel, para não passar despercebido. `legend` é o poder de uma peça lendária. */
export function Effect({ title, text, legend }: { title: string; text: string; legend?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 bg-px-ink px-3 py-2 text-dl-text">
      <p className={`flex flex-wrap items-center gap-x-2 ${legend ? "text-white" : "text-px-dim"}`}>
        <svg viewBox="0 0 7 7" aria-hidden className={`h-3.5 shrink-0 ${legend ? "fill-white" : "fill-px-gold"}`} shapeRendering="crispEdges"><path d="M3 0h1v2h1v1h2v1H5v1H4v2H3V5H2V4H0V3h2V2h1z" /></svg>
        <span className="min-w-0">{title}</span>
      </p>
      <p className="text-pretty"><Rich>{text}</Rich></p>
    </div>
  );
}

/** O efeito de um equipamento. As peças mais fracas não têm nenhum. */
export function ItemEffects({ item }: { item: Item }) {
  const e = itemEffect(useT(IDLE), useLocale(), item);
  return e && <Effect {...e} />;
}
/** O que uma joia faz. */
export function JewelEffect({ jewel: j }: { jewel: Jewel }) {
  const t = useT(IDLE), locale = useLocale(), legend = j.rank === 5;
  return <Effect title={legend ? t.effect.legend : t.effect.piece} text={jewelText(t, locale, j)} legend={legend} />;
}
/** O que um cosmético de cabeça, rosto ou costas faz. */
export function LookEffect({ look }: { look: Cosmetic }) {
  const t = useT(IDLE), locale = useLocale(), legend = look.rank === 5;
  return <Effect title={legend ? t.effect.legend : t.effect.piece} text={perkText(t, locale, look.perks)} legend={legend} />;
}
/** O que um conjunto de efeitos soma, com os números em destaque. */
export function PerkText({ perks, paper }: { perks: Perks; paper?: boolean }) {
  return <Rich paper={paper}>{perkText(useT(IDLE), useLocale(), perks)}</Rich>;
}

import { motion, type MotionStyle, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { setFlightOrigin } from "../lib/motion";
import { touch, useFxLevel, watchCard } from "../lib/perf";
import type { ArtLayer, Player } from "../lib/types";
import { getPlayerOvr, hexToRgba, teamOf, useLabel } from "../lib/cards";
import { strings, useT } from "../lib/i18n";
import { STAT_ABBR } from "../lib/statNames";
import { getCardTier, ornamentSVG, particleSpecs, rarityStyleVars, ringSVG } from "../lib/rarity";
import { useData } from "../lib/data";
import { TeamLogo3D } from "./TeamLogo3D";

type Variant = "team" | "medium" | "editor";

const S = strings({
  pt: { view: "Visualizar Carta", viewOf: (name: string) => `Visualizar carta de ${name}`, signature: "Assinatura" },
  en: { view: "View Card", viewOf: (name: string) => `View ${name}'s card`, signature: "Signature" },
  es: { view: "Ver Carta", viewOf: (name: string) => `Ver la carta de ${name}`, signature: "Firma" },
});

const STAT_ORDER = ["MIR", "MOV", "MAC", "POL", "SUP", "CON"] as const;

/**
 * `signature`: mostra a tag de herói de assinatura (onde as cartas de heróis jogados aparecem junto).
 * `calm`: carta de grade ou lista (Coleção, elencos, álbum). Fica só com as animações baratas, que a placa de vídeo faz sozinha
 * (reflexo, metal da borda, pulso e 4 partículas); moldura desenhada, partículas completas e arte animada ganham vida com o mouse em cima,
 * o foco do teclado ou, no toque, com a carta no meio da tela. Por padrão é calma a carta que abre outra (tem `onOpen`).
 */
export function Card({ player, variant = "team", onOpen, signature, calm = !!onOpen }: { player: Player; variant?: Variant; onOpen?: () => void; signature?: boolean; calm?: boolean }) {
  const { teams, settings, heroArt } = useData();
  const t = useT(S);
  const label = useLabel();
  const abbr = useT(STAT_ABBR);
  const team = teamOf(teams, player);
  const ovr = getPlayerOvr(player);
  const rk = getCardTier(player, settings.tierConfig!);
  const medium = variant === "medium";
  const editor = variant === "editor";
  const art = player.art?.url ? layer(player.art) : heroArt(player.hero);
  const fg = player.art?.url && player.art.fg?.url ? layer(player.art.fg) : null;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(useTransform(ry, [-0.5, 0.5], [9, -9]), { stiffness: 220, damping: 18 });
  const rotateY = useSpring(useTransform(rx, [-0.5, 0.5], [-11, 11]), { stiffness: 220, damping: 18 });
  const still = useReducedMotion();
  // brilho que segue o mouse: aparece ao passar o mouse e some ao sair
  const lit = useMotionValue(0);
  const glow = useSpring(lit, { stiffness: 200, damping: 26 });
  const gx = useTransform(rx, (v) => `${((v + 0.5) * 100).toFixed(1)}%`);
  const gy = useTransform(ry, (v) => `${((v + 0.5) * 100).toFixed(1)}%`);
  const root = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(false);
  const [seen, setSeen] = useState({ near: false, center: false });
  // no efeito mínimo (lib/perf.ts) nada anima sozinho: só a carta com o mouse em cima
  const fx = useFxLevel();
  const live = (hot || ((!calm || seen.center) && fx < 2)) && !still;
  // fora da tela as animações param (data-off no CSS); no toque, a carta no meio da tela fica viva
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    return watchCard(el, (s) => {
      el.toggleAttribute("data-off", !s.near);
      setSeen((o) => (o.near === s.near && o.center === s.center ? o : s));
    });
  }, []);
  // só com mouse de verdade: no toque a carta não inclina nem brilha
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rx.set((e.clientX - r.left) / r.width - 0.5);
    ry.set((e.clientY - r.top) / r.height - 0.5);
    lit.set(1);
  };
  const onLeave = () => { rx.set(0); ry.set(0); lit.set(0); setHot(false); };
  const foil = rk.lvl >= 3 || !!player.special;
  // variáveis CSS animadas pelo motion; o tipo do motion não conhece --gx/--gy
  const glare = { "--gx": gx, "--gy": gy, opacity: glow } as MotionStyle;
  const fgX = useSpring(useTransform(rx, [-0.5, 0.5], still ? [0, 0] : [-8, 8]), { stiffness: 220, damping: 18 });
  const fgY = useSpring(useTransform(ry, [-0.5, 0.5], still ? [0, 0] : [-6, 6]), { stiffness: 220, damping: 18 });

  const sizeClass = editor ? "card-size-editor" : medium ? "card-size-team-medium" : "card-size-team";
  const topPad = rk.custom ? rk.topPad || undefined : rk.lvl >= 3 ? 26 : undefined;
  const footerSize = Number.isFinite(Number(player.footerSize)) ? Number(player.footerSize) : 12;
  const footerColor = /^#[0-9a-f]{6}$/i.test(String(player.footerColor)) ? player.footerColor : "#f4f4f5";

  return (
    <motion.div
      ref={root}
      className={`rk-wrap${player.special ? " sp-card" : ""}`}
      data-rarity={rk.key}
      data-calm={live ? undefined : ""}
      style={{ ...(rarityStyleVars(rk) as CSSProperties), rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={onMove}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") setHot(true); }}
      onPointerLeave={onLeave}
      onFocus={() => setHot(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHot(false); }}
    >
      {/* sombra e brilho da raridade numa camada parada atrás da carta: desenhados uma vez, não a cada quadro das animações */}
      <div className="rk-shadow" aria-hidden="true" />
      <div className={`deadlock-card-shell ${sizeClass} group select-none`}>
        <div className="deadlock-card-inner flex flex-col justify-between p-4 sm:p-5" style={topPad ? { paddingTop: topPad } : undefined}>
          {art ? (
            <div className="hero-bg-wrap pointer-events-none absolute inset-0 overflow-hidden">
              <ArtMedia layer={art} live={live} near={seen.near} alt={player.hero} style={{ ...layerStyle(art), transform: `scale(${art.zoom / 100})` }} />
              {fg && (
                <motion.div className="absolute inset-0" style={{ x: fgX, y: fgY, scale: fg.zoom / 100, transformOrigin: `${fg.x}% ${fg.y}%` }}>
                  <ArtMedia layer={fg} live={live} near={seen.near} alt="" style={layerStyle(fg)} />
                </motion.div>
              )}
            </div>
          ) : (
            <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 30%, #3f3f46 0%, #09090b 100%)" }} />
          )}

          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `linear-gradient(180deg, ${hexToRgba(player.c2, 0)} 52%, ${hexToRgba(player.c2, 0.5)} 80%, rgba(9, 9, 11, 0.78) 100%)` }}
          />
          {rk.custom ? (
            <svg className="fr-orn" aria-hidden="true" viewBox="0 0 295 430" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: ornamentSVG(rk) }} />
          ) : (
            <svg className={`rk-ring${rk.lvl >= 3 ? " rk-ring-pulse" : ""}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ringSVG(rk) }} />
          )}
          {(rk.custom ? rk.glint : rk.lvl >= 3) && <div className="rk-glint" />}
          <Particles tierKey={rk} />
          {player.special && !rk.noSweep && <div className="sp-card-fx" />}
          <motion.div aria-hidden="true" className="card-glare" style={glare} />
          {foil && <motion.div aria-hidden="true" className="card-foil" style={glare} />}

          {/* herói de assinatura: faixa dourada na diagonal do canto superior direito */}
          {signature && <div className="sig-ribbon"><span>{t.signature}</span></div>}

          <div className="relative z-10 flex items-start justify-between gap-2">
            {/* data-zone: áreas que a abertura de pack nunca pode mostrar antes da hora */}
            <div data-zone="ovr" className="flex flex-col items-start">
              <span data-ovr className={`${editor ? "text-6xl" : medium ? "text-4xl" : "text-5xl"} leading-none font-black text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]`}>{ovr}</span>
              <span className="mt-1.5 rounded-sm border border-white/25 bg-black/65 px-2 py-0.5 text-[10px] font-extrabold tracking-widest text-zinc-100 uppercase">
                {label(player.position || "Flex")}
              </span>
              {team.logo ? (
                <div className="mt-1.5"><TeamLogo3D team={team} className={editor ? "size-12" : "size-10"} radius={8} /></div>
              ) : (
                <span className="mt-1.5 rounded-sm border border-white/35 bg-white/20 px-2 py-0.5 text-[10px] font-black tracking-widest text-white uppercase">{team.tag || "FA"}</span>
              )}
            </div>
          </div>

          <div className={`relative z-10 mt-auto ${medium ? "pb-5" : editor ? "pb-9" : "pb-8"}`}>
            <div data-zone="name" className={`mb-2 border-b border-zinc-200/45 pb-1.5 text-center ${medium ? "" : "mx-2"}`}>
              <h3 className={`${editor ? "text-2xl" : medium ? "text-lg" : "text-xl"} truncate font-black tracking-[0.12em] text-white uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]`}>
                {player.name}
              </h3>
            </div>
            {!medium && (
              <div className={`grid grid-cols-2 gap-x-5 ${editor ? "px-5" : "px-4"} card-txt-shadow gap-y-1.5 py-1`}>
                {STAT_ORDER.map((k) => (
                  <div key={k} data-stat={k} className="flex items-center justify-between leading-none">
                    <span className={`${editor ? "text-base" : "text-sm"} font-extrabold tracking-wider text-zinc-200`}>{abbr[k]}</span>
                    <span className={`${editor ? "text-xl" : "text-lg"} font-black text-white`}>{player.stats[k]}</span>
                  </div>
                ))}
              </div>
            )}
            <div
              className={`text-center ${medium ? "mt-2" : "mt-3"} leading-tight font-black uppercase`}
              style={{ fontSize: medium ? Math.round(footerSize * 0.85) : footerSize, letterSpacing: "0.2em", color: footerColor, textShadow: "0 1px 6px rgba(0,0,0,0.95)" }}
            >
              {player.footer ?? "Cardslock"}
            </div>
          </div>

          {onOpen && (
            <button type="button" className="card-hover-overlay border-0" onClick={() => { setFlightOrigin(player.id, root.current); onOpen(); }} aria-label={t.viewOf(player.name)}>
              <span className={`card-hover-cta w-full ${medium ? "max-w-[170px]" : "max-w-[215px]"} rounded-xl bg-zinc-100 px-4 py-2.5 text-xs font-extrabold tracking-wider text-zinc-950 uppercase shadow-[0_0_24px_rgba(255,255,255,0.4)]`}>
                {t.view}
              </span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

const layer = (l: ArtLayer) => ({ url: l.url, anim: l.anim, fallback: l.fallback, zoom: l.zoom ?? 100, x: l.x ?? 50, y: l.y ?? 50 });

// Safari e todo navegador do iPhone (WebKit) tocam WebM sem a transparência: neles a camada usa o GIF guardado (`fallback`)
const webkit = typeof navigator !== "undefined" && /AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent);

/**
 * Arte da carta. `url` é sempre uma imagem parada; `anim` (vídeo MP4/WebM ou GIF) é a versão animada, que só toca com a carta viva.
 * O quadro parado fica embaixo do vídeo: cobre o carregamento e é o que sai na imagem exportada da carta.
 * Perto da tela (`near`) o vídeo só lê o cabeçalho; baixa inteiro quando a carta ganha vida. No toque, nem o cabeçalho antes disso.
 */
function ArtMedia({ layer: l, live, near, alt, style }: { layer: Pick<ArtLayer, "url" | "anim" | "fallback">; live: boolean; near: boolean; alt: string; style: CSSProperties }) {
  const video = useRef<HTMLVideoElement>(null);
  const anim = webkit && l.fallback && /\.webm$/i.test(l.anim ?? "") ? l.fallback : l.anim;
  const isVideo = !!anim && /\.(mp4|webm)$/i.test(anim);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (live) v.play().catch(() => {});
    else v.pause();
  }, [live, anim]);
  return (
    <>
      <img src={live && anim && !isVideo ? anim : l.url} alt={alt} draggable={false} decoding="async" style={style} />
      {isVideo && <video ref={video} src={anim} muted loop playsInline preload={live ? "auto" : near && !touch ? "metadata" : "none"} aria-hidden="true" style={{ ...style, opacity: live ? 1 : 0, transition: "opacity 0.2s ease" }} />}
    </>
  );
}

const layerStyle = (l: { zoom: number; x: number; y: number }): CSSProperties => ({
  position: "absolute", inset: 0, width: "100%", height: "100%", maxWidth: "none", objectFit: "cover",
  objectPosition: `${l.x}% ${l.y}%`, transformOrigin: `${l.x}% ${l.y}%`, filter: "contrast(1.08) saturate(1.12)", userSelect: "none",
});

function Particles({ tierKey }: { tierKey: ReturnType<typeof getCardTier> }) {
  const specs = particleSpecs(tierKey);
  if (!specs.length) return null;
  const f = (n: number) => n.toFixed(2);
  return (
    <div className="rk-particles" aria-hidden="true">
      {specs.map((sp, i) => (
        <span
          key={i}
          className={sp.type === "rise" ? "rk-p" : sp.type === "twinkle" ? "rk-tw" : "rk-streak"}
          style={{ "--x": `${f(sp.x)}%`, "--y": `${f(sp.y)}%`, "--s": `${f(sp.s)}px`, "--d": `${f(sp.d)}s`, "--dl": `${f(sp.dl)}s`, "--dx": `${f(sp.dx)}px`, "--po": f(sp.po), "--pc": sp.color } as CSSProperties}
        />
      ))}
    </div>
  );
}

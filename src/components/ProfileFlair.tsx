import { useCallback, useMemo, useRef, type ReactNode } from "react";
import { useData } from "../lib/data";
import { useLocale, useT } from "../lib/i18n";
import { useFxLevel } from "../lib/perf";
import { castOf, firstTeam, skinOf } from "../lib/idle/cast";
import { halo, sceneTurn } from "../lib/idle/edition";
import type { CardFx, CardMount, PhotoFrame } from "../lib/idle/flair";
import { FRAME_PAD, drawBg, drawFrame, drawFx, drawFxFront } from "../lib/idle/flairArt";
import { drawMount, type Outline } from "../lib/idle/flairMount";
import type { AnyBg, Showcase, Title } from "../lib/idle/front";
import { PLACES, spotLabel, spotOf, type SceneKey } from "../lib/idle/places";
import { glow, type HeroSkin } from "../lib/idle/render";
import { artOf } from "../lib/idle/heroes";
import { artSprite, heroSprite } from "../lib/idle/sprites";
import { IDLE } from "../lib/idle/text";
import { PixelButton } from "./idle/pixel";
import { TitlePlate } from "./idle/TitlePlate";
import { usePixelScene, type SceneBox } from "./idle/usePixelScene";

/** O que a pessoa montou no Cards Game, na página de perfil. Carregado à parte: quem não joga não baixa os desenhos. */

type Draw = (g: CanvasRenderingContext2D, box: SceneBox, t: number, calm: boolean) => void;
/** Pixels da página por ponto do desenho. */
const DOT = 3;
/** Sobra em volta da carta, em pontos: a moldura precisa de mais que o efeito. */
const GAP = { fx: 13, mount: 20 };
function Scene({ draw, className = "" }: { draw: Draw; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null), { box } = usePixelScene(ref, 0, DOT, draw);
  return <canvas ref={ref} aria-hidden width={box?.w} height={box?.h} className={`block size-full pixelated ${className}`} />;
}

/** O fundo escolhido ocupa a tela inteira, no lugar do fundo do site (que nem é montado). O véu escuro mantém o texto legível. */
export function ProfileBackdrop({ bg }: { bg: AnyBg }) {
  const ref = useRef<HTMLCanvasElement>(null), still = useFxLevel() >= 2;
  const draw = useCallback<Draw>((g, box, t, calm) => drawBg(g, box.w, box.h, calm || still ? 6 : t, bg), [bg, still]);
  // o Maelstrom é calculado ponto a ponto e pede pontos menores que os dos cenários desenhados
  const { box } = usePixelScene(ref, bg === "maelstrom" ? 270 : 172, 1, draw, still, 80);
  return (
    // a altura é a cheia (lvh): a barra do navegador que some no celular não refaz o desenho
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh overflow-hidden bg-zinc-950">
      <canvas ref={ref} width={box?.w} height={box?.h} className="block size-full pixelated" />
      <div className={`absolute inset-0 ${bg === "maelstrom" ? "bg-zinc-950/30" : "bg-zinc-950/50"}`} />
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_45%,rgb(0_0_0/0.6)_100%)]" />
    </div>
  );
}
/** O efeito e a moldura em volta da carta, em duas camadas: uma atrás e outra, com pouca coisa, por cima da borda. As duas seguem o contorno da carta (`outline`). O pai precisa de `relative isolate`. */
export function ProfileCardDress({ fx, mount, outline }: { fx?: CardFx; mount?: CardMount; outline: Outline }) {
  const gap = mount ? GAP.mount : GAP.fx, inset = mount ? "-inset-15" : "-inset-10";
  const back = useCallback<Draw>((g, box, t, calm) => { const at = calm ? 2 : t; g.clearRect(0, 0, box.w, box.h); if (fx) drawFx(g, box.w, box.h, at, fx, gap, outline); if (mount) drawMount(g, box.w, box.h, at, mount, gap, false, outline); }, [fx, mount, gap, outline]);
  const over = useCallback<Draw>((g, box, t, calm) => { const at = calm ? 2 : t; g.clearRect(0, 0, box.w, box.h); if (mount) drawMount(g, box.w, box.h, at, mount, gap, true, outline); if (fx) drawFxFront(g, box.w, box.h, at, fx, gap, outline); }, [fx, mount, gap, outline]);
  return <><span aria-hidden className={`pointer-events-none absolute -z-10 ${inset}`}><Scene draw={back} /></span><span aria-hidden className={`pointer-events-none absolute z-10 ${inset}`}><Scene draw={over} /></span></>;
}
/** A foto com a moldura em pixel por cima da borda dela. */
export function ProfileFrame({ frame, children }: { frame: PhotoFrame; children: ReactNode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useCallback<Draw>((g, box, t, calm) => { g.clearRect(0, 0, box.w, box.h); drawFrame(g, box.w - FRAME_PAD * 2, frame, calm ? 0.5 : t); }, [frame]);
  const { box } = usePixelScene(ref, 0, 2, draw);
  return <div className="relative flex size-32 shrink-0 items-center justify-center">{children}<span aria-hidden className="pointer-events-none absolute inset-0"><canvas ref={ref} width={box?.w} height={box?.h} className="block size-full pixelated" /></span></div>;
}
export function ProfileTitle({ title }: { title: Title }) {
  return <p><TitlePlate title={title} /></p>;
}

/** A vitrine: o time no lugar mais longe a que chegou e, ao lado, os números. Sem jogo, só quem é dono da página vê o convite. */
export function ProfileShowcase({ show, owner, onPlay, onEdit }: { show: Showcase | null; owner: boolean; onPlay: () => void; onEdit: () => void }) {
  const t = useT(IDLE), w = t.show, locale = useLocale(), { players } = useData();
  const skins = useMemo(() => (show ? castOf(players, show.team, firstTeam(players)).map((p, i) => skinOf(p, i, show.gear[i] ?? {}, show.worn?.[i])) : []), [players, show]);
  if (!show && !owner) return null;
  const spot = show && spotOf(show.far), scene = spot ? PLACES[spot.place].scene : null;
  return (
    <section id="profile-game" aria-labelledby="profile-game-title" className="flex scroll-mt-24 flex-col gap-4 border-t border-zinc-200/15 pt-6">
      <h2 id="profile-game-title" className="font-display text-lg font-black text-area title-depth">{w.title}</h2>
      {show && spot && scene ? (
        <div className="pixel-panel grid font-pixel text-pixel text-dl-text md:grid-cols-[minmax(0,3fr)_minmax(16rem,2fr)]">
          <TeamScene scene={scene} skins={skins} label={w.scene(t.scenes[scene])} />
          <div className="flex min-w-0 flex-col gap-4 p-5">
            <div className="flex flex-col gap-1">
              <p className="text-px-gold">{t.scenes[scene]}</p>
              <p>{w.record}: <span className="text-px-gold">{spotLabel(show.far)}</span></p>
              <p>{w.level}: <span className="text-px-gold">{show.level}</span></p>
            </div>
            {show.marks.length > 0 && <dl className="flex flex-col gap-1 border-t-2 border-px-rim pt-3">{show.marks.map((m) => <div key={m.key} className="flex justify-between gap-4"><dt className="text-px-dim">{t.marks[m.key]}</dt><dd>{m.value.toLocaleString(locale)}</dd></div>)}</dl>}
            <div className="mt-auto flex flex-wrap gap-4 pt-1">
              <PixelButton gold onClick={onPlay}>{w.play}</PixelButton>
              {owner && <PixelButton onClick={onEdit}>{w.edit}</PixelButton>}
            </div>
          </div>
        </div>
      ) : (
        <div className="pixel-panel flex flex-col items-start gap-3 p-5 font-pixel text-pixel text-dl-text">
          <h3 className="text-px-gold">{w.invite}</h3>
          <p className="max-w-3xl text-pretty">{w.inviteText}</p>
          <PixelButton gold onClick={onPlay}>{w.start}</PixelButton>
        </div>
      )}
    </section>
  );
}

function TeamScene({ scene, skins, label }: { scene: SceneKey; skins: HeroSkin[]; label: string }) {
  const draw = useCallback<Draw>((g, box, time, calm) => {
    const t = calm ? 0 : time, floor = box.h - 24, mid = Math.round(box.w / 2), step = Math.min(44, Math.round(box.w / 3.6));
    drawBg(g, box.w, box.h, t, scene);
    // o primeiro da fila fica à frente, no meio; os cenários das cartas especiais entram antes de todos os bonecos
    const stood = [[1, -step, 0], [2, step, 0], [0, 0, 8]].map(([i, dx, dy]) => {
      const skin = skins[i], x = mid + dx, y = floor + dy, art = artOf(skin.hero), wide = art?.wide ?? 10, tall = art?.tall ?? 36;
      const around = halo(g, glow, skin, x, y, tall, wide, t + i * 3, 1, 0, sceneTurn(skins, i, t || 3));
      around.back();
      return { i, skin, x, y, art, wide, around };
    });
    stood.forEach(({ i, skin, x, y, art, wide, around }) => {
      g.globalAlpha = 0.45; g.fillStyle = "#000"; g.fillRect(x - wide, y - 1, wide * 2, 3); g.fillRect(x - wide + 3, y - 2, wide * 2 - 6, 5); g.globalAlpha = 1;
      const spr = art && skin.hero ? artSprite(skin.hero, "idle", Math.floor(t * 4 + i * 1.3) % 4, skin.wear) : heroSprite(skin.look, "idle", Math.floor(t * 2.4 + i * 0.5));
      g.drawImage(spr.img, x - spr.fx, y - spr.fy);
      around.front(art && spr);
    });
  }, [scene, skins]);
  return <div role="img" aria-label={label} className="relative h-84 overflow-hidden"><Scene draw={draw} /></div>;
}

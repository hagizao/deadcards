import { useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { drawAura } from "../lib/idle/aura";
import { artOf } from "../lib/idle/heroes";
import type { ArtPose } from "../lib/idle/heroes/kit";
import { glow } from "../lib/idle/render";
import { sceneArt } from "../lib/idle/scenes";
import { artSprite, canvas, partsOf } from "../lib/idle/sprites";
import { AURAS, BACKS, FACES, GEAR, HATS, PARTS, auraOf, type Part, type Wardrobe as Wear } from "../lib/idle/wardrobe";
import type { Player } from "../lib/types";

/** Armário do Editor: veste o boneco da carta no Cards Game, com a prévia mexendo ao lado. */

const PART_NAMES: Record<Part, string> = { top: "Roupa de cima", sleeves: "Mangas", legs: "Calça ou saia", shoes: "Calçado", detail: "Detalhes", hair: "Cabelo", hat: "Chapéu ou rosto", skin: "Pele ou corpo" };
const HAT_NAMES: Record<(typeof HATS)[number], string> = { cap: "Boné", tophat: "Cartola", witch: "Chapéu de bruxa", crown: "Coroa", horns: "Chifres", halo: "Auréola", phones: "Fone" };
const FACE_NAMES: Record<(typeof FACES)[number], string> = { shades: "Óculos escuros", mask: "Máscara", visor: "Visor" };
const BACK_NAMES: Record<(typeof BACKS)[number], string> = { cape: "Capa", scarf: "Cachecol", wings: "Asas" };
const AURA_NAMES: Record<(typeof AURAS)[number], string> = { glow: "Brilho", sparks: "Fagulhas", orbit: "Órbita", storm: "Raios", circuit: "Circuito", smoke: "Névoa", souls: "Almas", ritual: "Círculo ritual", fire: "Chamas", flakes: "Flocos" };
const POSES = [["idle", "Parado"], ["run", "Correndo"], ["attack", "Ataque"], ["special", "Especial"]] as const;
/** Pontos do palco na prévia: o boneco maior, o Mo & Krill, cabe com folga para a aura. */
const W = 144, H = 100, FOOT = 86, FLOOR = 148;

/** Que quadro mostrar em cada instante; ataque e especial descansam um pouco antes de repetir. */
function poseAt(hero: string, pose: ArtPose, t: number) {
  const art = artOf(hero)!;
  if (pose === "run") return { pose, f: Math.floor(t * 11) % 6, x: 0, y: 0 };
  const move = pose === "attack" ? art.attack : pose === "special" ? art.special : undefined, now = move ? t % (move.time + 0.7) : t;
  if (!move || now >= move.time) return { pose: "idle" as const, f: Math.floor(t * 4) % 4, x: 0, y: 0 };
  const off = pose === "special" ? art.travel?.(now, 26) : undefined;
  return { pose, f: Math.min(move.frames - 1, Math.floor((now / move.time) * move.frames)), x: off?.x ?? 0, y: off?.y ?? 0 };
}

function Preview({ card, pose }: { card: Player; pose: ArtPose }) {
  const ref = useRef<HTMLCanvasElement>(null), live = useRef({ card, pose });
  const still = !!useReducedMotion();
  useEffect(() => { live.current = { card, pose }; }, [card, pose]);
  useEffect(() => {
    const out = ref.current?.getContext("2d");
    if (!out) return;
    const { c, g } = canvas(W, H);
    let raf = 0, from = performance.now(), last = live.current.pose;
    const loop = (now: number) => {
      const { card: { hero, skin, special }, pose: p } = live.current, art = artOf(hero);
      if (last !== p) { last = p; from = now; }
      const t = Math.max(0, now - from) / 1000;
      if (art) {
        const step = poseAt(hero, p, still ? 0 : t), x = Math.round(W * 0.42 + step.x), y = Math.round(FOOT - step.y), aura = auraOf({ hero, skin, special });
        const walk = p === "run" && !still ? t * 62 : 0;
        for (const l of sceneArt("sewer").layers) { const off = Math.floor(walk * l.speed) % l.img.width; for (let u = -off - 40; u < W; u += l.img.width) g.drawImage(l.img, u, FOOT - FLOOR); }
        g.fillStyle = "rgb(0 0 0 / 0.42)"; g.fillRect(x - art.wide, FOOT - 1, art.wide * 2, 3); g.fillRect(x - art.wide + 3, FOOT - 2, art.wide * 2 - 6, 5);
        const s = artSprite(hero, step.pose, step.f, skin), halo = (front: boolean) => { if (aura) drawAura(g, glow, aura, x, y, art.tall, art.wide, still ? 1 : now / 1000, front); };
        halo(false); g.drawImage(s.img, x - s.fx, y - s.fy); halo(true);
        out.imageSmoothingEnabled = false; out.drawImage(c, 0, 0, W * 3, H * 3);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [still]);
  return <canvas ref={ref} width={W * 3} height={H * 3} role="img" aria-label={`${card.hero} no jogo, como esta carta aparece`} className="block w-full rounded-xl bg-zinc-950 pixelated" />;
}

const pick = "min-h-11 cursor-pointer rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:opacity-80 sm:min-h-9";
const tone = (on: boolean) => (on ? "bg-zinc-100 text-zinc-950" : "bg-zinc-800/70 text-zinc-200 hover:bg-zinc-700/80");
const Pick = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => <button type="button" aria-pressed={on} onClick={onClick} className={`${pick} ${tone(on)}`}>{children}</button>;

/** Cor com o nome ao lado. Trocada, ganha um botão para voltar à original. */
function Color({ label, value, base, onChange }: { label: string; value?: string; base: string; onChange: (v: string | undefined) => void }) {
  return (
    <div className="flex min-h-11 items-center gap-3">
      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm text-zinc-200">
        <input type="color" value={value ?? base} onChange={(e) => onChange(e.target.value)} className="size-10 shrink-0 cursor-pointer rounded-lg bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" />
        <span className="truncate">{label}</span>
      </label>
      {value && <button type="button" aria-label={`Voltar à cor original: ${label}`} title="Voltar à cor original" onClick={() => onChange(undefined)} className={`${pick} ${tone(false)}`}>Original</button>}
    </div>
  );
}

function Choice<K extends string>({ title, names, value, color, base, onPick, onColor }: { title: string; names: Record<K, string>; value?: K; color?: string; base?: string; onPick: (k: K | undefined) => void; onColor: (v: string | undefined) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-bold text-zinc-100">{title}</legend>
      <div className="flex flex-wrap gap-2">
        <Pick on={!value} onClick={() => onPick(undefined)}>Nada</Pick>
        {(Object.keys(names) as K[]).map((k) => <Pick key={k} on={value === k} onClick={() => onPick(k)}>{names[k]}</Pick>)}
      </div>
      {value && base && <Color label={`Cor: ${names[value].toLowerCase()}`} value={color} base={base} onChange={onColor} />}
    </fieldset>
  );
}

export default function Wardrobe({ card, onChange }: { card: Player; onChange: (skin: Wear | undefined) => void }) {
  const skin = card.skin ?? {}, [pose, setPose] = useState<ArtPose>("idle");
  const parts = useMemo(() => partsOf(card.hero), [card.hero]);
  if (!artOf(card.hero)) return <p className="text-sm text-zinc-300">Este herói ainda não tem boneco no jogo. Quando ele for desenhado, o armário aparece aqui.</p>;
  const set = (patch: Partial<Wear>) => {
    const next = Object.fromEntries(Object.entries({ ...skin, ...patch }).filter(([, v]) => v !== undefined && !(typeof v === "object" && !Object.keys(v).length))) as Wear;
    onChange(Object.keys(next).length ? next : undefined);
  };
  const dye = (part: Part, v: string | undefined) => { const colors = { ...skin.colors, [part]: v }; if (!v) delete colors[part]; set({ colors }); };
  const clothes = (colors: Partial<Record<Part, string>>) => set({ colors: { ...skin.colors, ...Object.fromEntries(Object.entries(colors).filter(([k]) => parts[k as Part])) } });
  const own = auraOf({ hero: card.hero })!, aura = auraOf(card);
  return (
    <div className="@container">
    <div className="grid gap-6 @3xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3 @3xl:sticky @3xl:top-28 @3xl:self-start">
        <Preview card={card} pose={pose} />
        <div role="group" aria-label="Movimento da prévia" className="flex flex-wrap gap-2">{POSES.map(([k, name]) => <Pick key={k} on={pose === k} onClick={() => setPose(k)}>{name}</Pick>)}</div>
        <button type="button" disabled={!card.skin} onClick={() => onChange(undefined)} className={`${pick} ${tone(false)} self-start disabled:cursor-not-allowed disabled:opacity-40`}>Voltar tudo ao original</button>
      </div>
      <div className="flex flex-col gap-6">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold text-zinc-100">Cores</legend>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={`${pick} ${tone(false)}`} onClick={() => clothes({ top: "#24222c", sleeves: "#24222c", legs: "#1c1a22", shoes: "#15131a" })}>Roupa toda preta</button>
            <button type="button" className={`${pick} ${tone(false)}`} onClick={() => clothes({ top: "#e8e6ee", sleeves: "#e8e6ee", legs: "#cfccd8", shoes: "#b8b4c4" })}>Roupa toda branca</button>
            <button type="button" className={`${pick} ${tone(false)}`} onClick={() => clothes({ top: card.c1, sleeves: card.c1, legs: card.c2, detail: card.c2 })}>Cores da carta</button>
          </div>
          <div className="grid gap-x-6 @md:grid-cols-2">
            {PARTS.filter((p) => parts[p]).map((p) => <Color key={p} label={PART_NAMES[p]} value={skin.colors?.[p]} base={parts[p]!} onChange={(v) => dye(p, v)} />)}
          </div>
        </fieldset>
        <Choice title="Cabeça" names={HAT_NAMES} value={skin.hat} color={skin.hatColor} base={skin.hat && GEAR[skin.hat]} onPick={(hat) => set({ hat, hatColor: undefined })} onColor={(hatColor) => set({ hatColor })} />
        <Choice title="Rosto" names={FACE_NAMES} value={skin.face} color={skin.faceColor} base={skin.face && GEAR[skin.face]} onPick={(face) => set({ face, faceColor: undefined })} onColor={(faceColor) => set({ faceColor })} />
        <Choice title="Costas" names={BACK_NAMES} value={skin.back} color={skin.backColor} base={skin.back && GEAR[skin.back]} onPick={(back) => set({ back, backColor: undefined })} onColor={(backColor) => set({ backColor })} />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-bold text-zinc-100">Aura</legend>
          <div className="flex flex-wrap gap-2">
            <Pick on={!skin.aura} onClick={() => set({ aura: undefined })}>Do herói ({AURA_NAMES[own.kind].toLowerCase()})</Pick>
            <Pick on={skin.aura === "none"} onClick={() => set({ aura: "none", auraColor: undefined, auraColor2: undefined })}>Nenhuma</Pick>
            {AURAS.map((k) => <Pick key={k} on={skin.aura === k} onClick={() => set({ aura: k })}>{AURA_NAMES[k]}</Pick>)}
          </div>
          {aura && (
            <div className="grid gap-x-6 @md:grid-cols-2">
              <Color label="Cor da aura" value={skin.auraColor} base={own.c1} onChange={(auraColor) => set({ auraColor })} />
              <Color label="Segunda cor" value={skin.auraColor2} base={own.c2} onChange={(auraColor2) => set({ auraColor2 })} />
            </div>
          )}
          {aura?.soft && <p className="text-xs text-zinc-400">Em carta comum, a aura do herói aparece mais fraca. Escolha uma da lista para ela aparecer inteira.</p>}
        </fieldset>
      </div>
    </div>
    </div>
  );
}

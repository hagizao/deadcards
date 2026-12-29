import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "../../lib/i18n";
import { drawAstral } from "../../lib/idle/furnitureArt";
import { IDLE } from "../../lib/idle/text";
import { ARM_COLOR, ARM_KEYS, TREE, barrier, treeNode, type Arm } from "../../lib/idle/tree";
import { REACH, nodeArt, nodeSize, treeMap } from "../../lib/idle/treeArt";
import { Texture } from "./Texture";
import type { SceneBox } from "./usePixelScene";

const astral = (g: CanvasRenderingContext2D, box: SceneBox) => drawAstral(g, box.w, box.h);
const turnOf = (arm: Arm) => ((-90 + ARM_KEYS.indexOf(arm) * 60) * Math.PI) / 180;
/** Um ponto do braço, a tantos px do meio do mapa. */
const along = (arm: Arm, out: number) => ({ x: Math.cos(turnOf(arm)) * out, y: Math.sin(turnOf(arm)) * out });

/** Passeio pela árvore de verdade: mostra ela inteira, passa pelas pontas e chega perto da maçã, onde a pessoa escolhe por qual galho começar. */
export function TreeTour({ touring, calm, picked, onArrive, onPick }: { touring: boolean; calm: boolean; picked: Arm | null; onArrive: () => void; onPick: (arm: Arm) => void }) {
  const t = useT(IDLE), box = useRef<HTMLDivElement>(null), world = useRef<HTMLDivElement>(null), wood = useRef<HTMLCanvasElement>(null), arrive = useRef(onArrive);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const tree = useMemo(() => (picked ? [`${picked}-root`] : []), [picked]);
  useEffect(() => { arrive.current = onArrive; }, [onArrive]);
  useEffect(() => {
    const el = box.current!, fit = () => setSize((s) => (s?.w === el.clientWidth && s.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight })), watch = new ResizeObserver(fit);
    watch.observe(el);
    fit();
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    const art = treeMap(tree), out = wood.current!;
    out.width = art.width; out.height = art.height;
    out.getContext("2d")!.drawImage(art, 0, 0);
  }, [tree]);

  useEffect(() => {
    const el = world.current;
    if (!el || !size?.w) return;
    const small = Math.min(size.w, size.h), pose = ({ x, y }: { x: number; y: number }, k: number) => `translate(${size.w / 2 - x * k}px, ${size.h / 2 - y * k}px) scale(${k})`;
    const middle = { x: 0, y: 0 }, near = Math.min(1, small / 500), whole = pose(middle, small / (REACH * 2 + 60)), close = Math.max(0.6, near * 0.85);
    // escolhido o galho, a vista recua até caber ele inteiro
    const rest = picked ? pose(along(picked, 470), Math.min(0.75, small / 800)) : pose(middle, near), before = getComputedStyle(el).transform;
    el.style.setProperty("--label", String(1 / near));
    el.style.transform = rest;
    if (touring && calm) arrive.current();
    if (calm) return;
    const move = touring
      ? el.animate([{ transform: whole, offset: 0 }, { transform: whole, offset: 0.16 }, { transform: pose(along("MIR", 600), close), offset: 0.42 }, { transform: pose(along("MOV", 600), close), offset: 0.6 }, { transform: pose(along("CON", 600), close), offset: 0.78 }, { transform: rest, offset: 1 }].map((f) => ({ ...f, easing: "ease-in-out" })), 6500)
      : before === "none" ? null : el.animate([{ transform: before }, { transform: rest }], { duration: 700, easing: "ease-in-out" });
    if (move && touring) move.onfinish = () => arrive.current();
    return () => move?.cancel();
  }, [size, touring, picked, calm]);

  return (
    <div ref={box} role="group" aria-label={t.tree.map} className="relative isolate size-full overflow-hidden select-none">
      <Texture still draw={astral} />
      <div ref={world} className="absolute top-0 left-0 size-0 origin-top-left">
        <canvas ref={wood} aria-hidden className="absolute max-w-none pixelated" style={{ left: -REACH, top: -REACH, width: REACH * 2, height: REACH * 2 }} />
        {TREE.map((n) => {
          const why = barrier(tree, n, tree.length + 1), side = nodeSize(n.kind);
          return <img key={n.id} src={nodeArt(n, why === "owned" ? "on" : why === null ? "ready" : "off")} alt="" draggable={false} className="absolute max-w-none -translate-1/2 pixelated" style={{ left: n.x, top: n.y, width: side, height: side }} />;
        })}
        {!touring && !picked && ARM_KEYS.map((arm) => {
          const root = treeNode(`${arm}-root`)!, side = nodeSize(root.kind);
          return (
            <button key={arm} type="button" onClick={() => onPick(arm)} aria-label={`${t.arms[arm]}: ${t.small[Object.keys(root.perks)[0] as keyof typeof t.small]}`}
              className="absolute -translate-1/2 cursor-pointer transition-[filter,scale] duration-150 before:absolute before:-inset-4 hover:scale-110 hover:brightness-130 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-zinc-100 active:scale-95 motion-reduce:transition-none"
              style={{ left: root.x, top: root.y, width: side, height: side }}>
              <span aria-hidden className="absolute -inset-3 animate-pulse opacity-80 motion-reduce:animate-none" style={{ background: `radial-gradient(closest-side, ${ARM_COLOR[arm]}, transparent)` }} />
              <img src={nodeArt(root, "ready")} alt="" draggable={false} className="relative size-full pixelated" />
              {/* o nome fica do mesmo tamanho em qualquer aproximação, sempre do lado de fora, longe da maçã */}
              <span className={`absolute left-1/2 whitespace-nowrap text-shadow-pixel ${root.y < 0 ? "bottom-full origin-bottom" : "top-full origin-top"}`} style={{ color: ARM_COLOR[arm], transform: "translateX(-50%) scale(var(--label))" }}>{t.arms[arm]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { FIELD, SCENES, actOf, bigEvery, charged, focus, lairOf, lineup, omenNow, sceneOf, type SceneKey, type Sim, type SimEvent, type Unit } from "./engine";
import { artOf } from "./heroes";
import { FOE_FRAMES, foeArt, lookOf, type FoePose } from "./foeArt";
import { claws, release, warn } from "./foeFx";
import { isBig, isRare, planOf, type FoeSkill, type RareKey } from "./foes";
import type { Aura } from "./aura";
import { drawEditionHit, drawEditionStage, dye, editionOf, fightHalo, halo } from "./edition";
import type { Edition } from "./editions/kit";
import { consolePanel, facts, HUD_H, notice, statsCorner, WIDE_H, waveCorner, wavePlate, type HudHero, type HudStats, type HudText } from "./hud";
import { labelWidth, pixelLabel } from "./pixelLabel";
import { SPECIALS, type Form } from "./specials";
import { boom, dot, later, line, oval, ring, smooth, type ArtPose, type Fx, type HeroArt, type Move, type Spot } from "./heroes/kit";
import { sceneArt } from "./sceneActs";
import { GROUND, TILE, VIEW_H } from "./scenes";
import type { BossKey } from "./items";
import { lairArt } from "./sceneLairs";
import { artSprite, canvas, crowSprite, foeSprite, heroSprite, pianoSprite, shade, urnSprite, type HeroLook, type Sprite } from "./sprites";
import type { Dress } from "./wardrobe";
import { ARM_COLOR, TREE, type Talent } from "./tree";

/** Desenho do jogo idle: lê o estado do motor e os acontecimentos dele, e pinta tudo num canvas pequeno que é ampliado sem borrar. */

const ROW_Y = [148, 158, 168];

export type HeroSkin = { look: HeroLook; /** Herói do Deadlock da carta: com desenho pronto, ele substitui o boneco genérico. */ hero?: string; /** Cor do time, no anel do chão. */ ring: string; /** O que o armário da carta mudou no boneco. */ wear?: Dress; /** Carta especial: o herói entra com a skin dele. */ edition?: boolean; /** A aura da borda, para carta especial de herói sem skin. */ aura?: Aura };
type Particle = { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; size: number; color: string; add?: boolean };
type Float = { x: number; y: number; text: string; color: string; life: number; big: boolean; /** Palavra, na fonte do jogo. */ word?: boolean };
type Shot = { x0: number; y0: number; x1: number; y1: number; life: number; max: number; color: string; kind: "bolt" | "bomb" | "crow" | "beam" | "zap" };
/** Cor de cada habilidade da árvore: a do braço dela. */
const ARC = Object.fromEntries(TREE.flatMap((n) => (n.talent ? [[n.talent, ARM_COLOR[n.arm]]] : []))) as Record<Talent, string>;
/** Golpe em andamento de um herói desenhado. O movimento começa antes do acerto e o motor diz a hora certa. */
type Act = { pose: "attack" | "attack2" | "special"; t: number; done: boolean; dx: number };
/** Capitão: chefão que não tem desenho próprio, é o grandão da família. */
const isCaptain = (u: Unit) => u.boss && !isBig(u.kind);
const foeOf = (u: Unit) => foeArt(lookOf(u.kind, u.reborn !== undefined), u.tier, isCaptain(u));
/** Textos que aparecem dentro do palco. */
export type StageText = { /** Nome do chefão ou do capitão. */ boss: (kind: string) => string; theft: (n: string) => string; skills: Record<FoeSkill, string>; exposed: string; cut: string; taunt: string; /** O Patrono começou a segunda vida. */ rebirth: string; returned: string; level: (n: number) => string; omen: string; rares: Record<RareKey, string>; hud?: HudText };
/** Queda de um herói: o corpo tomba e fica no chão, depois some e a alma acompanha o time até a hora de voltar. */
type Fall = { t: number; x: number; y: number; /** Quanto o golpe joga para trás, sem sair do palco. */ back?: number; soul: number; sx: number; sy: number };
type Seen = { fall?: Fall;  x: number; /** Zumbi levantando. */ rise?: number; hurt: number; swing: number; fade: number; hop: number; act?: Act; toss?: { x: number; y: number; t: number; time: number } };
type Painted = { life: number; max: number; draw: (g: CanvasRenderingContext2D, k: number) => void; under: boolean; owner: number; /** De que skin é o golpe: ele sai nas cores dela. */ dye?: Edition };

// fonte 3x5: cada número são 5 linhas de 3 bits
const FONT: Record<string, number[]> = {
  "0": [7, 5, 5, 5, 7], "1": [2, 6, 2, 2, 7], "2": [7, 1, 7, 4, 7], "3": [7, 1, 7, 1, 7], "4": [5, 5, 7, 1, 1], "5": [7, 4, 7, 1, 7], "6": [7, 4, 7, 5, 7],
  "7": [7, 1, 1, 2, 2], "8": [7, 5, 7, 5, 7], "9": [7, 5, 7, 1, 7], "+": [0, 2, 7, 2, 0], ".": [0, 0, 0, 0, 2], ",": [0, 0, 0, 2, 4], k: [4, 5, 6, 6, 5], M: [5, 7, 7, 5, 5], "!": [2, 2, 2, 0, 2],
};
/** Em inglês o milhar é vírgula e o decimal é ponto; em português e espanhol, o contrário. */
const english = () => document.documentElement.lang.startsWith("en");
/** Número inteiro enquanto couber: as almas sobem à vista, abate por abate. */
export const whole = (n: number) => (n < 1e6 ? String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, english() ? "," : ".") : short(n));
export const short = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(".", english() ? "." : ",")}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : String(Math.round(n)));

const faces = new Map<HTMLCanvasElement, string>();
/** Busto do boneco, para a ficha: o mesmo desenho do palco. */
export function heroFace(skin: HeroSkin): string {
  const art = artOf(skin.hero), s = art && skin.hero ? artSprite(skin.hero, "idle", 0, skin.wear) : heroSprite(skin.look, "idle", 0);
  let url = faces.get(s.img);
  if (!url) {
    const { c, g } = canvas(28, 32);
    g.drawImage(s.img, s.fx - 13, Math.max(0, s.fy - (art?.tall ?? 30) - 2), 28, 32, 0, 0, 28, 32);
    faces.set(s.img, (url = c.toDataURL()));
  }
  return url;
}

function pixelText(g: CanvasRenderingContext2D, text: string, cx: number, y: number, color: string, scale = 1) {
  const w = text.length * 4 * scale - scale;
  let x = Math.round(cx - w / 2);
  for (const ch of text) {
    const rows = FONT[ch];
    if (rows) for (const [dx, dy, c] of [[1, 1, "#0e0c14"], [0, 0, color]] as const) {
      g.fillStyle = c;
      rows.forEach((bits, r) => { for (let b = 0; b < 3; b++) if (bits & (4 >> b)) g.fillRect(x + b * scale + dx, Math.round(y) + r * scale + dy, scale, scale); });
    }
    x += 4 * scale;
  }
}

export function glow(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number) {
  // um golpe com conta inválida perde o brilho, não derruba o quadro (e o jogo com ele)
  if (!Number.isFinite(x + y + r) || r <= 0) return;
  const grad = g.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, color + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0"));
  grad.addColorStop(1, color + "00");
  g.globalCompositeOperation = "lighter";
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = "source-over";
}

// ---------- quadro ----------

export type Renderer = { frame: (sim: Sim, events: SimEvent[], dt: number, skins: HeroSkin[], stats?: HudStats) => void; reset: () => void };

/** Largura máxima do palco, em pontos: acima disso o cenário repetiria demais. */
const MAX_W = 440;
export function createRenderer(out: HTMLCanvasElement, opts: { calm: boolean; text: StageText; /** Janelinha: onda, lugar, recorde e almas maiores, para ler de longe. */ mini?: boolean; /** Fundo transparente, para o OBS: só o chão e os bonecos. `wave` escreve a onda. */ clear?: { wave: boolean } }): Renderer {
  let small = canvas(FIELD, VIEW_H);
  let shown = 0, pop = 0, menu = 0;
  const seen = new Map<number, Seen>();
  let parts: Particle[] = [], floats: Float[] = [], shots: Shot[] = [], paints: Painted[] = [];
  // de quem é o tiro que está sendo pintado: o especial corta os que ainda faltam sair
  let owner = 0;
  let ink: Edition | undefined;
  let layer = canvas(8, 8);
  let time = 0, scroll = 0, shake = 0, dark = 0, white = 0, entrance = 1.2, piano = 0, urn = 0, /** Faixas de cinema na entrada do chefão, e o calor da arena quando ele se enfurece. */ curtain = 0, heat = 0, scene: SceneKey = SCENES[0], act = 0, lair: BossKey | undefined, /** Quanto falta andar até a arena parar no lugar. */ ahead = 0, first = true, fade = 0;
  // vida do chefão que acabou de sair, para a barra escorrer atrás
  let ghost = 1, bossId = 0;

  const reset = () => { seen.clear(); parts = []; floats = []; shots = []; paints = []; shake = dark = white = piano = urn = 0; entrance = 1.2; };
  const add = (p: Partial<Particle> & { x: number; y: number; color: string }) => { if (parts.length < 260) parts.push({ vx: 0, vy: 0, g: 0, life: 0.6, max: p.life ?? 0.6, size: 1, ...p }); };
  const burst = (x: number, y: number, color: string, n: number, force = 40, extra: Partial<Particle> = {}) => {
    for (let i = 0; i < (opts.calm ? n / 3 : n); i++) { const a = Math.random() * Math.PI * 2, f = force * (0.4 + Math.random()); add({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f - 14, g: 90, life: 0.3 + Math.random() * 0.45, max: 0.75, size: Math.random() > 0.6 ? 2 : 1, color, ...extra }); }
  };

  const fx: Fx = {
    calm: opts.calm, open: !!opts.clear, width: FIELD, glow,
    burst: (x, y, color, n, force, o = {}) => burst(x, y, ink ? ink.c[Math.random() < 0.6 ? 0 : 1] : color, n, force, { ...(o.g !== undefined && { g: o.g }), ...(o.add && { add: true }) }),
    paint: (life, draw, layer = "over") => { paints.push({ life, max: life, draw, under: layer === "under", owner, dye: ink }); },
    shake: (n) => { shake = Math.max(shake, n); },
    toss: (id, x, y, time) => { const s = seen.get(id); if (s) s.toss = { x, y, t: 0, time }; },
  };
  /** Tira os efeitos de quem parou no meio do golpe. O que pinta o fundo some aos poucos, senão o palco clareia de um quadro para o outro. */
  const dropPaints = (id: number) => { paints = paints.filter((p) => p.owner !== id || p.under); for (const p of paints) if (p.owner === id) p.life = Math.min(p.life, p.max * 0.18); };
  /** Desenha à parte e devolve o resultado, para pintar com outra regra. */
  const aside = (g: CanvasRenderingContext2D, draw: (q: CanvasRenderingContext2D) => void) => {
    if (layer.c.width !== g.canvas.width || layer.c.height !== g.canvas.height) layer = canvas(g.canvas.width, g.canvas.height);
    const q = layer.g;
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, layer.c.width, layer.c.height); q.setTransform(g.getTransform()); draw(q); q.restore();
    return layer.c;
  };
  /** O que cobre o palco todo. Com fundo transparente, só pinta por cima do que já está desenhado. */
  const wash = (g: CanvasRenderingContext2D, draw: (q: CanvasRenderingContext2D) => void) => { if (opts.clear) stamp(g, aside(g, draw), "source-atop"); else draw(g); };
  const stamp = (g: CanvasRenderingContext2D, img: HTMLCanvasElement, how: GlobalCompositeOperation = "source-over") => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = how; g.drawImage(img, 0, 0); g.restore(); };
  const paintAll = (g: CanvasRenderingContext2D, under: boolean) => { for (const p of paints) if (p.under === under) {
    owner = p.owner; ink = p.dye;
    const k = 1 - p.life / p.max, floor = under && opts.clear ? "source-atop" : "source-over";
    if (p.dye) stamp(g, dye(aside(g, (q) => p.draw(q, k)), p.dye), floor);
    else if (floor === "source-atop") stamp(g, aside(g, (q) => p.draw(q, k)), floor);
    else { g.save(); p.draw(g, k); g.restore(); }
  } owner = 0; ink = undefined; };

  const frame: Renderer["frame"] = (sim, events, dt, skins, stats) => {
    // em tela estreita o campo é mais curto e os bonecos ficam do mesmo tamanho: nada encolhe demais no celular
    const box = out.getBoundingClientRect();
    if (!box.width) return;
    const hud = opts.text.hud, wide = box.width / box.height > 1.5, full = VIEW_H + (opts.clear ? (opts.clear.wave ? 18 : 0) : hud ? (wide ? WIDE_H : HUD_H) : 0);
    const vw = Math.max(200, Math.min(wide ? MAX_W : FIELD, Math.round((full * box.width) / box.height)));
    if (small.c.width !== vw || small.c.height !== full) small = canvas(vw, full);
    // o escuro dos especiais cobre o palco todo, na largura que ele tem agora
    fx.width = vw;
    // na janelinha o dobro, no mínimo: é o que deixa a letra maior cair em pontos inteiros
    const k = Math.max(opts.mini ? 2 : 1, Math.ceil((box.width * devicePixelRatio) / vw));
    if (out.width !== vw * k) { out.width = vw * k; out.height = full * k; }
    // com o menu aberto a luta desliza para o lado livre, sem pular
    menu += ((stats?.menu ?? 0) - menu) * (opts.calm || !shown ? 1 : Math.min(1, dt * 9));
    const g = small.g, room = vw * (1 - menu * 1.15), spare = Math.max(0, room - FIELD) * 0.4;
    // palco largo: a luta guarda as distâncias no meio, e a sobra vira caminho para entrar dos dois lados
    const sx = (x: number) => (!spare ? (x * room) / FIELD : x < 0 ? x : x < 30 ? x * (1 + spare / 30) : x < 180 ? x + spare : 180 + spare + ((x - 180) * (room - 180 - spare)) / (FIELD - 180));
    time += dt;

    const find = (id: number) => sim.units.find((u) => u.id === id);
    const artFor = (u?: Unit): HeroArt | undefined => (u?.side === "hero" ? artOf(skins[u.slot]?.hero) : undefined);
    const moveOf = (art: HeroArt, a: Act): Move => (a.pose === "special" ? art.special : a.pose === "attack2" ? art.near : art.attack);
    const top = (u: Unit) => ROW_Y[u.row] - (artFor(u) ? artFor(u)!.tall - 14 : u.side === "enemy" ? foeOf(u).tall * 0.75 : 22);
    // quem luta de perto e é largo recua o corpo, para não entrar em cima do inimigo
    const px = (u: Unit) => sx(seen.get(u.id)?.x ?? u.x) - (u.melee && artFor(u) ? artFor(u)!.wide - 3 : 0);
    /** Inimigo erguido por um golpe: sobe devagar, fica no alto e despenca no fim. */
    const tossed = (u: Unit) => { const t = seen.get(u.id)?.toss; if (!t) return { x: 0, y: 0 }; const k = t.t / t.time, h = k < 0.8 ? smooth(k / 0.45) : 1 - ((k - 0.8) / 0.2) ** 2; return { x: t.x * h, y: t.y * h * (u.boss ? 0.35 : 1) }; };
    /** O lugar do peito de alguém agora, contando o salto do especial. */
    const spot = (u: Unit): Spot => {
      const a = seen.get(u.id)?.act, art = artFor(u), lift = tossed(u), off = art && a?.pose === "special" ? art.travel?.(a.t, a.dx) : undefined, up = off?.y ?? 0;
      return { id: u.id, x: px(u) + (off?.x ?? 0) + lift.x, y: ROW_Y[u.row] - up - lift.y - (art ? art.tall * 0.5 : u.side === "enemy" ? foeOf(u).tall * 0.5 : 18), ground: ROW_Y[u.row], form: u.form };
    };
    const inSight = () => sim.units.filter((e) => e.side === "enemy" && !e.dead && !e.hidden && e.x < FIELD - 4);
    /** Quem leva o golpe forte, pela mesma regra do motor. */
    const mark = (u: Unit) => focus(u, inSight());
    /** De onde sai o golpe de um inimigo: olho, boca ou arma. */
    const tipOf = (u: Unit): Spot => { const a = foeOf(u), me = spot(u); return { ...me, x: me.x + a.muzzle[0], y: ROW_Y[u.row] + a.muzzle[1] - tossed(u).y }; };
    const startAct = (u: Unit, s: Seen, art: HeroArt, pose: Act["pose"], t = 0) => {
      const m = mark(u);
      s.act = { pose, t, done: false, dx: m ? Math.max(10, Math.min(px(m) - (m.boss ? 34 : 16) - art.wide * 0.6, vw - 46) - px(u)) : 40 };
      if (pose === "special") dropPaints(u.id);
      ink = pose === "special" ? inkOf(u) : undefined;
      if (pose === "special") art.begin?.(fx, { self: () => spot(u), target: () => { const n = mark(u); return n && spot(n); }, foes: () => inSight().filter((e) => !u.melee || SPECIALS[u.hero]?.wide || e.x - u.x < 90).map(spot), pals: () => sim.units.filter((h) => h.side === "hero" && !h.dead).map(spot) });
      ink = undefined;
    };
    /** A skin de quem usa carta especial, a que pinta os golpes dele. */
    const inkOf = (u: Unit) => (u.side === "hero" && skins[u.slot]?.edition ? editionOf(skins[u.slot].hero) : undefined);
    const light = (u?: Unit) => { const a = u?.side === "hero" ? skins[u.slot]?.aura : undefined; return a && [a.c1, a.c2]; };
    for (const u of sim.units) {
      const s = seen.get(u.id);
      if (!s) { seen.set(u.id, { x: u.x, hurt: 0, swing: 0, fade: 1, hop: 0 }); continue; }
      s.x += (u.x - s.x) * Math.min(1, dt * 14);
      s.hurt = Math.max(0, s.hurt - dt); s.swing = Math.max(0, s.swing - dt); s.hop = Math.max(0, s.hop - dt);
      if (s.toss && (s.toss.t += dt) >= s.toss.time) s.toss = undefined;
      if (s.rise) s.rise = Math.max(0, s.rise - dt);
      const art = artFor(u);
      if (art) {
        if (u.dead) { s.act = undefined; dropPaints(u.id); }
        if (s.act && (s.act.t += dt) >= moveOf(art, s.act).time) s.act = undefined;
        if (sim.phase === "fight" && !u.dead) {
          // o motor conta os décimos que faltam: o preparo começa a tempo de o acerto cair junto com o dano
          const near = Math.min(...inSight().map((e) => e.x)) - u.x;
          const free = !s.act || (s.act.pose !== "special" && s.act.done);
          if (free && u.ability <= Math.min(12, Math.round(art.special.hit * 10)) && u.ability > 1 && near < (u.melee ? 96 : FIELD)) startAct(u, s, art, "special");
          else if (!s.act && u.cd > 0 && u.ability > 13) { const pose = u.melee && near <= u.range + 26 ? "attack2" : "attack"; if (u.cd <= (pose === "attack" ? art.attack : art.near).hit * 10 && near <= (u.melee ? (pose === "attack" ? 150 : u.range) : u.range)) startAct(u, s, art, pose); }
        }
      }
      s.fade = Math.max(0, Math.min(1, s.fade + (u.dead || u.hidden ? -dt * (u.boss && u.dead ? 0.8 : u.side === "enemy" ? 2.6 : 3.5) : dt * 5)));
    }

    // muitos acontecimentos de uma vez (velocidade 4x): os números menos importantes ficam de fora
    for (const e of events) {
      const u = "id" in e ? find(e.id) : undefined, s = u && seen.get(u.id);
      switch (e.t) {
        case "attack": {
          const a = find(e.from), b = find(e.to), sa = a && seen.get(a.id);
          if (!a || !b) break;
          const art = artFor(a);
          if (art && sa) {
            // no especial só aparece o golpe do especial, nunca um tiro comum junto
            if (sa.act?.pose === "special") break;
            const pose = e.melee ? "attack2" : "attack", hit = (e.melee ? art.near : art.attack).hit;
            // adianta ou recomeça o movimento para o quadro do golpe cair agora
            if (!sa.act || sa.act.done || sa.act.pose !== pose) startAct(a, sa, art, pose, hit);
            if (sa.act) { sa.act.t = Math.max(sa.act.t, hit); sa.act.done = true; }
            const me = spot(a);
            owner = a.id;
            (e.melee ? art.punch : art.shoot)(fx, { id: a.id, x: me.x + art.muzzle[0], y: me.ground + art.muzzle[1] - (me.ground - art.tall * 0.5 - me.y), ground: me.ground }, spot(b));
            owner = 0;
            break;
          }
          if (sa) sa.swing = 0.2;
          if (a.side === "enemy") {
            const foe = foeArt(a.kind, a.tier), big = a.boss || a.tier === 3 || a.kind === "werewolf";
            if (e.melee) { claws(fx, spot(b), big); burst(px(b) + 4, top(b) + 6, foe.shot, big ? 7 : 4, 36); }
            else { const t = tipOf(a), to = spot(b); fx.paint(0.07, (q) => { dot(q, t.x - 3, t.y - 2, 5, 5, "#ffffff"); glow(q, Math.round(t.x), Math.round(t.y), 12, foe.shot, 0.8); }); shots.push({ x0: t.x, y0: t.y, x1: to.x, y1: to.y, life: 0.2, max: 0.2, color: foe.shot, kind: "bolt" }); }
            break;
          }
          const c = light(a)?.[0] ?? (a.role === "Suporte" ? "#7fffd4" : "#ffe9b0");
          if (e.melee) burst(px(b) - 4, top(b) + 6, c, 4, 30);
          else shots.push({ x0: px(a) + 13, y0: top(a) + 5, x1: px(b), y1: top(b) + 5, life: 0.14, max: 0.14, color: c, kind: e.splash ? "bomb" : "bolt" });
          break;
        }
        case "damage": {
          const b = find(e.to), sb = b && seen.get(b.id);
          if (!b || !sb) break;
          sb.hurt = 0.1;
          if (floats.length < (vw < 260 ? 10 : 18) || e.crit) floats.push({ x: px(b) + (Math.random() * 16 - 8), y: top(b) - 10, text: short(e.n) + (e.crit ? "!" : ""), color: e.side === "hero" ? "#ff7d6b" : e.crit ? "#ffd23f" : "#fff6e0", life: 0.8, big: e.crit });
          if (e.crit) burst(px(b), top(b) + 6, "#ffd23f", 6, 55);
          break;
        }
        case "heal": { const b = find(e.to); if (b) { floats.push({ x: px(b), y: top(b) - 14, text: `+${short(e.n)}`, color: "#7dffb0", life: 0.9, big: false }); for (let i = 0; i < 4; i++) add({ x: px(b) - 8 + Math.random() * 16, y: ROW_Y[b.row] - 4, vy: -26, life: 0.7, max: 0.7, color: "#7dffb0", add: true }); } break; }
        case "ward": { const b = find(e.to); if (b) floats.push({ x: px(b), y: top(b) - 14, text: `+${short(e.n)}`, color: "#8fd8ff", life: 0.9, big: false }); break; }
        case "die": if (u && s) { if (u.side === "hero") { const from = spot(u); s.fall = { t: 0, x: from.x, y: Math.max(0, from.ground - (artFor(u)?.tall ?? 36) * 0.5 - from.y), soul: 0, sx: from.x, sy: 0 }; shake = Math.max(shake, 0.22); burst(px(u), top(u) + 12, "#ffffff", 10, 80); } s.fade = 1; burst(px(u), top(u) + 8, u.side === "hero" ? "#ff7d6b" : foeOf(u).bits, u.boss ? 70 : 10 + u.tier * 4, u.boss ? 95 : 55); if (u.side === "enemy") burst(px(u), top(u) + 8, sceneArt(scene).glow, 6, 40, { add: true, g: 0 }); if (u.boss) { shake = 0.7; white = 0.35; } } break;
        case "souls": if (u) for (let i = 0; i < (u.boss ? 16 : 4); i++) add({ x: px(u) + Math.random() * 10 - 5, y: top(u) + 8, vx: -20 - Math.random() * 40, vy: -40 - Math.random() * 25, life: 0.9, max: 0.9, size: 2, color: "#5ff0e0", add: true }); break;
        case "ability":
          if (!u || !s) break;
          if (artFor(u)) {
            const art = artFor(u)!, m = find(e.to) ?? mark(u);
            if (s.act?.pose !== "special") startAct(u, s, art, "special", art.special.hit);
            if (s.act) { s.act.t = Math.max(s.act.t, art.special.hit); s.act.done = true; }
            const foes = sim.units.filter((f) => f.side === "enemy" && f.x < FIELD && (!f.dead || (seen.get(f.id)?.fade ?? 0) > 0.8) && (!u.melee || SPECIALS[u.hero]?.wide || Math.abs(f.x - u.x) < 60)).map(spot);
            ink = inkOf(u);
            art.strike(fx, spot(u), foes, (m && spot(m)) ?? foes[0], sim.units.filter((h) => h.side === "hero" && !h.dead).map(spot));
            ink = undefined;
            const own = inkOf(u);
            if (own && !opts.calm) { const me = spot(u); fx.paint(0.75, (g, k) => drawEditionHit(g, glow, own, me, foes, k)); shake = Math.max(shake, 0.2); }
            break;
          }
          s.hop = 0.3; s.swing = 0.25;
          if (u.role === "Frontline") { burst(px(u) + 16, ROW_Y[u.row], light(u)?.[0] ?? "#ffd98a", 22, 75, { g: 160 }); shake = Math.max(shake, 0.18); }
          else if (u.role === "OffCarry") { for (const f of sim.units) if (f.side === "enemy" && !f.dead) burst(px(f), top(f) + 8, light(u)?.[0] ?? "#ff9a3c", 10, 60); shake = Math.max(shake, 0.15); }
          else burst(px(u), top(u), light(u)?.[1] ?? "#fff6e0", 12, 45, { add: true, g: 0 });
          break;
        case "arc": {
          const a = find(e.from), b = find(e.to);
          if (!a || !b) break;
          const color = e.talent === "jewel" ? "#ffd86b" : ARC[e.talent], zap = e.talent === "slippers" || e.talent === "rite";
          shots.push({ x0: px(a), y0: ROW_Y[a.row] - 20, x1: px(b), y1: ROW_Y[b.row] - 20, life: zap ? 0.22 : 0.16, max: zap ? 0.22 : 0.16, color, kind: zap ? "zap" : "bolt" });
          burst(px(b), ROW_Y[b.row] - 20, color, 5, 40, { add: true, g: 0 });
          break;
        }
        case "level": {
          const h = sim.units.find((n) => n.side === "hero" && n.slot === e.slot);
          if (!h) break;
          floats.push({ x: px(h), y: top(h) - 22, text: opts.text.level(e.level), color: "#ffd86b", life: 2.2, big: true, word: true });
          burst(px(h), ROW_Y[h.row] - 6, "#ffd86b", 40, 70, { add: true, g: -40 }); ring(fx, px(h), ROW_Y[h.row], 34, "#ffe9a8", 0.6);
          break;
        }
        case "echo": if (u) burst(px(u), top(u), "#9fd8ff", 16, 50, { add: true, g: 0 }); break;
        case "dodge": if (u) floats.push({ x: px(u), y: top(u) - 12, text: "0", color: "#9fd8ff", life: 0.5, big: false }); break;
        case "return": if (u && s) { const c = skins[u.slot]?.ring ?? "#ffffff", from = s.fall; if (from) burst(from.sx, from.sy, c, 24, 60, { add: true, g: -30 }); s.fall = undefined; s.x = u.x; s.fade = 1; floats.push({ x: 40, y: ROW_Y[u.row] - 52, text: opts.text.returned, color: c, life: 1.4, big: true, word: true }); } break;
        case "revive": case "immortal": if (u && s) { if (e.t === "revive") s.fall = undefined; s.fade = 1; burst(px(u), top(u) + 6, e.t === "revive" ? "#ffd86b" : "#ffffff", 40, 70, { add: true, g: -20 }); white = Math.max(white, 0.2); } break;
        case "eat": if (u) burst(px(u), top(u) + 8, "#d3303c", 18, 40); break;
        case "vanish": if (u) for (let i = 0; i < 8; i++) shots.push({ x0: px(u), y0: top(u) + i * 5, x1: px(u) - 60 + Math.random() * 120, y1: 10 + Math.random() * 60, life: 0.7, max: 0.7, color: "#23202c", kind: "crow" }); break;
        case "crows": { const a = find(e.from), b = find(e.to); if (a && b) for (let i = 0; i < 2; i++) shots.push({ x0: px(a), y0: top(a) - 6 + i * 12, x1: px(b), y1: top(b) + i * 6, life: 0.35 + i * 0.1, max: 0.45, color: "#23202c", kind: "crow" }); break; }
        case "windup": if (u) { const id = u.id, live = () => find(id) ?? u; owner = -id; warn(fx, e.skill, u.charge / 10, () => spot(live()), () => tipOf(live()), u.tier === 3); owner = 0; } break;
        case "skill": if (u && s) { s.swing = 0.3; release(fx, e.skill, tipOf(u), spot(u), e.to.flatMap((id) => { const h = find(id); return h ? [spot(h)] : []; }), u.tier === 3); } break;
        case "interrupt": if (u) { const id = u.id; paints = paints.filter((p) => p.owner !== -id); floats.push({ x: px(u), y: top(u) - 20, text: opts.text.cut, color: "#ffe14a", life: 0.9, big: true, word: true }); burst(px(u), top(u), "#ffe14a", 10, 60); } break;
        case "burst": if (u) { boom(fx, px(u), ROW_Y[u.row] - 12, 26, "#d8cf5a"); burst(px(u), ROW_Y[u.row] - 12, "#d8fff0", 14, 90); } break;
        // o pulo até o inimigo antes do especial: poeira no pé e riscos ficando para trás
        case "dash": if (u) { burst(px(u), ROW_Y[u.row], "#cfc4b0", opts.calm ? 3 : 8, 34); if (!opts.calm) for (const h of [8, 16, 25]) burst(px(u) + 6, ROW_Y[u.row] - h, "#f4ead2", 2, 60); } break;
        case "taunt": if (u) { ring(fx, px(u), ROW_Y[u.row], 60, "#ffb45a", 0.45); floats.push({ x: px(u), y: top(u) - 18, text: opts.text.taunt, color: "#ffd08a", life: 1, big: true, word: true }); } break;
        case "rise": if (s) s.rise = 1.4; break;
        case "rebirth": if (u && s) { shake = 1; white = Math.max(white, 0.35); const c = foeOf(u).shot; burst(px(u), ROW_Y[u.row] - 40, c, 90, 190, { g: 160 }); burst(px(u), ROW_Y[u.row] - 30, foeOf(u).bits, 60, 150, { g: 260 }); for (let i = 0; i < 3; i++) ring(fx, px(u), ROW_Y[u.row], 70 + i * 50, c, 0.5 + i * 0.2); floats.push({ x: px(u), y: top(u) - 14, text: opts.text.rebirth, color: "#ffe6a8", life: 1.6, big: true, word: true }); } break;
        case "exposed": if (u) { shake = Math.max(shake, 0.4); burst(px(u), top(u) + 10, "#c7a6ff", 50, 130, { g: 120 }); ring(fx, px(u), ROW_Y[u.row], 80, "#e6d0ff", 0.5); floats.push({ x: px(u), y: top(u) - 4, text: opts.text.exposed, color: "#e6d0ff", life: 1.2, big: true, word: true }); } break;
        case "stage": if (u) { shake = 0.7; white = Math.max(white, 0.12); const id = u.id; for (let i = 0; i < 4; i++) later(fx, i * 0.14, 0.5, (q, k) => { const n = find(id); if (n) oval(q, px(n), top(n) + 14, 20 + k * 110, 12 + k * 60, "#ff6a5c", (1 - k) * 0.8, 2); }); } break;
        case "theft": if (u) { floats.push({ x: px(u), y: top(u) - 14, text: opts.text.theft(short(e.n)), color: "#8fffe0", life: 1.2, big: true, word: true }); burst(px(u), top(u) + 6, "#5ff0e0", 12, 50, { add: true }); } break;
        case "cleared": white = Math.max(white, 0.35); shake = Math.max(shake, 0.5); for (let i = 0; i < 5; i++) later(fx, i * 0.18, 0.7, (q, k) => oval(q, vw * (0.15 + i * 0.18), 60, 6 + k * 70, 4 + k * 40, i % 2 ? "#ffd86b" : "#fff6d8", 1 - k, 2)); break;
        case "rare": break;
        case "piano": piano = 0.55; break;
        case "urn": urn = 1.1; break;
        case "boss": shake = 0.5; if (lairOf(sim)) curtain = 1.7; break;
        case "enrage": white = 0.15; break;
        case "clear": case "loot": case "cosmetic": case "omen": case "wipe": break;
      }
    }

    // cenário: troca num escurecer curto quando o local ou o ato mudam, e na porta da arena do chefão
    // caído, o cenário fica como estava; no primeiro quadro ainda não há o que manter
    const down = sim.phase === "dead" && !first, want = down ? scene : sceneOf(sim), late = down ? act : actOf(sim), den = down ? lair : lairOf(sim);
    const move = () => { if (den && den !== lair) ahead = sim.phase === "walk" ? sim.timer * 10 : 0; scene = want; act = late; lair = den; };
    if (first) { move(); first = false; }
    if (want !== scene || late !== act || den !== lair) { fade += dt * (den ? 3.4 : 2); if (fade >= 1) move(); } else fade = Math.max(0, fade - dt * 1.5);
    const art = (lair && lairArt(lair)) || sceneArt(scene, act), still = !!lair;
    ahead = Math.max(0, ahead - dt * 100);
    if (sim.phase === "walk") scroll += dt * 100;
    shake = Math.max(0, shake - dt); white = Math.max(0, white - dt); entrance = Math.max(0, entrance - dt);
    dark += ((omenNow(sim) ? 1 : 0) - dark) * Math.min(1, dt * 2);

    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, vw, full);
    const backdrop = () => { g.save(); if (opts.clear) { g.beginPath(); g.rect(0, GROUND, vw, VIEW_H - GROUND); g.clip(); } for (const l of art.layers) { const off = still ? ((Math.round((TILE - vw) / 2 - ahead * l.speed) % TILE) + TILE) % TILE : Math.floor(scroll * l.speed) % TILE; for (let x = -off; x < vw; x += TILE) g.drawImage(l.img, x, 0); } if (art.live) { g.save(); if (still) g.translate(Math.round((vw - TILE) / 2 + ahead * 0.5), 0); art.live(g, still ? TILE : vw, opts.calm ? 1.3 : time, scroll); g.restore(); } g.restore(); };
    backdrop();
    // no tremor o fundo parado fica por baixo, para a beira não abrir
    if (shake > 0 && !opts.calm) { g.translate(Math.round((Math.random() - 0.5) * shake * 9), Math.round((Math.random() - 0.5) * shake * 7)); backdrop(); }
    if (dark > 0.02 && !opts.clear) { g.fillStyle = `rgba(20,4,16,${dark * (still ? 0.12 : 0.3)})`; g.fillRect(-8, -8, vw + 16, VIEW_H + 16); }

    // chefão enfurecido: a arena toda pulsa na cor dela, e sobem brasas
    heat += ((still && sim.units.some((u) => u.boss && !u.dead && u.stage === 2) ? 1 : 0) - heat) * Math.min(1, dt * 3);
    if (heat > 0.02 && !opts.clear) {
      const a = heat * (opts.calm ? 0.3 : 0.26 + 0.12 * Math.sin(time * 5)); for (const x of [0, vw]) glow(g, x, GROUND, 150, art.glow, a); glow(g, vw / 2, 0, 170, art.glow, a * 0.7);
      if (!opts.calm && Math.random() < dt * 26) add({ x: Math.random() * vw, y: GROUND + 24, vx: (Math.random() - 0.5) * 14, vy: -40 - Math.random() * 40, life: 1.8, max: 1.8, size: Math.random() < 0.3 ? 2 : 1, color: art.dust, add: true });
    }
    paints = paints.filter((p) => (p.life -= dt) > 0);
    // carta especial soltando o golpe: o palco inteiro entra no clima da skin. Com dois ao mesmo tempo vale o que começou por último
    if (!opts.calm && sim.phase === "fight") {
      const [cast] = sim.units.flatMap((u) => { const s = seen.get(u.id), e = u.side === "hero" && !u.dead && skins[u.slot]?.edition ? editionOf(skins[u.slot].hero) : undefined; return e && s?.act?.pose === "special" ? [{ u, e, t: s.act.t, time: artFor(u)!.special.time }] : []; }).sort((a, b) => a.t - b.t);
      if (cast) wash(g, (g) => drawEditionStage(g, glow, cast.e, vw, VIEW_H, px(cast.u), ROW_Y[cast.u.row], time, cast.t / cast.time));
    }
    paintAll(g, true);

    // poeira no ar, na cor do cenário
    if (!opts.calm && !opts.clear && Math.random() < dt * 7) add({ x: Math.random() * vw, y: GROUND * Math.random(), vx: -6, vy: -4, life: 2.4, max: 2.4, color: art.dust, add: true });

    // as animações dos heróis desenhados: que quadro mostrar e onde
    const artFrame = (u: Unit, s: Seen, art: HeroArt): { pose: ArtPose; f: number; x: number; y: number } => {
      if (s.act) { const m = moveOf(art, s.act), off = s.act.pose === "special" ? art.travel?.(s.act.t, s.act.dx) : undefined; return { pose: s.act.pose, f: Math.min(m.frames - 1, Math.floor((s.act.t / m.time) * m.frames)), x: off?.x ?? 0, y: off?.y ?? 0 }; }
      if (sim.phase === "walk" || u.moving) return { pose: "run", f: Math.floor(time * 11 + u.slot * 2) % 6, x: 0, y: 0 };
      return { pose: "idle", f: Math.floor(time * 4 + u.slot * 1.3) % 4, x: 0, y: 0 };
    };

    const blit = (s: Sprite, x: number, y: number, flash = false, alpha = 1, rot = 0) => {
      g.globalAlpha = alpha;
      if (rot) { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(rot); g.drawImage(flash ? s.flash : s.img, -s.fx, -s.fy); g.restore(); }
      else g.drawImage(flash ? s.flash : s.img, Math.round(x) - s.fx, Math.round(y) - s.fy);
      g.globalAlpha = 1;
    };

    /** O golpe joga para trás; quem é largo cai de joelhos e tomba de cara no chão. */
    const fallen = (u: Unit, s: Seen, body: Sprite, tall: number, wide: number, ring: string) => {
      const y = ROW_Y[u.row], f = (s.fall ??= { t: 9, x: px(u), y: 0, soul: sim.phase === "dead" ? 0 : 1, sx: sx(u.home), sy: y - 66 }), heavy = wide >= 12, before = f.t;
      f.t = Math.max(f.t + dt, opts.calm ? 1 : 0);
      const back = (f.back ??= heavy ? 0 : Math.max(-10, Math.min(22, f.x - tall * 0.6 - 3)));
      if (sim.phase === "walk") f.x -= dt * 100;
      const T = heavy ? 0.78 : 0.56, k = Math.min(1, f.t / T), bounce = f.t > T && f.t < T + 0.2 ? Math.sin(((f.t - T) / 0.2) * Math.PI) * (heavy ? 2 : 5) : 0;
      const tip = heavy ? (k < 0.5 ? smooth(k * 2) * 0.12 : 0.12 + 0.88 * ((k - 0.5) * 2) ** 2) : smooth(k), dir = heavy ? 1 : -1;
      const bx = f.x - back * k - dir * tall * 0.4 * tip, up = heavy ? 5 * tip - Math.sin(Math.min(1, k * 2) * Math.PI) * 2 : 5 * tip + Math.sin(k * Math.PI) * 15 + f.y * (1 - k) + bounce;
      if (before < T && f.t >= T) { shake = Math.max(shake, heavy ? 0.32 : 0.16); for (let i = 0; i < 14; i++) add({ x: f.x - back + (Math.random() - 0.5) * tall, y: y - 1, vx: (Math.random() - 0.5) * 60, vy: -10 - Math.random() * 16, g: 40, life: 0.5, max: 0.5, size: 2, color: "#b8aa9a" }); }
      // com o time todo no chão os corpos ficam; com a luta de pé, a alma se solta
      if (f.t > 1.5 && (sim.phase !== "dead" || f.soul > 0)) f.soul = Math.min(1, f.soul + dt * 1.4);
      const left = 1 - f.soul, cx = f.x - back * k;
      if (left > 0) {
        g.globalAlpha = 0.4 * left; g.fillStyle = "#000000"; g.fillRect(Math.round(cx - wide - (tall * 0.5 - wide) * tip), y - 1, Math.round(wide * 2 + (tall - wide * 2) * tip), 4); g.globalAlpha = 1;
        blit(body, bx, y - up, f.t < 0.1, left, dir * tip * (Math.PI / 2));
        if (f.soul > 0 && !opts.calm && Math.random() < dt * 60) add({ x: cx + (Math.random() - 0.5) * tall, y: y - 6, vy: -34 - Math.random() * 20, life: 0.7, max: 0.7, size: 2, color: Math.random() > 0.4 ? ring : "#ffffff", add: true });
      }
      if (f.soul <= 0) { f.sx = cx; f.sy = y - 8; return; }
      // a alma sobe e segue no lugar dele, com o número de ondas que faltam
      const go = Math.min(1, dt * 2.4), bob = opts.calm ? 0 : Math.sin(time * 3 + u.slot * 2) * 2;
      f.sx += (sx(u.home) - 4 - f.sx) * go; f.sy += (y - 66 - f.sy) * go;
      const ex = Math.round(f.sx), ey = Math.round(f.sy + bob), a = f.soul * 0.9, wag = opts.calm ? 0 : Math.round(Math.sin(time * 9 + u.slot));
      glow(g, ex, ey, 15, ring, 0.55 * a);
      g.globalAlpha = a;
      dot(g, ex - 3, ey - 3, 7, 6, ring); dot(g, ex - 2, ey - 5, 5, 10, ring); dot(g, ex - 1 + wag, ey - 8, 3, 4, ring); dot(g, ex + wag, ey - 10, 1, 2, ring); dot(g, ex - 1, ey - 2, 3, 5, "#ffffff");
      g.globalAlpha = 1;
      if (sim.phase !== "dead" && u.back > 0) pixelText(g, String(u.back), ex, ey + 9, "#ffffff");
    };

    const tick = Math.floor(time * 8), front = Math.max(...sim.units.filter((h) => h.side === "hero" && !h.dead).map((h) => h.x), -99);
    const line = [...sim.units].sort((a, b) => a.row - b.row || a.id - b.id);
    // a skin ou a aura da carta especial vai com o corpo. Todos os cenários entram antes de todos os bonecos: o de um nunca cobre o vizinho.
    // "menos efeitos" deixa parado; no golpe especial a skin cresce.
    // na luta a skin não leva cenário, só a aura colada no corpo: três juntas cobriam o combate. O cenário fica no perfil e no Esconderijo
    const halos = new Map<number, ReturnType<typeof halo>>();
    for (const u of line) {
      const s = seen.get(u.id), skin = skins[u.slot];
      if (u.side !== "hero" || u.dead || !s || !skin) continue;
      const art = artFor(u), now = art && artFrame(u, s, art), cast = s.act?.pose === "special" && art && !opts.calm ? s.act.t / art.special.time : 0;
      const at = [px(u) + (now?.x ?? 0), ROW_Y[u.row] - (now?.y ?? 0), art?.tall ?? 36, art?.wide ?? 10, opts.calm ? u.slot + 1 : time + u.slot * 3, entrance > 0 ? Math.min(1, 1.2 - entrance) : 1, Math.max(0, Math.min(1, cast * 6, (1 - cast) * 4))] as const;
      const own = sim.phase === "dead" ? undefined : inkOf(u), around = own ? fightHalo(g, glow, own, ...at) : halo(g, glow, sim.phase === "dead" ? {} : skin, ...at);
      halos.set(u.id, around);
      around.back();
    }
    for (const u of line) {
      const s = seen.get(u.id);
      if (!s) continue;
      const x = px(u), y = ROW_Y[u.row], hop = s.hop > 0 ? Math.sin((s.hop / 0.3) * Math.PI) * 9 : 0;
      if (u.side === "enemy" && s.fade <= 0) continue;
      const art = artFor(u), now = art && !u.dead ? artFrame(u, s, art) : undefined;
      const wide = art ? art.wide : u.side === "enemy" ? foeOf(u).wide : 10;
      if (u.side === "hero" && u.dead) { /* a queda desenha a própria sombra */ }
      else if (art && now) {
        const ex = Math.round(x + now.x), k = Math.max(0.35, 1 - now.y / 160), w = Math.round(wide * k);
        g.globalAlpha = 0.42 * k; g.fillStyle = "#000000"; g.fillRect(ex - w, y - 1, w * 2, 3); g.fillRect(ex - w + 3, y - 2, w * 2 - 6, 5);
        // anel na cor do time: a roupa é sempre a do herói
        g.globalAlpha = 0.85 * k; g.fillStyle = skins[u.slot]?.ring ?? "#cfd3da";
        for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.fillRect(Math.round(ex + Math.cos(a) * (w + 3)), Math.round(y + Math.sin(a) * 4), 1, 1); }
        g.globalAlpha = 1;
      } else {
      g.globalAlpha = 0.4 * (u.side === "hero" ? 1 : s.fade);
      g.fillStyle = "#000000";
      g.fillRect(Math.round(x - wide), y - 1, wide * 2, 3); g.fillRect(Math.round(x - wide + 3), y - 2, wide * 2 - 6, 5);
      g.globalAlpha = 1;
      }
      const swing = s.swing > 0;

      if (u.side === "enemy") {
        // o coelho anda aos pulos; pedra e sono seguram o corpo parado
        const foe = foeOf(u), bunny = u.form === "bunny", still = u.form === "stone" || u.form === "sleep", jump = bunny ? Math.abs(Math.sin(time * 9 + u.id)) * 6 : 0;
        const gap = u.x - front, pose: FoePose = swing ? "hit" : u.cast ? "cast" : u.moving ? "walk" : u.cd <= 3 && !u.stun && !u.dead && gap <= u.range + 6 ? "wind" : "idle";
        const pace = pose === "walk" ? 5 + u.speed * 2.4 : pose === "cast" ? 10 : u.boss && u.stage === 2 ? 9 : 5;
        const spr = foeSprite(bunny ? u.kind : lookOf(u.kind, u.reborn !== undefined), u.tier, bunny || !u.boss || !u.dead ? pose : "idle", bunny ? (jump > 2 ? 1 : 0) : Math.floor(time * pace + u.id * 1.7) % FOE_FRAMES[pose], u.form, isCaptain(u));
        // quem cai tomba para trás; o zumbi deita e levanta
        const lift = tossed(u), ex = x + lift.x, down = u.dead ? (1 - s.fade) * (u.boss ? 0.35 : 1.3) : s.rise ? (Math.PI / 2) * (1 - smooth(1 - s.rise / 0.9)) : 0;
        const tremble = u.cast && !opts.calm ? Math.round(Math.sin(time * 70) * (u.charge < 6 ? 1 : 0)) : 0, ey = y - lift.y + (u.dead && foe.floats ? (1 - s.fade) * 8 : 0);
        const tall = bunny ? spr.fy : foe.tall;
        blit(spr, ex + tremble, ey - jump, s.hurt > 0 && !(u.boss && u.shield > 0), s.fade, u.form === "sleep" ? 0.14 : down);
        if (u.boss && u.shield > 0 && !u.dead) { g.globalAlpha = 0.16 + 0.3 * (u.shield / u.maxShield); g.strokeStyle = "#c7a6ff"; g.lineWidth = 2; g.beginPath(); g.ellipse(Math.round(x), y - 44, 44, 52, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
        if (u.boss && u.open > 0 && !opts.calm && Math.random() < dt * 20) add({ x: x - 24 + Math.random() * 48, y: y - Math.random() * foe.tall, vy: -14, life: 0.5, max: 0.5, size: 2, color: "#e6d0ff", add: true });
        if (still && !u.dead) held(g, u, ex, ey, tall, time);
        else if (u.stun > 0 && !u.dead && !s.rise) for (let i = 0; i < 3; i++) { g.fillStyle = "#ffe14a"; g.fillRect(Math.round(x + Math.cos(time * 6 + i * 2.1) * 10), Math.round(y - tall - 2 + Math.sin(time * 6 + i * 2.1) * 3), 2, 2); }
        if (!u.dead) {
          const hy = ey - jump - tall - 5;
          if (!u.boss) {
            bar(g, ex, hy, 16 + u.tier * 5, u.hp / u.maxHp, u.medic ? "#5fd88a" : u.hunt ? "#ffa53a" : "#ff6a5c");
            // a cruz do curandeiro
            if (u.medic) { const cx = Math.round(ex - 12 - u.tier * 2.5), cy = Math.round(hy); dot(g, cx - 5, cy - 3, 9, 9, "#0e0c14"); dot(g, cx - 4, cy, 7, 3, "#7dffb0"); dot(g, cx - 2, cy - 2, 3, 7, "#7dffb0"); }
            if (u.cast) { const w = 16 + u.tier * 5; dot(g, ex - w / 2, hy + 4, w, 3, "#0e0c14"); dot(g, ex - w / 2 + 1, hy + 5, Math.round((w - 2) * (1 - u.charge / u.chargeMax)), 1, "#ffc23a"); dot(g, ex - 1, hy - 9, 2, 5, "#ffc23a"); dot(g, ex - 1, hy - 3, 2, 2, "#ffc23a"); }
          }
          // quem está mirando nele: uma setinha da cor de cada herói
          const by = sim.units.filter((h) => h.side === "hero" && !h.dead && h.aim === u.id), ay = u.boss ? ey - tall - 8 : hy - (u.cast ? 14 : 5);
          by.forEach((h, i) => { const ax = ex - (by.length - 1) * 4 + i * 8, c = skins[h.slot]?.ring ?? "#ffffff"; dot(g, ax - 3, ay - 1, 7, 4, "#0e0c14"); dot(g, ax - 2, ay, 5, 1, c); dot(g, ax - 1, ay + 1, 3, 1, c); dot(g, ax, ay + 2, 1, 1, c); });
        }
        continue;
      }

      const skin = skins[u.slot];
      if (!skin) continue;
      if (u.dead) { fallen(u, s, art && skin.hero ? artSprite(skin.hero, "attack2", 0, skin.wear) : heroSprite(skin.look, "down", 0), art?.tall ?? 36, art?.wide ?? 10, skin.ring); continue; }
      const running = sim.phase === "walk" || u.moving, around = halos.get(u.id)!;
      if (art && skin.hero) {
        if (!now) continue;
        // o brilho do equipamento fica na ponta da arma, na cor da raridade
        if (skin.look.glow && now.pose !== "special") glow(g, Math.round(x + art.muzzle[0] - 4), y + art.muzzle[1] + 4, 11, skin.look.glow, 0.45 + Math.sin(time * 4) * 0.12);
        const spr = artSprite(skin.hero, now.pose, now.f, skin.wear);
        blit(spr, x + now.x, y - now.y);
        around.front(spr);
        if (s.hurt > 0 && now.y < 4) blit(spr, x + now.x, y - now.y, true, 0.4);
        if (u.immortal > 0) { g.globalAlpha = 0.6; g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(x), y - art.tall / 2, art.wide + 8, art.tall / 2 + 7, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
        if (u.form && u.shield > 0) guarded(g, u.form, x + now.x, y - now.y, art, time, Math.min(1, u.formFor / 6));
        if (u.fury > 0 && !opts.calm && Math.random() < dt * 14) add({ x: x - 12 + Math.random() * 24, y: y - Math.random() * art.tall, vy: -30, life: 0.5, max: 0.5, size: 2, color: Math.random() > 0.5 ? "#8ae04a" : "#e0ffb0" });
        // herói cochilando ou com esporos, que cortam a cura
        if (u.stun > 0) held(g, { form: "sleep", formFor: 9 }, x + now.x, y - now.y, art.tall, time);
        if (u.sore > 0 && !opts.calm && Math.random() < dt * 12) add({ x: x - 10 + Math.random() * 20, y: y - 4 - Math.random() * art.tall, vy: -10, life: 0.6, max: 0.6, size: 2, color: "#8fd04a" });
        if (sim.phase !== "dead" && now.y < 4) bar(g, x + now.x, y - art.tall - 10, 24, u.hp / u.maxHp, u.hp / u.maxHp < 0.3 ? "#ffb02e" : "#5fe08a", u.maxShield ? u.shield / u.maxShield : 0);
        continue;
      }
      const pose = swing ? "attack" : running ? "run" : "idle";
      blit(heroSprite(skin.look, pose, pose === "idle" ? Math.floor(time * 2.4 + u.slot * 0.5) : tick), x, y - hop, s.hurt > 0);
      around.front();
      if (u.immortal > 0) { g.globalAlpha = 0.6; g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(x), y - 18, 17, 25, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (sim.phase !== "dead") bar(g, x, y - (skin.look.gear.head === "coven" ? 51 : skin.look.gear.head ? 47 : 39), 24, u.hp / u.maxHp, u.hp / u.maxHp < 0.3 ? "#ffb02e" : "#5fe08a");
    }

    paintAll(g, false);

    if (piano > 0) {
      const before = piano;
      piano = Math.max(0, piano - dt);
      const foes = sim.units.filter((u) => u.side === "enemy" && !u.dead), cx = foes.length ? foes.reduce((a, u) => a + px(u), 0) / foes.length : vw * 0.7, t = Math.min(1, (0.55 - piano) / 0.25);
      blit(pianoSprite(), cx, -20 + (ROW_Y[1] + 14) * t * t, false, Math.min(1, piano * 5));
      if (before > 0.3 && piano <= 0.3) { burst(cx, ROW_Y[1], "#f3ecda", 30, 80); shake = Math.max(shake, 0.35); }
    }
    if (urn > 0) { urn = Math.max(0, urn - dt); glow(g, Math.round(sx(74)), 92, 40, "#7fffd4", Math.min(0.7, urn)); blit(urnSprite(), sx(74), 106 - (1.1 - urn) * 14, false, Math.min(1, urn * 3)); }

    // brasas de quem está queimando por dentro e as marcas da Exposição
    if (!opts.calm) for (const d of sim.embers ?? []) { const u = find(d.to); if (u && !u.dead && Math.random() < dt * 8) add({ x: px(u) - 8 + Math.random() * 16, y: ROW_Y[u.row] - Math.random() * 26, vy: -26, life: 0.5, max: 0.5, size: 2, color: Math.random() > 0.5 ? "#c08cff" : "#f0d8ff", add: true }); }
    for (const u of sim.units) if (u.marks && !u.dead && !u.hidden) for (let i = 0; i < u.marks; i++) { g.fillStyle = "#0a1014"; g.fillRect(Math.round(px(u)) - u.marks * 2 + i * 4 - 1, ROW_Y[u.row] + 4, 4, 4); g.fillStyle = "#c08cff"; g.fillRect(Math.round(px(u)) - u.marks * 2 + i * 4, ROW_Y[u.row] + 5, 2, 2); }

    shots = shots.filter((s) => (s.life -= dt) > 0);
    for (const s of shots) {
      const t = 1 - s.life / s.max, x = s.x0 + (s.x1 - s.x0) * t, y = s.y0 + (s.y1 - s.y0) * t;
      if (s.kind === "beam") {
        g.globalCompositeOperation = "lighter";
        for (const [w, c, a] of [[9, s.color, 0.35], [5, s.color, 0.7], [2, "#ffffff", 1]] as const) { g.globalAlpha = a * Math.min(1, s.life * 5); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(s.x0, s.y0); g.lineTo(s.x1, s.y1); g.stroke(); }
        g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
        glow(g, s.x1, s.y1, 22, s.color, 0.6);
      } else if (s.kind === "zap") {
        // raio: quatro quebras que tremem a cada quadro
        for (const [c, w] of [[s.color, 2], ["#ffffff", 1]] as const) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = Math.min(1, s.life * 9); g.beginPath(); g.moveTo(s.x0, s.y0); for (let i = 1; i < 5; i++) g.lineTo(s.x0 + ((s.x1 - s.x0) * i) / 5, s.y0 + ((s.y1 - s.y0) * i) / 5 + (Math.random() - 0.5) * 14); g.lineTo(s.x1, s.y1); g.stroke(); }
        g.globalAlpha = 1;
      } else if (s.kind === "crow") blit(crowSprite(Math.floor(time * 14)), x, y - Math.sin(t * Math.PI) * 14);
      else {
        const arc = s.kind === "bomb" ? Math.sin(t * Math.PI) * 22 : 0, dir = s.x1 > s.x0 ? 1 : -1;
        if (s.kind === "bolt") for (let i = 1; i < 4; i++) { g.globalAlpha = 0.5 / i; g.fillStyle = s.color; g.fillRect(Math.round(x - dir * i * 6), Math.round(y), 6, 1); }
        g.globalAlpha = 1; g.fillStyle = s.color; g.fillRect(Math.round(x) - 2, Math.round(y - arc) - 1, s.kind === "bomb" ? 4 : 5, s.kind === "bomb" ? 4 : 2);
        g.fillStyle = "#ffffff"; g.fillRect(Math.round(x), Math.round(y - arc), 2, 1);
        if (!opts.calm) glow(g, Math.round(x), Math.round(y - arc), 9, s.color, 0.4);
      }
    }

    parts = parts.filter((p) => (p.life -= dt) > 0);
    for (const p of parts) {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.g > 0 && p.y > 176) { p.y = 176; p.vy *= -0.3; }
      g.globalAlpha = Math.min(1, (p.life / p.max) * 1.6);
      g.globalCompositeOperation = p.add ? "lighter" : "source-over";
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";

    floats = floats.filter((f) => (f.life -= dt) > 0);
    for (const f of floats) { f.y -= dt * 22; if (f.word) { pixelLabel(g, f.text, Math.max(46, Math.min(vw - 46, f.x)), f.y, "text", f.color, Math.min(1, f.life * 3)); continue; } g.globalAlpha = Math.min(1, f.life * 3); pixelText(g, f.text, f.x, f.y, f.color, f.big ? 2 : 1); }
    g.globalAlpha = 1;

    // luz e escuro só por cima do que está pintado, para não preencher o que é transparente
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-atop";
    if (white > 0 && !opts.calm) { g.fillStyle = `rgba(255,246,224,${Math.min(0.55, white * 1.4)})`; g.fillRect(-8, -8, vw + 16, VIEW_H + 16); }
    if (curtain > 0 && !opts.clear) { curtain -= dt; const h = Math.round(17 * smooth(Math.min(1, curtain * 3)) * smooth(Math.min(1, (1.7 - curtain) * 6))); g.fillStyle = "#07060b"; g.fillRect(-8, -8, vw + 16, h + 8); g.fillRect(-8, VIEW_H - h, vw + 16, h + 8); }
    if (fade > 0) { g.fillStyle = `rgba(6,5,10,${Math.min(1, fade)})`; g.fillRect(-8, -8, vw + 16, VIEW_H + 16); }
    // no OBS quem apaga o palco é a página, tirando a cor
    if (sim.phase === "dead" && !opts.clear) { g.fillStyle = "rgba(10,6,14,0.62)"; g.fillRect(-8, -8, vw + 16, VIEW_H + 16); }
    g.globalCompositeOperation = "source-over";

    // com a gaveta aberta, o que fica no alto se centra na parte do palco que sobra
    const clear = Math.round(vw * (1 - Math.max(menu, stats?.covered ?? 0)));
    const chief = sim.phase === "fight" ? sim.units.find((u) => u.boss && (!u.dead || (seen.get(u.id)?.fade ?? 0) > 0.05)) : undefined;
    if (chief) {
      const k = Math.max(0, chief.hp / chief.maxHp);
      if (bossId !== chief.id) { bossId = chief.id; ghost = 1; }
      ghost = k > ghost ? k : Math.max(k, ghost - dt * 0.22);
      bossBar(g, stats?.covered ? clear - 42 : clear, chief, ghost, time, opts.text, seen.get(chief.id)?.fade ?? 1);
    }
    if (opts.clear?.wave && sim.phase !== "dead") {
      const wave = Math.max(1, sim.wave + (sim.phase === "walk" ? 1 : 0)), name = (opts.text.hud?.wave(wave) ?? "").toUpperCase(), w = labelWidth(name, "display") + 14;
      if (wave !== shown) { shown = wave; pop = 0.5; }
      pop = Math.max(0, pop - dt);
      // a placa fica pendurada embaixo da rua: no alto ela flutuaria longe da luta, e em cima do chão cobriria os pés
      const x = Math.round((vw - w) / 2); dot(g, x, VIEW_H, w, 17, "#0e0c14", 0.88); dot(g, x, VIEW_H, w, 1, "#dfb15e", 1);
      pixelLabel(g, name, vw / 2, VIEW_H + 9, "display", pop > 0 ? "#ffffff" : "#ffefd7");
    }
    if (hud && stats && !opts.clear) {
      const wave = Math.max(1, sim.wave + (sim.phase === "walk" ? 1 : 0));
      if (wave !== shown) { shown = wave; pop = 0.5; }
      pop = Math.max(0, pop - dt);
      // com o time caído, o alto fica livre para o resumo da run
      if (wide && !(sim.phase === "dead" && stats.covered)) statsCorner(g, sim.phase === "dead" ? { ...stats, goal: undefined } : stats, hud, whole, chief ? wave : 0); else if (chief && !wide) waveCorner(g, vw, wave);
      if (!chief && (wide || !opts.mini) && sim.phase !== "dead") wavePlate(g, clear, wave, scene, hud, pop, bigEvery(sim.place));
      if (!chief && !wide && !opts.mini && stats.goal && sim.phase !== "dead" && !omenNow(sim)) pixelLabel(g, stats.goal, clear / 2, 39, "text", "#ffd98a");
      const guest = sim.units.find((u) => !u.dead && isRare(u.kind));
      if (!chief && sim.phase !== "dead") { if (omenNow(sim)) notice(g, clear, opts.text.omen, "#ff8a7a", time); else if (guest && isRare(guest.kind)) notice(g, clear, opts.text.rares[guest.kind], "#ffcf7a", time); }
      const team = lineup(sim).map((u): HudHero => {
        const art = artFor(u), skin = skins[u.slot];
        return { name: stats.names[u.slot] ?? "", level: stats.levels?.[u.slot], share: stats.shares?.[u.slot], face: art && skin?.hero ? artSprite(skin.hero, "idle", 0, skin.wear) : heroSprite(skin.look, "idle", 0), tall: art?.tall ?? 30, ring: skin.ring, hp: u.hp / u.maxHp, shield: u.shield / u.maxHp, charge: charged(u), dead: u.dead, back: u.back };
      });
      // no palco largo o resumo da run cobre a faixa dos heróis: ela fica vazia
      consolePanel(g, vw, wide && sim.phase === "dead" ? [] : team, wide ? null : stats, hud, whole, time, opts.mini, Math.round(vw * (1 - (stats.menu ?? 0))));
    }

    const og = out.getContext("2d")!;
    og.imageSmoothingEnabled = false;
    og.clearRect(0, 0, out.width, out.height);
    og.drawImage(small.c, 0, 0, out.width, out.height);
    if (opts.mini && hud && stats && !wide && !opts.clear) {
      // a letra grande é escrita já na tela ampliada, cada ponto dela com uma vez e meia o tamanho dos outros
      const s = Math.round(k * 1.5), q = k / s, plate = !chief && sim.phase !== "dead";
      og.setTransform(s, 0, 0, s, 0, 0);
      if (plate) wavePlate(og, vw * q, Math.max(1, shown), scene, hud, pop, bigEvery(sim.place));
      facts(og, vw * q, (VIEW_H + 58) * q, stats, hud, whole);
      og.setTransform(1, 0, 0, 1, 0, 0);
    }
  };
  return { frame, reset };
}

/** Inimigo sem poder agir: a pedra racha antes de soltar e quem dorme solta letras Z. */
function held(g: CanvasRenderingContext2D, u: Pick<Unit, "form" | "formFor">, x: number, y: number, tall: number, time: number) {
  if (u.form === "sleep") {
    for (let i = 0; i < 3; i++) { const q = (time * 0.7 + i / 3) % 1, s = 3 + i, a = Math.min(1, q * 5, (1 - q) * 3), zx = x + 4 + i * 5 + Math.sin(q * 6) * 2, zy = y - tall - q * 18; dot(g, zx, zy, s, 1, "#e4ecff", a); dot(g, zx, zy + s - 1, s, 1, "#e4ecff", a); for (let j = 0; j < s; j++) dot(g, zx + s - 1 - j, zy + j, 1, 1, "#e4ecff", a); }
    return;
  }
  if (u.formFor > 6) { const q = (time * 1.3) % 1; line(g, x - 9 + q * 16, y - tall * 0.8, x - 13 + q * 16, y - tall * 0.25, 1, "#ffffff", 0.35 * (1 - q)); return; }
  const n = 7 - u.formFor, h = tall * 0.8, far = Math.min(1, n / 4);
  line(g, x - 2, y - h, x + 3 * far, y - h * (1 - 0.35 * far), 1, "#1a1820"); line(g, x + 3, y - h * 0.65, x + 3 - 8 * far, y - h * (0.65 - 0.35 * far), 1, "#1a1820"); line(g, x - 1, y - h * 0.5, x - 1 + 8 * far, y - h * (0.5 - 0.3 * far), 1, "#1a1820");
}

/** Proteção em volta de um aliado: o cubo de gosma do Viscous. */
function guarded(g: CanvasRenderingContext2D, form: Form, x: number, y: number, art: HeroArt, time: number, a: number) {
  const w = art.wide + 7, h = art.tall + 7, top = y - h + 2, wob = Math.sin(time * 5);
  if (form === "cube") {
    dot(g, x - w, top, w * 2, h, "#3ee04a", 0.3 * a); dot(g, x - w - 1, top - 1 + (wob > 0 ? 1 : 0), w * 2 + 2, 2, "#d8ffd0", 0.95 * a); dot(g, x - w - 1, y + 1, w * 2 + 2, 2, "#188a2c", 0.95 * a);
    dot(g, x - w - 1, top, 2, h, "#8aff8a", 0.95 * a); dot(g, x + w - 1, top, 2, h, "#188a2c", 0.95 * a); dot(g, x - w + 4, top + 4, 3, 9, "#ffffff", 0.75 * a); dot(g, x - w + 4, top + 15, 3, 3, "#ffffff", 0.6 * a);
    for (let i = 0; i < 4; i++) { const q = (time * 0.5 + i / 4) % 1; oval(g, x - w + 8 + ((i * 11) % (w * 2 - 14)), y - 3 - q * (h - 10), 1 + (i % 2), 1 + (i % 2), "#d8ffd0", 0.6 * a * (1 - q)); }
  }
}

function bar(g: CanvasRenderingContext2D, cx: number, y: number, w: number, k: number, color: string, shield = 0) {
  const x = Math.round(cx - w / 2), full = Math.max(1, Math.round((w - 2) * Math.max(0, k)));
  g.fillStyle = "#0e0c14"; g.fillRect(x, Math.round(y), w, 4);
  g.fillStyle = color; g.fillRect(x + 1, Math.round(y) + 1, full, 2);
  g.fillStyle = shade(color, 0.45); g.fillRect(x + 1, Math.round(y) + 1, full, 1);
  // escudo: uma linha azul por cima da vida
  if (shield > 0) { g.fillStyle = "#0e0c14"; g.fillRect(x, Math.round(y) - 2, w, 3); g.fillStyle = "#8fd8ff"; g.fillRect(x + 1, Math.round(y) - 1, Math.max(1, Math.round((w - 2) * Math.min(1, shield))), 1); }
}

/** Barra do chefão em pixels: moldura de latão com o olho dele, vida que escorre, marcas de mudança, escudo e o golpe que vem. */
function bossBar(g: CanvasRenderingContext2D, vw: number, u: Unit, ghost: number, time: number, text: StageText, fade: number) {
  const w = Math.min(224, vw - 44), x = Math.round((vw - w) / 2) + 6, y = 24, k = Math.max(0, u.hp / u.maxHp), rage = u.stage === 2, iris = foeOf(u).shot;
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = `rgba(8,6,12,${0.5 * fade})`; g.fillRect(0, 0, vw, 40);
  const band = g.createLinearGradient(0, 40, 0, 52); band.addColorStop(0, `rgba(8,6,12,${0.5 * fade})`); band.addColorStop(1, "rgba(8,6,12,0)"); g.fillStyle = band; g.fillRect(0, 40, vw, 12);
  g.globalCompositeOperation = "source-over";
  pixelLabel(g, text.boss(u.kind).toUpperCase(), x + w / 2, 12, "display", "#ffefd7", fade);
  const box = (bx: number, by: number, bw: number, bh: number, c: string) => dot(g, bx, by, bw, bh, c, fade);
  // moldura
  box(x - 2, y - 2, w + 4, 13, "#0e0c14"); box(x - 1, y - 1, w + 2, 11, "#b07a30"); box(x - 1, y - 1, w + 2, 1, "#ffe6a8"); box(x - 1, y + 9, w + 2, 1, "#5a3a1c"); box(x, y, w, 9, "#1c0f16");
  const full = Math.round(w * k), lag = Math.round(w * ghost), hot = rage && Math.sin(time * 9) > 0;
  box(x, y, lag, 9, "#f3d9a8");
  if (full > 0) { box(x, y, full, 9, hot ? "#f0503c" : "#d0313c"); box(x, y, full, 2, hot ? "#ffb08a" : "#f4776c"); box(x, y + 6, full, 3, hot ? "#b82a30" : "#8f1c30"); box(x + full - 1, y, 1, 9, "#ffe0d0"); }
  for (let i = 1; i < 10; i++) box(x + Math.round((w * i) / 10), y + 6, 1, 3, "#0e0c14");
  // pontos em que a luta muda
  planOf(u.kind).marks.forEach((m, i) => { const mx = x + Math.round(w * m), past = u.stage > i; box(mx, y, 1, 9, "#0e0c14"); box(mx - 2, y - 4, 5, 1, "#0e0c14"); box(mx - 2, y - 3, 5, 2, past ? "#6a5238" : "#ffe6a8"); box(mx - 1, y - 1, 3, 1, past ? "#6a5238" : "#ffe6a8"); });
  // ponta direita e medalhão com o olho
  box(x + w + 1, y + 1, 3, 7, "#0e0c14"); box(x + w + 1, y + 2, 2, 5, "#c89a4e"); box(x + w + 3, y + 3, 3, 3, "#0e0c14"); box(x + w + 3, y + 4, 2, 1, "#ffe6a8");
  const mx = x - 8, my = y + 4; oval(g, mx, my, 11, 11, "#0e0c14", fade); oval(g, mx, my, 10, 10, "#b07a30", fade); oval(g, mx - 0.5, my - 0.5, 9, 9, "#dfb15e", fade); oval(g, mx, my, 7.5, 7.5, "#150d1c", fade);
  const look = Math.round(Math.sin(time * 1.3) * 2), blink = time % 4 < 0.12; if (!blink) { oval(g, mx + look * 0.5, my, 5.5, u.cast ? 5.5 : 4.5, iris, fade); oval(g, mx + look, my, 2, 3, "#150d1c", fade); box(mx + look - 2, my - 3, 1, 1, "#ffffff"); } else box(mx - 5, my, 11, 1, iris);
  // duas vidas: um losango para cada uma embaixo do medalhão, e o da primeira apaga
  if (planOf(u.kind).second) for (const [i, on] of [u.reborn === undefined, true].entries()) { const lx = x - 3 - i * 10, ly = y + 21; for (let r = 0; r < 4; r++) box(lx - r, ly - 4 + r, r * 2 + 1, 9 - r * 2, "#0e0c14"); for (let r = 0; r < 3; r++) box(lx - r, ly - 3 + r, r * 2 + 1, 7 - r * 2, on ? iris : "#4a3a44"); }
  // escudo por baixo da vida, em gomos; exposto pisca
  let below = y + 13;
  if (u.maxShield > 0) {
    const n = 12, cell = Math.floor((w - 8) / n), lit = u.open > 0 ? 0 : Math.ceil((u.shield / u.maxShield) * n);
    for (let i = 0; i < n; i++) { box(x + 6 + i * cell, below - 1, cell - 1, 4, "#0e0c14"); box(x + 7 + i * cell, below, cell - 3, 2, i < lit ? "#c7a6ff" : u.open > 0 && Math.sin(time * 14) > 0 ? "#ff6a5c" : "#3a2c4e"); }
    below += 6;
  }
  if (u.cast) { const cw = 74, cx = Math.round(x + w / 2 - cw / 2); box(cx - 1, below - 1, cw + 2, 5, "#0e0c14"); box(cx, below, Math.round(cw * (1 - u.charge / u.chargeMax)), 3, "#ffb02e"); box(cx, below, Math.round(cw * (1 - u.charge / u.chargeMax)), 1, "#fff0b0"); pixelLabel(g, text.skills[u.cast].toUpperCase(), x + w / 2, below + 11, "display", "#ffd98a", fade); }
}

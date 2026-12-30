import type { SimEvent } from "./engine";
import { getPrefs } from "./prefs";

/** Sons do jogo, no jeito dos consoles antigos: tudo sintetizado na hora, sem arquivo. */

type Out = { a: AudioContext; to: AudioNode };
type Sound = { /** Intervalo mínimo entre dois iguais, em segundos: a luta tem muito golpe junto. */ gap: number; play: (o: Out) => void };

const beep = ({ a, to }: Out, from: number, till: number, dur: number, gain: number, kind: OscillatorType = "square", wait = 0) => {
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + wait;
  o.type = kind;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(till, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(to);
  o.start(t);
  o.stop(t + dur);
};
const hiss = ({ a, to }: Out, freq: number, dur: number, gain: number, wait = 0) => {
  const n = Math.ceil(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; g.gain.value = gain;
  s.connect(f).connect(g).connect(to);
  s.start(a.currentTime + wait);
};
const tune = (o: Out, notes: number[], step: number, gain: number, kind: OscillatorType = "square") => notes.forEach((n, i) => beep(o, n, n, step * 1.6, gain, kind, i * step));

const SOUNDS = {
  hit: { gap: 0.11, play: (o) => { hiss(o, 900 + Math.random() * 500, 0.06, 0.28); beep(o, 190, 90, 0.05, 0.07); } },
  crit: { gap: 0.16, play: (o) => { hiss(o, 1900, 0.1, 0.4); beep(o, 520, 130, 0.1, 0.12); } },
  hurt: { gap: 0.2, play: (o) => beep(o, 150, 60, 0.1, 0.14, "triangle") },
  special: { gap: 0.25, play: (o) => { beep(o, 220, 880, 0.2, 0.09, "sawtooth"); hiss(o, 2600, 0.24, 0.2, 0.08); } },
  heal: { gap: 0.5, play: (o) => tune(o, [523, 784], 0.07, 0.06, "triangle") },
  pop: { gap: 0.12, play: (o) => { beep(o, 330, 70, 0.14, 0.1); hiss(o, 500, 0.12, 0.22); } },
  coin: { gap: 0.18, play: (o) => tune(o, [988, 1319], 0.05, 0.04) },
  loot: { gap: 0.3, play: (o) => tune(o, [659, 784, 988, 1319], 0.07, 0.07) },
  cosmetic: { gap: 1, play: (o) => { tune(o, [523, 659, 784, 1047, 1319, 1568], 0.1, 0.09); tune(o, [262, 330, 392, 523], 0.15, 0.06, "triangle"); } },
  down: { gap: 0.3, play: (o) => beep(o, 392, 82, 0.5, 0.13, "sawtooth") },
  back: { gap: 0.3, play: (o) => tune(o, [392, 523, 659, 784], 0.08, 0.07, "triangle") },
  crack: { gap: 0.5, play: (o) => { hiss(o, 3200, 0.3, 0.45); tune(o, [784, 1175], 0.08, 0.08); } },
  cut: { gap: 0.2, play: (o) => tune(o, [880, 1175], 0.05, 0.07) },
  piano: { gap: 0.5, play: (o) => { for (const n of [131, 165, 185, 233]) beep(o, n, n, 0.7, 0.07, "triangle", 0.25); hiss(o, 300, 0.4, 0.6, 0.25); } },
  boss: { gap: 1, play: (o) => { tune(o, [110, 104, 98, 73], 0.2, 0.15, "sawtooth"); hiss(o, 140, 0.9, 0.6); } },
  // cartão que desliza e encaixa: a troca de local na Jornada
  flip: { gap: 0.08, play: (o) => { hiss(o, 1500, 0.07, 0.24); hiss(o, 2600, 0.05, 0.16, 0.05); tune(o, [392, 587], 0.05, 0.05, "triangle"); } },
  // a voz do Mercador no treino: um estalinho por sílaba
  talk: { gap: 0.07, play: (o) => { const n = 150 + Math.random() * 60; beep(o, n, n * 0.8, 0.045, 0.045, "triangle"); } },
  wipe: { gap: 1, play: (o) => tune(o, [392, 349, 311, 196], 0.17, 0.1) },
} satisfies Record<string, Sound>;
export type SoundKey = keyof typeof SOUNDS;

/** Que som cada acontecimento da luta faz; a maioria não faz nenhum. `heroes` diz se quem caiu é do time. */
export function soundOf(e: SimEvent, isHero: (id: number) => boolean): SoundKey | null {
  switch (e.t) {
    case "damage": return e.side === "hero" ? "hurt" : e.crit ? "crit" : "hit";
    case "ability": return "special";
    case "heal": case "urn": return "heal";
    case "die": return isHero(e.id) ? "down" : "pop";
    case "return": case "revive": return "back";
    case "exposed": case "rebirth": return "crack";
    case "interrupt": return "cut";
    case "souls": return "coin";
    case "level": return "cosmetic";
    case "jewel": return "cosmetic";
    case "loot": case "cosmetic": case "piano": case "boss": case "wipe": return e.t;
    default: return null;
  }
}

let ctx: AudioContext | undefined, master: GainNode | undefined;
/** O alto-falante do jogo, o mesmo para sons e música. O navegador só deixa tocar depois do primeiro clique na página. */
export function getAudio(): AudioContext | undefined {
  if (typeof AudioContext === "undefined" || !navigator.userActivation?.hasBeenActive) return undefined;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}
const last = new Map<SoundKey, number>();

export function playSound(key: SoundKey) {
  const { sound, volume } = getPrefs();
  const a = sound && volume ? getAudio() : undefined;
  if (!a) return;
  if (!master) { master = a.createGain(); master.connect(a.destination); }
  if (a.currentTime - (last.get(key) ?? -9) < SOUNDS[key].gap) return;
  last.set(key, a.currentTime);
  // o ouvido percebe volume em curva: ao quadrado, cada passo parece igual
  master.gain.value = (volume / 10) ** 2 * 1.6;
  SOUNDS[key].play({ a, to: master });
}

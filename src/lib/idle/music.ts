import { getPrefs } from "./prefs";
import { getAudio } from "./sound";

/**
 * Música do jogo: um noir de Nova York assombrada, em ré menor, composto aqui e tocado por osciladores, sem arquivo.
 * São 68 compassos (uns 2min50) que voltam ao começo sem emenda: entrada, tema, ponte, cemitério, solo e tema de novo.
 */

const BEAT = 60 / 96;
type Voice = "bass" | "keys" | "horn" | "ghost" | "vibes" | "bell" | "kick" | "snare" | "ride";
/** `at` e `len` em segundos; `midi` é a altura da nota. */
export type Note = { voice: Voice; at: number; len: number; midi: number; gain: number };

/** Baixo e mãos do piano de cada acorde. */
const CHORDS: Record<string, { bass: number[]; keys: number[] }> = {
  Dm: { bass: [38, 41, 45], keys: [53, 57, 59, 64] }, Dc: { bass: [36, 41, 45], keys: [53, 57, 62] }, Bo: { bass: [35, 38, 41], keys: [53, 57, 62] }, Gm: { bass: [31, 34, 38], keys: [52, 55, 58, 62] },
  Bb: { bass: [34, 38, 41], keys: [50, 56, 60, 65] }, A7: { bass: [33, 37, 40], keys: [49, 55, 58, 64] }, C7: { bass: [36, 40, 43], keys: [52, 58, 62] }, F: { bass: [29, 33, 36], keys: [52, 57, 60] },
  BM: { bass: [34, 38, 41], keys: [50, 53, 57, 62] }, Em: { bass: [40, 43, 46], keys: [50, 55, 58, 62] }, D7: { bass: [38, 42, 45], keys: [54, 60, 63] }, Eb: { bass: [38, 39, 43], keys: [51, 55, 58, 62] },
};
/** Melodia: nota e duração em tempos; `r` é pausa e `|` só separa compassos. */
export const TUNES = {
  theme: "r.5 A4.5 D5 1 F5.5 E5 1.5 | D5 1.5 A4.5 B4 2 | r.5 Bb4.5 D5 1 G5.5 F5 1.5 | E5.5 F5.5 D5 1 A4 2 | r.5 D5.5 F5 1 Ab5.5 G5.5 F5 1 | E5 1.5 C#5.5 Bb4 1 A4 1 | D5 3 r1 | r1 A4.5 C#5.5 E5.5 G5.5 F5.5 E5.5",
  answer: "A5 1.5 F5.5 D5 2 | r.5 C5.5 D5.5 F5.5 A5 1 G5 1 | F5 1.5 D5.5 B4 2 | r.5 Bb4.5 D5.5 F5.5 Ab5 2 | G5 1 Bb5.5 A5.5 G5 1 E5 1 | C#5.5 E5.5 G5.5 Bb5.5 A5 1 G5 1 | F5.5 E5.5 D5 3 | r4",
  bridge: "Bb4 1 D5 1 F5 1.5 D5.5 | E5 2 r.5 C5.5 E5.5 G5.5 | A5 1.5 G5.5 F5 1 C5 1 | D5 3 r.5 D5.5 | E5 1 G5 1 Bb5 1.5 G5.5 | A5 1 C#5 1 E5 1 G5 1 | F5 2 D5 2 | r1 F#5.5 A5.5 C6 1 A5 1",
  graves: "A5 4 | Bb5 3 G5 1 | A5 2 F5 2 | G5 4 | F5 2 D5 2 | E5 3 C#5 1 | D5 4 | r4",
  solo: "D5.5 F5.5 A5.5 B5.5 A5.5 F5.5 D5 1 | r.5 A4.5 D5.5 E5.5 F5.5 E5.5 D5.5 B4.5 | Bb4.5 D5.5 G5.5 A5.5 Bb5 1 G5 1 | A5.5 F5.5 E5.5 D5.5 B4 1 r1 | Ab5.5 F5.5 D5.5 Bb4.5 D5.5 F5.5 Ab5 1 | G5.5 E5.5 C#5.5 A4.5 Bb4.5 C#5.5 E5.5 G5.5 | F5 1 D5 1 A4 2 | r2 E5.5 G5.5 C#5 1",
};
type Part = { bars: string; tune?: keyof typeof TUNES; voice?: Voice; gain?: number; /** Cemitério: sem bateria de jazz, com sino. */ still?: boolean };
const A = "Dm Dm Gm Dm Bb A7 Dm A7", A2 = "Dm Dc Bo Bb Gm A7 Dm A7", B = "Gm C7 F BM Em A7 Dm D7";
export const FORM: Part[] = [
  { bars: "Dm Dm Bb A7" }, { bars: A, tune: "theme", voice: "horn" }, { bars: A2, tune: "answer", voice: "horn" }, { bars: B, tune: "bridge", voice: "vibes" }, { bars: A, tune: "theme", voice: "horn" },
  { bars: "Dm Eb Dm Eb BM A7 Dm A7", tune: "graves", voice: "ghost", still: true }, { bars: A, tune: "solo", voice: "vibes" }, { bars: B, tune: "bridge", voice: "horn" }, { bars: A2, tune: "answer", voice: "ghost" },
];

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (name: string) => SEMI[name[0]] + (name.includes("#") ? 1 : name.includes("b") ? -1 : 0) + 12 * (Number(name.at(-1)) + 1);
/** Lê uma melodia: `[altura ou nada, começo, duração]`, em tempos. */
export function readTune(text: string): [number | null, number, number][] {
  let at = 0;
  return [...text.matchAll(/(r|[A-G][#b]?\d)\s*(\d*\.?\d+)/g)].map(([, name, len]) => { const start = at; at += Number(len); return [name === "r" ? null : midiOf(name), start, Number(len)]; });
}
/** Suingue: a segunda metade do tempo chega atrasada. */
const swing = (beat: number) => (beat % 1 === 0.5 ? beat + 0.14 : beat);

function write(): { notes: Note[]; length: number } {
  const notes: Note[] = [], bars = FORM.flatMap((p) => p.bars.split(" ").map((c) => ({ chord: CHORDS[c], still: p.still })));
  const put = (voice: Voice, beat: number, len: number, midi: number, gain: number) => { notes.push({ voice, at: swing(beat) * BEAT, len: len * BEAT, midi, gain }); };
  bars.forEach(({ chord, still }, i) => {
    const t = i * 4, next = bars[(i + 1) % bars.length].chord.bass[0], [root, third, fifth] = chord.bass;
    if (still) {
      put("bass", t, 3.8, root, 0.8); chord.keys.forEach((k, j) => put("keys", t + j * 0.5, 3, k, 0.5));
      if (i % 2 === 0) put("bell", t, 6, 62, 0.6);
      put("ride", t + 2, 1, 0, 0.35);
      return;
    }
    // baixo que caminha: raiz, terça, quinta e um passo de meio tom para o próximo acorde
    [root, third, fifth, next + (next > fifth ? -1 : 1)].forEach((m, j) => put("bass", t + j, 0.9, m, j ? 0.8 : 1));
    for (const [beat, len, gain] of i % 2 ? [[0.5, 0.5, 0.55], [2, 0.8, 0.65]] : [[0, 0.8, 0.7], [1.5, 0.6, 0.6]]) for (const k of chord.keys) put("keys", t + beat, len, k, gain);
    for (const [beat, gain] of [[0, 0.7], [1, 1], [1.5, 0.55], [2, 0.7], [3, 1], [3.5, 0.55]]) put("ride", t + beat, 0.3, 0, gain);
    put("kick", t, 0.3, 0, 0.8); put("kick", t + 2, 0.3, 0, 0.55); put("snare", t + 1, 0.2, 0, 0.7); put("snare", t + 3, 0.2, 0, 0.8);
    // virada antes de cada parte nova
    if (i % 8 === 3 && i > 3) for (const b of [2.5, 3.5]) put("snare", t + b, 0.12, 0, 0.55);
  });
  let bar = 0;
  for (const p of FORM) {
    if (p.tune && p.voice) for (const [midi, at, len] of readTune(TUNES[p.tune])) if (midi !== null) put(p.voice, bar * 4 + at, len, midi, p.gain ?? 1);
    bar += p.bars.split(" ").length;
  }
  put("bell", 0, 8, 62, 0.8); put("bell", 8, 8, 58, 0.6);
  return { notes: notes.sort((a, b) => a.at - b.at), length: bars.length * 4 * BEAT };
}
export const SCORE = write();

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
let grain: AudioBuffer | undefined;
/** Chiado de um segundo, reaproveitado pela bateria inteira. */
const noise = (a: BaseAudioContext) => {
  if (grain?.sampleRate === a.sampleRate) return grain;
  grain = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = grain.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return grain;
};
/** Toca uma nota em `t`. Cada voz é um timbre; serve para o alto-falante e para gravar em arquivo. */
export function playNote(a: BaseAudioContext, to: AudioNode, n: Note, t: number) {
  const g = a.createGain(), env = (peak: number, attack: number, hold: number, release: number) => {
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak * n.gain, t + attack);
    g.gain.setTargetAtTime(peak * n.gain * 0.55, t + attack, Math.max(0.05, hold)); g.gain.setTargetAtTime(0.0001, t + attack + hold, release / 4);
    return t + attack + hold + release * 1.6;
  };
  const osc = (type: OscillatorType, freq: number, end: number, into: AudioNode, level = 1, detune = 0) => {
    const o = a.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune;
    if (level === 1) o.connect(into); else { const l = a.createGain(); l.gain.value = level; o.connect(l).connect(into); }
    o.start(t); o.stop(end); return o;
  };
  const filter = (type: BiquadFilterType, freq: number, q = 0.7) => { const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; f.connect(g); return f; };
  const wobble = (o: OscillatorNode, cents: number, rate: number, end: number) => { const l = a.createOscillator(), d = a.createGain(); l.frequency.value = rate; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(cents, t + 0.35); l.connect(d).connect(o.detune); l.start(t); l.stop(end); };
  g.connect(to);
  const f = hz(n.midi);
  if (n.voice === "bass") { const end = env(0.34, 0.012, n.len * 0.7, 0.18), lp = filter("lowpass", 520); osc("triangle", f, end, lp); osc("sawtooth", f, end, lp, 0.22); }
  else if (n.voice === "keys") { const end = env(0.036, 0.008, n.len * 0.6, 0.3), lp = filter("lowpass", 1500); osc("triangle", f, end, lp); osc("square", f, end, lp, 0.25, 6); }
  else if (n.voice === "horn") { const end = env(0.085, 0.03, n.len * 0.82, 0.16), lp = filter("lowpass", 1900, 2); wobble(osc("square", f, end, lp), 14, 5.2, end); }
  else if (n.voice === "ghost") { const end = env(0.1, 0.14, n.len * 0.85, 0.5), o = osc("sine", f, end, g); o.frequency.setValueAtTime(f * 0.965, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.16); wobble(o, 32, 5.8, end); }
  else if (n.voice === "vibes") { const end = env(0.11, 0.004, n.len * 0.5, 0.7); osc("sine", f, end, g); osc("sine", f * 4, end, g, 0.16); }
  else if (n.voice === "bell") { const end = env(0.075, 0.004, 0.3, n.len * 0.5); for (const [m, l] of [[1, 1], [2.01, 0.55], [2.4, 0.4], [3.02, 0.25], [4.2, 0.14]]) osc("sine", f * m, end, g, l * 0.999); }
  else if (n.voice === "kick") { const end = env(0.3, 0.004, 0.05, 0.16), o = osc("sine", 110, end, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); }
  else {
    const ride = n.voice === "ride", end = env(ride ? 0.05 : 0.085, 0.003, ride ? 0.03 : 0.04, ride ? 0.22 : 0.18), s = a.createBufferSource();
    s.buffer = noise(a); s.connect(ride ? filter("highpass", 7000) : filter("bandpass", 1900, 0.8)); s.start(t, Math.random() * 0.5); s.stop(Math.min(end, t + 0.5));
  }
}

const AHEAD = 1.2;
let bus: GainNode | undefined, timer = 0;
/** Volume de 0 a 10, na mesma curva dos sons. */
export const setMusicVolume = (volume: number) => { if (bus) bus.gain.setTargetAtTime((volume / 10) ** 2 * 1.3, bus.context.currentTime, 0.06); };
export function stopMusic() {
  clearInterval(timer);
  const old = bus;
  bus = undefined;
  if (!old) return;
  // some em um instante, em vez de cortar no meio da nota
  old.gain.setTargetAtTime(0, old.context.currentTime, 0.08);
  setTimeout(() => old.disconnect(), 600);
}
/** Começa do início e repete até `stopMusic`. As notas são marcadas um pouco antes da hora, então um quadro lento não atrasa a música. */
export function startMusic() {
  const a = getAudio();
  if (!a || bus) return;
  bus = a.createGain();
  bus.gain.value = 0;
  bus.connect(a.destination);
  setMusicVolume(getPrefs().musicVolume);
  let zero = a.currentTime + 0.15, i = 0;
  const to = bus, fill = () => {
    // aba travada por muito tempo: retoma daqui em vez de despejar as notas atrasadas de uma vez
    const late = a.currentTime - (zero + SCORE.notes[i].at);
    if (late > 0.3) zero += late + 0.1;
    while (zero + SCORE.notes[i].at < a.currentTime + AHEAD) {
      playNote(a, to, SCORE.notes[i], zero + SCORE.notes[i].at);
      if (++i === SCORE.notes.length) { i = 0; zero += SCORE.length; }
    }
  };
  fill();
  timer = window.setInterval(fill, 250);
}

import { getPrefs, type Prefs } from "./prefs";
import { writeRun } from "./runMusic";
import { getAudio } from "./sound";

/**
 * Música do menu: uma valsa assombrada em ré menor, composta aqui e tocada por osciladores, sem arquivo.
 * O piano começa quase sozinho, as cordas chegam, o coro e os tímpanos levam ao auge, e tudo volta ao piano.
 * São 96 compassos de três tempos (uns 2min50) que voltam ao começo sem emenda.
 */

export const BEAT = 60 / 102, BAR = 3;
export type Voice = "piano" | "cello" | "strings" | "choir" | "horn" | "bell" | "drum" | "tick" | "spic" | "bass" | "snare" | "hat";
/** `at` e `len` em segundos; `midi` é a altura da nota. */
export type Note = { voice: Voice; at: number; len: number; midi: number; gain: number };

/** Baixo e mão do acompanhamento. Os tons menores vizinhos (ré, si bemol, fá sustenido) é que dão o arrepio. */
const CHORDS: Record<string, { bass: number; keys: [number, number, number, number] }> = {
  Dm: { bass: 38, keys: [50, 57, 62, 65] }, Bbm: { bass: 34, keys: [53, 58, 61, 65] }, "F#m": { bass: 30, keys: [49, 54, 57, 61] }, Gm: { bass: 31, keys: [50, 55, 58, 62] }, Eb: { bass: 39, keys: [51, 55, 58, 62] },
  A7: { bass: 33, keys: [49, 55, 58, 64] }, Bo: { bass: 35, keys: [50, 53, 56, 62] }, F: { bass: 41, keys: [48, 53, 57, 60] }, Gb: { bass: 30, keys: [49, 54, 58, 61] },
};
/** Melodia: nota e duração em tempos; `r` é pausa e `|` só separa compassos. */
export const TUNES = {
  theme: "A4 1 D5 1.5 E5.5 | F5 2 E5 1 | Db5 2 F5 1 | A4 3 | Bb4 1 D5 1.5 G5.5 | G5 1 F5.5 Eb5.5 D5 1 | C#5 2 E5 1 | r1 A4.5 Bb4.5 C#5 1 | D5 1 F5 1.5 A5.5 | Ab5 2 F5 1 | F5 1 Db5 1 Bb4 1 | C5 2 A4 1 | D5 1 Bb4 1 G4 1 | A4 1 C#5 1 E5 1 | D5 3 | r3",
  rise: "D4 2 G4 1 | Bb4 2 A4 1 | F4 2 Bb4 1 | Db5 2 C5 1 | C#5 3 | A4 1 B4 1 C#5 1 | E5 3 | C#5 1 Bb4 1 G4 1 | G4 1 Bb4 1 D5 1 | G5 2 F5 1 | F5 1 Db5 2 | Bb4 3 | A4 1 D5 1 F5 1 | Eb5 2 D5 1 | C#5 2 D5 1 | E5 3",
  graves: "F4 3 | D4 3 | Db4 3 | Bb3 3 | G4 3 | Bb4 2 A4 1 | A4 3 | C#4 3 | A4 3 | F4 3 | F4 2 Db4 1 | Bb3 3 | G4 3 | Eb4 2 D4 1 | C#4 3 | E4 3",
  shadow: "D3 3 | F3 2 E3 1 | Db3 3 | D3 2 A2 1 | G3 3 | Eb3 2 F3 1 | E3 3 | C#3 2 E3 1 | F3 3 | Ab3 2 F3 1 | Bb2 3 | A2 2 C3 1 | Bb2 1 D3 1 G3 1 | G3 2 E3 1 | D3 3 | r3",
};
/** Quanto toca junto: 0 só o piano, 1 valsa, 2 com cordas, 3 o auge, e "graves" quase para. */
type Mood = 0 | 1 | 2 | 3 | "graves";
type Part = { bars: string; mood: Mood; lead?: [keyof typeof TUNES, Voice, number, /** Oitavas acima. */ number?][] };
const A = "Dm Dm Bbm Dm Gm Eb A7 A7 Dm Bo Bbm F Gm A7 Dm Dm", B = "Gm Gm Bbm Bbm F#m F#m A7 A7 Gm Eb Bbm Gb Dm Eb A7 A7", G = "Dm Dm Bbm Bbm Eb Eb A7 A7";
export const FORM: Part[] = [
  { bars: "Dm Dm Bbm Bbm Dm Dm Eb A7", mood: 0 },
  { bars: A, mood: 1, lead: [["theme", "piano", 0.95]] },
  { bars: B, mood: 2, lead: [["rise", "cello", 1]] },
  { bars: A, mood: 3, lead: [["theme", "strings", 1], ["theme", "piano", 0.7, 1], ["shadow", "horn", 0.9]] },
  { bars: `${G} ${G}`, mood: "graves", lead: [["graves", "choir", 1]] },
  { bars: A, mood: 1, lead: [["theme", "piano", 0.85], ["shadow", "cello", 0.7]] },
  { bars: "Dm Bbm Dm Bbm Dm Eb Dm A7", mood: 0 },
];

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midiOf = (name: string) => SEMI[name[0]] + (name.includes("#") ? 1 : name.includes("b") ? -1 : 0) + 12 * (Number(name.at(-1)) + 1);
/** Lê uma melodia: `[altura ou nada, começo, duração]`, em tempos. */
export function readTune(text: string): [number | null, number, number][] {
  let at = 0;
  return [...text.matchAll(/(r|[A-G][#b]?\d)\s*(\d*\.?\d+)/g)].map(([, name, len]) => { const start = at; at += Number(len); return [name === "r" ? null : midiOf(name), start, Number(len)]; });
}

function write(): { notes: Note[]; length: number } {
  const notes: Note[] = [];
  let bar = 0;
  const put = (voice: Voice, beat: number, len: number, midi: number, gain: number) => {
    // mão de gente: cada nota chega um tiquinho fora do lugar e com força diferente, sempre igual a cada volta
    const k = Math.sin(notes.length * 12.9898 + midi) * 43758.5453, off = k - Math.floor(k);
    notes.push({ voice, at: beat * BEAT + off * (voice === "piano" ? 0.022 : 0.012), len: len * BEAT, midi, gain: gain * (0.88 + off * 0.24) });
  };
  for (const { bars, mood, lead = [] } of FORM) {
    const list = bars.split(" ");
    for (const [tune, voice, gain, up = 0] of lead) for (const [midi, at, len] of readTune(TUNES[tune])) if (midi !== null) put(voice, bar * BAR + at, len + (voice === "piano" ? 0.6 : 0.08), midi + up * 12, gain);
    list.forEach((name, i) => {
      const t = (bar + i) * BAR, { bass, keys } = CHORDS[name], run = (gain: number, up: number, order: number[]) => order.forEach((k, j) => { if (k >= 0) put("piano", t + j * 0.5, 3 - j * 0.5, keys[k] + up, gain * (j ? 1 : 1.2)); });
      if (mood === 0) {
        // caixinha de música quebrada: agudos soltos, com um buraco no meio
        run(0.68, 12, i % 2 ? [3, -1, 2, 1, -1, 2] : [0, 2, 3, -1, 2, 1]);
        if (i >= 2) put("strings", t, 3.2, keys[0], 0.3 + i * 0.03);
        if (i % 4 === 0) put("piano", t, 6, bass, 0.75);
      } else if (mood === "graves") {
        if (i % 2 === 0) { put("bell", t, 7, bass + 12, 0.8); put("cello", t, 6, bass, 0.55); put("piano", t + 1.5, 4, keys[3] + 12, 0.42); put("piano", t + 2, 4, keys[2] + 12, 0.36); }
        else put("piano", t + 1, 4, keys[1] + 12, 0.36);
        for (let b = 0; b < 3; b++) put("tick", t + b, 0.1, b ? 76 : 71, b ? 0.5 : 0.8);
      } else {
        put("piano", t, 3, bass, mood === 3 ? 1.05 : 0.85);
        if (mood === 3) put("piano", t, 3, bass - 12 < 24 ? bass : bass - 12, 0.7);
        run(mood === 3 ? 0.55 : 0.42, 0, mood === 1 ? (i % 2 ? [-1, -1, 1, 2, 3, -1] : [-1, -1, 1, -1, 2, 3]) : [-1, 1, 2, 3, 2, 1]);
        if (mood >= 2) for (const k of keys.slice(0, 3)) put("strings", t, 3.1, k, mood === 3 ? 0.5 : 0.34 + i * 0.01);
        if (mood === 3) {
          put("cello", t, 3, bass, 0.8);
          for (const k of [keys[1], keys[3]]) put("choir", t, 3.1, k, 0.55);
          put("drum", t, 1, bass, 1); if (i % 2) { put("drum", t + 2, 0.5, bass, 0.5); put("drum", t + 2.5, 0.5, bass, 0.65); }
        }
      }
    });
    // rufo que abre o auge
    if (mood === 2) for (let j = 0; j < 12; j++) put("drum", (bar + list.length - 1) * BAR + j * 0.25, 0.3, 33, 0.12 + j * 0.05);
    bar += list.length;
  }
  return { notes: notes.sort((a, b) => a.at - b.at), length: bar * BAR * BEAT };
}
export const SCORE = write();
export type Track = "menu" | "run";
let runScore: ReturnType<typeof write> | undefined;
/** A da run só é escrita quando toca pela primeira vez. */
export const scoreOf = (track: Track) => (track === "menu" ? SCORE : (runScore ??= writeRun()));

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
let grain: AudioBuffer | undefined;
/** Chiado de um segundo, reaproveitado por martelo, pele de tambor e relógio. */
const noise = (a: BaseAudioContext) => {
  if (grain?.sampleRate === a.sampleRate) return grain;
  grain = a.createBuffer(1, a.sampleRate, a.sampleRate);
  const d = grain.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return grain;
};
/** Sala vazia e grande: o eco é que tira o som de aparelho dos osciladores. Devolve onde ligar as notas. */
export function hall(a: BaseAudioContext, out: AudioNode): AudioNode {
  const input = a.createGain(), room = a.createConvolver(), wet = a.createGain(), hold = a.createDynamicsCompressor(), long = Math.floor(a.sampleRate * 2.8), echo = a.createBuffer(2, long, a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = echo.getChannelData(c);
    // quanto mais longe, mais abafado, como parede de pedra
    for (let i = 0, y = 0; i < long; i++) { const k = i / long; y += (Math.random() * 2 - 1 - y) * (0.5 - k * 0.42); d[i] = y * (1 - k) ** 3.2 * Math.min(1, i / (a.sampleRate * 0.012)); }
  }
  room.buffer = echo; wet.gain.value = 0.62;
  // o auge tem o triplo de notas da abertura: aqui ele é segurado para não estourar
  hold.threshold.value = -16; hold.knee.value = 12; hold.ratio.value = 4; hold.attack.value = 0.01; hold.release.value = 0.3;
  input.gain.value = 1.7;
  input.connect(hold); input.connect(room).connect(wet).connect(hold); hold.connect(out);
  return input;
}
let hammer: { a: BaseAudioContext; wave: PeriodicWave } | undefined;
/** Timbre de piano de feltro: o segundo e o terceiro harmônicos quase tão fortes quanto o som principal, e pouco brilho. */
const strung = (a: BaseAudioContext) => {
  if (hammer?.a !== a) hammer = { a, wave: a.createPeriodicWave(new Float32Array(10), new Float32Array([0, 1, 0.52, 0.3, 0.17, 0.1, 0.07, 0.02, 0.03, 0.015])) };
  return hammer.wave;
};

/** Toca uma nota em `t`. Cada voz é um timbre; serve para o alto-falante e para gravar em arquivo. */
export function playNote(a: BaseAudioContext, to: AudioNode, n: Note, t: number) {
  const g = a.createGain(), side = a.createStereoPanner(), f = hz(n.midi), v = n.voice;
  // piano aberto do grave à esquerda para o agudo à direita, e o resto em volta dele
  side.pan.value = v === "piano" ? Math.max(-0.5, Math.min(0.5, (n.midi - 62) / 45)) : { cello: 0.3, strings: -0.25, choir: 0.1, horn: 0.35, bell: -0.35, drum: 0, tick: 0.45, spic: -0.2, bass: 0, snare: 0.08, hat: 0.3 }[v];
  g.connect(side).connect(to);
  g.gain.setValueAtTime(0.0001, t);
  /** Sopro e arco: entra devagar, segura e solta. */
  const bow = (peak: number, attack: number, release: number) => { const rise = Math.min(attack, n.len * 0.5), off = t + Math.max(rise, n.len); g.gain.linearRampToValueAtTime(peak * n.gain, t + rise); g.gain.setValueAtTime(peak * n.gain, off); g.gain.setTargetAtTime(0.0001, off, release / 4); return off + release * 1.5; };
  /** Batida: ataca e morre sozinha. */
  const hit = (peak: number, fade: number, end: number) => { g.gain.linearRampToValueAtTime(peak * n.gain, t + 0.004); g.gain.setTargetAtTime(0.0001, t + 0.004, fade); return t + end; };
  const osc = (type: OscillatorType | PeriodicWave, freq: number, end: number, into: AudioNode, level = 1, detune = 0) => {
    const o = a.createOscillator(), l = a.createGain();
    if (typeof type === "object") o.setPeriodicWave(type); else o.type = type;
    o.frequency.value = freq; o.detune.value = detune; l.gain.value = level;
    o.connect(l).connect(into); o.start(t); o.stop(end); return o;
  };
  const filter = (type: BiquadFilterType, freq: number, q = 0.7, level = 1) => { const b = a.createBiquadFilter(), l = a.createGain(); b.type = type; b.frequency.value = freq; b.Q.value = q; l.gain.value = level; b.connect(l).connect(g); return b; };
  const wobble = (list: OscillatorNode[], cents: number, rate: number, end: number) => { const l = a.createOscillator(), d = a.createGain(); l.frequency.value = rate + (n.midi % 5) * 0.09; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(cents, t + 0.6); l.connect(d); for (const o of list) d.connect(o.detune); l.start(t); l.stop(end); };
  const puff = (into: AudioNode, long: number) => { const s = a.createBufferSource(); s.buffer = noise(a); s.connect(into); s.start(t, (n.midi % 9) / 12); s.stop(t + long); };

  if (v === "piano") {
    // a corda solta logo parte da força e o resto canta; o grave canta mais tempo
    const ring = Math.max(0.35, 2.6 - (n.midi - 30) * 0.036), peak = 0.17 * n.gain * (n.midi > 72 ? 0.8 : 1), off = t + n.len, end = off + 0.7, lp = filter("lowpass", 900);
    g.gain.linearRampToValueAtTime(peak, t + 0.006); g.gain.setTargetAtTime(peak * 0.5, t + 0.006, 0.09); g.gain.setTargetAtTime(0.0001, t + 0.22, ring); g.gain.setTargetAtTime(0.0001, off, 0.14);
    lp.frequency.setValueAtTime(Math.min(5200, f * (3.5 + n.gain * 3.5)), t); lp.frequency.setTargetAtTime(Math.min(2200, f * 2.2), t, 0.25);
    osc(strung(a), f, end, lp, 0.6, -2.5); osc(strung(a), f, end, lp, 0.5, 3);
    puff(filter("lowpass", 700, 0.7, 0.22), 0.035);
  } else if (v === "cello") {
    const end = bow(0.075, 0.16, 0.5), lp = filter("lowpass", Math.min(1500, 420 + f * 2.2), 0.9);
    wobble([osc("sawtooth", f, end, lp, 0.7), osc("sawtooth", f, end, lp, 0.45, 6)], 13, 5, end); osc("triangle", f, end, lp, 0.5);
  } else if (v === "strings") {
    const end = bow(0.1, 0.32, 0.9), lp = filter("lowpass", 1250 + n.gain * 500, 0.5);
    wobble([-9, 1, 10].map((d) => osc("sawtooth", f, end, lp, 0.45, d)), 9, 5.3, end);
  } else if (v === "choir") {
    // três ressonâncias de um "ah" fechado
    const end = bow(0.42, 0.38, 1.1), into = a.createGain();
    for (const [at, q, level] of [[520, 5, 1], [920, 7, 0.55], [2500, 9, 0.12]]) into.connect(filter("bandpass", at, q, level));
    wobble([-11, 0, 9].map((d) => osc("sawtooth", f, end, into, 0.4, d)), 16, 4.7, end);
  } else if (v === "horn") { const end = bow(0.085, 0.12, 0.4), lp = filter("lowpass", 620, 1.2); osc("sawtooth", f, end, lp, 0.7); osc("sawtooth", f, end, lp, 0.4, -7); }
  else if (v === "bell") { const end = hit(0.075, n.len * 0.3, n.len * 1.4); for (const [m, l] of [[0.5, 0.7], [1, 1], [1.19, 0.6], [1.5, 0.35], [2.01, 0.45], [2.74, 0.16]]) osc("sine", f * m, end, g, l); }
  else if (v === "drum") { const end = hit(0.24, 0.2, 1.1), o = osc("sine", f * 1.25, end, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.07); osc("sine", f * 1.5, end, g, 0.3); puff(filter("lowpass", 260, 0.7, 0.9), 0.12); }
  else if (v === "spic") { const end = hit(0.12, 0.06, 0.38), lp = filter("lowpass", 900 + n.gain * 1500, 1); lp.frequency.setTargetAtTime(500, t, 0.07); osc("sawtooth", f, end, lp, 0.6, -5); osc("sawtooth", f, end, lp, 0.5, 6); }
  else if (v === "bass") { const end = hit(0.15, 0.13, 0.7), lp = filter("lowpass", 700, 2); lp.frequency.setTargetAtTime(160, t, 0.08); osc("sawtooth", f, end, lp, 0.55); osc("sine", f, end, g, 0.75); }
  else if (v === "snare") { hit(0.26, 0.055, 0.42); puff(filter("bandpass", 1500, 0.6, 1.5), 0.3); osc("triangle", 185, t + 0.12, g, 0.5); }
  else if (v === "hat") { hit(0.15, 0.025, 0.18); puff(filter("highpass", 6500, 0.7, 1.2), 0.12); }
  else { hit(0.16, 0.018, 0.12); puff(filter("bandpass", hz(n.midi + 28), 6, 2.4), 0.1); osc("sine", hz(n.midi + 12), t + 0.08, g, 0.3); }
}

const AHEAD = 1.2;
let playing: { track: Track; bus: GainNode } | undefined, timer = 0;
/** Volume de cada música, de 0 a 10, ou zero se ela está desligada. */
export const levelOf = (p: Prefs, track: Track) => (track === "menu" ? (p.music ? p.musicVolume : 0) : p.runMusic ? p.runVolume : 0);
/** Volume da música que está tocando, na mesma curva dos sons. */
export const setMusicVolume = (volume: number) => { if (playing) playing.bus.gain.setTargetAtTime((volume / 10) ** 2 * 1.15, playing.bus.context.currentTime, 0.06); };
/** `slow` quando outra música vem logo depois: uma some enquanto a outra entra. */
export function stopMusic(slow = false) {
  clearInterval(timer);
  const old = playing?.bus;
  playing = undefined;
  if (!old) return;
  // some em um instante, em vez de cortar no meio da nota
  old.gain.setTargetAtTime(0, old.context.currentTime, slow ? 0.45 : 0.08);
  setTimeout(() => old.disconnect(), slow ? 2600 : 600);
}
/** Começa do início e repete até `stopMusic`. As notas são marcadas um pouco antes da hora, então um quadro lento não atrasa a música. */
export function startMusic(track: Track) {
  const a = getAudio();
  if (!a || playing?.track === track) return;
  const change = !!playing, { notes, length } = scoreOf(track);
  if (change) stopMusic(true);
  const bus = a.createGain();
  playing = { track, bus };
  bus.gain.value = 0;
  bus.connect(a.destination);
  setMusicVolume(levelOf(getPrefs(), track));
  let zero = a.currentTime + (change ? 0.7 : 0.15), i = 0;
  const to = hall(a, bus), fill = () => {
    // aba travada por muito tempo: retoma daqui em vez de despejar as notas atrasadas de uma vez
    const late = a.currentTime - (zero + notes[i].at);
    if (late > 0.3) zero += late + 0.1;
    while (zero + notes[i].at < a.currentTime + AHEAD) {
      playNote(a, to, notes[i], zero + notes[i].at);
      if (++i === notes.length) { i = 0; zero += length; }
    }
  };
  fill();
  timer = window.setInterval(fill, 250);
}

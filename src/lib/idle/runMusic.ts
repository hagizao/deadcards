import { readTune, type Note, type Voice } from "./music";

/**
 * Música da run: a caçada pelas ruas de noite, no mesmo ré menor da música do menu, mas em quatro tempos e correndo.
 * Cordas curtas não param, o baixo empurra e os tambores entram e saem, porque ela toca por horas: há dois respiros por volta.
 * O tema começa com as mesmas notas do tema do menu (lá, ré, mi, fá). São 88 compassos, uns 2min45, sem emenda.
 */

export const RUN_BEAT = 60 / 128, RUN_BAR = 4;
/** Baixo e três notas do meio, com a oitava de cima. */
const CHORDS: Record<string, { bass: number; keys: [number, number, number, number] }> = {
  Dm: { bass: 38, keys: [50, 53, 57, 62] }, Eb: { bass: 39, keys: [51, 55, 58, 63] }, Bbm: { bass: 34, keys: [49, 53, 58, 61] }, Bb: { bass: 34, keys: [50, 53, 58, 62] }, Gm: { bass: 31, keys: [50, 55, 58, 62] },
  A7: { bass: 33, keys: [49, 52, 57, 61] }, F: { bass: 41, keys: [48, 53, 57, 60] }, "F#m": { bass: 30, keys: [49, 54, 57, 61] },
};
export const RUN_TUNES = {
  hunt: "A4 1 D5 1 E5 .5 F5 1.5 | F5 1.5 E5 .5 D5 2 | G5 1.5 F5 .5 Eb5 2 | Bb4 2 D5 1 Eb5 1 | F5 1.5 E5 .5 D5 1 A4 1 | D5 3 E5 1 | F5 1.5 Db5 .5 Bb4 2 | A4 1 Bb4 1 C#5 1 E5 1",
  storm: "D5 3 Bb4 1 | G4 1 A4 1 Bb4 1 D5 1 | F5 3 D5 1 | A4 4 | Db5 3 Bb4 1 | F5 2 Db5 2 | E5 3 C#5 1 | G5 1 F5 1 E5 1 C#5 1",
  prowl: "D3 1.5 F3 .5 A3 2 | G3 1.5 F3 .5 E3 1 D3 1 | Eb3 1.5 G3 .5 Bb3 2 | G3 4 | A3 1.5 F3 .5 D3 2 | F3 2 E3 1 D3 1 | Db3 2 F3 2 | E3 2 C#3 2",
  ghost: "A4 4 | F4 4 | F4 3 Db4 1 | Bb3 4 | G4 4 | Bb4 2 G4 2 | E4 4 | C#4 2 E4 2",
  low: "D3 4 | A2 4 | Eb3 4 | G3 2 Eb3 2 | D3 4 | F3 2 D3 2 | Bb2 4 | A2 2 C#3 2",
};
/** 0 espreita, 1 corre, 2 com tambores, 3 o auge, "ghost" respira e "climb" sobe até o auge. */
type Mood = 0 | 1 | 2 | 3 | "ghost" | "climb";
type Part = { bars: string; mood: Mood; lead?: [keyof typeof RUN_TUNES, Voice, number, /** Oitavas acima. */ number?][] };
const H = "Dm Dm Eb Eb Dm Dm Bbm A7", S = "Gm Gm Dm Dm Bbm Bbm A7 A7", Q = "Dm Dm Bbm Bbm Eb Gm A7 A7";
export const RUN_FORM: Part[] = [
  { bars: H, mood: 0 },
  { bars: H, mood: 1, lead: [["hunt", "piano", 0.95]] },
  { bars: H, mood: 2, lead: [["prowl", "cello", 1]] },
  { bars: H, mood: 2, lead: [["hunt", "strings", 0.9], ["low", "horn", 0.8]] },
  { bars: S, mood: 3, lead: [["storm", "strings", 1], ["storm", "piano", 0.6]] },
  { bars: Q, mood: "ghost", lead: [["ghost", "choir", 0.9]] },
  { bars: H, mood: 1, lead: [["prowl", "cello", 0.9]] },
  { bars: "Gm Gm Bb Bb Eb Eb A7 A7", mood: "climb" },
  { bars: H, mood: 3, lead: [["hunt", "strings", 1.05], ["hunt", "piano", 0.6, 1], ["low", "horn", 1]] },
  { bars: S, mood: 3, lead: [["storm", "strings", 1.05], ["storm", "choir", 0.6, -1]] },
  { bars: "Dm Dm F#m F#m Dm Dm Bbm A7", mood: 0 },
];

export function writeRun(): { notes: Note[]; length: number } {
  const notes: Note[] = [];
  let bar = 0;
  const put = (voice: Voice, beat: number, len: number, midi: number, gain: number) => {
    // quase sem folga: aqui quem manda é o pulso
    const k = Math.sin(notes.length * 12.9898 + midi) * 43758.5453, off = k - Math.floor(k);
    notes.push({ voice, at: beat * RUN_BEAT + off * 0.006, len: len * RUN_BEAT, midi, gain: gain * (0.9 + off * 0.2) });
  };
  for (const { bars, mood, lead = [] } of RUN_FORM) {
    const list = bars.split(" ");
    for (const [tune, voice, gain, up = 0] of lead) for (const [midi, at, len] of readTune(RUN_TUNES[tune])) if (midi !== null) put(voice, bar * RUN_BAR + at, len + (voice === "piano" ? 0.4 : 0.05), midi + up * 12, gain);
    list.forEach((name, i) => {
      const t = (bar + i) * RUN_BAR, { bass, keys } = CHORDS[name], last = i === list.length - 1, rise = i / list.length;
      // cordas curtas em semicolcheias; o desenho muda nos compassos pares para não virar máquina
      const run = (gain: number) => (i % 2 ? [0, 0, 2, 0, 0, 3, 0, 2, 0, 0, 2, 0, 3, 2, 1, 2] : [0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 2, 0, 3, 2, 1]).forEach((k, j) => put("spic", t + j / 4, 0.2, keys[k], gain * (j % 4 === 0 ? 1.25 : j % 4 === 2 ? 0.9 : 0.62)));
      const pulse = (gain: number) => [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((b, j) => put("bass", t + b, 0.4, bass, gain * (j % 3 ? 0.75 : 1)));
      const hat = (gain: number) => { for (let j = 0; j < 8; j++) put("hat", t + j / 2, 0.1, 80, gain * (j % 2 ? 1 : 0.5)); };
      if (mood === 0) {
        for (let b = 0; b < 4; b++) put("tick", t + b, 0.1, b ? 76 : 71, b ? 0.45 : 0.7);
        pulse(0.78); if (i >= 2) [0, 1.5, 3].forEach((b) => put("spic", t + b, 0.25, keys[0], 0.6 + rise * 0.3));
        if (i % 2 === 0) { put("piano", t + 0.5, 3, keys[3] + 12, 0.5); put("piano", t + 1.5, 3, keys[2] + 12, 0.42); put("strings", t, 8, keys[1], 0.26); }
        put("drum", t, 1, bass, 0.55);
      } else if (mood === "ghost") {
        for (const k of [keys[0], keys[2]]) put("strings", t, 4.1, k, 0.36);
        put("drum", t, 1, bass, 0.5); put("drum", t + 0.5, 1, bass, 0.32);
        if (i % 2 === 0) put("bell", t, 6, bass + 24, 0.6);
        for (let j = 0; j < 8; j++) put("piano", t + j / 2, 1, keys[[0, 2, 3, 2, 1, 2, 3, 1][j]] + 12, j ? 0.3 : 0.42);
      } else if (mood === "climb") {
        run(0.55 + rise * 0.55); pulse(0.7 + rise * 0.3);
        for (const k of [keys[1], keys[3]]) put("strings", t, 4.1, k + (i > 3 ? 12 : 0), 0.3 + rise * 0.45);
        for (let j = 0; j < 4; j++) put("drum", t + j, 0.6, bass, 0.45 + rise * 0.4);
        if (i > 3) for (let j = 0; j < (last ? 16 : 8); j++) put("snare", t + j * (last ? 0.25 : 0.5), 0.15, 60, 0.16 + (i - 4) * 0.08 + (last ? j * 0.03 : 0));
      } else {
        const full = mood === 3;
        run(mood === 1 ? 0.75 : full ? 0.85 : 0.95); pulse(full ? 1 : 0.85);
        if (mood === 1) { put("drum", t, 1, bass, 0.7); put("drum", t + 2.5, 1, bass, 0.4); hat(0.35); }
        else {
          // tambor grave no um e no contratempo, caixa no dois e no quatro
          for (const [b, g] of [[0, 1], [0.75, 0.55], [2.5, 0.8], ...(i % 2 ? [[3.5, 0.6]] : [])]) put("drum", t + b, 1, bass, g * (full ? 1.05 : 0.85));
          put("snare", t + 1, 0.2, 60, full ? 0.75 : 0.5); put("snare", t + 3, 0.2, 60, full ? 0.8 : 0.55); hat(full ? 0.6 : 0.45);
          if (last) for (let j = 0; j < 4; j++) put("snare", t + 3 + j / 4, 0.15, 60, 0.35 + j * 0.12);
        }
        if (full) { for (const k of keys.slice(0, 3)) put("strings", t, 4.1, k, 0.36); if (i % 2 === 0) for (const k of [keys[1], keys[2]]) put("choir", t, 8, k, 0.42); if (i % 4 === 0) put("horn", t, 3, bass, 1.1); }
      }
    });
    bar += list.length;
  }
  return { notes: notes.sort((a, b) => a.at - b.at), length: bar * RUN_BAR * RUN_BEAT };
}

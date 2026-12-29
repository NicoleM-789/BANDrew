import { Chord, Note } from "tonal";
import { parseChord, toSharp } from "./transpose";

export const NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const index = (note: string) => Note.chroma(note)!;
const wrap = (n: number) => ((n % 12) + 12) % 12;

/** Fret of the root for a barre chord. tuning: 0 = standard, -1 = half step down. */
export function barreFrets(symbol: string, tuning = 0, capo = 0) {
  const chord = parseChord(symbol);
  if (!chord) return null;
  const fret = (open: string) => wrap(index(chord.root) - index(open) - tuning - capo) || 12;
  return { eShape: fret("E"), aShape: fret("A") };
}

/** Root position first, then each inversion. Empty if the chord type is unknown. */
export function inversions(symbol: string): string[][] {
  const chord = parseChord(symbol);
  if (!chord) return [];
  const notes = Chord.getChord(chord.suffix || "M", chord.root).notes.map(toSharp);
  return notes.map((_, i) => [...notes.slice(i), ...notes.slice(0, i)]);
}

export const bassNote = (symbol: string) => {
  const chord = parseChord(symbol);
  return chord ? toSharp(chord.bass ?? chord.root) : "";
};

/** Ranks bansuris for a major key by how many notes need half-holing. */
export function rankFlutes(key: string, flutes: string[]) {
  const scale = [0, 2, 4, 5, 7, 9, 11].map((s) => wrap(index(key) + s));
  return flutes
    .map((flute) => {
      // open fingering from Sa: S R G M(tivra) P D N
      const natural = [0, 2, 4, 6, 7, 9, 11].map((s) => wrap((index(flute.split(" ")[0]) + s)));
      const halfHoled = scale.filter((n) => !natural.includes(n)).map((n) => NOTES[n]);
      return { flute, halfHoled };
    })
    .sort((a, b) => a.halfHoled.length - b.halfHoled.length);
}

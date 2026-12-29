import { Interval, Note } from "tonal";

// root, then quality/extensions, then an optional slash bass
const CHORD = /^([A-G][#b]?)((?:6\/9|[^/])*?)(?:\/([A-G][#b]?))?$/;
// only these pieces may follow the root, so "Bridge" is not read as a chord
const SUFFIX = /^(maj|min|dim|aug|sus|add|no|m|M|6\/9|\d|[#b()+°ø-])*$/;

export type Chord = { root: string; suffix: string; bass?: string };

export function parseChord(symbol: string): Chord | null {
  const match = CHORD.exec(symbol.trim());
  if (!match || !SUFFIX.test(match[2])) return null;
  return { root: match[1], suffix: match[2], bass: match[3] };
}

const SHARPS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** Same pitch, written as a sharp or plain note: Bb -> A#, Cb -> B, E# -> F. */
export const toSharp = (note: string) => SHARPS[Note.chroma(note)!];

function move(note: string, interval: string): string {
  return toSharp(Note.transpose(note, interval));
}

/** Keys may be "G" or "Em". Unreadable chords are returned unchanged. */
export function transposeChord(symbol: string, fromKey: string, toKey: string): string {
  const chord = parseChord(symbol);
  if (!chord) return symbol;
  const interval = Interval.distance(fromKey.replace(/m$/, ""), toKey.replace(/m$/, ""));
  const bass = chord.bass ? "/" + move(chord.bass, interval) : "";
  return move(chord.root, interval) + chord.suffix + bass;
}

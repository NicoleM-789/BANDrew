import { describe, expect, it } from "vitest";
import { parseChord, transposeChord } from "./transpose";

describe("transposeChord", () => {
  it.each([
    ["G", "G", "A", "A"],
    ["Em", "G", "A", "F#m"],
    ["Em7/B", "G", "A", "F#m7/C#"],
    ["D/F#", "D", "F", "F/A"],
    ["Bbmaj7", "F", "G", "Cmaj7"],
    ["Cb", "C", "C", "B"],
    ["Bb/Eb", "C", "C", "A#/D#"],
    ["C6/9", "C", "D", "D6/9"],
    ["F#m7b5", "Em", "Dm", "Em7b5"],
  ])("%s from %s to %s is %s", (chord, from, to, expected) => {
    expect(transposeChord(chord, from, to)).toBe(expected);
  });

  it("leaves things that are not chords alone", () => {
    expect(parseChord("Bridge")).toBeNull();
    expect(transposeChord("N.C.", "G", "A")).toBe("N.C.");
  });
});

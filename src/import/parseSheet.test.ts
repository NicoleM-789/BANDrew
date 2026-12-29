import { expect, it } from "vitest";
import { chordRow, parseSheet } from "./parseSheet";
import { transposeChord } from "../theory/transpose";

const lines = parseSheet("[Verse]\nG       Em\nwalking home tonight");

it("pairs chords with the lyric at the right columns", () => {
  expect(lines).toEqual([
    { type: "section", label: "Verse" },
    { type: "lyric", text: "walking home tonight", chords: [{ at: 0, symbol: "G" }, { at: 8, symbol: "Em" }] },
  ]);
});

it("keeps placement after transposing", () => {
  const line = lines[1];
  if (line.type !== "lyric") throw new Error("expected lyric");
  expect(chordRow(line.chords, (c) => transposeChord(c, "G", "A"))).toBe("A       F#m");
});

import { expect, it } from "vitest";
import { barreFrets, inversions, rankFlutes } from "./instruments";

it("finds barre frets", () => {
  expect(barreFrets("F#m")).toEqual({ eShape: 2, aShape: 9 });
  expect(barreFrets("A", -1)).toEqual({ eShape: 6, aShape: 1 });
  expect(barreFrets("A", 0, 2)).toEqual({ eShape: 3, aShape: 10 });
});

it("lists chord notes and inversions", () => {
  expect(inversions("C")[1]).toEqual(["E", "G", "C"]);
  for (const c of ["Am", "G7", "Cmaj7", "Bm7", "Dsus4", "E5", "F#m7b5", "Cadd9"])
    expect(inversions(c).length, c).toBeGreaterThan(1);
});

it("ranks flutes for A major", () => {
  const ranked = rankFlutes("A", ["C#", "E", "A", "D"]);
  expect(ranked.map((r) => r.flute)).toEqual(["D", "A", "E", "C#"]);
  expect(ranked[0].halfHoled).toEqual([]);
});

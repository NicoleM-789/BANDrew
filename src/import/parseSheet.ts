import { parseChord } from "../theory/transpose";

export type ChordMark = { at: number; symbol: string };
export type Line =
  | { type: "section"; label: string }
  | { type: "lyric"; text: string; chords: ChordMark[] };

const SECTION = /^\s*(?:\[([^\]]+)\]|((?:intro|verse|pre-chorus|chorus|bridge|outro|solo)\s*\d*):?)\s*$/i;

/** Returns the chords and their columns, or null if this is not a chord line. */
function readChords(line: string): ChordMark[] | null {
  const marks = [...line.matchAll(/[^\s|]+/g)]
    .filter((m) => !/^(-+|N\.C\.|\(?x\d+\)?)$/i.test(m[0]))
    .map((m) => ({ at: m.index, symbol: m[0] }));
  return marks.length && marks.every((m) => parseChord(m.symbol)) ? marks : null;
}

export function parseSheet(input: string): Line[] {
  const rows = input.replace(/\r/g, "").replace(/\t/g, "    ").split("\n");
  const lines: Line[] = [];
  for (let i = 0; i < rows.length; i++) {
    const section = SECTION.exec(rows[i]);
    const chords = readChords(rows[i]);
    if (section) {
      lines.push({ type: "section", label: section[1] ?? section[2] });
    } else if (chords) {
      // the row underneath is the lyric, unless it is blank, a label or more chords
      const next = rows[i + 1] ?? "";
      const hasLyric = next.trim() !== "" && !SECTION.test(next) && !readChords(next);
      lines.push({ type: "lyric", text: hasLyric ? next : "", chords });
      if (hasLyric) i++;
    } else {
      lines.push({ type: "lyric", text: rows[i], chords: [] });
    }
  }
  return lines;
}

/** Rebuilds the chord row, keeping columns and never letting chords touch. */
export function chordRow(chords: ChordMark[], change: (symbol: string) => string): string {
  let row = "";
  for (const { at, symbol } of chords) {
    const column = row ? Math.max(at, row.length + 1) : at;
    row = row.padEnd(column) + change(symbol);
  }
  return row;
}

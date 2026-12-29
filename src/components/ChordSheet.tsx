import { parseSheet, type ChordMark } from "../import/parseSheet";
import { transposeChord } from "../theory/transpose";
import type { Song } from "../storage/songs";

// each word carries its own chord, so long lines wrap without losing alignment
function words(text: string, chords: ChordMark[]) {
  const found = [...text.matchAll(/\S+\s*/g)];
  if (!found.length) return chords.map((c) => ({ word: "", chords: [c.symbol] }));
  return found.map((m, i) => {
    const start = i ? m.index : 0;
    const end = i < found.length - 1 ? m.index + m[0].length : Infinity;
    return { word: m[0], chords: chords.filter((c) => c.at >= start && c.at < end).map((c) => c.symbol) };
  });
}

export default function ChordSheet({ song }: { song: Song }) {
  let section = 0;
  return (
    <div className="sheet">
      <div className="stamp">Lead sheet</div>
      {parseSheet(song.sheet).map((line, i) =>
        line.type === "section" ? (
          <h3 key={i}>{String(++section).padStart(2, "0")} / {line.label}</h3>
        ) : (
          <div className="line" key={i}>
            {words(line.text, line.chords).map((w, j) => (
              <span key={j}>
                {line.chords.length > 0 && (
                  <b>{w.chords.map((c) => transposeChord(c, song.originalKey, song.performanceKey)).join(" ") || " "}</b>
                )}
                {w.word}
              </span>
            ))}
          </div>
        ),
      )}
    </div>
  );
}

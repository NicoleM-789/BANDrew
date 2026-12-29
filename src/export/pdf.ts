import { jsPDF } from "jspdf";
import { chordRow, parseSheet } from "../import/parseSheet";
import { transposeChord } from "../theory/transpose";
import type { Setlist, Song } from "../storage/songs";
import { coverFile } from "./bundle";

export function makePdf(list: Setlist, songs: Song[], sheets: boolean) {
  const pdf = new jsPDF({ format: "a5", unit: "mm" });
  let y = 0;
  const page = () => {
    pdf.setFillColor("#F5E9D3").rect(0, 0, 148, 210, "F").setTextColor("#14232B");
    y = 18;
  };
  const write = (text: string, size: number, font = "times", style = "normal", x = 12) => {
    pdf.setFont(font, style).setFontSize(size);
    for (const row of pdf.splitTextToSize(text, 136 - x) as string[]) {
      if (y > 198) { pdf.addPage(); page(); pdf.setFont(font, style).setFontSize(size); }
      pdf.text(row, x, y);
      y += size * 0.5;
    }
  };

  page();
  const art = coverFile(list.cover);
  if (art) pdf.addImage(list.cover!, art.type.split("/")[1].toUpperCase(), 24, 22, 100, 100);
  else {
    pdf.setFillColor("#14232B").circle(74, 72, 50, "F");
    pdf.setFillColor("#75B5B0").circle(74, 72, 16, "F");
  }
  y = 144;
  write(list.name, 26, "times", "bold");
  write(`${list.date}  ·  ${songs.length} ${songs.length === 1 ? "song" : "songs"}`, 11);

  pdf.addPage(); page();
  write("Tracklist", 20, "times", "bold");
  y += 4;
  songs.forEach((s, i) => {
    write(`${i + 1}. ${s.title}`, 14, "times", "bold");
    write(`${s.artist || "Unknown artist"}  |  original ${s.originalKey}, play in ${s.performanceKey}`, 10);
    y += 3;
  });

  if (!sheets) return pdf;
  for (const song of songs) {
    pdf.addPage(); page();
    write(song.title, 18, "times", "bold");
    write(`${song.artist}  |  in ${song.performanceKey}`, 10);
    y += 4;
    for (const line of parseSheet(song.sheet)) {
      if (line.type === "section") { y += 2; write(line.label.toUpperCase(), 9, "courier", "bold"); continue; }
      const chords = chordRow(line.chords, (c) => transposeChord(c, song.originalKey, song.performanceKey));
      // long lines are cut at the same column in both rows, so chords stay in place
      let from = 0;
      do {
        let to = from + 58;
        if (line.text.length > to) to = line.text.lastIndexOf(" ", to) > from ? line.text.lastIndexOf(" ", to) + 1 : to;
        if (y > 190) { pdf.addPage(); page(); }
        if (chords) write(chords.slice(from, to) || " ", 10, "courier", "bold");
        write(line.text.slice(from, to) || " ", 10, "courier");
        from = to;
      } while (from < Math.max(line.text.length, chords.length));
    }
  }
  return pdf;
}

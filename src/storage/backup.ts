import { chordRow, parseSheet, type ChordMark } from "../import/parseSheet";
import { validNotes } from "./notes";
import type { Setlist, Song } from "./songs";

export type Backup = { songs: Song[]; setlists: Setlist[] };
const SONG = ["id", "title", "artist", "sheet", "originalKey", "performanceKey"];

const strings = (o: unknown, fields: string[]) =>
  typeof o === "object" && o !== null && fields.every((f) => typeof (o as Record<string, unknown>)[f] === "string");

export const toBackup = (data: Backup) => JSON.stringify(data, null, 2);

/** Accepts the new format and the old songs-only array. Throws on anything else. */
export function parseBackup(text: string): Backup {
  const raw = JSON.parse(text);
  const songs = Array.isArray(raw) ? raw : raw?.songs;
  const setlists = Array.isArray(raw) ? [] : raw?.setlists;
  const ok =
    Array.isArray(songs) && songs.every((s) => strings(s, SONG) && validNotes(s.notes)) &&
    Array.isArray(setlists) && setlists.every((l) =>
      strings(l, ["id", "name", "date"]) && Array.isArray(l.songIds) &&
      (l.cover === undefined || String(l.cover).startsWith("data:image/")));
  if (!ok) throw new Error("Not a BANDrew backup");
  return { songs, setlists };
}

export function toChordPro(song: Song) {
  const body = parseSheet(song.sheet).map((line) => {
    if (line.type === "section") return `{comment: ${line.label}}`;
    let text = line.text;
    for (const c of [...line.chords].reverse()) text = text.padEnd(c.at).slice(0, c.at) + `[${c.symbol}]` + text.slice(c.at);
    return text;
  });
  return [`{title: ${song.title}}`, `{artist: ${song.artist}}`, `{key: ${song.originalKey}}`,
    `{x_playin: ${song.performanceKey}}`,
    ...(song.notes ?? []).map((n) => `{x_note: ${encodeURIComponent(JSON.stringify(n))}}`), ...body].join("\n");
}

export function fromChordPro(text: string, id: string): Song {
  const meta: Record<string, string> = {};
  const out: string[] = [];
  const notes: unknown[] = [];
  for (const row of text.replace(/\r/g, "").split("\n")) {
    const tag = /^\{\s*([\w-]+)\s*(?::\s*(.*?))?\s*\}$/.exec(row.trim());
    if (tag) {
      const [, name, value = ""] = tag;
      if (name === "comment" || name === "c") out.push(`[${value}]`);
      else if (name === "soc" || name === "start_of_chorus") out.push("[Chorus]");
      else if (name === "x_note") notes.push(JSON.parse(decodeURIComponent(value)));
      else meta[name] = value;
      continue;
    }
    const chords: ChordMark[] = [];
    let lyric = "";
    row.split(/\[([^\]]*)\]/).forEach((part, i) => {
      if (i % 2) chords.push({ at: lyric.length, symbol: part });
      else lyric += part;
    });
    if (chords.length) out.push(chordRow(chords, (c) => c));
    if (lyric.trim() || !chords.length) out.push(lyric);
  }
  if (!out.join("").trim()) throw new Error("No song content");
  if (!validNotes(notes)) throw new Error("Damaged notes");
  const key = meta.key || "C";
  return {
    id, title: meta.title || meta.t || "Untitled", artist: meta.artist || meta.subtitle || "",
    sheet: out.join("\n"), originalKey: key.replace(/m$/, ""), performanceKey: (meta.x_playin || key).replace(/m$/, ""),
    ...(notes.length ? { notes: notes as Song["notes"] } : {}),
  };
}

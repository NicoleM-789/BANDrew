import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { hasNotes, validNotes } from "../storage/notes";
import { db, type Setlist, type Song } from "../storage/songs";

export type Bundle = { setlist: Setlist; songs: Song[] };
const MAX = 15 * 1024 * 1024;
const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
const FIELDS = ["id", "title", "artist", "sheet", "originalKey", "performanceKey"] as const;

export const fileName = (name: string) => name.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "") || "setlist";

export function coverFile(cover?: string) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(cover ?? "");
  if (!m) return null;
  const name = "cover." + Object.keys(TYPES).find((k) => TYPES[k] === m[1]);
  return { name, type: m[1], bytes: Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)) };
}

export function makeZip(setlist: Setlist, all: Song[]) {
  const songs = setlist.songIds.flatMap((id) => all.find((s) => s.id === id) ?? []);
  const art = coverFile(setlist.cover);
  const paths = songs.map((_, i) => `songs/song_${String(i + 1).padStart(2, "0")}.json`);
  const manifest = {
    format: "bandrew-setlist", version: 1, cover: art?.name ?? null,
    setlist: { id: setlist.id, name: setlist.name, date: setlist.date }, songs: paths,
  };
  const files: Record<string, Uint8Array> = { "setlist.json": strToU8(JSON.stringify(manifest, null, 2)) };
  songs.forEach((s, i) => (files[paths[i]] = strToU8(JSON.stringify(s, null, 2))));
  if (art) files[art.name] = art.bytes;
  return zipSync(files);
}

export function readZip(data: Uint8Array): Bundle {
  if (data.length > MAX) throw new Error("File is larger than 15 MB");
  let total = 0;
  let files: Record<string, Uint8Array>;
  try {
    // the size check stops a tiny archive from unpacking into something huge
    files = unzipSync(data, { filter: (f) => (total += f.originalSize) <= MAX * 2 });
  } catch {
    throw new Error("This is not a readable ZIP file");
  }
  const json = (path: string) => {
    if (!files[path]) throw new Error(`Missing ${path}`);
    try { return JSON.parse(strFromU8(files[path])); } catch { throw new Error(`${path} is damaged`); }
  };
  const m = json("setlist.json");
  if (m?.format !== "bandrew-setlist") throw new Error("Not a BANDrew setlist");
  if (m.version !== 1) throw new Error("Made by a newer version of BANDrew. Update the app.");
  if (typeof m.setlist?.name !== "string" || typeof m.setlist?.date !== "string" || !Array.isArray(m.songs))
    throw new Error("setlist.json is incomplete");
  const songs: Song[] = m.songs.map((path: string) => {
    const s = json(path);
    if (!FIELDS.every((f) => typeof s?.[f] === "string") || !validNotes(s.notes)) throw new Error(`${path} is incomplete`);
    return s;
  });
  const type = TYPES[String(m.cover).split(".").pop()!];
  const bytes = type ? files[m.cover] : undefined;
  let cover: string | undefined;
  if (bytes) {
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    cover = `data:${type};base64,${btoa(binary)}`;
  }
  return { setlist: { ...m.setlist, songIds: songs.map((s) => s.id), cover }, songs };
}

const same = (a: Song, b: Song) => FIELDS.slice(1).every((f) => a[f] === b[f]);
const newId = () => `${Date.now()}${Math.floor(Math.random() * 1e6)}`;

/** Works out what to add. Identical songs are reused and nothing existing is changed. */
export function planImport(bundle: Bundle, have: Song[], lists: Setlist[]) {
  const added: Song[] = [];
  const songIds = bundle.songs.map((song) => {
    const match = [...have, ...added].find((s) => same(s, song) && hasNotes(s.notes, song.notes));
    if (match) return match.id;
    const copy = { ...song, id: newId() };
    added.push(copy);
    return copy.id;
  });
  const clash = lists.some((l) => l.name === bundle.setlist.name);
  const setlist: Setlist = {
    ...bundle.setlist, id: newId(), songIds: [...new Set(songIds)],
    name: bundle.setlist.name + (clash ? " (imported)" : ""),
  };
  return { setlist, added };
}

/** One transaction, so a failure cannot leave half a setlist behind. */
export async function writeImport({ setlist, added }: ReturnType<typeof planImport>) {
  const tx = (await db()).transaction(["songs", "setlists"], "readwrite");
  await Promise.all([
    ...added.map((s) => tx.objectStore("songs").add(s)),
    tx.objectStore("setlists").add(setlist),
    tx.done,
  ]);
}

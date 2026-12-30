import { openDB } from "idb";
import type { Note } from "./notes";

export type Song = {
  id: string;
  title: string;
  artist: string;
  sheet: string; // the original text; transposed chords are never saved
  originalKey: string;
  performanceKey: string;
  notes?: Note[];
};

export const db = () =>
  openDB("bandmate", 2, {
    upgrade: (d, old) => {
      if (old < 1) d.createObjectStore("songs", { keyPath: "id" });
      if (old < 2) d.createObjectStore("setlists", { keyPath: "id" });
    },
  });

export const saveSong = async (song: Song) => (await db()).put("songs", song);
export const deleteSong = async (id: string) => (await db()).delete("songs", id);
export const listSongs = async (): Promise<Song[]> =>
  ((await (await db()).getAll("songs")) as Song[]).sort((a, b) => a.title.localeCompare(b.title));

export type Setlist = { id: string; name: string; date: string; songIds: string[]; cover?: string };
export const saveSetlist = async (list: Setlist) => (await db()).put("setlists", list);
export const deleteSetlist = async (id: string) => (await db()).delete("setlists", id);
export const listSetlists = async (): Promise<Setlist[]> =>
  ((await (await db()).getAll("setlists")) as Setlist[]).sort((a, b) => b.date.localeCompare(a.date));

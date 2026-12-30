import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { makeZip, planImport, readZip } from "../export/bundle";
import { fromChordPro, parseBackup, toBackup, toChordPro } from "./backup";
import { listSongs, saveSong } from "./songs";

const note = { id: "n1", category: "Custom", custom: "Bass", title: "", content: "Wait {one} beat\nthen [G]" };
const song = { id: "1", title: "T", artist: "", sheet: "G\nla", originalKey: "G", performanceKey: "A", notes: [note, { ...note, id: "n2" }] };
const list = { id: "9", name: "Gig", date: "2026-12-30", songIds: ["1"] };

it("stores notes on the song", async () => {
  await saveSong(song);
  expect((await listSongs())[0].notes).toEqual(song.notes);
});

it("keeps notes through backup, ChordPro and setlist ZIP", () => {
  expect(parseBackup(toBackup({ songs: [song], setlists: [] })).songs[0]).toEqual(song);
  expect(fromChordPro(toChordPro(song), "1")).toEqual(song);
  expect(readZip(makeZip(list, [song])).songs[0]).toEqual(song);
});

it("does not drop incoming notes when the song already exists", () => {
  const bundle = readZip(makeZip(list, [song]));
  expect(planImport(bundle, [song], []).added).toHaveLength(0);
  expect(planImport(bundle, [{ ...song, notes: [] }], []).added).toHaveLength(1);
});

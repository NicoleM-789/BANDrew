import "fake-indexeddb/auto";
import { expect, it } from "vitest";
import { deleteSong, listSongs, saveSong } from "./songs";

it("saves, updates and deletes a song", async () => {
  const song = { id: "1", title: "Test", artist: "", sheet: "G", originalKey: "G", performanceKey: "G" };
  await saveSong(song);
  await saveSong({ ...song, performanceKey: "A" });
  expect(await listSongs()).toEqual([{ ...song, performanceKey: "A" }]);
  await deleteSong("1");
  expect(await listSongs()).toEqual([]);
});

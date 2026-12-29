import { strToU8, zipSync } from "fflate";
import { expect, it } from "vitest";
import { makeZip, planImport, readZip } from "./bundle";
import { makePdf } from "./pdf";

const song = (id: string, title: string) => ({ id, title, artist: "", sheet: "G\nla la", originalKey: "G", performanceKey: "A" });
const songs = [song("1", "One"), song("2", "Two")];
const list = { id: "9", name: "Gig", date: "2026-12-29", songIds: ["2", "1"] };

it("round-trips order and artwork, with or without a cover", () => {
  for (const cover of [undefined, "data:image/png;base64,iVBORw0KGgo=", "data:image/jpeg;base64,/9j/4AAQ"]) {
    const out = readZip(makeZip({ ...list, cover }, songs));
    expect(out.songs.map((s) => s.title)).toEqual(["Two", "One"]);
    expect(out.setlist.cover).toBe(cover);
  }
});

it("reuses identical songs and never overwrites", () => {
  const plan = planImport(readZip(makeZip(list, songs)), [{ ...song("77", "One") }], [list]);
  expect(plan.added.map((s) => s.title)).toEqual(["Two"]);
  expect(plan.setlist.songIds[1]).toBe("77");
  expect(plan.setlist.name).toBe("Gig (imported)");
});

it("rejects bad files and makes both PDF types", () => {
  expect(() => readZip(strToU8("nope"))).toThrow();
  expect(() => readZip(zipSync({ "setlist.json": strToU8('{"format":"bandrew-setlist","version":2}') }))).toThrow(/newer/);
  expect(makePdf(list, songs, false).getNumberOfPages()).toBe(2);
  expect(makePdf(list, songs, true).getNumberOfPages()).toBe(4);
});

import { expect, it } from "vitest";
import { parseBackup, toBackup } from "./backup";

it("round-trips songs and rejects other files", () => {
  const songs = [
    {
      id: "1",
      title: "Test",
      artist: "",
      sheet: "G",
      originalKey: "G",
      performanceKey: "A",
    },
  ];

  expect(parseBackup(toBackup({
    songs,
    setlists: [],
  }))).toEqual({
    songs,
    setlists: [],
  });

  expect(() => parseBackup('[{"title":"x"}]')).toThrow();
  expect(() => parseBackup("hello")).toThrow();
});
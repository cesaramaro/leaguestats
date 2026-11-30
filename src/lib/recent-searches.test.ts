import { beforeEach, describe, expect, it, vi } from "vitest";
import { readRecentSearches, saveRecentSearch } from "./recent-searches";

describe("recent searches", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("keeps the last five, newest first, without repeats", () => {
    for (const name of ["a", "b", "c", "d", "e", "f"]) {
      saveRecentSearch({ riotId: `${name}#NA1`, region: "na" });
    }
    saveRecentSearch({ riotId: "C#na1", region: "na" });
    expect(readRecentSearches().map((r) => r.riotId)).toEqual(["C#na1", "f#NA1", "e#NA1", "d#NA1", "b#NA1"]);
  });

  it("ignores storage that holds something else", () => {
    localStorage.setItem("nt-recent-searches", JSON.stringify([{ riotId: "x", region: "mars" }, 3, null]));
    expect(readRecentSearches()).toEqual([]);
    localStorage.setItem("nt-recent-searches", "{not json");
    expect(readRecentSearches()).toEqual([]);
    localStorage.setItem("nt-recent-searches", JSON.stringify({}));
    expect(readRecentSearches()).toEqual([]);
  });

  it("still works when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(saveRecentSearch({ riotId: "a#NA1", region: "na" })).toEqual([{ riotId: "a#NA1", region: "na" }]);
  });
});

import { describe, expect, it } from "vitest";
import { parseRiotId, riotIdSlug } from "./riot-id";

describe("parseRiotId", () => {
  it("reads Name#TAG as typed", () => {
    expect(parseRiotId(" Midnights TS#7777 ", "na")).toEqual({ gameName: "Midnights TS", tagLine: "7777" });
  });

  it("reads the Name-TAG URL form, splitting at the last dash", () => {
    expect(parseRiotId("wave-cleared-EUW", "euw", "url")).toEqual({ gameName: "wave-cleared", tagLine: "EUW" });
  });

  it("keeps dashes in a typed name and adds the default tag", () => {
    expect(parseRiotId("wave-cleared", "euw")).toEqual({ gameName: "wave-cleared", tagLine: "EUW" });
  });

  it("uses the region's default tag when there is none", () => {
    expect(parseRiotId("Faker", "kr")).toEqual({ gameName: "Faker", tagLine: "KR1" });
  });

  it("rejects an empty name or tag", () => {
    expect(parseRiotId("#NA1", "na")).toBeNull();
    expect(parseRiotId("Name#", "na")).toBeNull();
    expect(parseRiotId("   ", "na")).toBeNull();
  });
});

describe("riotIdSlug", () => {
  it("joins with a dash and encodes each part", () => {
    expect(riotIdSlug({ gameName: "Midnights TS", tagLine: "7777" })).toBe("Midnights%20TS-7777");
  });
});

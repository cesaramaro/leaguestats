import { describe, expect, it } from "vitest";
import { formatRiotId, parseRiotId, profilePath, regionFromTag, riotIdSlug } from "./riot-id";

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

describe("regionFromTag", () => {
  it("reads a region code from the tag, with or without digits", () => {
    expect(regionFromTag("Caps#EUW")).toBe("euw");
    expect(regionFromTag("Faker#kr1 ")).toBe("kr");
    expect(regionFromTag("x#EUNE")).toBe("eune");
  });

  it("finds nothing in other tags, untagged names or dashes", () => {
    expect(regionFromTag("Midnights TS#7777")).toBeNull();
    expect(regionFromTag("Name#XYZ")).toBeNull();
    expect(regionFromTag("wave-euw")).toBeNull();
  });
});

describe("riotIdSlug", () => {
  it("joins with a dash and encodes each part", () => {
    expect(riotIdSlug({ gameName: "Midnights TS", tagLine: "7777" })).toBe("Midnights%20TS-7777");
  });
});

describe("formatRiotId and profilePath", () => {
  it("writes a Riot ID as typed, and links its profile", () => {
    const id = { gameName: "Midnights TS", tagLine: "7777" };
    expect(formatRiotId(id)).toBe("Midnights TS#7777");
    expect(profilePath("euw", id)).toBe("/euw/Midnights%20TS-7777");
  });
});

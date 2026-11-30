import { describe, expect, it } from "vitest";
import { REGIONS, isRegion } from "./regions";

describe("regions", () => {
  it("knows the URL codes", () => {
    expect(isRegion("na")).toBe(true);
    expect(isRegion("euw")).toBe(true);
    expect(isRegion("xx")).toBe(false);
    expect(isRegion("toString")).toBe(false);
  });

  it("maps each region to a platform and a regional cluster", () => {
    expect(REGIONS.na).toMatchObject({ platform: "na1", cluster: "americas" });
    expect(REGIONS.oce).toMatchObject({ platform: "oc1", cluster: "sea" });
  });
});

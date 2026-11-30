import { describe, expect, it } from "vitest";
import { fitGameId } from "./fit-game-id";

describe("fitGameId", () => {
  it("grows the font 2px for each character under 16", () => {
    expect(fitGameId("a".repeat(16))).toBe(30);
    expect(fitGameId("abc")).toBe(56);
  });
});

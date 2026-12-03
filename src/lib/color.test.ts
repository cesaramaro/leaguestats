import { describe, expect, it } from "vitest";
import { brighten, darken, shiftColor } from "./color";

// Expected values are what tinycolor2 returned, which this module replaced.

describe("darken / brighten", () => {
  it("returns a darker and a brighter hex", () => {
    expect(darken("#808080", 10)).toBe("#666666");
    expect(brighten("#808080", 10)).toBe("#999999");
    expect(darken("#c4304a", 10)).toBe("#9b263b");
    expect(brighten("#c4304a", 10)).toBe("#dd4963");
  });

  it("stays within black and white", () => {
    expect(darken("#000000", 10)).toBe("#000000");
    expect(brighten("#ffffff", 10)).toBe("#ffffff");
    expect(brighten("#ff0000", 10)).toBe("#ff1919");
  });

  it("reads short hex", () => {
    expect(darken("#fff", 10)).toBe("#e6e6e6");
  });

  it("treats a missing or unreadable color as black", () => {
    expect(darken(undefined, 10)).toBe("#000000");
    expect(brighten("nonsense", 10)).toBe("#191919");
  });
});

describe("shiftColor", () => {
  it("clamps lightness and saturation into 25–75%", () => {
    expect(shiftColor("#ffffff")).toBe("#cfafaf");
    expect(shiftColor("#000000")).toBe("#503030");
    expect(shiftColor("#ff0000")).toBe("#df2020");
    expect(shiftColor("#7a7a85")).toBe("#60609f");
  });

  it("leaves a color already in range alone", () => {
    expect(shiftColor("#4d8f4d")).toBe("#4d8f4d");
    expect(shiftColor("#c4304a")).toBe("#c4304a");
  });

  it("gives the dark default tint before the art loads", () => {
    expect(shiftColor(undefined)).toBe("#503030");
  });
});

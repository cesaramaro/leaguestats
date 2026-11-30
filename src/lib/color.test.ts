import { describe, expect, it } from "vitest";
import tinycolor from "tinycolor2";
import { brighten, darken, shiftColor } from "./color";

describe("darken / brighten", () => {
  it("returns a darker and a brighter hex", () => {
    expect(darken("#808080", 10)).toBe("#666666");
    expect(brighten("#808080", 10)).toBe("#999999");
  });

  it("treats a missing colour as black", () => {
    expect(darken(undefined, 10)).toBe("#000000");
  });
});

describe("shiftColor", () => {
  const hsl = (hex: string) => tinycolor(hex).toHsl();

  it("clamps lightness and saturation into 25–75%", () => {
    expect(hsl(shiftColor("#ffffff")).l).toBeCloseTo(0.75, 2);
    expect(hsl(shiftColor("#000000")).l).toBeCloseTo(0.25, 2);
    expect(hsl(shiftColor("#ff0000")).s).toBeCloseTo(0.75, 2);
    expect(hsl(shiftColor("#7a7a85")).s).toBeCloseTo(0.25, 2);
  });

  it("leaves a colour already in range alone", () => {
    expect(shiftColor("#4d8f4d")).toBe("#4d8f4d");
  });
});

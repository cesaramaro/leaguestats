import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MIN_CONTRAST, WORST_GLASS, accentFor, champTint, contrast, dominantColor, parseHex, toHex } from "./tint";

/** A primitive's value from the design tokens, the one place the palette is defined. */
const token = (name: string) => {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  return new RegExp(`--${name}:\\s*(#[\\da-f]{6});`, "i").exec(css)?.[1];
};

const hsl = (hex: string) => {
  const { r, g, b } = parseHex(hex) ?? { r: 0, g: 0, b: 0 };
  const [max, min] = [Math.max(r, g, b) / 255, Math.min(r, g, b) / 255];
  const l = (max + min) / 2;
  const s = max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  return { s, l };
};

describe("champTint", () => {
  it("sets lightness to 72% and keeps the hue", () => {
    expect(champTint("#306010")).toBe("#aeea86");
    expect(hsl(champTint("#306010")).l).toBeCloseTo(0.72, 2);
  });

  it("lifts blues and violets until they reach the contrast floor", () => {
    expect(hsl(champTint("#0000ff")).l).toBeGreaterThan(0.72);
    expect(contrast(champTint("#0000ff"), WORST_GLASS)).toBeGreaterThanOrEqual(MIN_CONTRAST);
  });

  it("clamps saturation to 35–70%", () => {
    expect(hsl(champTint("#ff0000")).s).toBeCloseTo(0.7, 1);
    expect(hsl(champTint("#807f7f")).s).toBeCloseTo(0.35, 1);
  });

  it("reads short hex and rejects anything that isn't a color", () => {
    expect(champTint("#abc")).toBe(champTint("#aabbcc"));
    expect(() => champTint("nope")).toThrow(TypeError);
  });

  it("stays at 6.8:1 or better on the worst-case glass, for every hue and saturation", () => {
    // Every 5° of hue, from grey to fully saturated, at mid lightness (champTint fixes lightness anyway).
    for (let h = 0; h < 360; h += 5) {
      for (const s of [0, 0.5, 1]) {
        const x = s * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = 0.5 - s / 2;
        const sector = Math.floor(h / 60);
        const sectors: [number, number, number][] = [
          [s, x, 0],
          [x, s, 0],
          [0, s, x],
          [0, x, s],
          [x, 0, s],
          [s, 0, x],
        ];
        const [r, g, b] = sectors[sector] ?? [0, 0, 0];
        const sample = toHex({ r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 });
        const tint = champTint(sample);
        expect(contrast(tint, WORST_GLASS), `${sample} → ${tint}`).toBeGreaterThanOrEqual(MIN_CONTRAST);
      }
    }
  });
});

describe("accentFor", () => {
  it("rotates the hue 180° and lightens it", () => {
    // The tokens' default violet gets the tokens' lime, so a champion's accent pairs the same way.
    expect(accentFor(token("violet-300") ?? "")).toBe(token("lime-200"));
    expect(accentFor("#ff0000")).toBe("#a1f7f7");
  });

  it("rejects anything that isn't a color", () => {
    expect(() => accentFor("")).toThrow(TypeError);
  });
});

describe("contrast", () => {
  it("is 21 for black on white and 1 for a color on itself", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrast("#3a6b8c", "#3a6b8c")).toBe(1);
  });
});

describe("dominantColor", () => {
  const image = (...regions: [rgb: [number, number, number], pixels: number][]) =>
    regions.flatMap(([rgb, n]) => Array.from({ length: n }, () => rgb).flat());

  it("picks the most saturated large region, not the average", () => {
    // Mostly dark grey, a large red cape and a little blue: the average would be a muddy brown.
    const pixels = image([[40, 40, 44], 60], [[200, 30, 50], 30], [[40, 80, 220], 10]);
    expect(dominantColor(pixels)).toBe("#c81e32");
  });

  it("keeps reds on both sides of 0° in one region", () => {
    // Two reds (one a little blue, one a little orange) outweigh a smaller orange area together.
    const pixels = image([[200, 30, 40], 12], [[200, 40, 30], 12], [[200, 140, 30], 20], [[128, 128, 128], 56]);
    expect(dominantColor(pixels)).toBe("#c82323");
  });

  it("ignores a saturated highlight too small to be a region", () => {
    const pixels = image([[60, 120, 60], 97], [[255, 0, 255], 3]);
    expect(dominantColor(pixels)).toBe("#3c783c");
  });

  it("reads RGBA, ignoring alpha", () => {
    expect(dominantColor([200, 30, 50, 0, 200, 30, 50, 255], 4)).toBe("#c81e32");
  });

  it("falls back to the average when nothing is saturated", () => {
    expect(dominantColor(image([[20, 20, 20], 50], [[220, 220, 220], 50]))).toBe("#787878");
    expect(dominantColor([])).toBe("#000000");
  });
});

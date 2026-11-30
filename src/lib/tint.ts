import type { CSSProperties } from "react";

/**
 * The champion tint: "the player's champion paints the page". A color sampled from the splash art
 * becomes `champ` (portraits, the primary button, charts, focus, every won mark) and its complement
 * `champ-accent` (selection only).
 */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Hue in degrees (0–360), saturation and lightness 0–1. */
interface Hsl {
  h: number;
  s: number;
  l: number;
}

/** The tokens' default violet and its accent, for pages where no champion is known. */
export const DEFAULT_TINT = { champ: "#b49cff", accent: "#e2f7a1" } as const;

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** `#rgb` or `#rrggbb` to RGB (0–255), or null for anything else. */
export function parseHex(color: string): Rgb | null {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(color.trim());
  if (!match?.[1]) {
    return null;
  }
  const hex = match[1].length === 3 ? match[1].replaceAll(/./g, "$&$&") : match[1];
  const n = Number.parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(clamp(c, 0, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function toHsl({ r, g, b }: Rgb): Hsl {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) {
    return { h: 0, s: 0, l };
  }
  const s = d / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === rn) {
    h = ((gn - bn) / d) % 6;
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s, l };
}

function fromHsl({ h, s, l }: Hsl): Rgb {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}

/**
 * Glass over a white splash under the veil (#212026): the brand book's worst case for anything set on
 * a card. The default violet is 7:1 on it.
 */
export const WORST_GLASS = "#212026";

/** The contrast every tint keeps on the worst-case glass. */
export const MIN_CONTRAST = 6.8;

/**
 * A sampled splash color as the page tint: the same hue, lightness 72% and saturation clamped to
 * 35–70%. Blues and violets are darker to the eye at the same lightness, so for those the lightness
 * rises until the tint reaches 6.8:1 on the worst-case glass. Invalid input gets the default.
 */
export function champTint(sampled: string): string {
  const rgb = parseHex(sampled);
  if (!rgb) {
    return DEFAULT_TINT.champ;
  }
  const { h, s } = toHsl(rgb);
  const saturation = clamp(s, 0.35, 0.7);
  let tint = toHex(fromHsl({ h, s: saturation, l: 0.72 }));
  for (let l = 0.73; l <= 0.9 && contrast(tint, WORST_GLASS) < MIN_CONTRAST; l += 0.01) {
    tint = toHex(fromHsl({ h, s: saturation, l }));
  }
  return tint;
}

/** The tint's complement for selected states: the hue rotated 180°, saturation 50–85%, lightness 80%. */
export function accentFor(tint: string): string {
  const rgb = parseHex(tint);
  if (!rgb) {
    return DEFAULT_TINT.accent;
  }
  const { h, s } = toHsl(rgb);
  return toHex(fromHsl({ h: (h + 180) % 360, s: clamp(s, 0.5, 0.85), l: 0.8 }));
}

/**
 * Inline style that re-tints a subtree: `--champ` and its `--champ-accent`. Only a hex color is
 * accepted, so a tint can never smuggle anything else into the style; anything else (or nothing)
 * leaves the inherited tint alone.
 */
export function tintStyle(tint: string | undefined): CSSProperties | undefined {
  const rgb = tint ? parseHex(tint) : null;
  if (!rgb) {
    return undefined;
  }
  const champ = toHex(rgb);
  return { "--champ": champ, "--champ-accent": accentFor(champ) } as CSSProperties;
}

/** WCAG relative luminance. */
function luminance({ r, g, b }: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.039_28 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG contrast ratio between two hex colors (1–21). */
export function contrast(a: string, b: string): number {
  const [la, lb] = [parseHex(a), parseHex(b)].map((c) => (c ? luminance(c) : 0)) as [number, number];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Lightness outside this band is shadow or highlight, not the art's color. */
const MIN_LIGHTNESS = 0.12;
const MAX_LIGHTNESS = 0.9;
/** Greys and near-greys say nothing about the champion. */
const MIN_SATURATION = 0.2;
/** 30° hue bands centered on 0°, 30°, 60°…: a "region" is every pixel in one band. */
const BANDS = 12;
const BAND_WIDTH = 360 / BANDS;
/** A band must hold this share of the image to count as a large region, not a stray highlight. */
const MIN_REGION = 0.04;

/**
 * The splash art's color: the most saturated large region, not the average (which turns muddy).
 * Pixels are grouped into hue bands, each weighted by saturation; the heaviest band that covers
 * enough of the image wins, and its saturation-weighted mean is the color. Art with no such band
 * (a grey splash) falls back to the plain average.
 *
 * @param pixels - RGB or RGBA bytes, row by row
 * @param channels - 3 for RGB, 4 for RGBA (alpha is ignored)
 */
export function dominantColor(pixels: ArrayLike<number>, channels: 3 | 4 = 3): string {
  const count = Math.floor(pixels.length / channels);
  const bands = Array.from({ length: BANDS }, () => ({ weight: 0, pixels: 0, r: 0, g: 0, b: 0 }));
  const total = { r: 0, g: 0, b: 0 };
  for (let i = 0; i < count * channels; i += channels) {
    const rgb = { r: pixels[i] ?? 0, g: pixels[i + 1] ?? 0, b: pixels[i + 2] ?? 0 };
    total.r += rgb.r;
    total.g += rgb.g;
    total.b += rgb.b;
    const { h, s, l } = toHsl(rgb);
    if (s < MIN_SATURATION || l < MIN_LIGHTNESS || l > MAX_LIGHTNESS) {
      continue;
    }
    // Centered bands keep reds together: 355° and 5° are one region, not two halves of one.
    const band = bands[Math.floor((h + BAND_WIDTH / 2) / BAND_WIDTH) % BANDS];
    if (band) {
      band.weight += s;
      band.pixels += 1;
      band.r += rgb.r * s;
      band.g += rgb.g * s;
      band.b += rgb.b * s;
    }
  }
  const best = bands
    .filter((band) => band.pixels > 0 && band.pixels >= count * MIN_REGION)
    .reduce<(typeof bands)[number] | undefined>((a, b) => (!a || b.weight > a.weight ? b : a), undefined);
  if (!best) {
    const n = Math.max(count, 1);
    return toHex({ r: total.r / n, g: total.g / n, b: total.b / n });
  }
  return toHex({ r: best.r / best.weight, g: best.g / best.weight, b: best.b / best.weight });
}

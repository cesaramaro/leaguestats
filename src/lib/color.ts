/**
 * The little color math the profile tint needs, on hex strings. Replaces tinycolor2 (about 20 KB)
 * with the same formulas, so the colors don't change.
 */

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Hsl {
  h: number;
  s: number;
  l: number;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** `#rgb` or `#rrggbb` to RGB (0–255). Anything else, including undefined, is black. */
function parseHex(color: string | undefined): Rgb {
  const match = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(color?.trim() ?? "");
  if (!match?.[1]) {
    return { r: 0, g: 0, b: 0 };
  }
  const hex = match[1].length === 3 ? match[1].replaceAll(/./g, "$&$&") : match[1];
  const n = Number.parseInt(hex, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function toHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b]
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** RGB (0–255) to HSL (h 0–1, s 0–1, l 0–1). */
function toHsl({ r, g, b }: Rgb): Hsl {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255];
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) {
    return { h: 0, s: 0, l };
  }
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  return { h: h / 6, s, l };
}

function hueToChannel(p: number, q: number, t: number): number {
  const tt = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
  if (tt < 1 / 6) {
    return p + (q - p) * 6 * tt;
  }
  if (tt < 1 / 2) {
    return q;
  }
  if (tt < 2 / 3) {
    return p + (q - p) * (2 / 3 - tt) * 6;
  }
  return p;
}

/** Keeps two decimals of a percentage, as tinycolor2 does when it reads an HSL color. */
const percent2 = (n: number) => (n >= 1 ? 1 : Math.trunc(n * 100 * 100) / 100 / 100);

function fromHsl(hsl: Hsl): Rgb {
  // tinycolor2 round-trips the hue through degrees; doing the same keeps the last bit equal.
  const h = ((hsl.h * 360) % 360) / 360;
  const s = percent2(hsl.s);
  const l = percent2(hsl.l);
  if (s === 0) {
    return { r: l * 255, g: l * 255, b: l * 255 };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hueToChannel(p, q, h + 1 / 3) * 255,
    g: hueToChannel(p, q, h) * 255,
    b: hueToChannel(p, q, h - 1 / 3) * 255,
  };
}

/**
 * A darker color, as hex: lightness minus `amount` percentage points.
 *
 * @param amount - 0–100; 100 is black
 */
export function darken(color: string | undefined, amount: number): string {
  const hsl = toHsl(parseHex(color));
  return toHex(fromHsl({ ...hsl, l: clamp01(hsl.l - amount / 100) }));
}

/**
 * A brighter color, as hex: each RGB channel plus `amount` percent of 255.
 *
 * @param amount - 0–100; 100 is white
 */
export function brighten(color: string | undefined, amount: number): string {
  const { r, g, b } = parseHex(color);
  // Rounded the way tinycolor2 does (Math.round(-25.5) is -25), so 10% is 25, not 26.
  const step = -Math.round(255 * -(amount / 100));
  return toHex({ r: r + step, g: g + step, b: b + step });
}

/** The color with its lightness and saturation clamped into 25–75%, so the tint is never washed out or muddy. */
export function shiftColor(color: string | undefined): string {
  const hsl = toHsl(parseHex(color));
  return toHex(
    fromHsl({ h: hsl.h, s: Math.min(0.75, Math.max(0.25, hsl.s)), l: Math.min(0.75, Math.max(0.25, hsl.l)) }),
  );
}

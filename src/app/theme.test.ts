import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

/** The bodies of every `@theme` block (`@theme` and `@theme inline`). */
const themeBlocks = [...css.matchAll(/@theme[^{]*\{([^}]*)\}/g)].map((m) => m[1] ?? "").join("\n");
const rootBlock = /:root\s*\{([^}]*)\}/.exec(css)?.[1] ?? "";

const declared = (block: string, prefix: string) =>
  [...block.matchAll(new RegExp(`--(${prefix}[\\w-]*):`, "g"))].map((m) => m[1] ?? "");

describe("theme", () => {
  const colors = declared(themeBlocks, "color-").map((name) => name.replace(/^color-/, ""));

  it("exposes semantic colors only, each reading its token variable", () => {
    expect(colors).toContain("champ");
    for (const name of colors) {
      expect(themeBlocks).toContain(`--color-${name}: var(--${name});`);
      expect(name).not.toMatch(/^(neutral|white|black|violet|lime|red|teal|yellow|orange|pink|glass)-\d/);
    }
  });

  it("defines a token for every semantic color, aliasing a primitive", () => {
    for (const name of colors) {
      expect(rootBlock).toMatch(new RegExp(`--${name}: var\\(--[a-z]+-[\\w-]+\\);`));
    }
  });

  it("has the type scale, radii, shadows and container breakpoints", () => {
    for (const style of ["wordmark", "hero", "title", "numeral", "result", "stat-lg"]) {
      expect(themeBlocks).toContain(`--text-${style}:`);
    }
    for (const style of ["search", "body", "label", "overline", "data", "data-sm"]) {
      expect(themeBlocks).toContain(`--text-${style}:`);
    }
    expect(themeBlocks).toContain("--radius-lg: 12px;");
    expect(themeBlocks).toContain("--shadow-card:");
    expect(themeBlocks).toContain("--shadow-card-hover:");
    expect(themeBlocks).toContain("--container-sm: 24rem;");
    expect(themeBlocks).toContain("--container-4xl: 56rem;");
  });

  it("doesn't load fonts from a stylesheet (next/font does)", () => {
    expect(css).not.toContain("fonts.googleapis.com");
  });
});

describe("signature utilities", () => {
  it.each([
    "chamfer",
    "cut-xs",
    "cut-sm",
    "cut-md",
    "cut-lg",
    "glass",
    "glass-plain",
    "champ-ground",
    "lit-edge",
    "lit-edge-hover",
    "text-hollow",
    "hatch",
    "popover",
    "skeleton",
    "mask-slice",
    "mask-fade-r",
    "scrollbar-none",
    "vector-ns",
  ])("defines %s", (name) => {
    expect(css).toContain(`@utility ${name} {`);
  });

  it("tints both glass surfaces with the one champ wash", () => {
    expect(css).toMatch(/--champ-wash: \d+%;/);
    const plain = /@utility glass-plain \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(plain).toContain("color-mix(in srgb, var(--champ) var(--champ-wash), transparent)");
    expect(css).toMatch(/@utility glass \{\s*@apply glass-plain;/);
  });

  it.each(["shimmer", "load", "rise", "fade", "spin-fast"])("defines animate-%s", (name) => {
    expect(css).toMatch(new RegExp(`--animate-${name}: [\\w-]+ `));
  });

  it("turns motion off for people who ask for less", () => {
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^}]*animation-duration: 0\.01ms !important/);
  });

  it("keeps progress indicators visibly working with reduced motion, as a slow pulse", () => {
    expect(css).toMatch(/\.animate-load,\s*\.animate-spin-fast\s*\{\s*animation: reduced-pulse 2s/);
    expect(css).toContain("@keyframes reduced-pulse {");
  });

  it("leaves lit-edge's position to the element, so it never overrides absolute or sticky", () => {
    const litEdge = /@utility lit-edge \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? "";
    expect(litEdge).toContain("&::before");
    expect(litEdge).not.toContain("position: relative");
  });

  it("fades a scrolling strip only while there's more to scroll to", () => {
    expect(css).toMatch(/@utility mask-fade-r \{[^}]*animation-timeline: scroll\(self inline\)/);
  });
});

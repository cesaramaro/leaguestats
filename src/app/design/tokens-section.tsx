import type { CSSProperties } from "react";
import Section from "./section";

const COLORS = [
  "ground",
  "surface",
  "surface-raised",
  "glass",
  "scrim",
  "fill",
  "fill-hover",
  "well",
  "line",
  "ink",
  "ink-muted",
  "ink-faint",
  "champ",
  "champ-ink",
  "champ-accent",
  "danger",
  "warn",
  "stat-cs",
  "stat-gold",
  "stat-dmg",
  "stat-kp",
] as const;

const TYPE = [
  ["text-wordmark", "font-display font-expanded", "nerf this."],
  ["text-display-xl", "font-display font-expanded", "404"],
  ["text-display-lg", "font-display font-expanded", "404"],
  ["text-display-md", "font-display font-expanded", "nerf this."],
  ["text-display-sm", "font-display font-expanded", "Midnights TS"],
  ["text-hero", "font-display font-expanded", "Midnights TS"],
  ["text-title", "font-display font-expanded", "We couldn't find that summoner"],
  ["text-numeral", "font-display font-condensed", "55%"],
  ["text-result", "font-display", "W"],
  ["text-stat-lg", "font-display font-condensed", "12 / 3 / 9"],
  ["text-search", "font-sans", "Search a summoner, name#tag"],
  ["text-body", "font-sans", "Check the spelling and the tag after the #."],
  ["text-label", "font-sans", "Ranked Solo · 2h ago"],
  ["text-overline", "font-sans uppercase", "Ranked Solo/Duo"],
  ["text-data", "font-mono", "212 (6.8) cs · 14.8k gold"],
  ["text-data-sm", "font-mono", "+18 LP"],
] as const;

/** Every class here is spelled out in full so Tailwind finds it. */
const SWATCH_ROW_CLASSES = "grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7";

interface SwatchProps {
  name: string;
}

const Swatch = ({ name }: SwatchProps) => (
  <figure className="m-0 flex flex-col gap-1.5">
    <span className="block h-12 rounded-md inset-ring inset-ring-line" style={{ background: `var(--${name})` }} />
    <figcaption className="font-mono text-data text-ink-muted">{name}</figcaption>
  </figure>
);

/** The tokens: semantic colors, type styles, radii and shadows, and a re-tinted subtree. */
const TokensSection = () => (
  <>
    <Section title="Colors" id="colors">
      <div className={SWATCH_ROW_CLASSES}>
        {COLORS.map((name) => (
          <Swatch key={name} name={name} />
        ))}
      </div>
    </Section>

    <Section title="Type" id="type">
      <div className="flex flex-col gap-4 overflow-hidden">
        {TYPE.map(([size, family, sample]) => (
          <div key={size} className="flex flex-col gap-1">
            <span className="font-mono text-data-sm text-ink-faint">{size}</span>
            <span className={`${size} ${family} truncate`}>{sample}</span>
          </div>
        ))}
      </div>
    </Section>

    <Section title="Radii and shadows" id="shape">
      <div className="flex flex-wrap gap-5">
        <span className="grid h-16 w-28 place-items-center rounded-sm bg-surface-raised font-mono text-data">sm</span>
        <span className="grid h-16 w-28 place-items-center rounded-md bg-surface-raised font-mono text-data">md</span>
        <span className="grid h-16 w-28 place-items-center rounded-lg bg-surface-raised font-mono text-data">lg</span>
        <span className="grid h-16 w-28 place-items-center rounded-lg bg-surface font-mono text-data shadow-card">
          card
        </span>
        <span className="grid h-16 w-28 place-items-center rounded-lg bg-surface font-mono text-data shadow-card-hover">
          card-hover
        </span>
      </div>
    </Section>

    <Section title="Champion tint" id="tint">
      <div className="flex flex-wrap gap-5">
        {[undefined, "#ff9a6b", "#6be0ff"].map((tint) => (
          <div
            key={tint ?? "default"}
            data-testid={`tint-${tint ?? "default"}`}
            style={tint ? ({ "--champ": tint } as CSSProperties) : undefined}
            className="flex flex-col gap-2 rounded-lg bg-surface p-4"
          >
            <span className="font-mono text-data text-ink-faint">--champ: {tint ?? "default"}</span>
            <span data-testid="tint-fill" className="rounded-sm bg-champ px-3 py-2 text-label text-champ-ink">
              bg-champ
            </span>
            <span className="rounded-sm bg-champ/15 px-3 py-2 text-label text-champ">bg-champ/15</span>
          </div>
        ))}
      </div>
    </Section>
  </>
);

export default TokensSection;

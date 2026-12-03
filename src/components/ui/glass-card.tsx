import type { CSSProperties, ReactNode } from "react";
import { cx } from "@/lib/cx";
import { tintStyle } from "@/lib/tint";

interface GlassCardProps {
  children: ReactNode;
  /** The element to render: a card is a `div` unless it's a section, article, list item or aside. */
  as?: "div" | "section" | "article" | "li" | "aside";
  /**
   * Hover feedback for a card that is one big link: put the link inside, stretched over the card
   * (`after:absolute after:inset-0`). The card itself never takes clicks, so it stays keyboard-reachable.
   */
  interactive?: boolean;
  /** No padding, for cards that lay out their own edges (match rows). */
  flush?: boolean;
  /** Re-tints this card and everything in it (a hex color). */
  tint?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-busy"?: boolean;
  "aria-hidden"?: boolean;
}

/**
 * The one surface: rounded glass with an 8% champ wash and a lit edge. Everything below the hero is
 * a GlassCard. It stacks its children in a column; the gap between them is the caller's (`gap-4`). Never put one inside another. Cards sit in the flow (`relative`, which the lit edge
 * needs), so don't position one absolutely.
 */
const GlassCard = ({
  children,
  as: Tag = "div",
  interactive = false,
  flush = false,
  tint,
  className,
  style,
  ...aria
}: GlassCardProps) => (
  <Tag
    {...aria}
    style={{ ...tintStyle(tint), ...style }}
    className={cx(
      "glass lit-edge relative box-border flex flex-col rounded-lg text-ink",
      !flush && "p-5",
      interactive && "lit-edge-hover transition-shadow duration-150 hover:shadow-card-hover",
      className,
    )}
  >
    {children}
  </Tag>
);

export default GlassCard;

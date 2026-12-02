import type { ReactNode } from "react";

type Outcome = "victory" | "defeat" | "remake";

interface CardProps {
  children?: ReactNode;
  className?: string;
  outcome?: Outcome;
}

/** A match result's color, faded in from the card's left edge. */
const OUTCOME_GRADIENT: Record<Outcome, string> = {
  victory: "linear-gradient(90deg, #4dea7366 0%, #ffffff00 25%)",
  defeat: "linear-gradient(90deg, #ea4c4c66 0%, #ffffff00 25%)",
  remake: "linear-gradient(90deg, #89867f66 0%, #ffffff00 25%)",
};

/** Tinted glass: the page tint (`--tint`, set by ProfileTint) at 80%; black outside a profile (the default in globals.css). */
const GLASS_CLASSES = "bg-(--tint)/80";

/**
 * Wraps children in a rounded card. A match card also gets its result's color.
 *
 * @param className - classes for the card's content box
 */
const Card = ({ children, className, outcome }: CardProps) => {
  if (!outcome) {
    return <div className={`${className ?? ""} ${GLASS_CLASSES} text-white rounded-2xl p-6`}>{children}</div>;
  }
  return (
    <div className={`${GLASS_CLASSES} rounded-2xl`}>
      <div
        className={`${className ?? ""} text-white rounded-2xl p-6`}
        style={{ background: OUTCOME_GRADIENT[outcome] }}
      >
        {children}
      </div>
    </div>
  );
};

export default Card;

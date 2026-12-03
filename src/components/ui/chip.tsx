import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import Icon, { type IconName } from "./icon";

const TONE_CLASSES = {
  neutral: "text-ink-muted bg-fill",
  // Outcomes read by shape: filled won, hollow lost, hatched remake.
  win: "text-champ-ink bg-champ",
  loss: "text-ink-muted bg-transparent inset-ring-2 inset-ring-ink-faint",
  remake: "hatch text-ink-faint bg-fill",
  champ: "text-champ bg-champ/15",
} as const;

interface ChipProps {
  children: ReactNode;
  tone?: keyof typeof TONE_CLASSES;
  icon?: IconName;
  title?: string;
  className?: string;
}

/** A small chamfered label (`cut-sm`). */
const Chip = ({ children, tone = "neutral", icon, title, className }: ChipProps) => (
  <span
    title={title}
    className={cx(
      "chamfer cut-sm inline-flex h-6 items-center gap-1 box-border px-2 font-sans text-overline leading-none uppercase whitespace-nowrap",
      TONE_CLASSES[tone],
      className,
    )}
  >
    {icon ? <Icon name={icon} size={11} /> : null}
    {children}
  </span>
);

export default Chip;

import Link from "next/link";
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
  /** Makes it a link, with hover and focus states. */
  href?: string;
  title?: string;
  className?: string;
}

/** A small chamfered label (`cut-sm`), or a link styled as one. */
const Chip = ({ children, tone = "neutral", icon, href, title, className }: ChipProps) => {
  const classes = cx(
    "chamfer cut-sm inline-flex h-6 items-center gap-1 box-border px-2 font-sans text-overline leading-none uppercase whitespace-nowrap",
    TONE_CLASSES[tone],
    href &&
      "no-underline hover:bg-fill-hover hover:text-ink focus-visible:inset-ring-2 focus-visible:inset-ring-champ focus-visible:outline-none pointer-coarse:h-8",
    className,
  );
  const content = (
    <>
      {icon ? <Icon name={icon} size={11} /> : null}
      {children}
    </>
  );
  return href ? (
    <Link href={href} title={title} className={classes}>
      {content}
    </Link>
  ) : (
    <span title={title} className={classes}>
      {content}
    </span>
  );
};

export default Chip;

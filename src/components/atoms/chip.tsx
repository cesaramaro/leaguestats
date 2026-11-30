import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import Icon, { type IconName } from "./icon";

const TONES = {
  neutral: "text-ink-muted bg-fill",
  // Outcomes read by shape: filled won, hollow lost, hatched remake.
  win: "text-champ-ink bg-champ",
  loss: "text-ink-muted bg-transparent shadow-[inset_0_0_0_1.5px_var(--ink-faint)]",
  remake: "hatch text-ink-faint bg-fill",
  champ: "text-champ bg-champ/15",
} as const;

interface ChipProps {
  children: ReactNode;
  tone?: keyof typeof TONES;
  icon?: IconName;
  /** With `onClick`: a toggle that's on. Shown in `champ-accent`, the selection color. */
  selected?: boolean;
  /** Makes the chip a toggle button. */
  onClick?: () => void;
  title?: string;
  className?: string;
}

/** A small chamfered label (`cut-sm`), or a toggle when it has `onClick`. */
const Chip = ({ children, tone = "neutral", icon, selected = false, onClick, title, className }: ChipProps) => {
  const classes = cx(
    "chamfer cut-sm inline-flex h-[22px] items-center gap-1 box-border border-0 px-2 font-sans text-[11px] leading-none font-semibold tracking-[.1em] uppercase whitespace-nowrap",
    TONES[tone],
    onClick && "cursor-pointer hover:bg-fill-hover hover:text-ink pointer-coarse:h-8 pointer-coarse:px-3",
    selected && "bg-champ-accent! text-champ-ink!",
    className,
  );
  const content = (
    <>
      {icon ? <Icon name={icon} size={11} /> : null}
      {children}
    </>
  );
  if (!onClick) {
    return (
      <span title={title} className={classes}>
        {content}
      </span>
    );
  }
  return (
    <button type="button" title={title} aria-pressed={selected} onClick={onClick} className={classes}>
      {content}
    </button>
  );
};

export default Chip;

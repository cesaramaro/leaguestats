"use client";

import { useId, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

interface TooltipProps {
  /** The explanation. */
  label: string;
  /** The term it explains (a stat label, usually). */
  children: ReactNode;
  side?: "top" | "bottom";
  align?: "start" | "end";
  /** Drops the dotted underline, for triggers that aren't text. */
  plain?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Explains a term in place. Opens on hover, on keyboard focus and on tap (so touch users get it too);
 * Escape, moving focus away or the pointer leaving closes it. A click only ever opens it: a tap fires
 * focus and click together, so toggling on click would close it as soon as it opened.
 */
const Tooltip = ({
  label,
  children,
  side = "bottom",
  align = "start",
  plain = false,
  defaultOpen = false,
  className,
}: TooltipProps) => {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <span
      className={cx("relative inline-flex", className)}
      onMouseEnter={() => {
        setOpen(true);
      }}
      onMouseLeave={() => {
        setOpen(false);
      }}
    >
      <button
        type="button"
        aria-describedby={id}
        onFocus={() => {
          setOpen(true);
        }}
        onBlur={() => {
          setOpen(false);
        }}
        onClick={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className={cx(
          "cursor-help rounded-sm border-0 bg-transparent p-0 text-inherit [font:inherit] [letter-spacing:inherit] focus-visible:shadow-[0_0_0_2px_var(--champ)] focus-visible:outline-none",
          !plain && "underline decoration-ink-faint decoration-dotted underline-offset-[3px]",
        )}
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className={cx(
          "pointer-events-none absolute z-40 w-max max-w-[240px] rounded-md bg-surface px-2.5 py-2 text-left font-sans text-xs leading-4 font-[450] tracking-normal whitespace-normal normal-case text-ink shadow-[inset_0_0_0_1px_var(--glass-edge-strong),var(--shadow-card-hover)]",
          side === "top" ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]",
          align === "end" ? "right-0" : "left-0",
          open ? "animate-fade [animation-duration:.15s]" : "hidden",
        )}
      >
        {label}
      </span>
    </span>
  );
};

export default Tooltip;

import type { ReactNode } from "react";
import GlassCard from "./glass-card";
import { cx } from "@/lib/cx";

interface EmptyStateProps {
  /** A playful word set huge and outlined behind the content ("who?", "afk", "0 games"). Never a status code. */
  code: string;
  title: string;
  /** What happened, then what to do; and anything else the state offers (region chips). */
  children: ReactNode;
  /** One champ action, and at most one quieter one. */
  actions?: ReactNode;
  /** Inside a page section (an empty queue filter): smaller, and stretched to the column. */
  compact?: boolean;
  className?: string;
}

/** For when there's nothing to show: a glass card that owns the problem and gives the fix. */
const EmptyState = ({ code, title, children, actions, compact = false, className }: EmptyStateProps) => (
  <GlassCard
    as="section"
    aria-label={title}
    // Flush, so its own padding is the only one.
    flush
    className={cx(
      "items-start gap-3 overflow-hidden",
      compact ? "self-stretch p-6" : "w-full max-w-150 p-6 sm:p-8",
      className,
    )}
  >
    <p
      aria-hidden
      className={cx(
        "pointer-events-none absolute -right-2 m-0 font-display leading-none font-black tracking-tighter text-transparent select-none [-webkit-text-stroke:1px_var(--glass-edge-strong)] font-expanded",
        compact ? "-top-4 text-display-lg" : "-top-5 text-display-xl sm:-top-7 sm:text-wordmark",
      )}
    >
      {code}
    </p>
    <h2
      className={cx(
        "relative mb-0 max-w-120 font-display font-extrabold text-balance font-wide",
        compact ? "mt-7 text-stat-lg sm:text-result" : "mt-10 text-result/8 sm:mt-12 sm:text-title",
      )}
    >
      {title}
    </h2>
    <div className="relative mb-2 flex flex-col gap-4 font-sans text-body text-ink-muted">{children}</div>
    {actions ? <div className="relative flex flex-wrap gap-2">{actions}</div> : null}
  </GlassCard>
);

export default EmptyState;

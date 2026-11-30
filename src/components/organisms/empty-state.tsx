import type { ReactNode } from "react";
import GlassCard from "@/components/atoms/glass-card";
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
    className={cx(
      "flex-col items-start gap-3 overflow-hidden",
      compact ? "self-stretch p-6" : "w-full max-w-[600px] p-6 sm:p-8",
      className,
    )}
  >
    <p
      aria-hidden
      className={cx(
        "pointer-events-none absolute -right-2 m-0 font-display leading-none font-black tracking-[-.06em] text-transparent select-none [-webkit-text-stroke:1px_var(--glass-edge-strong)] font-expanded",
        compact ? "-top-4 text-[96px]" : "-top-5 text-[112px] sm:-top-7 sm:text-[160px]",
      )}
    >
      {code}
    </p>
    <h2
      className={cx(
        "relative mb-0 max-w-[480px] font-display font-extrabold tracking-[-.02em] text-balance font-wide",
        compact
          ? "mt-7 text-[24px] leading-7 sm:text-[26px] sm:leading-[30px]"
          : "mt-10 text-[28px] leading-8 sm:mt-12 sm:text-title",
      )}
    >
      {title}
    </h2>
    <div className="relative mb-2 flex flex-col gap-4 font-sans text-body text-ink-muted">{children}</div>
    {actions ? <div className="relative flex flex-wrap gap-2">{actions}</div> : null}
  </GlassCard>
);

export default EmptyState;

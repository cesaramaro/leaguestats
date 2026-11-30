import { cx } from "@/lib/cx";

interface MeterProps {
  /** 0–100. Out-of-range values are clamped. */
  value: number;
  /** What it measures, for screen readers ("Win rate"). */
  label: string;
  /**
   * `split` (wins against losses): the win side is filled with champ, the loss side is hollow.
   * `champ`: progress on a quiet track (LP toward the next division).
   */
  tone?: "split" | "champ";
  className?: string;
}

/** A thin bar for a share or progress: filled means won, hollow means lost. */
const Meter = ({ value, label, tone = "split", className }: MeterProps) => {
  const v = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const split = tone === "split";
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(v)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx(
        "flex h-1 overflow-hidden rounded-full",
        split ? "shadow-[inset_0_0_0_1px_var(--ink-faint)]" : "bg-fill",
        className,
      )}
    >
      <span
        className={cx("block h-full bg-champ", split ? "shadow-[2px_0_0_var(--ground)]" : "rounded-full")}
        style={{ width: `${v}%` }}
      />
    </div>
  );
};

export default Meter;

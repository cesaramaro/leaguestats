import { cx } from "@/lib/cx";

interface SpinnerProps {
  /** Size in px. */
  size?: number;
  /** What's loading, for screen readers. Without one the spinner is decoration (say it in text nearby). */
  label?: string;
  className?: string;
}

/** A small spinning ring in the current text color. With reduced motion it holds still. */
const Spinner = ({ size = 14, label, className }: SpinnerProps) => (
  <span
    role={label ? "status" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    style={{ width: size, height: size }}
    className={cx(
      "inline-block shrink-0 animate-spin-fast rounded-full border-2 border-current/25 border-t-current",
      className,
    )}
  />
);

export default Spinner;

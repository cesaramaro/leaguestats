import type { CSSProperties, ReactNode } from "react";
import Button from "@/components/atoms/button";
import Icon, { type IconName } from "@/components/atoms/icon";
import Spinner from "@/components/atoms/spinner";
import { cx } from "@/lib/cx";

type Tone = "info" | "update" | "success" | "warn" | "error";

/** Each tone's color and glyph. Warn is for trouble that isn't a failure; danger is for real errors only. */
const TONES: Record<Tone, [color: string, icon: IconName]> = {
  info: ["var(--champ)", "info"],
  update: ["var(--champ)", "clock"],
  success: ["var(--champ)", "check"],
  warn: ["var(--warn)", "info"],
  error: ["var(--danger)", "info"],
};

interface NoticeProps {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  icon?: IconName;
  /** Working on it: a spinner in place of the glyph. */
  loading?: boolean;
  /** A toast: floats with a stronger shadow and rises in. */
  floating?: boolean;
  /** A button ("Retry"); champ on an error, glass otherwise. */
  action?: string;
  onAction?: () => void;
  /** Adds a dismiss button. */
  onClose?: () => void;
  className?: string;
}

/**
 * A message about the page that keeps its content: stale data, League's servers having trouble, a
 * refresh that worked or failed. Errors interrupt screen readers (`alert`); everything else waits
 * its turn (`status`). When there's no content left to show, use an EmptyState instead.
 */
const Notice = ({
  tone = "info",
  title,
  children,
  icon,
  loading = false,
  floating = false,
  action,
  onAction,
  onClose,
  className,
}: NoticeProps) => {
  const [color, glyph] = TONES[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      style={{ "--tone": color } as CSSProperties}
      className={cx(
        "relative flex items-center gap-3 rounded-md bg-[linear-gradient(90deg,color-mix(in_srgb,var(--tone)_14%,transparent),transparent_60%),var(--glass)] py-3 pr-4 pl-3 font-sans text-[13px] leading-[18px] font-[450] text-ink-muted backdrop-blur-glass",
        floating
          ? "max-w-[420px] animate-rise shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--tone)_28%,transparent),var(--shadow-card-hover)]"
          : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--tone)_28%,transparent),var(--shadow-card)]",
        className,
      )}
    >
      <span className="chamfer cut-sm grid size-[30px] shrink-0 place-items-center bg-[color-mix(in_srgb,var(--tone)_16%,transparent)] text-(--tone)">
        {loading ? <Spinner size={14} /> : <Icon name={icon ?? glyph} size={14} />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        {title ? <b className="text-[13px] font-semibold text-ink">{title}</b> : null}
        {children ? <span>{children}</span> : null}
      </div>
      {action ? (
        <Button size="sm" variant={tone === "error" ? "champ" : "glass"} onClick={onAction}>
          {action}
        </Button>
      ) : null}
      {onClose ? (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onClose}
          className="grid size-6 shrink-0 place-items-center rounded border-0 bg-transparent text-ink-faint hover:bg-fill hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-champ pointer-coarse:size-10"
        >
          <Icon name="close" size={12} />
        </button>
      ) : null}
    </div>
  );
};

export default Notice;

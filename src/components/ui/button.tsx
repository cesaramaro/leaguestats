import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import Icon, { type IconName } from "./icon";
import Spinner from "./spinner";

const BASE_CLASSES =
  "chamfer inline-flex items-center justify-center gap-2 box-border border-0 font-sans text-label tracking-wide no-underline whitespace-nowrap transition-colors duration-150 disabled:opacity-50 disabled:cursor-default pointer-coarse:min-h-10";

const SIZE_CLASSES = { md: "cut-md h-10 px-5", sm: "cut-sm h-8 px-3 text-xs" } as const;

const VARIANT_CLASSES = {
  glass: "text-ink bg-fill-hover hover:bg-ink/20",
  // The one primary action per view. Its focus ring is champ-ink, since champ is the fill.
  champ: "text-champ-ink bg-champ hover:brightness-110 [--focus-ring:var(--champ-ink)]",
  ghost: "text-ink-muted bg-transparent hover:text-ink hover:bg-fill",
} as const;

/** Replaces the variant's colors, so an inert button looks the same whatever its variant. */
const INERT_CLASSES = "cursor-default bg-fill text-ink-muted";

interface ButtonProps {
  children?: ReactNode;
  /** `champ` is the one primary action per view; `glass` the default; `ghost` the quietest. */
  variant?: keyof typeof VARIANT_CLASSES;
  size?: keyof typeof SIZE_CLASSES;
  icon?: IconName;
  /** Working on it: a spinner replaces the icon and the button can't be pressed again. */
  loading?: boolean;
  /** Looks unavailable but stays focusable, so its `title` can say why. */
  inert?: boolean;
  disabled?: boolean;
  /** Makes it a link (an `<a>`), for actions that go somewhere. */
  href?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  title?: string;
  className?: string;
  "aria-label"?: string;
  /** For a button that opens a menu or panel. */
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
}

/** A chamfered button (or link). */
const Button = ({
  children,
  variant = "glass",
  size = "md",
  icon,
  loading = false,
  inert = false,
  disabled = false,
  href,
  type = "button",
  onClick,
  title,
  className,
  "aria-label": ariaLabel,
  "aria-expanded": ariaExpanded,
  "aria-controls": ariaControls,
}: ButtonProps) => {
  const sm = size === "sm";
  const classes = cx(
    BASE_CLASSES,
    SIZE_CLASSES[size],
    inert ? INERT_CLASSES : VARIANT_CLASSES[variant],
    loading && "cursor-progress",
    className,
  );
  const content = (
    <>
      {loading ? <Spinner size={sm ? 12 : 14} /> : icon ? <Icon name={icon} size={sm ? 13 : 15} /> : null}
      {children}
    </>
  );

  if (href) {
    // A link that can't be followed has no href, so it goes nowhere even before JavaScript loads; it
    // stays in the tab order so its title can say why.
    if (inert || disabled || loading) {
      return (
        <a role="link" tabIndex={0} title={title} aria-label={ariaLabel} aria-disabled className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} title={title} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button
      // An inert submit button is a plain button, so pressing it doesn't submit the form.
      type={inert ? "button" : type}
      title={title}
      aria-label={ariaLabel}
      aria-disabled={inert || undefined}
      aria-busy={loading || undefined}
      aria-expanded={ariaExpanded}
      aria-controls={ariaControls}
      disabled={disabled || loading}
      onClick={inert ? undefined : onClick}
      className={classes}
    >
      {content}
    </button>
  );
};

export default Button;

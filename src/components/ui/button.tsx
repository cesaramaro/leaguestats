import Link from "next/link";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import Icon, { type IconName } from "./icon";
import Spinner from "./spinner";

const BASE_CLASSES =
  "chamfer inline-flex items-center justify-center gap-2 box-border border-0 font-sans text-label tracking-wide no-underline whitespace-nowrap transition-colors duration-150 disabled:opacity-50 disabled:cursor-default";

/**
 * Text sizes are at least 40px tall on touch screens. The square icon sizes keep their size: `icon-sm`
 * sits inside a 40px field that is the touch target.
 */
const SIZE_CLASSES = {
  md: "cut-md h-10 px-5 pointer-coarse:min-h-10",
  sm: "cut-sm h-8 px-3 text-xs pointer-coarse:min-h-10",
  icon: "cut-md size-10",
  "icon-sm": "cut-sm size-8",
} as const;

/** The icon's size in each button size; the spinner is 1px smaller. */
const ICON_SIZES = { md: 15, sm: 13, icon: 16, "icon-sm": 14 } as const;

const VARIANT_CLASSES = {
  glass: "text-ink bg-fill-hover hover:bg-ink/20",
  // The one primary action per view. Its focus ring is champ-ink, since champ is the fill.
  champ: "text-champ-ink bg-champ hover:brightness-110 [--focus-ring:var(--champ-ink)]",
  ghost: "text-ink-muted bg-transparent hover:text-ink hover:bg-fill",
} as const;

/** Replace the variant's colors, so an inert or selected button looks the same whatever its variant. */
const INERT_CLASSES = "cursor-default bg-fill text-ink-muted";
const SELECTED_CLASSES = "text-ink bg-champ/15 hover:bg-champ/25";

interface ButtonProps {
  children?: ReactNode;
  /** `champ` is the one primary action per view; `glass` the default; `ghost` the quietest. */
  variant?: keyof typeof VARIANT_CLASSES;
  /** `md` and `sm` fit a label; `icon` (40px) and `icon-sm` (32px) are square, for an icon alone (give it an `aria-label`). */
  size?: keyof typeof SIZE_CLASSES;
  icon?: IconName;
  /**
   * Shows that something is chosen through it (a filter with values set): a champ-tinted fill in place
   * of the variant's. It's only a look; the label says what's chosen.
   */
  selected?: boolean;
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
  selected = false,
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
  const iconSize = ICON_SIZES[size];
  const classes = cx(
    BASE_CLASSES,
    SIZE_CLASSES[size],
    inert ? INERT_CLASSES : selected ? SELECTED_CLASSES : VARIANT_CLASSES[variant],
    loading && "cursor-progress",
    className,
  );
  const content = (
    <>
      {loading ? <Spinner size={iconSize - 1} /> : icon ? <Icon name={icon} size={iconSize} /> : null}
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

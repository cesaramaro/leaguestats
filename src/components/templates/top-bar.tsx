import Link from "next/link";
import Icon from "@/components/atoms/icon";
import SearchBar from "@/components/molecules/search-bar";
import { cx } from "@/lib/cx";
import { tintStyle } from "@/lib/tint";
import PinOnScroll from "./pin-on-scroll";

const FOCUS_OUT = "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-champ";

/** The pinned look: flat to the top edge, solid enough to read over cards. */
const PINNED = "rounded-t-none bg-ground/90 shadow-[inset_0_-1px_0_var(--line),var(--shadow-card-hover)]";

interface TopBarLink {
  label: string;
  href: string;
  active?: boolean;
}

interface TopBarProps {
  /** The search in the middle; `keepFromPath` keeps a not-found page's query. Home has none. */
  search?: boolean | { keepFromPath?: boolean };
  /** Where "Skip to content" jumps. */
  skipTo?: string;
  links?: TopBarLink[];
  github?: string;
  /** The Data Dragon patch, when the page knows it. */
  patch?: string;
  /** Home: no bar behind the brand, because the art is the page. */
  transparent?: boolean;
  /** Pinned flat from the start (it also pins itself once the page scrolls). */
  scrolled?: boolean;
  /** A label after the brand, so internal tools can't be mistaken for the site ("admin"). */
  badge?: string;
  /** The page's tint (a hex color). */
  tint?: string;
  className?: string;
}

/**
 * The bar on every page: the brand (the way home), search in the middle, and About, GitHub and the
 * patch on the right. It sticks to the top and pins flat once the page scrolls: its 16px top margin
 * scrolls away first, so the pinned bar meets the top edge. It sticks within its parent, so render
 * it straight inside the page's container, not in a wrapper of its own. In a narrow container it
 * keeps the crest and a full-width search, and About and GitHub move to the Footer (every page with
 * a search has one). A skip link comes first in the tab order.
 */
const TopBar = ({
  search = true,
  skipTo = "main",
  links = [{ label: "About", href: "/about" }],
  github = "https://github.com/cesaramaro/leaguestats",
  patch,
  transparent = false,
  scrolled = false,
  badge,
  tint,
  className,
}: TopBarProps) => (
  <PinOnScroll className={cx("group @container sticky -top-4 z-20 pt-4", className)}>
    <div style={tintStyle(tint)}>
      <a
        href={`#${skipTo}`}
        className="cut-sm sr-only inline-flex h-10 items-center bg-champ px-4 font-sans text-label text-champ-ink no-underline [--focus-ring:var(--champ-ink)] focus:chamfer focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50"
      >
        Skip to content
      </a>
      <header
        className={cx(
          "grid h-14 items-center gap-3 rounded-lg font-sans text-ink transition-[background,box-shadow] duration-200 @3xl:h-[60px] @3xl:gap-6",
          search
            ? "grid-cols-[auto_minmax(0,1fr)] @3xl:grid-cols-[auto_minmax(0,1fr)_auto]"
            : "grid-cols-[auto_1fr_auto]",
          // Transparent sets no background, so the pinned one below is the only one.
          !transparent &&
            "glass-plain pr-1.5 pl-4 shadow-[inset_0_0_0_1px_var(--glass-edge),var(--shadow-card)] @3xl:pr-3 @3xl:pl-5",
          scrolled
            ? PINNED
            : "group-data-scrolled:rounded-t-none group-data-scrolled:bg-ground/90 group-data-scrolled:shadow-[inset_0_-1px_0_var(--line),var(--shadow-card-hover)]",
        )}
      >
        <Link
          href="/"
          aria-label="nerf this. home"
          className={cx(
            "inline-flex items-center gap-2.5 whitespace-nowrap text-ink no-underline text-shadow-art",
            FOCUS_OUT,
          )}
        >
          <Icon name="logo" size={22} />
          <span
            className={cx(
              "font-display text-[17px] leading-none font-black tracking-[-.04em] font-expanded",
              search ? "hidden @xl:inline" : "inline",
            )}
          >
            nerf this.
          </span>
          {badge ? (
            <span className="chamfer cut-xs bg-champ px-1.5 py-[5px] font-mono text-[10px] leading-none font-semibold tracking-[.12em] text-champ-ink uppercase [text-shadow:none]">
              {badge}
            </span>
          ) : null}
        </Link>
        {search ? (
          <div className="w-full max-w-[560px] justify-self-stretch @3xl:justify-self-center">
            <SearchBar inline keepFromPath={typeof search === "object" && search.keepFromPath} />
          </div>
        ) : (
          <span />
        )}
        <nav aria-label="Main" className={cx(search ? "hidden @3xl:flex" : "flex", "items-center gap-5")}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.active ? "page" : undefined}
              className={cx(
                "relative inline-flex h-14 items-center text-[13px] leading-none font-semibold no-underline transition-colors duration-150 text-shadow-art hover:text-ink @3xl:h-[60px]",
                link.active
                  ? cx(
                      "text-ink after:absolute after:inset-x-0 after:h-0.5 after:bg-champ",
                      transparent ? "after:bottom-3.5" : "after:bottom-0",
                    )
                  : "text-ink-muted",
                FOCUS_OUT,
              )}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={github}
            aria-label="GitHub"
            className={cx("inline-flex items-center text-ink-muted text-shadow-art hover:text-ink", FOCUS_OUT)}
          >
            <Icon name="github" size={18} />
          </a>
          {patch ? (
            <span
              title={`Data current to patch ${patch}`}
              className="chamfer cut-xs hidden bg-fill px-[7px] py-[5px] font-mono text-[11px] leading-none text-ink-faint @xl:inline"
            >
              {patch}
            </span>
          ) : null}
        </nav>
      </header>
    </div>
  </PinOnScroll>
);

export default TopBar;

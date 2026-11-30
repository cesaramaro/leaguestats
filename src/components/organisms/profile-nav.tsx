"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

interface Section {
  label: string;
  href: string;
  value: string;
  count?: number;
}

interface ProfileNavProps {
  sections: Section[];
  /** The section on screen. */
  value: string;
  /** A mono note at the far right at rest ("Updated 4 mins ago"). */
  aside?: ReactNode;
  /** Who you're looking at (MiniIdentity), shown once the bar sticks. */
  identity?: ReactNode;
  /** The page's one champ action, shown once the bar sticks (Refresh). */
  action?: ReactNode;
  /**
   * The bar's width and gutters. It sticks within its parent, so render it straight in the element
   * that holds the rest of the profile, not in a wrapper of its own.
   */
  className?: string;
}

/** Where the bar sticks: just under the pinned TopBar (56–60px tall). */
const STICK_AT = 64;

/**
 * A profile's sections as underline tabs (Summary · History · Pool · Live), each its own URL. Once the
 * hero scrolls away, the bar sticks under the TopBar as a glass pill with a mini identity and the
 * Refresh action, so who you're looking at and the main action never scroll away.
 */
const ProfileNav = ({ sections, value, aside, identity, action, className }: ProfileNavProps) => {
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) {
      return;
    }
    // The sentinel sits right above the bar: once it passes under the TopBar, the bar has stuck.
    const observer = new IntersectionObserver(
      ([entry]) => {
        setStuck(entry ? !entry.isIntersecting && entry.boundingClientRect.top < STICK_AT : false);
      },
      { rootMargin: `-${STICK_AT}px 0px 0px 0px` },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <div className={cx("@container sticky top-16 z-10 -mt-px", className)}>
        <div
          className={cx(
            "flex items-center font-sans text-ink transition-[background,box-shadow] duration-200",
            stuck
              ? "h-14 gap-4 rounded-lg bg-ground/90 pr-2 pl-3 shadow-[inset_0_0_0_1px_var(--glass-edge),var(--shadow-card-hover)] backdrop-blur-glass @lg:pr-3 @lg:pl-4 @2xl:gap-5"
              : // The same height as stuck, so the content below doesn't jump when the bar sticks.
                "h-14 gap-6 shadow-[inset_0_-1px_0_var(--line)]",
          )}
        >
          {stuck ? identity : null}
          <nav
            aria-label="Profile sections"
            className="flex h-full min-w-0 flex-1 items-stretch gap-5 overflow-x-auto pr-8 scrollbar-none mask-fade-r @2xl:gap-6 @2xl:pr-0"
          >
            {sections.map((section) => {
              const on = section.value === value;
              return (
                <Link
                  key={section.value}
                  href={section.href}
                  aria-current={on ? "page" : undefined}
                  className={cx(
                    "relative inline-flex items-center gap-[7px] text-[13px] leading-none font-semibold whitespace-nowrap no-underline transition-colors focus-visible:shadow-[inset_0_-2px_0_var(--ink)] focus-visible:outline-none @2xl:text-sm",
                    on
                      ? "text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-champ"
                      : "text-ink-faint hover:text-ink",
                  )}
                >
                  {section.label}
                  {section.count === undefined ? null : (
                    <span className={cx("font-mono text-[11px] leading-none", on ? "text-champ" : "text-ink-faint")}>
                      {section.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          {stuck && action ? <div className="shrink-0">{action}</div> : null}
          {!stuck && aside ? (
            <span className="ml-auto hidden font-mono text-[11px] leading-none whitespace-nowrap text-ink-faint @2xl:block">
              {aside}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
};

export default ProfileNav;

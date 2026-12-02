"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readRecentSearches } from "@/lib/recent-searches";
import { parseRiotId, riotIdSlug } from "@/lib/riot/riot-id";

const CHIP =
  "chamfer cut-sm inline-flex h-7 items-center gap-1.5 bg-fill px-2.5 font-sans text-xs font-semibold text-ink-muted no-underline backdrop-blur-glass hover:bg-fill-hover hover:text-ink focus-visible:shadow-[inset_0_0_0_2px_var(--champ)] focus-visible:outline-none pointer-coarse:h-9";

/** Re-reads when another tab changes the list. */
const subscribe = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
  };
};

/** The list as stored: a string, so the snapshot only changes when the list does. */
const snapshot = () => JSON.stringify(readRecentSearches());

interface RecentChipsProps {
  className?: string;
}

/**
 * The profiles this browser looked at last, one tap away. They live in the browser, so the server
 * renders none and they appear once the page runs; with none, nothing shows.
 */
const RecentChips = ({ className }: RecentChipsProps) => {
  const stored = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const recents = JSON.parse(stored) as ReturnType<typeof readRecentSearches>;
  if (recents.length === 0) {
    return null;
  }
  return (
    <nav aria-label="Recent searches" className={className}>
      <ul className="m-0 flex list-none flex-wrap items-center gap-2 p-0">
        <li className="mr-1 font-sans text-overline text-ink-faint uppercase text-shadow-art">Recent</li>
        {recents.map(({ riotId, region }) => {
          const id = parseRiotId(riotId, region);
          if (!id) {
            return null;
          }
          return (
            <li key={`${region}/${riotId}`}>
              <Link href={`/${region}/${riotIdSlug(id)}`} className={CHIP}>
                <span translate="no">{id.gameName}</span>
                <span className="font-mono text-[11px] font-medium text-ink-faint">#{id.tagLine}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default RecentChips;

"use client";

import { useSyncExternalStore } from "react";
import { readRecentSearches } from "@/lib/recent-searches";
import { parseRiotId } from "@/lib/riot/riot-id";
import ProfileChips, { type ProfileChip } from "./profile-chips";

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
  const profiles = recents.flatMap(({ riotId, region }): ProfileChip[] => {
    const id = parseRiotId(riotId, region);
    return id ? [{ region, riotId: id }] : [];
  });
  return <ProfileChips label="Recent" name="Recent searches" profiles={profiles} className={className} />;
};

export default RecentChips;

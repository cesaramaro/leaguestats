import { isRegion, type Region } from "@/lib/riot/regions";

/** A search someone made, kept in their browser to suggest it again. */
export interface RecentSearch {
  riotId: string;
  region: Region;
}

const KEY = "nt-recent-searches";
const MAX = 5;

const isRecent = (value: unknown): value is RecentSearch =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as RecentSearch).riotId === "string" &&
  typeof (value as RecentSearch).region === "string" &&
  isRegion((value as RecentSearch).region);

/** The last few searches, newest first. Empty when storage is blocked or holds something else. */
export function readRecentSearches(): RecentSearch[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isRecent).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Puts a search at the front of the list (once), keeping the last five. Storage errors are ignored. */
export function saveRecentSearch(search: RecentSearch): RecentSearch[] {
  const same = (r: RecentSearch) =>
    r.riotId.toLowerCase() === search.riotId.toLowerCase() && r.region === search.region;
  const next = [search, ...readRecentSearches().filter((r) => !same(r))].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private windows and blocked storage: suggestions just won't remember this one.
  }
  return next;
}

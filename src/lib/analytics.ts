import { isRegion } from "@/lib/riot/regions";

/** Pages whose URL never names a player; they're reported as they are. */
const PAGES = new Set(["/", "/about"]);
/** The profile route as Next names it; reported in place of a real profile URL. */
const PROFILE_ROUTE = "/[region]/[summoner]";
/** Any other path: a 404, which can still carry a Riot ID (`/Name-TAG`, `/xx/Name-TAG`). */
const NOT_FOUND = "/[not-found]";

/**
 * Removes the player from a URL before it goes to Vercel Web Analytics or Speed Insights.
 * Profile URLs are `/{region}/{Name-TAG}`, so they're reported as the route pattern, and every
 * other unknown path as a 404, both with no query string or hash. Returns null for a URL that
 * can't be parsed, so the event is dropped instead of sent as is.
 */
export const redactUrl = (url: string): string | null => {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (PAGES.has(parsed.pathname)) {
    return url;
  }
  const [region, summoner, ...rest] = parsed.pathname.split("/").filter(Boolean);
  const isProfile = region !== undefined && summoner !== undefined && rest.length === 0 && isRegion(region);
  parsed.pathname = isProfile ? PROFILE_ROUTE : NOT_FOUND;
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
};

/** `beforeSend` for `<Analytics />` and `<SpeedInsights />`: the same event with a redacted URL, or null to drop it. */
export const redactEvent = <T extends { url: string }>(event: T): T | null => {
  const url = redactUrl(event.url);
  return url === null ? null : { ...event, url };
};

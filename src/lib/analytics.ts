/** The profile route as Next names it; reported in place of a real profile URL. */
const PROFILE_ROUTE = "/[region]/[summoner]";

/**
 * Removes the player from a URL before it goes to Vercel Web Analytics or Speed Insights.
 * Profile URLs are `/{region}/{Name-TAG}`, so any path two or more segments deep is reported as
 * the route pattern, with no query string or hash. This also covers 404s like `/xx/Name-TAG`,
 * which still carry a Riot ID. Other pages (home, about) pass through unchanged.
 */
export const redactUrl = (url: string): string => {
  const parsed = new URL(url);
  if (parsed.pathname.split("/").filter(Boolean).length < 2) {
    return url;
  }
  parsed.pathname = PROFILE_ROUTE;
  parsed.search = "";
  parsed.hash = "";
  return parsed.toString();
};

/** `beforeSend` for `<Analytics />` and `<SpeedInsights />`: same event, redacted URL. */
export const redactEvent = <T extends { url: string }>(event: T): T => ({ ...event, url: redactUrl(event.url) });

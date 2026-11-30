const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]"]);

/**
 * Reads RIOT_API_ORIGIN / DDRAGON_ORIGIN, which point the server at the end-to-end tests' mock.
 * Only loopback addresses are accepted: the Riot key travels with every request, so a stray value
 * in a real deployment must fail loudly instead of sending the key somewhere else.
 */
export function testOrigin(name: "RIOT_API_ORIGIN" | "DDRAGON_ORIGIN"): string | undefined {
  const value = process.env[name];
  if (!value) {
    return undefined;
  }
  const url = new URL(value);
  if (!LOOPBACK.has(url.hostname)) {
    throw new Error(`${name} must point at a local mock (127.0.0.1 or localhost), not ${url.hostname}`);
  }
  return url.origin; // also drops any trailing slash
}

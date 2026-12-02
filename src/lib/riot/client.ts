import "server-only";
import { testOrigin } from "@/lib/test-origin";
import { demoEnabled, demoProfile } from "./demo";
import { REGIONS, type Region } from "./regions";
import type { RiotId } from "./riot-id";
import type { Account, ChampionMastery, LeagueEntry, Match, Summoner, SummonerProfile } from "./types";

/** A Riot response that isn't 2xx. */
class RiotError extends Error {
  constructor(
    readonly status: number,
    url: string,
  ) {
    super(`Riot API ${status} for ${new URL(url).pathname}`);
  }
}

const PROFILE_TTL = 120; // seconds: rank and recent games change after each game
const MAX_RETRY_WAIT = 10; // seconds; longer waits fail fast instead of hanging the page
const MATCH_CONCURRENCY = 4;

const sleep = (ms: number) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/** One GET with the key in a header. A 429 is retried once after Retry-After. */
async function riot<T>(url: string, revalidate: number | false, retry = true): Promise<T> {
  const key = process.env.RIOT_API_KEY;
  if (!key) {
    throw new Error("RIOT_API_KEY is not set");
  }
  const res = await fetch(url, { headers: { "X-Riot-Token": key }, next: { revalidate } });
  if (res.status === 429 && retry) {
    // Riot sends whole seconds; anything else (an HTTP date, garbage) falls back to 1 s.
    const header = Number(res.headers.get("Retry-After"));
    const wait = Number.isFinite(header) && header > 0 ? header : 1;
    if (wait <= MAX_RETRY_WAIT) {
      await sleep(wait * 1000);
      return riot<T>(url, revalidate, false);
    }
  }
  if (!res.ok) {
    throw new RiotError(res.status, url);
  }
  return res.json() as Promise<T>;
}

/** Runs `fn` over `items`, at most `limit` at a time, keeping order. */
async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/** RIOT_API_ORIGIN points every shard at one local server; only the end-to-end tests set it. */
const host = (shard: string) => {
  const origin = testOrigin("RIOT_API_ORIGIN");
  return origin ? `${origin}/${shard}` : `https://${shard}.api.riotgames.com`;
};

/** How many recent games a profile loads. */
const MATCH_COUNT = 10;

/**
 * Everything the profile page needs, or null when the Riot ID doesn't exist (a 404, never a busy
 * server). Once the account and summoner are found, the rest is partial: ranks or champion mastery
 * that fail to load are null, and games that fail are counted in `missingMatches`, so the page keeps
 * what loaded and says what didn't. With `DEMO_PROFILES=1`, the demo players are answered from
 * made-up data instead (see `./demo`), which can also name the main's splash skin (`skin`); Riot
 * doesn't say which skin a player uses, so real profiles show the default.
 */
export async function getProfile(
  region: Region,
  riotId: RiotId,
): Promise<{ profile: SummonerProfile; matches: Match[]; missingMatches: number; skin?: number } | null> {
  const demo = demoEnabled() ? demoProfile(riotId) : null;
  if (demo) {
    return demo;
  }
  const { platform, cluster, accounts } = REGIONS[region];
  const name = encodeURIComponent(riotId.gameName);
  const tag = encodeURIComponent(riotId.tagLine);

  let account: Account;
  try {
    account = await riot<Account>(`${host(accounts)}/riot/account/v1/accounts/by-riot-id/${name}/${tag}`, PROFILE_TTL);
  } catch (error) {
    if (error instanceof RiotError && error.status === 404) {
      return null;
    }
    throw error;
  }

  const { puuid } = account;
  let summoner: Summoner;
  try {
    summoner = await riot<Summoner>(`${host(platform)}/lol/summoner/v4/summoners/by-puuid/${puuid}`, PROFILE_TTL);
  } catch (error) {
    // The account exists but has never played League on this region's server.
    if (error instanceof RiotError && error.status === 404) {
      return null;
    }
    throw error;
  }

  const [mastery, ranked, matchIds] = await Promise.all([
    riot<ChampionMastery[]>(
      `${host(platform)}/lol/champion-mastery/v4/champion-masteries/by-puuid/${puuid}/top?count=3`,
      PROFILE_TTL,
    ).catch(() => null),
    riot<LeagueEntry[]>(`${host(platform)}/lol/league/v4/entries/by-puuid/${puuid}`, PROFILE_TTL).catch(() => null),
    riot<string[]>(
      `${host(cluster)}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=${MATCH_COUNT}`,
      PROFILE_TTL,
    ).catch(() => null),
  ]);
  // Finished matches never change, so they are cached for good.
  // One match that fails to load is left out instead of failing the whole profile.
  const loaded = await mapLimit(matchIds ?? [], MATCH_CONCURRENCY, (id) =>
    riot<Match>(`${host(cluster)}/lol/match/v5/matches/${id}`, false).catch(() => null),
  );
  const matches = loaded.filter((m): m is Match => m !== null);
  const solo = ranked?.find((e) => e.queueType === "RANKED_SOLO_5x5");

  return {
    profile: {
      account,
      summoner,
      mastery,
      ranked: ranked && solo ? [solo, ...ranked.filter((e) => e !== solo)] : ranked,
      matches: matchIds ?? [],
    },
    matches,
    missingMatches: matchIds ? matchIds.length - matches.length : MATCH_COUNT,
  };
}

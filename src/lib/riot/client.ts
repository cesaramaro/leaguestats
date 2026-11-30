import "server-only";
import { REGIONS, type Region } from "./regions";
import type { ChampionMastery, LeagueEntry, Match, Summoner, SummonerProfile } from "./types";

/** A Riot response that isn't 2xx. */
export class RiotError extends Error {
  constructor(
    public status: number,
    url: string,
  ) {
    super(`Riot API ${status} for ${new URL(url).pathname}`);
  }
}

async function riot<T>(url: string, revalidate: number | false): Promise<T> {
  const key = process.env.RIOT_API_KEY;
  if (!key) {
    throw new Error("RIOT_API_KEY is not set");
  }
  const res = await fetch(url, {
    headers: { "X-Riot-Token": key },
    next: { revalidate },
  });
  if (!res.ok) {
    throw new RiotError(res.status, url);
  }
  return res.json() as Promise<T>;
}

const PROFILE_TTL = 120; // seconds: rank and recent games change after each game

const platformHost = (region: Region) => `https://${REGIONS[region].platform}.api.riotgames.com`;
const clusterHost = (region: Region) => `https://${REGIONS[region].cluster}.api.riotgames.com`;

// TODO(NER-8): summoner/v4 by-name was removed by Riot. Replace with account/v1 by-riot-id.
async function getSummoner(region: Region, name: string) {
  return riot<Summoner>(
    `${platformHost(region)}/lol/summoner/v4/summoners/by-name/${encodeURIComponent(name)}`,
    PROFILE_TTL,
  );
}

export async function getMatchIds(region: Region, puuid: string, count = 10) {
  return riot<string[]>(
    `${clusterHost(region)}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=0&count=${count}`,
    PROFILE_TTL,
  );
}

/** Finished matches never change, so they are cached for good. */
export async function getMatch(region: Region, matchId: string) {
  return riot<Match>(`${clusterHost(region)}/lol/match/v5/matches/${matchId}`, false);
}

/** Everything the profile page needs, or null when the player doesn't exist. */
export async function getProfile(
  region: Region,
  name: string,
): Promise<{ profile: SummonerProfile; matches: Match[] } | null> {
  let summoner: Summoner;
  try {
    summoner = await getSummoner(region, name);
  } catch (error) {
    if (error instanceof RiotError && error.status === 404) {
      return null;
    }
    throw error;
  }
  const [mastery, ranked, matchIds] = await Promise.all([
    riot<ChampionMastery[]>(
      `${platformHost(region)}/lol/champion-mastery/v4/champion-masteries/by-summoner/${summoner.id}`,
      PROFILE_TTL,
    ),
    riot<LeagueEntry[]>(`${platformHost(region)}/lol/league/v4/entries/by-summoner/${summoner.id}`, PROFILE_TTL),
    getMatchIds(region, summoner.puuid),
  ]);
  const matches = await Promise.all(matchIds.map((id) => getMatch(region, id)));
  return { profile: { summoner, mastery, ranked, matches: matchIds }, matches };
}

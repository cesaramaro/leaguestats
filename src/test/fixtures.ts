import { summarizeMatch, type MatchSummary, type PlayerSummary } from "@/lib/riot/match-summary";
import type { LeagueEntry, Match, Participant, SummonerProfile } from "@/lib/riot/types";

export function participant(overrides: Partial<Participant> = {}): Participant {
  return {
    puuid: "puuid-ahri",
    riotIdGameName: "Midnights TS",
    riotIdTagline: "7777",
    summonerName: "Midnights TS",
    championId: 103,
    championName: "Ahri",
    champLevel: 18,
    kills: 12,
    deaths: 3,
    assists: 9,
    win: true,
    item0: 3165,
    item1: 3020,
    item2: 4645,
    item3: 3089,
    item4: 3135,
    item5: 0,
    item6: 3340,
    summoner1Id: 4,
    summoner2Id: 14,
    perks: {
      styles: [
        { style: 8100, selections: [{ perk: 8112 }] },
        { style: 8200, selections: [{ perk: 8226 }] },
      ],
    },
    totalMinionsKilled: 212,
    goldEarned: 14820,
    totalDamageDealt: 186_400,
    ...overrides,
  };
}

export function match(overrides: Partial<Match["info"]> = {}, id = "NA1_5123"): Match {
  return {
    metadata: { matchId: id, participants: ["puuid-ahri", "puuid-other"] },
    info: {
      gameMode: "CLASSIC",
      gameDuration: 1864, // 31m 04s
      gameEndTimestamp: Date.UTC(2026, 10, 30, 10, 0, 0),
      participants: [
        participant(),
        participant({ puuid: "puuid-other", riotIdGameName: "Other", summonerName: "Other", win: false }),
      ],
      ...overrides,
    },
  };
}

/** `match()` as the profile page sends it to the client, for the searched player (puuid-ahri). */
export function matchSummary(overrides: Partial<Match["info"]> = {}, id?: string): MatchSummary {
  return summarizeMatch(match(overrides, id), "puuid-ahri");
}

/** `participant()` as a match card gets it. */
export function playerSummary(overrides: Partial<Omit<Participant, "puuid">> = {}): PlayerSummary {
  const { player } = matchSummary({ participants: [participant(overrides)] });
  if (!player) {
    throw new Error("the fixture player is missing from the match");
  }
  return player;
}

const RANKED: LeagueEntry = {
  queueType: "RANKED_SOLO_5x5",
  tier: "PLATINUM",
  rank: "II",
  leaguePoints: 21,
  wins: 58,
  losses: 47,
};

export function profile(overrides: Partial<SummonerProfile> = {}): SummonerProfile {
  return {
    account: { puuid: "puuid-ahri", gameName: "Midnights TS", tagLine: "7777" },
    summoner: { puuid: "puuid-ahri", profileIconId: 4568, summonerLevel: 412 },
    mastery: [{ championId: 103, championLevel: 7, championPoints: 412_000 }],
    ranked: [RANKED],
    matches: ["NA1_5123"],
    ...overrides,
  };
}

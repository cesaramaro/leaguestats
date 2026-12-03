import { summarizeMatch, type MatchSummary } from "@/lib/riot/match-summary";
import { buildParticipant } from "@/lib/riot/build-participant";
import type { LeagueEntry, Match, Participant, SummonerProfile } from "@/lib/riot/types";

export function participant(overrides: Partial<Participant> = {}): Participant {
  return {
    ...buildParticipant({
      puuid: "puuid-ahri",
      gameName: "Midnights TS",
      tagLine: "7777",
      teamId: 100,
      win: true,
      championId: 103,
      championName: "Ahri",
      kda: [12, 3, 9],
      damage: 28_400,
      cs: [200, 12],
      gold: 14_820,
      items: [3165, 3020, 4645, 3089, 3135, 0, 3340],
      spells: [4, 14],
      runes: [8100, 8112, 8200, 8226],
    }),
    ...overrides,
  };
}

export function match(overrides: Partial<Match["info"]> = {}, id = "NA1_5123"): Match {
  return {
    metadata: { matchId: id, participants: ["puuid-ahri", "puuid-other"] },
    info: {
      gameMode: "CLASSIC",
      queueId: 420,
      gameDuration: 1864, // 31m 04s
      gameEndTimestamp: Date.UTC(2026, 10, 30, 10, 0, 0),
      participants: [
        participant(),
        participant({
          puuid: "puuid-mate",
          riotIdGameName: "Duo",
          riotIdTagline: "NA1",
          championId: 222,
          championName: "Jinx",
          kills: 10,
          deaths: 4,
          assists: 8,
          totalDamageDealtToChampions: 21_000,
        }),
        participant({
          puuid: "puuid-other",
          teamId: 200,
          riotIdGameName: "Other",
          summonerName: "Other",
          kills: 7,
          win: false,
        }),
      ],
      ...overrides,
    },
  };
}

/** `match()` as the profile page sends it to the client, for the searched player (puuid-ahri). */
export function matchSummary(overrides: Partial<Match["info"]> = {}, id?: string): MatchSummary {
  return summarizeMatch(match(overrides, id), "puuid-ahri");
}

/** A ranked entry: Solo/Duo Platinum II, 21 LP, 58W 47L, unless overridden. */
export function leagueEntry(overrides: Partial<LeagueEntry> = {}): LeagueEntry {
  return {
    queueType: "RANKED_SOLO_5x5",
    tier: "PLATINUM",
    rank: "II",
    leaguePoints: 21,
    wins: 58,
    losses: 47,
    ...overrides,
  };
}

export function profile(overrides: Partial<SummonerProfile> = {}): SummonerProfile {
  return {
    account: { puuid: "puuid-ahri", gameName: "Midnights TS", tagLine: "7777" },
    summoner: { puuid: "puuid-ahri", profileIconId: 4568, summonerLevel: 412 },
    mastery: [{ championId: 103, championLevel: 7, championPoints: 412_000 }],
    ranked: [leagueEntry()],
    matches: ["NA1_5123"],
    ...overrides,
  };
}

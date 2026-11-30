import type { Match, Participant } from "./types";

/** The searched player's row in a match, matched by PUUID, Riot ID or legacy summoner name. */
export function findParticipant(match: Match, user: string, puuid?: string): Participant | undefined {
  return match.info.participants.find(
    (p) => (puuid !== undefined && p.puuid === puuid) || p.riotIdGameName === user || p.summonerName === user,
  );
}

import type { Match, Participant } from "./types";

/** The searched player's row in a match. */
export function findParticipant(match: Match, puuid: string): Participant | undefined {
  return match.info.participants.find((p) => p.puuid === puuid);
}

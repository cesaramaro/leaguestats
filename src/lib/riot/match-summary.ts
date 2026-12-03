import { findParticipant } from "./participant";
import type { Match } from "./types";

/** The searched player's side of a match: only what a match card draws. */
export interface PlayerSummary {
  championId: number;
  /**
   * Data Dragon's key for the champion's art ("MonkeyKing"). Riot's `championName` usually matches it
   * but not always ("FiddleSticks" vs "Fiddlesticks.png"), so the key for the ID wins when known.
   */
  championKey: string;
  champLevel: number;
  kills: number;
  deaths: number;
  assists: number;
  win: boolean;
  /** The six inventory slots, in order; 0 is an empty slot. The trinket isn't shown. */
  items: [number, number, number, number, number, number];
  /** Summoner spell IDs (D, F). */
  spells: [number, number];
  /** Primary and secondary rune tree IDs; 0 when missing. */
  runeStyles: [number, number];
  cs: number;
  gold: number;
  damage: number;
}

/**
 * A match as the profile page renders it. Built on the server so the client never downloads
 * match-v5's full payload (every participant, with challenges and perks, about 50–100 KB a match).
 */
export interface MatchSummary {
  id: string;
  gameMode: string;
  /** Game length in seconds. */
  duration: number;
  /** When the game ended, in ms since the epoch. */
  endedAt: number;
  /** The searched player, or null if they aren't in the match. */
  player: PlayerSummary | null;
}

export function summarizeMatch(
  match: Match,
  puuid: string,
  championKeys: ReadonlyMap<number, string> = new Map(),
): MatchSummary {
  const p = findParticipant(match, puuid);
  return {
    id: match.metadata.matchId,
    gameMode: match.info.gameMode,
    duration: match.info.gameDuration,
    endedAt: match.info.gameEndTimestamp,
    player: p
      ? {
          championId: p.championId,
          championKey: championKeys.get(p.championId) ?? p.championName,
          champLevel: p.champLevel,
          kills: p.kills,
          deaths: p.deaths,
          assists: p.assists,
          win: p.win,
          items: [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5],
          spells: [p.summoner1Id, p.summoner2Id],
          runeStyles: [p.perks.styles[0]?.style ?? 0, p.perks.styles[1]?.style ?? 0],
          cs: p.totalMinionsKilled,
          gold: p.goldEarned,
          damage: p.totalDamageDealt,
        }
      : null,
  };
}

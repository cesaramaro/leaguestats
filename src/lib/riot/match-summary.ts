import type { Champion } from "@/lib/ddragon/data";
import { findParticipant } from "./participant";
import type { Match, Participant } from "./types";

/** A standout game: "nerf this." when the player carried a win, "buff me." when they played well and lost. */
type Verdict = "nerf" | "buff";

/** The searched player's side of a match: only what a match card draws. */
export interface PlayerSummary {
  championId: number;
  /**
   * Data Dragon's key for the champion's art ("MonkeyKing"). Riot's `championName` usually matches it
   * but not always ("FiddleSticks" vs "Fiddlesticks.png"), so the key for the ID wins when known.
   */
  championKey: string;
  /** The name players see ("Wukong"). */
  championName: string;
  champLevel: number;
  kills: number;
  deaths: number;
  assists: number;
  win: boolean;
  /** The six inventory slots and the trinket, in order; 0 is an empty slot. */
  items: [number, number, number, number, number, number, number];
  /** Summoner spell IDs (D, F). */
  spells: [number, number];
  /** Minions and jungle monsters, as players count CS. */
  cs: number;
  gold: number;
  /** Damage to champions. */
  damage: number;
  /** Kill participation, 0–100: the share of the team's kills the player took part in. Null with no team kills. */
  kp: number | null;
}

/** Someone who played on the searched player's team. */
interface Ally {
  puuid: string;
  gameName: string;
  tagLine: string;
}

/**
 * A match as the profile page renders it. Built on the server so the page never carries match-v5's
 * full payload (every participant, with challenges and perks, about 50–100 KB a match).
 */
export interface MatchSummary {
  id: string;
  gameMode: string;
  queueId: number;
  /** Game length in seconds. */
  duration: number;
  /** When the game ended, in ms since the epoch. */
  endedAt: number;
  /** Ended early because someone never connected: it doesn't count as a win or a loss. */
  remake: boolean;
  /** Rare, so it means something: about one game in five. */
  verdict: Verdict | null;
  /** The searched player, or null if they aren't in the match. */
  player: PlayerSummary | null;
  /** The player's teammates (not the player), for "Played with". */
  allies: Ally[];
}

/** A game the searched player is in (the summary has their side of it). */
export type PlayedMatch = MatchSummary & { player: PlayerSummary };

export const hasPlayer = (match: MatchSummary): match is PlayedMatch => match.player !== null;

const kda = (p: Participant) => (p.kills + p.assists) / Math.max(1, p.deaths);

/** The player's place on their team (1 is best) by a stat. */
const place = (team: Participant[], player: Participant, stat: (p: Participant) => number) =>
  1 + team.filter((p) => p !== player && stat(p) > stat(player)).length;

/**
 * "nerf this." for a win where the player led their team in both damage and KDA; "buff me." for a loss
 * where they were in their team's top two for both.
 */
function verdictFor(team: Participant[], player: Participant, remake: boolean): Verdict | null {
  if (remake || team.length < 2) {
    return null;
  }
  const damage = place(team, player, (p) => p.totalDamageDealtToChampions);
  const ratio = place(team, player, kda);
  if (player.win) {
    return damage === 1 && ratio === 1 ? "nerf" : null;
  }
  return damage <= 2 && ratio <= 2 ? "buff" : null;
}

export function summarizeMatch(
  match: Match,
  puuid: string,
  champions: ReadonlyMap<number, Champion> = new Map(),
): MatchSummary {
  const p = findParticipant(match, puuid);
  // In Arena the 100/200 sides hold several duos; the player's team is their duo.
  const sameTeam = (q: Participant) =>
    p?.playerSubteamId ? q.playerSubteamId === p.playerSubteamId : q.teamId === p?.teamId;
  const team = p ? match.info.participants.filter(sameTeam) : [];
  const remake = match.info.participants.some((q) => q.gameEndedInEarlySurrender === true);
  const teamKills = team.reduce((sum, q) => sum + q.kills, 0);
  const champion = p ? champions.get(p.championId) : undefined;
  return {
    id: match.metadata.matchId,
    gameMode: match.info.gameMode,
    queueId: match.info.queueId,
    duration: match.info.gameDuration,
    endedAt: match.info.gameEndTimestamp,
    remake,
    verdict: p ? verdictFor(team, p, remake) : null,
    player: p
      ? {
          championId: p.championId,
          championKey: champion?.key ?? p.championName,
          championName: champion?.name ?? p.championName,
          champLevel: p.champLevel,
          kills: p.kills,
          deaths: p.deaths,
          assists: p.assists,
          win: p.win,
          items: [p.item0, p.item1, p.item2, p.item3, p.item4, p.item5, p.item6],
          spells: [p.summoner1Id, p.summoner2Id],
          cs: p.totalMinionsKilled + p.neutralMinionsKilled,
          gold: p.goldEarned,
          damage: p.totalDamageDealtToChampions,
          kp: teamKills > 0 ? Math.min(100, Math.round(((p.kills + p.assists) / teamKills) * 100)) : null,
        }
      : null,
    allies: team
      .filter((q) => q !== p && q.riotIdGameName)
      .map((q) => ({ puuid: q.puuid, gameName: q.riotIdGameName ?? "", tagLine: q.riotIdTagline ?? "" })),
  };
}

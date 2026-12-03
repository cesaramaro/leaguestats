// Only relative, type-only imports: the end-to-end mock (plain Node) imports this file too.
import type { Participant } from "./types";

/** What varies between players in a game; the rest of a Participant follows from it. */
export interface ParticipantSpec {
  puuid: string;
  gameName: string;
  tagLine: string;
  /** 100 (blue) or 200 (red). */
  teamId: number;
  win: boolean;
  championId: number;
  championName: string;
  kda: readonly [kills: number, deaths: number, assists: number];
  damage: number;
  cs: readonly [minions: number, monsters: number];
  gold: number;
  /** The six item slots, then the trinket. */
  items: readonly number[];
  spells: readonly [number, number];
  /** The keystone's style and the keystone, then the secondary style and one of its runes. */
  runes: readonly [number, number, number, number];
}

/**
 * A match-v5 participant shaped like Riot's, for made-up games: the demo players, the unit tests'
 * fixtures and the end-to-end mock all build theirs here, so a change to the shape is made once.
 */
export function buildParticipant(spec: ParticipantSpec): Participant {
  const [kills, deaths, assists] = spec.kda;
  const [style, keystone, secondary, rune] = spec.runes;
  return {
    puuid: spec.puuid,
    teamId: spec.teamId,
    riotIdGameName: spec.gameName,
    riotIdTagline: spec.tagLine,
    summonerName: spec.gameName,
    championId: spec.championId,
    championName: spec.championName,
    champLevel: 18,
    kills,
    deaths,
    assists,
    win: spec.win,
    item0: spec.items[0] ?? 0,
    item1: spec.items[1] ?? 0,
    item2: spec.items[2] ?? 0,
    item3: spec.items[3] ?? 0,
    item4: spec.items[4] ?? 0,
    item5: spec.items[5] ?? 0,
    item6: spec.items[6] ?? 0,
    summoner1Id: spec.spells[0],
    summoner2Id: spec.spells[1],
    perks: {
      styles: [
        { style, selections: [{ perk: keystone }] },
        { style: secondary, selections: [{ perk: rune }] },
      ],
    },
    totalMinionsKilled: spec.cs[0],
    neutralMinionsKilled: spec.cs[1],
    goldEarned: spec.gold,
    totalDamageDealtToChampions: spec.damage,
  };
}

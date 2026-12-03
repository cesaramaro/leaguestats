// The parts of Riot's API responses this app reads. Field names match Riot's JSON.

export interface Account {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface Summoner {
  puuid: string;
  profileIconId: number;
  summonerLevel: number;
}

export interface LeagueEntry {
  queueType: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

export interface ChampionMastery {
  championId: number;
  championLevel: number;
  championPoints: number;
}

interface PerkStyle {
  style: number;
  selections: { perk: number }[];
}

export interface Participant {
  puuid: string;
  /** 100 (blue) or 200 (red). */
  teamId: number;
  /** Arena's duo: there, a team is the players sharing this, not the 100/200 side. */
  playerSubteamId?: number;
  summonerName?: string;
  riotIdGameName?: string;
  riotIdTagline?: string;
  championId: number;
  championName: string;
  champLevel: number;
  kills: number;
  deaths: number;
  assists: number;
  win: boolean;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  summoner1Id: number;
  summoner2Id: number;
  perks: { styles: PerkStyle[] };
  totalMinionsKilled: number;
  /** Jungle monsters: part of the CS players count. */
  neutralMinionsKilled: number;
  goldEarned: number;
  totalDamageDealtToChampions: number;
  /** A remake: the game ended early because a player never connected. */
  gameEndedInEarlySurrender?: boolean;
}

export interface Match {
  metadata: { matchId: string; participants: string[] };
  info: {
    gameMode: string;
    /** Which queue the game was played in (420 is Ranked Solo/Duo). */
    queueId: number;
    gameDuration: number;
    gameEndTimestamp: number;
    participants: Participant[];
  };
}

/** What /api/region/[summoner] returns for a profile. */
export interface SummonerProfile {
  account: Account;
  summoner: Summoner;
  /** Null when it couldn't be loaded (the page keeps the rest). */
  mastery: ChampionMastery[] | null;
  /** Null when it couldn't be loaded (the page keeps the rest). */
  ranked: LeagueEntry[] | null;
  matches: string[];
}

/** What the profile page loads: the profile, its recent games, and how many of those didn't load. */
export interface ProfileResult {
  profile: SummonerProfile;
  matches: Match[];
  missingMatches: number;
  /**
   * The main's splash skin. Riot doesn't say which skin a player uses, so real profiles show the
   * default; only the demo players set it.
   */
  skin?: number;
}

import { kdaRatio } from "@/lib/format";
import { hasPlayer, type MatchSummary } from "./match-summary";
import type { LeagueEntry } from "./types";

/** A game's result as the form guide reads it: won, lost or remade. */
export type Result = "W" | "L" | "R";

/** The queues players name, by Riot's queue ID. Anything else goes by its game mode. */
const QUEUES: Record<number, string> = {
  400: "Normal Draft",
  420: "Ranked Solo",
  430: "Normal Blind",
  440: "Ranked Flex",
  450: "ARAM",
  490: "Quickplay",
  700: "Clash",
  900: "URF",
  1700: "Arena",
};

const MODES: Record<string, string> = { CLASSIC: "Normal", ARAM: "ARAM", CHERRY: "Arena", URF: "URF" };

/** A queue's name as a query value: "Ranked Solo" is `ranked-solo`. */
export const queueSlug = (name: string) => name.toLowerCase().replaceAll(" ", "-");

/** The queue a query value names ("aram" is "ARAM"), or undefined for one that isn't a queue. */
/** Every queue name this site knows, by its slug. */
const QUEUE_NAMES = new Map([...Object.values(QUEUES), ...Object.values(MODES)].map((name) => [queueSlug(name), name]));

export const queueBySlug = (slug: string) => QUEUE_NAMES.get(slug);

/** The queue as players say it: "Ranked Solo", "ARAM". */
export function queueName(match: Pick<MatchSummary, "queueId" | "gameMode">): string {
  return QUEUES[match.queueId] ?? MODES[match.gameMode] ?? "Custom";
}

export function resultOf(match: MatchSummary): Result {
  return match.remake ? "R" : match.player?.win ? "W" : "L";
}

/** Solo/Duo by its queue type, never by position in the list. */
export const soloQueue = (ranked: LeagueEntry[]) => ranked.find((e) => e.queueType === "RANKED_SOLO_5x5");
export const flexQueue = (ranked: LeagueEntry[]) => ranked.find((e) => e.queueType === "RANKED_FLEX_SR");

const TIERS = ["IRON", "BRONZE", "SILVER", "GOLD", "PLATINUM", "EMERALD", "DIAMOND"] as const;
const DIVISIONS = ["IV", "III", "II", "I"] as const;

/** "Platinum": Riot sends tiers in capitals. */
const tierName = (tier: string) => tier.charAt(0) + tier.slice(1).toLowerCase();

/** Master and up have no divisions: "Master", not "Master I". */
const apex = (tier: string) => !(TIERS as readonly string[]).includes(tier);

/** "Platinum II", or "Master" for the tiers without divisions. */
export const rankName = (entry: Pick<LeagueEntry, "tier" | "rank">) =>
  apex(entry.tier) ? tierName(entry.tier) : `${tierName(entry.tier)} ${entry.rank}`;

/** The division 100 LP away ("Platinum I", "Emerald IV"), or null from Diamond I up, where it isn't 100 LP. */
export function nextDivision(entry: Pick<LeagueEntry, "tier" | "rank">): string | null {
  const tier = TIERS.indexOf(entry.tier as (typeof TIERS)[number]);
  const division = DIVISIONS.indexOf(entry.rank as (typeof DIVISIONS)[number]);
  if (tier === -1 || division === -1) {
    return null;
  }
  if (division < DIVISIONS.length - 1) {
    return `${tierName(entry.tier)} ${DIVISIONS[division + 1] ?? ""}`;
  }
  const up = TIERS[tier + 1];
  return up ? `${tierName(up)} IV` : null;
}

/** Riot's official emblem for a tier, shipped in public/images/rank. */
export const emblemFor = (tier: string | undefined) => `/images/rank/${tier ? tier.toLowerCase() : "unranked"}.png`;

/** Games that count: remakes are neither a win nor a loss. */
const played = (matches: MatchSummary[]) => matches.filter(hasPlayer).filter((m) => !m.remake);

/** Averages over the recent games: KDA, CS per minute and kill participation. Null without games. */
export function recentAverages(matches: MatchSummary[]) {
  const games = played(matches);
  if (games.length === 0) {
    return null;
  }
  const sum = (f: (m: (typeof games)[number]) => number) => games.reduce((total, m) => total + f(m), 0);
  const deaths = sum((m) => m.player.deaths);
  const minutes = sum((m) => m.duration / 60);
  const withKp = games.filter((m) => m.player.kp !== null);
  return {
    games: games.length,
    kda: kdaRatio(
      sum((m) => m.player.kills),
      deaths,
      sum((m) => m.player.assists),
    ),
    csPerMinute: minutes > 0 ? (sum((m) => m.player.cs) / minutes).toFixed(1) : "0.0",
    kp: withKp.length > 0 ? Math.round(withKp.reduce((t, m) => t + (m.player.kp ?? 0), 0) / withKp.length) : null,
  };
}

export interface ChampionStats {
  championId: number;
  key: string;
  name: string;
  wins: number;
  losses: number;
  /** KDA over these games ("4.3", or "Perfect" without a death). */
  kda: string;
}

/** The champions played in these games, most played first (ties: more wins first). */
export function championStats(matches: MatchSummary[]): ChampionStats[] {
  const byChampion = new Map<number, Omit<ChampionStats, "kda"> & { takedowns: number; deaths: number }>();
  for (const { player } of played(matches)) {
    const stats = byChampion.get(player.championId) ?? {
      championId: player.championId,
      key: player.championKey,
      name: player.championName,
      wins: 0,
      losses: 0,
      takedowns: 0,
      deaths: 0,
    };
    stats[player.win ? "wins" : "losses"] += 1;
    stats.takedowns += player.kills + player.assists;
    stats.deaths += player.deaths;
    byChampion.set(player.championId, stats);
  }
  return [...byChampion.values()]
    .map(({ takedowns, deaths, ...stats }) => ({ ...stats, kda: kdaRatio(takedowns, deaths, 0) }))
    .toSorted((a, b) => b.wins + b.losses - (a.wins + a.losses) || b.wins - a.wins);
}

export interface Teammate {
  puuid: string;
  gameName: string;
  tagLine: string;
  wins: number;
  losses: number;
}

/** Players on the searched player's team in two or more of these games, most games together first. */
export function teammates(matches: MatchSummary[]): Teammate[] {
  const byPlayer = new Map<string, Teammate>();
  for (const m of played(matches)) {
    for (const ally of m.allies) {
      const mate = byPlayer.get(ally.puuid) ?? { ...ally, wins: 0, losses: 0 };
      mate[m.player.win ? "wins" : "losses"] += 1;
      byPlayer.set(ally.puuid, mate);
    }
  }
  return [...byPlayer.values()]
    .filter((t) => t.wins + t.losses >= 2)
    .toSorted((a, b) => b.wins + b.losses - (a.wins + a.losses) || b.wins - a.wins);
}

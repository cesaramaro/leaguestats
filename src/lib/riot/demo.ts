import "server-only";
import { buildParticipant } from "./build-participant";
import type { RiotId } from "./riot-id";
import type { LeagueEntry, Match, Participant, ProfileResult } from "./types";

/**
 * Demo profiles: a few made-up players whose lookups are answered here instead of by Riot, so a
 * preview can show the whole site without a working API key. Only with `DEMO_PROFILES=1`; anywhere
 * else these names are looked up like any other.
 */
export const demoEnabled = () => process.env.DEMO_PROFILES === "1";

/** Items, summoner spells and runes: one kit per role, all real IDs so the icons load. */
const KITS = {
  mage: { items: [3165, 3020, 4645, 3089, 3135, 0, 3340], spells: [4, 14], runes: [8100, 8112, 8200, 8226] },
  top: { items: [3115, 3020, 4645, 3089, 3135, 0, 3340], spells: [4, 12], runes: [8000, 8010, 8200, 8226] },
  fighter: { items: [6631, 3047, 3053, 3742, 3071, 3065, 3340], spells: [4, 6], runes: [8000, 8010, 8400, 8444] },
  marksman: { items: [6672, 3006, 3031, 3036, 3094, 0, 3363], spells: [4, 7], runes: [8000, 8008, 8100, 8135] },
  enchanter: { items: [6617, 3158, 3107, 3222, 4005, 0, 3364], spells: [4, 3], runes: [8200, 8214, 8400, 8463] },
  tank: { items: [3190, 3047, 3109, 3075, 3143, 0, 3364], spells: [4, 3], runes: [8400, 8439, 8300, 8345] },
} as const;
type Kit = keyof typeof KITS;

/** The champions the demo games use: their ID and the kit they build. Keys are Data Dragon names. */
const CHAMPIONS = {
  Ahri: [103, "mage"],
  Syndra: [134, "mage"],
  Lux: [99, "mage"],
  Vex: [711, "mage"],
  Teemo: [17, "top"],
  Malphite: [54, "tank"],
  Darius: [122, "fighter"],
  Garen: [86, "fighter"],
  Sett: [875, "fighter"],
  Zed: [238, "fighter"],
  Jinx: [222, "marksman"],
  Ezreal: [81, "marksman"],
  Kaisa: [145, "marksman"],
  Xayah: [498, "marksman"],
  Soraka: [16, "enchanter"],
  Lulu: [117, "enchanter"],
  Rakan: [497, "tank"],
  Thresh: [412, "tank"],
  Leona: [89, "tank"],
} as const satisfies Record<string, readonly [number, Kit]>;
type Champion = keyof typeof CHAMPIONS;

/** One of a demo player's games, newest first. */
interface Game {
  champion: Champion;
  win: boolean;
  kda: [kills: number, deaths: number, assists: number];
  damage: number;
  cs: number;
  /** 420 Solo/Duo, 440 Flex, 450 ARAM. */
  queue: 420 | 440 | 450;
  hoursAgo: number;
  /** Played with the duo, who then shows under "Played with". */
  duo?: boolean;
}

interface DemoPlayer {
  gameName: string;
  icon: number;
  level: number;
  /**
   * Top mastery first, three of them as Riot's call returns: the first is the main, whose splash is
   * the backdrop and tints the page.
   */
  mastery: [Champion, number][];
  /** The main's splash skin, when it isn't the default. */
  skin?: number;
  ranked: LeagueEntry[];
  duo: { name: string; champion: Champion };
  games: Game[];
}

const DEMO_TAG = "DEMO";

const PLAYERS: DemoPlayer[] = [
  {
    gameName: "Midnights TS",
    icon: 4568,
    level: 412,
    mastery: [
      ["Soraka", 1_132_000],
      ["Lulu", 418_000],
      ["Kaisa", 264_000],
    ],
    skin: 37, // Immortal Journey Soraka
    ranked: [
      { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", rank: "III", leaguePoints: 58, wins: 87, losses: 71 },
      { queueType: "RANKED_FLEX_SR", tier: "PLATINUM", rank: "I", leaguePoints: 34, wins: 22, losses: 16 },
    ],
    duo: { name: "Feathers", champion: "Rakan" },
    games: [
      { champion: "Soraka", win: true, kda: [2, 3, 19], damage: 9_400, cs: 34, queue: 420, hoursAgo: 1 },
      { champion: "Xayah", win: true, kda: [11, 4, 9], damage: 27_600, cs: 218, queue: 420, hoursAgo: 2, duo: true },
      { champion: "Soraka", win: true, kda: [1, 2, 24], damage: 8_100, cs: 29, queue: 420, hoursAgo: 4 },
      { champion: "Lulu", win: false, kda: [0, 5, 11], damage: 6_300, cs: 26, queue: 420, hoursAgo: 21 },
      { champion: "Kaisa", win: true, kda: [13, 5, 7], damage: 31_900, cs: 236, queue: 440, hoursAgo: 25, duo: true },
      { champion: "Soraka", win: true, kda: [4, 6, 31], damage: 14_200, cs: 38, queue: 450, hoursAgo: 28 },
      { champion: "Lulu", win: true, kda: [3, 2, 17], damage: 9_800, cs: 31, queue: 420, hoursAgo: 50, duo: true },
      { champion: "Soraka", win: false, kda: [0, 4, 9], damage: 5_700, cs: 22, queue: 420, hoursAgo: 73 },
    ],
  },
  {
    gameName: "Foxfire",
    icon: 4568,
    level: 287,
    mastery: [
      ["Ahri", 486_000],
      ["Syndra", 214_000],
      ["Lux", 98_000],
    ],
    ranked: [
      { queueType: "RANKED_SOLO_5x5", tier: "PLATINUM", rank: "II", leaguePoints: 47, wins: 64, losses: 51 },
      { queueType: "RANKED_FLEX_SR", tier: "GOLD", rank: "I", leaguePoints: 12, wins: 18, losses: 14 },
    ],
    duo: { name: "Bottle Rocket", champion: "Jinx" },
    games: [
      { champion: "Ahri", win: true, kda: [11, 2, 8], damage: 31_200, cs: 214, queue: 420, hoursAgo: 1, duo: true },
      { champion: "Ahri", win: true, kda: [7, 3, 12], damage: 22_800, cs: 198, queue: 420, hoursAgo: 3, duo: true },
      { champion: "Syndra", win: false, kda: [4, 6, 5], damage: 18_400, cs: 176, queue: 420, hoursAgo: 20 },
      { champion: "Lux", win: true, kda: [6, 4, 24], damage: 26_100, cs: 41, queue: 450, hoursAgo: 26 },
      { champion: "Ahri", win: false, kda: [5, 5, 4], damage: 16_900, cs: 189, queue: 440, hoursAgo: 49, duo: true },
      { champion: "Ahri", win: true, kda: [14, 1, 6], damage: 35_700, cs: 231, queue: 420, hoursAgo: 52 },
      { champion: "Syndra", win: true, kda: [9, 2, 7], damage: 29_400, cs: 205, queue: 420, hoursAgo: 75, duo: true },
      { champion: "Vex", win: false, kda: [2, 7, 6], damage: 12_300, cs: 162, queue: 420, hoursAgo: 98 },
    ],
  },
  {
    gameName: "Beemo Enjoyer",
    icon: 6,
    level: 154,
    mastery: [
      ["Teemo", 731_000],
      ["Malphite", 120_000],
      ["Garen", 64_000],
    ],
    ranked: [{ queueType: "RANKED_SOLO_5x5", tier: "SILVER", rank: "III", leaguePoints: 81, wins: 40, losses: 44 }],
    duo: { name: "Mushroom Mom", champion: "Lulu" },
    games: [
      { champion: "Teemo", win: false, kda: [3, 8, 4], damage: 17_600, cs: 168, queue: 420, hoursAgo: 2 },
      { champion: "Teemo", win: true, kda: [9, 4, 6], damage: 27_300, cs: 201, queue: 420, hoursAgo: 4, duo: true },
      {
        champion: "Malphite",
        win: true,
        kda: [2, 3, 18],
        damage: 14_100,
        cs: 182,
        queue: 420,
        hoursAgo: 27,
        duo: true,
      },
      { champion: "Teemo", win: true, kda: [12, 6, 9], damage: 41_800, cs: 47, queue: 450, hoursAgo: 30 },
      { champion: "Teemo", win: false, kda: [4, 9, 3], damage: 15_200, cs: 155, queue: 420, hoursAgo: 51 },
      { champion: "Garen", win: true, kda: [8, 3, 4], damage: 19_900, cs: 210, queue: 420, hoursAgo: 74, duo: true },
    ],
  },
  {
    gameName: "Hand of Noxus",
    icon: 29,
    level: 412,
    mastery: [
      ["Darius", 1_204_000],
      ["Sett", 233_000],
      ["Garen", 151_000],
    ],
    ranked: [
      { queueType: "RANKED_SOLO_5x5", tier: "DIAMOND", rank: "IV", leaguePoints: 23, wins: 112, losses: 97 },
      { queueType: "RANKED_FLEX_SR", tier: "EMERALD", rank: "II", leaguePoints: 66, wins: 30, losses: 21 },
    ],
    duo: { name: "Hook City", champion: "Thresh" },
    games: [
      { champion: "Darius", win: true, kda: [10, 2, 3], damage: 29_800, cs: 241, queue: 420, hoursAgo: 1 },
      { champion: "Darius", win: true, kda: [6, 4, 8], damage: 24_500, cs: 223, queue: 420, hoursAgo: 2, duo: true },
      { champion: "Sett", win: false, kda: [3, 5, 2], damage: 16_700, cs: 197, queue: 420, hoursAgo: 5 },
      { champion: "Darius", win: true, kda: [13, 3, 5], damage: 34_100, cs: 256, queue: 440, hoursAgo: 23, duo: true },
      { champion: "Garen", win: true, kda: [7, 1, 4], damage: 21_000, cs: 214, queue: 420, hoursAgo: 28 },
      { champion: "Darius", win: false, kda: [4, 7, 3], damage: 15_900, cs: 188, queue: 420, hoursAgo: 47 },
      { champion: "Darius", win: true, kda: [17, 6, 11], damage: 48_200, cs: 52, queue: 450, hoursAgo: 71, duo: true },
    ],
  },
];

/** Allies and opponents. Each game gets new ones (their PUUIDs differ), so only the duo shows under "Played with". */
const ALLIES: [string, Champion][] = [
  ["Rift Herald", "Leona"],
  ["Blue Buff Thief", "Ezreal"],
  ["Baron Pit", "Zed"],
];
const ENEMIES: [string, Champion][] = [
  ["Enemy Laner", "Zed"],
  ["Gank Plank", "Garen"],
  ["Wave Clear", "Ezreal"],
  ["Flash on D", "Thresh"],
  ["Tilted Jungler", "Sett"],
];

const slug = (name: string) => name.toLowerCase().replaceAll(" ", "-");

interface PlayerInGame {
  puuid: string;
  gameName: string;
  teamId: 100 | 200;
  win: boolean;
  champion: Champion;
  kda: [kills: number, deaths: number, assists: number];
  damage: number;
  cs: number;
}

const participant = ({ champion, cs, ...player }: PlayerInGame): Participant => {
  const [championId, kit] = CHAMPIONS[champion];
  const { items, spells, runes } = KITS[kit];
  const minions = Math.round(cs * 0.9);
  return buildParticipant({
    ...player,
    tagLine: DEMO_TAG,
    championId,
    championName: champion,
    cs: [minions, cs - minions],
    gold: 9_000 + cs * 25 + player.kda[0] * 300,
    items,
    spells,
    runes,
  });
};

const toMatch = (player: DemoPlayer, puuid: string, game: Game, index: number, now: number): Match => {
  const { win, queue: queueId, hoursAgo } = game;
  const matchId = `DEMO_${slug(player.gameName)}_${index + 1}`;
  const duo = game.duo
    ? participant({
        puuid: `demo-duo-${slug(player.gameName)}`,
        gameName: player.duo.name,
        teamId: 100,
        win,
        champion: player.duo.champion,
        kda: [5, 4, 11],
        damage: 19_000,
        cs: 40,
      })
    : participant({
        puuid: `demo-solo-${matchId}`,
        gameName: "Solo Queue Ally",
        teamId: 100,
        win,
        champion: "Jinx",
        kda: [6, 5, 7],
        damage: 18_000,
        cs: 190,
      });
  const allies = ALLIES.map(([gameName, champion], i) =>
    participant({
      puuid: `demo-ally-${matchId}-${i}`,
      gameName,
      teamId: 100,
      win,
      champion,
      kda: [4 + i, 5, 8 - i],
      damage: 14_000 + i * 2_500,
      cs: 150 + i * 20,
    }),
  );
  const enemies = ENEMIES.map(([gameName, champion], i) =>
    participant({
      puuid: `demo-enemy-${matchId}-${i}`,
      gameName,
      teamId: 200,
      win: !win,
      champion,
      kda: [5, 6 + (i % 3), 4 + i],
      damage: 15_000 + i * 1_800,
      cs: 140 + i * 15,
    }),
  );
  const participants = [
    participant({ puuid, gameName: player.gameName, teamId: 100, ...game }),
    duo,
    ...allies,
    ...enemies,
  ];
  return {
    metadata: { matchId, participants: participants.map((p) => p.puuid) },
    info: {
      gameMode: queueId === 450 ? "ARAM" : "CLASSIC",
      queueId,
      gameDuration: queueId === 450 ? 1_140 + index * 37 : 1_620 + index * 83,
      gameEndTimestamp: now - hoursAgo * 3_600_000,
      participants,
    },
  };
};

/** The demo players' Riot IDs, for the home page's "Try" chips. Empty unless demo profiles are on. */
export const demoRiotIds = (): RiotId[] =>
  demoEnabled() ? PLAYERS.map(({ gameName }) => ({ gameName, tagLine: DEMO_TAG })) : [];

/**
 * A demo player's profile, shaped like `getProfile`'s, or null when the Riot ID isn't one of them.
 * `skin` names the main's splash skin when it isn't the default.
 */
export function demoProfile(riotId: RiotId, now = Date.now()): ProfileResult | null {
  const player = PLAYERS.find(
    (p) => p.gameName.toLowerCase() === riotId.gameName.toLowerCase() && riotId.tagLine.toUpperCase() === DEMO_TAG,
  );
  if (!player) {
    return null;
  }
  const puuid = `demo-${slug(player.gameName)}`;
  const matches = player.games.map((game, i) => toMatch(player, puuid, game, i, now));
  return {
    profile: {
      account: { puuid, gameName: player.gameName, tagLine: DEMO_TAG },
      summoner: { puuid, profileIconId: player.icon, summonerLevel: player.level },
      mastery: player.mastery.map(([champion, points]) => ({
        championId: CHAMPIONS[champion][0],
        championLevel: Math.max(5, Math.round(points / 40_000)),
        championPoints: points,
      })),
      ranked: player.ranked,
      matches: matches.map((m) => m.metadata.matchId),
    },
    matches,
    missingMatches: 0,
    ...(player.skin === undefined ? {} : { skin: player.skin }),
  };
}

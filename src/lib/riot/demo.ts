import "server-only";
import type { RiotId } from "./riot-id";
import type { LeagueEntry, Match, Participant, SummonerProfile } from "./types";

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

/** A game, newest first: champion, result, K/D/A, damage, CS, queue (420 Solo, 440 Flex, 450 ARAM), hours ago, with the duo. */
type Game = [Champion, boolean, [number, number, number], number, number, 420 | 440 | 450, number, boolean];

interface DemoPlayer {
  gameName: string;
  icon: number;
  level: number;
  /** Top mastery first: the first is the main, whose splash is the backdrop and tints the page. */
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
      ["Xayah", 191_000],
    ],
    skin: 37, // Immortal Journey Soraka
    ranked: [
      { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", rank: "III", leaguePoints: 58, wins: 87, losses: 71 },
      { queueType: "RANKED_FLEX_SR", tier: "PLATINUM", rank: "I", leaguePoints: 34, wins: 22, losses: 16 },
    ],
    duo: { name: "Feathers", champion: "Rakan" },
    games: [
      ["Soraka", true, [2, 3, 19], 9_400, 34, 420, 1, false],
      ["Xayah", true, [11, 4, 9], 27_600, 218, 420, 2, true],
      ["Soraka", true, [1, 2, 24], 8_100, 29, 420, 4, false],
      ["Lulu", false, [0, 5, 11], 6_300, 26, 420, 21, false],
      ["Kaisa", true, [13, 5, 7], 31_900, 236, 440, 25, true],
      ["Soraka", true, [4, 6, 31], 14_200, 38, 450, 28, false],
      ["Lulu", true, [3, 2, 17], 9_800, 31, 420, 50, true],
      ["Soraka", false, [0, 4, 9], 5_700, 22, 420, 73, false],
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
      ["Ahri", true, [11, 2, 8], 31_200, 214, 420, 1, true],
      ["Ahri", true, [7, 3, 12], 22_800, 198, 420, 3, true],
      ["Syndra", false, [4, 6, 5], 18_400, 176, 420, 20, false],
      ["Lux", true, [6, 4, 24], 26_100, 41, 450, 26, false],
      ["Ahri", false, [5, 5, 4], 16_900, 189, 440, 49, true],
      ["Ahri", true, [14, 1, 6], 35_700, 231, 420, 52, false],
      ["Syndra", true, [9, 2, 7], 29_400, 205, 420, 75, true],
      ["Vex", false, [2, 7, 6], 12_300, 162, 420, 98, false],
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
      ["Teemo", false, [3, 8, 4], 17_600, 168, 420, 2, false],
      ["Teemo", true, [9, 4, 6], 27_300, 201, 420, 4, true],
      ["Malphite", true, [2, 3, 18], 14_100, 182, 420, 27, true],
      ["Teemo", true, [12, 6, 9], 41_800, 47, 450, 30, false],
      ["Teemo", false, [4, 9, 3], 15_200, 155, 420, 51, false],
      ["Garen", true, [8, 3, 4], 19_900, 210, 420, 74, true],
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
      ["Darius", true, [10, 2, 3], 29_800, 241, 420, 1, false],
      ["Darius", true, [6, 4, 8], 24_500, 223, 420, 2, true],
      ["Sett", false, [3, 5, 2], 16_700, 197, 420, 5, false],
      ["Darius", true, [13, 3, 5], 34_100, 256, 440, 23, true],
      ["Garen", true, [7, 1, 4], 21_000, 214, 420, 28, false],
      ["Darius", false, [4, 7, 3], 15_900, 188, 420, 47, false],
      ["Darius", true, [17, 6, 11], 48_200, 52, 450, 71, true],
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

const participant = (
  puuid: string,
  gameName: string,
  teamId: number,
  win: boolean,
  champion: Champion,
  [kills, deaths, assists]: [number, number, number],
  damage: number,
  cs: number,
): Participant => {
  const [championId, kit] = CHAMPIONS[champion];
  const { items, spells, runes } = KITS[kit];
  return {
    puuid,
    teamId,
    riotIdGameName: gameName,
    riotIdTagline: DEMO_TAG,
    championId,
    championName: champion,
    champLevel: 18,
    kills,
    deaths,
    assists,
    win,
    item0: items[0],
    item1: items[1],
    item2: items[2],
    item3: items[3],
    item4: items[4],
    item5: items[5],
    item6: items[6],
    summoner1Id: spells[0],
    summoner2Id: spells[1],
    perks: {
      styles: [
        { style: runes[0], selections: [{ perk: runes[1] }] },
        { style: runes[2], selections: [{ perk: runes[3] }] },
      ],
    },
    totalMinionsKilled: Math.round(cs * 0.9),
    neutralMinionsKilled: cs - Math.round(cs * 0.9),
    goldEarned: 9_000 + cs * 25 + kills * 300,
    totalDamageDealtToChampions: damage,
  };
};

const toMatch = (player: DemoPlayer, puuid: string, game: Game, index: number, now: number): Match => {
  const [champion, win, kda, damage, cs, queueId, hoursAgo, withDuo] = game;
  const matchId = `DEMO_${slug(player.gameName)}_${index + 1}`;
  const duo = withDuo
    ? participant(
        `demo-duo-${slug(player.gameName)}`,
        player.duo.name,
        100,
        win,
        player.duo.champion,
        [5, 4, 11],
        19_000,
        40,
      )
    : participant(`demo-solo-${matchId}`, "Solo Queue Ally", 100, win, "Jinx", [6, 5, 7], 18_000, 190);
  const allies = ALLIES.map(([name, champ], i) =>
    participant(
      `demo-ally-${matchId}-${i}`,
      name,
      100,
      win,
      champ,
      [4 + i, 5, 8 - i],
      14_000 + i * 2_500,
      150 + i * 20,
    ),
  );
  const enemies = ENEMIES.map(([name, champ], i) =>
    participant(
      `demo-enemy-${matchId}-${i}`,
      name,
      200,
      !win,
      champ,
      [5, 6 + (i % 3), 4 + i],
      15_000 + i * 1_800,
      140 + i * 15,
    ),
  );
  const participants = [
    participant(puuid, player.gameName, 100, win, champion, kda, damage, cs),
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
export function demoProfile(
  riotId: RiotId,
  now = Date.now(),
): { profile: SummonerProfile; matches: Match[]; missingMatches: number; skin?: number } | null {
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
      // Riot's top-mastery call returns three.
      mastery: player.mastery.slice(0, 3).map(([champion, points]) => ({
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

// A stand-in for Riot's API and Data Dragon's data files, for the end-to-end tests.
// The app reaches it through RIOT_API_ORIGIN and DDRAGON_ORIGIN (see playwright.config.ts).
// Responses are shaped like Riot's, trimmed to the fields the app reads.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import process from "node:process";

const PUUID = "puuid-midnights-ts";
const now = Date.now();

const CHAMPIONS = {
  Ahri: { key: "103", name: "Ahri" },
  Vex: { key: "711", name: "Vex" },
  Morgana: { key: "25", name: "Morgana" },
  Jinx: { key: "222", name: "Jinx" },
  Teemo: { key: "17", name: "Teemo" },
};

const participant = (puuid, gameName, teamId, win, champion, [kills, deaths, assists], damage) => ({
  puuid,
  teamId,
  riotIdGameName: gameName,
  riotIdTagline: "7777",
  championId: Number(CHAMPIONS[champion].key),
  championName: champion,
  champLevel: 18,
  kills,
  deaths,
  assists,
  win,
  item0: 3165,
  item1: 3020,
  item2: 4645,
  item3: 3089,
  item4: 3135,
  item5: 0,
  item6: 3340,
  summoner1Id: 4,
  summoner2Id: 14,
  perks: {
    styles: [
      { style: 8100, selections: [{ perk: 8112 }] },
      { style: 8200, selections: [{ perk: 8226 }] },
    ],
  },
  totalMinionsKilled: 200,
  neutralMinionsKilled: 12,
  goldEarned: 14820,
  totalDamageDealtToChampions: damage,
});

// The searched player's games, newest first: [champion, won, K/D/A, damage, queue, minutes ago, with Duo].
const GAMES = [
  ["Ahri", true, [12, 3, 9], 28_400, 420, 30, true],
  ["Vex", false, [9, 3, 7], 24_100, 420, 300, true],
  ["Ahri", true, [8, 2, 10], 14_000, 440, 1500, true],
  ["Morgana", true, [1, 2, 21], 9_800, 450, 2900, false],
  ["Ahri", false, [3, 7, 5], 8_200, 420, 4400, false],
];

const match = (id) => {
  const [champion, win, kda, damage, queueId, minutesAgo, duo] = GAMES[Number(id.slice(4)) - 1];
  return {
    metadata: { matchId: id, participants: [PUUID, "puuid-duo", "puuid-other", "puuid-other-2"] },
    info: {
      gameMode: queueId === 450 ? "ARAM" : "CLASSIC",
      queueId,
      gameDuration: 1864,
      gameEndTimestamp: now - minutesAgo * 60_000,
      participants: [
        participant(PUUID, "Midnights TS", 100, win, champion, kda, damage),
        participant(
          duo ? "puuid-duo" : `puuid-solo-${id}`,
          duo ? "Duo" : "Stranger",
          100,
          win,
          "Jinx",
          [10, 4, 8],
          21_000,
        ),
        participant(`puuid-fill-${id}`, "Fill", 100, win, "Teemo", [6, 4, 6], 15_000),
        participant("puuid-other", "Other", 200, !win, "Teemo", [7, 9, 3], 15_000),
        participant("puuid-other-2", "Other Two", 200, !win, "Jinx", [4, 8, 6], 12_000),
      ],
    },
  };
};

const routes = [
  [/^\/api\/versions\.json$/, () => ["16.23.1"]],
  [
    /^\/cdn\/[^/]+\/data\/en_US\/champion\.json$/,
    () => ({ data: Object.fromEntries(Object.entries(CHAMPIONS).map(([id, c]) => [id, { id, ...c }])) }),
  ],
  [
    /^\/americas\/riot\/account\/v1\/accounts\/by-riot-id\/([^/]+)\/([^/]+)$/,
    ([, name, tag]) =>
      decodeURIComponent(name) === "Midnights TS" && tag === "7777"
        ? { puuid: PUUID, gameName: "Midnights TS", tagLine: "7777" }
        : null,
  ],
  [
    /^\/na1\/lol\/summoner\/v4\/summoners\/by-puuid\//,
    () => ({ puuid: PUUID, profileIconId: 4568, summonerLevel: 412 }),
  ],
  [/^\/na1\/lol\/champion-mastery\/v4\//, () => [{ championId: 103, championLevel: 7, championPoints: 412000 }]],
  [
    /^\/na1\/lol\/league\/v4\/entries\/by-puuid\//,
    () => [
      { queueType: "RANKED_FLEX_SR", tier: "GOLD", rank: "I", leaguePoints: 64, wins: 12, losses: 9 },
      { queueType: "RANKED_SOLO_5x5", tier: "PLATINUM", rank: "II", leaguePoints: 21, wins: 58, losses: 47 },
    ],
  ],
  [/^\/americas\/lol\/match\/v5\/matches\/by-puuid\/[^/]+\/ids$/, () => GAMES.map((_, n) => `NA1_${n + 1}`)],
  [/^\/americas\/lol\/match\/v5\/matches\/(NA1_\d)$/, ([, id]) => match(id)],
];

// Splash art, which the server reads to tint the page and the match cards: Data Dragon's own _0
// splashes, the art the page shows behind each tint. Any other champion's is missing.
const SPLASHES = Object.fromEntries(
  ["Ahri", "Vex", "Morgana"].map((c) => [
    `/cdn/img/champion/splash/${c}_0.jpg`,
    readFileSync(new URL(`fixtures/${c.toLowerCase()}-splash.jpg`, import.meta.url)),
  ]),
);

// Two more players for the states: "Busy#7777", whose lookup fails as if Riot were down, and
// "Slow…#7777" (any name starting with Slow), who is Midnights TS answered four seconds late (the
// loading screen). Lookups are cached, so each test asks for a new name.
const ACCOUNT_LOOKUP = "/americas/riot/account/v1/accounts/by-riot-id/";

const server = createServer(async (req, res) => {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  if (path === `${ACCOUNT_LOOKUP}Busy/7777`) {
    res.writeHead(503, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: { status_code: 503, message: "Service unavailable" } }));
    return;
  }
  const slow = new RegExp(`^${ACCOUNT_LOOKUP}(Slow[^/]*)/7777$`).exec(path);
  if (slow) {
    await new Promise((resolve) => setTimeout(resolve, 4000));
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ puuid: PUUID, gameName: decodeURIComponent(slow[1]), tagLine: "7777" }));
    return;
  }
  if (path.startsWith("/cdn/img/champion/splash/")) {
    const splash = SPLASHES[path];
    res.writeHead(splash ? 200 : 404, { "Content-Type": splash ? "image/jpeg" : "text/plain" });
    res.end(splash ?? "Not found");
    return;
  }
  for (const [pattern, handler] of routes) {
    const m = pattern.exec(path);
    if (m) {
      let body;
      try {
        body = handler(m);
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ status: { status_code: 400, message: `Bad request for ${path}` } }));
        return;
      }
      res.writeHead(body === null ? 404 : 200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body ?? { status: { status_code: 404, message: "Data not found" } }));
      return;
    }
  }
  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ status: { status_code: 404, message: `No mock for ${path}` } }));
});

const port = Number(process.env.MOCK_PORT ?? 4010);
server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`mock Riot API on http://127.0.0.1:${port}\n`);
});

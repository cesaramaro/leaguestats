import { describe, expect, it } from "vitest";
import { match, participant } from "@/test/fixtures";
import { summarizeMatch } from "./match-summary";

describe("summarizeMatch", () => {
  it("keeps the searched player's stats, the game's queue, length and end, and the teammates", () => {
    expect(summarizeMatch(match(), "puuid-ahri")).toEqual({
      id: "NA1_5123",
      gameMode: "CLASSIC",
      queueId: 420,
      duration: 1864,
      endedAt: Date.UTC(2026, 10, 30, 10, 0, 0),
      remake: false,
      verdict: "nerf",
      player: {
        championId: 103,
        championKey: "Ahri",
        championName: "Ahri",
        champLevel: 18,
        kills: 12,
        deaths: 3,
        assists: 9,
        win: true,
        items: [3165, 3020, 4645, 3089, 3135, 0, 3340],
        spells: [4, 14],
        cs: 212,
        gold: 14820,
        damage: 28_400,
        kp: 95,
      },
      allies: [{ puuid: "puuid-mate", gameName: "Duo", tagLine: "NA1" }],
    });
  });

  it("names the champion from Data Dragon, by ID, over Riot's championName", () => {
    const m = match({ participants: [participant({ championId: 62, championName: "MonkeyKing" })] });
    const champions = new Map([[62, { key: "MonkeyKing", name: "Wukong" }]]);
    expect(summarizeMatch(m, "puuid-ahri", champions).player).toMatchObject({
      championKey: "MonkeyKing",
      championName: "Wukong",
    });
    expect(summarizeMatch(m, "puuid-ahri").player?.championName).toBe("MonkeyKing");
  });

  it("picks the searched player, not the first participant", () => {
    expect(summarizeMatch(match(), "puuid-other").player?.win).toBe(false);
  });

  it("has no player, verdict or teammates when they aren't in the match", () => {
    const summary = summarizeMatch(match(), "nobody");
    expect(summary).toMatchObject({ id: "NA1_5123", player: null, verdict: null, allies: [] });
  });

  it("stamps a loss where the player was in their team's top two 'buff me.', and an ordinary game nothing", () => {
    const lost = match({
      participants: [
        participant({ win: false }),
        participant({ puuid: "b", win: false, totalDamageDealtToChampions: 40_000, kills: 20 }),
        participant({ puuid: "c", win: false, totalDamageDealtToChampions: 1000, kills: 0 }),
      ],
    });
    expect(summarizeMatch(lost, "puuid-ahri").verdict).toBe("buff");
    expect(summarizeMatch(lost, "c").verdict).toBeNull();
    const carried = match({
      participants: [participant(), participant({ puuid: "b", totalDamageDealtToChampions: 40_000 })],
    });
    expect(summarizeMatch(carried, "puuid-ahri").verdict).toBeNull(); // a win, but not the top damage
  });

  it("reads Arena's duo as the team, not the whole side", () => {
    const arena = match({
      queueId: 1700,
      gameMode: "CHERRY",
      participants: [
        participant({ playerSubteamId: 3 }),
        participant({ puuid: "partner", riotIdGameName: "Partner", playerSubteamId: 3, kills: 4 }),
        participant({ puuid: "stranger", riotIdGameName: "Stranger", playerSubteamId: 5, kills: 30 }),
      ],
    });
    const summary = summarizeMatch(arena, "puuid-ahri");
    expect(summary.allies.map((a) => a.gameName)).toEqual(["Partner"]);
    expect(summary.player?.kp).toBe(100);
  });

  it("calls a game someone never joined a remake, with no verdict", () => {
    const m = match({ participants: [participant({ gameEndedInEarlySurrender: true })] });
    expect(summarizeMatch(m, "puuid-ahri")).toMatchObject({ remake: true, verdict: null });
  });

  it("has no kill participation when the team got no kills", () => {
    const m = match({ participants: [participant({ kills: 0, assists: 0 })] });
    expect(summarizeMatch(m, "puuid-ahri").player?.kp).toBeNull();
  });

  it("drops the rest of the match: other players' stats and the opposing team", () => {
    const json = JSON.stringify(summarizeMatch(match(), "puuid-ahri"));
    expect(json).not.toContain("Other");
    expect(json).not.toContain("perks");
    expect(json).not.toContain("Jinx");
  });
});

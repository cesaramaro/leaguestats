import { describe, expect, it } from "vitest";
import { match, participant } from "@/test/fixtures";
import { summarizeMatch } from "./match-summary";

describe("summarizeMatch", () => {
  it("keeps the searched player's stats and the game's mode, length and end", () => {
    expect(summarizeMatch(match(), "puuid-ahri")).toEqual({
      id: "NA1_5123",
      gameMode: "CLASSIC",
      duration: 1864,
      endedAt: Date.UTC(2026, 10, 30, 10, 0, 0),
      player: {
        championId: 103,
        championKey: "Ahri",
        champLevel: 18,
        kills: 12,
        deaths: 3,
        assists: 9,
        win: true,
        items: [3165, 3020, 4645, 3089, 3135, 0],
        spells: [4, 14],
        runeStyles: [8100, 8200],
        cs: 212,
        gold: 14820,
        damage: 186_400,
      },
    });
  });

  it("prefers Data Dragon's key for the champion ID over Riot's championName", () => {
    const m = match({ participants: [participant({ championId: 9, championName: "FiddleSticks" })] });
    expect(summarizeMatch(m, "puuid-ahri", new Map([[9, "Fiddlesticks"]])).player?.championKey).toBe("Fiddlesticks");
    expect(summarizeMatch(m, "puuid-ahri").player?.championKey).toBe("FiddleSticks");
  });

  it("picks the searched player, not the first participant", () => {
    expect(summarizeMatch(match(), "puuid-other").player?.win).toBe(false);
  });

  it("has no player when they aren't in the match", () => {
    const summary = summarizeMatch(match(), "nobody");
    expect(summary.player).toBeNull();
    expect(summary.id).toBe("NA1_5123");
  });

  it("uses 0 for missing rune trees", () => {
    const m = match({ participants: [participant({ perks: { styles: [] } })] });
    expect(summarizeMatch(m, "puuid-ahri").player?.runeStyles).toEqual([0, 0]);
  });

  it("drops everything else in the match", () => {
    const summary = summarizeMatch(match(), "puuid-ahri");
    const json = JSON.stringify(summary);
    expect(json).not.toContain("puuid");
    expect(json).not.toContain("Other");
    expect(json).not.toContain("perks");
  });
});

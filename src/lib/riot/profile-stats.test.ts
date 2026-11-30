import { describe, expect, it } from "vitest";
import { matchSummary, participant } from "@/test/fixtures";
import {
  championStats,
  emblemFor,
  flexQueue,
  nextDivision,
  queueName,
  rankName,
  recentAverages,
  resultOf,
  soloQueue,
  teammates,
} from "./profile-stats";

const entry = (queueType: string, tier = "PLATINUM", rank = "II") => ({
  queueType,
  tier,
  rank,
  leaguePoints: 21,
  wins: 1,
  losses: 1,
});

describe("ranks", () => {
  it("finds Solo/Duo and Flex by queue type, not by position", () => {
    const ranked = [entry("RANKED_FLEX_SR", "GOLD"), entry("RANKED_SOLO_5x5", "EMERALD")];
    expect(soloQueue(ranked)?.tier).toBe("EMERALD");
    expect(flexQueue(ranked)?.tier).toBe("GOLD");
    expect(soloQueue([])).toBeUndefined();
  });

  it("names ranks the way players say them, without divisions from Master up", () => {
    expect(rankName({ tier: "PLATINUM", rank: "II" })).toBe("Platinum II");
    expect(rankName({ tier: "GRANDMASTER", rank: "I" })).toBe("Grandmaster");
  });

  it("knows the division 100 LP away, and that there's none from Diamond I up", () => {
    expect(nextDivision({ tier: "PLATINUM", rank: "II" })).toBe("Platinum I");
    expect(nextDivision({ tier: "PLATINUM", rank: "I" })).toBe("Emerald IV");
    expect(nextDivision({ tier: "DIAMOND", rank: "I" })).toBeNull();
    expect(nextDivision({ tier: "MASTER", rank: "I" })).toBeNull();
  });

  it("has an emblem for every tier, Emerald included, and one for unranked", () => {
    expect(emblemFor("EMERALD")).toBe("/images/rank/emerald.png");
    expect(emblemFor(undefined)).toBe("/images/rank/unranked.png");
  });
});

describe("games", () => {
  const win = matchSummary();
  const loss = matchSummary({ queueId: 450, gameMode: "ARAM", participants: [participant({ win: false })] }, "B");
  const remake = matchSummary({ participants: [participant({ gameEndedInEarlySurrender: true })] }, "C");

  it("names queues as players do, falling back to the game mode", () => {
    expect(queueName(win)).toBe("Ranked Solo");
    expect(queueName({ queueId: 9999, gameMode: "CHERRY" })).toBe("Arena");
    expect(queueName({ queueId: 9999, gameMode: "TUTORIAL" })).toBe("Custom");
  });

  it("reads each result, remakes apart", () => {
    expect([win, loss, remake].map(resultOf)).toEqual(["W", "L", "R"]);
  });

  it("averages KDA, CS per minute and kill participation over the games that count", () => {
    expect(recentAverages([win, loss, remake])).toEqual({ games: 2, kda: "7.0", csPerMinute: "6.8", kp: 98 });
    expect(recentAverages([remake])).toBeNull();
    const deathless = matchSummary({ participants: [participant({ deaths: 0 })] }, "F");
    expect(recentAverages([deathless])?.kda).toBe("Perfect");
    expect(championStats([deathless])[0]?.kda).toBe(Infinity);
  });

  it("groups games by champion, most played first", () => {
    const jinx = matchSummary({ participants: [participant({ championId: 222, championName: "Jinx" })] }, "D");
    expect(championStats([jinx, win, loss])).toEqual([
      { championId: 103, key: "Ahri", name: "Ahri", wins: 1, losses: 1, kda: 7 },
      { championId: 222, key: "Jinx", name: "Jinx", wins: 1, losses: 0, kda: 7 },
    ]);
  });

  it("lists teammates from two or more games together", () => {
    expect(teammates([win, matchSummary({}, "E")])).toEqual([
      { puuid: "puuid-mate", gameName: "Duo", tagLine: "NA1", wins: 2, losses: 0 },
    ]);
    expect(teammates([win])).toEqual([]);
  });
});

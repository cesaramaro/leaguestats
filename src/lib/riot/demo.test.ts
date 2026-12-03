import { afterEach, describe, expect, it, vi } from "vitest";
import { demoProfile, demoRiotIds } from "./demo";
import { summarizeMatch } from "./match-summary";

describe("demo profiles", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("offers the demo players only with DEMO_PROFILES=1", () => {
    expect(demoRiotIds()).toEqual([]);
    vi.stubEnv("DEMO_PROFILES", "1");
    expect(demoRiotIds().map((id) => `${id.gameName}#${id.tagLine}`)).toEqual([
      "Midnights TS#DEMO",
      "Foxfire#DEMO",
      "Beemo Enjoyer#DEMO",
      "Hand of Noxus#DEMO",
    ]);
  });

  it("answers a demo player's Riot ID, whatever its case, and nothing else", () => {
    expect(demoProfile({ gameName: "foxfire", tagLine: "demo" })?.profile.account.gameName).toBe("Foxfire");
    expect(demoProfile({ gameName: "Foxfire", tagLine: "NA1" })).toBeNull();
    expect(demoProfile({ gameName: "Faker", tagLine: "DEMO" })).toBeNull();
  });

  it("builds a whole profile: the main first, solo queue first, and every game loaded", () => {
    const now = Date.UTC(2026, 0, 1);
    const demo = demoProfile({ gameName: "Hand of Noxus", tagLine: "DEMO" }, now);
    expect(demo?.profile.mastery?.[0]?.championId).toBe(122); // Darius
    expect(demo?.profile.ranked?.[0]?.queueType).toBe("RANKED_SOLO_5x5");
    expect(demo?.missingMatches).toBe(0);
    expect(demo?.profile.matches).toEqual(demo?.matches.map((m) => m.metadata.matchId));
    const first = demo?.matches[0];
    expect(first?.info.participants).toHaveLength(10);
    expect(first?.info.gameEndTimestamp).toBe(now - 3_600_000);
  });

  it("names the main's splash skin when it isn't the default, and only then", () => {
    const midnights = demoProfile({ gameName: "Midnights TS", tagLine: "DEMO" });
    expect(midnights?.profile.mastery?.map((m) => m.championId)).toEqual([16, 117, 145]); // Soraka, Lulu, Kai'Sa
    expect(midnights?.skin).toBe(37); // Immortal Journey
    expect(demoProfile({ gameName: "Foxfire", tagLine: "DEMO" })).not.toHaveProperty("skin");
  });

  it("makes games the match cards can read, with the duo among the allies", () => {
    const demo = demoProfile({ gameName: "Beemo Enjoyer", tagLine: "DEMO" });
    const cards = (demo?.matches ?? []).map((m) => summarizeMatch(m, demo?.profile.account.puuid ?? ""));
    expect(cards.every((c) => c.player !== null && c.allies.length === 4)).toBe(true);
    expect(cards.filter((c) => c.allies.some((a) => a.gameName === "Mushroom Mom"))).toHaveLength(3);
    // Only the duo plays more than one game with them.
    const puuids = cards.flatMap((c) => c.allies.map((a) => a.puuid));
    const repeated = new Set(puuids.filter((p, i) => puuids.indexOf(p) !== i));
    expect([...repeated]).toEqual(["demo-duo-beemo-enjoyer"]);
  });
});

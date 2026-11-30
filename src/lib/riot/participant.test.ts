import { describe, expect, it } from "vitest";
import { match, participant } from "@/test/fixtures";
import { findParticipant } from "./participant";

describe("findParticipant", () => {
  it("finds by PUUID first", () => {
    expect(findParticipant(match(), "nobody", "puuid-other")?.riotIdGameName).toBe("Other");
  });

  it("falls back to the Riot ID game name or the old summoner name", () => {
    expect(findParticipant(match(), "Midnights TS")?.puuid).toBe("puuid-ahri");
    const legacy = match({ participants: [participant({ riotIdGameName: undefined })] });
    expect(findParticipant(legacy, "Midnights TS")?.puuid).toBe("puuid-ahri");
  });

  it("returns undefined when the player isn't in the match", () => {
    expect(findParticipant(match(), "nobody")).toBeUndefined();
  });
});

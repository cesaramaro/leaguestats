import { describe, expect, it } from "vitest";
import { match } from "@/test/fixtures";
import { findParticipant } from "./participant";

describe("findParticipant", () => {
  it("finds the player by PUUID", () => {
    expect(findParticipant(match(), "puuid-other")?.riotIdGameName).toBe("Other");
  });

  it("returns undefined when the player isn't in the match", () => {
    expect(findParticipant(match(), "nobody")).toBeUndefined();
  });
});

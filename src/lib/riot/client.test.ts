import { beforeEach, describe, expect, it, vi } from "vitest";
import { match, profile } from "@/test/fixtures";
import { getProfile } from "./client";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const urlOf = (input: RequestInfo | URL | undefined): string =>
  input === undefined ? "" : typeof input === "string" ? input : input instanceof URL ? input.href : input.url;

describe("getProfile", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("RIOT_API_KEY", "test-key");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  it("loads the summoner, mastery, rank, match IDs and each match", async () => {
    const p = profile();
    fetchMock.mockImplementation((input) => {
      const url = urlOf(input);
      if (url.includes("/summoners/by-name/")) {
        return Promise.resolve(json(p.summoner));
      }
      if (url.includes("/champion-masteries/")) {
        return Promise.resolve(json(p.mastery));
      }
      if (url.includes("/league/v4/entries/")) {
        return Promise.resolve(json(p.ranked));
      }
      if (url.includes("/ids?")) {
        return Promise.resolve(json(["NA1_5123"]));
      }
      if (url.includes("/match/v5/matches/NA1_5123")) {
        return Promise.resolve(json(match()));
      }
      return Promise.resolve(json({}, 500));
    });

    const result = await getProfile("na", "Midnights TS");

    expect(result?.profile.summoner.name).toBe("Midnights TS");
    expect(result?.matches).toHaveLength(1);
    const [firstUrl, init] = fetchMock.mock.calls[0] ?? [];
    expect(urlOf(firstUrl)).toBe("https://na1.api.riotgames.com/lol/summoner/v4/summoners/by-name/Midnights%20TS");
    expect(init?.headers).toEqual({ "X-Riot-Token": "test-key" });
    expect(
      fetchMock.mock.calls.some(([url]) => urlOf(url).startsWith("https://americas.api.riotgames.com/lol/match/v5/")),
    ).toBe(true);
  });

  it("returns null when the player doesn't exist", async () => {
    fetchMock.mockResolvedValue(json({ status: { status_code: 404 } }, 404));
    await expect(getProfile("euw", "nobody")).resolves.toBeNull();
    expect(urlOf(fetchMock.mock.calls[0]?.[0])).toContain("https://euw1.api.riotgames.com/");
  });

  it("passes other Riot errors on", async () => {
    fetchMock.mockResolvedValue(json({}, 503));
    await expect(getProfile("na", "Midnights TS")).rejects.toThrow("Riot API 503");
  });

  it("refuses to run without a key", async () => {
    vi.stubEnv("RIOT_API_KEY", "");
    await expect(getProfile("na", "Midnights TS")).rejects.toThrow("RIOT_API_KEY is not set");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

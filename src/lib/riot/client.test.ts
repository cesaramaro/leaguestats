import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { match, profile } from "@/test/fixtures";
import { getProfile } from "./client";

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });
const urlOf = (input: RequestInfo | URL | undefined): string =>
  input === undefined ? "" : typeof input === "string" ? input : input instanceof URL ? input.href : input.url;

const ID = { gameName: "Midnights TS", tagLine: "7777" };
const FLEX = { queueType: "RANKED_FLEX_SR", tier: "GOLD", rank: "I", leaguePoints: 62, wins: 12, losses: 9 };

/** Answers like Riot for one player; `override` can replace any route's answer. */
function riot(override: (url: string) => Response | undefined = () => undefined) {
  const p = profile();
  return (input: RequestInfo | URL) => {
    const url = urlOf(input);
    const custom = override(url);
    if (custom) {
      return Promise.resolve(custom);
    }
    if (url.includes("/accounts/by-riot-id/")) {
      return Promise.resolve(json(p.account));
    }
    if (url.includes("/summoners/by-puuid/")) {
      return Promise.resolve(json(p.summoner));
    }
    if (url.includes("/champion-masteries/by-puuid/")) {
      return Promise.resolve(json(p.mastery));
    }
    if (url.includes("/entries/by-puuid/")) {
      return Promise.resolve(json([FLEX, ...(p.ranked ?? [])]));
    }
    if (url.includes("/ids?")) {
      return Promise.resolve(json(["NA1_1", "NA1_2", "NA1_3", "NA1_4", "NA1_5"]));
    }
    const id = /matches\/(NA1_\d)$/.exec(url)?.[1];
    if (id) {
      return Promise.resolve(json(match({}, id)));
    }
    return Promise.resolve(json({}, 500));
  };
}

describe("getProfile", () => {
  const fetchMock = vi.fn<typeof fetch>();
  const urls = () => fetchMock.mock.calls.map(([u]) => urlOf(u));

  beforeEach(() => {
    vi.stubEnv("RIOT_API_KEY", "test-key");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("answers the demo players without calling Riot when DEMO_PROFILES=1, and only then", async () => {
    fetchMock.mockImplementation(riot((url) => (url.includes("/accounts/by-riot-id/") ? json({}, 404) : undefined)));
    expect(await getProfile("na", { gameName: "Foxfire", tagLine: "DEMO" })).toBeNull();
    expect(fetchMock).toHaveBeenCalled();

    fetchMock.mockClear();
    vi.stubEnv("DEMO_PROFILES", "1");
    const demo = await getProfile("na", { gameName: "Foxfire", tagLine: "DEMO" });
    expect(demo?.profile.account.gameName).toBe("Foxfire");
    expect(fetchMock).not.toHaveBeenCalled();
    vi.stubEnv("DEMO_PROFILES", "");
  });

  it("looks the account up by Riot ID, then everything else by PUUID", async () => {
    fetchMock.mockImplementation(riot());

    const result = await getProfile("na", ID);

    expect(urls()[0]).toBe(
      "https://americas.api.riotgames.com/riot/account/v1/accounts/by-riot-id/Midnights%20TS/7777",
    );
    expect(urls()).toContain("https://na1.api.riotgames.com/lol/summoner/v4/summoners/by-puuid/puuid-ahri");
    expect(urls()).toContain("https://na1.api.riotgames.com/lol/league/v4/entries/by-puuid/puuid-ahri");
    expect(urls()).toContain("https://americas.api.riotgames.com/lol/match/v5/matches/NA1_5");
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toEqual({ "X-Riot-Token": "test-key" });
    expect(urls().every((u) => !u.includes("api_key"))).toBe(true);
    expect(result?.matches.map((m) => m.metadata.matchId)).toEqual(["NA1_1", "NA1_2", "NA1_3", "NA1_4", "NA1_5"]);
    expect(result?.profile.ranked?.[0]?.queueType).toBe("RANKED_SOLO_5x5");
  });

  it("uses the SEA cluster for OCE matches and Americas for its account", async () => {
    fetchMock.mockImplementation(riot());
    await getProfile("oce", ID);
    expect(urls()[0]).toContain("https://americas.api.riotgames.com/riot/account/");
    expect(urls().some((u) => u.startsWith("https://sea.api.riotgames.com/lol/match/v5/"))).toBe(true);
  });

  it("keeps the rank list as it is when there's no solo queue entry", async () => {
    fetchMock.mockImplementation(riot((u) => (u.includes("/entries/") ? json([FLEX]) : undefined)));
    const result = await getProfile("na", ID);
    expect(result?.profile.ranked).toEqual([FLEX]);
  });

  it("returns null for an unknown Riot ID", async () => {
    fetchMock.mockImplementation(riot((u) => (u.includes("/accounts/") ? json({}, 404) : undefined)));
    await expect(getProfile("euw", ID)).resolves.toBeNull();
    expect(urls()[0]).toContain("https://europe.api.riotgames.com/");
  });

  it("returns null when the account has never played on this server", async () => {
    fetchMock.mockImplementation(riot((u) => (u.includes("/summoners/") ? json({}, 404) : undefined)));
    await expect(getProfile("kr", ID)).resolves.toBeNull();
  });

  it("retries once after Retry-After when rate limited", async () => {
    vi.useFakeTimers();
    let limited = true;
    fetchMock.mockImplementation(
      riot((u) => {
        if (u.includes("/accounts/") && limited) {
          limited = false;
          return json({}, 429, { "Retry-After": "2" });
        }
        return undefined;
      }),
    );
    const pending = getProfile("na", ID);
    await vi.advanceTimersByTimeAsync(2000);
    await expect(pending).resolves.not.toBeNull();
  });

  it("gives up straight away when the wait would be too long", async () => {
    fetchMock.mockImplementation(
      riot((u) => (u.includes("/accounts/") ? json({}, 429, { "Retry-After": "60" }) : undefined)),
    );
    await expect(getProfile("na", ID)).rejects.toThrow("Riot API 429");
  });

  it("waits one second when Retry-After isn't a number of seconds", async () => {
    vi.useFakeTimers();
    let limited = true;
    fetchMock.mockImplementation(
      riot((u) => {
        if (u.includes("/accounts/") && limited) {
          limited = false;
          return json({}, 429, { "Retry-After": "Wed, 21 Oct 2026 07:28:00 GMT" });
        }
        return undefined;
      }),
    );
    const pending = getProfile("na", ID);
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pending).resolves.not.toBeNull();
  });

  it("leaves out a match that fails to load instead of failing the profile", async () => {
    fetchMock.mockImplementation(riot((u) => (u.endsWith("/matches/NA1_3") ? json({}, 500) : undefined)));
    const data = await getProfile("na", ID);
    expect(data?.matches.map((m) => m.metadata.matchId)).toEqual(["NA1_1", "NA1_2", "NA1_4", "NA1_5"]);
    expect(data?.missingMatches).toBe(1);
  });

  it("keeps the profile when ranks, mastery or the game list fail, and says which", async () => {
    fetchMock.mockImplementation(
      riot((u) =>
        u.includes("/entries/") || u.includes("/champion-masteries/") || u.includes("/ids?")
          ? json({}, 503)
          : undefined,
      ),
    );
    const data = await getProfile("na", ID);
    expect(data?.profile).toMatchObject({ ranked: null, mastery: null, matches: [] });
    expect(data?.matches).toEqual([]);
    expect(data?.missingMatches).toBe(10);
  });

  it("passes other Riot errors on", async () => {
    fetchMock.mockImplementation(riot((u) => (u.includes("/accounts/") ? json({}, 503) : undefined)));
    await expect(getProfile("na", ID)).rejects.toThrow("Riot API 503");
    fetchMock.mockImplementation(riot((u) => (u.includes("/summoners/") ? json({}, 500) : undefined)));
    await expect(getProfile("na", ID)).rejects.toThrow("Riot API 500");
  });

  it("refuses to run without a key", async () => {
    vi.stubEnv("RIOT_API_KEY", "");
    await expect(getProfile("na", ID)).rejects.toThrow("RIOT_API_KEY is not set");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

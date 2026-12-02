import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SearchState } from "./search";
import { searchSummoner } from "./search-action";

const redirect = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ redirect }));

const INITIAL: SearchState = { summoner: "", region: "na" };

const form = (fields: Record<string, string | Blob>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    data.append(name, value);
  }
  return data;
};

describe("searchSummoner", () => {
  beforeEach(() => {
    redirect.mockReset();
  });

  it("goes to /region/Name-TAG, encoded", async () => {
    await searchSummoner(INITIAL, form({ summoner: "Midnights TS#7777", region: "euw" }));
    expect(redirect).toHaveBeenCalledWith("/euw/Midnights%20TS-7777");
  });

  it("adds the region's default tag when none is typed", async () => {
    await searchSummoner(INITIAL, form({ summoner: "  Faker ", region: "kr" }));
    expect(redirect).toHaveBeenCalledWith("/kr/Faker-KR1");
  });

  it("encodes characters that would leave the profile path", async () => {
    await searchSummoner(INITIAL, form({ summoner: "../../evil?x=1#/a", region: "na" }));
    expect(redirect).toHaveBeenCalledWith("/na/..%2F..%2Fevil%3Fx%3D1-%2Fa");
  });

  it.each([
    ["a name that is only spaces", { summoner: "   ", region: "na" }, { summoner: "   ", region: "na" }],
    ["a missing tag after #", { summoner: "Faker#", region: "kr" }, { summoner: "Faker#", region: "kr" }],
    ["a file instead of text", { summoner: new Blob(["Faker"]), region: "kr" }, { summoner: "", region: "kr" }],
  ])("keeps the input and asks for a Riot ID for %s", async (_, fields, kept) => {
    const state = await searchSummoner(INITIAL, form(fields));
    expect(redirect).not.toHaveBeenCalled();
    expect(state).toEqual({ ...kept, attempt: 1, error: "Enter a Riot ID, like Name#NA1." });
  });

  it.each([
    ["an unknown region", { summoner: "Faker#KR1", region: "xx" }],
    ["an inherited property as a region", { summoner: "Faker#KR1", region: "toString" }],
    ["a missing region", { summoner: "Faker#KR1" }],
  ])("asks for a region for %s", async (_, fields) => {
    const state = await searchSummoner(INITIAL, form(fields));
    expect(redirect).not.toHaveBeenCalled();
    expect(state).toEqual({ summoner: "Faker#KR1", region: "na", attempt: 1, error: "Pick a region from the list." });
  });

  it("counts the searches that came back", async () => {
    const first = await searchSummoner(INITIAL, form({ summoner: "Faker#", region: "kr" }));
    const second = await searchSummoner(first, form({ summoner: "Faker#", region: "kr" }));
    expect(second.attempt).toBe(2);
  });
});

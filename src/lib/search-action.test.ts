import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchSummoner } from "./search-action";

const redirect = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ redirect }));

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
    await searchSummoner(form({ summoner: "Midnights TS#7777", region: "euw" }));
    expect(redirect).toHaveBeenCalledWith("/euw/Midnights%20TS-7777");
  });

  it("adds the region's default tag when none is typed", async () => {
    await searchSummoner(form({ summoner: "  Faker ", region: "kr" }));
    expect(redirect).toHaveBeenCalledWith("/kr/Faker-KR1");
  });

  it("encodes characters that would leave the profile path", async () => {
    await searchSummoner(form({ summoner: "../../evil?x=1#/a", region: "na" }));
    expect(redirect).toHaveBeenCalledWith("/na/..%2F..%2Fevil%3Fx%3D1-%2Fa");
  });

  it.each([
    ["a name that is only spaces", { summoner: "   ", region: "na" }],
    ["a missing tag after #", { summoner: "Faker#", region: "kr" }],
    ["an unknown region", { summoner: "Faker#KR1", region: "xx" }],
    ["an inherited property as a region", { summoner: "Faker#KR1", region: "toString" }],
    ["a missing field", { summoner: "Faker#KR1" }],
    ["a file instead of text", { summoner: new Blob(["Faker"]), region: "kr" }],
  ])("does nothing for %s", async (_, fields) => {
    await searchSummoner(form(fields));
    expect(redirect).not.toHaveBeenCalled();
  });
});

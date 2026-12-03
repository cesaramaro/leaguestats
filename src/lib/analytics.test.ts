import { describe, expect, it } from "vitest";
import { redactEvent, redactUrl } from "./analytics";

describe("redactUrl", () => {
  it("reports a profile as the route pattern", () => {
    expect(redactUrl("https://nerfthis.gg/na/Midnights%20TS-7777")).toBe("https://nerfthis.gg/[region]/[summoner]");
  });

  it("drops the query string and hash of a profile", () => {
    expect(redactUrl("https://nerfthis.gg/euw/Faker-KR1?ref=Faker#games")).toBe(
      "https://nerfthis.gg/[region]/[summoner]",
    );
  });

  it("reports other paths as a 404, since they can still name a player", () => {
    for (const path of [
      "/xx/Midnights%20TS-7777",
      "/na/Midnights%20TS-7777/extra",
      "/Midnights%20TS-7777",
      "/about/x",
    ]) {
      expect(redactUrl(`https://nerfthis.gg${path}?q=1`)).toBe("https://nerfthis.gg/[not-found]");
    }
  });

  it("leaves home and about alone", () => {
    for (const url of ["https://nerfthis.gg/", "https://nerfthis.gg/about", "https://nerfthis.gg/about?x=1"]) {
      expect(redactUrl(url)).toBe(url);
    }
  });

  it("gives up on a URL it can't parse", () => {
    expect(redactUrl("/na/Midnights%20TS-7777")).toBeNull();
  });
});

describe("redactEvent", () => {
  it("keeps the event's other fields", () => {
    expect(
      redactEvent({ type: "vital", url: "https://nerfthis.gg/kr/Faker-KR1", route: "/[region]/[summoner]" }),
    ).toEqual({ type: "vital", url: "https://nerfthis.gg/[region]/[summoner]", route: "/[region]/[summoner]" });
  });

  it("drops an event whose URL can't be parsed", () => {
    expect(redactEvent({ type: "pageview", url: "not a url" })).toBeNull();
  });
});

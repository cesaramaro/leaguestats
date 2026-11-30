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

  it("redacts deeper paths and unknown regions, which still name a player", () => {
    expect(redactUrl("https://nerfthis.gg/xx/Midnights%20TS-7777")).toBe("https://nerfthis.gg/[region]/[summoner]");
    expect(redactUrl("https://nerfthis.gg/na/Midnights%20TS-7777/extra")).toBe("https://nerfthis.gg/[region]/[summoner]");
  });

  it("leaves home, about and other one-segment pages alone", () => {
    for (const url of ["https://nerfthis.gg/", "https://nerfthis.gg/about", "https://nerfthis.gg/about?x=1"]) {
      expect(redactUrl(url)).toBe(url);
    }
  });
});

describe("redactEvent", () => {
  it("keeps the event's other fields", () => {
    expect(
      redactEvent({ type: "vital", url: "https://nerfthis.gg/kr/Faker-KR1", route: "/[region]/[summoner]" }),
    ).toEqual({ type: "vital", url: "https://nerfthis.gg/[region]/[summoner]", route: "/[region]/[summoner]" });
  });
});

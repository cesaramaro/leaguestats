import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import RememberSearch from "./remember-search";

describe("RememberSearch", () => {
  it("adds the profile on screen to the recent searches", () => {
    localStorage.clear();
    render(<RememberSearch riotId="Midnights TS#7777" region="na" />);
    expect(JSON.parse(localStorage.getItem("nt-recent-searches") ?? "[]")).toEqual([
      { riotId: "Midnights TS#7777", region: "na" },
    ]);
  });
});

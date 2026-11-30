import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/test/fixtures";
import RememberSearch from "./remember-search";
import SummonerCard from "./summoner-card";

describe("SummonerCard", () => {
  it("shows rank, LP and win rate for a ranked player", () => {
    render(<SummonerCard profile={profile()} version="16.1.1" />);
    expect(screen.getByText("Midnights TS #7777")).toBeInTheDocument();
    expect(screen.getByText("PLATINUM II")).toBeInTheDocument();
    expect(screen.getByText("21 LP")).toBeInTheDocument();
    expect(screen.getByText("55.24% winrate")).toBeInTheDocument();
    expect(screen.getByText("412")).toBeInTheDocument();
    expect(screen.getByAltText("PLATINUM emblem")).toHaveAttribute("src", "/images/rank/platinum.png");
  });

  it("copes with a ranked entry that has no games, or a tier without an emblem file", () => {
    const entry = { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", rank: "IV", leaguePoints: 0, wins: 0, losses: 0 };
    render(<SummonerCard profile={profile({ ranked: [entry] })} />);
    expect(screen.getByText("No games yet")).toBeInTheDocument();
    expect(screen.queryByAltText("EMERALD emblem")).not.toBeInTheDocument();
  });

  it("says Unranked when there's no ranked entry", () => {
    const { container } = render(<SummonerCard profile={profile({ ranked: [] })} />);
    expect(screen.getByText("Unranked")).toBeInTheDocument();
    expect(container.querySelector("img")?.getAttribute("src")).toMatch(/\/img\/profileicon\/4568\.png$/);
  });
});

describe("RememberSearch", () => {
  it("adds the profile on screen to the recent searches", () => {
    localStorage.clear();
    render(<RememberSearch riotId="Midnights TS#7777" region="na" />);
    expect(JSON.parse(localStorage.getItem("nt-recent-searches") ?? "[]")).toEqual([
      { riotId: "Midnights TS#7777", region: "na" },
    ]);
  });
});

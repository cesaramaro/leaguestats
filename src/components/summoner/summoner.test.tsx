import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { profile } from "@/test/fixtures";
import LoadingCard from "./LoadingCard";
import SummonerCard from "./SummonerCard";

describe("SummonerCard", () => {
  it("shows rank, LP and win rate for a ranked player", () => {
    render(<SummonerCard profile={profile()} color="#c4304a" />);
    expect(screen.getByText("Midnights TS")).toBeInTheDocument();
    expect(screen.getByText("PLATINUM II")).toBeInTheDocument();
    expect(screen.getByText("21 LP")).toBeInTheDocument();
    expect(screen.getByText("55.24% winrate")).toBeInTheDocument();
    expect(screen.getByText("412")).toBeInTheDocument();
  });

  it("says Unranked when there's no ranked entry", () => {
    render(<SummonerCard profile={profile({ ranked: [] })} />);
    expect(screen.getByText("Unranked")).toBeInTheDocument();
  });

  it("falls back when the name is missing", () => {
    const p = profile();
    render(<SummonerCard profile={{ ...p, summoner: { ...p.summoner, name: undefined } }} />);
    expect(screen.getByText("Summoner not found")).toBeInTheDocument();
  });
});

describe("LoadingCard", () => {
  it("renders a pulsing placeholder", () => {
    const { container } = render(<LoadingCard />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });
});

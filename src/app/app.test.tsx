import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { matchSummary, profile } from "@/test/fixtures";
import SummonerView from "./[region]/[summoner]/summoner-view";
import ProfileError from "./[region]/[summoner]/error";
import LoadingProfile from "./[region]/[summoner]/loading";
import SummonerNotFound from "./[region]/[summoner]/not-found";
import About from "./about/page";
import NotFound from "./not-found";
import Home from "./page";

const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh }), usePathname: () => "/" }));
vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));

describe("pages", () => {
  it("home has the title and search", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: "nerf this." })).toBeInTheDocument();
    expect(screen.getByLabelText("Riot ID")).toBeInTheDocument();
  });

  it("about renders", () => {
    render(<About />);
    expect(screen.getByRole("heading", { name: "about" })).toBeInTheDocument();
  });

  it("404 links home", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
  });
});

describe("profile route", () => {
  const view = (overrides: Partial<Parameters<typeof SummonerView>[0]> = {}) =>
    render(
      <SummonerView
        region="na"
        profile={profile()}
        matches={[matchSummary(), matchSummary({ queueId: 450, gameMode: "ARAM" }, "NA1_2")]}
        version="16.1.1"
        splash="/splash.jpg"
        main="Ahri"
        tint="#e38c9c"
        tints={new Map([["Ahri", "#6be0ff"]])}
        now={NOW}
        {...overrides}
      />,
    );

  it("leads with the hero and the answer first, over the splash", () => {
    const { container } = view();
    expect(screen.getByRole("heading", { level: 1, name: "Midnights TS #7777" })).toBeInTheDocument();
    expect(screen.getByText("Ahri main")).toBeInTheDocument();
    const strip = within(screen.getByRole("region", { name: "Player" }));
    expect(strip.getAllByText("Platinum II").length).toBeGreaterThan(0);
    expect(strip.getByText("55%")).toBeInTheDocument();
    expect(container.querySelector("[data-testid=backdrop-art] img")?.getAttribute("src")).toContain("/splash.jpg");
  });

  it("has the rank, form, champions and teammates beside the games", () => {
    view();
    expect(screen.getByRole("region", { name: "Rank" })).toHaveTextContent("79 LP to Platinum I");
    expect(screen.getByRole("region", { name: "Form" })).toHaveTextContent("2W 0L");
    expect(within(screen.getByRole("region", { name: "Champions" })).getByText("Ahri")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Played with" })).getByText("Duo")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByText("Showing 2 of 2")).toBeInTheDocument();
  });

  it("tints the page with the main and each match card with its champion", () => {
    const { container } = view();
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--champ")).toBe("#e38c9c");
    expect(screen.getAllByRole("article")[0]?.style.getPropertyValue("--champ")).toBe("#6be0ff");
  });

  it("filters the games by queue, and shows them all for a queue it doesn't know", () => {
    const { unmount } = view({ queue: "aram" });
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("link", { name: /ARAM/ })).toHaveAttribute("aria-current", "true");
    unmount();
    view({ queue: "nope" });
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("keeps the default violet and says Unranked without a main or a rank", () => {
    const { container } = view({ tint: undefined, main: undefined, profile: profile({ ranked: [] }), matches: [] });
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--champ")).toBe("");
    expect(screen.getAllByText("Unranked").length).toBeGreaterThan(0);
    expect(screen.queryByRole("region", { name: "Form" })).not.toBeInTheDocument();
  });

  it("has no win rate, not 0%, for a rank with no games yet", () => {
    const entry = { queueType: "RANKED_SOLO_5x5", tier: "SILVER", rank: "IV", leaguePoints: 0, wins: 0, losses: 0 };
    view({ profile: profile({ ranked: [entry] }) });
    expect(within(screen.getByRole("region", { name: "Player" })).queryByText("0%")).not.toBeInTheDocument();
  });

  it("has loading, not-found and error states", () => {
    const { container, unmount } = render(<LoadingProfile />);
    expect(container.querySelector(".animate-shimmer")).toBeInTheDocument();
    unmount();
    render(<SummonerNotFound />);
    expect(screen.getByText(/couldn't find that summoner/)).toBeInTheDocument();
    expect(screen.getByText("EUW (Europe West)")).toBeInTheDocument();
  });

  it("offers a retry when Riot fails", async () => {
    const reset = vi.fn();
    render(<ProfileError reset={reset} />);
    expect(screen.getByText(/couldn't load this profile/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(reset).toHaveBeenCalledOnce();
  });
});

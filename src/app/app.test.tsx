import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { matchSummary, profile } from "@/test/fixtures";
import SummonerView from "./[region]/[summoner]/summoner-view";
import ProfileError from "./[region]/[summoner]/error";
import LoadingProfile from "@/components/ui/loading";
import SummonerNotFound from "./[region]/[summoner]/not-found";
import About from "./about/page";
import NotFound from "./not-found";
import Home from "./page";

const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh }), usePathname: () => "/" }));
vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));

describe("pages", () => {
  it("home is the launcher: the wordmark, the search, and a featured splash that re-tints the page", async () => {
    const { container } = render(await Home());
    expect(screen.getByRole("heading", { name: "nerf this." })).toBeInTheDocument();
    expect(screen.getByLabelText("Riot ID")).toBeInTheDocument();
    const page = () => container.firstElementChild as HTMLElement;
    const art = () => container.querySelector("[data-testid=backdrop-art] img")?.getAttribute("src");
    expect(art()).toBe("/images/beemo.jpg");
    const teemo = page().style.getPropertyValue("--champ");
    expect(teemo).toMatch(/^#[\da-f]{6}$/); // sampled from the art
    const [vex] = screen.getAllByRole("radio", { name: "Vex" });
    if (!vex) {
      throw new Error("no Vex thumbnail");
    }
    await userEvent.click(vex);
    expect(art()).toBe("/images/vex.jpg");
    expect(page().style.getPropertyValue("--champ")).not.toBe(teemo);
  });

  it("home suggests the profiles this browser looked at, once it runs", async () => {
    localStorage.setItem("nt-recent-searches", JSON.stringify([{ riotId: "Caps#EUW", region: "euw" }]));
    render(await Home());
    const recent = screen.getByRole("navigation", { name: "Recent searches" });
    expect(within(recent).getByRole("link", { name: /Caps/ })).toHaveAttribute("href", "/euw/Caps-EUW");
  });

  it("home offers the demo profiles as chips when they're on", async () => {
    vi.stubEnv("DEMO_PROFILES", "1");
    render(await Home());
    const demo = screen.getByRole("navigation", { name: "Demo profiles" });
    expect(within(demo).getByRole("link", { name: /Foxfire/ })).toHaveAttribute("href", "/na/Foxfire-DEMO");
    expect(within(demo).getAllByRole("link")).toHaveLength(4);
    vi.unstubAllEnvs();
  });

  it("home has no demo chips by default", async () => {
    render(await Home());
    expect(screen.queryByRole("navigation", { name: "Demo profiles" })).not.toBeInTheDocument();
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
        missingMatches={0}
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

  it("loads in the Summary's layout, says what it's loading, and reloads whole without JavaScript", () => {
    const { container } = render(<LoadingProfile />);
    expect(screen.getByRole("progressbar", { name: "Loading the profile" })).toBeInTheDocument();
    expect(container.querySelectorAll(".animate-shimmer").length).toBeGreaterThan(10);
    expect(screen.getByRole("status")).toHaveTextContent("Loading the last 10 games…");
    expect(container.querySelector("noscript")?.innerHTML).toContain('content="0;url=?nojs"');
    const { container: withQuery } = render(<LoadingProfile reload={'?queue=a&x="><script>&nojs='} />);
    const meta = withQuery.querySelector("noscript")?.innerHTML ?? "";
    expect(meta).toContain("&amp;x=");
    expect(meta).not.toContain("<script>");
  });

  it("says who wasn't found and where, and offers the other regions", () => {
    render(<SummonerNotFound />);
    expect(screen.getByRole("heading", { name: "We couldn't find that summoner" })).toBeInTheDocument();
    expect(screen.getByText("who?")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
  });

  it("keeps what loaded and says what didn't", () => {
    view({ profile: profile({ ranked: null }), missingMatches: 3 });
    expect(screen.getByText("Your rank didn't load")).toBeInTheDocument();
    expect(screen.getByText("3 of your last 5 games didn't load")).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  it("shows an empty queue as a compact empty state with a way back", () => {
    view({ queue: "ranked-flex" });
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "No Ranked Flex games yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Show all queues" })).toHaveAttribute("href", "/na/Midnights%20TS-7777");
  });

  it("says a player with no games has none yet", () => {
    view({ matches: [] });
    expect(screen.getByRole("heading", { name: "No games yet" })).toBeInTheDocument();
  });

  it("refreshes, then says how many new games arrived", async () => {
    view();
    const [button] = screen.getAllByRole("button", { name: "Refresh" });
    if (!button) {
      throw new Error("no Refresh button");
    }
    await userEvent.click(button);
    expect(refresh).toHaveBeenCalled();
    expect(await screen.findByText("Up to date")).toBeInTheDocument();
  });

  it("says it's offline instead of refreshing, with Retry", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    refresh.mockClear();
    view();
    const [button] = screen.getAllByRole("button", { name: "Refresh" });
    if (!button) {
      throw new Error("no Refresh button");
    }
    await userEvent.click(button);
    expect(refresh).not.toHaveBeenCalled();
    expect(screen.getByText(/You're offline/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("owns a failed load, retries by itself, and offers Try again", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    refresh.mockClear();
    const reset = vi.fn();
    render(<ProfileError reset={reset} />);
    expect(screen.getByRole("heading", { name: "League's servers aren't answering" })).toBeInTheDocument();
    expect(screen.getByText(/We'll try again in 30s/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(reset).toHaveBeenCalledOnce();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(31_000);
    });
    expect(refresh).toHaveBeenCalledTimes(2);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("League's servers didn't answer.")).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});

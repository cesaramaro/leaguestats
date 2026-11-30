import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { matchSummary, participant } from "@/test/fixtures";
import type { MatchSummary, PlayerSummary } from "@/lib/riot/match-summary";
import ChampionList from "./champion-list";
import MatchCard from "./match-card";
import MiniIdentity from "./mini-identity";
import ProfileNav from "./profile-nav";
import RankCard from "./rank-card";
import { RefreshButton, RefreshProvider } from "./refresh";

const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);
const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const played = (m: MatchSummary) => m as MatchSummary & { player: PlayerSummary };

describe("MatchCard", () => {
  it("reads a win left to right: result, champion, queue and time, K/D/A, verdict, items and stats", () => {
    render(<MatchCard match={played(matchSummary())} tint="#6be0ff" version="16.1.1" now={NOW} />);
    const card = screen.getByRole("article", { name: "Victory as Ahri" });
    expect(card.style.getPropertyValue("--champ")).toBe("#6be0ff");
    expect(within(card).getByText("Ranked Solo")).toBeInTheDocument();
    expect(card.querySelector("time")).toHaveAttribute("dateTime", "2026-11-30T10:00:00.000Z");
    expect(within(card).getByText("31:04")).toBeInTheDocument();
    expect(within(card).getByText("nerf this.")).toBeInTheDocument();
    expect(within(card).getByText("212 (6.8) cs")).toBeInTheDocument();
    expect(within(card).getByText("95% kp")).toBeInTheDocument();
    const items = within(card).getByRole("list", { name: "Items" });
    expect(within(items).getAllByRole("listitem")).toHaveLength(7);
    expect(items.querySelectorAll("img")).toHaveLength(6); // one empty slot
  });

  it("drains a loss to grey and stamps a good one 'buff me.'; a remake is hatched", () => {
    const lost = matchSummary({
      participants: [participant({ win: false }), participant({ puuid: "b", win: false, kills: 0 })],
    });
    const { unmount } = render(<MatchCard match={played(lost)} version="16.1.1" now={NOW} />);
    expect(screen.getByRole("article", { name: "Defeat as Ahri" })).toBeInTheDocument();
    expect(screen.getByText("buff me.")).toBeInTheDocument();
    expect(screen.getByRole("article").querySelector("img")).toHaveClass("grayscale-[.9]");
    unmount();
    const remake = matchSummary({ participants: [participant({ gameEndedInEarlySurrender: true })] });
    render(<MatchCard match={played(remake)} version="16.1.1" now={NOW} />);
    expect(screen.getByRole("article", { name: "Remake as Ahri" }).querySelector(".hatch")).toBeInTheDocument();
  });
});

describe("RankCard", () => {
  const solo = { queueType: "RANKED_SOLO_5x5", tier: "EMERALD", rank: "I", leaguePoints: 64, wins: 30, losses: 20 };

  it("shows Solo/Duo large with progress to the next division, and Flex as a row", () => {
    const flex = {
      ...solo,
      queueType: "RANKED_FLEX_SR",
      tier: "GOLD",
      rank: "III",
      leaguePoints: 5,
      wins: 1,
      losses: 0,
    };
    render(<RankCard ranked={[flex, solo]} />);
    expect(screen.getByAltText("Emerald I emblem")).toHaveAttribute("src", "/images/rank/emerald.png");
    expect(screen.getByText("36 LP to Diamond IV")).toBeInTheDocument();
    expect(screen.getByRole("meter", { name: "60% win rate" })).toBeInTheDocument();
    expect(screen.getByText("Gold III")).toBeInTheDocument();
    expect(screen.getByText("100% · 1 game")).toBeInTheDocument();
  });

  it("says Unranked, and skips the record for a rank with no games or no next division", () => {
    const { unmount } = render(<RankCard ranked={[]} />);
    expect(screen.getByText("Unranked")).toBeInTheDocument();
    expect(screen.getByText("Play ranked to get placed")).toBeInTheDocument();
    unmount();
    render(<RankCard ranked={[{ ...solo, tier: "MASTER", wins: 0, losses: 0 }]} />);
    expect(screen.getByText("Master")).toBeInTheDocument();
    expect(screen.queryByRole("meter")).not.toBeInTheDocument();
  });
});

describe("ChampionList", () => {
  it("lists champions with games, win rate and KDA", () => {
    render(
      <ChampionList
        champions={[
          { championId: 103, key: "Ahri", name: "Ahri", wins: 3, losses: 1, kda: 4.25 },
          { championId: 222, key: "Jinx", name: "Jinx", wins: 0, losses: 1, kda: 1 },
          { championId: 25, key: "Morgana", name: "Morgana", wins: 1, losses: 0, kda: Infinity },
        ]}
        version="16.1.1"
        caption="last 5 games"
      />,
    );
    expect(screen.getByText("75%")).toHaveClass("text-champ");
    expect(screen.getByText("0%")).toHaveClass("text-ink-faint");
    expect(screen.getByText("4.3")).toBeInTheDocument();
    expect(screen.getByText("Perfect")).toBeInTheDocument();
    expect(screen.getAllByText("1 game")).toHaveLength(2);
  });
});

describe("ProfileNav", () => {
  it("links each section and sticks under the TopBar with a mini identity and the action", () => {
    render(
      <ProfileNav
        sections={[{ label: "Summary", value: "summary", href: "/na/x", count: 3 }]}
        value="summary"
        aside="Updated just now"
        identity={
          <MiniIdentity
            name="Midnights TS"
            tag="7777"
            iconSrc="/icon.png"
            rank={{ label: "Platinum II", lp: 21, emblemSrc: "/images/rank/platinum.png" }}
          />
        }
        action={<button type="button">Refresh</button>}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Profile sections" });
    expect(within(nav).getByRole("link", { name: /Summary/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("Updated just now")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Refresh" })).not.toBeInTheDocument();
    const observer = (globalThis.IntersectionObserver as unknown as { last: { intersect: (e: object) => void } }).last;
    act(() => {
      observer.intersect({ isIntersecting: false, boundingClientRect: { top: -200 } });
    });
    expect(screen.getByRole("button", { name: "Refresh" })).toBeInTheDocument();
    expect(screen.getByText("21 LP")).toBeInTheDocument();
    act(() => {
      observer.intersect({ isIntersecting: true, boundingClientRect: { top: 300 } });
    });
    expect(screen.queryByRole("button", { name: "Refresh" })).not.toBeInTheDocument();
  });
});

describe("RefreshButton", () => {
  it("reads the profile again", async () => {
    render(
      <RefreshProvider games={["NA1_1"]}>
        <RefreshButton />
      </RefreshProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Refresh" }));
    expect(refresh).toHaveBeenCalledOnce();
  });
});

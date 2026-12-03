import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FormGuide from "./form-guide";
import ShareMenu from "./share-menu";
import StatStrip from "./stat-strip";
import ChampionList from "./champion-list";
import MiniIdentity from "./mini-identity";
import ProfileNav from "./profile-nav";
import RankCard from "./rank-card";
import { RefreshButton, RefreshProvider } from "./refresh";
import { leagueEntry } from "@/test/fixtures";

const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

describe("FormGuide", () => {
  it("fills wins, outlines losses, hatches remakes, and spells each one out", () => {
    render(<FormGuide results={["W", "W", "W", "L", "R"]} />);
    const squares = within(screen.getByRole("list", { name: "Results, newest first" })).getAllByRole("listitem");
    expect(squares[0]).toHaveClass("bg-champ");
    expect(squares[3]).toHaveClass("inset-ring-2", "inset-ring-ink-faint");
    expect(squares[4]).toHaveClass("hatch");
    expect(squares[4]).toHaveTextContent("Remake");
    expect(screen.getByText("Last 5")).toBeInTheDocument();
    expect(screen.getByText(/· 75%/)).toBeInTheDocument();
    expect(screen.getByText("3-game win streak")).toBeInTheDocument();
  });

  it("calls out a losing run, and nothing for a short one or a remake", () => {
    const { rerender } = render(<FormGuide results={["L", "L", "L", "L"]} label="Recent" />);
    expect(screen.getByText("4-game loss streak")).toBeInTheDocument();
    rerender(<FormGuide results={["W", "L"]} />);
    expect(screen.queryByText(/streak/)).not.toBeInTheDocument();
    rerender(<FormGuide results={["R", "R", "R"]} />);
    expect(screen.queryByText(/streak/)).not.toBeInTheDocument();
    rerender(<FormGuide results={[]} />);
    expect(screen.getByText(/· 0%/)).toBeInTheDocument();
  });
});

describe("StatStrip", () => {
  it("lists each stat, explaining labels in tooltips", async () => {
    render(
      <StatStrip
        items={[
          { label: "Rank", value: "Plat II", media: "/images/rank/platinum.png", sub: "79 LP to Plat I" },
          { label: "Win rate", value: "55%", tone: "win" },
          { label: "KDA", value: "3.4", hint: "(kills + assists) / deaths" },
          { label: "CS/min", value: "6.8", tone: "loss" },
          { label: "Form", value: "W W L", tone: "champ", hint: "Last three" },
        ]}
      />,
    );
    expect(screen.getByText("55%")).toHaveClass("text-champ");
    expect(screen.getByText("79 LP to Plat I")).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "KDA" })).toHaveAccessibleDescription("(kills + assists) / deaths");
  });
});

describe("ShareMenu", () => {
  it("copies the link and says so, and Escape closes it back to the button", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<ShareMenu url="https://x.gg/match/1" onCopy={onCopy} card={<p>card</p>} />);
    const share = screen.getByRole("button", { name: "Share" });
    await userEvent.click(share);
    expect(share).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Share this game" });
    expect(within(dialog).getByText("card")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith("https://x.gg/match/1");
    expect(onCopy).toHaveBeenCalledOnce();
    expect(within(dialog).getByRole("status")).toHaveTextContent("Link copied");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(share).toHaveFocus();
  });

  it("selects the link when the clipboard isn't available", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("denied")) },
    });
    render(<ShareMenu url="https://x.gg/match/2" />);
    await userEvent.click(screen.getByRole("button", { name: "Share" }));
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    const input = screen.getByLabelText<HTMLInputElement>("Link to this game");
    expect(input.selectionEnd).toBe(input.value.length);
    await userEvent.click(input);
    expect(screen.getByRole("button", { name: "Copy link" })).toBeInTheDocument();
  });
});

describe("RankCard", () => {
  const solo = leagueEntry({ tier: "EMERALD", rank: "I", leaguePoints: 64, wins: 30, losses: 20 });

  it("shows Solo/Duo large with progress to the next division, and Flex as a row", () => {
    const flex = leagueEntry({
      queueType: "RANKED_FLEX_SR",
      tier: "GOLD",
      rank: "III",
      leaguePoints: 5,
      wins: 1,
      losses: 0,
    });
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
          { championId: 103, key: "Ahri", name: "Ahri", wins: 3, losses: 1, kda: "4.3" },
          { championId: 222, key: "Jinx", name: "Jinx", wins: 0, losses: 1, kda: "1.0" },
          { championId: 25, key: "Morgana", name: "Morgana", wins: 1, losses: 0, kda: "Perfect" },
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
        sections={[{ label: "Summary", value: "summary", href: "/na/x" }]}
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

import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import HistoryFilters, { type Filter } from "./history-filters";
import KDA from "./kda";
import { matchSummary, participant } from "@/test/fixtures";
import type { MatchSummary, PlayedMatch } from "@/lib/riot/match-summary";
import MatchCard from "./match-card";
import Teammates from "./teammates";

const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);

const refresh = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const played = (m: MatchSummary) => m as PlayedMatch;

describe("KDA", () => {
  it("sets the line and ratio, and reads it out in words", () => {
    render(<KDA kills={12} deaths={3} assists={9} />);
    expect(screen.getByText("12 kills, 3 deaths, 9 assists")).toHaveClass("sr-only");
    expect(screen.getByText("7.0 KDA")).toBeInTheDocument();
  });

  it("calls a deathless game Perfect", () => {
    render(<KDA kills={7} deaths={0} assists={11} />);
    expect(screen.getByText("Perfect")).toBeInTheDocument();
  });
});

describe("HistoryFilters", () => {
  const filter = (overrides: Partial<Filter> = {}): Filter => ({
    id: "champ",
    label: "Champion",
    value: [],
    onChange: vi.fn(),
    options: [
      { value: "ahri", label: "Ahri", count: 41, src: "/ahri.png" },
      { value: "syndra", label: "Syndra" },
    ],
    ...overrides,
  });

  it("opens a menu of checkboxes, searchable, and closes on Escape", async () => {
    const champ = filter({ searchable: true });
    render(<HistoryFilters filters={[champ]} summary="Games 1–20 of 105" tabs={<span>tabs</span>} />);
    const button = screen.getByRole("button", { name: "Champion" });
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.type(screen.getByLabelText("Find a champion"), "syn");
    expect(screen.queryByRole("checkbox", { name: /Ahri/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Syndra" }));
    expect(champ.onChange).toHaveBeenCalledWith(["syndra"]);
    expect(button).toHaveAttribute("aria-controls", screen.getByRole("group").id);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute("aria-controls");
    expect(screen.getByText("Games 1–20 of 105")).toHaveAttribute("aria-live", "polite");
  });

  it("closes the menu when focus moves away", async () => {
    render(
      <>
        <HistoryFilters filters={[filter()]} />
        <button type="button">elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Champion" }));
    expect(screen.getByRole("group")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("stays open when a click inside blurs with nowhere to go (Safari doesn't focus buttons)", async () => {
    const champ = filter({ searchable: true });
    render(<HistoryFilters filters={[champ]} />);
    await userEvent.click(screen.getByRole("button", { name: "Champion" }));
    const find = screen.getByLabelText("Find a champion");
    find.focus();
    fireEvent.blur(find, { relatedTarget: null });
    expect(screen.getByRole("group")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("checkbox", { name: /Ahri/ }));
    expect(screen.getByRole("group")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("shows active choices as removable pills, with Clear and Clear all", async () => {
    const champ = filter({ value: ["ahri", "gone"] });
    const onClear = vi.fn();
    render(<HistoryFilters filters={[champ]} onClear={onClear} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove Ahri filter" }));
    expect(champ.onChange).toHaveBeenLastCalledWith(["gone"]);
    expect(screen.getByRole("button", { name: "Remove gone filter" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClear).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: /Champion/ }));
    expect(screen.getByRole("checkbox", { name: /Ahri/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("checkbox", { name: /Ahri/ }));
    expect(champ.onChange).toHaveBeenLastCalledWith(["gone"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(champ.onChange).toHaveBeenLastCalledWith([]);
  });
});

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

describe("Teammates", () => {
  it("lists each duo with the record and win rate together, counting games in the singular too", () => {
    render(
      <Teammates
        caption="last 10 games"
        players={[
          { puuid: "a", gameName: "Duo", tagLine: "NA1", wins: 2, losses: 1 },
          { puuid: "b", gameName: "Once", tagLine: "EUW", wins: 1, losses: 0 },
        ]}
      />,
    );
    const card = screen.getByRole("region", { name: "Played with" });
    expect(within(card).getByText("3 games")).toBeInTheDocument();
    expect(within(card).getByText("1 game")).toBeInTheDocument();
    expect(within(card).getByText("67%")).toHaveClass("text-champ");
    expect(within(card).getByText("#EUW")).toBeInTheDocument();
  });
});

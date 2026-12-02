import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FormGuide from "./form-guide";
import ShareMenu from "./share-menu";
import StatStrip from "./stat-strip";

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

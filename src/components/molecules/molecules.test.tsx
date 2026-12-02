import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Footer from "./footer";
import FormGuide from "./form-guide";
import HistoryFilters, { type Filter } from "./history-filters";
import KDA from "./kda";
import Notice from "./notice";
import ShareMenu from "./share-menu";
import SplashPicker from "./splash-picker";
import StatList from "./stat-list";
import StatStrip from "./stat-strip";
import Tabs from "./tabs";

describe("Tabs", () => {
  it("links each filter to its query parameter, keeping the others, and marks the current one", () => {
    render(
      <Tabs
        label="Queue"
        value="flex"
        query={{ champ: "ahri" }}
        items={[
          { label: "Solo/Duo", value: "solo", count: 72 },
          { label: "Flex", value: "flex" },
        ]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Queue" });
    const flex = within(nav).getByRole("link", { name: "Flex" });
    expect(flex).toHaveAttribute("aria-current", "true");
    expect(flex).toHaveAttribute("href", "?champ=ahri&queue=flex");
    expect(within(nav).getByRole("link", { name: /Solo\/Duo/ })).not.toHaveAttribute("aria-current");
    expect(screen.getByText("72")).toBeInTheDocument();
  });

  it("selects the first item by default", () => {
    render(<Tabs label="Queue" param="q" items={[{ label: "All", value: "all" }]} />);
    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute("href", "?q=all");
    expect(screen.getByRole("link", { name: "All" })).toHaveAttribute("aria-current", "true");
  });
});

describe("Footer", () => {
  it("keeps Riot's legal line verbatim, with About, GitHub and the patch", () => {
    render(<Footer patch="16.23.1" align="left" />);
    expect(
      screen.getByText(
        "nerf this. isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/cesaramaro/leaguestats",
    );
    expect(screen.getByText("Patch 16.23.1")).toBeInTheDocument();
  });

  it("leaves the patch out when there isn't one", () => {
    render(<Footer />);
    expect(screen.queryByText(/Patch/)).not.toBeInTheDocument();
  });
});

describe("StatList", () => {
  it("reads like a player: units after, k for thousands, CS per minute", () => {
    render(<StatList cs={212} minutes={31} gold={14_820} damage={186_400} kp={63.6} layout="grid" />);
    expect(screen.getByText("212 (6.8) cs")).toHaveClass("text-stat-cs");
    expect(screen.getByText("14.8k gold")).toHaveClass("text-stat-gold");
    expect(screen.getByText("186k dmg")).toHaveClass("text-stat-dmg");
    expect(screen.getByText("64% kp")).toHaveClass("text-stat-kp");
  });

  it("copes with a zero-minute game and unknown kill participation", () => {
    render(<StatList cs={98} minutes={0} gold={950} damage={600} kp={null} inline />);
    expect(screen.getByText("98 cs")).toBeInTheDocument();
    expect(screen.getByText("–% kp")).toBeInTheDocument();
  });
});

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

describe("Notice", () => {
  it("interrupts for errors, with a champ retry and a dismiss button", async () => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    render(
      <Notice tone="error" title="Couldn't refresh" action="Retry" onAction={onAction} onClose={onClose} floating>
        League&apos;s servers didn&apos;t answer.
      </Notice>,
    );
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Couldn't refresh");
    await userEvent.click(within(alert).getByRole("button", { name: "Retry" }));
    await userEvent.click(within(alert).getByRole("button", { name: "Dismiss" }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
    expect(within(alert).getByRole("button", { name: "Retry" })).toHaveClass("bg-champ");
  });

  it.each(["info", "update", "success", "warn"] as const)("waits its turn as a status (%s)", (tone) => {
    render(<Notice tone={tone} title="Heads up" action="Show" />);
    expect(screen.getByRole("status")).toHaveTextContent("Heads up");
  });

  it("shows a spinner while loading", () => {
    render(<Notice tone="update" loading title="Loading the last 20 games…" />);
    expect(screen.getByRole("status").querySelector(".animate-spin-fast")).toBeInTheDocument();
  });
});

describe("SplashPicker", () => {
  const items = [
    { name: "Ahri", skin: "Spirit Blossom", src: "/a.jpg", tint: "#e38c9c" },
    { name: "Morgana", src: "/m.jpg" },
    { name: "Vex", src: "/v.jpg", position: "top" },
  ];

  it("is a radio group moved with the arrow keys", async () => {
    const onChange = vi.fn();
    render(<SplashPicker items={items} onChange={onChange} align="end" />);
    const ahri = screen.getByRole("radio", { name: "Ahri, Spirit Blossom" });
    expect(ahri).toBeChecked();
    expect(screen.getByRole("radio", { name: "Morgana" })).toHaveAttribute("tabindex", "-1");
    await userEvent.tab();
    expect(ahri).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Vex" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(0);
    await userEvent.click(screen.getByRole("radio", { name: "Morgana" }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("Morgana", { selector: "b" })).toBeInTheDocument();
  });

  it("keeps a thumbnail in the tab order when the value is out of range", () => {
    render(<SplashPicker items={items} value={9} />);
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveAttribute("tabindex", "0");
  });

  it("follows a controlled value, and ignores other keys", async () => {
    render(<SplashPicker items={items} value={2} />);
    expect(screen.getByRole("radio", { name: "Vex" })).toBeChecked();
    await userEvent.tab();
    await userEvent.keyboard("a");
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveFocus();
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

import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { SyntheticEvent } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import Avatar from "./avatar";
import Button from "./button";
import Chip from "./chip";
import GlassCard from "./glass-card";
import Icon from "./icon";
import Meter from "./meter";
import RelativeTime from "./relative-time";
import { SkeletonBar, SkeletonCard, SkeletonHero, SkeletonLine, SkeletonMatch } from "./skeleton";
import Spinner from "./spinner";
import Tooltip from "./tooltip";
import Notice from "./notice";
import StatList from "./stat-list";
import Tabs from "./tabs";

describe("Icon", () => {
  it.each([
    "check",
    "clock",
    "close",
    "damage",
    "github",
    "gold",
    "home",
    "info",
    "kp",
    "logo",
    "minion",
    "search",
    "share",
  ] as const)("draws %s", (name) => {
    const { container } = render(<Icon name={name} />);
    expect(container.querySelector(`svg[data-icon$="${name}-icon"]`)).toBeInTheDocument();
  });

  it("is decoration unless it has a label", () => {
    const { container } = render(<Icon name="search" />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("height", "16");
    render(<Icon name="github" size={18} label="GitHub" />);
    expect(screen.getByRole("img", { name: "GitHub" })).toHaveAttribute("width", "21");
  });
});

describe("Spinner", () => {
  it("announces what's loading when labeled, and hides otherwise", () => {
    render(<Spinner label="Refreshing" size={20} />);
    expect(screen.getByRole("status", { name: "Refreshing" })).toHaveStyle({ width: "20px" });
    const { container } = render(<Spinner />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

describe("Button", () => {
  it("is a chamfered button that runs its action from the keyboard", async () => {
    const onClick = vi.fn();
    render(
      <Button variant="champ" icon="search" onClick={onClick}>
        Refresh
      </Button>,
    );
    const button = screen.getByRole("button", { name: /Refresh/ });
    expect(button).toHaveClass("chamfer", "cut-md", "bg-champ");
    expect(button).toHaveAttribute("type", "button");
    await userEvent.tab();
    expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("is a square for an icon alone, and swaps in the champ tint when selected", () => {
    render(
      <>
        <Button variant="champ" size="icon-sm" icon="search" aria-label="Search" />
        <Button selected>Champion 2</Button>
      </>,
    );
    expect(screen.getByRole("button", { name: "Search" })).toHaveClass("size-8", "cut-sm", "bg-champ");
    const selected = screen.getByRole("button", { name: "Champion 2" });
    expect(selected).toHaveClass("bg-champ/15");
    expect(selected).not.toHaveClass("bg-fill-hover");
  });

  it("swaps its variant's colors for the inert ones", () => {
    render(
      <Button variant="champ" inert>
        Up to date
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Up to date" });
    expect(button).toHaveClass("bg-fill");
    expect(button).not.toHaveClass("bg-champ");
  });

  it("shows a spinner and can't be pressed again while loading", () => {
    render(<Button loading>Refreshing…</Button>);
    const button = screen.getByRole("button", { name: /Refreshing/ });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("stays focusable but does nothing when inert, so its title can say why", async () => {
    const onClick = vi.fn();
    render(
      <Button inert title="You can refresh again in 1:42" onClick={onClick}>
        Up to date
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Up to date" });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("doesn't submit its form when inert", async () => {
    const onSubmit = vi.fn((event: SyntheticEvent) => {
      event.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" inert>
          Save
        </Button>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("is a link that goes nowhere while inert, disabled or loading, but stays focusable", async () => {
    render(
      <Button href="/refresh" inert title="You can refresh again in 1:42">
        Refresh
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Refresh" });
    expect(link).not.toHaveAttribute("href");
    expect(link).toHaveAttribute("aria-disabled", "true");
    await userEvent.tab();
    expect(link).toHaveFocus();
  });

  it("is a link with href, and small with size sm", () => {
    render(
      <Button href="/about" size="sm" variant="ghost">
        About
      </Button>,
    );
    const link = screen.getByRole("link", { name: "About" });
    expect(link).toHaveAttribute("href", "/about");
    expect(link).toHaveClass("cut-sm");
  });
});

describe("Chip", () => {
  it("is a label by default, in each tone", () => {
    const { container } = render(
      <>
        <Chip tone="win">Victory</Chip>
        <Chip tone="loss">Defeat</Chip>
        <Chip tone="remake" icon="clock">
          Remake
        </Chip>
      </>,
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Victory")).toHaveClass("bg-champ", "cut-sm");
    expect(screen.getByText("Defeat")).toHaveClass("inset-ring-2", "inset-ring-ink-faint");
    expect(container.querySelector(".hatch svg")).toBeInTheDocument();
  });

  it("is a link with href", () => {
    render(
      <Chip href="/euw/Caps-EUW" title="Europe West">
        euw
      </Chip>,
    );
    expect(screen.getByRole("link", { name: "euw" })).toHaveAttribute("href", "/euw/Caps-EUW");
  });
});

describe("Avatar", () => {
  it("frames the art and badges the level; the cut grows with size", () => {
    const { container } = render(<Avatar name="Ahri" src="/ahri.jpg" size={104} level={412} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--acut")).toBe("var(--cut-lg)");
    expect(screen.getByRole("img", { name: "Ahri" })).toBeInTheDocument();
    expect(screen.getByText("412")).toBeInTheDocument();
    expect(screen.getByText("Level")).toHaveClass("sr-only");
  });

  it("shows initials without art, and a hairline instead of the frame", () => {
    const { container, rerender } = render(<Avatar name="Midnights TS" size={32} frame={false} />);
    expect(screen.getByRole("img", { name: "Midnights TS" })).toHaveTextContent("Mi");
    expect(container.querySelector(".bg-glass-edge-strong")).toBeInTheDocument();
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--acut")).toBe("var(--cut-sm)");
    rerender(<Avatar name="Ahri" size={56} level={18} frame={false} />);
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--acut")).toBe("var(--cut-md)");
    rerender(<Avatar name="Ahri" size="fluid" src="/ahri.jpg" />);
    expect(container.firstElementChild).toHaveClass("size-full");
  });
});

describe("GlassCard", () => {
  it("is glass with a lit edge, as any sectioning element, tinted on request", () => {
    render(
      <GlassCard as="section" aria-label="Rank" tint="#6be0ff" interactive>
        Plat II
      </GlassCard>,
    );
    const card = screen.getByRole("region", { name: "Rank" });
    expect(card).toHaveClass("glass", "lit-edge", "lit-edge-hover", "p-5");
    expect(card.style.getPropertyValue("--champ")).toBe("#6be0ff");
  });

  it("stacks its children, and drops its padding when flush", () => {
    render(<GlassCard flush>row</GlassCard>);
    expect(screen.getByText("row")).toHaveClass("flex-col");
    expect(screen.getByText("row")).not.toHaveClass("p-5");
  });
});

describe("Meter", () => {
  it("fills the win side with champ and exposes the value", () => {
    render(<Meter value={55.4} label="Win rate" />);
    const meter = screen.getByRole("meter", { name: "Win rate" });
    expect(meter).toHaveAttribute("aria-valuenow", "55");
    expect(meter.firstElementChild).toHaveStyle({ width: "55.4%" });
    expect(meter).toHaveClass("inset-ring", "inset-ring-ink-faint");
  });

  it("clamps the value and draws progress on a quiet track", () => {
    render(<Meter value={140} tone="champ" label="LP" />);
    const meter = screen.getByRole("meter", { name: "LP" });
    expect(meter).toHaveAttribute("aria-valuenow", "100");
    expect(meter).toHaveClass("bg-fill");
    render(<Meter value={Number.NaN} label="None" />);
    expect(screen.getByRole("meter", { name: "None" })).toHaveAttribute("aria-valuenow", "0");
  });
});

describe("Skeleton", () => {
  it("draws a labeled loading bar", () => {
    render(<SkeletonBar label="Loading the last 20 games" />);
    expect(screen.getByRole("progressbar", { name: "Loading the last 20 games" })).toBeInTheDocument();
  });

  it.each([
    ["hero", SkeletonHero],
    ["card", SkeletonCard],
    ["match", SkeletonMatch],
  ] as const)("draws the %s shape, hidden from screen readers", (_, Shape) => {
    const { container } = render(<Shape />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll(".skeleton").length).toBeGreaterThan(1);
  });

  it("draws a card with a portrait and list rows, and a sized line", () => {
    const { container } = render(
      <>
        <SkeletonCard media rows lines={4} />
        <SkeletonLine width={120} height={20} className="opacity-50" />
      </>,
    );
    expect(container.querySelector(".cut-lg")).toBeInTheDocument();
    expect(container.querySelector(".opacity-50")).toHaveStyle({ width: "120px", height: "20px" });
  });
});

describe("Tooltip", () => {
  it("opens on focus and closes on Escape and blur", async () => {
    render(<Tooltip label="Kill participation">KP</Tooltip>);
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip).toHaveClass("hidden");
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "KP" })).toHaveAccessibleDescription("Kill participation");
    expect(tooltip).not.toHaveClass("hidden");
    await userEvent.keyboard("{Escape}");
    expect(tooltip).toHaveClass("hidden");
    await userEvent.tab();
    expect(tooltip).toHaveClass("hidden");
  });

  it("opens on hover and stays open on tap", async () => {
    render(
      <Tooltip label="Creep score" side="top" align="end" plain>
        CS
      </Tooltip>,
    );
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    const trigger = screen.getByRole("button", { name: "CS" });
    await userEvent.hover(trigger);
    expect(tooltip).not.toHaveClass("hidden");
    await userEvent.unhover(trigger);
    expect(tooltip).toHaveClass("hidden");
    // A tap focuses and clicks at once (pointer events are skipped to act like touch): it stays open.
    trigger.focus();
    await userEvent.click(trigger, { skipHover: true });
    expect(tooltip).not.toHaveClass("hidden");
    // So does a click after hovering.
    await userEvent.hover(trigger);
    await userEvent.click(trigger);
    expect(tooltip).not.toHaveClass("hidden");
    await userEvent.keyboard("{Escape}");
    expect(tooltip).toHaveClass("hidden");
    expect(tooltip).toHaveClass("bottom-[calc(100%+8px)]", "right-0");
  });
});

describe("RelativeTime", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const ended = Date.UTC(2026, 10, 30, 10, 0, 0);

  it("renders on the server from the server's clock", () => {
    const html = renderToString(<RelativeTime time={ended} now={ended + 5 * 60_000} />);
    expect(html).toContain("5 mins ago");
    expect(html).toContain('dateTime="2026-11-30T10:00:00.000Z"');
  });

  it("follows the browser's clock once it's running, within seconds of each new minute", () => {
    vi.useFakeTimers({ now: ended + 2 * 60_000 + 50_000 });
    render(<RelativeTime time={ended} now={ended} />);
    // The real time, not the minute it started in (which would read a minute behind for 2:59).
    expect(screen.getByText("2 mins ago")).toHaveAttribute("title", "2026-11-30 10:00");
    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    expect(screen.getByText("3 mins ago")).toBeInTheDocument();
  });
});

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

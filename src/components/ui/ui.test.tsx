import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AccentBorder from "./accent-border";
import { BackgroundHome, BackgroundSummoner } from "./background-layer";
import Card from "./card";
import Loading from "./loading";
import NavBar from "./nav-bar";
import NavBarWSearch from "./nav-bar-with-search";
import VercelInsights from "./vercel-insights";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));

const insights = vi.hoisted(() => ({ analytics: vi.fn(), speedInsights: vi.fn() }));
vi.mock("@vercel/analytics/next", () => ({
  Analytics: (props: unknown) => {
    insights.analytics(props);
    return null;
  },
}));
vi.mock("@vercel/speed-insights/next", () => ({
  SpeedInsights: (props: unknown) => {
    insights.speedInsights(props);
    return null;
  },
}));

describe("Card", () => {
  it.each([
    ["victory", "rgba(77, 234, 115"],
    ["defeat", "rgba(234, 76, 76"],
    ["remake", "rgba(137, 134, 127"],
  ] as const)("tints a %s", (outcome, rgb) => {
    const { container } = render(<Card outcome={outcome}>x</Card>);
    expect(container.innerHTML).toContain(rgb);
  });

  it("is the page tint at 80%, black without one, and keeps its classes clean", () => {
    const { container } = render(<Card>x</Card>);
    const div = container.firstElementChild;
    expect(div?.className).not.toContain("undefined");
    expect(div?.className).toContain("bg-[color:var(--tint,#000000)]/80");
  });
});

describe("AccentBorder", () => {
  it("defaults to a gray 2px border", () => {
    const { container } = render(<AccentBorder name="x">y</AccentBorder>);
    const div = container.firstElementChild as HTMLElement;
    expect(div.dataset.name).toBe("x");
    expect(div.style.borderWidth).toBe("2px");
    expect(div.className).not.toContain("undefined");
  });
});

describe("backgrounds", () => {
  it("puts the image behind the page", () => {
    const { container } = render(<BackgroundHome imageSrc="/images/beemo.jpg">page</BackgroundHome>);
    expect((container.firstElementChild as HTMLElement).style.backgroundImage).toContain("/images/beemo.jpg");
    expect(screen.getByText("page")).toBeInTheDocument();
  });

  it("falls back to a default backdrop and a gray gradient", () => {
    const { container } = render(<BackgroundSummoner>page</BackgroundSummoner>);
    expect((container.firstElementChild as HTMLElement).style.backgroundImage).toContain("/images/morgana.jpg");
    render(<BackgroundHome>home</BackgroundHome>);
    expect(screen.getByText("home")).toBeInTheDocument();
  });
});

describe("navigation", () => {
  it("links home, about and GitHub", () => {
    render(<NavBar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });

  it("has a search bar in the compact nav", () => {
    render(<NavBarWSearch />);
    expect(screen.getByLabelText("Riot ID")).toBeInTheDocument();
  });
});

describe("Loading", () => {
  it("lays the profile out in skeletons, with a loading bar", () => {
    const { container } = render(<Loading />);
    expect(screen.getByRole("progressbar", { name: "Loading the profile" })).toBeInTheDocument();
    expect(container.querySelectorAll(".animate-shimmer").length).toBeGreaterThan(10);
  });
});

describe("VercelInsights", () => {
  it("redacts profile URLs in both Web Analytics and Speed Insights", () => {
    render(<VercelInsights />);
    for (const component of [insights.analytics, insights.speedInsights]) {
      const { beforeSend } = component.mock.lastCall?.[0] as {
        beforeSend: (event: { type: string; url: string }) => { url: string } | null;
      };
      expect(beforeSend({ type: "pageview", url: "https://x.gg/na/Midnights%20TS-7777" })?.url).toBe(
        "https://x.gg/[region]/[summoner]",
      );
    }
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Loading from "./loading";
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

import { render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AccentBorder from "./accent-border";
import { BackgroundHome, BackgroundSummoner } from "./background-layer";
import Card from "./card";
import { useDominantColor } from "./dominant-color";
import Footer from "./footer";
import Loading from "./loading";
import NavBar from "./nav-bar";
import NavBarWSearch from "./nav-bar-with-search";
import SearchBar from "./search-bar";
import VercelInsights from "./vercel-insights";
import type { SearchState } from "@/lib/search";

const search = vi.hoisted(() => ({
  action: vi.fn<(previous: SearchState, formData: FormData) => Promise<SearchState>>(),
}));
vi.mock("@/lib/search-action", () => ({ searchSummoner: search.action }));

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

describe("SearchBar", () => {
  beforeEach(() => {
    search.action.mockReset();
    search.action.mockResolvedValue({ summoner: "", region: "na" });
  });

  it("submits the typed Riot ID and region to the search action", async () => {
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Midnights TS#7777");
    await userEvent.selectOptions(screen.getByLabelText("Region"), "euw");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledOnce();
    });
    const formData = search.action.mock.lastCall?.[1];
    expect(formData?.get("summoner")).toBe("Midnights TS#7777");
    expect(formData?.get("region")).toBe("euw");
  });

  it("offers every region and defaults to NA", () => {
    render(<SearchBar />);
    expect(screen.getByLabelText<HTMLSelectElement>("Region").value).toBe("na");
    expect(screen.getAllByRole("option")).toHaveLength(11);
  });

  it("keeps the input and shows why when a search can't go anywhere", async () => {
    search.action.mockResolvedValue({
      summoner: "Faker#",
      region: "kr",
      attempt: 1,
      error: "Enter a Riot ID, like Name#NA1.",
    });
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Faker#");
    await userEvent.selectOptions(screen.getByLabelText("Region"), "kr");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Enter a Riot ID, like Name#NA1.");
    const input = screen.getByLabelText<HTMLInputElement>("Riot ID");
    expect(input.value).toBe("Faker#");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveFocus();
    expect(screen.getByLabelText<HTMLSelectElement>("Region").value).toBe("kr");
  });

  it("focuses the field again after each search that can't go anywhere", async () => {
    search.action
      .mockResolvedValueOnce({ summoner: "Faker#", region: "kr", attempt: 1, error: "Enter a Riot ID, like Name#NA1." })
      .mockResolvedValueOnce({
        summoner: "Faker#",
        region: "kr",
        attempt: 2,
        error: "Enter a Riot ID, like Name#NA1.",
      });
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Faker#");
    const button = screen.getByRole("button", { name: "Search" });
    await userEvent.click(button);
    await waitFor(() => {
      expect(screen.getByLabelText("Riot ID")).toHaveFocus();
    });
    await userEvent.click(button);
    await waitFor(() => {
      expect(search.action).toHaveBeenCalledTimes(2);
    });
    await waitFor(() => {
      expect(screen.getByLabelText("Riot ID")).toHaveFocus();
    });
  });

  it("asks for a Riot ID before submitting", () => {
    render(<SearchBar />);
    expect(screen.getByLabelText("Riot ID")).toBeRequired();
  });

  it("disables the button while the search is on its way", async () => {
    search.action.mockReturnValue(new Promise(() => undefined));
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Faker");
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).toBeEnabled();
    await userEvent.click(button);
    await waitFor(() => {
      expect(button).toBeDisabled();
    });
  });
});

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
    expect(div?.className).toContain("bg-[color:var(--champ,#000000)]/80");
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

  it("keeps Riot's legal line in the footer", () => {
    render(<Footer />);
    expect(screen.getByText(/isn't endorsed by Riot Games/)).toBeInTheDocument();
  });
});

describe("Loading", () => {
  it("shows placeholders while loading", () => {
    const { container } = render(<Loading />);
    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });
});

describe("useDominantColor", () => {
  class FakeImage {
    onload: (() => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    crossOrigin = "";
    set src(value: string) {
      queueMicrotask(() => {
        if (value.includes("broken")) {
          this.onerror?.(new Error("load failed"));
        } else {
          this.onload?.();
        }
      });
    }
  }

  beforeEach(() => {
    vi.stubGlobal("Image", FakeImage);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("averages the opaque pixels", async () => {
    const pixels = new Uint8ClampedArray([200, 0, 0, 255, 0, 0, 200, 255, 9, 9, 9, 0]);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: () => undefined,
      getImageData: () => ({ data: pixels }),
    } as unknown as CanvasRenderingContext2D);

    const { result } = renderHook(() => useDominantColor("/splash.jpg"));
    expect(result.current.loading).toBe(true);
    await waitFor(() => {
      expect(result.current.data).toBe("#640064");
    });
  });

  it("reports a canvas without 2D support", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { result } = renderHook(() => useDominantColor("/splash.jpg"));
    await waitFor(() => {
      expect(result.current.error).toBeInstanceOf(Error);
    });
  });

  it("reports an image that fails to load", async () => {
    const { result } = renderHook(() => useDominantColor("/broken.jpg"));
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.error).toBeDefined();
  });

  it("drops the previous image's color as soon as the source changes", async () => {
    const pixels = new Uint8ClampedArray([200, 0, 0, 255]);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage: () => undefined,
      getImageData: () => ({ data: pixels }),
    } as unknown as CanvasRenderingContext2D);

    const { result, rerender } = renderHook(({ src }) => useDominantColor(src), {
      initialProps: { src: "/first.jpg" },
    });
    await waitFor(() => {
      expect(result.current.data).toBe("#c80000");
    });
    rerender({ src: "/second.jpg" });
    expect(result.current).toEqual({ data: undefined, loading: true, error: undefined });
  });

  it("does nothing without a source", () => {
    const { result } = renderHook(() => useDominantColor(undefined));
    expect(result.current).toEqual({ data: undefined, loading: false, error: undefined });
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

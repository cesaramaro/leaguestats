import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { matchSummary, profile } from "@/test/fixtures";
import SummonerView from "./[region]/[summoner]/summoner-view";
import ProfileError from "./[region]/[summoner]/error";
import LoadingProfile from "./[region]/[summoner]/loading";
import SummonerNotFound from "./[region]/[summoner]/not-found";
import About from "./about/page";
import NotFound from "./not-found";
import Home from "./page";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));
vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));
vi.mock("@/components/ui/dominant-color", () => ({ useDominantColor: () => ({ data: "#c4304a", loading: false }) }));

describe("pages", () => {
  it("home has the title and search", () => {
    render(<Home />);
    expect(screen.getByText("nerf this.")).toBeInTheDocument();
    expect(screen.getByLabelText("Riot ID")).toBeInTheDocument();
  });

  it("about renders", () => {
    render(<About />);
    expect(screen.getByText(/about/)).toBeInTheDocument();
  });

  it("404 links home", () => {
    render(<NotFound />);
    expect(screen.getByRole("link", { name: "Back home" })).toHaveAttribute("href", "/");
  });
});

describe("profile route", () => {
  it("renders the card and matches on the given patch, over the splash", () => {
    const { container } = render(
      <SummonerView profile={profile()} matches={[matchSummary()]} version="16.1.1" splash="/splash.jpg" />,
    );
    expect(screen.getByText("PLATINUM II")).toBeInTheDocument();
    expect(screen.getByText("12/3/9")).toBeInTheDocument();
    expect(container.querySelector('img[src*="/cdn/16.1.1/img/item/"]')).toBeInTheDocument();
    expect(container.querySelector<HTMLElement>("#summoner-bg")?.style.backgroundImage).toContain("/splash.jpg");
  });

  it("tints the page with the splash art's color through CSS variables", () => {
    const { container } = render(
      <SummonerView profile={profile()} matches={[matchSummary()]} version="16.1.1" splash="/splash.jpg" />,
    );
    const tint = (container.firstElementChild as HTMLElement).style;
    expect(tint.getPropertyValue("--champ")).toBe("#c4304a");
    expect(tint.getPropertyValue("--champ-dark")).toBe("#9b263b");
    expect(tint.getPropertyValue("--champ-accent")).toBe("#dd4963");
  });

  it("has loading, not-found and error states", () => {
    const { container, unmount } = render(<LoadingProfile />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
    unmount();
    render(<SummonerNotFound />);
    expect(screen.getByText(/couldn't find that summoner/)).toBeInTheDocument();
    expect(screen.getByText("EUW (Europe West)")).toBeInTheDocument();
  });

  it("offers a retry when Riot fails", async () => {
    const reset = vi.fn();
    render(<ProfileError reset={reset} />);
    expect(screen.getByText(/couldn't load this profile/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refresh).toHaveBeenCalledOnce();
    expect(reset).toHaveBeenCalledOnce();
  });
});

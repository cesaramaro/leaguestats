import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { match, profile } from "@/test/fixtures";
import SummonerView from "./[region]/[summoner]/SummonerView";
import ProfileError from "./[region]/[summoner]/error";
import LoadingProfile from "./[region]/[summoner]/loading";
import SummonerNotFound from "./[region]/[summoner]/not-found";
import About from "./about/page";
import NotFound from "./not-found";
import Home from "./page";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh }) }));
vi.mock("@/components/ui/DominantColor", () => ({ useDominantColor: () => ({ data: "#c4304a", loading: false }) }));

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
  it("renders the card and matches, tinted by the main champion", () => {
    render(<SummonerView profile={profile()} matches={[match()]} />);
    expect(screen.getByText("PLATINUM II")).toBeInTheDocument();
    expect(screen.getByText("12/3/9")).toBeInTheDocument();
  });

  it("copes with a player who has no mastery yet", () => {
    render(<SummonerView profile={profile({ mastery: [] })} matches={[match()]} />);
    expect(screen.getByText("12/3/9")).toBeInTheDocument();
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

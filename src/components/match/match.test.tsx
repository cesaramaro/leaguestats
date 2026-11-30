import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DDragonVersion } from "@/components/ui/ddragon-version";
import { FALLBACK_VERSION } from "@/lib/ddragon/urls";
import { match, participant } from "@/test/fixtures";
import ChampionIcon from "./champion-icon";
import Error from "./error";
import Item from "./item";
import ItemSet from "./item-set";
import KDA from "./kda";
import LoadingMatch from "./loading-match";
import Match from "./match";
import Matches from "./matches";
import Spells from "./spells";
import Stats from "./stats";
import Time from "./time";

describe("KDA", () => {
  it("shows the line and (kills + assists) / deaths", () => {
    render(<KDA player={participant()} gameMode="CLASSIC" />);
    expect(screen.getByText("12/3/9")).toBeInTheDocument();
    expect(screen.getByText("7.0 KDA")).toBeInTheDocument();
    expect(screen.getByText("CLASSIC")).toBeInTheDocument();
  });

  it("calls a deathless game Perfect", () => {
    render(<KDA player={participant({ deaths: 0 })} />);
    expect(screen.getByText("Perfect KDA")).toBeInTheDocument();
  });
});

describe("Time", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const ended = Date.UTC(2026, 10, 30, 10, 0, 0);
  const at = (msAfter: number) => {
    vi.setSystemTime(ended + msAfter);
    return render(<Time match={match({ gameEndTimestamp: ended })} />);
  };

  it("formats the game length as minutes and seconds", () => {
    at(5 * 60_000);
    expect(screen.getByText("31m 04s")).toBeInTheDocument();
    expect(screen.getByText("5 mins ago")).toBeInTheDocument();
  });

  it("rounds to the nearest hour", () => {
    const first = at(60 * 60_000 + 45 * 60_000);
    expect(screen.getByText("2 hours ago")).toBeInTheDocument();
    first.unmount();
    at(60 * 60_000 + 10 * 60_000);
    expect(screen.getByText("1 hour ago")).toBeInTheDocument();
  });

  it("says days after 24 hours", () => {
    const first = at(26 * 3_600_000);
    expect(screen.getByText("1 day ago")).toBeInTheDocument();
    first.unmount();
    at(50 * 3_600_000);
    expect(screen.getByText("2 days ago")).toBeInTheDocument();
  });

  it("rounds 1h40 up to 2 hours", () => {
    at(100 * 60_000);
    expect(screen.getByText("2 hours ago")).toBeInTheDocument();
  });

  it("renders an empty cell while loading", () => {
    const { container } = render(<Time />);
    expect(container.firstElementChild).toBeEmptyDOMElement();
  });
});

describe("Stats", () => {
  it("abbreviates big numbers", () => {
    render(<Stats player={participant({ goldEarned: 14_820, totalDamageDealt: 186_400 })} />);
    expect(screen.getByText(/212 CS/)).toBeInTheDocument();
    expect(screen.getByText(/14\.8k gold/)).toBeInTheDocument();
    expect(screen.getByText(/186k dmg/)).toBeInTheDocument();
  });

  it("keeps small numbers as they are", () => {
    render(<Stats player={participant({ goldEarned: 950, totalDamageDealt: 600 })} />);
    expect(screen.getByText(/950 gold/)).toBeInTheDocument();
  });
});

describe("Spells", () => {
  it("shows both summoner spells and both rune trees", () => {
    const { container } = render(<Spells player={participant()} />);
    const srcs = [...container.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    expect(srcs).toEqual([
      "/images/spell/summoner4.png",
      "/images/spell/summoner14.png",
      "https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7200_Domination.png",
      "https://ddragon.leagueoflegends.com/cdn/img/perk-images/Styles/7202_Sorcery.png",
    ]);
  });

  it("leaves an unknown rune tree blank", () => {
    const p = participant({ perks: { styles: [{ style: 9999, selections: [] }] } });
    const { container } = render(<Spells player={p} />);
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });

  it.each([
    [8000, "7201_Precision"],
    [8300, "7203_Whimsy"],
    [8400, "7204_Resolve"],
  ])("maps rune tree %i to %s", (style, image) => {
    const p = participant({ perks: { styles: [{ style, selections: [] }] } });
    const { container } = render(<Spells player={p} />);
    expect(container.querySelectorAll("img")[2]?.getAttribute("src")).toContain(image);
  });
});

describe("items", () => {
  it("renders an icon per item and an empty slot for none", () => {
    const { container } = render(<ItemSet player={participant()} color="#c4304a" />);
    const srcs = [...container.querySelectorAll("img")].map((i) => i.getAttribute("src"));
    expect(srcs).toHaveLength(5);
    expect(srcs[0]).toBe(`https://ddragon.leagueoflegends.com/cdn/${FALLBACK_VERSION}/img/item/3165.png`);
  });

  it("treats item 0 as an empty slot", () => {
    const { container } = render(<Item item={0} />);
    expect(container.querySelector("img")).toBeNull();
  });
});

describe("ChampionIcon", () => {
  it("shows the champion's Data Dragon icon and level", () => {
    const { container } = render(<ChampionIcon player={participant()} color="#c4304a" />);
    expect(screen.getByText("18")).toBeInTheDocument();
    expect(container.innerHTML).toContain(`/cdn/${FALLBACK_VERSION}/img/champion/Ahri.png`);
  });

  it("prefers the Data Dragon key for the champion ID over the match's championName", () => {
    const player = participant({ championId: 9, championName: "FiddleSticks" });
    const { container } = render(
      <DDragonVersion version="16.1.1" championKeys={{ 9: "Fiddlesticks" }}>
        <ChampionIcon player={player} />
      </DDragonVersion>,
    );
    expect(container.innerHTML).toContain("/cdn/16.1.1/img/champion/Fiddlesticks.png");
  });
});

describe("Match", () => {
  it("renders the searched player's game", () => {
    render(<Match match={match()} puuid="puuid-ahri" color="#c4304a" />);
    expect(screen.getByText("12/3/9")).toBeInTheDocument();
  });

  it("shows the error card when the player isn't in the match", () => {
    render(<Match match={match()} puuid="nobody" />);
    expect(screen.getByText(/Something went wrong/)).toBeInTheDocument();
  });

  it("marks a loss", () => {
    const lost = match({ participants: [participant({ win: false })] });
    const { container } = render(<Match match={lost} puuid="puuid-ahri" />);
    expect(container.innerHTML).toMatch(/#ea4c4c66|rgba\(234, 76, 76/);
  });
});

describe("Matches", () => {
  it("lists every match", () => {
    render(<Matches matches={[match({}, "A"), match({}, "B")]} puuid="puuid-ahri" />);
    expect(screen.getAllByText("12/3/9")).toHaveLength(2);
  });

  it("shows the error card with no matches", () => {
    render(<Matches matches={[]} puuid="puuid-ahri" />);
    expect(screen.getByText(/Something went wrong/)).toBeInTheDocument();
  });
});

describe("skeletons", () => {
  it("renders a loading match without data", () => {
    const { container } = render(<LoadingMatch />);
    expect(container.querySelector(".animate-pulse")).toBeInTheDocument();
  });

  it("renders the error card", () => {
    render(<Error />);
    expect(screen.getByText(/Try refreshing/)).toBeInTheDocument();
  });
});

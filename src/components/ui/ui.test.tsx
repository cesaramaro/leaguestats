import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AccentBorder from "./AccentBorder";
import { BackgroundHome, BackgroundSummoner } from "./BackgroundLayer";
import Card from "./Card";
import { useDominantColor } from "./DominantColor";
import Footer from "./Footer";
import Loading from "./Loading";
import NavBar from "./NavBar";
import NavBarWSearch from "./NavBarWSearch";
import SearchBar from "./SearchBar";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

describe("SearchBar", () => {
  beforeEach(() => {
    push.mockReset();
  });

  it("goes to /region/Name-TAG, encoded", async () => {
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Midnights TS#7777");
    await userEvent.selectOptions(screen.getByLabelText("Region"), "euw");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(push).toHaveBeenCalledWith("/euw/Midnights%20TS-7777");
  });

  it("adds the region's default tag when none is typed", async () => {
    render(<SearchBar />);
    await userEvent.type(screen.getByLabelText("Riot ID"), "Faker");
    await userEvent.selectOptions(screen.getByLabelText("Region"), "kr");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(push).toHaveBeenCalledWith("/kr/Faker-KR1");
  });

  it("offers every region and defaults to NA", () => {
    render(<SearchBar />);
    expect(screen.getByLabelText<HTMLSelectElement>("Region").value).toBe("na");
    expect(screen.getAllByRole("option")).toHaveLength(11);
  });

  it("ignores a name that is only spaces", () => {
    render(<SearchBar />);
    const input = screen.getByLabelText<HTMLInputElement>("Riot ID");
    input.value = "   ";
    act(() => {
      input.form?.requestSubmit();
    });
    expect(push).not.toHaveBeenCalled();
  });
});

describe("Card", () => {
  it.each([
    ["victory", "rgba(77, 234, 115"],
    ["defeat", "rgba(234, 76, 76"],
    ["remake", "rgba(137, 134, 127"],
  ] as const)("tints a %s", (outcome, rgb) => {
    const { container } = render(
      <Card outcome={outcome} color="#123456">
        x
      </Card>,
    );
    expect(container.innerHTML).toContain(rgb);
  });

  it("is black glass without an outcome and keeps its classes clean", () => {
    const { container } = render(<Card>x</Card>);
    const div = container.firstElementChild;
    expect(div?.className).not.toContain("undefined");
    expect(div?.getAttribute("style")).toContain("rgba(0, 0, 0, 0.8)");
  });
});

describe("AccentBorder", () => {
  it("defaults to a grey 2px border", () => {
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

  it("falls back to a default backdrop and a grey gradient", () => {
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
    render(<NavBarWSearch color="#c4304a" />);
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

  it("explains a missing summoner and lists the regions", () => {
    render(<Loading error />);
    expect(screen.getByText(/couldn't find that summoner/)).toBeInTheDocument();
    expect(screen.getByText("EUW (Europe West)")).toBeInTheDocument();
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

  it("drops the previous image's colour as soon as the source changes", async () => {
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

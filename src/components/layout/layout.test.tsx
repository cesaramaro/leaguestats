import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Footer from "./footer";
import Backdrop from "./backdrop";
import ProfileLayout from "./profile-layout";
import TopBar from "./top-bar";

vi.mock("next/navigation", () => ({ usePathname: () => "/euw/Caps-EUW" }));

vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));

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

describe("Backdrop", () => {
  it("puts the splash behind the page as a preloaded, full-bleed image that fades in", () => {
    const { container } = render(
      <Backdrop src="/splash.jpg" position="50% 10%" tint="#ff9a6b" fade credit="Ahri · Spirit Blossom">
        page
      </Backdrop>,
    );
    const art = screen.getByTestId("backdrop-art");
    expect(art).toHaveAttribute("aria-hidden", "true");
    const img = within(art).getByRole("presentation", { hidden: true });
    expect(img).toHaveAttribute("src", "/splash.jpg");
    expect(img).toHaveAttribute("sizes", "100vw");
    expect(img).toHaveClass("animate-fade", "object-cover");
    expect(img).toHaveStyle({ objectPosition: "50% 10%" });
    expect((container.firstElementChild as HTMLElement).style.getPropertyValue("--champ")).toBe("#ff9a6b");
    expect(container.firstElementChild).toHaveClass("champ-ground", "bg-ground");
    expect(container.innerHTML).toContain("var(--ground)_88%");
    expect(screen.getByText("Ahri · Spirit Blossom")).toBeInTheDocument();
    expect(screen.getByText("page")).toBeInTheDocument();
  });

  it("mutes the art for not-found and error pages, and sits on ground without art", () => {
    const { rerender } = render(
      <Backdrop src="/splash.jpg" muted>
        page
      </Backdrop>,
    );
    expect(screen.getByTestId("backdrop-art")).toHaveClass("grayscale", "blur-md");
    rerender(<Backdrop>page</Backdrop>);
    expect(screen.queryByTestId("backdrop-art")).not.toBeInTheDocument();
  });
});

describe("ProfileLayout", () => {
  it("puts the aside first in the source, and the main column first on phones only", () => {
    render(<ProfileLayout aside={<p>rank</p>} main={<p>matches</p>} mainId="content" />);
    const main = screen.getByRole("main");
    const aside = screen.getByRole("complementary");
    expect(main).toHaveAttribute("id", "content");
    expect(aside.nextElementSibling).toBe(main);
    expect(main).toHaveClass("order-1", "md:order-0");
    expect(aside).toHaveClass("order-2", "md:order-0");
    expect(main.parentElement).toHaveClass("max-w-page", "px-4", "sm:px-6", "lg:grid-cols-[320px_minmax(0,1fr)]");
  });
});

describe("TopBar", () => {
  it("starts with a skip link, then the brand home, search, About, GitHub and the patch", async () => {
    render(<TopBar search={{ keepFromPath: true }} patch="16.23.1" tint="#6be0ff" />);
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main");
    expect(screen.getByRole("link", { name: "nerf this. home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole<HTMLInputElement>("combobox", { name: "Riot ID" }).value).toBe("Caps#EUW");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    expect(within(nav).getByRole("link", { name: "GitHub" })).toBeInTheDocument();
    expect(screen.getByTitle("Data current to patch 16.23.1")).toBeInTheDocument();
  });

  it("drops the search and bar on Home, marks the current link, and badges internal tools", () => {
    render(
      <TopBar
        transparent
        search={false}
        scrolled
        badge="admin"
        skipTo="queue"
        links={[{ label: "About", href: "/about", active: true }]}
      />,
    );
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("admin")).toBeInTheDocument();
    expect(screen.getByRole("banner")).toHaveClass("bg-ground/90", "rounded-t-none");
    expect(screen.getByRole("banner")).not.toHaveClass("bg-transparent");
  });

  it("pins flat once the page scrolls", () => {
    const { container } = render(<TopBar search />);
    const pin = container.firstElementChild as HTMLElement;
    expect(pin).not.toHaveAttribute("data-scrolled");
    act(() => {
      Object.defineProperty(window, "scrollY", { configurable: true, value: 120 });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(pin).toHaveAttribute("data-scrolled", "true");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
  });
});

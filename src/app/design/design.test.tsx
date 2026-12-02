import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PrimitivesSection from "./primitives-section";
import ComponentsSection from "./components-section";
import TokensSection from "./tokens-section";
import UtilitiesSection from "./utilities-section";

vi.mock("next/navigation", () => ({ usePathname: () => "/design" }));
vi.mock("@/lib/search-action", () => ({ searchSummoner: vi.fn() }));

describe("design preview", () => {
  it("shows every semantic color and a re-tinted subtree", () => {
    render(<TokensSection />);
    expect(screen.getByRole("heading", { name: "Colors" })).toBeInTheDocument();
    expect(screen.getByText("champ-accent")).toBeInTheDocument();
    expect(screen.getByTestId("tint-#ff9a6b").style.getPropertyValue("--champ")).toBe("#ff9a6b");
    expect(screen.getByTestId("tint-default").getAttribute("style")).toBeNull();
  });

  it("shows each signature utility", () => {
    render(<UtilitiesSection />);
    for (const name of ["cut-lg", "text-hollow", "hatch", "mask-slice", "vector-ns", "animate-spin-fast"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  it("shows every component, with working filters and a dismissible toast", async () => {
    render(<ComponentsSection />);
    expect(screen.getAllByRole("search")).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: "Remove Ahri filter" }));
    expect(screen.queryByRole("button", { name: "Remove Ahri filter" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Result/ }));
    await userEvent.click(screen.getByRole("checkbox", { name: "Victory" }));
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByRole("button", { name: /^Remove/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Couldn't refresh")).not.toBeInTheDocument();
  });

  it("shows every primitive, with chips that toggle", async () => {
    render(<PrimitivesSection now={Date.UTC(2026, 10, 30, 12, 0, 0)} />);
    for (const heading of ["Icon and Spinner", "Button", "Chip", "Avatar", "GlassCard and Meter", "Skeleton"]) {
      expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
    }
    const flex = screen.getByRole("button", { name: "Flex" });
    const solo = screen.getByRole("button", { name: "Solo/Duo" });
    await userEvent.click(flex);
    await userEvent.click(solo);
    expect(flex).toHaveAttribute("aria-pressed", "true");
    expect(solo).toHaveAttribute("aria-pressed", "false");
  });
});

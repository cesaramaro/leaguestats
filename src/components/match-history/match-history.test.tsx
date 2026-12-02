import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import HistoryFilters, { type Filter } from "./history-filters";
import KDA from "./kda";

describe("KDA", () => {
  it("sets the line and ratio, and reads it out in words", () => {
    render(<KDA kills={12} deaths={3} assists={9} />);
    expect(screen.getByText("12 kills, 3 deaths, 9 assists")).toHaveClass("sr-only");
    expect(screen.getByText("7.0 KDA")).toBeInTheDocument();
  });

  it("calls a deathless game Perfect", () => {
    render(<KDA kills={7} deaths={0} assists={11} />);
    expect(screen.getByText("Perfect")).toBeInTheDocument();
  });
});

describe("HistoryFilters", () => {
  const filter = (overrides: Partial<Filter> = {}): Filter => ({
    id: "champ",
    label: "Champion",
    value: [],
    onChange: vi.fn(),
    options: [
      { value: "ahri", label: "Ahri", count: 41, src: "/ahri.png" },
      { value: "syndra", label: "Syndra" },
    ],
    ...overrides,
  });

  it("opens a menu of checkboxes, searchable, and closes on Escape", async () => {
    const champ = filter({ searchable: true });
    render(<HistoryFilters filters={[champ]} summary="Games 1–20 of 105" tabs={<span>tabs</span>} />);
    const button = screen.getByRole("button", { name: "Champion" });
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await userEvent.type(screen.getByLabelText("Find a champion"), "syn");
    expect(screen.queryByRole("checkbox", { name: /Ahri/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Syndra" }));
    expect(champ.onChange).toHaveBeenCalledWith(["syndra"]);
    expect(button).toHaveAttribute("aria-controls", screen.getByRole("group").id);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute("aria-controls");
    expect(screen.getByText("Games 1–20 of 105")).toHaveAttribute("aria-live", "polite");
  });

  it("closes the menu when focus moves away", async () => {
    render(
      <>
        <HistoryFilters filters={[filter()]} />
        <button type="button">elsewhere</button>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Champion" }));
    expect(screen.getByRole("group")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("stays open when a click inside blurs with nowhere to go (Safari doesn't focus buttons)", async () => {
    const champ = filter({ searchable: true });
    render(<HistoryFilters filters={[champ]} />);
    await userEvent.click(screen.getByRole("button", { name: "Champion" }));
    const find = screen.getByLabelText("Find a champion");
    find.focus();
    fireEvent.blur(find, { relatedTarget: null });
    expect(screen.getByRole("group")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("checkbox", { name: /Ahri/ }));
    expect(screen.getByRole("group")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("shows active choices as removable pills, with Clear and Clear all", async () => {
    const champ = filter({ value: ["ahri", "gone"] });
    const onClear = vi.fn();
    render(<HistoryFilters filters={[champ]} onClear={onClear} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove Ahri filter" }));
    expect(champ.onChange).toHaveBeenLastCalledWith(["gone"]);
    expect(screen.getByRole("button", { name: "Remove gone filter" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear all" }));
    expect(onClear).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole("button", { name: /Champion/ }));
    expect(screen.getByRole("checkbox", { name: /Ahri/ })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("checkbox", { name: /Ahri/ }));
    expect(champ.onChange).toHaveBeenLastCalledWith(["gone"]);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(champ.onChange).toHaveBeenLastCalledWith([]);
  });
});

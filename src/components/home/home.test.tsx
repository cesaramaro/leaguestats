import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SplashPicker from "./splash-picker";

describe("SplashPicker", () => {
  const items = [
    { name: "Ahri", skin: "Spirit Blossom", src: "/a.jpg", tint: "#e38c9c" },
    { name: "Morgana", src: "/m.jpg" },
    { name: "Vex", src: "/v.jpg", position: "top" },
  ];

  it("is a radio group moved with the arrow keys", async () => {
    const onChange = vi.fn();
    render(<SplashPicker items={items} onChange={onChange} align="end" />);
    const ahri = screen.getByRole("radio", { name: "Ahri, Spirit Blossom" });
    expect(ahri).toBeChecked();
    expect(screen.getByRole("radio", { name: "Morgana" })).toHaveAttribute("tabindex", "-1");
    await userEvent.tab();
    expect(ahri).toHaveFocus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "Vex" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(0);
    await userEvent.click(screen.getByRole("radio", { name: "Morgana" }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(screen.getByText("Morgana", { selector: "b" })).toBeInTheDocument();
  });

  it("keeps a thumbnail in the tab order when the value is out of range", () => {
    render(<SplashPicker items={items} value={9} />);
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveAttribute("tabindex", "0");
  });

  it("follows a controlled value, and ignores other keys", async () => {
    render(<SplashPicker items={items} value={2} />);
    expect(screen.getByRole("radio", { name: "Vex" })).toBeChecked();
    await userEvent.tab();
    await userEvent.keyboard("a");
    expect(screen.getByRole("radio", { name: "Vex" })).toHaveFocus();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Footer from "./footer";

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
